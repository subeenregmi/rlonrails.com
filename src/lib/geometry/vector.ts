export interface Pt {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const scale = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const len = (a: Pt) => Math.hypot(a.x, a.y);
export const norm = (a: Pt) => scale(a, 1 / (len(a) || 1));
export const fmt = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** How far along the segment, from 0 to 1, its nearest point to this one is. */
export const alongSegment = (point: Pt, from: Pt, to: Pt) => {
  const segment = sub(to, from);
  const offset = sub(point, from);
  const lengthSquared = segment.x * segment.x + segment.y * segment.y || 1;
  return clamp((offset.x * segment.x + offset.y * segment.y) / lengthSquared, 0, 1);
};

/** The box around these points, with room to spare on every side. */
export const boundsOf = (points: Pt[], room: number): Rect => {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const x = Math.min(...xs) - room;
  const y = Math.min(...ys) - room;
  return { x, y, w: Math.max(...xs) + room - x, h: Math.max(...ys) + room - y };
};
