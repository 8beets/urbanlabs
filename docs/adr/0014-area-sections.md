# ADR 0014: Area sections for small municipalities

Status: accepted

## Context

Every course and centre page belongs to a city section (`/<locale>/<city>/…`, ADR
0010), with its own search files, centre directory and alerts. The Diputació de
Barcelona's library agenda (issue #152) covers many small municipalities: in the Garraf,
seven libraries in four towns publish about 75 workshops a year between them. One
section per town would mean many sections with one to four courses each.

## Decision

- **A section can be an area**: an entry in `data/geography.json` `cities` with
  `"kind": "area"` and the list of its `municipalities` (INE code and name). Areas are
  comarques, e.g. `garraf`. Cities keep the default `"kind": "city"`.
- **URLs, pages, search files and alerts treat an area like a city**: `/es/garraf/cursos`,
  `/es/garraf/centros/<slug>`, `/search/garraf/live.json`, and an alert for "Garraf"
  covers all its towns. No migration: the `cities` table gets a row for the area.
- **Centres in an area** have `cityId` set to the area and `city` set to their own
  municipality, which must be one of the area's (checked when the registry loads). The
  centre's name and address name the municipality too.
- **Cards show the municipality**: at build time, editions of centres in an area carry
  `municipality` (from the registry, never stored); the search files carry it once per
  centre (index version 6). The card's place badge shows it on every listing, linking to
  the area's search.
- **Lists of sections** (menus, city lists, the alert form, the footer credits) label an
  area "Garraf (comarca)" (`sectionLabel`), the same in Spanish and Catalan. Page titles
  use the plain name.
- **A municipality with its own section stays there**: e.g. Sabadell's or El Prat's
  library events belong to those city sections, not to their comarca. Their libraries
  are not added yet (see below).
- **Footer credits are grouped**: sections that share one credit (every comarca fed by
  the Diputació's library agenda) are listed together on one line.

## Province of Barcelona (2026-11-29)

The library agenda now feeds every comarca of the province with a municipal library:
Alt Penedès, Anoia, Bages, Baix Llobregat, Barcelonès, Berguedà, Garraf, Maresme,
Moianès, Osona, Vallès Occidental and Vallès Oriental (`data/centres/es/<comarca>.json`).
The adapter reads the province's events that have not ended once per run (two pages in
November 2026) instead of one municipality at a time.

Barcelona, El Prat de Llobregat and Sabadell have their own sections and are left out
for now. Barcelona's libraries already come from the city agenda (13 centres), so the
Diputació's would duplicate them. El Prat's section already credits its Ajuntament, and a
section has one credit; Sabadell's own sources are paused and would need their credit
when they return. Adding them needs one of: deduplicating against the city agenda, or
several credits per section.

## Consequences

- Adding a comarca is a geography entry plus its centres; no code changes.
- Searching within an area covers all its towns; filtering by town is done through the
  centre filter (library names include the town).
- If areas ever need their own level (a filter by municipality, area pages listing
  towns), `kind: "area"` and `municipalities` are the data to migrate from.
