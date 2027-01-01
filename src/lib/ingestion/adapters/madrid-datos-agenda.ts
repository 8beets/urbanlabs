import { differenceInCalendarDays, getISODay, parseISO } from 'date-fns';
import { z } from 'zod';
import { createSnapshotCache } from '../shared-snapshot';
import { createSourceFetcher, type FetchOptions } from '../http';
import { plainText } from '../normalization/html';
import { cleanText, dmyDate, euroCents } from '../normalization/values';
import { hasCancellationNotice } from '../normalization/cancellation';
import { MIRROR_ORIGIN } from './barcelona-agenda';
import { isIsoDate, weekdayNames } from '../../time/dates';
import type { CourseRecord, SourceAdapter, SourceConfig } from '../types';

// Madrid publishes its municipal agenda for the next 100 days as one open dataset
// (CC BY 4.0) on datos.madrid.es, updated daily: one JSON object per event. The private
// urban-open-courses-sync repository downloads it every night from our own runner and
// commits its "CursosTalleres" events, without descriptions, to urban-open-courses-data
// (why, and the portal's authorisation: see madrid-datos-cursos.ts). The copy is read
// once per process and shared by the sources of the libraries, museums and other venues,
// each keeping the events whose facility number is its `centreCode`. The district
// cultural centres' one-off workshops come from here too, through madrid-datos-cursos.

export const MADRID_AGENDA_MIRROR_PATH =
  '/8beets/urban-open-courses-data/main/es/comunidad-de-madrid/madrid/agenda-cursos-talleres.json';
// The portal publishes both Madrid files every day and the copies are refreshed every
// night. A few missed nights are harmless; older data fails, so the freshness report
// flags it.
export const MAX_SNAPSHOT_AGE_DAYS = 7;
const COURSE_TYPE = /\/actividades\/CursosTalleres(?:\/|$)/u;

const DAY_CODES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const;
const DAY_NAMES = weekdayNames('es');
const dayList = new Intl.ListFormat('es', { type: 'conjunction' });

const eventSchema = z.object({
  '@type': z.string().optional(),
  id: z.string().regex(/^\d{1,15}$/u),
  title: z.string(),
  free: z.union([z.literal(0), z.literal(1)]),
  price: z.string(),
  dtstart: z.string(),
  dtend: z.string(),
  time: z.string(),
  'excluded-days': z.string(),
  recurrence: z
    .object({
      days: z.string(),
      frequency: z.string(),
      interval: z.number(),
    })
    .optional(),
  audience: z.string().optional(),
  link: z.string(),
  relation: z.object({ '@id': z.string() }).optional(),
});
export type MadridEvent = z.infer<typeof eventSchema>;

const copySchema = z.object({
  dataset: z.literal('206974-0-agenda-eventos-culturales-100'),
  // When the portal last changed the file, not when it was copied.
  last_modified: z.string().nullable(),
  '@graph': z.array(eventSchema).min(1),
});

/** The copy's events; throws when it is not the expected dataset or is too old. */
export function madridEvents(json: string, now: Date): MadridEvent[] {
  const copy = copySchema.parse(JSON.parse(json));
  assertRecentAgenda(copy.last_modified, now);
  return copy['@graph'];
}

/** The local date of "2027-01-14 17:30:00.0", or null. */
export function eventDate(value: string): string | null {
  const day = /^(\d{4}-\d{2}-\d{2}) /u.exec(value)?.[1];
  return day && isIsoDate(day) ? day : null;
}

/** The facility number in ".../entidadesyorganismos/5975465-biblioteca-….json". */
export function facilityId(event: MadridEvent): number | null {
  const id = /\/entidadesyorganismos\/(\d+)-/u.exec(
    event.relation?.['@id'] ?? '',
  )?.[1];
  return id ? Number(id) : null;
}

/**
 * "Jueves, 17:30 (excepto 21/1/2027 y 4/2/2027)". The source marks all seven days when
 * nobody chose one ("Lunes de encuentro"), so that is not a schedule, and an exclusion
 * that is not a date leaves the pattern uncertain: only the time is kept in both cases.
 * Some events exclude every day without a session, so only the excluded days that the
 * pattern would otherwise include are listed.
 */
export function madridAgendaSchedule(event: MadridEvent): string | null {
  const time = /^\d{1,2}:\d{2}$/u.test(event.time) ? event.time : null;
  const codes = event.recurrence?.days.split(',') ?? [];
  const excluded = event['excluded-days'].split(';').filter(Boolean);
  const known =
    codes.length > 0 &&
    new Set(codes).size < DAY_CODES.length &&
    codes.every((code) => (DAY_CODES as readonly string[]).includes(code)) &&
    event.recurrence!.frequency === 'WEEKLY' &&
    event.recurrence!.interval === 1 &&
    excluded.every((day) => dmyDate(day));
  if (!known) return time;
  const days = dayList.format(
    DAY_CODES.flatMap((code, i) => (codes.includes(code) ? DAY_NAMES[i]! : [])),
  );
  const start = eventDate(event.dtstart);
  const end = eventDate(event.dtend);
  const skipped = excluded.filter((day) => {
    const date = dmyDate(day)!;
    return (
      codes.includes(DAY_CODES[getISODay(parseISO(date)) - 1]!) &&
      (!start || date >= start) &&
      (!end || date <= end)
    );
  });
  const text = [
    days[0]!.toUpperCase() + days.slice(1),
    ...(time ? [time] : []),
  ].join(', ');
  return skipped.length ? `${text} (excepto ${dayList.format(skipped)})` : text;
}

/** Free only when the source says so; otherwise a single exact amount ("2 euros"). */
export function madridAgendaPriceCents(event: MadridEvent): number | null {
  const price = cleanText(event.price);
  const amount = /^(\d+(?:[.,]\d{1,2})?) euros?$/iu.exec(price)?.[1];
  if (amount) return euroCents(amount);
  return event.free === 1 || /^gratuito$/iu.test(price) ? 0 : null;
}

export function madridAgendaRecord(event: MadridEvent): CourseRecord {
  const title = plainText(event.title);
  const url = new URL(event.link);
  if (url.hostname !== 'www.madrid.es')
    throw new Error(`Madrid event link outside www.madrid.es: ${url.href}`);
  url.protocol = 'https:';
  const startDate = eventDate(event.dtstart);
  const endDate = eventDate(event.dtend);
  const priceCents = madridAgendaPriceCents(event);
  return {
    externalId: event.id,
    title,
    officialUrl: url.href,
    // The audience ("Niños", "Jovenes,Niños"…) works as the category, so the reviewed
    // audience rules apply; titles decide the topic.
    category: event.audience ? cleanText(event.audience) : null,
    // A reversed range is not a range; neither end is trusted.
    ...(startDate && endDate && startDate > endDate
      ? { startDate: null, endDate: null }
      : { startDate, endDate }),
    scheduleText: madridAgendaSchedule(event),
    priceCents,
    currency: priceCents === null ? null : 'EUR',
    availability: null,
    isCancelled: hasCancellationNotice(title, []),
    isSoldOut: false,
    courseLanguage: null,
  };
}

// Open play sessions for children, not workshops ("Ludotecas", and once "Ludeteca").
const PLAY_SESSION = /\blud[oe]tecas?\b/iu;

/** The workshops and courses of one venue, by its facility number. */
export function madridVenueRecords(
  events: MadridEvent[],
  source: SourceConfig,
): CourseRecord[] {
  if (!source.centreCode)
    throw new Error('Madrid venue has no facility number');
  return events
    .filter(
      (event) =>
        COURSE_TYPE.test(event['@type'] ?? '') &&
        facilityId(event) === source.centreCode &&
        !PLAY_SESSION.test(event.title) &&
        !source.excludedExternalIds?.includes(event.id),
    )
    .map(madridAgendaRecord);
}

/** Throws when the published file is too old (or undated). */
export function assertRecentAgenda(
  lastModified: string | null,
  now: Date,
): void {
  const day = lastModified?.slice(0, 10) ?? '';
  if (!isIsoDate(day)) throw new Error('Madrid agenda has no readable date');
  const age = differenceInCalendarDays(now, parseISO(day));
  if (age > MAX_SNAPSHOT_AGE_DAYS)
    throw new Error(
      `Madrid agenda is ${age} days old (${day}); check the urban-open-courses-sync workflow and the dataset`,
    );
}

async function readAgenda(
  options: FetchOptions,
  now: Date,
): Promise<MadridEvent[]> {
  const site = createSourceFetcher(MIRROR_ORIGIN, options);
  return madridEvents(
    (await site(`${MIRROR_ORIGIN}${MADRID_AGENDA_MIRROR_PATH}`))!,
    now,
  );
}

const sharedAgenda = createSnapshotCache<MadridEvent[]>();

/** The agenda's workshops at one venue; every Madrid source shares the same read. */
export async function readVenueWorkshops(
  source: SourceConfig,
  options: FetchOptions,
  now: () => Date = () => new Date(),
): Promise<CourseRecord[]> {
  const events = await sharedAgenda(options, () => readAgenda(options, now()));
  return madridVenueRecords(events, source);
}

export function createMadridAgendaAdapter(
  options: FetchOptions = {},
  now: () => Date = () => new Date(),
): SourceAdapter {
  return {
    async fetchRecords(source: SourceConfig) {
      const records = await readVenueWorkshops(source, options, now);
      if (!records.length && !source.mayBeEmpty)
        throw new Error('No course records fetched');
      return records;
    },
  };
}
