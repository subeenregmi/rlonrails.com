import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { allStations, CURRICULUM, findStation, type Line, type Station } from "@/lib/curriculum";
import type { MapLayout } from "@/lib/geometry/layout";
import { easeInOut } from "@/lib/motion";
import { isRead, type Progress } from "@/lib/progress";
import {
  dashArray,
  intervalsPath,
  lockFlowPhase,
  nodeAfter,
  nodeBefore,
  spanIntervals,
  type TrackPhase,
  trackNodes,
} from "./track-sections";

const SVG_NS = "http://www.w3.org/2000/svg";

type Job = (done: () => void) => void;

const svgElement = (name: "path" | "circle" | "rect", attributes: Record<string, string>) => {
  const element = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
};

const runAll = (jobs: Job[], done: () => void) => {
  if (jobs.length === 0) {
    done();
    return;
  }
  let left = jobs.length;
  for (const job of jobs) {
    job(() => {
      left--;
      if (left === 0) done();
    });
  }
};

const animate = (duration: number, draw: (progress: number) => void, done: () => void) => {
  const start = performance.now();
  const step = (now: number) => {
    const elapsed = Math.min(1, (now - start) / duration);
    draw(easeInOut(elapsed));
    if (elapsed < 1) requestAnimationFrame(step);
    else done();
  };
  requestAnimationFrame(step);
};

interface ReadAnimationOptions {
  progress: Progress;
  layout: MapLayout;
  colours: Record<string, string>;
  stationsRef: RefObject<Map<string, SVGGElement>>;
  layerRef: RefObject<SVGGElement | null>;
}

/**
 * Plays when stations become read: the station pops, the track fills towards
 * its read neighbours, then the dashed frontier grows towards the unread ones.
 * Returns the stations that are still playing, and which part they are at.
 */
export function useReadAnimation({ progress, layout, colours, stationsRef, layerRef }: ReadAnimationOptions) {
  const [animating, setAnimating] = useState<Map<string, TrackPhase>>(() => new Map());
  const previousReadRef = useRef<Set<string> | null>(null);

  const popStation = useCallback(
    (station: Station, colour: string) => {
      const element = stationsRef.current.get(station.id);
      if (!element) return;
      element.classList.remove("pop");
      element.getBoundingClientRect();
      element.classList.add("pop");
      element
        .querySelector(".core")
        ?.addEventListener("animationend", () => element.classList.remove("pop"), { once: true });

      const r = layout.stations[station.id].radius;
      const square = { x: String(-r), y: String(-r), width: String(r * 2), height: String(r * 2), rx: "3" };
      const ripple =
        station.tag === "exercise"
          ? svgElement("rect", { class: "ripple", ...square })
          : svgElement("circle", { class: "ripple", r: String(r) });
      ripple.style.setProperty("--c", colour);
      ripple.addEventListener("animationend", () => ripple.remove());
      element.appendChild(ripple);
    },
    [layout, stationsRef],
  );

  const fillTrack = useCallback(
    (line: Line, from: number, to: number, done: () => void) => {
      const layer = layerRef.current;
      if (!layer) {
        done();
        return;
      }
      const { d, length, pointAt } = layout.lines[line.id];
      const stroke = colours[line.id];
      const glow = svgElement("path", { d, class: "track-anim-glow", stroke });
      const fill = svgElement("path", { d, class: "track-anim", stroke });
      const head = svgElement("circle", { r: "7", fill: stroke, stroke: "#fff", "stroke-width": "2.5" });
      layer.append(glow, fill, head);

      const distance = to - from;
      const draw = (progressed: number) => {
        const headPos = from + distance * progressed;
        const intervals = spanIntervals(from, headPos, length).sort((a, b) => a[0] - b[0]);
        const dash = dashArray(intervals, length);
        fill.setAttribute("stroke-dasharray", dash);
        glow.setAttribute("stroke-dasharray", dash);

        const { x, y } = pointAt(headPos % length);
        head.setAttribute("cx", String(x));
        head.setAttribute("cy", String(y));
      };
      animate(260 + Math.min(1100, distance * 5), draw, () => {
        done();
        head.remove();
        for (const element of [glow, fill]) {
          element.style.transition = "opacity .4s";
          element.style.opacity = "0";
          setTimeout(() => element.remove(), 450);
        }
      });
    },
    [layout, colours, layerRef],
  );

  const growFrontier = useCallback(
    (line: Line, from: number, to: number, done: () => void) => {
      const layer = layerRef.current;
      if (!layer) {
        done();
        return;
      }
      const track = layout.lines[line.id];
      const dashed = svgElement("path", { class: "track-next", stroke: colours[line.id] });
      layer.append(dashed);
      lockFlowPhase(dashed);

      // The frontier grows backwards as often as forwards, so the distance has a
      // sign. A negative duration would never end.
      const distance = to - from;
      const duration = 220 + Math.min(900, Math.abs(distance) * 4);
      const draw = (progressed: number) =>
        dashed.setAttribute("d", intervalsPath(track, spanIntervals(from, from + distance * progressed, track.length)));
      animate(duration, draw, () => {
        done();
        setTimeout(() => dashed.remove(), 80);
      });
    },
    [layout, colours, layerRef],
  );

  useEffect(() => {
    const setPhase = (ids: string[], phase: TrackPhase | null) =>
      setAnimating((current) => {
        const phases = new Map(current);
        for (const id of ids) {
          if (phase) phases.set(id, phase);
          else phases.delete(id);
        }
        return phases;
      });

    const neighbours = (line: Line, id: string) => {
      const nodes = trackNodes(line, layout);
      const index = nodes.findIndex((node) => node.id === id);
      if (index < 0) return null;
      return { pos: nodes[index].pos, before: nodeBefore(line, nodes, index), after: nodeAfter(line, nodes, index) };
    };
    // On a line that closes on itself, the next stop can be past the end of the track.
    const ahead = (line: Line, from: number, to: number) => (to > from ? to : to + layout.lines[line.id].length);

    const fillsAround = (line: Line, id: string): Job[] => {
      const found = neighbours(line, id);
      if (!found) return [];
      const { pos, before, after } = found;
      const jobs: Job[] = [];
      if (before && isRead(progress, before.id))
        jobs.push((done) => fillTrack(line, before.pos, ahead(line, before.pos, pos), done));
      if (after && isRead(progress, after.id))
        jobs.push((done) => fillTrack(line, pos, ahead(line, pos, after.pos), done));
      return jobs;
    };

    const frontiersFrom = (line: Line, id: string): Job[] => {
      const found = neighbours(line, id);
      if (!found) return [];
      const { pos, before, after } = found;
      const jobs: Job[] = [];
      if (after && !isRead(progress, after.id))
        jobs.push((done) => growFrontier(line, pos, ahead(line, pos, after.pos), done));
      if (before && !isRead(progress, before.id)) {
        const behind = before.pos < pos ? before.pos : before.pos - layout.lines[line.id].length;
        jobs.push((done) => growFrontier(line, pos, behind, done));
      }
      return jobs;
    };

    const read = new Set(
      allStations(CURRICULUM)
        .map(({ id }) => id)
        .filter((id) => isRead(progress, id)),
    );
    const previousRead = previousReadRef.current;
    previousReadRef.current = read;
    if (!previousRead) return;
    const fresh = [...read].filter((id) => !previousRead.has(id));
    if (fresh.length === 0) return;

    setPhase(fresh, "fill");
    for (const id of fresh) {
      const found = findStation(CURRICULUM, id);
      if (!found) continue;
      const { station, line } = found;

      popStation(station, colours[line.id]);
      runAll(fillsAround(line, id), () => {
        setPhase([id], "grow");
        const frontiers = CURRICULUM.lines.flatMap((track) => frontiersFrom(track, id));
        runAll(frontiers, () => setPhase([id], null));
      });
    }
  }, [progress, layout, colours, popStation, fillTrack, growFrontier]);

  return animating;
}
