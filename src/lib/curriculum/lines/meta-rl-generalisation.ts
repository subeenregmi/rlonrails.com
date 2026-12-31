import type { Line } from "../types.ts";

export const metaRlGeneralisation: Line = {
  id: "p6f",
  slug: "meta-rl-generalisation",
  name: "Meta-RL & generalisation",
  short: "Meta-RL",
  phase: "Track 6F",
  tfl: "waterloo",
  goal: "Learning to learn and in-context RL.",
  problem:
    "An agent trained on one task starts every new task from scratch, and one trained on one level of a game often cannot play the next. Nothing so far separates learning a task from learning how to learn tasks.",
  approach:
    "Learning to learn: an RNN that runs an RL algorithm in its activations (RL²), meta-learned initialisations (MAML), task inference on top of SAC (PEARL), algorithm distillation into a transformer, and Procgen as the benchmark that measures generalisation rather than memorisation.",
  outcome:
    "You can train an agent across a task distribution and measure adaptation on held-out tasks, and you can tell generalisation from memorisation on a benchmark.",
  track: true,
  from: "p3-trpo",
  path: [
    [1612, 1560],
    {
      through: "p5-rlvr",
    },
    [1612, 1820],
    [1716, 1924],
    [2100, 1924],
    [2230, 2054],
    [2410, 2054],
  ],
  snap: [
    [1790, 1924],
    [1930, 1924],
    [2070, 1924],
    [2280, 2054],
    [2410, 2054],
  ],
  pill: {
    at: 0.5,
    side: "above",
  },
  stations: [
    {
      id: "p6f-rl2",
      name: "RL²",
      title: "RL² / Learning to RL",
      meta: "Duan et al., 2016; Wang et al., 2016",
      tag: "track",
      idea: "Encode a fast RL algorithm in an RNN's activations.",
      fwd: "The direct ancestor of in-context RL.",
      landmark: true,
      resources: [
        {
          id: "p6f-rl2:1",
          kind: "paper",
          label: "RL²",
          url: "https://arxiv.org/abs/1611.02779",
        },
        {
          id: "p6f-rl2:2",
          kind: "paper",
          label: "Learning to Reinforcement Learn",
          url: "https://arxiv.org/abs/1611.05763",
        },
        {
          id: "p6f-rl2:3",
          kind: "video",
          label: "CS285 lecture 22: Transfer Learning and Meta-Learning (5 parts)",
          url: "https://www.youtube.com/watch?v=y1BKW2PN4pU&list=PL_iWQOsE6TfVYGEGiAOMaOzzv41Jfm_Ps",
          from: "p0-cs285",
          role: "optional",
        },
      ],
    },
    {
      id: "p6f-maml",
      name: "MAML",
      title: "Model-Agnostic Meta-Learning",
      meta: "Finn, Abbeel & Levine, ICML 2017",
      tag: "track",
      idea: "Meta-learn an initialisation for fast adaptation. Applies to RL.",
      fwd: "Gradient-based meta-RL.",
      landmark: true,
      resources: [
        {
          id: "p6f-maml:1",
          kind: "paper",
          label: "MAML",
          url: "https://arxiv.org/abs/1703.03400",
        },
      ],
    },
    {
      id: "p6f-pearl",
      name: "PEARL",
      title: "PEARL",
      meta: "Rakelly et al., ICML 2019",
      tag: "track",
      idea: "Off-policy meta-RL via probabilistic task-context inference on top of SAC.",
      fwd: "Sample-efficient meta-RL.",
      resources: [
        {
          id: "p6f-pearl:1",
          kind: "paper",
          label: "PEARL",
          url: "https://arxiv.org/abs/1903.08254",
        },
      ],
    },
    {
      id: "p6f-ad",
      name: "Algorithm Distillation",
      title: "Algorithm Distillation",
      meta: "Laskin et al., ICLR 2023",
      tag: "reference",
      idea: "Distil an RL algorithm's learning history into a transformer that improves in context.",
      fwd: "Connects meta-RL to LLM in-context learning.",
      resources: [
        {
          id: "p6f-ad:1",
          kind: "paper",
          label: "Algorithm Distillation",
          url: "https://arxiv.org/abs/2210.14215",
        },
      ],
    },
    {
      id: "p6f-procgen",
      name: "Procgen",
      title: "Procgen benchmark",
      meta: "Cobbe et al., ICML 2020",
      tag: "track",
      idea: "Procedurally generated environments for measuring generalisation.",
      fwd: "Standard generalisation benchmark.",
      resources: [
        {
          id: "p6f-procgen:1",
          kind: "paper",
          label: "Procgen benchmark (paper)",
          url: "https://arxiv.org/abs/1912.01588",
        },
        {
          id: "p6f-procgen:2",
          kind: "code",
          label: "Procgen",
          url: "https://github.com/openai/procgen",
          role: "optional",
        },
      ],
    },
  ],
};
