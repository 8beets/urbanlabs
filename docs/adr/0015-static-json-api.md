# ADR 0015: Publish the catalogue as a static JSON:API

Status: accepted

## Context

A mobile app needs the catalogue in a stable, documented format. The website is a static build from one catalogue snapshot (ADR 0008), served by Workers static assets on the Free plan: 20,000 files and 25 MiB per file per version, and a limited number of Worker requests per day. The search JSON under `/search/` is shaped for the website's script and changes with it (ADR 0013), so it is not a public contract.

## Decision

- Publish a read-only JSON:API 1.1 under `/api/v1/`, prerendered from the same snapshot as the pages (`src/lib/api/jsonapi.ts`): an entry point, the cities, each city's centres and live courses, and each centre with its live courses. Documented in `docs/api.md`.
- No pagination: each collection, including a city's live courses, is one document. Clients filter on the device, so they need the whole collection anyway, and pages would only add requests. Madrid, the largest city, has about 6,300 live courses (an estimated 400–600 KB gzipped); `check:build` fails a deploy if a city's course document exceeds 1 MiB gzipped, the point at which to page that collection.
- No per-course documents: with about 10,000 editions they would use about half the per-version file budget. Courses are read through their city or centre.
- No filtering, sorting or search on request. Clients filter on the device, as the website's search does.
- Errors use Problem Details (RFC 9457, `application/problem+json`) instead of JSON:API error objects, so a client can tell an error from a document by its media type. Requests that match no file reach the Worker, where `src/pages/api/[...path].ts` answers `404` (or `405` for other methods) with a problem document instead of the HTML 404 page.
- URLs have no extension (`/api/v1/cities/barcelona/courses`). The static asset server only drops `.html`, so each document is built as a `.html` file containing JSON (routes named `*.html.ts`); a file without any extension could not sit next to the folder of its sub-documents. The media type then comes only from `public/_headers`, so `check:build` fails if any API file is not `.html` or the `_headers` rule is missing, and the sitemap leaves `/api/` out. The alternative, a Worker adding `.json`, would cost one Worker request per call.
- `public/_headers` serves the documents as `application/vnd.api+json`, with `Access-Control-Allow-Origin: *` and the pages' revalidation policy. `robots.txt` disallows `/api/`.

## Consequences

- The API costs no Worker requests or D1 reads: documents are static files, and only errors run the Worker.
- The API and the pages of a deploy always agree, and the API updates whenever the site is deployed.
- A non-`GET` method on an existing document is answered by the static asset server with an empty `405`, not a problem document; routing every API request through the Worker would fix it but costs a Worker request per call. Documented as a limitation.
- The 533 files of the fixture build count towards the per-version file budget, which `check:build` already enforces.

## Addendum (2026-12-08): the website as an API client

The website reads the API where an API document already holds what it needs, instead of publishing a second website-only file:

- The alert pages take their cities and topics from `/api/v1/cities` (each city now carries its live `topics`), replacing `/alerts/options.json`. The Worker reads it through the `ASSETS` binding, so it still costs no D1 reads or extra Worker requests.
- The browser search keeps its own files under `/search/` (ADR 0013). They are shaped for its size budget: a city's live index must stay under 150 KB gzipped and card details load per page, while the API's city course document carries every attribute of every course (estimated 400–600 KB gzipped for Madrid). Switching the search to the API would multiply the first download of every search.
- Prerendered pages and the API are both built by the same functions in `src/lib/catalog/pages.ts` from one snapshot, so the pages do not fetch the API at build time.
