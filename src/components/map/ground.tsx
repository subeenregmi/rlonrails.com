import { memo, useMemo } from "react";
import { ZONES } from "@/lib/curriculum/map";
import type { MapLayout } from "@/lib/geometry/layout";
import { riverCrossings, type Surface } from "@/lib/geometry/surface";
import { fmt } from "@/lib/geometry/vector";

const ZONE_TINTS = ["#e9e0ec", "#dfe8ee", "#e3ecdd", "#f0e7d3"];

const WATERMARK_MAX = 150;

const WATERMARK_CHAR = 0.62;

export const Island = memo(function IslandSvg({ surface, clipId }: { surface: Surface; clipId: string }) {
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={surface.island} />
        </clipPath>
      </defs>
      <path className="shore" d={surface.island} />
      <path className="island-land" d={surface.island} />
      <g className="island-tint">
        <path className="zone" d={surface.island} style={{ fill: ZONE_TINTS[0] }} />
      </g>
    </g>
  );
});

export const Zones = memo(function ZonesSvg({ clipId }: { clipId: string }) {
  return (
    <g className="zones-layer" clipPath={`url(#${clipId})`}>
      {ZONES.map((zone, index) => {
        const inner = ZONES[index + 1];
        const label = zone.label.replace(" · ", "  ·  ").toUpperCase();
        const bandHeight = inner ? inner.y - zone.y : zone.h;
        const fontSize = Math.min(WATERMARK_MAX, bandHeight * 0.62, (zone.w - 120) / label.length / WATERMARK_CHAR);
        const labelX = zone.x + zone.w / 2;
        // Lift the innermost watermark above the Foundations track and its station labels.
        const labelY = inner ? (zone.y + inner.y) / 2 : zone.y + zone.h / 2 - fontSize * 1.25;
        return (
          <g key={zone.label}>
            {index > 0 && (
              <rect
                className="zone"
                x={zone.x}
                y={zone.y}
                width={zone.w}
                height={zone.h}
                rx={48}
                style={{ fill: ZONE_TINTS[index % ZONE_TINTS.length] }}
              />
            )}
            <text
              className="zone-watermark"
              x={labelX}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fontSize.toFixed(0)}
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
});

export const River = memo(function RiverSvg({
  layout,
  surface,
  colours,
}: {
  layout: MapLayout;
  surface: Surface;
  colours: Record<string, string>;
}) {
  const { portals, tunnels } = useMemo(() => riverCrossings(layout, surface.riverPolygon), [layout, surface]);
  return (
    <g className="river-layer">
      <path className="river" d={surface.river} />
      <path className="shore" d={surface.island} />
      {tunnels.map((tunnel) => (
        <g key={`${tunnel.lineId}-${tunnel.d}`}>
          <path className="tunnel-casing" d={tunnel.d} />
          <path className="tunnel" d={tunnel.d} stroke={colours[tunnel.lineId]} />
        </g>
      ))}
      {portals.map((c) => {
        const angle = (Math.atan2(c.tangent.y, c.tangent.x) * 180) / Math.PI;
        const mouthX = c.into ? 1 : -7;
        return (
          <g
            key={`${c.lineId}-${c.pt.x.toFixed(1)}-${c.pt.y.toFixed(1)}`}
            className="portal"
            transform={`translate(${fmt(c.pt)}) rotate(${angle.toFixed(1)})`}
          >
            <rect className="portal-frame" x={-7} y={-12} width={14} height={24} rx={2} />
            <rect className="portal-mouth" x={mouthX} y={-7} width={6} height={14} rx={1.5} />
            <rect className="portal-keystone" x={-1} y={-12} width={2} height={24} />
          </g>
        );
      })}
    </g>
  );
});
