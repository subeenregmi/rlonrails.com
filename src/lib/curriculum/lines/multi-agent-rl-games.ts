import type { Line } from "../types.ts";

export const multiAgentRlGames: Line = {
  id: "p6e",
  slug: "multi-agent-rl-games",
  name: "Multi-agent & games",
  short: "Multi-agent",
  phase: "Track 6E",
  tfl: "hammersmith",
  goal: "Many learners, credit assignment, and self-play at scale.",
  problem:
    "With more than one learner the environment stops being stationary: every other agent's policy is part of the dynamics, and it is changing too. Single-agent convergence arguments no longer apply.",
  approach:
    "Independent learning and its failure, centralised critics with decentralised actors (MADDPG), value factorisation (VDN, QMIX), counterfactual credit assignment (COMA), league self-play at scale (AlphaStar, OpenAI Five), and the game-theoretic line: CFR and PSRO.",
  outcome:
    "You can set up centralised training with decentralised execution, choose a credit-assignment scheme for a cooperative task, and explain what self-play needs so that it does not chase its own tail.",
  track: true,
  from: "p3-impala",
  path: [
    [1092, 1560],
    {
      through: "p5-dpovariants",
    },
    [1092, 1924],
    [1196, 2028],
    [1420, 2028],
    [1550, 2158],
    [2050, 2158],
    [2176, 2158],
    {
      through: "p6f-ad",
    },
  ],
  snap: [
    [1240, 2028],
    [1380, 2028],
    [1620, 2158],
    [1770, 2158],
    [1910, 2158],
    [2040, 2158],
  ],
  pill: {
    at: 0.5,
    side: "above",
  },
  stations: [
    {
      id: "p6e-iql",
      name: "Independent Q",
      title: "Independent Q-learning",
      meta: "Tan, ICML 1993",
      tag: "track",
      idea: "The naive baseline and its non-stationarity problem.",
      fwd: "Motivates CTDE.",
      landmark: true,
      resources: [
        {
          id: "p6e-iql:1",
          kind: "paper",
          label: "Tan 1993, Multi-Agent RL: Independent vs Cooperative Agents (PDF)",
          url: "https://web.media.mit.edu/~cynthiab/Readings/tan-MAS-reinfLearn.pdf",
        },
        {
          id: "p6e-iql:2",
          kind: "video",
          label: "CS234 lecture 14: Multi-Agent Game Playing",
          url: "https://www.youtube.com/watch?v=UgANzoWc0nc",
          from: "p0-cs234",
          role: "optional",
        },
      ],
    },
    {
      id: "p6e-maddpg",
      name: "MADDPG",
      title: "MADDPG",
      meta: "Lowe et al., NeurIPS 2017",
      tag: "track",
      idea: "Centralised critic, decentralised actors for mixed cooperative and competitive continuous control.",
      fwd: "The CTDE template.",
      resources: [
        {
          id: "p6e-maddpg:1",
          kind: "paper",
          label: "MADDPG",
          url: "https://arxiv.org/abs/1706.02275",
        },
      ],
    },
    {
      id: "p6e-qmix",
      name: "VDN & QMIX",
      title: "Value-Decomposition Networks / QMIX",
      meta: "Sunehag et al., AAMAS 2018; Rashid et al., ICML 2018, JMLR 2020",
      tag: "track",
      idea: "Factor a joint value into per-agent utilities with a monotonic mixing net.",
      fwd: "Cooperative credit assignment.",
      landmark: true,
      resources: [
        {
          id: "p6e-qmix:1",
          kind: "paper",
          label: "VDN",
          url: "https://arxiv.org/abs/1706.05296",
        },
        {
          id: "p6e-qmix:2",
          kind: "paper",
          label: "QMIX (ICML 2018)",
          url: "https://arxiv.org/abs/1803.11485",
        },
        {
          id: "p6e-qmix:3",
          kind: "paper",
          label: "QMIX (JMLR 2020)",
          url: "https://www.jmlr.org/papers/v21/20-081.html",
        },
      ],
    },
    {
      id: "p6e-coma",
      name: "COMA",
      title: "Counterfactual Multi-Agent Policy Gradients",
      meta: "Foerster et al., AAAI 2018",
      tag: "track",
      idea: "Counterfactual baseline for credit assignment.",
      fwd: "Policy-gradient MARL.",
      resources: [
        {
          id: "p6e-coma:1",
          kind: "paper",
          label: "COMA",
          url: "https://arxiv.org/abs/1705.08926",
        },
      ],
    },
    {
      id: "p6e-alphastar",
      name: "AlphaStar & Five",
      title: "AlphaStar / OpenAI Five",
      meta: "Vinyals et al., Nature 2019; OpenAI, arXiv 2019",
      tag: "track",
      idea: "League self-play plus large-scale PPO and IMPALA at professional level. Read for the scaling story.",
      fwd: "Large-scale self-play.",
      resources: [
        {
          id: "p6e-alphastar:1",
          kind: "paper",
          label: "AlphaStar (Nature 2019)",
          url: "https://doi.org/10.1038/s41586-019-1724-z",
        },
        {
          id: "p6e-alphastar:2",
          kind: "paper",
          label: "OpenAI Five",
          url: "https://arxiv.org/abs/1912.06680",
        },
      ],
    },
    {
      id: "p6e-cfr",
      name: "CFR & PSRO",
      title: "Counterfactual Regret Minimization / PSRO",
      meta: "Zinkevich et al., NeurIPS 2007; Lanctot et al., NeurIPS 2017",
      tag: "track",
      idea: "Game-theoretic RL. CFR is the basis of superhuman poker. Nash and self-play concepts.",
      fwd: "Equilibrium-seeking learning.",
      resources: [
        {
          id: "p6e-cfr:1",
          kind: "paper",
          label: "Regret Minimization in Games with Incomplete Information (CFR)",
          url: "https://papers.nips.cc/paper_files/paper/2007/hash/08d98638c6fcd194a4b1e6992063e944-Abstract.html",
        },
        {
          id: "p6e-cfr:2",
          kind: "paper",
          label: "PSRO",
          url: "https://arxiv.org/abs/1711.00832",
        },
      ],
    },
  ],
};
