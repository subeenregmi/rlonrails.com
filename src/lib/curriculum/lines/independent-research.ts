import type { Line } from "../types.ts";

export const independentResearch: Line = {
  id: "p9",
  slug: "independent-research",
  name: "Independent investigation",
  short: "Investigation",
  phase: "Phase 9",
  tfl: "suffragette",
  goal: "Turning implementation skill into research: pick a claim, reproduce a slice of it, explain the gap, and design an experiment that could prove you wrong.",
  problem:
    "You can implement and evaluate. Research asks a different question: whether a published claim holds, and why not when it does not.",
  approach:
    "One claim stated precisely enough to be wrong, a bounded reproduction of its evidence, a discrepancy resolved with evidence rather than a guess, a hypothesis with a competing explanation, a protocol written before the runs, and a short honest write-up. Six exercises, no reading.",
  outcome:
    "A report on a claim you tested yourself, with uncertainty, limitations and the negative results left in: the unit of work a research group deals in.",
  from: "p7-x-report",
  path: [
    [3120, 1690],
    [3120, 1846],
    [3250, 1976],
    [3850, 1976],
  ],
  snap: [
    [3120, 1820],
    [3280, 1976],
    [3430, 1976],
    [3580, 1976],
    [3730, 1976],
    [3880, 1976],
  ],
  pill: {
    x: 3580,
    y: 1898,
    anchor: "middle",
  },
  stations: [
    {
      id: "p9-claim",
      name: "Claim",
      title: "One paper, one precise claim",
      meta: "Deliverable: a claim and its evidence",
      tag: "exercise",
      idea: "Choose a single claim from one paper and write it down precisely enough to be wrong: what is asserted, over which tasks, at which budget, measured how. Vague claims cannot be reproduced or refuted.",
      fwd: "Everything on this line is downstream of choosing this well.",
      outcome: "State someone else's claim precisely enough to test it.",
      prereqs: ["p7-x-report"],
      deliverables: [
        {
          id: "p9-claim:d1",
          label: "The claim quoted in one sentence, with the figure or table that supports it",
        },
        {
          id: "p9-claim:d2",
          label: "The protocol behind that evidence: tasks, budget, seeds, metric",
        },
        {
          id: "p9-claim:d3",
          label: "What would have to be true for the claim to generalise beyond that setting",
        },
      ],
      resources: [
        {
          id: "p9-claim:1",
          kind: "site",
          label: "Key Papers in Deep RL",
          url: "https://spinningup.openai.com/en/latest/spinningup/keypapers.html",
        },
      ],
    },
    {
      id: "p9-repro",
      name: "Reproduce",
      title: "Reproduce the smallest sufficient part",
      meta: "Deliverable: your numbers next to theirs",
      tag: "exercise",
      idea: "Reproduce the smallest bounded piece of that evidence, not the whole paper. Report your number and theirs with uncertainty on both, and list every deviation from their setup, including the ones you think do not matter.",
      fwd: "Reproduction is where the real open problems surface.",
      outcome: "Bound a reproduction to something you can finish, and report it honestly.",
      prereqs: ["p9-claim"],
      deliverables: [
        {
          id: "p9-repro:d1",
          label: "One bounded slice of the original evidence re-run",
        },
        {
          id: "p9-repro:d2",
          label: "Your result and theirs side by side, with uncertainty on both",
        },
        {
          id: "p9-repro:d3",
          label: "A complete list of deviations from their setup",
        },
      ],
      resources: [],
    },
    {
      id: "p9-discrepancy",
      name: "Discrepancy",
      title: "A discrepancy is an observation, not a result",
      meta: "Deliverable: candidate explanations, ruled in or out",
      tag: "exercise",
      idea: "A failed reproduction is a starting point. The work is establishing the cause: implementation difference, hyperparameters, environment version, evaluation protocol, or nothing but seed noise. Rule candidates in or out with evidence before you tell anyone what you found.",
      fwd: "This is the step that separates a complaint from a contribution.",
      outcome: "Attribute a discrepancy to a cause with evidence, or show it is within noise.",
      prereqs: ["p9-repro"],
      deliverables: [
        {
          id: "p9-discrepancy:d1",
          label: "Candidate explanations enumerated for each discrepancy",
        },
        {
          id: "p9-discrepancy:d2",
          label: "At least one candidate ruled in or out by an experiment you ran",
        },
        {
          id: "p9-discrepancy:d3",
          label: "An explicit check that the gap exceeds seed noise",
        },
      ],
      resources: [],
    },
    {
      id: "p9-hypothesis",
      name: "Hypothesis",
      title: "One falsifiable statement",
      meta: "Deliverable: a hypothesis and its rival",
      tag: "exercise",
      idea: "Write one statement that could be false, the prediction it makes, and at least one competing explanation that predicts something different. If both explanations predict the same observation, you do not yet have an experiment.",
      fwd: "The hinge between reproducing other people's work and producing your own.",
      outcome: "Turn an observation into a hypothesis that an experiment could kill.",
      prereqs: ["p9-discrepancy"],
      deliverables: [
        {
          id: "p9-hypothesis:d1",
          label: "One falsifiable statement and the prediction it makes",
        },
        {
          id: "p9-hypothesis:d2",
          label: "At least one competing explanation of the same observation",
        },
        {
          id: "p9-hypothesis:d3",
          label: "The observation that would distinguish them",
        },
      ],
      resources: [],
    },
    {
      id: "p9-design",
      name: "Design",
      title: "Design it before you run it",
      meta: "Deliverable: a pre-registered protocol",
      tag: "exercise",
      idea: "Write the protocol before the runs: factors and levels, interaction and tuning budget per arm, seeds, metric, and the analysis you will do. Pilot runs are for estimating spread, not for choosing the conclusion.",
      fwd: "The difference between an experiment and a search for a flattering plot.",
      outcome: "Pre-register a study, then execute it without changing the question.",
      prereqs: ["p9-hypothesis"],
      deliverables: [
        {
          id: "p9-design:d1",
          label: "The protocol written and dated before the runs: factors, budgets, seeds, metric, stopping rule",
        },
        {
          id: "p9-design:d2",
          label: "A spread estimate from pilot runs, and the seed count it implies",
        },
        {
          id: "p9-design:d3",
          label: "The analysis chosen in advance",
        },
      ],
      resources: [],
    },
    {
      id: "p9-writeup",
      name: "Write-up",
      title: "Report it, including what did not work",
      meta: "Deliverable: a report and the code to rerun it",
      tag: "exercise",
      idea: "Method, results with uncertainty, limitations, and the negative or inconclusive parts left in. A short honest report is worth more than a long one that quietly drops the arms that disagreed.",
      fwd: "The artefact you show a prospective supervisor or a reviewer.",
      outcome: "Produce a report someone else could act on, disagree with, or rerun.",
      prereqs: ["p9-design"],
      deliverables: [
        {
          id: "p9-writeup:d1",
          label: "A short report: method, results with uncertainty, limitations",
        },
        {
          id: "p9-writeup:d2",
          label: "Negative and inconclusive results kept in",
        },
        {
          id: "p9-writeup:d3",
          label: "Code and configs sufficient to rerun the study",
        },
        {
          id: "p9-writeup:d4",
          label: "A paragraph on what you would do next and why",
        },
      ],
      resources: [],
    },
  ],
};
