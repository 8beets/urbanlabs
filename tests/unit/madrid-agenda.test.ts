import { describe, expect, it } from 'vitest';
import { fakeSource, pathOf, readFixture } from '../helpers/source';
import {
  MADRID_AGENDA_MIRROR_PATH,
  assertRecentAgenda,
  createMadridAgendaAdapter,
  eventDate,
  facilityId,
  madridAgendaPriceCents,
  madridAgendaRecord,
  madridAgendaSchedule,
  madridEvents,
  madridVenueRecords,
} from '../../src/lib/ingestion/adapters/madrid-datos-agenda';
import { courseRecordSchema } from '../../src/lib/ingestion/validation/record';
import { centres } from '../../src/lib/centres/registry';
import { toSourceConfig } from '../../src/lib/centres/schema';
import { sources } from '../../src/lib/sources';

const json = readFixture('madrid-agenda.json');
const DEC_28 = new Date('2026-12-28T10:00:00Z');
const events = madridEvents(json, DEC_28);
const event = (id: string) => events.find((e) => e.id === id)!;
const library = (name: string) =>
  toSourceConfig(centres.find((c) => c.id === `bib-mad-${name}`)!);

describe('Madrid municipal agenda dataset', () => {
  it('publishes 36 libraries and 8 other venues, each facility once', () => {
    const venues = sources.filter((s) => s.platform === 'madrid-datos-agenda');
    expect(venues).toHaveLength(44);
    expect(venues.every((s) => s.mayBeEmpty)).toBe(true);
    // The cultural centres read the agenda too, so no event is imported twice.
    const all = sources.filter((s) => s.platform.startsWith('madrid-datos'));
    expect(all.every((s) => s.centreCode)).toBe(true);
    expect(new Set(all.map((s) => s.centreCode)).size).toBe(all.length);
  });

  it('keeps the workshops of one library', () => {
    const [record, ...rest] = madridVenueRecords(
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
    expect(madridVenueRecords(events, library('miguel-delibes'))).toEqual([]);
  });

  it('leaves out play sessions and excluded events', () => {
    const source = library('gerardo-diego');
    const base = event('50458190');
    const titles = (title: string) =>
      madridVenueRecords([{ ...base, title }], source).map((r) => r.title);
    expect(titles('Ludotecas')).toEqual([]);
    expect(titles('Ludeteca')).toEqual([]);
    expect(titles('Taller de ludotecarios')).toHaveLength(1);
    expect(
      madridVenueRecords([base], { ...source, excludedExternalIds: [base.id] }),
    ).toEqual([]);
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

  it('lists only the excluded days that fall on a session', () => {
    // A Tuesday activity from 2026-10-13 to 2027-06-08: a Wednesday, a Tuesday before
    // it starts and a Tuesday in between.
    expect(
      madridAgendaSchedule({
        ...event('50458190'),
        'excluded-days': '14/10/2026;6/10/2026;20/10/2026',
      }),
    ).toBe('Martes, 18:00 (excepto 20/10/2026)');
    expect(
      madridAgendaSchedule({
        ...event('50458190'),
        'excluded-days': '14/10/2026',
      }),
    ).toBe('Martes, 18:00');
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
      madridAgendaPriceCents({ ...base, free: 0, price: 'Gratuito' }),
    ).toBe(0);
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
    expect(() => assertRecentAgenda(modified, day('2027-01-03'))).not.toThrow();
    expect(() => assertRecentAgenda(modified, day('2027-01-04'))).toThrow(
      '8 days old',
    );
    expect(() => assertRecentAgenda(null, DEC_28)).toThrow('no readable date');
  });

  it('reads only the nightly copy', async () => {
    const { options, requests } = fakeSource((url) =>
      url.origin === 'https://raw.githubusercontent.com' &&
      url.pathname === MADRID_AGENDA_MIRROR_PATH
        ? json
        : null,
    );
    const adapter = createMadridAgendaAdapter(options, () => DEC_28);
    const records = await adapter.fetchRecords(library('san-fermin'));
    expect(records.map((r) => r.externalId)).toEqual(['50467774']);
    expect(requests.map(pathOf)).toEqual([MADRID_AGENDA_MIRROR_PATH]);
    expect(await adapter.fetchRecords(library('portazgo'))).toEqual([]);
    await expect(
      adapter.fetchRecords({ ...library('portazgo'), mayBeEmpty: false }),
    ).rejects.toThrow('No course records');
  });

  it('fails on an old, empty or changed copy', () => {
    const copy = JSON.parse(json);
    const read = (changes: object) =>
      madridEvents(JSON.stringify({ ...copy, ...changes }), DEC_28);
    expect(read({})).toHaveLength(events.length);
    expect(() => read({ last_modified: '2026-12-01T19:42:23' })).toThrow(
      '27 days old',
    );
    expect(() => read({ dataset: 'other' })).toThrow();
    expect(() => read({ '@graph': [] })).toThrow();
    expect(() => read({ '@graph': [{ id: '1' }] })).toThrow();
  });
});
