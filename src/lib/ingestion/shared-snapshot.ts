import type { FetchOptions } from './http';

const ONE_HOUR = 60 * 60 * 1000;
const TEN_MINUTES = 10 * 60 * 1000;

/**
 * A per-process cache for adapters that download one whole dataset and share it among
 * their sources (Madrid's CSV, Málaga's yearly agenda, Sabadell's catalogue): the first
 * source starts the read and the others await the same promise. An entry lasts an hour
 * and is keyed (e.g. Málaga's year), so a new key or an old entry starts a fresh read.
 *
 * A failed read is kept for ten minutes, so the platform's other sources fail at once
 * with the same error. They read the same dataset, and the fetcher has already
 * retried; trying again for each source only repeated the failure against a server
 * that was down (the Diputació de Barcelona's API, December 2026: 16 libraries a
 * batch, each waiting out the crawl delay). A later batch runs in a new process and
 * tries again. Injected fetchers (tests) never use the cache.
 */
export function createSnapshotCache<T>(
  maxAgeMs = ONE_HOUR,
  failureMaxAgeMs = TEN_MINUTES,
) {
  let entry: {
    key: string;
    at: number;
    value: Promise<T>;
    failed: boolean;
  } | null = null;
  return (
    options: FetchOptions,
    read: () => Promise<T>,
    key = '',
    now: () => number = Date.now,
  ): Promise<T> => {
    if (options.fetch) return read();
    const maxAge = entry?.failed ? failureMaxAgeMs : maxAgeMs;
    if (!entry || entry.key !== key || now() - entry.at > maxAge) {
      const value = read();
      const current = { key, at: now(), value, failed: false };
      entry = current;
      value.catch(() => {
        // Counted from the failure, not from the start of the read.
        current.at = now();
        current.failed = true;
      });
    }
    return entry.value;
  };
}
