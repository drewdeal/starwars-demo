# Viable: What makes the application of value to the business?

**VSM Step 1 — Clarify the Problem.** Documents the acceptance criteria for [Issue #1](https://github.com/drewdeal/starwars-demo/issues/1).

**Goal:** Establish the business case for the Star Wars Character Datapad alongside our fictional eBay Star Wars action figure store before cutting delivery slices.

Figures below are back-of-the-envelope. Where a number is derived, the inputs are shown.

## 1. Rough TAM by continent

**Method:** internet users ([Our World in Data](https://ourworldindata.org/grapher/number-of-internet-users)) × regional Star Wars fan rates ([Quirk's Survey Monitor, March/April 2020](https://www.quirks.com/articles/survey-monitor-march-april-2020), summarizing [GWI](https://www.gwi.com/blog/star-wars-influential-fanbase)). GWI surveyed **145,271** internet users aged **16-64** in **2019**.

Box-office contrast: regional grosses for *Star Wars: The Force Awakens* ([Box Office Mojo, by region](https://www.boxofficemojo.com/title/tt2488496/?sort=region&sortDir=asc)).

| Continent / region | Internet users | Fan rate | Est. self-identified fans | *The Force Awakens* box office |
|---|---:|---:|---:|---:|
| North America | ~361M | 35% | ~126M | 46.0%, $936.7M |
| Europe | ~682M | 22% | ~150M | 28.2%, $573.8M |
| Asia-Pacific | ~3,447M | 22% | ~758M | 19.9%, $406.2M (incl. China $124.2M) |
| Latin America | ~539M | 24% | ~129M | 5.0%, $101.6M |
| Middle East & Africa | ~833M | 25% | ~208M | 1.0%, $19.6M |
| **Total** | **~5.86B** | | **~1.37B** | Spending concentrates **~74%** in North America and Europe |

**Takeaway:** About **1.37 billion** people self-identify as Star Wars fans. Spending is concentrated: North America and Europe together account for about **74%** of *The Force Awakens* box office in this regional cut. For a trivia site feeding a fictional eBay action-figure store, that is the highest-value spending slice. Asia-Pacific is the largest fan pool (~758M) at a lower share of that box office (19.9%).

### Caveats

- Fan rates are from a **2019** survey of internet users aged **16-64** (145,271 respondents), applied here to **all-age** internet-user counts. Treat the products as order-of-magnitude.
- **Self-identified fans are not buyers.** A fan rate is not a purchase rate, and box-office share is not merchandise share.
- Region labels follow the groupings used for this estimate (Asia-Pacific box office includes China at $124.2M inside the $406.2M regional gross).

## 2. Star Wars fan economy

Lifetime franchise revenue is about **$46.7B**, with merchandise the largest line. Sources: [Wikipedia, list of highest-grossing media franchises](https://en.wikipedia.org/wiki/List_of_highest-grossing_media_franchises) and [License Global](https://www.licenseglobal.com/retail-news-trends/-star-wars-the-brand-saga-continues).

| Line | Revenue |
|---|---:|
| Merchandise | $29.057B (~62%) |
| Box office | $10.343B |
| Video games | $4.01B |
| Books | $1.82B |
| Home video | $1.275B |
| TV | $280M |

**Toys and licensing**

- Toy licensing alone is about **$12B since 1977**, against about **$4B** in box office for the first seven films ([CNBC, 2015](https://www.cnbc.com/2015/05/04/guess-where-star-wars-makes-real-money-not-in-the-theaters.html)).
- Hasbro Star Wars revenue was about **$494M in 2015** ([Business Insider](https://www.businessinsider.com/hasbro-star-wars-revenue-2016-2)).

**Secondary market**

- hobbyDB (October 2023) estimated about **$165M/year** in Star Wars merchandise sold on eBay alone, and about **$3.3B worldwide** if eBay is roughly **5%** of the secondary market ([hobbyDB](https://blog.hobbydb.com/2023/10/29/the-size-of-the-secondary-market-for-star-wars-merch/)).
- eBay's 10-year cut for North America and Canada, **2010-2020**: **9 million** Star Wars items sold, led by **action figures and trading cards**. *A New Hope* outsold *The Empire Strikes Back* by **20%** and *Return of the Jedi* by **36%**. Darth Vader was **more than 70%** more popular than Luke, and Boba Fett was **nearly 13%** more popular than Luke ([Action Figure Insider](https://www.actionfigureinsider.com/ebay-releases-new-starwars-data-celebrates-40-years-of-the-empire-strikes-back/)).

**Online buying**

- **81%** of Star Wars fans bought something online in the last month ([GWI Star Wars Fans infographic, Q2 2017](https://insight.gwi.com/hubfs/Star-Wars-Fans-Infographic.pdf)).

## 3. Edge-case benefits alongside the fictional eBay store

The datapad sits next to a fictional eBay Star Wars action figure store. Edge-case benefits of that pairing:

1. **Obscure character lookup.** SWAPI lists **82** characters, including background aliens and droids. A profile is a direct bridge to hard-to-identify vintage and collector listings.
2. **Starship and vehicle cross-linking.** Showing what a character flies or drives supports playset and vehicle attach rates.
3. **"Complete the cast" bundles.** A six-film strip sorted by episode, with films the character does not appear in dimmed, supports cast bundles. *A New Hope* is eBay's top-selling film in the 2010-2020 North America and Canada data above.
4. **Species and homeworld trivia.** Those panels are long-tail search content and a reason to come back.
5. **Fewer "wrong figure or era" returns and disputes.** Film appearances and attributes help a buyer separate variants (for example an *Empire* figure versus a *Jedi* figure) before purchase.
6. **Zero-inventory lead capture and community shareability.** Email or watchlist sign-ups do not require holding stock. GWI reports fans are **35%** more likely to use Reddit or Twitch, which is the share path for a character page.

## Acceptance criteria

- [x] Rough TAM by continent
- [x] Rough estimates of the Star Wars fan economy
- [x] Edge-case benefits of this fan trivia site alongside the fictional eBay Star Wars action figure store
