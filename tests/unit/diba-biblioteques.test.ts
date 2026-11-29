import { describe, expect, it } from 'vitest';
import { fakeSource, pathOf, readFixture } from '../helpers/source';
import {
  createDibaLibrariesAdapter,
  dibaEvents,
  dibaPriceCents,
  dibaRecord,
  dibaSchedule,
  libraryRecords,
  upcomingPath,
  type DibaEvent,
} from '../../src/lib/ingestion/adapters/diba-biblioteques';
import { courseRecordSchema } from '../../src/lib/ingestion/validation/record';
import { centres, areaMunicipalities } from '../../src/lib/centres/registry';
import { toSourceConfig } from '../../src/lib/centres/schema';
import { sources } from '../../src/lib/sources';
import { geographyCity } from '../../src/lib/locations/registry';
import { sourceCityLabels } from '../../src/i18n/geography';

// The Garraf events of the Diputació library agenda on 2026-11-29 (contacts blanked).
const fixture = readFixture('diba-biblioteques-garraf.json');
const events = dibaEvents(fixture);
const library = (slug: string) =>
  toSourceConfig(centres.find((c) => c.slug === slug)!);
const cubelles = library('biblioteca-mn-joan-avinyo-cubelles');
const cardona = library(
  'biblioteca-armand-cardona-torrandell-vilanova-i-la-geltru',
);
const TODAY = '2026-11-29';

describe('Garraf libraries in an area section', () => {
  it('publishes seven libraries in the Garraf comarca with the dataset credited', () => {
    const garraf = centres.filter((c) => c.cityId === 'garraf');
    expect(garraf).toHaveLength(7);
    expect(garraf.every((c) => c.profile.location)).toBe(true);
    expect(
      sources.filter(
        (s) =>
          s.platform === 'diba-biblioteques' &&
          s.institution.cityId === 'garraf',
      ),
    ).toHaveLength(7);
    const area = geographyCity('garraf')!;
    expect(area.kind).toBe('area');
    expect(area.dataCredit?.url).toBe(
      'https://dadesobertes.diba.cat/datasets/biblioteques-i-bibliobusos-agenda-dactivitats',
    );
    // Each library keeps its own municipality, used for the card badge.
    expect(areaMunicipalities.get('bib-grf-joan-oliva-i-mila')).toBe(
      'Vilanova i la Geltrú',
    );
    expect(areaMunicipalities.has(centres[0]!.id)).toBe(
      centres[0]!.cityId === 'garraf',
    );
    expect(cubelles).toMatchObject({
      venue: 'biblioteca373323967',
      municipalityCode: '08074',
    });
  });

  it('publishes the province’s other libraries in their comarca areas', () => {
    const libraries = centres.filter(
      (c) => c.registration.platform === 'diba-biblioteques',
    );
    expect(libraries).toHaveLength(169);
    const areas = new Set(libraries.map((c) => c.cityId));
    expect([...areas].sort()).toEqual([
      'alt-penedes',
      'anoia',
      'bages',
      'baix-llobregat',
      'barcelones',
      'bergueda',
      'garraf',
      'maresme',
      'moianes',
      'osona',
      'valles-occidental',
      'valles-oriental',
    ]);
    for (const library of libraries) {
      const area = geographyCity(library.cityId)!;
      expect(area.kind).toBe('area');
      expect(area.dataCredit).toEqual(geographyCity('garraf')!.dataCredit);
      expect(library.officialUrl).toMatch(
        /^https:\/\/bibliotecavirtual\.diba\.cat\/ca\/[a-z0-9-]+$/,
      );
      expect(library.name).toContain(`(${library.city})`);
    }
    // Every library has verified coordinates but one the source gives none for.
    expect(
      libraries
        .filter((c) => !c.profile.location)
        .map((c) => 'pointId' in c.registration && c.registration.pointId),
    ).toEqual(['biblioteca448834578']);
    // Towns with their own city section keep their own sources (ADR 0014).
    for (const town of ['Barcelona', 'El Prat de Llobregat', 'Sabadell'])
      expect(libraries.some((c) => c.city === town)).toBe(false);
  });

  it('labels the area as a comarca in city lists', () => {
    const labels = sourceCityLabels('es').map((city) => city.label);
    expect(labels).toContain('Garraf (comarca)');
    expect(labels).toContain('Barcelona');
  });
});

describe('Diputació library agenda', () => {
  it('reads the dataset page and refuses another dataset', () => {
    expect(events.length).toBeGreaterThan(50);
    expect(() =>
      dibaEvents(JSON.stringify({ machinename: 'actesmuseus', elements: [] })),
    ).toThrow();
  });

  it('keeps a library’s workshops and courses that have not ended', () => {
    const records = libraryRecords(events, cubelles, TODAY);
    expect(records.length).toBeGreaterThan(0);
    for (const record of records) {
      expect(courseRecordSchema.safeParse(record).success).toBe(true);
      expect(record.endDate! >= TODAY).toBe(true);
    }
    const ids = new Set(records.map((r) => r.externalId));
    for (const event of events)
      if (ids.has(event.acte_id)) {
        expect(event.rel_punt).toBe('biblioteca373323967');
        expect(event.tipus.some((t) => t === 'Taller' || t === 'Curs')).toBe(
          true,
        );
      }
    // Storytimes, talks and exhibitions are not courses.
    const storytime = events.find((e) => e.tipus.includes('Hora del conte'))!;
    expect(
      libraryRecords(
        [{ ...storytime, rel_punt: 'biblioteca373323967' }],
        cubelles,
        '2000-01-01',
      ),
    ).toEqual([]);
  });

  it('ignores a library’s point id in another municipality', () => {
    const own = libraryRecords(events, cardona, TODAY);
    const moved = events.map((event) =>
      event.rel_punt === 'biblioteca424040'
        ? { ...event, rel_municipis: { ine: '08019' } }
        : event,
    );
    expect(own.length).toBeGreaterThan(0);
    expect(libraryRecords(moved, cardona, TODAY)).toEqual([]);
    // Mobile-library (bibliobús) events have no municipality; they parse and match none.
    const page = JSON.parse(fixture) as {
      elements: { rel_municipis: object }[];
    };
    page.elements[0]!.rel_municipis = {};
    const parsed = dibaEvents(JSON.stringify(page));
    expect(parsed[0]!.rel_municipis.ine).toBeUndefined();
    expect(
      libraryRecords(
        [parsed[0]!],
        { ...cardona, venue: parsed[0]!.rel_punt },
        '2000-01-01',
      ),
    ).toEqual([]);
  });

  it('maps a free children’s workshop without the dataset’s contacts', () => {
    const [record] = libraryRecords(events, cardona, TODAY);
    expect(record).toMatchObject({
      title:
        'TALLER INFANTIL: Petits grans Cardona: serigrafiem cares i pintem personatges amb el seu estil!',
      startDate: '2026-12-11',
      endDate: '2026-12-11',
      scheduleText: '17:30 h (1 h 30 min)',
      priceCents: 0,
      currency: 'EUR',
      category: 'Infants',
    });
    expect(record!.officialUrl).toMatch(
      /^https:\/\/bibliotecavirtual\.diba\.cat\//,
    );
    expect(JSON.stringify(record)).not.toMatch(/@|\d{3} \d{3} \d{3}/);
  });

  it('reads prices, schedules and audiences only as stated', () => {
    expect(dibaPriceCents('Gratuït')).toBe(0);
    expect(dibaPriceCents('Gratuïta amb inscripció')).toBe(0);
    expect(dibaPriceCents('')).toBeNull();
    expect(dibaPriceCents('5 €')).toBeNull();
    const base = events.find((e) => e.rel_punt === 'biblioteca424040')!;
    const event: DibaEvent = {
      ...base,
      dies: 'Dimarts',
      durada: '1h',
      data_inici: '2026-12-01 00:00:00',
      data_fi: '2026-12-15 23:59:59',
      public: ['Infants', 'Familiar'],
    };
    expect(dibaSchedule(event)).toBe('Dimarts (1h)');
    expect(dibaRecord(event)).toMatchObject({
      startDate: '2026-12-01',
      endDate: '2026-12-15',
      category: null,
    });
    expect(() =>
      dibaRecord({ ...event, acte_url: 'https://example.org/x' }),
    ).toThrow('library portal');
  });
});

describe('Diputació library adapter', () => {
  const ROBOTS = 'User-agent: *\nCrawl-delay: 10\nDisallow: /uploads/\n';
  const run = (robots: string | null) => {
    const { options, requests } = fakeSource((url) => {
      const path = pathOf(url.href);
      if (path === '/robots.txt') return robots;
      if (path === upcomingPath(0)) return fixture;
      return null;
    });
    return {
      adapter: createDibaLibrariesAdapter(
        options,
        () => new Date(`${TODAY}T10:00:00Z`),
      ),
      requests,
    };
  };

  it('reads the province’s upcoming events once robots.txt allows it', async () => {
    const { adapter, requests } = run(ROBOTS);
    const records = await adapter.fetchRecords(cubelles);
    expect(records.length).toBeGreaterThan(0);
    expect(requests.map(pathOf)).toEqual([
      '/robots.txt',
      '/api/dataset/actesbiblioteques_ca/format/json/camp-data_fi-greaterequal/datetime:now/pag-ini/1/pag-fi/1000',
    ]);
  });

  it('stops when robots.txt disallows the API', async () => {
    const { adapter, requests } = run('User-agent: *\nDisallow: /api/\n');
    await expect(adapter.fetchRecords(cubelles)).rejects.toThrow('robots.txt');
    expect(requests.map(pathOf)).toEqual(['/robots.txt']);
  });

  it('accepts a library without upcoming workshops only when it may be empty', async () => {
    const { adapter } = run(ROBOTS);
    const quiet = { ...cubelles, venue: 'biblioteca999' };
    expect(await adapter.fetchRecords(quiet)).toEqual([]);
    await expect(
      adapter.fetchRecords({ ...quiet, mayBeEmpty: false }),
    ).rejects.toThrow('No course records');
  });
});
