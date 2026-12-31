import type { Line } from "../types.ts";

export const theory: Line = {
  id: "p8",
  slug: "theory",
  name: "Theory essentials",
  short: "Theory",
  phase: "Phase 8",
  tfl: "northern",
  goal: "Where the guarantees come from. Bandit regret is on the Foundations line, where it is read early; this line is the depth behind it, taken to taste.",
  problem:
    "By now you have used TD, policy gradients and exploration bonuses on faith. Their guarantees exist, and knowing where they hold tells you when an algorithm's failure is a bug and when it is a theorem.",
  approach:
    "Szepesvári's compact overview, the theory monograph on sample complexity, PAC-MDP and exploration, and the convergence results for TD with function approximation and for policy gradients.",
  outcome:
    "You can state the conditions under which the core algorithms converge, and recognise which of them your agent violates.",
  track: true,
  path: [
    [806, 156],
    {
      through: "p4-worldmodels",
    },
    {
      through: "p2-ngu",
    },
    {
      through: "p0-silver",
    },
    {
      through: "p1-td",
    },
    {
      through: "p0-refs",
    },
    {
      through: "p3-td3",
    },
    {
      through: "p5-instructgpt",
    },
    [806, 1846],
  ],
  snap: [
    [806, 507],
    [806, 793],
    [806, 1183],
    [806, 1846],
  ],
  pill: {
    x: 848,
    y: 1300,
    anchor: "start",
  },
  stations: [
    {
      id: "p8-szepesvari",
      name: "Szepesvári",
      title: "Algorithms for Reinforcement Learning",
      meta: "Szepesvári, 2010",
      tag: "track",
      idea: "Compact, rigorous overview of core algorithms and their analysis.",
      fwd: "Reference.",
      resources: [
        {
          id: "p8-szepesvari:1",
          kind: "book",
          label: "Algorithms for Reinforcement Learning",
          url: "https://sites.ualberta.ca/~szepesva/rlbook.html",
        },
      ],
    },
    {
      id: "p8-monograph",
      name: "Theory monograph",
      title: "Reinforcement Learning: Theory and Algorithms",
      meta: "Agarwal, Jiang, Kakade & Sun, working monograph 2019–2022",
      tag: "track",
      idea: "Sample complexity, PAC-MDP, policy-gradient convergence, exploration theory.",
      fwd: "The modern theory reference.",
      landmark: true,
      resources: [
        {
          id: "p8-monograph:1",
          kind: "book",
          label: "RL: Theory and Algorithms",
          url: "https://rltheorybook.github.io/",
        },
        {
          id: "p8-monograph:2",
          kind: "video",
          label: "CS285 lecture 17: RL Theory (2 parts)",
          url: "https://www.youtube.com/watch?v=o1dB2xDcCuo&list=PL_iWQOsE6TfVYGEGiAOMaOzzv41Jfm_Ps",
          from: "p0-cs285",
        },
      ],
    },
    {
      id: "p8-tdconv",
      name: "TD convergence",
      title: "Convergence of TD and Q-learning",
      meta: "Tsitsiklis & Van Roy 1997; Jaakkola, Jordan & Singh 1994",
      tag: "track",
      idea: "TD with function approximation and stochastic-approximation convergence.",
      fwd: "Why the deadly triad bites.",
      resources: [
        {
          id: "p8-tdconv:1",
          kind: "paper",
          label: "Tsitsiklis & Van Roy 1997",
          url: "https://doi.org/10.1109/9.580874",
        },
        {
          id: "p8-tdconv:2",
          kind: "paper",
          label: "Jaakkola, Jordan & Singh 1994",
          url: "https://doi.org/10.1162/neco.1994.6.6.1185",
        },
      ],
    },
    {
      id: "p8-pgconv",
      name: "PG convergence",
      title: "On the Theory of Policy Gradient Methods",
      meta: "Agarwal, Kakade, Lee & Mahajan, JMLR 2021",
      tag: "track",
      idea: "Convergence of policy-gradient methods.",
      fwd: "Guarantees behind Phase 3.",
      resources: [
        {
          id: "p8-pgconv:1",
          kind: "paper",
          label: "On the Theory of Policy Gradient Methods",
          url: "https://arxiv.org/abs/1908.00261",
        },
      ],
    },
  ],
};
