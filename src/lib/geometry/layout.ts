import type { Curriculum, Line, PillPoint, Waypoint } from "../curriculum/types.ts";
import { buildPath, makeSampler, nearestPos } from "./path.ts";
import { add, len, norm, type Pt, scale, sub } from "./vector.ts";

interface LabelPlacement {
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  baseline: "auto" | "middle" | "hanging";
}

export interface StationLayout {
  id: string;
  lineId: string;
  index: number;
  pos: number;
  pt: Pt;
  label: LabelPlacement;
  interchange: boolean;
  radius: number;
}

export interface Terminus {
  pt: Pt;
  tangent: Pt;
  stationId: string;
  outward: 1 | -1;
}

export interface LineLayout {
  id: string;
  d: string;
  length: number;
  pointAt: (s: number) => Pt;
  tangentAt: (s: number) => Pt;
  posOf: (pt: Pt) => number;
  termini: Terminus[];
}

export interface MapLayout {
  lines: Record<string, LineLayout>;
  stations: Record<string, StationLayout>;
  pills: Record<string, PillPoint>;
}

const STATION_RADIUS: Record<string, number> = { core: 10, exercise: 10, track: 9, reference: 8 };
const INTERCHANGE_RADIUS = 13;
const LABEL_GAP = 20;
const TERMINUS_REACH = 26;
const TRACK_CLEARANCE = 8;
const PILL_OFFSET = 56;
const PILL_SIDE_OFFSET = 30;
const DIAGONAL = Math.SQRT1_2;

function placeLabel(pt: Pt, normal: Pt, radius: number): LabelPlacement {
  const gap = LABEL_GAP + radius - 8;
  return {
    x: pt.x + normal.x * gap,
    y: pt.y + normal.y * gap,
    anchor: Math.abs(normal.x) < 0.3 ? "middle" : normal.x < 0 ? "end" : "start",
    baseline: normal.y > 0.3 ? "hanging" : normal.y < -0.3 ? "auto" : "middle",
  };
}

function labelFor(line: Line, index: number, pt: Pt, tangent: Pt, centroid: Pt, radius: number): LabelPlacement {
  let normal: Pt;
  if (line.closed) {
    normal = norm(sub(pt, centroid));
    if (Math.abs(normal.x) > Math.abs(normal.y) * 1.6) normal = { x: Math.sign(normal.x), y: 0 };
    else if (Math.abs(normal.y) > Math.abs(normal.x) * 1.6) normal = { x: 0, y: Math.sign(normal.y) };
  } else if (Math.abs(tangent.x) > Math.abs(tangent.y) * 1.6) {
    normal = { x: 0, y: index % 2 ? 1 : -1 };
  } else if (Math.abs(tangent.y) > Math.abs(tangent.x) * 1.6) {
    normal = { x: index % 2 ? 1 : -1, y: 0 };
  } else {
    const candidate = { x: -tangent.y, y: tangent.x };
    normal = candidate.y < 0 ? candidate : scale(candidate, -1);
  }
  return placeLabel(pt, normal, radius);
}

function pillPlacement(
  line: Line,
  positions: number[],
  pointAt: (s: number) => Pt,
  tangentAt: (s: number) => Pt,
): PillPoint {
  const spec = line.pill;
  if ("x" in spec) return spec;
  const k = Math.min(Math.floor(spec.at), positions.length - 1);
  const next = Math.min(k + 1, positions.length - 1);
  const pos = positions[k] + (positions[next] - positions[k]) * (spec.at - k);
  const pt = pointAt(pos);
  const t = tangentAt(pos);
  if (spec.side === "left" || spec.side === "right") {
    const dir = spec.side === "left" ? -1 : 1;
    return { x: pt.x + dir * PILL_SIDE_OFFSET, y: pt.y, anchor: spec.side === "left" ? "end" : "start" };
  }
  let normal = { x: -t.y, y: t.x };
  if ((spec.side === "above") !== normal.y < 0) normal = scale(normal, -1);
  return { x: pt.x + normal.x * PILL_OFFSET, y: pt.y + normal.y * PILL_OFFSET, anchor: "middle" };
}

export const isThrough = (w: Waypoint): w is { through: string } => typeof w === "object" && !Array.isArray(w);

/** Where a terminus bar would sit: on the tangent, just beyond the last station. */
export const terminusPoint = (end: Terminus): Pt => add(end.pt, scale(end.tangent, end.outward * TERMINUS_REACH));

const onAnotherTrack = (pt: Pt, owner: string, lines: Record<string, LineLayout>) =>
  Object.values(lines).some((l) => l.id !== owner && len(sub(l.pointAt(l.posOf(pt)), pt)) < TRACK_CLEARANCE);

/**
 * A line that ends where another line's track carries on has no dead end to
 * mark: its bar would sit across the other line's rails.
 */
function pruneTermini(lines: Record<string, LineLayout>) {
  for (const l of Object.values(lines))
    l.termini = l.termini.filter((end) => !onAnotherTrack(terminusPoint(end), l.id, lines));
}

function referenced(line: Line): string[] {
  const ids = line.path.filter(isThrough).map((w) => w.through);
  if (line.from) ids.unshift(line.from);
  return ids;
}

function resolveWaypoints(line: Line, stations: Record<string, StationLayout>): Pt[] {
  const points = line.path.map((w) => (isThrough(w) ? stations[w.through].pt : { x: w[0], y: w[1] }));
  if (line.from) points[0] = stations[line.from].pt;
  return points;
}

function moveJunctionLabels(curriculum: Curriculum, stations: Record<string, StationLayout>) {
  for (const line of curriculum.lines) {
    for (const w of line.path) {
      if (!isThrough(w)) continue;
      const station = stations[w.through];
      const below = station.index % 2 === 1;
      station.label = placeLabel(station.pt, { x: DIAGONAL, y: below ? DIAGONAL : -DIAGONAL }, INTERCHANGE_RADIUS);
    }
    if (!line.from || line.closed) continue;
    const [a, b] = line.path;
    if (isThrough(a) || isThrough(b)) continue;
    const station = stations[line.from];
    const d = norm(sub({ x: b[0], y: b[1] }, station.pt));
    let normal: Pt | null = null;
    if (Math.abs(d.y) > Math.abs(d.x) * 2) normal = { x: 0, y: -Math.sign(d.y) };
    else if (Math.abs(d.x) > Math.abs(d.y) * 2) normal = { x: -Math.sign(d.x), y: 0 };
    if (normal) station.label = placeLabel(station.pt, normal, INTERCHANGE_RADIUS);
  }
}

export function computeLayout(curriculum: Curriculum): MapLayout {
  const lines: Record<string, LineLayout> = {};
  const stations: Record<string, StationLayout> = {};
  const pills: Record<string, PillPoint> = {};
  const junctions = new Set(curriculum.lines.flatMap(referenced));
  const pending = [...curriculum.lines];

  while (pending.length > 0) {
    const ready = pending.findIndex((candidate) => referenced(candidate).every((id) => stations[id]));
    if (ready === -1) throw new Error(`Unresolvable line anchors: ${pending.map((l) => l.id).join(", ")}`);
    const [line] = pending.splice(ready, 1);
    const waypoints = resolveWaypoints(line, stations);
    const built = buildPath(waypoints, Boolean(line.closed));
    const { pointAt, tangentAt } = makeSampler(built);
    const termini: Terminus[] = [];
    if (!line.closed) {
      const first = line.path[0];
      const last = line.path.at(-1);
      if (!line.from && !isThrough(first))
        termini.push({ pt: pointAt(0), tangent: tangentAt(0), stationId: line.stations[0].id, outward: -1 });
      if (last && !isThrough(last)) {
        const lastStation = line.stations.at(-1);
        if (!lastStation) throw new Error(`${line.id}: no stations`);
        termini.push({
          pt: pointAt(built.length),
          tangent: tangentAt(built.length),
          stationId: lastStation.id,
          outward: 1,
        });
      }
    }
    lines[line.id] = {
      id: line.id,
      d: built.d,
      length: built.length,
      pointAt,
      tangentAt,
      posOf: (pt) => nearestPos(built, pt),
      termini,
    };

    const centroid = waypoints.reduce(
      (acc, p) => ({ x: acc.x + p.x / waypoints.length, y: acc.y + p.y / waypoints.length }),
      { x: 0, y: 0 },
    );
    if (line.snap.length !== line.stations.length)
      throw new Error(`${line.id}: snap has ${line.snap.length} points for ${line.stations.length} stations`);
    const positions = line.snap.map(([x, y]) => nearestPos(built, { x, y }));
    pills[line.id] = pillPlacement(line, positions, pointAt, tangentAt);
    line.stations.forEach((station, index) => {
      const pos = positions[index];
      const pt = pointAt(pos);
      const interchange = junctions.has(station.id);
      const radius = interchange ? INTERCHANGE_RADIUS : STATION_RADIUS[station.tag];
      stations[station.id] = {
        id: station.id,
        lineId: line.id,
        index,
        pos,
        pt,
        label: labelFor(line, index, pt, tangentAt(pos), centroid, radius),
        interchange,
        radius,
      };
    });
  }
  moveJunctionLabels(curriculum, stations);
  pruneTermini(lines);
  return { lines, stations, pills };
}
