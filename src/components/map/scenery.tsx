import { memo } from "react";
import type { Line, Station } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import type { IntroSchedule } from "@/lib/geometry/intro";
import type { MapLayout, StationLayout } from "@/lib/geometry/layout";
import { fmt, type Pt } from "@/lib/geometry/vector";
import { dimStation, lightClass } from "./status";

interface SceneryProps {
  line: Line;
  layout: MapLayout;
  schedule: IntroSchedule;
  statusKey: string;
  focusIds: Set<string> | null;
}

const LAMP_GAP = 34;

const BOOTH_GAP = 30;

const RAYS = [150, 180, 210, -30, 0, 30]
  .map((deg) => {
    const a = (deg * Math.PI) / 180;
    const long = deg % 180 === 0 ? 13 : 11;
    return `M ${(Math.cos(a) * 7).toFixed(2)} ${(Math.sin(a) * 7).toFixed(2)} L ${(Math.cos(a) * long).toFixed(2)} ${(Math.sin(a) * long).toFixed(2)}`;
  })
  .join(" ");

const acrossFromLabel = ({ pt, label }: StationLayout, gap: number): Pt => {
  const dx = label.x - pt.x;
  const dy = label.y - pt.y;
  const distance = Math.hypot(dx, dy) || 1;
  return { x: pt.x - (dx / distance) * gap, y: pt.y - (dy / distance) * gap };
};

const hasBooth = (station: Station, index: number) =>
  !station.landmark && (station.tag === "exercise" || index % 7 === 4);

export const LineBooths = memo(function LineBoothsSvg({ line, layout, schedule, statusKey, focusIds }: SceneryProps) {
  return (
    <g>
      {line.stations.map((station, index) => {
        if (!hasBooth(station, index)) return null;
        const s = layout.stations[station.id];
        const { x, y } = acrossFromLabel(s, BOOTH_GAP);
        return (
          <g
            key={station.id}
            className={cx("booth dimmable", lightClass(statusKey[index]))}
            data-dim={dimStation(focusIds, station.id)}
            transform={`translate(${fmt({ x, y: y + 13 })})`}
            style={{ "--delay": `${(schedule.stationDelay[station.id] + 250).toFixed(0)}ms` } as React.CSSProperties}
          >
            <rect className="booth-shadow" x={-7} y={-1.5} width={14} height={3} rx={1.5} />
            <rect className="booth-body" x={-6} y={-23} width={12} height={23} rx={1} />
            <path className="booth-body" d="M -6.4 -23 Q 0 -29 6.4 -23 Z" />
            <rect className="booth-body" x={-1.4} y={-29.5} width={2.8} height={1.6} rx={0.6} />
            <rect className="booth-band" x={-5.2} y={-21.6} width={10.4} height={2.6} rx={0.5} />
            <rect className="booth-sign" x={-4} y={-20.9} width={8} height={1.2} rx={0.4} />
            <rect className="booth-glass" x={-4.2} y={-18} width={8.4} height={12.5} rx={0.4} />
            <path
              className="booth-bars"
              d="M -1.4 -18 V -5.5 M 1.4 -18 V -5.5 M -4.2 -15 H 4.2 M -4.2 -12 H 4.2 M -4.2 -9 H 4.2"
            />
            <rect className="booth-band" x={-4.6} y={-5} width={9.2} height={4.4} rx={0.4} />
          </g>
        );
      })}
    </g>
  );
});

export const LineLamps = memo(function LineLampsSvg({ line, layout, schedule, statusKey, focusIds }: SceneryProps) {
  return (
    <g>
      {line.stations.map((station, index) => {
        if (!station.landmark) return null;
        const s = layout.stations[station.id];
        const { x, y } = acrossFromLabel(s, LAMP_GAP);
        return (
          <g
            key={station.id}
            className={cx("lamp dimmable", lightClass(statusKey[index]))}
            data-dim={dimStation(focusIds, station.id)}
            transform={`translate(${fmt({ x, y: y + 16 })})`}
            style={{ "--delay": `${(schedule.stationDelay[station.id] + 250).toFixed(0)}ms` } as React.CSSProperties}
          >
            <g className="lamp-light" transform="translate(0 -24)">
              <path className="lamp-rays lamp-rays-a" d={RAYS} />
              <path className="lamp-rays lamp-rays-b" d={RAYS} />
            </g>
            <rect className="lamp-iron" x={-3.2} y={-1.4} width={6.4} height={2.4} rx={0.8} />
            <rect className="lamp-iron" x={-1} y={-19} width={2} height={18} />
            <rect className="lamp-iron" x={-4.2} y={-14.5} width={8.4} height={1.1} rx={0.5} />
            <path className="lamp-glass" d="M -4 -19 L 4 -19 L 3 -28.5 L -3 -28.5 Z" />
            <path className="lamp-iron" d="M -4.8 -28.5 L 0 -32.5 L 4.8 -28.5 Z" />
            <circle className="lamp-iron" cx={0} cy={-33.3} r={1} />
            <circle className="lamp-flame" cx={0} cy={-24} r={1.8} />
          </g>
        );
      })}
    </g>
  );
});
