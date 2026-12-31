import { add, alongSegment, clamp, fmt, len, norm, type Pt, scale, sub } from "./vector.ts";

const CORNER_RADIUS = 46;
const CURVE_STEPS = 12;

interface BuiltPath {
  d: string;
  points: Pt[];
  cumulative: number[];
  length: number;
}

function cornerCut(prev: Pt, corner: Pt, next: Pt) {
  const inDir = norm(sub(corner, prev));
  const outDir = norm(sub(next, corner));
  const r = Math.min(CORNER_RADIUS, len(sub(corner, prev)) / 2, len(sub(next, corner)) / 2);
  return { a: add(corner, scale(inDir, -r)), b: add(corner, scale(outDir, r)) };
}

function quadPoints(a: Pt, control: Pt, b: Pt): Pt[] {
  const out: Pt[] = [];
  for (let i = 1; i <= CURVE_STEPS; i++) {
    const t = i / CURVE_STEPS;
    const u = 1 - t;
    out.push({
      x: u * u * a.x + 2 * u * t * control.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * control.y + t * t * b.y,
    });
  }
  return out;
}

export function buildPath(waypoints: Pt[], closed: boolean): BuiltPath {
  const n = waypoints.length;
  const points: Pt[] = [];
  let d = "";
  const push = (p: Pt) => points.push(p);

  if (closed) {
    const first = cornerCut(waypoints[n - 1], waypoints[0], waypoints[1]);
    d = `M ${fmt(first.b)}`;
    push(first.b);
    for (let i = 1; i < n; i++) {
      const { a, b } = cornerCut(waypoints[i - 1], waypoints[i], waypoints[(i + 1) % n]);
      d += ` L ${fmt(a)} Q ${fmt(waypoints[i])} ${fmt(b)}`;
      push(a);
      quadPoints(a, waypoints[i], b).forEach(push);
    }
    d += ` L ${fmt(first.a)} Q ${fmt(waypoints[0])} ${fmt(first.b)} Z`;
    push(first.a);
    quadPoints(first.a, waypoints[0], first.b).forEach(push);
  } else {
    d = `M ${fmt(waypoints[0])}`;
    push(waypoints[0]);
    for (let i = 1; i < n - 1; i++) {
      const { a, b } = cornerCut(waypoints[i - 1], waypoints[i], waypoints[i + 1]);
      d += ` L ${fmt(a)} Q ${fmt(waypoints[i])} ${fmt(b)}`;
      push(a);
      quadPoints(a, waypoints[i], b).forEach(push);
    }
    d += ` L ${fmt(waypoints[n - 1])}`;
    push(waypoints[n - 1]);
  }

  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + len(sub(points[i], points[i - 1])));
  const length = cumulative.at(-1) ?? 0;
  return { d, points, cumulative, length };
}

export function makeSampler(built: BuiltPath) {
  const { points, cumulative, length } = built;
  const locate = (s: number) => {
    const target = clamp(s, 0, length);
    let lo = 0;
    let hi = cumulative.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] <= target) lo = mid;
      else hi = mid;
    }
    const segLen = cumulative[hi] - cumulative[lo] || 1;
    return { lo, hi, t: (target - cumulative[lo]) / segLen };
  };
  const pointAt = (s: number): Pt => {
    const { lo, hi, t } = locate(s);
    return add(points[lo], scale(sub(points[hi], points[lo]), t));
  };
  const tangentAt = (s: number): Pt => {
    const { lo, hi } = locate(s);
    return norm(sub(points[hi], points[lo]));
  };
  return { pointAt, tangentAt };
}

export function nearestPos(built: BuiltPath, target: Pt): number {
  let best = 0;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 1; i < built.points.length; i++) {
    const a = built.points[i - 1];
    const b = built.points[i];
    const t = alongSegment(target, a, b);
    const distance = len(sub(target, add(a, scale(sub(b, a), t))));
    if (distance < bestDist) {
      bestDist = distance;
      best = built.cumulative[i - 1] + t * (len(sub(b, a)) || 1);
    }
  }
  return best;
}
