import { describe, expect, it } from 'vitest';
import { centres } from '../../src/lib/centres/registry';
import { toSourceConfig } from '../../src/lib/centres/schema';
import {
  createGijonAdapter,
  eventDates,
  eventTime,
  gijonEvents,
  gijonRecord,
  isCourse,
  venueRecords,
} from '../../src/lib/ingestion/adapters/gijon-datos-eventos';
import { courseRecordSchema } from '../../src/lib/ingestion/validation/record';
import { geographyCity } from '../../src/lib/locations/registry';
import { sources } from '../../src/lib/sources';
import { fakeSource, readFixture } from '../helpers/source';

const json = readFixture('gijon-eventos.json');
const events = gijonEvents(json);
const event = (id: string) => events.find((e) => e.id === id)!;
const source = (slug: string) =>
  toSourceConfig(centres.find((c) => c.slug === slug)!);
const garden = source('jardin-botanico-atlantico');
const palace = source('el-palacio-residencias-artisticas');

describe('Gijón events dataset', () => {
  it('publishes four venues with the dataset credited', () => {
    expect(
      sources.filter((s) => s.platform === 'gijon-datos-eventos'),
    ).toHaveLength(4);
    expect(geographyCity('gijon')?.dataCredit?.names.es).toBe(
      'Ayuntamiento de Gijón/Xixón (CC BY 4.0)',
    );
  });

  it('keeps workshops and leaves out shows and enrolment notices', () => {
    // The theatre show is typed "Formación"; the ceramics workshop has no type.
    expect([...new Set(events.filter(isCourse).map((e) => e.id))]).toEqual([
      '45021',
      '44922',
      '44190',
      '44774',
      '26125',
    ]);
    expect(
      isCourse({ ...event('44774'), titulo: 'Concurso de talleres' }),
    ).toBe(false);
  });

  it('reads single dates and ranges, and nothing else', () => {
    expect(eventDates('2027-01-11')).toEqual(['2027-01-11', '2027-01-11']);
    expect(eventDates('2027-02-15\n | 2027-02-23')).toEqual([
      '2027-02-15',
      '2027-02-23',
    ]);
    for (const value of ['', '2027-02-23 | 2027-02-15', '2027-02-30', '15/02'])
      expect(eventDates(value)).toEqual([null, null]);
  });

  it('treats midnight as an unknown hour', () => {
    const at = (hora_inicio: string, hora_fin: string) =>
      eventTime({ ...event('44774'), hora_inicio, hora_fin });
    expect(at('12:00', '14:00')).toBe('12:00–14:00');
    expect(at('16:00', '')).toBe('16:00');
    expect(at('12:27', '00:00')).toBe('12:27');
    expect(at('00:00', '23:59')).toBeNull();
  });

  it('joins the sessions of one event into a single course', () => {
    const records = venueRecords(events, palace.venue!);
    expect(records).toEqual([
      {
        externalId: '44190',
        title: 'Taller "Habitar El Palacio"',
        officialUrl: 'https://www.gijon.es/taller-habitar-el-palacio',
        category: null,
        startDate: '2027-01-13',
        endDate: '2027-01-20',
        scheduleText: '17:00–20:00',
        priceCents: null,
        currency: null,
        availability: null,
        isCancelled: false,
        isSoldOut: false,
        courseLanguage: null,
      },
    ]);
    expect(courseRecordSchema.safeParse(records[0]).success).toBe(true);
    const rows = events.filter((e) => e.id === '44190');
    expect(
      gijonRecord([
        rows[0]!,
        { ...rows[1]!, hora_inicio: '18:00', fechas: '' },
      ]),
    ).toMatchObject({ startDate: null, endDate: null, scheduleText: null });
  });

  it('drops a course whose link leaves the city website', () => {
    const moved = { ...event('44774'), alias: 'https://example.org/taller' };
    expect(venueRecords([moved], garden.venue!)).toEqual([]);
  });
});

describe('Gijón adapter', () => {
  const site = (robots: string | null, body = json) =>
    fakeSource((url) => (url.pathname === '/robots.txt' ? robots : body));

  it('reads the file once robots.txt allows it', async () => {
    const { options, requests } = site(null);
    const adapter = createGijonAdapter(options);
    expect(
      (await adapter.fetchRecords(garden)).map((r) => r.externalId),
    ).toEqual(['44774']);
    expect(requests).toEqual([
      'https://opendata.gijon.es/robots.txt',
      'https://opendata.gijon.es/descargar.php?id=728&tipo=JSON',
    ]);
  });

  it('accepts a venue without workshops but not an empty or changed file', async () => {
    const adapter = createGijonAdapter(site(null).options);
    const other = { ...garden, venue: '/otro-centro' };
    expect(await adapter.fetchRecords(other)).toEqual([]);
    await expect(
      adapter.fetchRecords({ ...other, mayBeEmpty: false }),
    ).rejects.toThrow('No course records');
    for (const body of ['[]', '[{"id":"1"}]'])
      await expect(
        createGijonAdapter(site(null, body).options).fetchRecords(garden),
      ).rejects.toThrow();
  });

  it('stops when robots.txt disallows the file', async () => {
    const { options, requests } = site('User-agent: *\nDisallow: /\n');
    await expect(
      createGijonAdapter(options).fetchRecords(garden),
    ).rejects.toThrow('robots.txt');
    expect(requests).toHaveLength(1);
  });
});
