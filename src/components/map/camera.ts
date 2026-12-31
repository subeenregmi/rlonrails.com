import { clamp, type Pt, type Rect } from "@/lib/geometry/vector";

export type View = Rect;
export type CameraListener = (view: View) => void;

/** The view may run past the world by the width that the panel hides, so the visible part stays inside the world. */
export const clampedView = (view: View, world: Rect, hiddenW: number): View => {
  const seenW = view.w - hiddenW;
  const maxX = world.x + world.w;
  const maxY = world.y + world.h;
  return {
    ...view,
    x: seenW >= world.w ? world.x + (world.w - seenW) / 2 : clamp(view.x, world.x, maxX - seenW),
    y: view.h >= world.h ? (world.y + maxY - view.h) / 2 : clamp(view.y, world.y, maxY - view.h),
  };
};

/** The nearest centre that keeps the view inside the world, or the middle when the view is the larger of the two. */
export const clampedCentre = (centre: number, low: number, size: number, extent: number) =>
  extent >= size ? low + size / 2 : clamp(centre, low + extent / 2, low + size - extent / 2);

export interface Pinch {
  dist: number;
  mid: Pt;
}

export const pinchOf = (pointers: Map<number, Pt>): Pinch => {
  const [a, b] = [...pointers.values()];
  return { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
};

export interface Sample extends Pt {
  t: number;
}

export const FLICK_WINDOW = 100;
const FLICK_STALE = 60;
const FLICK_MIN_MS = 8;
const FLICK_MIN_SPEED = 0.08;
const FLICK_MAX_SPEED = 6;

/** The speed of a drag as it was released, in pixels per millisecond. Null when the pointer had stopped. */
export const flickVelocity = (trail: Sample[], now: number): Pt | null => {
  const last = trail.at(-1);
  if (!last || now - last.t > FLICK_STALE) return null;

  const [first] = trail;
  const elapsed = last.t - first.t;
  if (elapsed < FLICK_MIN_MS) return null;

  const velocity = {
    x: clamp((last.x - first.x) / elapsed, -FLICK_MAX_SPEED, FLICK_MAX_SPEED),
    y: clamp((last.y - first.y) / elapsed, -FLICK_MAX_SPEED, FLICK_MAX_SPEED),
  };
  return Math.hypot(velocity.x, velocity.y) < FLICK_MIN_SPEED ? null : velocity;
};
