# MVP Features for the End User: Star Wars Character Datapad

*VSM Step 1: Clarify the Problem → Usable (Issue #3). Draft for Drew's review.*

## Who it's for

**Morgan, the second-screen fan-collector:** an adult Star Wars fan who looks characters up while watching, usually arriving from search, and sometimes a figure collector who wants to identify a character, era, and vehicle correctly. See the Usable brief on Issue #3 for the supporting data.

**Core need:** *"Help me quickly find a character and see who they are, where they're from, which films they're in, and what they fly, on one page."*

## MVP features (mapped to the wireframe)

| # | Feature | Wireframe area | Persona need | Notes / acceptance hint |
|---|---|---|---|---|
| 1 | **Character list**: scrollable list of all characters by name | Left "CHARACTERS" panel | Browse without knowing names | Loads on first visit; selected row highlighted |
| 2 | **Search characters**: filters the list as the user types | Top-right search box | Quick lookup, often from search/second screen | Case-insensitive partial match; client-side (swapi.info has no server search) |
| 3 | **Character header**: name + avatar placeholder | Detail panel top | Confirm "who is this" | Placeholder icon; real images not required |
| 4 | **Attributes**: birth year, gender, height, mass, eye/hair/skin color | ATTRIBUTES card | Trivia facts at a glance | Show units as in wireframe; display "unknown"/"n/a" values gracefully |
| 5 | **Species**: name, classification, designation, average height/lifespan, language | SPECIES card | Identify aliens/droids | Empty species → show "Unknown" (assumption to confirm) |
| 6 | **Homeworld**: name, population, terrain, climate, surface water, diameter, rotation/orbital period, gravity | HOMEWORLD card | "Where from?" | Handle "unknown" numeric values |
| 7 | **Films strip**: all 6 films in episode order (I–VI), title + episode; films the character does *not* appear in are dimmed | FILMS row | Tie character to era; collector "which film" question | Sort by `episode_id` (SWAPI IDs ≠ episode order) |
| 8 | **Starships**: name, class, crew/passengers, model/manufacturer | STARSHIPS column | "What do they fly?"; vehicle toy attach | Placeholder thumbnails; empty state when none |
| 9 | **Vehicles**: same fields as starships | VEHICLES column | Same as above | Empty state when none (59 of 82 have neither) |
| 10 | **Loading state** | Whole page / panels | Confidence while data loads | Clear indicator, no blank screen |
| 11 | **Empty states**: no search matches; no starships/vehicles | List, STARSHIPS, VEHICLES | Avoid confusion | Friendly message, e.g. "No characters match" / "None" |
| 12 | **Error state**: API/proxy failure | Page or panel | Trust | Clear message + retry; no raw errors |
| 13 | **Responsive layout** | Whole page | Second-screen / mobile use | Desktop wireframe first; stacks on narrow screens if time allows |

## Explicitly deferred (not in MVP)

- Links to separate pages for films, vehicles, or other entities (brief: single-page view only).
- Real character/film/vehicle images or icons (placeholders are fine; avoids copyright issues).
- "Shop this character" links to our fictional eBay store, watchlists, or affiliate links (business next step).
- Favorites, accounts, user persistence, or event storage (deferred per architecture note: read-only API first).
- Characters beyond the films dataset (series-only characters such as Ahsoka are not in SWAPI's 82 people).
- Sorting, filtering by film/species, comparisons between characters, sharing.

## Open questions

- Empty species: display literal "Unknown" or a documented assumption?
- Should the first character be auto-selected on load, or show a prompt to pick one?
- Mobile layout priority within the time box?
