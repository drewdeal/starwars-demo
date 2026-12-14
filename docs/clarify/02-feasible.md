# Feasible: With limited time for a basic MVP, what can we build and deploy?

**VSM Step 1 — Clarify the Problem.** Documents the acceptance criteria for [Issue #2](https://github.com/drewdeal/starwars-demo/issues/2).

**Goal:** Determine what we can realistically build and deploy in a time-boxed MVP, and leave clean seams for later extensions.

`swapi.info` was checked live on **December 12, 2026**.

## 1. What `swapi.info` gives us

Six flat-array JSON endpoints, no authentication:

| Resource | Records | Notes |
|---|---:|---|
| `people` | 82 | ~45 KB |
| `films` | 6 | |
| `planets` | 60 | |
| `species` | 37 | |
| `starships` | 36 | |
| `vehicles` | 39 | |

Single-record URLs work, for example `/api/people/1`.

**Search and paging.** `?search=` and `?page=` are ignored. Both still return the full array, so search has to run on the client.

**Images, CORS, and cache.** Payloads contain zero image URLs. Responses send `Access-Control-Allow-Origin: *` and `cache-control: ... no-store`. A narrow PHP proxy (`api.php`) is still worth having: a GET-only resource/ID allowlist, error normalization, and future caching.

**Edge cases**

- **32 of 82** people, including Luke, have `species: []`.
- **59 of 82** people have neither starships nor vehicles.
- Film resource IDs are not `episode_id`. IDs **1-3** are Episodes **IV-VI**, and IDs **4-6** are Episodes **I-III**. Sort the film strip by `episode_id`.
- An invalid ID returns a **~57 KB** Next.js HTML 404 page instead of JSON.

This dataset covers every wireframe panel (character list, search, header, attributes, species, homeworld, six-film strip, starships, and vehicles).

## 2. Easiest persistence extensions behind `api.php`

Start **read-only**. The MVP does not need a database. Keep an **ID-keyed seam** behind `api.php` so these can be added later:

1. **Local file or SQLite response cache.**
2. **Data-fix overlay.** Empty `species` handling, and normalizing `"unknown"` / `"n/a"` and comma-formatted numbers such as `"1,358"`.
3. **Character-to-eBay-listing mapping.** Character ID to a fictional store SKU, URL, and photo.
4. **Collector notes and trivia.**
5. **Anonymous search and click telemetry** for VSM Step 7 (`vsm:7-monitor-measure`, Monitor & Measure).

## 3. Copyright-safe image options

The [original exercise brief](../../originalExercise.md) says: "Actual images or icons of entities are not required. Feel free to use image placeholders where appropriate."

**Avoid**

- Film stills and posters (Disney / Lucasfilm).
- Wookieepedia images (US fair use for an encyclopedia, not a commercial or eBay-adjacent site).
- `starwarsgallery.netlify.app` (Lucasfilm-copyrighted scrapes, non-commercial only).
- `starwars-visualguide.com` (expired certificate / dead redirect).

**Clean options**

1. **Original inline SVG placeholders, monograms, and episode-number tiles.** Recommended for the MVP. Episode-number tiles also fit the six-film strip, including dimming films a character does not appear in.
2. **NASA public-domain space imagery** (do not use the NASA logo or imply NASA endorsement), or **verified Wikimedia Commons filming-location photos**. Check the license on each file (for example CC BY-SA).
3. **Seller-taken photos of physical action figures** from the fictional eBay store, shown alongside those listings. Decorative reuse of the same photos on trivia pages remains a gray area.

## Acceptance criteria

- [x] What `swapi.info` can give us
- [x] What we can easily extend in our own persistence
- [x] What images can be used without copyright issues
