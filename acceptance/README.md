# Acceptance specs

**VSM Step 4 — Executable Specification (`vsm:4-executable-spec`).** Task 1 of [Issue #10](https://github.com/drewdeal/starwars-demo/issues/10).

These Gherkin files are the human-approved acceptance boundary for the Star Wars Character Datapad MVP. They are written from Morgan's perspective, the second-screen fan-collector in [Usable](../docs/clarify/03-usable.md). Each scenario states what Morgan does and what the datapad shows. They name catalog facts and outcomes. They do not name CSS, DOM selectors, or markup, so Step 5 can bind them to virtual-DOM step functions without rewriting the behavior.

## The lock

Drew owns this directory. [`.github/CODEOWNERS`](../.github/CODEOWNERS) sets `/acceptance/ @drewdeal`.

Step 5 (`vsm:5-agentic-code`, Tasks 4–7 of Issue #10) may execute these scenarios against the virtual DOM. Those runs add step definitions and application code outside `acceptance/`. They do not weaken, rewrite, or delete a scenario. An edit under `acceptance/` needs Drew's review.

Issue #10 stays open through production deploy. This step does not close it.

## What the specs cover

The oracle is the full 82-person `swapi.info` catalog checked for the [Feasible brief](../docs/clarify/02-feasible.md), not the 12-person [Step 3 sample](../docs/prototype/index.html). Shmi Skywalker is a `sky` match in that catalog and is not in the sample.

| File | Behaviors |
|---|---|
| [character-search.feature](character-search.feature) | Open on the full list with Luke Skywalker selected. A partial name (`sky`, any case) narrows immediately to Luke, Anakin, and Shmi. Clearing the search restores all 82. `grogu` is a helpful no-match, not an error. |
| [character-profile.feature](character-profile.feature) | Selecting a character shows the at-a-glance profile. Empty `species` (Luke) is **Unknown**. `unknown`, `n/a`, and `none` stay as sent. Jabba's mass stays `1,358 kg`. |
| [film-appearances.feature](film-appearances.feature) | All six films, Episode I through VI, by `episode_id`. Active films are appearances. Dimmed films are absences. Luke Skywalker and Boba Fett are the examples. |
| [resilience-and-states.feature](resilience-and-states.feature) | A loading state while the catalog is in flight. A plain-language error and a retry when `swapi.info` fails or returns invalid data. Starships and vehicles for a pilot (Luke). **None** when a character has neither (Yoda; 59 of 82). |

## Not in this step

No step definitions, Cycle.js app, or PHP proxy. Those are Tasks 2–7 of Issue #10. The [Definition of Done](../docs/definition-of-done.md) is the UI bar those later tasks still have to meet.
