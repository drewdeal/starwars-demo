# Usable: What do users want when scrolling and pondering Star Wars characters?

**VSM Step 1 — Clarify the Problem.** Documents the acceptance criteria for [Issue #3](https://github.com/drewdeal/starwars-demo/issues/3).

**Goal:** Understand what Star Wars fans and collectors want when browsing characters, so the MVP stays on the highest-value end-user experience.

The feature list, explicit deferrals, and open questions are in [MVP features for the end user](../mvp-features.md).

## 1. Persona

**Morgan, the second-screen fan-collector.**

- Adult Star Wars fan, age **25-44**.
- Roughly **6 in 10** male, and **37%** female.
- Looks up characters on a phone or laptop while watching, or before buying a figure.
- Usually arrives from search.

**Core need** (from the MVP features draft): "Help me quickly find a character and see who they are, where they're from, which films they're in, and what they fly, on one page."

## 2. Verified behavior and demand

Figures below are the verified points supplied for this brief. They span different years and geographies, so they are directional.

### GWI

- **81%** of Star Wars fans shopped online in the last month (**55%** on mobile). The 81% figure is the one the [Viable brief](01-viable.md) cites from the [GWI Star Wars Fans infographic, Q2 2017](https://insight.gwi.com/hubfs/Star-Wars-Fans-Infographic.pdf).
- **43%** more likely than the average internet user to use a second screen while watching TV.
- **37%** female.

### Google second-screen data

- **84%** of US smartphone and tablet owners use a second screen while watching TV.
- **29%** search for show-related information.

### Wookieepedia / Fandom (April 2026)

- **19 million+** monthly pageviews from **2.7 million** unique visitors.
- Top characters are heavily skewed toward villains and the Dark Side: **Anakin, Sidious, Maul, Plagueis, Ahsoka, Dooku**.
- Ahsoka is in that top set and is outside this MVP: the features draft defers series-only characters, and Ahsoka is not in SWAPI's 82 people.

### Similarweb (November 2026)

- About **8.1 million** visits.
- **3.45** pages per visit.
- **74%** organic search.

### eBay State of Collectables 2025 (Australia)

- **61%** buy collectables on online marketplaces.
- eBay is **#1** at **65%**.
- Toys are the **#2** collectable.
- **85%** collect nostalgic items.

### Baird

- Buyers aged **12+** drove **$9B** of toy revenue in **2022**, helped by action figures.

### What this supports

Morgan looks characters up on a second screen (GWI: 43% more likely than the average internet user; Google: 84% of US smartphone and tablet owners use a second screen while watching TV, and 29% search for show-related information), usually from search (Similarweb: 74% organic). A subset is buying: 81% of fans shopped online in the last month (55% on mobile); in the Australia collectables survey, 61% buy on online marketplaces and eBay is first at 65%; toys are the #2 collectable and 85% collect nostalgic items; Baird reports buyers aged 12+ drove $9B of toy revenue in 2022, helped by action figures. The one-page datapad in [the MVP features doc](../mvp-features.md) matches the core need: who they are, where they are from, which films, and what they fly.

## 3. MVP features doc

[docs/mvp-features.md](../mvp-features.md) is the end-user feature draft for Drew's review. It keeps:

- **13** wireframe-mapped features (list, search, header, attributes, species, homeworld, films strip, starships, vehicles, loading, empty states, error state, responsive layout).
- Explicit deferrals (separate entity pages, real images, shop/watchlist links, accounts, series-only characters, sorting and sharing).
- Open questions on empty species, auto-selecting the first character, and mobile priority inside the time box.

## Acceptance criteria

- [x] A quick persona for the ideal target customer (Morgan, the second-screen fan-collector)
- [x] Data on user behavior and demand
- [x] A Markdown doc in the repo on MVP features for the end user ([docs/mvp-features.md](../mvp-features.md))
