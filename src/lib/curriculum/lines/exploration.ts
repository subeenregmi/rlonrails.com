import type { Line } from "../types.ts";

export const exploration: Line = {
  id: "p6a",
  slug: "exploration",
  name: "Exploration",
  short: "Exploration",
  phase: "Track 6A",
  tfl: "victoria",
  goal: "Intrinsic motivation and hard-exploration Atari.",
  problem:
    "Every agent so far explored by adding noise to its actions. On a task with sparse reward, Montezuma's Revenge or any long corridor, noise never finds the reward and the agent has nothing to learn from.",
  approach:
    "Intrinsic reward for novelty: pseudo-counts from density models, prediction error in a learned feature space (ICM) and against a fixed random network (RND), posterior-sampling exploration with ensembles, Go-Explore's remember-and-return, and the regret bounds that say what optimism buys in an unknown MDP.",
  outcome:
    "You can add an intrinsic reward to an existing agent, say which novelty signal suits a task and why, and recognise the noisy-TV failure when you see it.",
  track: true,
  from: "p3-a3c",
  path: [
    [1950, 1560],
    {
      through: "p2-dueling",
    },
    {
      through: "p4-muzero",
    },
    [1950, 156],
  ],
  snap: [
    [1950, 1404],
    [1950, 1222],
    [1950, 1060],
    [1950, 832],
    [1950, 572],
    [1950, 156],
  ],
  pill: {
    x: 1992,
    y: 1240,
    anchor: "start",
  },
  stations: [
    {
      id: "p6a-pseudo",
      name: "Pseudo-counts",
      title: "Unifying Count-Based Exploration and Intrinsic Motivation",
      meta: "Bellemare et al., NeurIPS 2016",
      tag: "track",
      idea: "Pseudo-counts from density models.",
      fwd: "Concept behind count-based bonuses.",
      landmark: true,
      resources: [
        {
          id: "p6a-pseudo:1",
          kind: "paper",
          label: "Unifying Count-Based Exploration and Intrinsic Motivation",
          url: "https://arxiv.org/abs/1606.01868",
        },
        {
          id: "p6a-pseudo:2",
          kind: "video",
          label: "CS285 lecture 13: Exploration 1 (6 parts)",
          url: "https://www.youtube.com/watch?v=RTLeJrp5Yp4&list=PL_iWQOsE6TfVYGEGiAOMaOzzv41Jfm_Ps",
          from: "p0-cs285",
          role: "pick",
        },
        {
          id: "p6a-pseudo:3",
          kind: "video",
          label: "CS285 lecture 14: Exploration 2 (4 parts)",
          url: "https://www.youtube.com/watch?v=HnV3ed8wqPA&list=PL_iWQOsE6TfVYGEGiAOMaOzzv41Jfm_Ps",
          from: "p0-cs285",
          role: "pick",
        },
      ],
    },
    {
      id: "p6a-icm",
      name: "ICM",
      title: "Curiosity-Driven Exploration by Self-Supervised Prediction",
      meta: "Pathak et al., ICML 2017",
      tag: "track",
      idea: "Intrinsic reward = forward-model prediction error in a learned feature space. Beware the noisy-TV failure mode.",
      fwd: "RND.",
      resources: [
        {
          id: "p6a-icm:1",
          kind: "paper",
          label: "Curiosity-driven Exploration (ICM)",
          url: "https://arxiv.org/abs/1705.05363",
        },
      ],
    },
    {
      id: "p6a-rnd",
      name: "RND",
      title: "Exploration by Random Network Distillation",
      meta: "Burda et al., ICLR 2019",
      tag: "core",
      idea: "Novelty = error predicting a fixed random net. First to beat average human on Montezuma's Revenge. Clean and widely used.",
      fwd: "Default intrinsic bonus.",
      outcome:
        "Explain why a fixed random target network gives a usable novelty signal, and where intrinsic bonuses fail.",
      landmark: true,
      resources: [
        {
          id: "p6a-rnd:1",
          kind: "paper",
          label: "Random Network Distillation",
          url: "https://arxiv.org/abs/1810.12894",
        },
      ],
    },
    {
      id: "p6a-bootdqn",
      name: "Bootstrapped DQN",
      title: "Deep Exploration via Bootstrapped DQN",
      meta: "Osband et al., NeurIPS 2016",
      tag: "reference",
      idea: "Posterior-sampling-style exploration via ensemble heads.",
      fwd: "Ensemble exploration.",
      resources: [
        {
          id: "p6a-bootdqn:1",
          kind: "paper",
          label: "Bootstrapped DQN",
          url: "https://arxiv.org/abs/1602.04621",
        },
      ],
    },
    {
      id: "p6a-goexplore",
      name: "Go-Explore",
      title: "Go-Explore",
      meta: "Ecoffet et al., Nature 2021",
      tag: "track",
      idea: "Remember and return to promising states, then explore. Cracks hard-exploration Atari.",
      fwd: "Intrinsic-motivation ideas feed NGU and Agent57.",
      resources: [
        {
          id: "p6a-goexplore:1",
          kind: "paper",
          label: "First return, then explore (arXiv)",
          url: "https://arxiv.org/abs/2004.12919",
        },
        {
          id: "p6a-goexplore:2",
          kind: "paper",
          label: "Go-Explore (Nature 2021)",
          url: "https://doi.org/10.1038/s41586-020-03157-9",
        },
      ],
    },
    {
      id: "p6a-regret",
      name: "Regret in MDPs",
      title: "UCRL2 and regret in unknown MDPs",
      meta: "Jaksch, Ortner & Auer, JMLR 2010",
      tag: "track",
      idea: "Optimism lifted from bandits to unknown MDPs: keep confidence sets over transitions and rewards, plan optimistically inside them, and bound total regret over T steps. A different problem from bandit regret, and a much harder one.",
      fwd: "The theory the heuristic exploration bonuses on this line are descended from.",
      prereqs: ["p8-bandits"],
      resources: [
        {
          id: "p8-bandits:2",
          kind: "paper",
          label: "Jaksch, Ortner & Auer 2010, UCRL2 (JMLR)",
          url: "https://www.jmlr.org/papers/v11/jaksch10a.html",
        },
      ],
    },
  ],
};
