import type { Line } from "../types.ts";

export const roboticsSimToReal: Line = {
  id: "p6h",
  slug: "robotics-sim-to-real",
  name: "Robotics & sim-to-real",
  short: "Robotics",
  phase: "Track 6H",
  tfl: "tram",
  goal: "If the thesis is embodied.",
  problem:
    "A policy trained in simulation meets a real robot whose dynamics, sensors and latencies the simulator did not model. The reality gap turns a solved task into a failed one.",
  approach:
    "Domain randomisation as the standard bridge, automatic randomisation at scale in the Rubik's Cube work, and DayDreamer's world-model learning directly on hardware.",
  outcome: "You can design a randomisation scheme for a simulator and argue about what it will and will not transfer.",
  track: true,
  from: "p3-ppo",
  path: [
    [1430, 1560],
    {
      through: "p0-cs234",
    },
    {
      through: "p1-nstep",
    },
    {
      through: "p0-cs285",
    },
    {
      through: "p2-qrdqn",
    },
    {
      through: "p4-dreamerv3",
    },
  ],
  snap: [
    [1430, 1469],
    [1430, 1183],
    [1430, 793],
  ],
  pill: {
    x: 1472,
    y: 1300,
    anchor: "start",
  },
  stations: [
    {
      id: "p6h-domrand",
      name: "Domain randomisation",
      title: "Domain Randomization",
      meta: "Tobin et al., IROS 2017",
      tag: "track",
      idea: "Randomise the simulator to bridge to reality.",
      fwd: "Automatic domain randomisation.",
      landmark: true,
      resources: [
        {
          id: "p6h-domrand:1",
          kind: "paper",
          label: "Domain Randomization",
          url: "https://arxiv.org/abs/1703.06907",
        },
      ],
    },
    {
      id: "p6h-rubik",
      name: "Rubik's Cube",
      title: "Solving Rubik's Cube with a Robot Hand",
      meta: "OpenAI, arXiv 2019",
      tag: "track",
      idea: "Sim-to-real plus automatic domain randomisation.",
      fwd: "Large-scale sim-to-real.",
      resources: [
        {
          id: "p6h-rubik:1",
          kind: "paper",
          label: "Solving Rubik's Cube with a Robot Hand",
          url: "https://arxiv.org/abs/1910.07113",
        },
      ],
    },
    {
      id: "p6h-daydreamer",
      name: "DayDreamer",
      title: "DayDreamer: World Models for Physical Robot Learning",
      meta: "Wu et al., CoRL 2023. Simulators: MuJoCo, DM Control, Isaac Gym, Isaac Lab",
      tag: "track",
      idea: "Dreamer on real robots.",
      fwd: "World models in the physical world.",
      resources: [
        {
          id: "p6h-daydreamer:1",
          kind: "paper",
          label: "DayDreamer",
          url: "https://arxiv.org/abs/2206.14176",
        },
        {
          id: "p6h-daydreamer:2",
          kind: "code",
          label: "Isaac Lab",
          url: "https://github.com/isaac-sim/IsaacLab",
          role: "optional",
        },
        {
          id: "p6h-daydreamer:3",
          kind: "code",
          label: "DM Control",
          url: "https://github.com/google-deepmind/dm_control",
          role: "optional",
        },
      ],
    },
  ],
};
