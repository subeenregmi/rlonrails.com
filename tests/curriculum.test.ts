import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { CURRICULUM } from "../src/lib/curriculum/index.ts";
import { computeLayout } from "../src/lib/geometry/layout.ts";

const { lines, links, spineOrder, stages } = CURRICULUM;
const stations = lines.flatMap((line) => line.stations);
const resources = stations.flatMap((station) => station.resources);

test("every id is used once", () => {
  const deliverables = stations.flatMap((station) => station.deliverables ?? []);
  const ids = [...lines, ...stations, ...resources, ...deliverables].map((item) => item.id);

  const repeated = ids.filter((id, index) => ids.indexOf(id) !== index);

  assert.deepEqual(repeated, []);
});

test("every line file is on the map under its own address", () => {
  const files = readdirSync(new URL("../src/lib/curriculum/lines", import.meta.url));
  const expectedFiles = lines.map((line) => `${line.slug}.ts`);

  assert.deepEqual(new Set(files), new Set(expectedFiles));
});

test("every reference names a line or a station that exists", () => {
  const lineIds = new Set(lines.map((line) => line.id));
  const stationIds = new Set(stations.map((station) => station.id));

  const stationReferences = [
    ...stations.flatMap(({ id, prereqs = [] }) => prereqs.map((target) => ({ from: `prereqs of ${id}`, target }))),
    ...resources.flatMap(({ id, from }) => (from ? [{ from: `resource ${id}`, target: from }] : [])),
    ...links.flatMap((link) => link.map((target) => ({ from: `link ${link.join(" to ")}`, target }))),
  ];
  const lineReferences = [
    ...spineOrder.map((target) => ({ from: "SPINE_ORDER", target })),
    ...stages.flatMap((stage) => stage.lines.map((target) => ({ from: `stage ${stage.id}`, target }))),
  ];
  const broken = [
    ...stationReferences.filter(({ target }) => !stationIds.has(target)),
    ...lineReferences.filter(({ target }) => !lineIds.has(target)),
  ];

  assert.deepEqual(broken, []);
});

test("the map has a place for every station", () => {
  const placed = Object.values(computeLayout(CURRICULUM).stations);
  const misplaced = placed.filter(({ pt }) => !(Number.isFinite(pt.x) && Number.isFinite(pt.y))).map(({ id }) => id);

  assert.equal(placed.length, stations.length);
  assert.deepEqual(misplaced, []);
});
