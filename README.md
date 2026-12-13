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
- Open pull requests publish a live preview at `https://drewdeal.github.io/starwars-demo/pr-<N>/prototype/` before merge.
- After merge to `main`: <https://drewdeal.github.io/starwars-demo/prototype/>

GitHub Actions Pages publishes `docs/` from [`.github/workflows/pages.yml`](.github/workflows/pages.yml). An open pull request is deployed at `/pr-<N>/prototype/` so the preview is clickable before merge. A push to `main`, a manual run, or a closed pull request republishes `main`. In **Repo Settings → Pages**, set the source to **GitHub Actions** if it is not already, and allow PR branches on the `github-pages` environment.

## Executable specification — Step 4

Step 4 (`vsm:4-executable-spec`) locks the human-owned Gherkin acceptance tests for the MVP datapad ([Issue #10](https://github.com/drewdeal/starwars-demo/issues/10)). Agentic coding in Step 5 may execute them and does not edit them without Drew's approval ([CODEOWNERS](.github/CODEOWNERS)).

- [Acceptance specs](acceptance/README.md)

## Definition of Done

Responsive web bar for datapad UI — layout, accessibility, data states, craft, and the human merge gate: [docs/definition-of-done.md](docs/definition-of-done.md).
