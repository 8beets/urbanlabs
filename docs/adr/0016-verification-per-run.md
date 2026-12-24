# ADR 0016: Track verification per run, not per record

Status: accepted

## Context

D1 Free allows 100,000 written rows a day for the whole Cloudflare account, which other
projects share. In December 2026 the daily import wrote about 26,000 rows for about
11,500 records, although only a few dozen were new on a typical day. Every upsert was already
guarded (ADR 0005) except the one that advances each record's last-seen and
last-verified times. It cost two written rows per record, because it also set the
indexed `edition_id` to the value it already had.

An import only succeeds when every page of a source was read, so all of a source's
listed records share one verification time: the run's, already in `ingestion_runs`.

## Decision

- Add `source_records.is_listed`. While it is 1, the record's verification time is the
  finish time of its source's latest successful run, and an unchanged record is not
  written. The snapshot export resolves the time, so pages and the API are unchanged.
- When a record is missing from a successful import, store the previous successful
  run's time on its row and set the flag to 0. Nothing is deleted, as before.
- The column defaults to 0, meaning "the row's own times are exact". That is already
  true of every existing row, so the migration needs no backfill.
- Never update `edition_id`: it is derived from the row's primary key.

## Consequences

- Writes follow what changed. An unchanged import writes only its run history rows.
- The first import after the migration writes every listed record once.
- `last_seen_at` and `last_successfully_verified_at` are not meaningful on their own
  while `is_listed` is 1. Read them through the export.
- Pruning `ingestion_runs` must keep each source's latest successful run.
