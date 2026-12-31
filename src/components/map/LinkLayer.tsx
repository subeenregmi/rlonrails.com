import { memo } from "react";
import { CURRICULUM } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import type { MapLayout } from "@/lib/geometry/layout";
import { clamp, fmt } from "@/lib/geometry/vector";

interface LinkLayerProps {
  layout: MapLayout;
  colours: Record<string, string>;
  litKey: string;
  selectedId: string | null;
}

export const LinkLayer = memo(function LinkLayerSvg({ layout, colours, litKey, selectedId }: LinkLayerProps) {
  return (
    <g>
      <defs>
        {CURRICULUM.links.map(([a, b], i) => {
          const A = layout.stations[a];
          const B = layout.stations[b];
          return (
            <linearGradient
              key={`${a}-${b}`}
              id={`grad-link-${i}`}
              gradientUnits="userSpaceOnUse"
              x1={A.pt.x}
              y1={A.pt.y}
              x2={B.pt.x}
              y2={B.pt.y}
            >
              <stop offset="0" stopColor={colours[A.lineId]} />
              <stop offset="1" stopColor={colours[B.lineId]} />
            </linearGradient>
          );
        })}
      </defs>
      {CURRICULUM.links.map(([a, b], i) => {
        const A = layout.stations[a];
        const B = layout.stations[b];
        const mid = { x: (A.pt.x + B.pt.x) / 2, y: (A.pt.y + B.pt.y) / 2 };
        const dx = B.pt.x - A.pt.x;
        const dy = B.pt.y - A.pt.y;
        const dist = Math.hypot(dx, dy) || 1;
        const perp = { x: -dy / dist, y: dx / dist };
        const bulge = clamp(dist * 0.18, 30, 220) * (perp.y < 0 ? 1 : -1);
        const control = { x: mid.x + perp.x * bulge, y: mid.y + perp.y * bulge };
        const lit = litKey[i] === "1";
        const active = selectedId === a || selectedId === b;
        return (
          <path
            key={`${a}-${b}`}
            className={cx("link", lit && "lit", active && "active")}
            d={`M ${fmt(A.pt)} Q ${fmt(control)} ${fmt(B.pt)}`}
            style={lit ? { stroke: `url(#grad-link-${i})` } : undefined}
          />
        );
      })}
    </g>
  );
});
