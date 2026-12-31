import type { Line } from "../types.ts";

export const distributedRl: Line = {
  id: "pd",
  slug: "distributed-rl",
  name: "Distributed & scale",
  short: "Scale",
  phase: "Phase 7B",
  tfl: "liberty",
  goal: "Throughput, for when a project genuinely needs it. Reference material: come back when your protocol asks for more runs than your machine can deliver.",
  problem:
    "A protocol written in Phase 7 can ask for more runs than one machine delivers, and most attempts to scale RL up reinvent the same handful of architectures badly.",
  approach:
    "Ape-X's many actors and one prioritised buffer, SEED RL's accelerator-side inference, and vectorised environments, which is what most small-scale distributed RL really needs.",
  outcome:
    "You can pick the throughput architecture a project actually needs, from batching environments on one GPU to actors on a cluster.",
  track: true,
  from: "p7-stats",
  path: [
    [2925, 481],
    [2925, 286],
    [3055, 156],
    [3600, 156],
  ],
  snap: [
    [2925, 338],
    [3120, 156],
    [3400, 156],
  ],
  pill: {
    at: 1.5,
    side: "above",
  },
  stations: [
    {
      id: "p7-apex",
      name: "Ape-X",
      title: "Distributed Prioritized Experience Replay",
      meta: "Horgan et al., ICLR 2018",
      tag: "track",
      idea: "Hundreds of actors, one shared prioritised buffer, one learner. It assumes prioritised replay: read PER (Value-based deep RL) first if you have not.",
      fwd: "The distributed-RL mental model.",
      landmark: true,
      resources: [
        {
          id: "p7-apex:0",
          kind: "paper",
          label: "Prioritized Experience Replay (assumed)",
          url: "https://arxiv.org/abs/1511.05952",
          role: "optional",
        },
        {
          id: "p7-apex:1",
          kind: "paper",
          label: "Ape-X",
          url: "https://arxiv.org/abs/1803.00933",
        },
      ],
    },
    {
      id: "p7-seed",
      name: "SEED RL",
      title: "SEED RL",
      meta: "Espeholt et al., ICLR 2020",
      tag: "reference",
      idea: "Centralised accelerator-side inference for throughput far above IMPALA.",
      fwd: "Modern distributed RL infra.",
      resources: [
        {
          id: "p7-seed:1",
          kind: "paper",
          label: "SEED RL",
          url: "https://arxiv.org/abs/1910.06591",
        },
      ],
    },
    {
      id: "pd-vector",
      name: "Vectorised envs",
      title: "Vectorised, compiled and asynchronous environments",
      meta: "Where the throughput actually comes from",
      tag: "track",
      idea: "Most 'distributed RL' at small scale is really vectorisation: batching environments, moving the step loop onto the accelerator, or decoupling actors from learners. Know the options before you reach for a cluster.",
      fwd: "The cheapest way to buy the seeds your protocol needs.",
      resources: [
        {
          id: "pd-vector:1",
          kind: "paper",
          label: "EnvPool: a highly parallel environment execution engine",
          url: "https://arxiv.org/abs/2206.10558",
        },
        {
          id: "pd-vector:2",
          kind: "paper",
          label: "Sample Factory",
          url: "https://arxiv.org/abs/2006.11751",
          role: "optional",
        },
        {
          id: "pd-vector:3",
          kind: "code",
          label: "PureJaxRL",
          url: "https://github.com/luchris429/purejaxrl",
          role: "optional",
        },
      ],
    },
  ],
};
