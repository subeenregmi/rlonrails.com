import { memo } from "react";
import type { Line, Station } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import type { IntroSchedule } from "@/lib/geometry/intro";
import type { MapLayout } from "@/lib/geometry/layout";
import { fmt } from "@/lib/geometry/vector";
import { dimStation, isComplete, statusClass } from "./status";

interface LineStationsProps {
  line: Line;
  layout: MapLayout;
  schedule: IntroSchedule;
  colour: string;
  statusKey: string;
  nextId: string | null;
  hereId?: string | null;
  selectedId: string | null;
  focusIds: Set<string> | null;
  register: (id: string, el: SVGGElement | null) => void;
}

function Shape({ station, className, r }: { station: Station; className: string; r: number }) {
  if (station.tag === "exercise")
    return <rect className={className} x={-r} y={-r} width={r * 2} height={r * 2} rx={3} pathLength={100} />;
  return <circle className={className} r={r} pathLength={100} />;
}

export const LineStations = memo(function LineStationsSvg({
  line,
  layout,
  schedule,
  colour,
  statusKey,
  nextId,
  hereId,
  selectedId,
  focusIds,
  register,
}: LineStationsProps) {
  return (
    <g>
      {line.stations.map((station, index) => {
        const s = layout.stations[station.id];
        const mark = statusKey[index];
        const r = s.radius;
        return (
          <g
            key={station.id}
            ref={(el) => register(station.id, el)}
            className={cx(
              "station dimmable",
              station.tag,
              statusClass(mark),
              isComplete(mark) && "complete",
              nextId === station.id && "next",
              hereId === station.id && "here",
              selectedId === station.id && "selected",
              s.interchange && "interchange",
            )}
            data-id={station.id}
            data-dim={dimStation(focusIds, station.id)}
            transform={`translate(${fmt(s.pt)})`}
            style={
              {
                "--c": colour,
                "--r": `${r}px`,
                "--delay": `${schedule.stationDelay[station.id].toFixed(0)}ms`,
              } as React.CSSProperties
            }
          >
            <Shape station={station} className="halo" r={r} />
            <Shape station={station} className="core" r={r} />
            <Shape station={station} className="dot" r={r * 0.42} />
            <circle className="hit" r={r + 9} fill="transparent" />
          </g>
        );
      })}
    </g>
  );
});

export const LineLabels = memo(function LineLabelsSvg({
  line,
  layout,
  schedule,
  colour,
  statusKey,
  nextId,
  selectedId,
  focusIds,
}: Omit<LineStationsProps, "register">) {
  return (
    <g>
      {line.stations.map((station, index) => {
        const s = layout.stations[station.id];
        return (
          <text
            key={station.id}
            className={cx(
              "label dimmable",
              station.tag,
              statusClass(statusKey[index]),
              nextId === station.id && "next",
              selectedId === station.id && "selected",
            )}
            data-id={station.id}
            data-dim={dimStation(focusIds, station.id)}
            x={s.label.x.toFixed(1)}
            y={s.label.y.toFixed(1)}
            textAnchor={s.label.anchor}
            dominantBaseline={s.label.baseline}
            style={
              {
                "--c": colour,
                "--delay": `${(schedule.stationDelay[station.id] + 350).toFixed(0)}ms`,
              } as React.CSSProperties
            }
          >
            {station.name}
          </text>
        );
      })}
    </g>
  );
});
