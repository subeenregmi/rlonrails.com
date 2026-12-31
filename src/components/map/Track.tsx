import { memo, useMemo } from "react";
import type { Line } from "@/lib/curriculum";
import type { IntroSchedule } from "@/lib/geometry/intro";
import { type MapLayout, terminusPoint } from "@/lib/geometry/layout";
import { boundsOf } from "@/lib/geometry/vector";
import { lockFlowPhase } from "./track-sections";

interface TrackProps {
  line: Line;
  layout: MapLayout;
  schedule: IntroSchedule;
  colour: string;
  dash: string;
  frontier: string;
  /** One character per terminus, "1" where its station is read. A string so the memo holds. */
  readEnds: string;
  masked: boolean;
  dim?: string;
}

const TERMINUS_HALF = 13;

export const Track = memo(function TrackSvg({
  line,
  layout,
  schedule,
  colour,
  dash,
  frontier,
  readEnds,
  masked,
  dim,
}: TrackProps) {
  const l = layout.lines[line.id];
  const bounds = useMemo(() => {
    const samples = Array.from({ length: Math.floor(l.length / 30) + 1 }, (_, index) => l.pointAt(index * 30));
    return boundsOf(samples, 60);
  }, [l]);
  const drawTiming = {
    "--len": l.length.toFixed(1),
    "--delay": `${schedule.lineStart[line.id].toFixed(0)}ms`,
    "--draw": `${schedule.lineDuration[line.id].toFixed(0)}ms`,
  } as React.CSSProperties;
  const drawMask = masked ? `url(#draw-${line.id})` : undefined;
  return (
    <>
      {l.termini.map((end, i) => {
        const nx = -end.tangent.y * TERMINUS_HALF;
        const ny = end.tangent.x * TERMINUS_HALF;
        const { x: bx, y: by } = terminusPoint(end);
        const style = {
          "--delay": `${(schedule.stationDelay[end.stationId] + 200).toFixed(0)}ms`,
        } as React.CSSProperties;
        return (
          <g key={end.outward}>
            <line
              className="terminus-stub dimmable"
              data-dim={dim}
              x1={end.pt.x.toFixed(1)}
              y1={end.pt.y.toFixed(1)}
              x2={bx.toFixed(1)}
              y2={by.toFixed(1)}
              stroke={readEnds[i] === "1" ? colour : undefined}
              style={style}
            />
            <line
              className="terminus dimmable"
              data-dim={dim}
              x1={(bx - nx).toFixed(1)}
              y1={(by - ny).toFixed(1)}
              x2={(bx + nx).toFixed(1)}
              y2={(by + ny).toFixed(1)}
              stroke={readEnds[i] === "1" ? colour : undefined}
              style={style}
            />
          </g>
        );
      })}
      {masked ? (
        <defs>
          <mask
            id={`draw-${line.id}`}
            maskUnits="userSpaceOnUse"
            x={bounds.x}
            y={bounds.y}
            width={bounds.w}
            height={bounds.h}
          >
            <path className="draw-mask" d={l.d} style={drawTiming} />
          </mask>
        </defs>
      ) : null}
      <path className="track-base dimmable" data-dim={dim} d={l.d} style={drawTiming} />
      <path
        className="track-colour dimmable"
        data-dim={dim}
        d={l.d}
        stroke={colour}
        strokeDasharray={dash}
        mask={drawMask}
      />
      {frontier ? (
        <path
          ref={lockFlowPhase}
          className="track-next dimmable"
          data-dim={dim}
          d={frontier}
          stroke={colour}
          mask={drawMask}
        />
      ) : null}
    </>
  );
});
