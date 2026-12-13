# Prototype: At-a-Glance Profile and Instant Search

**VSM Step 3 — Rapid Prototyping (`vsm:3-prototype`).** Disposable plain HTML for [Issue #6](https://github.com/drewdeal/starwars-demo/issues/6) and [Issue #5](https://github.com/drewdeal/starwars-demo/issues/5), locked together as the first slice.

Open [index.html](index.html) in a browser. No build, no server, no CDN, no Cycle.js.

## Why this slice

The PO proxy ranked the four Step 2 exploration slices by learning value:

1. **#6 At-a-Glance Profile** — can Morgan read who this is in about three seconds, including SWAPI's empty and odd fields?
2. **#5 Instant Search** — can a few letters narrow the list on a second screen, and does a miss still read as guidance?
3. **#7 6-Film Timeline** — does an episode-ordered strip, with misses quieted, answer the era question?
4. **#8 Craft & Fleet** — do starship and vehicle cards earn their space, including the empty case (59 of 82 people have neither)?

#6 and #5 are one prototype because Morgan's core need is find-then-scan on one page. The profile is where card density and the data quirks show up. Search is how a second-screen lookup starts, including a query that matches nobody. A profile with no search would skip that entry. Search with no profile would skip the scan. This HTML is the smallest throwaway that lets Drew judge both.

#7 sits on the card as a compact strip in episode order (`episode_id`, I through VI), so Drew can react to placement and readability. It is a preview inside this slice. A separate page, [film-strip/index.html](film-strip/index.html) (REJECTED), puts that strip on its own. Notes: [film-strip/README.md](film-strip/README.md) (REJECTED). See [Iteration learnings](#iteration-learnings).

#8 is a one-line deferral on the card. A fleet column would crowd the three-second scan, and the PO proxy ranked it last.

## Iteration learnings

We learned from the first iteration not to use the static prototypes for [#7](https://github.com/drewdeal/starwars-demo/issues/7) and [#8](https://github.com/drewdeal/starwars-demo/issues/8) because the working SPA already covered them, and created a new story, [#21](https://github.com/drewdeal/starwars-demo/issues/21). The [film-strip prototype (REJECTED)](film-strip/index.html) is kept for the record and marked REJECTED.

Working norm: when a feature is an iteration of the current working design, prototype it directly in the working software, previewed on the pull request at `/pr-<N>/`, instead of in static HTML. That path fits when three conditions hold: there is already a working design, the change is a low-risk increment, and a pull request preview is available before merge. Static HTML prototypes stay the tool for new or uncertain designs.

## What Drew is looking at

Persona: **Morgan, the second-screen fan-collector**. See [Usable](../clarify/03-usable.md) and [MVP features](../mvp-features.md). Bounds and quirks: [Feasible](../clarify/02-feasible.md).

The layout is meant for a phone-width second screen (~390px), a tablet (~768px), and a desktop window (1280px and up). Search stays at the top of the character list. Below 768px the profile stacks under the list. From 768px up, the list and the card sit side by side.

Sample data is 12 people copied from `swapi.info`, with the quirks left as the API sends them:

| Person | What to look at |
|---|---|
| Luke Skywalker (selected on load) | `species: []` rendered as **Unknown**. Homeworld Tatooine. Height 172 cm, mass 77 kg, birth year 19BBY. |
| Anakin Skywalker | Second hit for the `sky` filter. |
| Boba Fett | Empty species (Unknown), homeworld Kamino. |
| Darth Vader | Hair `none`, empty species, homeworld Tatooine. |
| Yoda | Height `66`, mass `17`, species `Yoda's species`, homeworld `unknown`. Absent from *A New Hope*. |
| C-3PO | Species `Droid`, hair `n/a`, gender `n/a`. Appears in all six films. |
| Jabba Desilijic Tiure | Mass `1,358` (comma left intact). Species Hutt. |

The top bar is a review control, separate from the datapad: **Full list**, **Filtered (“sky”)**, and **No matches (“grogu”)**. Typing in the search field also filters live, case-insensitive, on the name only. `grogu` is the miss case: Grogu is outside the six-film SWAPI set, so the empty result is a realistic second-screen miss. The message names a next step (`sky`, `fett`) and uses the same calm panel as the rest of the datapad.

Assumptions carried in from the MVP feature draft, rendered here so they can be judged:

- Empty `species` displays the word Unknown, in a dashed badge.
- Luke is selected on first load.
- On a narrow screen the search sits at the top of the character list, and the profile stacks under a short, scrollable list.

Films are sorted by `episode_id`, because SWAPI's film resource ids are the original trilogy first. An amber edge and the word "Appears" mark a film the person is in. A plain edge and the word "Absent" mark a miss. Text stays at full contrast either way; the edge, fill, and label carry the difference.

## Feedback for Drew

1. **Three-second Luke scan.** Can you name his species treatment, homeworld, and the shape of the attributes without hunting?
2. **“Species: Unknown”.** Does that dashed badge look like a deliberate datapad state?
3. **Mobile search.** On a phone-width window (~390px), is the search where your thumb goes while you watch?
4. **No-match clarity.** Does “grogu” read as clear guidance back to a name in the six-film sample?
5. **Film strip.** Is the episode row in the right place, and can you tell who is missing from which film?

## Human sign-off gate

Step 4 waits on Drew: Cycle.js `h(...)` hyperscript views, then Gherkin executable specs. This HTML is disposable until that sign-off.

- [ ] Luke's card is scannable in about three seconds
- [ ] The Unknown species treatment is the one we should keep
- [ ] Search placement works on a second-screen phone width
- [ ] The no-match state for an unknown name is clear
- [ ] The film strip's placement and the quiet tiles are acceptable in this slice, or the strip waits for #7
- [ ] #8 stays deferred
- [ ] This layout is approved to become Cycle.js `h(...)` hyperscript views
- [ ] This layout is approved as the basis for Step 4 Gherkin
- [ ] The slice meets the [Definition of Done](../definition-of-done.md) on the surfaces it touches

## Definition of Done

UI on this slice is held to the datapad [Definition of Done](../definition-of-done.md): layout at about 390, 768, and 1280px, 44px targets, a visible focus ring, AA contrast, and deliberate rendering of the SWAPI quirks. Drew's sign-off above is the human gate in that bar.

## Open it

From the repo root, open `docs/prototype/index.html` in a browser (double-click, or drag the file into a window). Nothing to install. Use the prototype state bar, the search box, and the character rows. Keyboard: Tab through the controls, type in the search box, and press Up or Down inside the character list.

An open pull request publishes this page at `https://drewdeal.github.io/starwars-demo/pr-<N>/prototype/` before merge. After merge to `main`, the same page is at <https://drewdeal.github.io/starwars-demo/prototype/>. [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml) deploys `docs/` for those previews, for pushes to `main`, and when a pull request closes. In **Repo Settings → Pages**, set the source to **GitHub Actions** if it is not already, and allow PR branches on the `github-pages` environment. The prototype sends `noindex, nofollow`.
