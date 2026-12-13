# starwars-demo

Star Wars Character Datapad — Cycle.js FRP SPA + PHP API proxy with ATDD and a Human-AI Value Stream workflow.

The datapad is a single-page character lookup for fans and collectors, documented alongside a fictional eBay Star Wars action figure store.

## Human-AI Value Stream

| Step | Label | What the step covers |
|---|---|---|
| 1 | `vsm:1-clarify` | Clarify the Problem — outcomes, viable/usable/feasible, context |
| 2 | `vsm:2-plan-rank` | Plan & Rank — slices, priorities, experiments |
| 3 | `vsm:3-prototype` | Rapid Prototyping — HTML UX concepts, draft Gherkin |
| 4 | `vsm:4-executable-spec` | Executable Specification — locked human-owned acceptance tests |
| 5 | `vsm:5-agentic-code` | Agentic Tests -> Code — governed generation, CI, multi-agent review |
| 6 | `vsm:6-approve-deploy` | Approve & Deploy — human merge approval, rollout, telemetry |
| 7 | `vsm:7-monitor-measure` | Monitor & Measure — outcomes, health, feedback loop |

## Discovery — Step 1: Clarify the Problem

Step 1 (`vsm:1-clarify`) records why the datapad is worth building, what a time-boxed MVP can ship, and what the end user wants.

- [Viable — business value](docs/clarify/01-viable.md) ([Issue #1](https://github.com/drewdeal/starwars-demo/issues/1))
- [Feasible — MVP boundaries and image options](docs/clarify/02-feasible.md) ([Issue #2](https://github.com/drewdeal/starwars-demo/issues/2))
- [Usable — persona and demand](docs/clarify/03-usable.md) ([Issue #3](https://github.com/drewdeal/starwars-demo/issues/3))
- [MVP features for the end user](docs/mvp-features.md)

## Prototype — Step 3: Rapid Prototyping

Step 3 (`vsm:3-prototype`) is a disposable plain-HTML datapad for the first locked slice: At-a-Glance Profile ([Issue #6](https://github.com/drewdeal/starwars-demo/issues/6)) and Instant Search ([Issue #5](https://github.com/drewdeal/starwars-demo/issues/5)).

- [Open the prototype](docs/prototype/index.html)
- [Step 3 notes, feedback questions, and human sign-off](docs/prototype/README.md)
- Live preview, after merge to `main`: <https://drewdeal.github.io/starwars-demo/prototype/>

GitHub Actions Pages is the standard preview for HTML under `docs/`. [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publishes that folder on every push to `main` (and from a manual run). `docs/index.html` redirects to `./prototype/` so the site root resolves. In **Repo Settings → Pages**, set the source to **GitHub Actions** if it is not already.

## Definition of Done

Responsive web bar for datapad UI — layout, accessibility, data states, craft, and the human merge gate: [docs/definition-of-done.md](docs/definition-of-done.md).
