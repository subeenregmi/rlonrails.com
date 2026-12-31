import type { River, Zone } from "./types.ts";

export const MAP_BOUNDS = { x: -420, y: 50, w: 4350, h: 2160 };
export const START_VIEW = { cx: 1220, cy: 990, w: 1560, h: 1050 };
export const ZONES: Zone[] = [
  { x: -390, y: 78, w: 4290, h: 2106, label: "Zone 4 · Specialised tracks & theory" },
  { x: -104, y: 195, w: 3744, h: 1755, label: "Zone 3 · Frontier" },
  { x: 234, y: 325, w: 2600, h: 1300, label: "Zone 2 · Deep RL" },
  { x: 494, y: 494, w: 1508, h: 988, label: "Zone 1 · Foundations" },
];

export const RIVER: River = {
  course: [
    { x: 1295, y: 2800, w: 760 },
    { x: 1295, y: 2600, w: 640 },
    { x: 1295, y: 2450, w: 460 },
    { x: 1295, y: 2330, w: 300 },
    { x: 1295, y: 2230, w: 180 },
    { x: 1295, y: 2160, w: 110 },
    { x: 1295, y: 2100, w: 70 },
    { x: 1295, y: 1780, w: 104 },
    { x: 1365, y: 1710, w: 104 },
    { x: 1365, y: 1520, w: 104 },
    { x: 1295, y: 1450, w: 104 },
    { x: 1295, y: 1160, w: 70 },
  ],
  pool: { x: 1295, y: 1160, r: 112 },
  headland: { x: 1295, y: 2330, r: 260 },
};
