import type { Line } from "../types.ts";

export const hierarchicalGoalConditionedRl: Line = {
  id: "p6d",
  slug: "hierarchical-goal-conditioned-rl",
  name: "Hierarchical & goal-conditioned",
  short: "Hierarchical",
  phase: "Track 6D",
  tfl: "jubilee",
  goal: "Temporal abstraction and goals as inputs.",
  problem:
    "A flat policy acts one primitive step at a time and learns one task. Long horizons and families of related goals both defeat it: credit has to travel too far, and every new goal starts from nothing.",
  approach:
    "Temporal abstraction through options and their end-to-end learning (Option-Critic), manager-worker hierarchies (FeUdal Networks, HIRO), and goals as inputs: universal value functions and hindsight relabelling of failed trajectories (HER).",
  outcome:
    "You can add a goal input to a value function, relabel replay so that sparse binary rewards become learnable, and say when a hierarchy is worth its extra machinery.",
  track: true,
  from: "p3-pgtheorem",
  path: [
    [2262, 1300],
    [2530, 1300],
    [2660, 1170],
    [3090, 1170],
    [3220, 1300],
    {
      through: "p7-rliable",
    },
    [3700, 1300],
    [3800, 1400],
  ],
  snap: [
    [2470, 1300],
    [2760, 1170],
    [2950, 1170],
    [3260, 1300],
    [3600, 1300],
    [3800, 1400],
  ],
  pill: {
    at: 0.5,
    side: "above",
  },
  stations: [
    {
      id: "p6d-options",
      name: "Options",
      title: "Between MDPs and semi-MDPs: the options framework",
      meta: "Sutton, Precup & Singh, Artificial Intelligence 1999",
      tag: "track",
      idea: "Temporally extended actions. Foundational.",
      fwd: "Option-Critic.",
      landmark: true,
      resources: [
        {
          id: "p6d-options:1",
          kind: "paper",
          label: "Between MDPs and semi-MDPs",
          url: "https://doi.org/10.1016/S0004-3702(99)00052-1",
        },
      ],
    },
    {
      id: "p6d-oc",
      name: "Option-Critic",
      title: "The Option-Critic Architecture",
      meta: "Bacon, Harb & Precup, AAAI 2017",
      tag: "track",
      idea: "Learn options end to end via a policy-gradient theorem for options.",
      fwd: "End-to-end hierarchy.",
      resources: [
        {
          id: "p6d-oc:1",
          kind: "paper",
          label: "The Option-Critic Architecture",
          url: "https://arxiv.org/abs/1609.05140",
        },
      ],
    },
    {
      id: "p6d-fun",
      name: "FeUdal Networks",
      title: "FeUdal Networks (FuN)",
      meta: "Vezhnevets et al., ICML 2017",
      tag: "track",
      idea: "Manager sets latent goals for a worker at different time scales.",
      fwd: "HIRO.",
      resources: [
        {
          id: "p6d-fun:1",
          kind: "paper",
          label: "FeUdal Networks",
          url: "https://arxiv.org/abs/1703.01161",
        },
      ],
    },
    {
      id: "p6d-hiro",
      name: "HIRO",
      title: "HIRO",
      meta: "Nachum et al., NeurIPS 2018",
      tag: "track",
      idea: "Data-efficient off-policy HRL with goal relabelling.",
      fwd: "Off-policy hierarchy.",
      resources: [
        {
          id: "p6d-hiro:1",
          kind: "paper",
          label: "HIRO",
          url: "https://arxiv.org/abs/1805.08296",
        },
      ],
    },
    {
      id: "p6d-uvfa",
      name: "UVFA",
      title: "Universal Value Function Approximators",
      meta: "Schaul et al., ICML 2015",
      tag: "track",
      idea: "Value functions generalised over goals.",
      fwd: "HER.",
      resources: [
        {
          id: "p6d-uvfa:1",
          kind: "paper",
          label: "UVFA (ICML 2015)",
          url: "https://proceedings.mlr.press/v37/schaul15.html",
        },
      ],
    },
    {
      id: "p6d-her",
      name: "HER",
      title: "Hindsight Experience Replay",
      meta: "Andrychowicz et al., NeurIPS 2017",
      tag: "track",
      idea: "Relabel failed trajectories with achieved goals to learn from sparse binary rewards.",
      fwd: "A staple of goal-conditioned and robotic RL.",
      landmark: true,
      resources: [
        {
          id: "p6d-her:1",
          kind: "paper",
          label: "Hindsight Experience Replay",
          url: "https://arxiv.org/abs/1707.01495",
        },
      ],
    },
  ],
};
