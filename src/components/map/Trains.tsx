"use client";

import { memo, useEffect, useRef } from "react";
import type { MapLayout } from "@/lib/geometry/layout";
import { clamp } from "@/lib/geometry/vector";
import { prefersReducedMotion } from "@/lib/motion";
import type { CameraListener, View } from "./camera";
import { LIVERIES, type Livery } from "./liveries";
import type { Interval } from "./track-sections";
import {
  buildRoute,
  CAR,
  containing,
  HALF_CAR,
  moveTrain,
  pickCars,
  type Route,
  SPACING,
  type Train,
  tailOffset,
  wrapPos,
} from "./train-motion";

interface TrainsProps {
  layout: MapLayout;
  intervals: Record<string, Interval[]>;
  count: number;
  focusLineId: string | null;
  subscribe: (listener: CameraListener) => () => void;
  /** Water the trains disappear under, as an SVG path in map units. */
  river: string;
  /** How long after mounting the trains fade in; the intro's line drawing runs first. */
  revealAfterMs: number;
}

const CULL_MARGIN = 60;
const DIM = 0.12;
const DIM_SECONDS = 0.35;
const REVEAL_MS = 600;
const MAX_DPR = 2;
const VISIBILITY_CHECK_FRAMES = 30;
const HEAD_LAMP = "#FFF3C4";
const TAIL_LAMP = "#FF4D4D";

const shuffled = <T,>(list: T[]) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const inView = (view: View | null, x: number, y: number, margin: number) =>
  !view ||
  (x >= view.x - margin && x <= view.x + view.w + margin && y >= view.y - margin && y <= view.y + view.h + margin);

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

/** One carriage in its own frame: x along the track, the body centred on the origin. */
function drawCar(ctx: CanvasRenderingContext2D, livery: Livery, head: boolean, tail: boolean) {
  roundRect(ctx, -HALF_CAR, -7.5, CAR, 15, 3.5);
  ctx.fillStyle = livery.body;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = livery.edge;
  ctx.stroke();
  roundRect(ctx, -HALF_CAR + 1, 2.2, CAR - 2, 2.6, 1.3);
  ctx.fillStyle = livery.band;
  ctx.fill();
  ctx.fillStyle = livery.windows;
  for (const wx of [-9.5, -2.3, 4.9]) {
    roundRect(ctx, wx, -4.6, 4.6, 4.2, 1);
    ctx.fill();
  }
  if (head) {
    ctx.beginPath();
    ctx.arc(HALF_CAR - 1.4, 0, 1.7, 0, Math.PI * 2);
    ctx.fillStyle = HEAD_LAMP;
    ctx.fill();
  }
  if (tail) {
    ctx.beginPath();
    ctx.arc(-HALF_CAR + 1.4, 0, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = TAIL_LAMP;
    ctx.fill();
  }
}

/**
 * The trains are on a canvas over the map, because anything that moves inside
 * the map's SVG makes the browser draw the whole map again on every frame.
 */
export const Trains = memo(function TrainsCanvas({
  layout,
  intervals,
  count,
  focusLineId,
  subscribe,
  river,
  revealAfterMs,
}: TrainsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trainsRef = useRef<Train[]>([]);
  const routesRef = useRef<Record<string, Route>>({});
  const liveriesRef = useRef<Livery[]>([]);
  const liveryIndex = useRef(0);
  const viewRef = useRef<View | null>(null);
  const focusRef = useRef<string | null>(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const revealRef = useRef(revealAfterMs);

  useEffect(
    () =>
      subscribe((view) => {
        viewRef.current = view;
      }),
    [subscribe],
  );
  useEffect(() => {
    focusRef.current = focusLineId;
  }, [focusLineId]);

  useEffect(() => {
    const routes: Record<string, Route> = {};
    const weights: Record<string, number> = {};
    for (const [lineId, list] of Object.entries(intervals)) {
      const route = buildRoute(lineId, list, layout);
      if (!route) continue;
      routes[lineId] = route;
      weights[lineId] = route.intervals.reduce((n, [a, b]) => n + (b - a), 0);
    }
    routesRef.current = routes;
    const lineIds = Object.keys(routes);
    const assigned: Record<string, number> = Object.fromEntries(lineIds.map((id) => [id, 0]));
    const kept = trainsRef.current.filter((t) => routes[t.lineId]).slice(0, lineIds.length > 0 ? count : 0);
    for (const t of kept) {
      assigned[t.lineId]++;
      if (t.phase === "approach" || t.target === null) continue;
      const iv = containing(routes[t.lineId], t.s);
      const onRoute = iv !== null && t.target.pos >= iv[0] - 0.01 && t.target.pos <= iv[1] + 0.01;
      if (!onRoute) t.target = null;
    }
    const pickLine = () =>
      lineIds.reduce(
        (best, id) => (assigned[id] / weights[id] < assigned[best] / weights[best] ? id : best),
        lineIds[0],
      );
    const nextLivery = () => {
      if (liveryIndex.current % LIVERIES.length === 0) liveriesRef.current = shuffled(LIVERIES);
      return liveriesRef.current[liveryIndex.current++ % LIVERIES.length];
    };
    while (kept.length < count && lineIds.length > 0) {
      const lineId = pickLine();
      assigned[lineId]++;
      const route = routes[lineId];
      const iv = route.intervals[Math.floor(Math.random() * route.intervals.length)];
      const startStation = route.stations.filter((p) => p >= iv[0] && p <= iv[1]);
      const from = startStation.length > 0 ? startStation[Math.floor(Math.random() * startStation.length)] : iv[0];
      const dir: 1 | -1 = from >= iv[1] - 0.5 ? -1 : from <= iv[0] + 0.5 ? 1 : Math.random() < 0.5 ? 1 : -1;
      kept.push({
        lineId,
        s: from - dir * HALF_CAR,
        dir,
        speed: 62 + Math.random() * 38,
        cars: pickCars(),
        stopChance: 0.45 + Math.random() * 0.4,
        livery: nextLivery(),
        phase: "dwell",
        dwell: 0.4 + Math.random() * 4,
        stopAt: null,
        departAt: from,
        reverseAfterStop: false,
        lastStop: from,
        target: null,
        alpha: 1,
      });
    }
    trainsRef.current = kept;
  }, [intervals, count, layout]);

  // Keep the bitmap the size of the canvas box, at a capped pixel ratio: the
  // carriages are a few pixels tall, and a 3x bitmap costs more to clear than
  // it adds.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const water = river ? new Path2D(river) : null;
    const revealAt = performance.now() + (prefersReducedMotion() ? 0 : revealRef.current);
    let last = performance.now();
    let frame = 0;
    let frames = 0;
    let shown = true;
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // The map is hidden under the station panel on phones; there is nothing
      // to draw and no point moving the trains underneath it.
      if (frames++ % VISIBILITY_CHECK_FRAMES === 0) shown = getComputedStyle(canvas).visibility !== "hidden";
      if (!shown) return;
      const view = viewRef.current;
      const focus = focusRef.current;
      const { w, dpr } = sizeRef.current;
      if (!view || w === 0) return;
      const reveal = clamp((now - revealAt) / REVEAL_MS, 0, 1);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (reveal === 0) return;
      // Map units to canvas pixels, then everything below is in map units.
      const k = (w / view.w) * dpr;
      ctx.setTransform(k, 0, 0, k, -view.x * k, -view.y * k);
      ctx.save();
      if (water) {
        const clip = new Path2D();
        clip.rect(
          view.x - CULL_MARGIN * 4,
          view.y - CULL_MARGIN * 4,
          view.w + CULL_MARGIN * 8,
          view.h + CULL_MARGIN * 8,
        );
        clip.addPath(water);
        ctx.clip(clip, "evenodd");
      }

      for (const train of trainsRef.current) {
        const route = routesRef.current[train.lineId];
        const line = layout.lines[train.lineId];
        if (!route || !line) continue;
        const wanted = focus && train.lineId !== focus ? DIM : 1;
        const rate = Math.min(1, dt / DIM_SECONDS);
        train.alpha += (wanted - train.alpha) * rate;
        if (Math.abs(train.alpha - wanted) < 0.005) train.alpha = wanted;
        if (!moveTrain(train, route, dt)) continue;

        const head = line.pointAt(wrapPos(route, train.s));
        if (!inView(view, head.x, head.y, tailOffset(train.cars) + CULL_MARGIN)) continue;

        ctx.globalAlpha = reveal * train.alpha;
        for (let c = 0; c < train.cars; c++) {
          const raw = train.s - train.dir * c * SPACING;
          const sk = wrapPos(route, raw);
          if (!route.wraps && !containing(route, sk)) continue;
          let visible = CAR;
          let anchor = -HALF_CAR;
          if (train.phase === "approach" && train.stopAt !== null) {
            visible = Math.min(CAR, Math.max(0, (train.stopAt - raw) * train.dir + HALF_CAR));
          } else if (train.phase === "depart") {
            visible = Math.min(CAR, Math.max(0, (raw - train.departAt) * train.dir + HALF_CAR));
            anchor = HALF_CAR;
          }
          const sx = visible / CAR;
          if (sx <= 0.01) continue;
          const p = line.pointAt(sk);
          const t = line.tangentAt(sk);
          const angle = Math.atan2(t.y, t.x) + (train.dir < 0 ? Math.PI : 0);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(angle);
          // Carriages slide out of a station as they leave and into one as they
          // arrive: squash along the track about the platform end.
          ctx.translate(anchor, 0);
          ctx.scale(sx, 1);
          ctx.translate(-anchor, 0);
          drawCar(ctx, train.livery, c === 0, c === train.cars - 1);
          ctx.restore();
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [layout, river]);

  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex is not focusable
    <canvas
      ref={canvasRef}
      className="trains-canvas pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    />
  );
});
