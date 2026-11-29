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
// adapter reads one municipality's events per run, in pages, shares them among that
// municipality's libraries, and keeps the workshops and courses (`tipus` "Taller" or
// "Curs") that have not ended. robots.txt disallows only /uploads/ and asks for a
// 10-second crawl delay. Contact phones and emails are never read.

export const DATASET_PATH = '/api/dataset/actesbiblioteques_ca/format/json';
export const COURSE_TYPES = ['Taller', 'Curs'] as const;
const PAGE_SIZE = 1000;
// Sitges, the busiest Garraf municipality, had 401 events in November 2026.
const MAX_PAGES = 10;
// A full page of 1,000 events was about 2.7 MB in November 2026.
const MAX_BYTES = 10_000_000;

/** The API path of one page (0-based) of a municipality's events. */
export const municipalityPath = (ine: string, page: number) =>
  `${DATASET_PATH}/camp-rel_municipis/${ine}/pag-ini/${page * PAGE_SIZE + 1}/pag-fi/${(page + 1) * PAGE_SIZE}`;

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

/** The workshops and courses of one library that end on or after `today`. */
export function libraryRecords(
  events: DibaEvent[],
  source: SourceConfig,
  today: string,
): CourseRecord[] {
  if (!source.venue) throw new Error('Library source has no point id');
  return events
    .filter(
      (event) =>
        event.rel_punt === source.venue &&
        isCourse(event) &&
        splitDateTime(event.data_fi).date >= today,
    )
    .map(dibaRecord);
}

async function readMunicipality(
  options: FetchOptions,
  ine: string,
): Promise<DibaEvent[]> {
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
      throw new Error(`Library agenda for ${ine} exceeds ${MAX_PAGES} pages`);
    const path = municipalityPath(ine, page);
    if (robots !== null) assertRobotsAllowPath(robots, path);
    const batch = dibaEvents((await site(`${DIBA_ORIGIN}${path}`))!);
    events.push(...batch);
    if (batch.length < PAGE_SIZE) return events;
  }
}

// One shared read per municipality, so its libraries download the agenda once.
const caches = new Map<
  string,
  ReturnType<typeof createSnapshotCache<DibaEvent[]>>
>();
function municipalityEvents(options: FetchOptions, ine: string) {
  let cache = caches.get(ine);
  if (!cache) caches.set(ine, (cache = createSnapshotCache<DibaEvent[]>()));
  return cache(options, () => readMunicipality(options, ine));
}

export function createDibaLibrariesAdapter(
  options: FetchOptions = {},
  now: () => Date = () => new Date(),
): SourceAdapter {
  return {
    async fetchRecords(source: SourceConfig) {
      if (!source.municipalityCode)
        throw new Error('Library source has no municipality code');
      const today = localDateIn(source.institution.timezone, now());
      const records = libraryRecords(
        await municipalityEvents(options, source.municipalityCode),
        source,
        today,
      );
      if (!records.length && !source.mayBeEmpty)
        throw new Error('No course records fetched');
      return records;
    },
  };
}
