import { z } from 'zod';
import { GIJON_ORIGIN } from '../../centres/schema';
import { createSnapshotCache } from '../shared-snapshot';
import { createSourceFetcher, type FetchOptions } from '../http';
import { assertRobotsAllowPath } from '../robots';
import { hasCancellationNotice } from '../normalization/cancellation';
import { plainText } from '../normalization/html';
import { isIsoDate } from '../../time/dates';
import type { CourseRecord, SourceAdapter, SourceConfig } from '../types';

// Gijón publishes its municipal agenda as one open JSON file (CC BY 4.0), updated
// hourly, with the events that have not ended. It is read once per process and shared
// by the venues' sources, each keeping the events whose directory page is its `venue`.
// The type "Formación" also covers children's theatre and is missing on some workshops,
// so a course is an event whose title starts with "Taller" or "Curso".
// The file has no prices. An event with several sessions has one row for each.

export const EVENTS_PATH = '/descargar.php?id=728&tipo=JSON';
export const EVENT_PAGES = 'https://www.gijon.es/';

const eventSchema = z.object({
  id: z.string().regex(/^\d{1,10}$/u),
  titulo: z.string(),
  alias: z.string(),
  alias_directorio: z.string(),
  fechas: z.string(),
  hora_inicio: z.string(),
  hora_fin: z.string(),
});
export type GijonEvent = z.infer<typeof eventSchema>;

export function gijonEvents(json: string): GijonEvent[] {
  return z.array(eventSchema).min(1).parse(JSON.parse(json));
}

export const isCourse = (event: GijonEvent) =>
  /^(?:talleres|taller|cursos?)\b/iu.test(plainText(event.titulo));

/** "2027-02-15\n | 2027-02-23" or a single "2027-01-11" as [start, end], or nulls. */
export function eventDates(value: string): [string, string] | [null, null] {
  const dates = value.split('|').map((date) => date.trim());
  const [start, end = start] = dates;
  return dates.length <= 2 &&
    start &&
    end &&
    isIsoDate(start) &&
    isIsoDate(end) &&
    start <= end
    ? [start, end]
    : [null, null];
}

/** "12:00–14:00" or "16:00"; midnight stands for an unknown hour in the file. */
export function eventTime(event: GijonEvent): string | null {
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/u;
  const { hora_inicio: start, hora_fin: end } = event;
  if (!time.test(start) || start === '00:00') return null;
  return time.test(end) && end > start && end !== '23:59'
    ? `${start}–${end}`
    : start;
}

/** One record for an event's rows: first to last session, and the time they share. */
export function gijonRecord(rows: GijonEvent[]): CourseRecord {
  const [event] = rows as [GijonEvent, ...GijonEvent[]];
  const title = plainText(event.titulo);
  const dates = rows.map((row) => eventDates(row.fechas));
  const known = dates.every(([start]) => start !== null);
  const times = new Set(rows.map(eventTime));
  return {
    externalId: event.id,
    title,
    officialUrl: event.alias,
    category: null,
    startDate: known ? dates.map(([start]) => start!).sort()[0]! : null,
    endDate: known
      ? dates
          .map(([, end]) => end!)
          .sort()
          .at(-1)!
      : null,
    scheduleText: times.size === 1 ? [...times][0]! : null,
    priceCents: null,
    currency: null,
    availability: null,
    isCancelled: hasCancellationNotice(title, []),
    isSoldOut: false,
    courseLanguage: null,
  };
}

/** The course records of one venue, by the path of its directory page. */
export function venueRecords(
  events: GijonEvent[],
  venue: string,
): CourseRecord[] {
  const courses = events.filter(
    (event) =>
      event.alias_directorio === venue &&
      isCourse(event) &&
      event.alias.startsWith(EVENT_PAGES),
  );
  return [...Map.groupBy(courses, (event) => event.id).values()].map(
    gijonRecord,
  );
}

async function readEvents(options: FetchOptions): Promise<GijonEvent[]> {
  const site = createSourceFetcher(GIJON_ORIGIN, options);
  const robots = await site(`${GIJON_ORIGIN}/robots.txt`, true);
  if (robots !== null) assertRobotsAllowPath(robots, EVENTS_PATH);
  return gijonEvents((await site(`${GIJON_ORIGIN}${EVENTS_PATH}`))!);
}

const sharedEvents = createSnapshotCache<GijonEvent[]>();

export function createGijonAdapter(options: FetchOptions = {}): SourceAdapter {
  return {
    async fetchRecords(source: SourceConfig) {
      if (!source.venue) throw new Error('Gijón source has no venue');
      const events = await sharedEvents(options, () => readEvents(options));
      const records = venueRecords(events, source.venue);
      if (!records.length && !source.mayBeEmpty)
        throw new Error('No course records fetched');
      return records;
    },
  };
}
