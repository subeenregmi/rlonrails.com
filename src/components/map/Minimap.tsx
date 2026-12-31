"use client";

import { useEffect, useRef } from "react";
import { CURRICULUM } from "@/lib/curriculum";
import { MAP_BOUNDS } from "@/lib/curriculum/map";
import type { MapLayout } from "@/lib/geometry/layout";
import type { Surface } from "@/lib/geometry/surface";
import type { Pt } from "@/lib/geometry/vector";
import type { CameraListener } from "./camera";

const INSET = 340;

interface MinimapProps {
  layout: MapLayout;
  surface: Surface;
  colours: Record<string, string>;
  activeLines: Set<string>;
  subscribe: (listener: CameraListener) => () => void;
  onJump: (centre: Pt) => void;
}

export function Minimap({ layout, surface, colours, activeLines, subscribe, onJump }: MinimapProps) {
  const rectRef = useRef<SVGRectElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<boolean>(false);

  useEffect(
    () =>
      subscribe((view) => {
        const rect = rectRef.current;
        if (!rect) return;
        rect.setAttribute("x", String(view.x));
        rect.setAttribute("y", String(view.y));
        rect.setAttribute("width", String(view.w));
        rect.setAttribute("height", String(view.h));
      }),
    [subscribe],
  );

  const jump = (event: React.PointerEvent) => {
    const screenMatrix = svgRef.current?.getScreenCTM();
    if (!screenMatrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(screenMatrix.inverse());
    onJump({ x, y });
  };

  return (
    <div className="mm-frame absolute right-[calc(0.875rem+var(--safe-right))] bottom-3.5 h-16 w-[150px] cursor-crosshair overflow-hidden rounded-lg border border-rule shadow-[0_4px_16px_rgba(0,0,0,.12)] sm:h-24 sm:w-[230px]">
      <svg
        ref={svgRef}
        className="block size-full"
        aria-hidden="true"
        viewBox={`${MAP_BOUNDS.x - INSET} ${MAP_BOUNDS.y - INSET} ${MAP_BOUNDS.w + INSET * 2} ${MAP_BOUNDS.h + INSET * 2}`}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          jump(e);
        }}
        onPointerMove={(e) => {
          if (dragging.current) jump(e);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      >
        <path className="mm-island" d={surface.island} />
        <path className="mm-river" d={surface.river} />
        {CURRICULUM.lines.map((line) => (
          <path
            key={line.id}
            className="mm-line"
            d={layout.lines[line.id].d}
            stroke={activeLines.has(line.id) ? colours[line.id] : "var(--locked)"}
          />
        ))}
        <rect ref={rectRef} className="mm-view" rx={20} />
      </svg>
    </div>
  );
}
