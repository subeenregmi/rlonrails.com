import {
  allStations,
  type Curriculum,
  findStation,
  type Line,
  partsOf,
  type Resource,
  resourceIds,
  rideOrder,
  type Stage,
  type Station,
  stageLines,
  stationIds,
} from "./curriculum";

export type Status = "unread" | "reading" | "read";

/**
 * Three things you can demonstrate about a station, tracked separately: you can
 * understand an algorithm without implementing it, and implementing it does not
 * mean you can weigh up the claims made for it.
 */
export type Skill = "understood" | "implemented" | "investigated";

export interface StationProgress {
  status: Status;
  readAt: string | null;
  updatedAt: string | null;
  skills: Skill[];
  deliverables: string[];
}

export interface Progress {
  stations: Record<string, StationProgress>;
  resources: Record<string, boolean>;
  /** Selected specialisations. Track stations on other lines stay off the route. */
  tracks: string[];
  /**
   * When the reader last settled their specialisations. Null while they have
   * never been asked, which is what brings the picker up of its own accord.
   */
  tracksAt: string | null;
}

export const STATUSES: Status[] = ["unread", "reading", "read"];
export const SKILLS: Skill[] = ["understood", "implemented", "investigated"];
const RANK: Record<Status, number> = { unread: 0, reading: 1, read: 2 };

export const emptyProgress = (): Progress => ({ stations: {}, resources: {}, tracks: [], tracksAt: null });

const emptyStation = (): StationProgress => ({
  status: "unread",
  readAt: null,
  updatedAt: null,
  skills: [],
  deliverables: [],
});

export const stationProgress = (progress: Progress, id: string): StationProgress =>
  progress.stations[id] ?? emptyStation();

export const statusOf = (progress: Progress, id: string): Status => stationProgress(progress, id).status;

export const isRead = (progress: Progress, id: string) => statusOf(progress, id) === "read";

const isExercise = (station: Station) => station.tag === "exercise";

/**
 * Core stations are for everyone. Everything else on a specialisation line — its
 * track stations and its exercises alike — only counts once you have picked that
 * line. Reference material is never on the route; you go and get it when a project
 * asks for it.
 */
export function isOnRoute(station: Station, line: Line, tracks: string[]): boolean {
  if (station.tag === "reference") return false;
  if (station.tag === "core" || station.always) return true;
  return !line.track || tracks.includes(line.id);
}

interface Count {
  done: number;
  total: number;
}

interface Requirement {
  required: Count;
  pick: Count & { need: number };
  optional: Count;
  met: boolean;
}

export function requirement(station: Station, resources: Record<string, boolean>): Requirement {
  const count = (list: Resource[]) => ({ done: list.filter((r) => resources[r.id]).length, total: list.length });
  const required = count(station.resources.filter((r) => !r.role));
  const picks = station.resources.filter((r) => r.role === "pick");
  const pick = { ...count(picks), need: Math.min(station.pick ?? 1, picks.length) };
  const optional = count(station.resources.filter((r) => r.role === "optional"));
  return { required, pick, optional, met: required.done === required.total && pick.done >= pick.need };
}

interface Deliverables extends Count {
  met: boolean;
}

/** Whether every part of a book or course is ticked, here and on the stations that teach its parts. */
export function isSourceComplete(curriculum: Curriculum, station: Station, ticked: Record<string, boolean>): boolean {
  const parts = partsOf(curriculum, station.id).map(({ resource }) => resource);
  return parts.length > 0 && [...station.resources, ...parts].every(({ id }) => ticked[id]);
}

export function deliverables(station: Station, done: string[]): Deliverables {
  const total = station.deliverables?.length ?? 0;
  const count = station.deliverables?.filter((d) => done.includes(d.id)).length ?? 0;
  return { done: count, total, met: total > 0 && count === total };
}

/**
 * Reading stations are suggested by their resources, exercise stations by their
 * deliverables. A status the tick boxes set is one they can take back. A status
 * you declared above them stays: what you have understood is yours to declare.
 */
export function suggestStatus(
  station: Station,
  progress: Progress,
  resources: Record<string, boolean>,
  done: string[],
): Status {
  const current = statusOf(progress, station.id);
  const fromTicks = (r: Record<string, boolean>, d: string[]) =>
    isExercise(station) ? statusFromDeliverables(station, d) : statusFromResources(station, r);
  const previous = fromTicks(progress.resources, stationProgress(progress, station.id).deliverables);
  const suggested = fromTicks(resources, done);
  if (current === previous) return suggested;
  return RANK[suggested] > RANK[current] ? suggested : current;
}

function statusFromResources(station: Station, resources: Record<string, boolean>): Status {
  if (!station.resources.some((r) => resources[r.id])) return "unread";
  return requirement(station, resources).met ? "read" : "reading";
}

function statusFromDeliverables(station: Station, done: string[]): Status {
  const d = deliverables(station, done);
  if (d.done === 0) return "unread";
  return d.met ? "read" : "reading";
}

const isStatus = (value: unknown): value is Status => STATUSES.includes(value as Status);

function isValidProgress(value: unknown): value is Progress {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Progress>;
  if (!candidate.stations || typeof candidate.stations !== "object") return false;
  if (!candidate.resources || typeof candidate.resources !== "object") return false;
  if (candidate.tracks !== undefined && !Array.isArray(candidate.tracks)) return false;
  if (candidate.tracksAt !== undefined && candidate.tracksAt !== null && typeof candidate.tracksAt !== "string")
    return false;
  return Object.values(candidate.stations).every(
    (s) => s && typeof s === "object" && isStatus((s as StationProgress).status),
  );
}

const validDate = (value: unknown): string | null =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;
const strings = (value: unknown, allowed?: (v: string) => boolean): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && (!allowed || allowed(v))) : [];

function sanitizeProgress(curriculum: Curriculum, progress: Progress): Progress {
  const stations = stationIds(curriculum);
  const resources = resourceIds(curriculum);
  const trackLines = new Set(curriculum.lines.filter((l) => l.track).map((l) => l.id));
  const clean = emptyProgress();
  for (const [id, station] of Object.entries(progress.stations)) {
    if (!stations.has(id)) continue;
    const found = findStation(curriculum, id);
    const ids = new Set(found?.station.deliverables?.map((d) => d.id) ?? []);
    clean.stations[id] = {
      status: station.status,
      readAt: validDate(station.readAt),
      updatedAt: validDate(station.updatedAt),
      skills: strings(station.skills, (s) => SKILLS.includes(s as Skill)) as Skill[],
      deliverables: strings(station.deliverables, (d) => ids.has(d)),
    };
  }
  for (const [id, done] of Object.entries(progress.resources))
    if (resources.has(id) && done === true) clean.resources[id] = true;
  clean.tracks = [...new Set(strings(progress.tracks, (id) => trackLines.has(id)))];
  clean.tracksAt = validDate(progress.tracksAt);
  return clean;
}

/** The progress in a saved or exported text. Null when the text is something else. */
export function parsedProgress(curriculum: Curriculum, text: string): Progress | null {
  try {
    const value: unknown = JSON.parse(text);
    return isValidProgress(value) ? sanitizeProgress(curriculum, value) : null;
  } catch {
    return null;
  }
}

export interface LineProgress {
  read: number;
  reading: number;
  total: number;
  /** Stations on this line that the selected route asks for. */
  routeRead: number;
  routeTotal: number;
  /** The route through this line is done. Everything read is `explored`. */
  complete: boolean;
  explored: boolean;
}

export function lineProgress(line: Line, progress: Progress): LineProgress {
  let read = 0;
  let reading = 0;
  let routeRead = 0;
  let routeTotal = 0;
  for (const station of line.stations) {
    const status = statusOf(progress, station.id);
    if (status === "read") read++;
    else if (status === "reading") reading++;
    if (!isOnRoute(station, line, progress.tracks)) continue;
    routeTotal++;
    if (status === "read") routeRead++;
  }
  return {
    read,
    reading,
    total: line.stations.length,
    routeRead,
    routeTotal,
    complete: routeTotal > 0 && routeRead === routeTotal,
    explored: read === line.stations.length,
  };
}

/**
 * What a line's row in a list says. The count, the bar and the tick share one
 * total: the stops on the route, or the whole line when the route has none on it.
 */
interface LineTally {
  done: number;
  need: number;
  complete: boolean;
  /** 0..1, so the bar and the count cannot disagree. */
  fraction: number;
  /** What the count leaves out, in words rather than a second fraction. */
  note: string;
  title: string;
}

export function lineTally(p: LineProgress): LineTally {
  const onRoute = p.routeTotal > 0;
  const done = onRoute ? p.routeRead : p.read;
  const need = onRoute ? p.routeTotal : p.total;
  // Stations off the route, and how many of them have been read anyway.
  const off = p.total - p.routeTotal;
  const extra = onRoute ? p.read - p.routeRead : 0;
  return {
    done,
    need,
    complete: onRoute ? p.complete : p.explored,
    fraction: need > 0 ? done / need : 0,
    note: onRoute
      ? off === 0
        ? ""
        : extra > 0
          ? `${extra} of ${off} explored off route`
          : `${off} more off route`
      : "not on your route",
    title: onRoute
      ? `${p.routeRead} of ${p.routeTotal} on your route · ${p.read} of ${p.total} read on the line`
      : `Nothing on this line is on your route · ${p.read} of ${p.total} read on the line`,
  };
}

export const nextOnLine = (line: Line, progress: Progress) =>
  line.stations.find((s) => !isRead(progress, s.id) && isOnRoute(s, line, progress.tracks)) ??
  line.stations.find((s) => !isRead(progress, s.id)) ??
  null;

/**
 * Whether a stage's stations are behind the reader, judged on the route
 * everyone rides. Their own selections stay out of it: picking one of the
 * stage's lines would otherwise put unread stops inside the stage and take the
 * question away halfway through answering it.
 */
function stageComplete(curriculum: Curriculum, stage: Stage, progress: Progress): boolean {
  return stageLines(curriculum, stage).every((line) =>
    line.stations.every((s) => !isOnRoute(s, line, []) || isRead(progress, s.id)),
  );
}

/**
 * Whether it is time to ask which specialisations the reader wants: the stage
 * the curriculum marks as the point of choice is behind them, and they have not
 * settled the question yet. Everything up to there is the same route for
 * everyone, which is exactly why the choice can wait until then.
 */
export const chooseDue = (curriculum: Curriculum, progress: Progress): boolean =>
  progress.tracksAt === null &&
  curriculum.stages.some((stage) => stage.choose && stageComplete(curriculum, stage, progress));

/** How many stops picking a specialisation would add to the route. */
export const trackStops = (line: Line): number =>
  line.stations.filter((s) => isOnRoute(s, line, [line.id]) && !isOnRoute(s, line, [])).length;

const prereqsMet = (station: Station, progress: Progress) =>
  (station.prereqs ?? []).every((id) => isRead(progress, id));

export const missingPrereqs = (curriculum: Curriculum, station: Station, progress: Progress): Station[] =>
  (station.prereqs ?? [])
    .filter((id) => !isRead(progress, id))
    .map((id) => findStation(curriculum, id)?.station)
    .filter((s): s is Station => Boolean(s));

interface Stop {
  station: Station;
  line: Line;
}

/** Every stop that the selected route asks for, in the order the route rides them. */
const ride = (curriculum: Curriculum, tracks: string[]): Stop[] =>
  rideOrder(curriculum).flatMap((line) =>
    line.stations.filter((station) => isOnRoute(station, line, tracks)).map((station) => ({ station, line })),
  );

/**
 * How far along the ride the reader has got: the stop they finished most
 * recently. Later stops win a tie, so an import — where every station can share
 * one timestamp — leaves them at the far end of what they have read rather than
 * wherever the file happened to list first.
 */
function positionOf(stops: Stop[], progress: Progress): number {
  let at = 0;
  let last = "";
  stops.forEach((stop, index) => {
    const entry = progress.stations[stop.station.id];
    if (entry?.status !== "read" || (entry.readAt ?? "") < last) return;
    at = index;
    last = entry.readAt ?? "";
  });
  return at;
}

/**
 * The next stop on the selected route, from wherever the reader last got to:
 * on down the line they are on, back for anything left behind on it, and only
 * then across to the next line. The marker moves along the route a stop at a
 * time instead of hopping about the map, and a route with nothing left has no
 * next stop at all — off-route stations are never recommended.
 */
export function nextStop(curriculum: Curriculum, progress: Progress): Station | null {
  const stops = ride(curriculum, progress.tracks);
  const at = positionOf(stops, progress);
  const lineId = stops[at]?.line.id;
  const unread = (candidate: Stop) => !isRead(progress, candidate.station.id);
  const ready = (candidate: Stop) => unread(candidate) && prereqsMet(candidate.station, progress);
  const onward = stops.slice(at);
  const passed = stops.slice(0, at);
  const thisLine = (list: Stop[]) => list.filter((candidate) => candidate.line.id === lineId);
  const stop =
    thisLine(onward).find(ready) ??
    thisLine(passed).find(ready) ??
    onward.find(ready) ??
    passed.find(ready) ??
    onward.find(unread) ??
    passed.find(unread);
  return stop?.station ?? null;
}

export interface Totals {
  all: Count;
  route: Count;
  core: Count;
  /** The track stations of the chosen specialisations. */
  track: Count;
  exercise: Count;
  /** Never on any route, so the route count and the map count differ by these. */
  reference: Count;
  resources: Count;
  implemented: number;
  investigated: number;
}

export function totals(curriculum: Curriculum, progress: Progress): Totals {
  const entries = curriculum.lines.flatMap((line) =>
    line.stations.map((station) => ({
      tag: station.tag,
      onRoute: isOnRoute(station, line, progress.tracks),
      ...stationProgress(progress, station.id),
    })),
  );
  const resources = allStations(curriculum).flatMap((station) => station.resources);
  const count = (list: typeof entries): Count => ({
    done: list.filter((entry) => entry.status === "read").length,
    total: list.length,
  });

  return {
    all: count(entries),
    route: count(entries.filter((entry) => entry.onRoute)),
    core: count(entries.filter((entry) => entry.tag === "core")),
    track: count(entries.filter((entry) => entry.tag === "track" && entry.onRoute)),
    exercise: count(entries.filter((entry) => entry.tag === "exercise")),
    reference: count(entries.filter((entry) => entry.tag === "reference")),
    resources: { done: resources.filter(({ id }) => progress.resources[id]).length, total: resources.length },
    implemented: entries.filter((entry) => entry.skills.includes("implemented")).length,
    investigated: entries.filter((entry) => entry.skills.includes("investigated")).length,
  };
}
