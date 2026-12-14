# Original Exercise: Star Wars Character Datapad

This project was created to explore putting [this VSM model](README.md#human-ai-value-stream) into an exercise as a test, knowing that, "all models are wrong, but some are useful"

## The Exercise

Build a small app for exploring characters from the Star Wars API at <https://swapi.info/>. The wireframe at the end of this brief shows the idea. The exercise is a practice run of the ATDD and Human-AI Value Stream workflow: acceptance tests first, a human owning the acceptance oracle, and AI agents doing the implementation through pull requests that carry previews.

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

## Guidelines

- Human attention is time-boxed to a few hours. The result is a working exploration, and it does not have to be production-ready.
- Use a familiar language and familiar tools.
- A web app, a mobile app, or a desktop app is fine.
- AI-assisted tools are expected, and they are the point of the exercise. Record how they were used, and how their output was evaluated, corrected, and validated. The human is responsible for every decision.
- Automated tests cover the riskiest behavior.
- Commit regularly, so the history shows the work as it moved.
- Planned work lives in GitHub issues, and commits link to those issues.
- Each issue has an estimate.
- The README documents assumptions and the alternatives that were considered.

## Deliverables

A GitHub repository. The README is the guide for running, understanding, and extending the app. It covers:

- how to install and run the app
- how to run the tests
- assumptions
- the technical approach and the architecture
- key decisions, tradeoffs, and alternatives
- risks or limitations
- what to prioritize with more time
- how AI tools were used, and how their output was validated
- guidance for another engineer maintaining or extending the app

## Retrospective

When the time box ends, walk through:

- the app, as it runs
- the architecture and the testing strategy
- the key decisions and the alternatives
- what the workflow taught

## Wireframe

One page. The header reads **Star Wars Character Datapad**, with a **Search characters** box at the top right.

**CHARACTERS**, a list on the left. Luke Skywalker is selected.

- Anakin Skywalker
- C-3PO
- Chewbacca
- Darth Vader
- Han Solo
- Leia Organa
- Luke Skywalker (selected)
- Obi-Wan Kenobi
- R2-D2
- Yoda

The detail card shows an avatar placeholder and the name **Luke Skywalker**, then three panels.

**ATTRIBUTES**

| Field | Value |
|---|---|
| Birth year | 19BBY |
| Gender | male |
| Height | 172 cm |
| Mass | 77 kg |
| Eye color | blue |
| Hair color | blonde |
| Skin color | fair |

**SPECIES**

Human: classification mammal, designation sentient, average height 180 cm, average lifespan 120 yr, language Galactic Basic.

**HOMEWORLD**

Tatooine: population 200,000, terrain desert, climate arid, surface water 1%, diameter 10,465 km, rotation period 23 hr, orbital period 304 d, gravity 1 standard.

**FILMS**

A strip of six episodes, I through VI, each with a placeholder image. Episodes the character is not in are greyed out. For Luke, Episodes I and II are greyed out.

**STARSHIPS**

- X-wing: starfighter, crew/passengers 1/0, T-65 X-wing / Incom Corporation
- Imperial shuttle: armed government transport, crew/passengers 6/20, Lambda-class T-4a shuttle / Sienar Fleet Systems

**VEHICLES**

- Snowspeeder: airspeeder, crew/passengers 2/0, T-47 airspeeder / Incom Corporation
- Imperial Speeder Bike: speeder, crew/passengers 1/1, 74-Z speeder bike / Aratech Repulsor Company

```
+------------------------------------------------------------------+
| Star Wars Character Datapad              [ Search characters ]   |
+------------------+-----------------------------------------------+
| CHARACTERS       |  (avatar)  Luke Skywalker                     |
| Anakin Skywalker |                                               |
| C-3PO            |  ATTRIBUTES       SPECIES         HOMEWORLD   |
| Chewbacca        |  birth year 19BBY Human           Tatooine    |
| Darth Vader      |  gender male      mammal          pop 200,000 |
| Han Solo         |  height 172 cm    sentient        desert      |
| Leia Organa      |  mass 77 kg       avg 180 cm      arid        |
| Luke Skywalker * |  eye color blue   lifespan 120 yr water 1%    |
| Obi-Wan Kenobi   |  hair blonde      Galactic Basic  10,465 km   |
| R2-D2            |  skin fair                        23 hr       |
| Yoda             |                                   304 d       |
|                  |                                   1 standard  |
|                  |                                               |
|                  |  FILMS  [ I ] [ II ] [ III ] [ IV ] [ V ] [ VI ]|
|                  |          grey  grey    on     on    on    on  |
|                  |                                               |
|                  |  STARSHIPS                 VEHICLES           |
|                  |  X-wing                    Snowspeeder        |
|                  |  starfighter, 1/0          airspeeder, 2/0    |
|                  |  T-65 X-wing / Incom       T-47 / Incom       |
|                  |  Imperial shuttle          Imperial Speeder   |
|                  |  transport, 6/20           Bike, speeder 1/1  |
|                  |  Lambda T-4a / Sienar      74-Z / Aratech     |
+------------------+-----------------------------------------------+
```
