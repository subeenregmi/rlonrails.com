import type { Line } from "../types.ts";

export const evaluationExperimentDesign: Line = {
  id: "p7",
  slug: "evaluation-experiment-design",
  name: "Evaluation & experiment design",
  short: "Evaluation",
  phase: "Phase 7",
  tfl: "overground",
  goal: "How results are established and reported. Read it before your first deep agent, on the tabular runs you already have, and keep coming back: it decides whether your own experiments are worth anything.",
  problem:
    "Phase 1B taught you to respect the spread. Deep agents make it worse: more seeds cost more, budgets are easier to bend, and a mean over five runs hides most of what happened.",
  approach:
    "How an RL experiment is designed so that its conclusion holds: what to control and what to tune, how runs are compared, which benchmarks and protocols the field uses, and rliable's interval estimates, performance profiles and aggregate metrics. The exercise reports one earlier comparison the way a careful paper would.",
  outcome:
    "You can design, run and report a comparison with stated budgets and honest uncertainty, and you can tell when a published gap is not worth believing.",
  from: "p2-per",
  path: [
    [2197, 481],
    [3250, 481],
    [3445, 676],
    [3445, 1495],
    [3250, 1690],
    {
      through: "p5-x-grpo",
    },
  ],
  snap: [
    [2470, 481],
    [2925, 481],
    [3445, 845],
    [3445, 1300],
    [3120, 1690],
  ],
  pill: {
    at: 0.5,
    side: "above",
  },
  stations: [
    {
      id: "p7-empirical",
      name: "Empirical design",
      title: "Empirical Design in Reinforcement Learning",
      meta: "Patterson, Neumann, White & White",
      tag: "core",
      idea: "How to design an RL experiment whose conclusion survives contact with someone else's rerun: what to control, what to tune, how to report, and which comparisons are not worth running.",
      fwd: "The methodology backbone for every project and for the investigation line.",
      outcome: "Design a study before running it, and defend each of its choices.",
      resources: [
        {
          id: "p7-empirical:1",
          kind: "paper",
          label: "Empirical Design in Reinforcement Learning",
          url: "https://arxiv.org/abs/2304.01315",
        },
      ],
    },
    {
      id: "p7-stats",
      name: "Comparing runs",
      title: "Comparing algorithms without fooling yourself",
      meta: "Intervals, paired designs, multiple comparisons",
      tag: "core",
      idea: "Independent seeds, paired comparisons where you can afford them, bootstrap intervals, and an honest account of what a gap between two medians over five runs is worth. Start from the spread you measured in Phase 1B and add aggregate metrics when you move to a suite of tasks.",
      fwd: "Feeds directly into rliable's aggregate metrics and the reporting exercise at the end of this line.",
      outcome:
        "Choose an interval or test appropriate to a comparison, and state the uncertainty rather than the point estimate.",
      prereqs: ["p1e-seeds"],
      resources: [],
    },
    {
      id: "p7-benchmarks",
      name: "Benchmarks",
      title: "Benchmarks to know",
      meta: "Atari ALE, MuJoCo, DM Control, Procgen, D4RL, MineRL, Isaac Gym / Isaac Lab",
      tag: "reference",
      idea: "Atari ALE (Bellemare 2013; Machado 2018 protocols). MuJoCo and DM Control. Procgen. D4RL. MineRL. Isaac Gym and Isaac Lab for massively parallel GPU sim.",
      fwd: "Pick small, fast environments so you can iterate.",
      resources: [
        {
          id: "p7-benchmarks:1",
          kind: "paper",
          label: "Arcade Learning Environment",
          url: "https://arxiv.org/abs/1207.4708",
        },
        {
          id: "p7-benchmarks:2",
          kind: "paper",
          label: "Revisiting the ALE",
          url: "https://arxiv.org/abs/1709.06009",
        },
        {
          id: "p7-benchmarks:3",
          kind: "code",
          label: "DM Control",
          url: "https://github.com/google-deepmind/dm_control",
          role: "optional",
        },
        {
          id: "p7-benchmarks:4",
          kind: "code",
          label: "Procgen",
          url: "https://github.com/openai/procgen",
          role: "optional",
        },
        {
          id: "p7-benchmarks:5",
          kind: "code",
          label: "D4RL",
          url: "https://github.com/Farama-Foundation/D4RL",
          role: "optional",
        },
        {
          id: "p7-benchmarks:6",
          kind: "code",
          label: "MineRL",
          url: "https://github.com/minerllabs/minerl",
          role: "optional",
        },
        {
          id: "p7-benchmarks:7",
          kind: "code",
          label: "Isaac Lab",
          url: "https://github.com/isaac-sim/IsaacLab",
          role: "optional",
        },
      ],
    },
    {
      id: "p7-rliable",
      name: "rliable",
      title: "Deep RL at the Edge of the Statistical Precipice",
      meta: "Agarwal et al., NeurIPS 2021, outstanding paper",
      tag: "core",
      idea: "Point estimates over a handful of runs hide enormous uncertainty. Report interval estimates, performance profiles and aggregate metrics such as the IQM instead of the mean over a few seeds.",
      fwd: "The reporting standard for any comparison across a task suite.",
      outcome:
        "Produce an IQM with stratified bootstrap confidence intervals and a performance profile for your own runs.",
      landmark: true,
      prereqs: ["p1e-seeds"],
      resources: [
        {
          id: "p7-rliable:1",
          kind: "paper",
          label: "Deep RL at the Edge of the Statistical Precipice",
          url: "https://arxiv.org/abs/2108.13264",
        },
        {
          id: "p7-rliable:2",
          kind: "code",
          label: "rliable",
          url: "https://github.com/google-research/rliable",
          role: "optional",
        },
      ],
    },
    {
      id: "p7-x-report",
      name: "Report it",
      title: "Re-report a comparison you already ran",
      meta: "Deliverable: a figure and a limitations paragraph",
      tag: "exercise",
      idea: "Take one comparison from an earlier phase and report it the way a careful paper would: aggregate metric, stratified bootstrap intervals, performance profile, stated budgets, and the limitations you would rather not write.",
      fwd: "The last step before the investigation line, where you produce evidence nobody asked you for.",
      outcome: "Turn a set of runs into a figure and a paragraph that would survive review.",
      prereqs: ["p7-rliable", "p1e-x-study"],
      deliverables: [
        {
          id: "p7-x-report:d1",
          label: "IQM with stratified bootstrap confidence intervals for one earlier comparison",
        },
        {
          id: "p7-x-report:d2",
          label: "A performance profile across tasks or seeds",
        },
        {
          id: "p7-x-report:d3",
          label: "Interaction budget and tuning budget stated for every arm",
        },
        {
          id: "p7-x-report:d4",
          label: "A limitations paragraph, including the comparisons your data cannot support",
        },
      ],
      resources: [],
    },
  ],
};
