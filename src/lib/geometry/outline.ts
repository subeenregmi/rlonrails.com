import { len, type Pt, sub } from "./vector.ts";

export interface Grid {
  originX: number;
  originY: number;
  cols: number;
  rows: number;
  cells: Uint8Array;
}

function discOffsets(radius: number): [number, number][] {
  const offsets: [number, number][] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) if (dx * dx + dy * dy <= radius * radius + 0.5) offsets.push([dx, dy]);
  }
  return offsets;
}

export function morph(cols: number, rows: number, cells: Uint8Array, radius: number, grow: boolean): Uint8Array {
  const offsets = discOffsets(radius);
  const out = new Uint8Array(cells.length);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      let hit = false;
      let all = true;
      for (const [dx, dy] of offsets) {
        const x = i + dx;
        const y = j + dy;
        const on = x >= 0 && y >= 0 && x < cols && y < rows && cells[y * cols + x] === 1;
        if (on) hit = true;
        else all = false;
      }
      out[j * cols + i] = grow ? Number(hit) : Number(all);
    }
  }
  return out;
}

export function traceOuterLoop(cols: number, rows: number, cells: Uint8Array): Pt[] {
  const at = (i: number, j: number) => (i >= 0 && j >= 0 && i < cols && j < rows ? cells[j * cols + i] : 0);
  const key = (p: Pt) => `${p.x},${p.y}`;
  const outgoing = new Map<string, Pt[]>();
  const addEdge = (a: Pt, b: Pt) => {
    const list = outgoing.get(key(a)) ?? [];
    list.push(b);
    outgoing.set(key(a), list);
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if (!at(i, j)) continue;
      if (!at(i, j - 1)) addEdge({ x: i, y: j }, { x: i + 1, y: j });
      if (!at(i + 1, j)) addEdge({ x: i + 1, y: j }, { x: i + 1, y: j + 1 });
      if (!at(i, j + 1)) addEdge({ x: i + 1, y: j + 1 }, { x: i, y: j + 1 });
      if (!at(i - 1, j)) addEdge({ x: i, y: j + 1 }, { x: i, y: j });
    }
  }
  const loops: Pt[][] = [];
  const used = new Set<string>();
  for (const [startKey, targets] of outgoing) {
    for (const first of targets) {
      const edgeKey = `${startKey}>${key(first)}`;
      if (used.has(edgeKey)) continue;
      const [sx, sy] = startKey.split(",").map(Number);
      const loop: Pt[] = [{ x: sx, y: sy }];
      let prev = { x: sx, y: sy };
      let current = first;
      used.add(edgeKey);
      while (key(current) !== startKey) {
        loop.push(current);
        const options = (outgoing.get(key(current)) ?? []).filter(
          (option) => !used.has(`${key(current)}>${key(option)}`),
        );
        if (options.length === 0) break;
        const dir = sub(current, prev);
        options.sort((a, b) => turn(dir, sub(b, current)) - turn(dir, sub(a, current)));
        const next = options[0];
        used.add(`${key(current)}>${key(next)}`);
        prev = current;
        current = next;
      }
      loops.push(loop);
    }
  }
  return loops.reduce(
    (best, loop) => (Math.abs(polygonArea(loop)) > Math.abs(polygonArea(best)) ? loop : best),
    loops[0] ?? [],
  );
}

const turn = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;

function polygonArea(pts: Pt[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    area += a.x * b.y - b.x * a.y;
  }
  return area / 2;
}

export function mergeCollinear(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[(i - 1 + n) % n];
    const v = pts[i];
    const q = pts[(i + 1) % n];
    if (turn(sub(v, p), sub(q, v)) !== 0) out.push(v);
  }
  return out;
}

export function chamferSteps(pts: Pt[]): Pt[] {
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[(i - 1 + n) % n];
    const v = pts[i];
    const q = pts[(i + 1) % n];
    const a = len(sub(v, p));
    const b = len(sub(q, v));
    if (a <= 1 && b <= 1) {
      out.push({ x: (p.x + v.x) / 2, y: (p.y + v.y) / 2 }, { x: (v.x + q.x) / 2, y: (v.y + q.y) / 2 });
    } else {
      out.push(v);
    }
  }
  return mergeCollinear(out);
}
