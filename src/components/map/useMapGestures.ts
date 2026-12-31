import { type PointerEvent, type RefObject, useCallback, useEffect, useRef } from "react";
import type { Pt } from "@/lib/geometry/vector";
import { prefersReducedMotion } from "@/lib/motion";
import { FLICK_WINDOW, flickVelocity, type Pinch, pinchOf, type Sample } from "./camera";
import type { Camera } from "./useCamera";

const DRAG_THRESHOLD = 4;
const WHEEL_ZOOM_SPEED = 0.01;

interface Drag {
  start: Pt;
  view: Pt;
  moved: boolean;
  target: Element;
  trail: Sample[];
}

interface MapGestureOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  /** Covers the map during a drag, so nothing under the pointer reacts to it. */
  shieldRef: RefObject<HTMLDivElement | null>;
  camera: Camera;
  /** The camera started to move under the pointer. */
  onMoveStart: () => void;
  onHover: (target: Element) => void;
  onTap: (target: Element) => void;
}

export function useMapGestures({ svgRef, shieldRef, camera, onMoveStart, onHover, onTap }: MapGestureOptions) {
  const { view, unitsPerPixel, stop, settle, moveTo, zoomAt, pinch, glide } = camera;
  const pointersRef = useRef(new Map<number, Pt>());
  const dragRef = useRef<Drag | null>(null);
  const pinchRef = useRef<Pinch | null>(null);

  // A drag that starts on the map still extends the browser's selection into
  // the panel beside it, so the whole page stops selecting for the pan.
  const setDragging = useCallback(
    (on: boolean) => {
      shieldRef.current?.classList.toggle("hidden", !on);
      document.body.classList.toggle("map-dragging", on);
      if (on) globalThis.getSelection()?.removeAllRanges();
    },
    [shieldRef],
  );
  useEffect(() => () => document.body.classList.remove("map-dragging"), []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      stop();
      onMoveStart();
      if (event.ctrlKey || event.metaKey) {
        zoomAt(Math.exp(event.deltaY * WHEEL_ZOOM_SPEED), event.clientX, event.clientY);
        return;
      }
      const { x, y } = view();
      moveTo(x + event.deltaX * unitsPerPixel(), y + event.deltaY * unitsPerPixel(), true);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [svgRef, view, unitsPerPixel, stop, moveTo, zoomAt, onMoveStart]);

  // WebKit zooms the page through its own gesture events, which the CSS
  // touch-action does not govern. They are blocked over the map only, so the
  // panel and the reading pages still zoom.
  useEffect(() => {
    const isOverMap = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest(".map-wrap"));
    const stopGesture = (event: Event) => {
      if (isOverMap(event.target)) event.preventDefault();
    };
    const stopPinch = (event: TouchEvent) => {
      if (event.touches.length > 1 && isOverMap(event.target)) event.preventDefault();
    };
    const pageGestures = ["gesturestart", "gesturechange", "gestureend"];

    for (const name of pageGestures) document.addEventListener(name, stopGesture, { passive: false });
    document.addEventListener("touchmove", stopPinch, { passive: false });
    return () => {
      for (const name of pageGestures) document.removeEventListener(name, stopGesture);
      document.removeEventListener("touchmove", stopPinch);
    };
  }, []);

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    // A press can come before the wheel has settled. Settle now, so that the
    // idle animations start again when the press never becomes a pan.
    stop();
    settle();

    const point = { x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointersRef.current.size > 2) return;
    if (pointersRef.current.size === 2) {
      dragRef.current = null;
      pinchRef.current = pinchOf(pointersRef.current);
      setDragging(true);
      onMoveStart();
      return;
    }

    const { x, y } = view();
    dragRef.current = {
      start: point,
      view: { x, y },
      moved: false,
      target: event.target as Element,
      trail: [{ ...point, t: event.timeStamp }],
    };
  };

  const continuePinch = (from: Pinch) => {
    if (pointersRef.current.size < 2) return;
    const to = pinchOf(pointersRef.current);
    pinch(from, to);
    pinchRef.current = to;
  };

  const continueDrag = (drag: Drag, event: PointerEvent) => {
    const dx = event.clientX - drag.start.x;
    const dy = event.clientY - drag.start.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      setDragging(true);
      onMoveStart();
    }

    drag.trail.push({ x: event.clientX, y: event.clientY, t: event.timeStamp });
    while (drag.trail.length > 2 && event.timeStamp - drag.trail[0].t > FLICK_WINDOW) drag.trail.shift();
    moveTo(drag.view.x - dx * unitsPerPixel(), drag.view.y - dy * unitsPerPixel(), false);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const pointers = pointersRef.current;
    if (pointers.has(event.pointerId)) pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pinchRef.current) continuePinch(pinchRef.current);
    else if (dragRef.current) continueDrag(dragRef.current, event);
    else if (event.pointerType === "mouse") onHover(event.target as Element);
  };

  /** Whether the pointer belonged to a pinch, which ends when its last finger lifts. */
  const releasedPinch = (event: PointerEvent) => {
    pointersRef.current.delete(event.pointerId);
    if (!pinchRef.current) return false;
    if (pointersRef.current.size === 0) {
      pinchRef.current = null;
      setDragging(false);
      settle();
    }
    return true;
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (releasedPinch(event)) return;
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);

    if (drag && !drag.moved) {
      onTap(drag.target);
      return;
    }
    const flick = drag && !prefersReducedMotion() ? flickVelocity(drag.trail, event.timeStamp) : null;
    if (flick) glide(flick);
    else settle();
  };

  const onPointerCancel = (event: PointerEvent<SVGSVGElement>) => {
    if (releasedPinch(event)) return;
    dragRef.current = null;
    setDragging(false);
    settle();
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
