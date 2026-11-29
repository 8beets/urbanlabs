import { z } from 'zod';
import { createSnapshotCache } from '../shared-snapshot';
import { createSourceFetcher, type FetchOptions } from '../http';
import { assertRobotsAllowPath } from '../robots';
import { plainText } from '../normalization/html';
import { cleanText } from '../normalization/values';
import { hasCancellationNotice } from '../normalization/cancellation';
import { DIBA_ORIGIN } from '../../centres/schema';
import { localDateIn } from '../../time/dates';
import type { CourseRecord, SourceAdapter, SourceConfig } from '../types';

// The Diputació de Barcelona publishes the agenda of the province's municipal library
// network as open data (actesbiblioteques_ca on do.diba.cat, CC BY 4.0), updated
// daily. Each event names its library (`rel_punt`) and municipality (INE code). The
// adapter reads the events that have not ended yet for the whole province once per
// run (`data_fi` >= the API's `datetime:now`, about 1,400 events in two pages in
// November 2026), shares them among every library's source, and keeps each library's
// workshops and courses (`tipus` "Taller" or "Curs"). robots.txt disallows only
// /uploads/ and asks for a 10-second crawl delay. Contact phones and emails are never
// read.

export const DATASET_PATH = '/api/dataset/actesbiblioteques_ca/format/json';
export const COURSE_TYPES = ['Taller', 'Curs'] as const;
const PAGE_SIZE = 1000;
// The province had 1,376 events still to end on 2026-11-29.
const MAX_PAGES = 10;
// A full page of 1,000 events was about 2.7 MB in November 2026.
const MAX_BYTES = 10_000_000;

/** The API path of one page (0-based) of the province's events that have not ended. */
export const upcomingPath = (page: number) =>
  `${DATASET_PATH}/camp-data_fi-greaterequal/datetime:now/pag-ini/${page * PAGE_SIZE + 1}/pag-fi/${(page + 1) * PAGE_SIZE}`;

const localDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/u);
// Only the fields the adapter uses; z.object drops the rest (contacts included).
const eventSchema = z.object({
  acte_id: z.string().regex(/^agendabiblioteques\d{1,15}$/u),
  titol: z.string(),
  data_inici: localDateTime,
  data_fi: localDateTime,
  acte_url: z.string(),
  rel_punt: z.string(),
  // Empty for mobile-library (bibliobús) events, which match no library here.
  rel_municipis: z.object({ ine: z.string().optional() }),
  tipus: z.array(z.string()),
  public: z.array(z.string()),
  preu: z.string(),
  dies: z.string(),
  durada: z.string(),
  observacions: z.string(),
});
export type DibaEvent = z.infer<typeof eventSchema>;

const pageSchema = z.object({
  machinename: z.literal('actesbiblioteques_ca'),
  elements: z.array(eventSchema),
});

/** The events of one API page; throws when the response is not the expected dataset. */
export function dibaEvents(json: string): DibaEvent[] {
  return pageSchema.parse(JSON.parse(json)).elements;
}

/** "2026-12-11 17:30:00" → its date and, unless midnight, its "17:30" time. */
function splitDateTime(value: string): { date: string; time: string | null } {
  const [date, time] = value.split(' ') as [string, string];
  return { date, time: time === '00:00:00' ? null : time.slice(0, 5) };
}

/** Only an explicit "Gratuït" (free) is a price; anything else stays unknown. */
export function dibaPriceCents(value: string): number | null {
  return /^gratu[iï]t(?:a|s|es)?\b/iu.test(cleanText(value)) ? 0 : null;
}

/** "Dimarts 17:30 h (1h)": the weekday, start time and duration the event states. */
export function dibaSchedule(event: DibaEvent): string | null {
  const { time } = splitDateTime(event.data_inici);
  const duration = cleanText(event.durada);
  const text = cleanText(
    [
      cleanText(event.dies),
      time ? `${time} h` : '',
      duration ? `(${duration})` : '',
    ].join(' '),
  );
  return text && text.length <= 1000 ? text : null;
}

export function isCourse(event: DibaEvent): boolean {
  return event.tipus.some((type) =>
    (COURSE_TYPES as readonly string[]).includes(type),
  );
}

export function dibaRecord(event: DibaEvent): CourseRecord {
  const title = plainText(event.titol);
  const url = new URL(event.acte_url);
  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'bibliotecavirtual.diba.cat'
  )
    throw new Error(`Library event link outside the library portal: ${url}`);
  const start = splitDateTime(event.data_inici).date;
  const end = splitDateTime(event.data_fi).date;
  const priceCents = dibaPriceCents(event.preu);
  return {
    externalId: event.acte_id,
    title,
    officialUrl: url.href,
    // A single audience ("Infants", "Familiar", "Adults"…) works as the category, so
    // the reviewed audience rules apply; titles decide the topic.
    category: event.public.length === 1 ? cleanText(event.public[0]!) : null,
    // A reversed range is not a range; neither end is trusted.
    ...(start > end
      ? { startDate: null, endDate: null }
      : { startDate: start, endDate: end }),
    scheduleText: dibaSchedule(event),
    priceCents,
    currency: priceCents === null ? null : 'EUR',
    availability: null,
    isCancelled: hasCancellationNotice(title, [cleanText(event.observacions)]),
    isSoldOut: false,
    courseLanguage: null,
  };
}

/**
 * The workshops and courses of one library that end on or after `today`. The event's
 * municipality must be the library's too, so a reused point id can never move courses.
 */
export function libraryRecords(
  events: DibaEvent[],
  source: SourceConfig,
  today: string,
): CourseRecord[] {
  if (!source.venue) throw new Error('Library source has no point id');
  if (!source.municipalityCode)
    throw new Error('Library source has no municipality code');
  return events
    .filter(
      (event) =>
        event.rel_punt === source.venue &&
        event.rel_municipis.ine === source.municipalityCode &&
        isCourse(event) &&
        splitDateTime(event.data_fi).date >= today,
    )
    .map(dibaRecord);
}

async function readUpcoming(options: FetchOptions): Promise<DibaEvent[]> {
  const site = createSourceFetcher(DIBA_ORIGIN, {
    // robots.txt asks for a 10-second crawl delay.
    intervalMs: 10_000,
    maxBytes: MAX_BYTES,
    ...options,
  });
  const robots = await site(`${DIBA_ORIGIN}/robots.txt`, true);
  const events: DibaEvent[] = [];
  for (let page = 0; ; page++) {
    if (page === MAX_PAGES)
      throw new Error(`Library agenda exceeds ${MAX_PAGES} pages`);
    const path = upcomingPath(page);
    if (robots !== null) assertRobotsAllowPath(robots, path);
    const batch = dibaEvents((await site(`${DIBA_ORIGIN}${path}`))!);
    events.push(...batch);
    if (batch.length < PAGE_SIZE) return events;
  }
}

// One shared read per process, so every library uses the same download.
const sharedUpcoming = createSnapshotCache<DibaEvent[]>();

export function createDibaLibrariesAdapter(
  options: FetchOptions = {},
  now: () => Date = () => new Date(),
): SourceAdapter {
  return {
    async fetchRecords(source: SourceConfig) {
      const today = localDateIn(source.institution.timezone, now());
      const records = libraryRecords(
        await sharedUpcoming(options, () => readUpcoming(options)),
        source,
        today,
      );
      if (!records.length && !source.mayBeEmpty)
        throw new Error('No course records fetched');
      return records;
    },
  };
}
