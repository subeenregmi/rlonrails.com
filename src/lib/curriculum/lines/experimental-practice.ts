import type { Line } from "../types.ts";

export const experimentalPractice: Line = {
  id: "p1e",
  slug: "experimental-practice",
  name: "Experimental practice",
  short: "Practice",
  phase: "Phase 1B",
  tfl: "mildmay",
  goal: "How to run an experiment that means something, starting with tabular ones. Read this alongside Phases 1 and 2 rather than after them.",
  problem:
    "By now you have tabular agents and learning curves. A single run tells you almost nothing: seeds alone move deep-RL results more than most method changes do, and a comparison made without a protocol is not evidence.",
  approach:
    "Seeds and spread first, then the paper that documented how fragile published results are, a protocol you write before the runs, a small study on the CliffWalking comparison you already have, and a fixed order for debugging an agent that does not learn.",
  outcome:
    "You can run a comparison whose conclusion survives someone else's rerun, and you check the usual bugs before you touch a hyperparameter.",
  from: "p1-x-control",
  path: [
    [1222, 988],
    [1222, 1118],
    [1352, 1248],
    [1690, 1248],
  ],
  snap: [
    [1222, 1118],
    [1378, 1248],
    [1482, 1248],
    [1586, 1248],
    [1690, 1248],
  ],
  pill: {
    x: 1300,
    y: 1195,
    anchor: "middle",
  },
  stations: [
    {
      id: "p1e-seeds",
      name: "Seeds & spread",
      title: "One run is an anecdote",
      meta: "Statistical power in deep RL",
      tag: "core",
      idea: "Re-run the same agent with independent seeds and look at the spread before comparing anything to anything. Deep RL learning curves from a single run routinely differ more between seeds of one method than between two methods.",
      fwd: "Sets up every comparison you will make, and the aggregate metrics on Phase 7.",
      outcome: "Report a result as a distribution over seeds, and say how many seeds a claim of a given size needs.",
      prereqs: ["p1-x-control"],
      resources: [
        {
          id: "p1e-seeds:1",
          kind: "paper",
          label: "How Many Random Seeds? Statistical Power Analysis in Deep RL",
          url: "https://arxiv.org/abs/1806.08295",
        },
        {
          id: "p1e-seeds:2",
          kind: "paper",
          label: "A Hitchhiker's Guide to Statistical Comparisons of RL Algorithms",
          url: "https://arxiv.org/abs/1904.06979",
          role: "optional",
        },
      ],
    },
    {
      id: "p7-henderson",
      name: "Deep RL that Matters",
      title: "Deep RL That Matters",
      meta: "Henderson et al., AAAI 2018",
      tag: "core",
      idea: "Documents how fragile and irreproducible deep-RL results are: seeds, hyperparameters, codebases. Read early.",
      fwd: "It will change how you run experiments.",
      outcome:
        "List the confounders that make two published numbers incomparable, and say which ones your own runs are exposed to.",
      resources: [
        {
          id: "p7-henderson:1",
          kind: "paper",
          label: "Deep RL That Matters",
          url: "https://arxiv.org/abs/1709.06560",
        },
        {
          id: "p7-henderson:2",
          kind: "video",
          label: "Bootcamp 6: Nuts and Bolts of Deep RL Experimentation (Schulman)",
          url: "https://www.youtube.com/watch?v=8EcdaCk9KaQ",
          from: "p0-bootcamp",
          role: "optional",
        },
      ],
    },
    {
      id: "p1e-protocol",
      name: "Protocol",
      title: "Decide the protocol before you run",
      meta: "Budgets, evaluation, logging",
      tag: "core",
      idea: "Fix and write down what is held constant: environment version, interaction budget, number and policy of evaluation episodes, tuning budget per method, held-out tasks, and the exact commit and config for every run. A protocol chosen after seeing results is not a protocol.",
      fwd: "Turns a pile of runs into evidence. Reused for every project on this map.",
      outcome: "Write the protocol paragraph for a comparison before running it, and hold yourself to it.",
      prereqs: ["p1e-seeds"],
      resources: [
        {
          id: "p1e-protocol:1",
          kind: "blog",
          label: "Lessons Learned Reproducing a Deep RL Paper",
          url: "https://amid.fish/reproducing-deep-rl",
        },
        {
          id: "p1e-protocol:2",
          kind: "blog",
          label: "Spinning Up as a Deep RL Researcher",
          url: "https://spinningup.openai.com/en/latest/spinningup/spinningup.html",
          role: "optional",
        },
      ],
    },
    {
      id: "p1e-x-study",
      name: "Small study",
      title: "Run your tabular comparison properly",
      meta: "Deliverable: a protocol, a plot, a conclusion",
      tag: "exercise",
      idea: "Take the CliffWalking comparison you already ran and redo it as a study: protocol first, enough seeds, uncertainty on the plot, and a conclusion that says what the evidence does not support.",
      fwd: "The template for every experiment from here on, including the deep ones.",
      outcome: "Produce a comparison another person could re-run from your write-up alone.",
      prereqs: ["p1e-protocol", "p1-x-control"],
      deliverables: [
        {
          id: "p1e-x-study:d1",
          label: "The protocol, written down before the runs",
        },
        {
          id: "p1e-x-study:d2",
          label: "At least 10 seeds per method, with median and interquartile range on the plot",
        },
        {
          id: "p1e-x-study:d3",
          label: "A three-sentence conclusion that states what the evidence does not support",
        },
        {
          id: "p1e-x-study:d4",
          label: "Configs and commit hashes logged for every run",
        },
      ],
      resources: [],
    },
    {
      id: "p1e-debug",
      name: "Debugging",
      title: "Implementation failure or algorithm failure",
      meta: "The usual suspects, in order",
      tag: "core",
      idea: "Most agents that do not learn are broken, not badly tuned. Work through the usual suspects in a fixed order: terminal masking, truncation treated as termination so the bootstrap is cut off, targets computed with the wrong network or without a stopped gradient, reward and observation scaling, wrapper order, and only then hyperparameters.",
      fwd: "Read this before DQN. It will save you a fortnight.",
      outcome: "Rule out implementation faults in a fixed order before concluding anything about an algorithm.",
      prereqs: ["p1e-protocol"],
      resources: [
        {
          id: "p1e-debug:1",
          kind: "blog",
          label: "Debugging RL, Without the Agonizing Pain",
          url: "https://andyljones.com/posts/rl-debugging.html",
        },
        {
          id: "p1e-debug:2",
          kind: "site",
          label: "Gymnasium: handling termination and truncation",
          url: "https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/",
        },
        {
          id: "p1e-debug:3",
          kind: "paper",
          label: "Time Limits in Reinforcement Learning",
          url: "https://arxiv.org/abs/1712.00378",
          role: "optional",
        },
      ],
    },
  ],
};
