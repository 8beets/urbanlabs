import { load } from 'cheerio';
import { foldText } from '../../catalog/title-match';
import { CARTAGENA_ORIGIN } from '../../centres/schema';
import { localDateIn } from '../../time/dates';
import { createSourceFetcher, type FetchOptions } from '../http';
import { assertRobotsAllowPath } from '../robots';
import { hasCancellationNotice } from '../normalization/cancellation';
import { parseCsv } from '../normalization/csv';
import { plainText } from '../normalization/html';
import { cleanText, dmyDate, euroCents } from '../normalization/values';
import type { CourseRecord, SourceAdapter, SourceConfig } from '../types';

// Cartagena publishes its municipal courses, past and current, as one open CSV
// (CC BY 3.0). Only the Universidad Popular's courses that have not ended are kept.
// The CSV has no venue column: each row links the course's page on up.cartagena.es,
// whose "Lugar" line names it. That page is read only to decide whether the course is
// held at the source's `venue`; every published value comes from the open CSV.
// A course whose page is missing or names no venue is left out, never assumed.

export const CSV_PATH = '/api/cursos_talleres/csv.asp';
export const COURSE_PAGES_ORIGIN = 'https://up.cartagena.es';
const ORGANISER = 'Universidad Popular';
// The file was 2 MB in January 2027.
const MAX_BYTES = 8_000_000;
// Neither server declares a charset; both send Windows-1252.
const ENCODING = 'windows-1252';

const COLUMNS = {
  id: 'dc:identificador',
  title: 'dc:titulo',
  organiser: 'webct:organismo',
  subject: 'webct:materia',
  schedule: 'webct:horario',
  price: 'webct:importe',
  start: 'webct:fecha_desde',
  end: 'webct:fecha_hasta',
  notes: 'webct:observaciones',
} as const;
export type CartagenaRow = Record<keyof typeof COLUMNS, string>;

export function cartagenaRows(csv: string): CartagenaRow[] {
  const [header, ...lines] = parseCsv(csv);
  const columns = Object.entries(COLUMNS).map(([key, name]) => {
    const index = header?.indexOf(name) ?? -1;
    if (index < 0) throw new Error(`Cartagena CSV lacks column ${name}`);
    return [key, index] as const;
  });
  return lines
    .filter((line) => line.some(Boolean))
    .map((line) => {
      if (line.length !== header!.length)
        throw new Error('Cartagena CSV row has the wrong number of fields');
      return Object.fromEntries(
        columns.map(([key, index]) => [key, line[index]!]),
      ) as CartagenaRow;
    });
}

/** The Universidad Popular's rows that end on or after `today` (an ISO date). */
export const currentRows = (rows: CartagenaRow[], today: string) =>
  rows.filter((row) => {
    const end = dmyDate(row.end);
    return row.organiser.trim() === ORGANISER && end !== null && end >= today;
  });

/** The course's page linked from the row's notes, or null when the link is unusable. */
export function coursePage(row: CartagenaRow): string | null {
  const links = load(row.notes)('a[href]')
    .toArray()
    .map((link) => link.attribs.href!)
    .filter((href) =>
      /^https:\/\/up\.cartagena\.es\/[a-z_]+_detalle\.asp\?id=\d+$/u.test(href),
    );
  return links[0] ?? null;
}

/**
 * The venues on a course page: the text after each "Lugar:" label, or the line under a
 * "LUGAR" heading. The footer's contact address is on every page and never counts.
 */
export function courseVenues(html: string): string[] {
  const $ = load(html);
  $('script, style').remove();
  $('br').replaceWith('\n');
  $('p, div, li, h1, h2, h3, h4, h5, h6').append('\n');
  const lines = $('body').text().split('\n').map(cleanText).filter(Boolean);
  return lines.flatMap((line, i) => {
    const match = /^lugar\s*(?::\s*(.*))?$/iu.exec(line);
    const venue = match && (match[1] || lines[i + 1]);
    return venue ? [venue] : [];
  });
}

/** Whether the page names a venue and every one it names is `venue`. */
export function isHeldAt(venues: string[], venue: string): boolean {
  return (
    venues.length > 0 &&
    venues.every((text) => foldText(text).includes(foldText(venue)))
  );
}

/**
 * "Gratuito" or the single full payment ("Pago único sin bonificación 84 €"). An
 * enrolment fee plus a monthly fee has no published total, so it stays unknown.
 */
export function cartagenaPriceCents(value: string): number | null {
  const text = plainText(value);
  if (/^gratuito\.?$/iu.test(text)) return 0;
  const match = /^pago único sin bonificación (\d+(?:,\d{1,2})?) ?€$/iu.exec(
    text,
  );
  return match ? euroCents(match[1]!) : null;
}

export function cartagenaRecord(
  row: CartagenaRow,
  officialUrl: string,
): CourseRecord {
  const title = plainText(row.title);
  const startDate = dmyDate(row.start);
  const endDate = dmyDate(row.end);
  const priceCents = cartagenaPriceCents(row.price);
  return {
    externalId: row.id.trim(),
    title,
    officialUrl,
    category: cleanText(row.subject) || null,
    // A reversed range is not a range; neither end is trusted.
    ...(startDate && endDate && startDate > endDate
      ? { startDate: null, endDate: null }
      : { startDate, endDate }),
    scheduleText: plainText(row.schedule) || null,
    priceCents,
    currency: priceCents === null ? null : 'EUR',
    availability: null,
    isCancelled: hasCancellationNotice(title, []),
    isSoldOut: false,
    courseLanguage: null,
  };
}

export function createCartagenaAdapter(
  options: FetchOptions = {},
  now: () => Date = () => new Date(),
): SourceAdapter {
  return {
    async fetchRecords(source: SourceConfig) {
      if (!source.venue) throw new Error('Cartagena source has no venue');
      const settings = { maxBytes: MAX_BYTES, encoding: ENCODING, ...options };
      const city = createSourceFetcher(CARTAGENA_ORIGIN, settings);
      const pages = createSourceFetcher(COURSE_PAGES_ORIGIN, settings);

      const robots = await city(`${CARTAGENA_ORIGIN}/robots.txt`, true);
      if (robots !== null) assertRobotsAllowPath(robots, CSV_PATH);
      const pageRobots = await pages(`${COURSE_PAGES_ORIGIN}/robots.txt`, true);

      const rows = currentRows(
        cartagenaRows((await city(`${CARTAGENA_ORIGIN}${CSV_PATH}`))!),
        localDateIn(source.institution.timezone, now()),
      );
      const records: CourseRecord[] = [];
      let located = 0;
      for (const row of rows) {
        const url = coursePage(row);
        if (!url) continue;
        if (pageRobots !== null)
          assertRobotsAllowPath(
            pageRobots,
            url.slice(COURSE_PAGES_ORIGIN.length),
          );
        const html = await pages(url, true);
        const venues = html === null ? [] : courseVenues(html);
        if (venues.length) located++;
        if (isHeldAt(venues, source.venue))
          records.push(cartagenaRecord(row, url));
      }
      // An empty summer is valid; courses without a single readable venue are not.
      if (rows.length && !located)
        throw new Error('No Cartagena course page names its venue');
      if (!records.length && !source.mayBeEmpty)
        throw new Error('No course records fetched');
      return records;
    },
  };
}
