# REJECTED — Prototype: 6-film strip

REJECTED. The working SPA already shows film appearances on character selection; see [#7](https://github.com/drewdeal/starwars-demo/issues/7).

**VSM Step 3 — Rapid Prototyping (`vsm:3-prototype`).** Disposable plain HTML for [Issue #7](https://github.com/drewdeal/starwars-demo/issues/7). It is not the Cycle.js app, and it does not change the locked Gherkin. Kept for the record.

Open [index.html](index.html). No build and no install. Sample data is inline. Live mode calls `https://swapi.info/api` from the browser. [`.github/workflows/pages.yml`](../../../.github/workflows/pages.yml) already copies `docs/prototype/` into `/pr-<N>/prototype/`, so this folder is published at `/pr-<N>/prototype/film-strip/` without a workflow change.

The profile prototype links here from [../index.html](../index.html).

## Questions

1. Can Morgan tell the era (prequel, original, or both) from one horizontal row of Episodes I–VI, with films the character missed drawn quieter?
2. Do these five shapes stay distinct at a glance: Luke Skywalker (original trilogy plus Episode III), R2-D2 (all six), Yoda (a gap at Episode IV), Boba Fett (both eras, with gaps), Qui-Gon Jinn (Episode I only)?
3. Can non-appearances be dimmed without the Absent label dropping below WCAG AA, or looking like a disabled control?
4. On a phone-width window, does a sideways strip still answer the era question before every title has been scrolled into view?
5. Does the release year earn its place, because episode order puts 1999 at the left and 1977 in the middle?

## What the page shows

Six films, sorted by `episode_id`, not by SWAPI's film URL. Those URLs run Episode IV, V, VI, I, II, III. Each tile has the episode numeral, title, release year, and the words Appears or Absent.

The character control is a radiogroup. Arrow keys, Home, and End move the selection. The data-source control switches Sample, Live swapi.info, and Error sample. Live shows a loading line, then the strip, or a retry if the response is not OK or is not JSON. The response body is not rendered. Error sample shows that panel without a request. Retry then calls the live catalog.

| Character | SWAPI | Appears in |
|---|---|---|
| Luke Skywalker | 1 | III, IV, V, VI |
| R2-D2 | 3 | I–VI |
| Yoda | 20 | I, II, III, V, VI (not IV) |
| Boba Fett | 22 | II, V, VI |
| Qui-Gon Jinn | 32 | I only |

The sample was copied from swapi.info on 13 December 2026.

## Findings

Checked in headless Chrome against the sample, and against live `swapi.info` for Yoda.

- The five patterns are different shapes. Luke lights the right-hand four tiles. R2-D2 lights the whole row. Yoda leaves a quiet tile on Episode IV between lit neighbors. Boba Fett lights one prequel tile and two original-trilogy tiles, with gaps. Qui-Gon Jinn lights only Episode I. The sentence above the strip states the era before a sideways scroll: Qui-Gon reads "Only Episode I, The Phantom Menace. Prequel era." Yoda reads "Prequel trilogy and two original films. Missing Episode IV, A New Hope."
- Live Yoda matched that sample: Episodes I, II, III, and V–VI present, Episode IV absent. The page sorts the live film list by `episode_id` before it paints.
- Dimming is the tile's fill and edge, not faded type. The absent edge (`#5a7088`) is about 3.4:1 against the device background. The present edge (`#f2c56b`) is about 10:1. Appears and Absent stay above 4.5:1. Fading the whole tile with opacity would put Absent under AA, so this page does not do that. The word Absent is what keeps a quiet tile from reading as disabled or still loading.
- The release year is the correction for episode order. Episode I (1999) is the left edge. Episode IV (1977) is the fourth tile. A collector who reads left-to-right as "earlier in real time" would buy the wrong era without that year.
- Keyboard: ArrowLeft, Home, and End move the character radiogroup and update the strip (Qui-Gon to Boba Fett, Home to Luke, End back to Qui-Gon).
- A non-OK live response sets the error state for that character and does not paint the HTML body. Error sample shows the same kind of panel with no request.

Still open for Drew: whether the era sentence above the strip makes the row itself unnecessary on a phone, and whether the quiet edge is quiet enough next to the amber one.
