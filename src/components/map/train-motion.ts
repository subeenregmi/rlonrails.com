import { CURRICULUM, findLine } from "@/lib/curriculum";
import type { MapLayout } from "@/lib/geometry/layout";
import { clamp } from "@/lib/geometry/vector";
import type { Livery } from "./liveries";
import type { Interval } from "./track-sections";

type Phase = "cruise" | "approach" | "dwell" | "depart";

export interface Train {
  lineId: string;
  s: number;
  dir: 1 | -1;
  speed: number;
  cars: number;
  stopChance: number;
  livery: Livery;
  phase: Phase;
  dwell: number;
  stopAt: number | null;
  departAt: number;
  reverseAfterStop: boolean;
  lastStop: number | null;
  target: { pos: number; stop: boolean } | null;
  /** Current dimming, eased towards 1 (on the focused line or no focus) or DIM. */
  alpha: number;
}

export interface Route {
  intervals: Interval[];
  wraps: boolean;
  length: number;
  stations: number[];
}

export const CAR = 26;
export const HALF_CAR = CAR / 2;
const GAP = 3;
export const SPACING = CAR + GAP;
const CAR_WEIGHTS = [0, 0, 2, 4, 4, 2];
const BRAKE_DISTANCE = 90;
const LAUNCH_DISTANCE = 130;
const CREEP = 0.14;

const trainLength = (cars: number) => cars * CAR + (cars - 1) * GAP;

export const tailOffset = (cars: number) => trainLength(cars) - HALF_CAR;

export const pickCars = () => {
  const total = CAR_WEIGHTS.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let n = 0; n < CAR_WEIGHTS.length; n++) {
    r -= CAR_WEIGHTS[n];
    if (r < 0) return n;
  }
  return 3;
};

export function buildRoute(lineId: string, list: Interval[], layout: MapLayout): Route | null {
  const sorted = [...list].sort((a, b) => a[0] - b[0]);
  const merged: Interval[] = [];
  for (const [a, b] of sorted) {
    const last = merged.at(-1);
    if (last && a <= last[1] + 0.5) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  const lastInterval = merged.at(-1);
  if (!lastInterval) return null;
  const line = findLine(CURRICULUM, lineId);
  if (!line) throw new Error(`${lineId}: not in the curriculum`);
  const length = layout.lines[lineId].length;
  const wraps = Boolean(line.closed) && merged[0][0] <= 0.5 && lastInterval[1] >= length - 0.5;
  const stations = line.stations.map((s) => layout.stations[s.id].pos).sort((a, b) => a - b);
  return { intervals: merged, wraps, length, stations };
}

export const containing = (route: Route, s: number) =>
  route.intervals.find(([a, b]) => s >= a - 0.01 && s <= b + 0.01) ?? null;

function nearest(route: Route, s: number): Interval {
  let best = route.intervals[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const iv of route.intervals) {
    const d = s < iv[0] ? iv[0] - s : s > iv[1] ? s - iv[1] : 0;
    if (d < bestDist) {
      best = iv;
      bestDist = d;
    }
  }
  return best;
}

function nextStation(route: Route, s: number, dir: 1 | -1, limit: number, exclude: number | null): number | null {
  const ahead = route.stations.filter(
    (p) => p !== exclude && (dir > 0 ? p > s + 1 && p < limit - 0.01 : p < s - 1 && p > limit + 0.01),
  );
  if (ahead.length === 0) return null;
  return dir > 0 ? Math.min(...ahead) : Math.max(...ahead);
}

const easeStop = (remaining: number, cars: number) =>
  clamp(Math.sqrt(Math.max(0, remaining) / (BRAKE_DISTANCE + trainLength(cars))), CREEP, 1);

const easeLaunch = (travelled: number) => clamp(Math.sqrt(Math.max(0, travelled) / LAUNCH_DISTANCE), CREEP, 1);

export const wrapPos = (route: Route, s: number) =>
  route.wraps ? ((s % route.length) + route.length) % route.length : clamp(s, 0, route.length);

/** Move the train on by one frame. Returns whether it is out on the track, and not inside a station. */
export function moveTrain(train: Train, route: Route, dt: number): boolean {
  const tail = tailOffset(train.cars);

  if (train.phase === "dwell") {
    train.dwell -= dt;
    if (train.dwell > 0) return false;
    if (train.reverseAfterStop) train.dir = train.dir > 0 ? -1 : 1;
    train.phase = "depart";
    train.departAt = train.lastStop ?? 0;
    train.s = train.departAt - train.dir * HALF_CAR;
    train.stopAt = null;
    train.target = null;
    return false;
  }

  if (train.phase === "depart") {
    const travelled = (train.s - train.departAt) * train.dir + HALF_CAR;
    train.s += train.dir * train.speed * easeLaunch(travelled) * dt;
    if (travelled >= tail + HALF_CAR) train.phase = "cruise";
    return true;
  }

  const isApproaching = train.phase === "approach";
  let interval = containing(route, train.s);
  if (!interval) {
    interval = nearest(route, train.s);
    if (!isApproaching) {
      train.s = clamp(train.s, interval[0], interval[1]);
      train.target = null;
    }
  }

  const isForward = train.dir > 0;
  const limit = isForward ? interval[1] : interval[0];
  const isLooping = route.wraps && (isForward ? interval[1] >= route.length - 0.5 : interval[0] <= 0.5);

  const isAhead = train.target !== null && (isForward ? train.target.pos > train.s : train.target.pos < train.s);
  if (!isApproaching && !isAhead) {
    const pos = nextStation(route, train.s, train.dir, limit, train.lastStop);
    train.target = pos === null ? null : { pos, stop: Math.random() < train.stopChance };
  }

  const isStation = Boolean(train.target?.stop);
  const plannedStop = train.target?.stop ? train.target.pos : isLooping ? null : limit;
  if (plannedStop === null) {
    train.s += train.dir * train.speed * dt;
    train.phase = "cruise";
    train.stopAt = null;
    const hasLooped = isForward ? train.s >= interval[1] : train.s <= interval[0];
    if (hasLooped) {
      train.s -= train.dir * route.length;
      train.target = null;
      train.lastStop = null;
    }
    return true;
  }

  const remaining = (plannedStop - train.s) * train.dir + tail;
  train.s += train.dir * train.speed * easeStop(remaining, train.cars) * dt;

  const hasArrived = (train.s - plannedStop) * train.dir >= tail;
  if (hasArrived) {
    train.s = plannedStop + train.dir * tail;
    train.phase = "dwell";
    train.dwell = 1 + Math.random() * 2.4;
    train.lastStop = plannedStop;
    train.reverseAfterStop = !isStation;
    train.target = null;
    return false;
  }

  const isAtPlatform = (train.s - plannedStop) * train.dir > -HALF_CAR;
  train.phase = isAtPlatform ? "approach" : "cruise";
  train.stopAt = isAtPlatform ? plannedStop : null;
  return true;
}
