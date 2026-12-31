<h1 align="center">RL on Rails</h1>

<p align="center">
  Learn reinforcement learning on a tube map: the papers, books, courses<br>
  and exercises that take you from Bellman equations to your own research.
</p>

<p align="center">
  <a href="https://rlonrails.com"><b>Open the map</b></a>
  &nbsp;·&nbsp;
  <a href="#add-to-the-map"><b>Add to the map</b></a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md"><b>Contributing guide</b></a>
</p>

<a href="https://rlonrails.com">
  <img src="docs/map.webp" alt="The map around the Foundations zone. The lines that have been read are in colour, and trains run on them.">
</a>

## What is on it

More than 150 stations sit on 19 lines. A station is a paper, a chapter, a course or an exercise, and it says why it matters and where its idea comes back later.

| Part                | Lines                                                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Foundations**     | orientation, foundations, experimental practice                                                                                                                      |
| **Deep RL**         | value-based deep RL, policy gradients, evaluation                                                                                                                    |
| **Specialisations** | RL for LLMs, exploration, model-based RL, offline RL, imitation, hierarchical RL, multi-agent RL, meta-RL, representation learning, robotics, distributed RL, theory |
| **Research**        | an investigation of your own                                                                                                                                         |

Everyone rides the core stations. After them you choose the specialisations that you want, and the map shows your next stop. As you read, the lines fill with colour and trains start to run. Your progress stays in your browser, and you can export it.

<img src="docs/views.webp" alt="Four views: the panel of a station with its status and deliverables, the menu with the progress on each line, the journey page with a calendar of what was read, and a line as a page of text.">

If you would rather read than ride, every line is also [a page of text](https://rlonrails.com/curriculum), and the [reading guide](docs/reading-guide.md) explains the order.

## Add to the map

Each line is one file in [`src/lib/curriculum/lines`](src/lib/curriculum/lines). Find the station, add a few lines, and open a pull request:

```ts
{
  id: "p8-szepesvari:1",
  kind: "book",
  label: "Algorithms for Reinforcement Learning",
  url: "https://sites.ualberta.ca/~szepesva/rlbook.html",
},
```

You can do it in the browser, with the pencil button on GitHub. If you would rather not touch any files, [suggest it in an issue](https://github.com/subeenregmi/rlonrails.com/issues/new?template=suggest.yml).

The [contributing guide](CONTRIBUTING.md) shows how to add stations, connections and whole lines.

## Run it yourself

You need [Node](https://nodejs.org) 24 or later.

```sh
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command                | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Starts the site and reloads it when you save a file   |
| `npm run check`        | Checks the formatting, the lint rules and the types   |
| `npm run format`       | Fixes the formatting for you                          |
| `npm test`             | Checks the curriculum for mistakes, in under a second |
| `npm run build`        | Builds the site                                       |
| `npm run test:browser` | Tests the built site in Chromium and WebKit           |

With Docker, `make up` starts the site on <http://localhost:3000>.

## How it works

The curriculum is plain data. The site works out the tracks, the stations, the labels and the shape of the island from it, so a new station needs no drawing. The map is one SVG, and the trains run on a canvas above it. The site uses [Next.js](https://nextjs.org) and [Tailwind](https://tailwindcss.com), and it has no database and no accounts.

[Where things are](CONTRIBUTING.md#where-things-are) explains the folders, and [deployment](docs/deployment.md) explains how a change reaches the site.

## Credits

Every station links to work by someone else, and all credit goes to them. The map borrows its look from the London Underground, and it has no connection to Transport for London. The code has the [MIT licence](LICENSE).
