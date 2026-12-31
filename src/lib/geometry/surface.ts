import { MAP_BOUNDS, RIVER } from "../curriculum/map.ts";
import type { Curriculum } from "../curriculum/types.ts";
import type { MapLayout } from "./layout.ts";
import { chamferSteps, type Grid, mergeCollinear, morph, traceOuterLoop } from "./outline.ts";
import { buildPath } from "./path.ts";
import { add, alongSegment, fmt, len, type Pt, scale, sub } from "./vector.ts";

const ISLAND_CELL = 70;
const ISLAND_REACH = 3;
const LABEL_CHAR = 10;
const LABEL_HEIGHT = 17;
const PILL_CHAR = 8.4;

function markFootprint(layout: MapLayout, curriculum: Curriculum, grid: Grid) {
  const { originX, originY, cols, rows, cells } = grid;
  const mark = (x: number, y: number) => {
    const i = Math.floor((x - originX) / ISLAND_CELL);
    const j = Math.floor((y - originY) / ISLAND_CELL);
    if (i >= 0 && j >= 0 && i < cols && j < rows) cells[j * cols + i] = 1;
  };
  const markRect = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y += ISLAND_CELL / 2) for (let x = x0; x <= x1; x += ISLAND_CELL / 2) mark(x, y);
    mark(x1, y1);
  };
  const markText = (x: number, y: number, anchor: "start" | "middle" | "end", width: number, half: number) => {
    const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
    markRect(left, y - half, left + width, y + half);
  };
  for (const line of Object.values(layout.lines)) {
    for (let s = 0; s <= line.length; s += ISLAND_CELL / 2) {
      const p = line.pointAt(s);
      mark(p.x, p.y);
    }
  }
  for (const line of curriculum.lines) {
    for (const station of line.stations) {
      const { label } = layout.stations[station.id];
      markText(label.x, label.y, label.anchor, station.name.length * LABEL_CHAR, LABEL_HEIGHT);
    }
    const pill = layout.pills[line.id];
    markText(pill.x, pill.y, pill.anchor, `${line.phase} · ${line.short}`.length * PILL_CHAR, 16);
  }
}

export interface Surface {
  island: string;
  islandPolygon: Pt[];
  river: string;
  riverPolygon: Pt[];
}

interface Crossing {
  pt: Pt;
  tangent: Pt;
  lineId: string;
  into: boolean;
}

interface Tunnel {
  lineId: string;
  d: string;
}

function markWhere(grid: Grid, isInside: (centre: Pt) => boolean) {
  for (let j = 0; j < grid.rows; j++) {
    for (let i = 0; i < grid.cols; i++) {
      const centre = { x: grid.originX + (i + 0.5) * ISLAND_CELL, y: grid.originY + (j + 0.5) * ISLAND_CELL };
      if (isInside(centre)) grid.cells[j * grid.cols + i] = 1;
    }
  }
}

const isInCircle = (point: Pt, circle: { x: number; y: number; r: number }) => len(sub(point, circle)) <= circle.r;

const isInRiver = (point: Pt) =>
  isInCircle(point, RIVER.pool) ||
  RIVER.course.slice(1).some((to, index) => {
    const from = RIVER.course[index];
    const t = alongSegment(point, from, to);
    const width = from.w + (to.w - from.w) * t;
    return len(sub(point, add(from, scale(sub(to, from), t)))) <= width / 2 + 1;
  });

function outlinePath(grid: Grid, cells: Uint8Array): { d: string; polygon: Pt[] } {
  const loop = chamferSteps(mergeCollinear(traceOuterLoop(grid.cols, grid.rows, cells)));
  const polygon = loop.map((p) => ({ x: grid.originX + p.x * ISLAND_CELL, y: grid.originY + p.y * ISLAND_CELL }));
  return { d: polygon.length > 0 ? buildPath(polygon, true).d : "", polygon };
}

export function surfaceGeometry(layout: MapLayout, curriculum: Curriculum): Surface {
  const margin = ISLAND_CELL * (ISLAND_REACH + 3);
  const cols = Math.ceil((MAP_BOUNDS.w + margin * 2) / ISLAND_CELL);
  const rows = Math.ceil((MAP_BOUNDS.h + margin * 2) / ISLAND_CELL);
  const emptyGrid = (): Grid => ({
    originX: MAP_BOUNDS.x - margin,
    originY: MAP_BOUNDS.y - margin,
    cols,
    rows,
    cells: new Uint8Array(cols * rows),
  });

  const footprint = emptyGrid();
  markFootprint(layout, curriculum, footprint);
  markWhere(footprint, (centre) => isInCircle(centre, RIVER.headland));
  const grown = morph(cols, rows, footprint.cells, ISLAND_REACH, true);
  const land = morph(cols, rows, morph(cols, rows, grown, 1, true), 1, false);

  const water = emptyGrid();
  markWhere(water, isInRiver);
  const island = outlinePath(
    footprint,
    land.map((cell, index) => (water.cells[index] ? 0 : cell)),
  );
  const channel = outlinePath(
    footprint,
    land.map((cell, index) => (water.cells[index] ? cell : 0)),
  );
  return { island: island.d, islandPolygon: island.polygon, river: channel.d, riverPolygon: channel.polygon };
}

function insidePolygon(p: Pt, polygon: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function riverCrossings(layout: MapLayout, polygon: Pt[]): { portals: Crossing[]; tunnels: Tunnel[] } {
  const portals: Crossing[] = [];
  const tunnels: Tunnel[] = [];
  for (const line of Object.values(layout.lines)) {
    let inside = false;
    let entered = 0;
    for (let s = 0; s <= line.length; s += 3) {
      const pt = line.pointAt(s);
      const now = insidePolygon(pt, polygon);
      if (now === inside) continue;
      portals.push({ pt, tangent: line.tangentAt(s), lineId: line.id, into: now });
      if (now) entered = s;
      else {
        const pts: Pt[] = [];
        for (let t = entered; t <= s; t += 6) pts.push(line.pointAt(t));
        pts.push(pt);
        tunnels.push({ lineId: line.id, d: `M ${pts.map(fmt).join(" L ")}` });
      }
      inside = now;
    }
  }
  return { portals, tunnels };
}
