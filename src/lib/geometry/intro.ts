import { rideOrder } from "../curriculum/index.ts";
import type { Curriculum, Line } from "../curriculum/types.ts";
import { isThrough, type MapLayout } from "./layout.ts";

export interface IntroSchedule {
  lineStart: Record<string, number>;
  lineDuration: Record<string, number>;
  stationDelay: Record<string, number>;
  total: number;
}

const INTRO_SPEED = 2000;
const INTRO_LEAD = 400;

export function introSchedule(curriculum: Curriculum, layout: MapLayout): IntroSchedule {
  const lineStart: Record<string, number> = {};
  const lineDuration: Record<string, number> = {};
  const stationDelay: Record<string, number> = {};
  const passTime: Record<string, number> = {};

  const touch = (id: string, t: number) => {
    passTime[id] = Math.min(passTime[id] ?? Number.POSITIVE_INFINITY, t);
  };
  const schedule = (line: Line, start: number) => {
    const l = layout.lines[line.id];
    lineStart[line.id] = start;
    lineDuration[line.id] = (l.length / INTRO_SPEED) * 1000;
    for (const station of line.stations) {
      const t = start + (layout.stations[station.id].pos / INTRO_SPEED) * 1000;
      stationDelay[station.id] = t;
      touch(station.id, t);
    }
    for (const w of line.path) {
      if (isThrough(w)) touch(w.through, start + (l.posOf(layout.stations[w.through].pt) / INTRO_SPEED) * 1000);
    }
  };

  const reachTime = (line: Line) => {
    if (line.from) return passTime[line.from] ?? Number.POSITIVE_INFINITY;
    const times = line.stations.map((s) => passTime[s.id]).filter((t): t is number => t !== undefined);
    return times.length > 0 ? Math.min(...times) : Number.POSITIVE_INFINITY;
  };
  const order = rideOrder(curriculum);
  let previous = INTRO_LEAD;
  order.forEach((line, i) => {
    const reached = reachTime(line);
    const start = i === 0 ? INTRO_LEAD : reached === Number.POSITIVE_INFINITY ? previous + 400 : reached;
    schedule(line, start);
    previous = start;
  });
  const total = Math.max(...curriculum.lines.map((l) => lineStart[l.id] + lineDuration[l.id]));
  return { lineStart, lineDuration, stationDelay, total };
}
