# Contributing

Thank you for helping. Most changes are a few lines in one file.

- [Add a resource](#add-a-resource)
- [Add a station](#add-a-station)
- [Connect two stations](#connect-two-stations)
- [Add a line](#add-a-line)
- [Where things are](#where-things-are)
- [Before you open a pull request](#before-you-open-a-pull-request)

Each line of the map is one file in [`src/lib/curriculum/lines`](src/lib/curriculum/lines), and [`types.ts`](src/lib/curriculum/types.ts) explains the fields. After a change, run `npm test`. It needs no build, and it names the entry that has a mistake:

```
from: 'prereqs of p1-td'
target: 'p1-nope'
```

> [!IMPORTANT]
> Never change or reuse the `id` of a line, a station, a resource or a deliverable. Readers have their progress saved under it.

## Add a resource

A resource belongs on the map when all of these are true:

- You have read it, watched it or built it, and it helped you.
- It teaches the idea of its station better than what is there, or in a different way.
- It has a stable link, such as arXiv, the publisher or the author's own page.

Add it to the `resources` of a station:

| Field   | What to write                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------------- |
| `id`    | The id of the station, a colon and the next number, such as `p1-td:3`                                      |
| `kind`  | `paper`, `chapter`, `book`, `video`, `course`, `code`, `blog` or `site`                                    |
| `label` | Its title, and the part to read when it is not the whole thing                                             |
| `url`   | The page where you start                                                                                   |
| `role`  | Leave it out for required reading. Use `pick` for one of several choices, and `optional` for extra reading |
| `from`  | The station of the book or course that it is a part of, such as `p0-sb` for a chapter of Sutton & Barto    |

## Add a station

1. Add it to the `stations` of its line, at its place in the reading order. The quickest way is to copy a station and change it.
2. Give it a place on the map. Add a point to the `snap` of the line, at the same position in the list. The station sits on the nearest part of the track, so the point does not have to be exact.
3. Choose its `tag`:

   | Tag         | When to use it                                                              |
   | ----------- | --------------------------------------------------------------------------- |
   | `core`      | Everyone needs it, whatever they specialise in. Please keep this list small |
   | `track`     | Needed for this specialisation                                              |
   | `reference` | Something to come back to when a project asks for it                        |
   | `exercise`  | Something to build. It needs `deliverables`, which say what has to exist    |

4. Run `npm run dev`, and look at the labels around it. They go above and below the track in turn, so a new station can move the ones after it.

`prereqs` lists the stations to read first. The map uses it to choose the next stop.

## Connect two stations

A connection is drawn when one of its stations is selected. Add a pair of ids to [`links.ts`](src/lib/curriculum/links.ts), with the earlier station first:

```ts
["p1-qlearning", "p2-dqn"],
```

## Add a line

1. Copy a file in `src/lib/curriculum/lines`. Name it after the `slug` of the new line, which is also its address on the site.
2. Give the line, its stations and its resources new ids. Set `track: true` when it is a specialisation that readers choose.
3. Give it a colour that no other line has, from [`tfl.ts`](src/lib/tfl.ts). Add a new one there when they are all taken.
4. Draw its track with `path`, a list of corners. `{ through: "p1-td" }` makes it cross another line at that station, and `from` makes it start at one. `pill` says where its label goes.
5. Add it to the `lines` in [`index.ts`](src/lib/curriculum/index.ts), and to `SPINE_ORDER` and a stage in [`stages.ts`](src/lib/curriculum/stages.ts).
6. Add its name to the table in `README.md` and to the list in `.github/ISSUE_TEMPLATE/suggest.yml`.

The map, the menu, the text pages and the sitemap follow from that.

## Where things are

| Path                   | What is in it                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/curriculum`   | The curriculum: lines, connections, stages and their types                                                                      |
| `src/lib/geometry`     | Turns the curriculum into shapes: the track, the labels, the island and the river                                               |
| `src/lib/progress.ts`  | What counts as read, what is on your route, and the next stop                                                                   |
| `src/lib/storage.ts`   | Saves the progress in the browser                                                                                               |
| `src/app`              | The pages, and `globals.css` with the colours and the animations                                                                |
| `src/components`       | `Tracker.tsx` puts the app together, and `useProgress.ts` holds every way to change progress                                    |
| `src/components/map`   | The map: `useCamera.ts` moves it, `useMapGestures.ts` reads the pointer, `Trains.tsx` runs the trains                           |
| `src/components/panel` | The panel beside the map, with a view for a line, a station and a book or course                                                |
| `src/components/menu`  | The bar at the top, and its menu                                                                                                |
| `tests`                | `curriculum.test.ts` checks the data, and the `.spec.ts` files test the built site, with their shared steps in `map-helpers.ts` |

Files that `npm test` loads import each other with the `.ts` ending, because Node runs them without a build.

The map draws thousands of shapes, so a pan or a zoom never goes through React. The camera writes to the SVG and tells the trains, the minimap and the pin itself. Please keep it that way, and try a change on a phone when it touches the map.

## Before you open a pull request

```sh
npm run format
npm run check
npm test
```

If you changed more than the curriculum, test the built site as well:

```sh
npx playwright install chromium webkit
npm run test:browser
```

The same checks run on your pull request. For a change that you can see, add a screenshot.

Please keep a pull request to one thing. Two papers for the same station are one thing. A paper and a fix are two.
