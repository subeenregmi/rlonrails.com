# [rlonrails.com](https://rlonrails.com)

![RL on Rails](docs/screenshot.png)

## SEO and performance

The public curriculum is available at `/curriculum`, with statically generated
topic pages alongside the interactive map. See the [SEO audit](docs/seo-audit.md)
for research, measurements, implementation details and release follow-up.

Umami's Performance tab collects LCP, INP, CLS, FCP and TTFB after deployment.
Use the p75 view and compare mobile and desktop separately. Local Lighthouse
measurements use a production build:

```sh
npm run build
npm run start
npx --yes lighthouse@13.4.1 http://localhost:3000 --chrome-flags="--headless" --only-categories=performance,seo,accessibility,best-practices
```

The browser suite also checks crawlable content with JavaScript disabled,
sitemap coverage, canonical URLs, social previews and indexing rules.

## Browser regression tests

```sh
npx playwright install chromium webkit
npm run test:browser
```

The tests build and serve the production app, seed 60 read stations in an
isolated browser profile, and check zoom anchoring, clicks during zoom, panning,
and touch pinching. This keeps saved progress and build mode consistent when
comparing local rendering with the development site.

## Linting and formatting

```sh
npm run lint
npm run lint:fix
```

Biome lints and formats TypeScript, CSS and JSON against the strict rules in
`biome.json`, including its Next.js, React and Tailwind checks. `lint:fix`
applies safe fixes, sorts imports and Tailwind classes, and formats. Pull
requests run `npm run lint:ci`, which fails on warnings, and `main` only
accepts a pull request once the check passes.

## Deployment

Local
```sh
make up
```

Production — [rlonrails.com](https://rlonrails.com), tracks the newest stable
`v*` tag on `main`
```sh
make deploy
```

Development — [dev.rlonrails.com](https://dev.rlonrails.com), tracks `main`
```sh
make deploy-dev
```

Merging to `main` refreshes the development site. Publishing a release moves
production to that tag; pre-releases (`v2.0.0-rc1`) are skipped, so production
only ever lands on a stable one.

The homeserver looks for both every 5 minutes and runs the same command, so
`deploy` sets production and then hands off to the development checkout beside
it (`DEV_CHECKOUT`, default `../dev.rlonrails.com`). The two targets reset
their checkout to different refs, so they need separate clones — on the
homeserver those are the `rlonrails.com` and `dev.rlonrails.com` submodules of
[docker-containers](https://github.com/subeenregmi/docker-containers).
