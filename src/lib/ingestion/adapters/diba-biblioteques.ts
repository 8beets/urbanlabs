import { differenceInCalendarDays, parseISO } from 'date-fns';
import { z } from 'zod';
import { createSnapshotCache } from '../shared-snapshot';
import { createSourceFetcher, type FetchOptions } from '../http';
import { MIRROR_ORIGIN } from './barcelona-agenda';
import { plainText } from '../normalization/html';
import { cleanText } from '../normalization/values';
import { hasCancellationNotice } from '../normalization/cancellation';
import { localDateIn } from '../../time/dates';
import type { CourseRecord, SourceAdapter, SourceConfig } from '../types';

// The Diputació de Barcelona publishes the agenda of the province's municipal library
// network as open data (actesbiblioteques_ca on do.diba.cat, CC BY 4.0), updated
// daily. Its API drops connections from cloud servers for days at a time, so the private
// urban-open-courses-sync repository downloads the events that have not ended yet every
// night from our own runner and commits them to urban-open-courses-data, without
// contact phones or emails. Each event names its library (`rel_punt`) and municipality
// (INE code). The adapter reads that copy once per run, shares it among every library's
// source, and keeps each library's workshops and courses (`tipus` "Taller" or "Curs").

export const DIBA_MIRROR_PATH =
  '/8beets/urban-open-courses-data/main/es/catalunya/diputacio-de-barcelona/actesbiblioteques-vigents.json';
export const COURSE_TYPES = ['Taller', 'Curs'] as const;
// The copy is refreshed every night. A few missed nights are harmless; an older copy
// fails, so the freshness report flags it.
export const MAX_COPY_AGE_DAYS = 7;
// The copy had 989 events in 0.5 MB on 2027-01-01.
const MAX_BYTES = 10_000_000;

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

const copySchema = z.object({
  machinename: z.literal('actesbiblioteques_ca'),
  downloaded_at: z.iso.datetime(),
  elements: z.array(eventSchema).min(1),
});

/** The copy's events; throws when it is not the expected dataset or is too old. */
export function dibaEvents(json: string, now: Date): DibaEvent[] {
  const copy = copySchema.parse(JSON.parse(json));
  const age = differenceInCalendarDays(now, parseISO(copy.downloaded_at));
  if (age > MAX_COPY_AGE_DAYS)
    throw new Error(
      `Library agenda copy is ${age} days old (${copy.downloaded_at}); check the urban-open-courses-sync workflow`,
    );
  return copy.elements;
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

async function readCopy(
  options: FetchOptions,
  now: Date,
): Promise<DibaEvent[]> {
  const site = createSourceFetcher(MIRROR_ORIGIN, {
    maxBytes: MAX_BYTES,
    ...options,
  });
  return dibaEvents((await site(`${MIRROR_ORIGIN}${DIBA_MIRROR_PATH}`))!, now);
}

// One shared read per process, so every library uses the same download.
const sharedCopy = createSnapshotCache<DibaEvent[]>();

export function createDibaLibrariesAdapter(
  options: FetchOptions = {},
  now: () => Date = () => new Date(),
): SourceAdapter {
  return {
    async fetchRecords(source: SourceConfig) {
      const today = localDateIn(source.institution.timezone, now());
      const records = libraryRecords(
        await sharedCopy(options, () => readCopy(options, now())),
        source,
        today,
      );
      if (!records.length && !source.mayBeEmpty)
        throw new Error('No course records fetched');
      return records;
    },
  };
}
