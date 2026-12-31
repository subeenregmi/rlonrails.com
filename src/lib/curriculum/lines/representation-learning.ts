import type { Line } from "../types.ts";

export const representationLearning: Line = {
  id: "p6g",
  slug: "representation-learning",
  name: "Representation learning",
  short: "Representation",
  phase: "Track 6G",
  tfl: "dlr",
  goal: "Auxiliary tasks and augmentation for pixel RL.",
  problem:
    "Pixel input makes every method above slower and less stable: the agent has to learn what to see before it can learn what to do, from a reward signal too weak for the job.",
  approach:
    "Auxiliary losses that give the encoder more signal, UNREAL's prediction and control tasks, CURL's contrastive loss and SPR's latent-dynamics prediction, and the finding that simple image augmentation (RAD, DrQ) gets most of the benefit on its own.",
  outcome:
    "You can add an augmentation or an auxiliary loss to a pixel agent and measure what it buys, and you know which of them the sample-efficient Atari agents depend on.",
  track: true,
  from: "p3-sac",
  path: [
    [598, 1560],
    {
      through: "p5-ziegler",
    },
    [598, 1742],
    [468, 1872],
    [260, 1872],
    [130, 1742],
    [-100, 1742],
  ],
  snap: [
    [430, 1872],
    [290, 1872],
    [60, 1742],
    [-100, 1742],
  ],
  pill: {
    at: 0.5,
    side: "above",
  },
  stations: [
    {
      id: "p6g-unreal",
      name: "UNREAL",
      title: "RL with Unsupervised Auxiliary Tasks",
      meta: "Jaderberg et al., ICLR 2017",
      tag: "track",
      idea: "Auxiliary prediction and control tasks accelerate RL.",
      fwd: "Auxiliary losses everywhere.",
      landmark: true,
      resources: [
        {
          id: "p6g-unreal:1",
          kind: "paper",
          label: "UNREAL",
          url: "https://arxiv.org/abs/1611.05397",
        },
      ],
    },
    {
      id: "p6g-curl",
      name: "CURL",
      title: "CURL",
      meta: "Srinivas, Laskin & Abbeel, ICML 2020",
      tag: "track",
      idea: "Contrastive auxiliary loss for pixel RL.",
      fwd: "The CURL vs RAD debate.",
      resources: [
        {
          id: "p6g-curl:1",
          kind: "paper",
          label: "CURL",
          url: "https://arxiv.org/abs/2004.04136",
        },
      ],
    },
    {
      id: "p6g-drq",
      name: "RAD & DrQ",
      title: "RAD / DrQ / DrQ-v2",
      meta: "Laskin et al., NeurIPS 2020; Yarats et al., ICLR 2021; arXiv 2021",
      tag: "track",
      idea: "Simple image augmentation alone gives most of the benefit. DrQ-v2 first solves humanoid from pixels model-free. Read DrQ.",
      fwd: "Augmentation, not the contrastive loss, drives gains.",
      landmark: true,
      resources: [
        {
          id: "p6g-drq:1",
          kind: "paper",
          label: "RAD",
          url: "https://arxiv.org/abs/2004.14990",
        },
        {
          id: "p6g-drq:2",
          kind: "paper",
          label: "DrQ",
          url: "https://arxiv.org/abs/2004.13649",
        },
        {
          id: "p6g-drq:3",
          kind: "paper",
          label: "DrQ-v2",
          url: "https://arxiv.org/abs/2107.09645",
        },
      ],
    },
    {
      id: "p6g-spr",
      name: "SPR",
      title: "Self-Predictive Representations",
      meta: "Schwarzer et al., ICLR 2021",
      tag: "track",
      idea: "Self-supervised latent-dynamics prediction for data-efficient Atari.",
      fwd: "Feeds into BBF.",
      resources: [
        {
          id: "p6g-spr:1",
          kind: "paper",
          label: "SPR",
          url: "https://arxiv.org/abs/2007.05929",
        },
      ],
    },
  ],
};
