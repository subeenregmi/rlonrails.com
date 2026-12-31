# Deployment

| Site                                           | What it runs                         | Command           |
| ---------------------------------------------- | ------------------------------------ | ----------------- |
| [rlonrails.com](https://rlonrails.com)         | The newest stable `v*` tag on `main` | `make deploy`     |
| [dev.rlonrails.com](https://dev.rlonrails.com) | The newest commit on `main`          | `make deploy-dev` |

A merge to `main` updates the development site. A release moves production to its tag. A pre-release, such as `v2.0.0-rc1`, never reaches production.

The home server looks for changes every 5 minutes and runs `make deploy`, which sets production and then hands over to the development checkout beside it. Both commands reset their checkout to a different commit, so each site needs its own clone. On the server they are the `rlonrails.com` and `dev.rlonrails.com` submodules of [docker-containers](https://github.com/subeenregmi/docker-containers). `DEV_CHECKOUT` sets the path of the second one, and its default is `../dev.rlonrails.com`.

`make deploy-down` and `make deploy-dev-down` stop them.

## Search engines

The production site is open to search engines. The development site sends `X-Robots-Tag: noindex, nofollow`, and `/journey` is never indexed. The [SEO audit](seo-audit.md) has the research behind this and the steps for after a release.

## Performance

Umami's Performance tab collects LCP, INP, CLS, FCP and TTFB from real visits. Look at the p75 view, and compare mobile and desktop separately.

To measure a change on your own computer, use a production build:

```sh
npm run build
npm run start
npx --yes lighthouse@13.4.1 http://localhost:3000 --chrome-flags="--headless" --only-categories=performance,seo,accessibility,best-practices
```

[performance-measurements.json](performance-measurements.json) has the earlier results.
