# Definition of Done — Responsive Star Wars Datapad

Practical bar for UI on this repo. The reader is **Morgan, the second-screen fan-collector**: a phone or laptop beside the film, usually arriving from search. The data is the six-film SWAPI set, quirks included. A slice is done when every item it touches holds.

## Responsive layout and second-screen usability

- Clean at three widths: mobile ~390px, tablet ~768px, and desktop 1280px and up.
- No horizontal overflow. The page `scrollWidth` stays within `clientWidth` at each of those widths.
- Type is fluid and readable. Body text is at least 16px. Supporting labels are at least 14px.
- Every control someone taps or tabs to has a target of at least 44×44px. Search is one of those controls, and it stays easy to reach on a phone held as a second screen.
- Narrow screens stack. Wide screens use the width. The profile scan reads without sideways scrolling.

## Semantic HTML and accessibility

- Landmarks and headings are real elements: one `h1`, headings in order, and `header`, `nav`, `main`, and `aside` where those regions exist.
- Every control is reachable from the keyboard. Focus is visible: a ring at 3:1 or better against the adjacent color. Focus can move through the controls and leave them.
- Text meets WCAG AA. Body and labels are at least 4.5:1. Large text, and UI boundaries that carry meaning (focus ring, selected edge, film edge), are at least 3:1.
- Form controls have visible labels. Placeholder text is a hint beside that label.
- Dynamic updates use a polite live region: search counts, the no-match message, loading, and errors. The no-match announcement tells Morgan what to try next. The error announcement names the failure and offers a retry.

## Resilient UI and data states

Each of these has its own deliberate treatment:

- **Loading.** A visible indicator while data is in flight through the PHP proxy. The page shows that indicator instead of a blank shell.
- **Empty.** A prompt when no character is selected, and a clear empty treatment when a character has no starships or vehicles.
- **No match.** A search that hits nobody tells Morgan the query matched nothing and names a next step, such as trying a few letters of a name. It uses the datapad's calm panel.
- **Error.** A proxy or network failure shows a clear message and a retry. Raw error HTML stays off the page.

SWAPI quirks render on purpose, as the payload sends them ([Feasible](clarify/02-feasible.md)):

- `species: []` (Luke, and other humans in the sample) displays **Unknown**, as a deliberate state.
- `"unknown"` (Yoda's homeworld, Chewbacca's skin) stays the word unknown, marked as missing data.
- `"n/a"` and `"none"` (C-3PO's hair and gender, Darth Vader's hair) stay as sent, with the same missing-data treatment.
- Comma-formatted numbers stay intact. Jabba's mass displays as `1,358` kg.
- The film strip sorts by `episode_id`, I through VI. SWAPI's film resource ids follow a different order.

## Performance and craft

- First render is fast. The Step 3 prototype is one HTML file: no framework, no CDN, no image requests, system fonts only, so the card does not jump when a font arrives.
- The delivered app keeps the payload small: read-only JSON through `api.php`, with search on the client, because `swapi.info` ignores `?search=`.
- Links resolve. The console stays quiet on the happy path, the no-match path, and the error path.
- A prototype sample is labeled as a sample. The live people list has 82 records.

## VSM and delivery gates

- Commits stay small and name the GitHub issue they belong to.
- High-risk behavior gets automated tests once the slice is in delivery (Step 4 executable specs and Step 5 code): live filtering, the no-match message, empty `species`, comma mass, `episode_id` order, and the error retry. The Step 3 HTML is a human check in the browser. Automated coverage starts when that behavior is locked into the app.
- Merging to `main` waits for an explicit human check. For the current slice, Drew signs the [Step 3 prototype](prototype/README.md) before the layout becomes Cycle.js `h(...)` views and before Step 4 Gherkin is written.
- This document is the checklist for that sign-off and for later UI slices.

Related: [MVP features](mvp-features.md), [Usable](clarify/03-usable.md), [prototype](prototype/index.html).
