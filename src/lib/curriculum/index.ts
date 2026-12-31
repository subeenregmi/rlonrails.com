import { distributedRl } from "./lines/distributed-rl.ts";
import { evaluationExperimentDesign } from "./lines/evaluation-experiment-design.ts";
import { experimentalPractice } from "./lines/experimental-practice.ts";
import { exploration } from "./lines/exploration.ts";
import { foundations } from "./lines/foundations.ts";
import { hierarchicalGoalConditionedRl } from "./lines/hierarchical-goal-conditioned-rl.ts";
import { imitationInverseRl } from "./lines/imitation-inverse-rl.ts";
import { independentResearch } from "./lines/independent-research.ts";
import { metaRlGeneralisation } from "./lines/meta-rl-generalisation.ts";
import { modelBasedRlPlanning } from "./lines/model-based-rl-planning.ts";
import { multiAgentRlGames } from "./lines/multi-agent-rl-games.ts";
import { offlineRl } from "./lines/offline-rl.ts";
import { orientation } from "./lines/orientation.ts";
import { policyGradientsActorCritic } from "./lines/policy-gradients-actor-critic.ts";
import { representationLearning } from "./lines/representation-learning.ts";
import { rlhfLlmReasoning } from "./lines/rlhf-llm-reasoning.ts";
import { roboticsSimToReal } from "./lines/robotics-sim-to-real.ts";
import { theory } from "./lines/theory.ts";
import { valueBasedDeepRl } from "./lines/value-based-deep-rl.ts";
import { LINKS } from "./links.ts";
import { SPINE_ORDER, STAGES } from "./stages.ts";
import type { Curriculum, Line, PlacedResource, Stage, Station } from "./types.ts";

export type * from "./types.ts";

export const CURRICULUM: Curriculum = {
  lines: [
    orientation,
    foundations,
    experimentalPractice,
    valueBasedDeepRl,
    policyGradientsActorCritic,
    evaluationExperimentDesign,
    exploration,
    modelBasedRlPlanning,
    offlineRl,
    imitationInverseRl,
    hierarchicalGoalConditionedRl,
    multiAgentRlGames,
    metaRlGeneralisation,
    representationLearning,
    roboticsSimToReal,
    rlhfLlmReasoning,
    distributedRl,
    theory,
    independentResearch,
  ],
  links: LINKS,
  spineOrder: SPINE_ORDER,
  stages: STAGES,
};

export const allStations = (curriculum: Curriculum): Station[] => curriculum.lines.flatMap((line) => line.stations);

const placedResources = (curriculum: Curriculum): PlacedResource[] =>
  curriculum.lines.flatMap((line) =>
    line.stations.flatMap((station) => station.resources.map((resource) => ({ station, line, resource }))),
  );

export const isTrackLine = (line: Line) => Boolean(line.track);

const TRAILING_PERIOD = /\.$/;

/** The opening sentence of a line's goal, for lists that have room for one line. */
export const lineSummary = (line: Line) => `${line.goal.split(". ")[0].replace(TRAILING_PERIOD, "")}.`;

export const stationIds = (curriculum: Curriculum): Set<string> => new Set(allStations(curriculum).map((s) => s.id));
export const resourceIds = (curriculum: Curriculum): Set<string> =>
  new Set(allStations(curriculum).flatMap((s) => s.resources.map((r) => r.id)));

export function findStation(curriculum: Curriculum, id: string): { station: Station; line: Line } | null {
  for (const line of curriculum.lines) {
    const station = line.stations.find((s) => s.id === id);
    if (station) return { station, line };
  }
  return null;
}

const partsIndex = new WeakMap<Curriculum, Map<string, PlacedResource[]>>();

/** The parts of a book or course that other stations teach. */
export function partsOf(curriculum: Curriculum, sourceId: string): PlacedResource[] {
  let index = partsIndex.get(curriculum);
  if (!index) {
    index = new Map();
    for (const placed of placedResources(curriculum)) {
      const { from } = placed.resource;
      if (from) index.set(from, [...(index.get(from) ?? []), placed]);
    }
    partsIndex.set(curriculum, index);
  }
  return index.get(sourceId) ?? [];
}

/** Whether a station is a whole book or course, whose parts are on other stations. */
export const isSourceStation = (curriculum: Curriculum, id: string) => partsOf(curriculum, id).length > 0;

export const findResource = (curriculum: Curriculum, id: string): PlacedResource | undefined =>
  placedResources(curriculum).find(({ resource }) => resource.id === id);

export const findLine = (curriculum: Curriculum, id: string): Line | undefined =>
  curriculum.lines.find((line) => line.id === id);

/** The lines that a stage of the journey covers. */
export const stageLines = (curriculum: Curriculum, stage: Stage): Line[] =>
  stage.lines.map((id) => findLine(curriculum, id)).filter((line): line is Line => Boolean(line));

/**
 * The lines in the order the route rides them: the spine in order, then anything
 * left off it. Every list that says it is showing the journey reads off this, so
 * the strip and the recommendation cannot disagree about what comes next.
 */
export const rideOrder = (curriculum: Curriculum): Line[] => [
  ...curriculum.spineOrder.map((id) => findLine(curriculum, id)).filter((l): l is Line => Boolean(l)),
  ...curriculum.lines.filter((l) => !curriculum.spineOrder.includes(l.id)),
];

export const curriculumPath = (line: Line) => `/curriculum/${line.slug}`;
