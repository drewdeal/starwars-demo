# Original Exercise: Star Wars Character Datapad

This project was created to explore putting [this VSM model](README.md#human-ai-value-stream) into an exercise as a test, knowing that, "all models are wrong, but some are useful"

## The Exercise

Build a small app for exploring characters from the Star Wars API at <https://swapi.info/>. swapi.info was picked, not assigned, because it is a human-centered fan site with an easy, open API that needs no keys. The exercise is a practice run of the ATDD and Human-AI Value Stream workflow: acceptance tests first, a human owning the acceptance oracle, and AI agents doing the implementation through pull requests that carry previews.

The app lets a person:

- view a list of characters
- search for a character
- select a character and view details, including attributes, species, and homeworld
- view related information, such as the films the character appears in and the starships or vehicles they pilot
- clearly communicate loading, empty, and error states

The wireframe is a starting point. It guides the information and the layout. Pixel-perfect fidelity is outside the exercise.

Scope is the single page. Film, starship, and vehicle details appear on that page. Links to separate film pages or separate vehicle pages are outside the exercise.

Actual images or icons of entities are not required. Feel free to use image placeholders where appropriate.

The workflow the exercise walks:

1. **Clarify, plan, and prototype.** A human states the problem, ranks the slices, and signs off a prototype before behavior is locked.
2. **Acceptance tests first.** The human writes the acceptance tests and owns that oracle. An agent executes the tests and does not edit them to make a failing suite pass.
3. **Agentic implementation.** AI agents implement against the locked tests, open pull requests, and attach a preview a human can open.
4. **Human approval.** The human checks the preview and the tests, and decides what merges.
5. **Record the trail.** Issues, commits, and docs show how the work moved, including what was left for later.

## What This Explores

How the ATDD and Human-AI Value Stream workflow handles a small, practical problem end to end.

The goals of working this way:

- The app works and meets the core requirements in [The Exercise](#the-exercise).
- The structure is readable and stays maintainable.
- Boundaries and responsibilities are clear: the human owns the acceptance oracle, the agent implements through pull requests, and the preview is what a human checks before merge.
- Automated tests give confidence to change. Acceptance tests come first. Unit tests follow for the risky behavior those scenarios do not already pin down.
- API communication, missing data, failures, and edge cases are handled on purpose.
- Architectural decisions and tradeoffs are recorded.
- The design is sized to the problem, without needless complexity.
- The Git history, the issues, and the docs show how the work flowed.
- Decisions, alternatives, risks, and next steps are explicit, so a team can maintain the app and extend it.
