import type { TflLine } from "../tfl";

/**
 * core      everyone on the map needs this
 * track     needed for a chosen specialisation, not for everyone
 * reference come back to it when a project asks for it
 * exercise  something you do, judged by its deliverables rather than by reading
 */
export type Tag = "core" | "track" | "reference" | "exercise";
export type ResourceKind = "paper" | "chapter" | "book" | "video" | "course" | "code" | "blog" | "site";

export interface Resource {
  /** The station's id and a number. Saved progress uses it, so it never changes. */
  id: string;
  kind: ResourceKind;
  /** Its title, and the part to read when it is not the whole thing. */
  label: string;
  url: string;
  /** The station of the book or course that this is a part of. */
  from?: string;
  /** Without a role it is required. A pick is one of several, and an optional one never counts. */
  role?: "pick" | "optional";
}

/** Something that exists when an exercise is done, such as a plot. */
export interface Deliverable {
  /** Saved progress uses it, so it never changes. */
  id: string;
  label: string;
}

/** A resource, and where it is on the map. */
export interface PlacedResource {
  station: Station;
  line: Line;
  resource: Resource;
}

export interface Station {
  /** Saved progress uses it, so it never changes. */
  id: string;
  /** The short name on the map. */
  name: string;
  /** The full title of the paper, chapter or course. */
  title: string;
  /** Who made it, and when. */
  meta: string;
  tag: Tag;
  /** What it teaches, in a sentence or two. */
  idea: string;
  /** Where the idea comes back later on the map. */
  fwd: string;
  /** What you can do once this station is done. */
  outcome?: string;
  /** Marked with a street lamp on the map, which lights up when the station is read. */
  landmark?: boolean;
  /** How many of the resources with the pick role to read. One, when it is not given. */
  pick?: number;
  /** On the default route even though its line is a specialisation. */
  always?: boolean;
  /** Stations that should be read first. Enforced by the recommendation, not by the UI. */
  prereqs?: string[];
  /** Exercise stations only: what has to exist before the station counts as done. */
  deliverables?: Deliverable[];
  resources: Resource[];
}

export interface PillPoint {
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
}

interface PillBeside {
  /** The position along the stations: 0 is at the first one, and 1.5 is halfway from the second to the third. */
  at: number;
  side: "above" | "below" | "left" | "right";
}

export type Pill = PillPoint | PillBeside;

export type Waypoint = [number, number] | { through: string };

export interface Line {
  /** Saved progress uses it, so it never changes. */
  id: string;
  /** The page address under /curriculum. It stays the same when the name changes. */
  slug: string;
  name: string;
  /** The name for small places, such as the label on the map. */
  short: string;
  /** Where it comes in the order, such as "Phase 1" or "Track 6A". */
  phase: string;
  /** Its colour, named after the Underground line that has it. */
  tfl: TflLine;
  /** What it is for, in a sentence or two. The first sentence also stands alone. */
  goal: string;
  /** What the phases before this one leave unsolved. */
  problem: string;
  /** The general solution this line teaches. */
  approach: string;
  /** What you can do once this line is done. */
  outcome: string;
  /** A selectable specialisation rather than part of the spine everyone rides. */
  track?: boolean;
  /** The track ends where it starts, like the Circle line. */
  closed?: boolean;
  /** The station on another line where this one starts. It takes the place of the first point of the path. */
  from?: string;
  /** The corners of the track, in map units. */
  path: Waypoint[];
  /** One point for each station, in order. The station sits on the nearest part of the track. */
  snap: [number, number][];
  /** Where the label with the line's name goes. */
  pill: Pill;
  stations: Station[];
}

export interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

/** The river that splits the island, drawn by hand in map units. */
export interface River {
  /** The points it flows through, each with its width there. */
  course: { x: number; y: number; w: number }[];
  /** The round end of the river. */
  pool: { x: number; y: number; r: number };
  /** Extra land, so that the mouth of the river has a bank on both sides. */
  headland: { x: number; y: number; r: number };
}

export interface Stage {
  id: string;
  title: string;
  content: string;
  /** What shows you are ready to move on. */
  evidence: string;
  /** The reader picks their specialisations once this stage is done. */
  choose?: boolean;
  lines: string[];
}

export interface Curriculum {
  lines: Line[];
  links: [string, string][];
  spineOrder: string[];
  /** The default progression through the map, from readiness to independent work. */
  stages: Stage[];
}
