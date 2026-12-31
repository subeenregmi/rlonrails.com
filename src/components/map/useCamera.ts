import { type RefObject, useCallback, useEffect, useRef } from "react";
import { MAP_BOUNDS, START_VIEW } from "@/lib/curriculum/map";
import { clamp, type Pt, type Rect } from "@/lib/geometry/vector";
import { easeInOut, prefersReducedMotion } from "@/lib/motion";
import { type CameraListener, clampedCentre, clampedView, type Pinch, type View } from "./camera";

const MIN_VIEW_W = 420;
const MAX_VIEW_SCALE = 1.15;
const OPENING_VIEW_SCALE = 1.08;
// Past this the panel is the whole screen, and there is no map beside it to keep clear.
const MAX_HIDDEN = 0.75;
const SETTLE_DELAY = 160;
const GLIDE_FRICTION = 0.93;
const GLIDE_MIN_SPEED = 0.02;
const FRAME_MS = 16.6667;
const MAX_FRAME_MS = 64;

interface CameraOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  /** The side panel, which covers the right of the map while it is open. */
  panelRef: RefObject<HTMLElement | null>;
  panelOpen: boolean;
  /** What the camera may show, in map units. */
  world: Rect;
  openingFlightMs: number;
}

/**
 * The camera over the map. It writes the view straight to the SVG and to its
 * subscribers, because a React render for every frame of a pan is too slow.
 */
export function useCamera({ svgRef, panelRef, panelOpen, world, openingFlightMs }: CameraOptions) {
  const viewRef = useRef<View>({ ...MAP_BOUNDS });
  const listenersRef = useRef(new Set<CameraListener>());
  const mapBoxRef = useRef<DOMRect | null>(null);
  const hiddenRef = useRef(0);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const paintFrameRef = useRef<number | null>(null);
  const flightRef = useRef<number | null>(null);
  const glideRef = useRef<number | null>(null);

  const worldRef = useRef(world);
  const panelOpenRef = useRef(panelOpen);
  useEffect(() => {
    worldRef.current = world;
    panelOpenRef.current = panelOpen;
  }, [world, panelOpen]);

  const measureMapBox = useCallback(() => {
    mapBoxRef.current = svgRef.current?.parentElement?.getBoundingClientRect() ?? new DOMRect(0, 0, 1200, 1000);
    return mapBoxRef.current;
  }, [svgRef]);
  const mapBox = useCallback(() => mapBoxRef.current ?? measureMapBox(), [measureMapBox]);

  /** The fraction of the map's width under the panel. */
  const measureHidden = useCallback(
    (open: boolean) => {
      const panelW = open ? (panelRef.current?.getBoundingClientRect().width ?? 0) : 0;
      const fraction = panelW / mapBox().width;
      hiddenRef.current = fraction < MAX_HIDDEN ? fraction : 0;
      return hiddenRef.current;
    },
    [panelRef, mapBox],
  );
  useEffect(() => {
    measureHidden(panelOpen);
  }, [panelOpen, measureHidden]);

  const aspect = useCallback(() => {
    const { width, height } = mapBox();
    return width < 10 || height < 10 ? 1.2 : width / height;
  }, [mapBox]);
  const unitsPerPixel = useCallback(() => viewRef.current.w / mapBox().width, [mapBox]);
  const clampWidth = useCallback((w: number) => clamp(w, MIN_VIEW_W, worldRef.current.w * MAX_VIEW_SCALE), []);
  const isFlying = useCallback(() => flightRef.current !== null, []);
  const view = useCallback(() => viewRef.current, []);
  /** The share of the map's width that the panel leaves visible. */
  const seenShare = useCallback(() => 1 - hiddenRef.current, []);
  const seenWidth = useCallback(() => viewRef.current.w * seenShare(), [seenShare]);

  const toMap = useCallback(
    (clientX: number, clientY: number): Pt => {
      const box = mapBox();
      const { x, y } = viewRef.current;
      return { x: x + (clientX - box.left) * unitsPerPixel(), y: y + (clientY - box.top) * unitsPerPixel() };
    },
    [mapBox, unitsPerPixel],
  );
  const toScreen = useCallback(
    (pt: Pt): Pt => {
      const { x, y, w } = viewRef.current;
      const pixelsPerUnit = mapBox().width / w;
      return { x: (pt.x - x) * pixelsPerUnit, y: (pt.y - y) * pixelsPerUnit };
    },
    [mapBox],
  );

  const subscribe = useCallback((listener: CameraListener) => {
    listenersRef.current.add(listener);
    listener(viewRef.current);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  // The view box is the only camera during a gesture. A scaled bitmap changes
  // raster scale in the middle of a zoom, and the handoff at rest is visible.
  const paint = useCallback(() => {
    paintFrameRef.current = null;
    const svg = svgRef.current;
    if (!svg) return;
    const painted = { ...viewRef.current };
    const viewBox = `${painted.x} ${painted.y} ${painted.w} ${painted.h}`;
    if (svg.getAttribute("viewBox") !== viewBox) svg.setAttribute("viewBox", viewBox);
    for (const listener of listenersRef.current) listener(painted);
  }, [svgRef]);

  const cancelSettle = useCallback(() => {
    if (settleTimerRef.current === null) return;
    clearTimeout(settleTimerRef.current);
    settleTimerRef.current = null;
  }, []);

  /** Paint the view now and start the idle animations of the map again. */
  const settle = useCallback(() => {
    cancelSettle();
    if (paintFrameRef.current !== null) cancelAnimationFrame(paintFrameRef.current);
    paint();
    svgRef.current?.classList.remove("moving");
  }, [paint, cancelSettle, svgRef]);

  // Pointer events can arrive faster than the display refreshes, so the SVG,
  // the trains and the minimap all get the view once per frame.
  const render = useCallback(
    (settleSoon: boolean) => {
      const svg = svgRef.current;
      if (!svg) return;
      if (flightRef.current === null)
        viewRef.current = clampedView(viewRef.current, worldRef.current, viewRef.current.w * hiddenRef.current);
      svg.classList.add("moving");
      if (paintFrameRef.current === null) paintFrameRef.current = requestAnimationFrame(paint);
      if (settleSoon) {
        cancelSettle();
        settleTimerRef.current = setTimeout(settle, SETTLE_DELAY);
      }
    },
    [paint, settle, cancelSettle, svgRef],
  );

  const stopGlide = useCallback(() => {
    if (glideRef.current === null) return;
    cancelAnimationFrame(glideRef.current);
    glideRef.current = null;
  }, []);
  const stop = useCallback(() => {
    stopGlide();
    if (flightRef.current === null) return;
    cancelAnimationFrame(flightRef.current);
    flightRef.current = null;
  }, [stopGlide]);

  const moveTo = useCallback(
    (x: number, y: number, settleSoon: boolean) => {
      viewRef.current = { ...viewRef.current, x, y };
      render(settleSoon);
    },
    [render],
  );

  const centreOn = useCallback(
    (centre: Pt, width: number) => {
      const w = clampWidth(width);
      const h = w / aspect();
      viewRef.current = { x: centre.x - w / 2, y: centre.y - h / 2, w, h };
      render(false);
    },
    [render, aspect, clampWidth],
  );

  const zoomAt = useCallback(
    (factor: number, clientX: number, clientY: number, settleSoon = true) => {
      const focus = toMap(clientX, clientY);
      const { x, y, w } = viewRef.current;
      const zoomedW = clampWidth(w * factor);
      const k = zoomedW / w;
      viewRef.current = {
        x: focus.x - (focus.x - x) * k,
        y: focus.y - (focus.y - y) * k,
        w: zoomedW,
        h: zoomedW / aspect(),
      };
      render(settleSoon);
    },
    [render, aspect, toMap, clampWidth],
  );

  const pinch = useCallback(
    (from: Pinch, to: Pinch) => {
      const { x, y } = viewRef.current;
      viewRef.current = {
        ...viewRef.current,
        x: x - (to.mid.x - from.mid.x) * unitsPerPixel(),
        y: y - (to.mid.y - from.mid.y) * unitsPerPixel(),
      };
      zoomAt(from.dist / to.dist, to.mid.x, to.mid.y, false);
    },
    [unitsPerPixel, zoomAt],
  );

  /** Carry on at this speed, in pixels per millisecond, and slow down to a stop. */
  const glide = useCallback(
    (velocity: Pt) => {
      let { x: speedX, y: speedY } = velocity;
      let last = performance.now();

      const step = (now: number) => {
        const elapsed = Math.min(MAX_FRAME_MS, now - last);
        last = now;
        const decay = GLIDE_FRICTION ** (elapsed / FRAME_MS);
        speedX *= decay;
        speedY *= decay;

        const { x, y } = viewRef.current;
        const stepX = speedX * elapsed * unitsPerPixel();
        const stepY = speedY * elapsed * unitsPerPixel();
        moveTo(x - stepX, y - stepY, false);

        const isBlockedX = Math.abs(viewRef.current.x - x) < Math.abs(stepX) / 2;
        const isBlockedY = Math.abs(viewRef.current.y - y) < Math.abs(stepY) / 2;
        if (isBlockedX) speedX = 0;
        if (isBlockedY) speedY = 0;

        if (Math.hypot(speedX, speedY) < GLIDE_MIN_SPEED) {
          glideRef.current = null;
          settle();
          return;
        }
        glideRef.current = requestAnimationFrame(step);
      };
      glideRef.current = requestAnimationFrame(step);
    },
    [moveTo, settle, unitsPerPixel],
  );

  /** Fly so that the point is centred, and the width shown, in the part of the map that the panel leaves visible. */
  const flyTo = useCallback(
    (centre: Pt, seenW: number, duration = 850) => {
      stop();
      cancelSettle();

      const { x, y, w, h } = viewRef.current;
      const from = { x: x + w / 2, y: y + h / 2, w };

      // Only the landing is clamped. A clamp on every frame holds the camera
      // while the view is wider than the world, and then the path bends.
      const bounds = worldRef.current;
      const targetW = clampWidth(seenW / (1 - hiddenRef.current));
      const hiddenW = targetW * hiddenRef.current;
      const target = {
        x: clampedCentre(centre.x, bounds.x, bounds.w, targetW - hiddenW) + hiddenW / 2,
        y: clampedCentre(centre.y, bounds.y, bounds.h, targetW / aspect()),
        w: targetW,
      };

      const start = performance.now();
      const flightMs = prefersReducedMotion() ? 1 : duration;
      const step = (now: number) => {
        const k = easeInOut(Math.min(1, (now - start) / flightMs));
        const between = (a: number, b: number) => a + (b - a) * k;
        centreOn({ x: between(from.x, target.x), y: between(from.y, target.y) }, between(from.w, target.w));
        if (k < 1) {
          flightRef.current = requestAnimationFrame(step);
          return;
        }

        // The last render comes after the flight has ended, so it clamps a view
        // whose map changed shape on the way.
        flightRef.current = null;
        render(false);
        settle();
      };
      flightRef.current = requestAnimationFrame(step);
    },
    [centreOn, settle, clampWidth, stop, cancelSettle, aspect, render],
  );

  useEffect(() => {
    const wrap = svgRef.current?.parentElement;
    if (!wrap) return;

    const keepCentre = () => {
      measureMapBox();
      measureHidden(panelOpenRef.current);
      if (isFlying()) return;
      const { x, y, w, h } = viewRef.current;
      centreOn({ x: x + w / 2, y: y + h / 2 }, w);
      settle();
    };
    const observer = new ResizeObserver(keepCentre);
    observer.observe(wrap);
    window.addEventListener("scroll", measureMapBox, { passive: true });
    window.visualViewport?.addEventListener("resize", measureMapBox);

    measureMapBox();
    const { x, y, w, h } = worldRef.current;
    centreOn({ x: x + w / 2, y: y + h / 2 }, Math.max(w, h * aspect()) * OPENING_VIEW_SCALE);
    settle();
    flyTo({ x: START_VIEW.cx, y: START_VIEW.cy }, Math.max(START_VIEW.w, START_VIEW.h * aspect()), openingFlightMs);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measureMapBox);
      window.visualViewport?.removeEventListener("resize", measureMapBox);
      stop();
      cancelSettle();
      if (paintFrameRef.current !== null) cancelAnimationFrame(paintFrameRef.current);
      paintFrameRef.current = null;
    };
  }, [
    svgRef,
    centreOn,
    settle,
    flyTo,
    stop,
    cancelSettle,
    aspect,
    isFlying,
    measureMapBox,
    measureHidden,
    openingFlightMs,
  ]);

  return {
    subscribe,
    view,
    mapBox,
    aspect,
    seenShare,
    seenWidth,
    unitsPerPixel,
    toScreen,
    measureHidden,
    isFlying,
    stop,
    settle,
    moveTo,
    centreOn,
    zoomAt,
    pinch,
    glide,
    flyTo,
  };
}

export type Camera = ReturnType<typeof useCamera>;
