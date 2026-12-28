import { describe, expect, it } from 'vitest';
import { fakeSource, pathOf, readFixture } from '../helpers/source';
import {
  assertRecentAgenda,
  createMadridAgendaAdapter,
  eventDate,
  facilityId,
  madridAgendaPriceCents,
  madridAgendaRecord,
  madridAgendaSchedule,
  madridEvents,
  madridLibraryRecords,
} from '../../src/lib/ingestion/adapters/madrid-datos-agenda';
import { courseRecordSchema } from '../../src/lib/ingestion/validation/record';
import { centres } from '../../src/lib/centres/registry';
import { toSourceConfig } from '../../src/lib/centres/schema';
import { sources } from '../../src/lib/sources';

const json = readFixture('madrid-agenda.json');
const pkg = readFixture('madrid-agenda-package.json');
const events = madridEvents(json);
const event = (id: string) => events.find((e) => e.id === id)!;
const library = (name: string) =>
  toSourceConfig(centres.find((c) => c.id === `bib-mad-${name}`)!);
const DEC_28 = new Date('2026-12-28T10:00:00Z');
const PACKAGE_PATH =
  '/api/3/action/package_show?id=206974-0-agenda-eventos-culturales-100';
const FILE_PATH =
  '/dataset/206974-0-agenda-eventos-culturales-100/resource/206974-0-agenda-eventos-culturales-100-json/download/206974-0-agenda-eventos-culturales-100.json';

describe('Madrid municipal agenda dataset', () => {
  it('publishes the 36 municipal libraries', () => {
    const libraries = sources.filter(
      (s) => s.platform === 'madrid-datos-agenda',
    );
    expect(libraries).toHaveLength(36);
    expect(new Set(libraries.map((s) => s.centreCode)).size).toBe(36);
    expect(libraries.every((s) => s.mayBeEmpty)).toBe(true);
  });

  it('keeps the workshops of one library', () => {
    const [record, ...rest] = madridLibraryRecords(
      events,
      library('gerardo-diego'),
    );
    expect(rest).toEqual([]);
    expect(courseRecordSchema.parse(record)).toEqual({
      externalId: '50458190',
      title: 'Taller de cómic en la Biblioteca Gerardo Diego',
      officialUrl:
        'https://www.madrid.es/sites/v/index.jsp?vgnextchannel=ca9671ee4a9eb410VgnVCM100000171f5a0aRCRD&vgnextoid=b7272bd123861a10VgnVCM100000891ecb1aRCRD',
      category: 'Jovenes,Niños',
      startDate: '2026-10-13',
      endDate: '2027-06-08',
      scheduleText: 'Martes, 18:00',
      priceCents: 0,
      currency: 'EUR',
      availability: null,
      isCancelled: false,
      isSoldOut: false,
      courseLanguage: null,
    });
    // Its only event in the fixture is a reading club, not a workshop.
    expect(madridLibraryRecords(events, library('miguel-delibes'))).toEqual([]);
  });

  it('leaves out events without a facility', () => {
    expect(facilityId(event('50428923'))).toBeNull();
    expect(facilityId(event('50458190'))).toBe(1748);
  });

  it('does not state a weekday the source does not give', () => {
    // All seven days marked for a Monday-only activity.
    expect(madridAgendaSchedule(event('50483401'))).toBe('19:00');
    // One exclusion is "/6/2027", so the excluded days are not fully known.
    expect(madridAgendaSchedule(event('50517840'))).toBe('17:30');
    // A single session.
    expect(madridAgendaSchedule(event('50467774'))).toBe('12:00');
    const base = event('50458190');
    expect(madridAgendaSchedule({ ...base, time: '' })).toBe('Martes');
    expect(
      madridAgendaSchedule({
        ...base,
        recurrence: { ...base.recurrence!, interval: 2 },
      }),
    ).toBe('18:00');
    expect(
      madridAgendaSchedule({ ...base, time: '', recurrence: undefined }),
    ).toBeNull();
  });

  it('lists the excluded days', () => {
    expect(madridAgendaSchedule(event('50032894'))).toBe(
      'Jueves, 17:00 (excepto 24/12/2026 y 25/3/2027)',
    );
  });

  it('keeps an unknown price unknown', () => {
    const base = event('50458190');
    expect(madridAgendaPriceCents(base)).toBe(0);
    // Marked as not free, without an amount.
    expect(madridAgendaPriceCents(event('50439694'))).toBeNull();
    expect(madridAgendaPriceCents({ ...base, free: 0, price: '2 euros' })).toBe(
      200,
    );
    expect(
      madridAgendaPriceCents({ ...base, free: 0, price: 'Desde 5 euros' }),
    ).toBeNull();
  });

  it('reads local dates and rejects reversed ranges and foreign links', () => {
    expect(eventDate('2027-01-14 17:30:00.0')).toBe('2027-01-14');
    expect(eventDate('2027-02-30 00:00:00.0')).toBeNull();
    expect(eventDate('')).toBeNull();
    const base = event('50458190');
    expect(
      madridAgendaRecord({ ...base, dtend: '2026-01-01 23:59:00.0' }),
    ).toMatchObject({ startDate: null, endDate: null });
    expect(() =>
      madridAgendaRecord({ ...base, link: 'http://example.org/' }),
    ).toThrow('outside www.madrid.es');
  });

  it('rejects an agenda that stopped updating', () => {
    const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
    const modified = '2026-12-27T19:42:23.956887';
    expect(() => assertRecentAgenda(modified, day('2027-01-27'))).not.toThrow();
    expect(() => assertRecentAgenda(modified, day('2027-01-28'))).toThrow(
      '32 days old',
    );
    expect(() => assertRecentAgenda(null, DEC_28)).toThrow('no readable date');
  });

  it('requests the dataset record and its JSON file only', async () => {
    const { options, requests } = fakeSource((url) =>
      pathOf(url.href) === PACKAGE_PATH
        ? pkg
        : url.pathname === FILE_PATH
          ? json
          : null,
    );
    const adapter = createMadridAgendaAdapter(options, () => DEC_28);
    const records = await adapter.fetchRecords(library('san-fermin'));
    expect(records.map((r) => r.externalId)).toEqual(['50467774']);
    expect(requests.map(pathOf)).toEqual([PACKAGE_PATH, FILE_PATH]);
    expect(await adapter.fetchRecords(library('portazgo'))).toEqual([]);
    await expect(
      adapter.fetchRecords({ ...library('portazgo'), mayBeEmpty: false }),
    ).rejects.toThrow('No course records');
  });

  it('fails on an empty or changed file', () => {
    expect(() => madridEvents('{"@graph":[]}')).toThrow();
    expect(() => madridEvents('{"@graph":[{"id":"1"}]}')).toThrow();
  });
});
