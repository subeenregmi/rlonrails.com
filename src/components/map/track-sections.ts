import type { Line } from "@/lib/curriculum";
import { isThrough, type LineLayout, type MapLayout } from "@/lib/geometry/layout";
import { fmt } from "@/lib/geometry/vector";
import { isRead, type Progress } from "@/lib/progress";

export type Interval = [number, number];

export function dashArray(intervals: Interval[], total: number): string {
  const parts = [0];
  let cursor = 0;
  for (const [a, b] of intervals) {
    parts.push(Math.max(0, a - cursor), Math.max(0, b - Math.max(a, cursor)));
    cursor = Math.max(cursor, b);
  }
  parts.push(total * 2);
  return parts.map((v) => v.toFixed(1)).join(" ");
}

interface TrackNode {
  id: string;
  pos: number;
}

export type TrackPhase = "fill" | "grow";

export const trackNodes = (line: Line, layout: MapLayout): TrackNode[] => {
  const l = layout.lines[line.id];
  const nodes: TrackNode[] = line.stations.map((station) => ({ id: station.id, pos: layout.stations[station.id].pos }));
  if (line.from) nodes.unshift({ id: line.from, pos: 0 });
  const last = line.path.at(-1);
  if (last && isThrough(last)) nodes.push({ id: last.through, pos: l.length });
  return nodes;
};

export const nodeBefore = (line: Line, nodes: TrackNode[], index: number): TrackNode | null =>
  nodes[index - 1] ?? (line.closed ? (nodes.at(-1) ?? null) : null);

export const nodeAfter = (line: Line, nodes: TrackNode[], index: number): TrackNode | null =>
  nodes[index + 1] ?? (line.closed ? nodes[0] : null);

const segmentPath = (l: LineLayout, a: number, b: number) => {
  const steps = Math.max(2, Math.ceil((b - a) / 6));
  const pts = Array.from({ length: steps + 1 }, (_, k) => l.pointAt(a + ((b - a) * k) / steps));
  return `M ${pts.map(fmt).join(" L ")}`;
};

export const intervalsPath = (l: LineLayout, intervals: Interval[]) =>
  intervals.map(([a, b]) => segmentPath(l, a, b)).join(" ");

export const spanIntervals = (anchor: number, head: number, length: number): Interval[] => {
  if (head >= anchor)
    return head <= length
      ? [[anchor, head]]
      : [
          [anchor, length],
          [0, head - length],
        ];
  return head >= 0
    ? [[head, anchor]]
    : [
        [0, anchor],
        [length + head, length],
      ];
};

// Every dashed frontier flows in step. Reading the animations is deferred a
// frame: done inside React's commit it forces a synchronous style recalc of
// the whole map, once per path, while the tree is at its dirtiest.
export const lockFlowPhase = (el: SVGPathElement | null) => {
  if (!el) return;
  requestAnimationFrame(() => {
    if (!el.isConnected) return;
    for (const a of el.getAnimations()) {
      if ((a as CSSAnimation).animationName === "next-flow") a.startTime = 0;
    }
  });
};

interface TrackSections {
  /** Between two read stations, drawn in the line's colour. */
  solid: Interval[];
  /** From a read station to an unread one, drawn dashed, as an SVG path. */
  frontier: string;
}

export function trackSections(
  line: Line,
  layout: MapLayout,
  progress: Progress,
  animating: Map<string, TrackPhase>,
): TrackSections {
  const track = layout.lines[line.id];
  const nodes = trackNodes(line, layout);
  const solid: Interval[] = [];
  const dashed: Interval[] = [];

  nodes.forEach((node, index) => {
    const next = nodeAfter(line, nodes, index);
    if (!next) return;
    const isNodeRead = isRead(progress, node.id);
    const isNextRead = isRead(progress, next.id);
    if (!isNodeRead && !isNextRead) return;

    const section: Interval[] =
      next.pos > node.pos
        ? [[node.pos, next.pos]]
        : [
            [node.pos, track.length],
            [0, next.pos],
          ];
    if (isNodeRead && isNextRead) {
      const isFilling = animating.get(node.id) === "fill" || animating.get(next.id) === "fill";
      (isFilling ? dashed : solid).push(...section);
      return;
    }
    const readId = isNodeRead ? node.id : next.id;
    if (!animating.has(readId)) dashed.push(...section);
  });

  return { solid: solid.sort((a, b) => a[0] - b[0]), frontier: intervalsPath(track, dashed) };
}
