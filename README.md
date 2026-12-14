# starwars-demo

**[Live (pretend prod)](https://drewdeal.github.io/starwars-demo/).** The Step 3 prototype archive is at <https://drewdeal.github.io/starwars-demo/prototype/>.

This ATDD and Human-AI Value Stream exploration started from the [original exercise brief](originalExercise.md), inspired by [this](https://youtu.be/EkH_uoybj8k?si=MG7j0rEEVUTzEpXD) Dave Farley video.

Star Wars Character Datapad — a Cycle.js FRP single-page app for Morgan, the second-screen fan-collector. Search the six-film `swapi.info` catalog, scan one profile, and see which of Episodes I–VI that character is in, plus the starships and vehicles they pilot.

The behavior contract is the locked Gherkin in `acceptance/`. This repository also keeps the Step 1–4 discovery notes and the approved Step 3 HTML prototype.

## Where we left it

What shipped is search, a profile with species and homeworld, films, starships and vehicles, loading, empty, and error states, and cross-filter chips with OR within a type and AND across types, plus `npm start` for local dev and pull-request previews at `/pr-<N>/`. The static film-strip prototype for #7 is kept and marked REJECTED, #8 was superseded by #21, and the learning is to prototype in working software when iterating an existing design. Loose ends, left as-is: the cross-filter Gherkin proposed in #22 was never added under `acceptance/` (Cucumber only runs `acceptance/**/*.feature`, so ATDD does not cover the filters and only the unit tests do); `makeSwapiDriver` is still only a seam, with no `api.php` and no event persistence for Step 7; the Definition of Done is not measured for responsive layout, accessibility, or Lighthouse; the architecture, tests, and next-steps sections below, plus `docs/index.html` and `docs/mvp-features.md`, still describe the earlier app; and six merged `cursor/*` branches plus the stray `vsm:6-deliver` label remain on the remote.

> "Art is never finished, only abandoned"
> ~ Leonardo da Vinci

## Quick start

Requires Node.js 20 or newer. Nothing is installed globally.

```bash
npm install
npm start
```

`npm start` builds `dist/` and serves it at http://localhost:8080/. That address is printed in the console. The build matches `npm run build`: browserify writes `dist/bundle.js` from `src/index.js`, and `public/index.html` and `public/styles.css` are copied beside it. The dev bundle also includes a source map. `npm run build` does not.

Saving a file under `src/` rebuilds `dist/bundle.js`. Saving `public/index.html` or `public/styles.css` copies that file into `dist/`. Refresh the browser to load the rebuild. Set `PORT` to serve on another port. `npm test` and `npm run build` are unchanged, and CI does not run the dev server.

To serve a one-shot build without watch:

```bash
npm run build
python3 -m http.server --directory dist 4173
```

Open `http://localhost:8080/` after `npm start`, or `http://127.0.0.1:4173/` for the one-shot server. Asset URLs are relative (`./bundle.js`, `./styles.css`) so the same `dist/` tree works at the GitHub Pages root and at `/pr-<N>/`.

The page calls `https://swapi.info/api/` from the browser. The first paint is a loading state, then the 82-person list with Luke Skywalker selected.

| Where | URL |
|---|---|
| Local dev (`npm start`) | `http://localhost:8080/` |
| One-shot build | `http://127.0.0.1:4173/` |
| Production, after merge to `main` | <https://drewdeal.github.io/starwars-demo/> |
| Step 3 prototype archive, after merge | <https://drewdeal.github.io/starwars-demo/prototype/> |
| Pull request SPA preview | `https://drewdeal.github.io/starwars-demo/pr-<N>/` |
| Pull request prototype archive | `https://drewdeal.github.io/starwars-demo/pr-<N>/prototype/` |

In **Repo Settings → Pages**, set the source to **GitHub Actions** if it is not already, and allow the `github-pages` environment to deploy from pull requests. An open pull request deploys the built SPA to `/pr-<N>/` without replacing the current production root. A push to `main`, a manual run, or a closed pull request republishes `main`: `dist/` at `/` and `docs/prototype/` at `/prototype/`.

## Tests

`npm test` runs both suites. `npm run build` is separate and is what CI and Pages run after the tests.

| Script | What it runs |
|---|---|
| `npm start` | Build `dist/`, serve it at http://localhost:8080/, and rebuild on change |
| `npm run test:unit` | Node's built-in test runner, `test/unit/*.test.js` |
| `npm run test:atdd` | Cucumber against `acceptance/*.feature` |
| `npm test` | Unit tests, then ATDD |
| `npm run build` | Browserify bundle plus the static files in `dist/` |

ATDD does not open a browser. Step definitions in `test/atdd/` drive `app()` with `@cycle/dom`'s `mockDOMSource` and an injectable catalog stream, then assert on the virtual DOM sink. The 24 scenarios are the locked examples: search (including `sky` / `SKY` / `Sky`, clear, and `grogu`), profile quirks, the six-film strip for Luke and Boba Fett, loading, failure, invalid data, retry, and craft (Luke's ships and vehicles, Yoda's empty state).

Unit tests cover the same high-risk behavior as pure functions and a short stream: case-insensitive search, SWAPI strings (`species: []`, `"unknown"`, `"n/a"`, `"none"`, mass `"1,358"`), `episode_id` order, craft, and the loading → error → ready transition. `test/unit/swapi.test.js` feeds a fake `fetch` so the live host is not required. The catalog fixture is `test/fixtures/catalog.json`, resolved from `swapi.info` on 2026-12-12.

CI (`.github/workflows/ci.yml`) runs `npm ci`, `npm test`, and `npm run build` on push and pull request. Pages runs the same three commands before it deploys.

## Architecture

The app is a Cycle.js Model-View-Intent loop. No JSX and no React.

```
DOM events  →  intent.js  →  model.js  →  view.js  →  virtual DOM
                 ↑                           |
                 |                      swapi.js
                 +-------- catalog stream (injectable)
```

- `src/intent.js` reads search input, clear, row clicks, retry, and submit. Submit is subscribed so Enter does not reload the page. Filtering happens on `input`, before submit.
- `src/model.js` is a pure reduce over `(catalog, query, selectedName)`. It filters names, picks Luke when nothing is selected, formats quirks, and sorts films by `episode_id`.
- `src/view.js` is `h(...)` hyperscript: state in, vnode out. The stylesheet is `public/styles.css`.
- `src/app.js` wires the three and returns `DOM` and `catalog` sinks.
- `src/index.js` is the only place that calls `https://swapi.info/api/`. Tests never import it. They pass a catalog stream into `app()` instead.
- `src/swapi.js` fetches `people`, `films`, `planets`, `species`, `starships`, and `vehicles` in parallel, rejects non-OK responses, non-JSON bodies (including HTML 404 pages), and non-array payloads, then resolves homeworld, species, film, starship, and vehicle URLs to names. Failures become `{ phase: 'error', reason }` with no response body.

`@cycle/dom` is pinned to 22.8 (snabbdom 0.7, CommonJS) so browserify can bundle it. `@cycle/dom` 23 depends on snabbdom 3, which is ESM-only and does not bundle without another transpile step. xstream 11's CommonJS build exposes the library on `.default`; the app requires that.

### Why this shape, and what we did not pick

| Choice | Why it is here | Alternative |
|---|---|---|
| Cycle.js MVI | State is data. Loading, error, and retry are events on one stream. The view cannot drift from the model. | React or Vue would put the same UI in JSX or templates and need a different test seam. The [exercise](originalExercise.md) bar is hyperscript. |
| `h(...)` hyperscript | The approved Step 3 page becomes functions of state. There is no JSX parser in the build. | A JSX toolchain (Babel, SWC, esbuild) would fight the "no transpile step" constraint. String-built HTML is harder to assert in memory. |
| browserify | One CJS bundle, no dev server required for `dist/`. | Vite or esbuild are faster to rebuild. They are a better later swap once the bundle is a measured problem. The current bundle is about 230 KB. |
| `swapi.info` as the data source | A human-centered fan site with an easy, open API and no keys, so the app runs as a static page with nothing secret to manage. | Other Star Wars APIs or a hand-built dataset would add keys, hosting, or upkeep. |
| Client fetch of `swapi.info` | GitHub Pages is static. There is no PHP process on the host. `swapi.info` sends `Access-Control-Allow-Origin: *`, and `?search=` is ignored, so search has to run in the browser anyway. | `@cycle/http` is a larger dependency for six GETs. A same-origin `api.php` proxy is the right production seam once a PHP host exists: allowlist, cache (`no-store` today), and one error shape. `makeSwapiDriver(fetchImpl)` is that seam. Point it at the proxy later; leave intent, model, and view alone. |
| Virtual-DOM Cucumber | The 24 scenarios run in milliseconds and see the same vnode the DOM driver would patch. | A browser runner (Playwright per scenario) would cover layout, which the unit and ATDD suites do not. Layout is checked separately against the Definition of Done. |

## Assumptions

- The catalog is the 82 people, 6 films, 60 planets, 37 species, 36 starships, and 39 vehicles from `swapi.info` checked on 12 December 2026.
- Luke Skywalker is selected when the catalog arrives and again after a successful retry, until Morgan picks someone else.
- An empty `species` array is the word **Unknown**, marked as an intentional gap. The strings `unknown`, `n/a`, and `none` are shown unchanged and marked as missing data. They are not errors.
- Mass and height are displayed as the payload sent them. Jabba's mass stays `1,358 kg`. Values are not passed through `Number`.
- The film strip is always six films, ordered by `episode_id` (I–VI). URL order is Episodes IV, V, VI, I, II, III. A film in the character's `films` list is active; the rest are dimmed.
- Search matches any part of the name, ignores case, and does not wait for submit. `grogu` is a no-match because Grogu is outside this catalog.
- Starships and vehicles are shown by name. None means an empty list (59 of 82 people, including Yoda).
- Avatars are monograms, not film images.
- The page sends `noindex, nofollow`.

## Risks

- `swapi.info` can be down, slow, or return an HTML 404. The UI shows a retry and does not render that HTML. There is still no server cache, and the responses are `no-store`.
- The host could drop CORS. The driver seam is where a same-origin proxy would absorb that. The static host cannot.
- `test/fixtures/catalog.json` will drift if the upstream catalog changes. ATDD will fail until the fixture is refreshed on purpose. That is preferable to silent drift.
- GitHub Pages can serve a stale file until the new deployment finishes. The preview comment is the URL to recheck.
- The character rows are real buttons, so they are in the tab order. Arrow-key roaming from the prototype is not replicated. Tab, type, and Enter still work.
- A direct third-party call publishes the visitor's IP to `swapi.info`. A proxy would be the place to control that.

## Next steps

1. Human merge of this pull request after checking the live `/pr-<N>/` preview (VSM Step 6).
2. Point `makeSwapiDriver` at a GET-only `api.php` allowlist. Add a response cache and keep the same error shape the view already understands.
3. Record anonymous search and selection counts for VSM Step 7. Do not store account data.
4. Confirm with Drew whether **Unknown** for empty species stays the display rule, or becomes a data-fix overlay behind the proxy.
5. Leave shop links, real images, series-only characters, and accounts deferred, as in [MVP features](docs/mvp-features.md).

## AI usage and the 7-step VSM

| Step | Who held it | What is in the repo |
|---|---|---|
| 1 Clarify | Human | [Viable](docs/clarify/01-viable.md), [Feasible](docs/clarify/02-feasible.md), [Usable](docs/clarify/03-usable.md), [MVP features](docs/mvp-features.md) |
| 2 Plan & rank | Human | Slice order in the prototype notes: profile and search, then films, then craft |
| 3 Prototype | Human sign-off | [docs/prototype/](docs/prototype/index.html) |
| 4 Executable spec | Human, `CODEOWNERS` on `/acceptance/` | [acceptance/](acceptance/README.md). This change does not edit those files |
| 5 Agentic code | Coding agent against the locked specs | Cycle.js app, unit tests, virtual-DOM step definitions. The suite was red (24 failed scenarios) before the model existed, then green |
| 6 Approve & deploy | Human merge. Agent prepares the preview | GitHub Pages workflow, headless Chrome check at 1280×800, 768×1024, and 390×844 |
| 7 Monitor | Not started | Needs the proxy or a later telemetry seam |

The agent validated by running the unit tests and all 24 Gherkin scenarios, building `dist/`, and exercising the built page in headless Chrome (search, selection, film strip, craft, overflow, tap targets, console). It did not treat a green test run as permission to change a scenario. Drew still decides whether the preview matches the prototype.

## Maintainer notes

- Behavior changes start in `acceptance/` and need Drew's review (`.github/CODEOWNERS`). Add or adjust a step definition, watch `npm run test:atdd` fail, then change `src/model.js` or `src/view.js`.
- Keep `src/index.js` as the only live-network entry. Pass another `fetch` into `makeSwapiDriver` for a proxy. Do not call `swapi.info` from the view.
- Do not parse mass or height with `Number`. Add a unit test if a new quirk shows up.
- Film order is `episode_id`, not the URL id.
- Commits name the issue they belong to (`Refs #12` and so on).
- The Definition of Done for layout and accessibility is [docs/definition-of-done.md](docs/definition-of-done.md).

## Discovery record

### Human-AI Value Stream

| Step | Label | What the step covers |
|---|---|---|
| 1 | `vsm:1-clarify` | Clarify the Problem — outcomes, viable/usable/feasible, context |
| 2 | `vsm:2-plan-rank` | Plan & Rank — slices, priorities, experiments |
| 3 | `vsm:3-prototype` | Rapid Prototyping — HTML UX concepts, draft Gherkin |
| 4 | `vsm:4-executable-spec` | Executable Specification — locked human-owned acceptance tests |
| 5 | `vsm:5-agentic-code` | Agentic Tests → Code — governed generation, CI, multi-agent review |
| 6 | `vsm:6-approve-deploy` | Approve & Deploy — human merge approval, rollout, telemetry |
| 7 | `vsm:7-monitor-measure` | Monitor & Measure — outcomes, health, feedback loop |

### Step 1: Clarify the Problem

- [Viable — business value](docs/clarify/01-viable.md) ([Issue #1](https://github.com/drewdeal/starwars-demo/issues/1))
- [Feasible — MVP boundaries and image options](docs/clarify/02-feasible.md) ([Issue #2](https://github.com/drewdeal/starwars-demo/issues/2))
- [Usable — persona and demand](docs/clarify/03-usable.md) ([Issue #3](https://github.com/drewdeal/starwars-demo/issues/3))
- [MVP features for the end user](docs/mvp-features.md)

### Step 3: Prototype

The disposable plain-HTML datapad for At-a-Glance Profile ([Issue #6](https://github.com/drewdeal/starwars-demo/issues/6)) and Instant Search ([Issue #5](https://github.com/drewdeal/starwars-demo/issues/5)) stays in the repo as an archive. The production UI is the Cycle.js app.

- [Open the prototype](docs/prototype/index.html)
- [Step 3 notes](docs/prototype/README.md)

### Step 4: Executable specification

[Acceptance specs](acceptance/README.md) ([Issue #10](https://github.com/drewdeal/starwars-demo/issues/10)). Agentic coding executes them and does not edit them without Drew's approval ([CODEOWNERS](.github/CODEOWNERS)).

### Definition of Done

[docs/definition-of-done.md](docs/definition-of-done.md).
