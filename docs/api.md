# Public API

UrbanLabs publishes its catalogue as a read-only [JSON:API 1.1](https://jsonapi.org/format/1.1/) under `https://urbanlabs.fyi/api/v1/`, for apps such as a mobile client. Every document is a static file generated with the website at each deploy ([ADR 0015](adr/0015-static-json-api.md)), so it shows exactly what the website shows and is refreshed at the same times (after each ingestion run and daily).

Start from the entry point and follow links; do not build URLs by hand beyond it.

## Documents

| Path                               | `data`                                             |
| ---------------------------------- | -------------------------------------------------- |
| `/api/v1/`                         | `null`; `links.cities` points to the city list     |
| `/api/v1/cities`                   | every city or area with its own section (`cities`) |
| `/api/v1/cities/<city>`            | one city                                           |
| `/api/v1/cities/<city>/centres`    | the city's centres (`centres`)                     |
| `/api/v1/cities/<city>/courses`    | every live course in the city (`courses`)          |
| `/api/v1/centres/<centre>`         | one centre                                         |
| `/api/v1/centres/<centre>/courses` | the centre's live courses (`courses`)              |

- **Collections** are not filtered, sorted or searched on request: the files are static, and query parameters are ignored. Filter on the device, as the website's search does.
- **No pagination:** every collection is one document with `meta.total`. Since filtering happens on the device, an app needs the whole collection anyway. If a city grows too large, its collection will get JSON:API pagination links (`links.next`), so treat a missing `next` link as the end.
- **Live courses** are those that have not ended as of the build, in the website's listing order. Cancelled and sold-out courses are included and flagged.
- **`meta.generatedAt`** on every document is when the catalogue was exported from the database.
- **Unknown values are `null`**, never guessed: for example a `null` `priceCents` means the source does not publish a price, not that the course is free.

## Resources

- **`cities`:** `name`, `countryCode`, `region` (`id`, `name`), `liveCourses`, `topics` (the website's topic ids with live courses in the city, in the website's order), `dataCredit` (`name`, `url`: who publishes the city's data and its reuse terms). Relationships `centres` and `courses` (links only).
- **`centres`:** `name`, `slug`, `address`, `officialUrl`, `description`, `descriptionLanguage`, `phone`, `email`, `latitude`, `longitude`, `notice` (`temporary_closure` or `null`). Relationships `city` (with data) and `courses` (link).
- **`courses`:** `title`, `topic` (the website's topic id), `startDate`, `endDate` (ISO dates), `schedule` (text as published by the source), `priceCents`, `currency`, `cancelled`, `soldOut`, `organizer`, `municipality` (only in area sections), `officialUrl` (where to read more and register), `lastVerifiedAt`. Relationships `centre` and `city` (with data). Courses have no document of their own.

## Attribution

The data comes from each city's official sources, under their terms. When you show it, credit the city's `dataCredit` and link each course to its `officialUrl`, as the website does.

## HTTP

- **URLs** have no extension. A trailing slash (except on the entry point `/api/v1/`) or a `.html` suffix answers with a `307` redirect to the plain URL.
- **Media type:** documents are served as `application/vnd.api+json`.
- **CORS:** every response carries `Access-Control-Allow-Origin: *`.
- **Caching:** `Cache-Control: public, max-age=0, must-revalidate` with an ETag, so a conditional request is cheap.
- **Errors** are [Problem Details](https://www.rfc-editor.org/rfc/rfc9457) (`application/problem+json`), not JSON:API error objects:
  - `404` for a path with no document, with `type: "about:blank"`, `title`, `status`, `detail` and `instance` (the requested path);
  - `405` with an `Allow` header for a method other than `GET`, `HEAD` and `OPTIONS` on such a path.
- **Limitation:** a method other than `GET` or `HEAD` on a path that _is_ a document is answered by Cloudflare's static asset server, with an empty `405` instead of a problem document. CORS preflights (`OPTIONS`) on documents get the same response, so browsers should send only simple requests (`GET` with at most an `Accept` header). Native apps are not affected.
- **Versioning:** breaking changes get a new prefix (`/api/v2/`); new attributes and resources may be added to `v1` at any time, so ignore members you do not know.
