# Tour de Coffee

The website of Tour de Coffee, a New York City run club. We meet at the Apple Store on 5th Ave and run to a coffee shop, almost always a new one.

Live at https://roosheel.github.io/tourdecoffee/

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site with live reload |
| `npm test` | Unit tests (Node's built-in runner) |
| `npm run build` | Full site in `dist/`, with every generated page and image |
| `npm run preview` | Serve `dist/` locally |
| `npm run sync` | Pull runs from Strava into `src/data.js` (needs `.env`, see `.env.example`) |

## The site publishes itself

A GitHub Actions job runs `npm run sync` every day. When Strava has a new run,
the job commits the data and redeploys. The build then redraws everything
that depends on the runs:

- **The emblem** at the top of the home page: every route, drawn in the order it was run.
- **The map of every shop**: names beside a pinned map that draws each run as you scroll.
- **A calendar file** (`tour-de-coffee.ics`) with the weekly runs, made from the schedule.
- **A page per run** at `run/<id>/`, with its own link preview.
- **The calendar** at `calendar/`, with every completed run on its day.
- **A receipt image per run** (1080 x 1920) for Instagram stories.
- **The poster** (18 x 24 in at 300 dpi), linked from the merch section.

None of these files are committed. They are made from `src/data.js` and
`public/routes.json` on each build.

The sync job needs three repository secrets: `STRAVA_CLIENT_ID`,
`STRAVA_CLIENT_SECRET` and `STRAVA_REFRESH_TOKEN`.

## The opening

The home page starts with the crew photo. Scrolling closes an iris on the
photo, onto the meeting point, and then draws every route out of that point.
Scrolling back reverses it. The code is `src/components/Opening.jsx`; the
timing is `src/lib/opening.js`.

The effect needs a screen at least 34rem tall and a visitor who has not asked
for reduced motion. Otherwise the photo, the name and the finished emblem
follow one another with nothing pinned.

## The map

`src/components/atlas` is one canvas and one paragraph of shop names. It uses
no map service: the shoreline and the neighborhood outlines are in
`scripts/geo/nyc.json`, made by `scripts/geo/import-nyc.mjs` from
[click_that_hood](https://github.com/codeforgermany/click_that_hood) (MIT).
A shop's neighborhood is the one its run's GPS trace ended in, so it can be
off by a block or two.

## Where things live

| To change | Edit |
| --- | --- |
| Schedule, links, meeting point, pace, menu | `src/content/club.js` |
| Crew photos at the top of the home page | `src/content/site.js` |
| Colors, fonts, spacing | `src/styles/tokens.css` |
| Shop notes, ratings, neighborhoods | `src/annotations.json`, then `npm run sync` |
| Run data | Do not edit `src/data.js`. The sync rewrites it. |

```
src/
  content/     hand-edited facts about the club
  lib/         pure logic shared by the app and the build scripts (tested)
  pages/       the home page and the calendar page
  components/  one folder of React components, each with its own CSS
  styles/      tokens, base rules, shared primitives
  generated/   derived at build time, not committed
scripts/
  sync-strava.mjs   Strava to src/data.js and public/routes.json
  geo/              the city outlines behind the map
  publish/          build-time generators: run pages, images, poster
```

## How the images are made

`scripts/publish` builds each image as SVG and renders it to PNG with
[resvg](https://github.com/yisibl/resvg-js). Colors are read from
`src/styles/tokens.css`, so the images follow the site's palette. Fonts are
the TTF files in `scripts/publish/fonts` (SIL Open Font License), so an image
looks the same on a laptop and on the GitHub runner.

To draw the emblem south-up, set `EMBLEM_SOUTH_UP` in `src/content/club.js`.
