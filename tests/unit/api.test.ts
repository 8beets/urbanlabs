import { describe, expect, it } from 'vitest';
import {
  API_BASE,
  buildApi,
  type ApiDocument,
} from '../../src/lib/api/jsonapi';
import { apiProblem, problemResponse } from '../../src/lib/api/problem';
import { alertOptionsFrom } from '../../src/lib/alerts/options';
import type {
  Snapshot,
  SnapshotCentre,
  SnapshotEdition,
} from '../../src/lib/catalog/types';

// Synthetic fixture data for unit tests only; never published.
function edition(overrides: Partial<SnapshotEdition>): SnapshotEdition {
  return {
    id: 'e1',
    title: 'TEST taller',
    title_reviewed: 0,
    category: 'IDIOMES',
    institution: 'TEST centre',
    institution_id: 'cc-test',
    institution_slug: 'test',
    city_id: 'barcelona',
    start_date: '2099-01-01',
    end_date: '2099-02-01',
    schedule_text: 'Dilluns, 18:00',
    price_cents: null,
    currency: null,
    is_cancelled: 0,
    is_sold_out: 0,
    organizer: null,
    official_url: 'https://example.org/course',
    last_successfully_verified_at: '2026-11-10T00:00:00.000Z',
    first_seen_at: '2026-11-10T00:00:00.000Z',
    source_id: 'test-source',
    external_id: overrides.id ?? 'e1',
    ...overrides,
  };
}

const centre: SnapshotCentre = {
  id: 'cc-test',
  slug: 'test',
  name: 'TEST centre',
  address: 'Carrer de Prova 1, Barcelona',
  city: 'Barcelona',
  country: 'ES',
  official_url: 'https://example.org/centre',
  description: null,
  description_language: null,
  phone: null,
  email: null,
  details_source_url: null,
  details_verified_at: null,
  notice: null,
  latitude: 41.4,
  longitude: 2.17,
  coordinates_source_url: null,
  coordinates_verified_at: null,
};

function snapshot(editions: SnapshotEdition[]): Snapshot {
  return {
    version: 1,
    generatedAt: '2026-11-11T12:00:00.000Z',
    timeZones: ['Europe/Madrid'],
    geography: {
      countries: [{ code: 'ES', name: 'España' }],
      regions: [{ id: 'catalunya', country_code: 'ES', name: 'Catalunya' }],
      cities: [
        {
          id: 'barcelona',
          country_code: 'ES',
          region_id: 'catalunya',
          name: 'Barcelona',
        },
      ],
    },
    locations: [
      {
        institution_id: 'cc-test',
        country_code: 'ES',
        city_id: 'barcelona',
        region_id: 'catalunya',
      },
    ],
    centres: [centre],
    map: { mapCentres: [], mapHasMore: false },
    editions,
  };
}

const TODAY = '2026-11-11';
const asArray = (doc: ApiDocument) => doc.data as { id: string }[];

describe('static JSON:API', () => {
  const api = buildApi(
    snapshot([
      edition({ id: 'live' }),
      edition({
        id: 'ended',
        start_date: '2026-10-01',
        end_date: '2026-11-01',
        category: 'CUINA',
      }),
      edition({ id: 'cancelled', is_cancelled: 1 }),
    ]),
    TODAY,
  );

  it('wraps every document in JSON:API 1.1 with a self link and the export time', () => {
    for (const doc of [
      api.entry(),
      api.cities(),
      api.city('barcelona'),
      api.cityCentres('barcelona'),
      api.cityCourses('barcelona'),
      api.centre('cc-test'),
      api.centreCourses('cc-test'),
    ]) {
      expect(doc.jsonapi).toEqual({ version: '1.1' });
      expect(doc.links.self).toMatch(new RegExp(`^${API_BASE}/[a-z0-9/-]*$`));
      expect(doc.meta.generatedAt).toBe('2026-11-11T12:00:00.000Z');
    }
    expect(api.entry().links.self).toBe(`${API_BASE}/`);
    expect(api.entry().links.cities).toBe(`${API_BASE}/cities`);
  });

  it('lists live courses only, cancelled ones flagged, unknown prices null', () => {
    const courses = api.cityCourses('barcelona');
    expect(asArray(courses).map((c) => c.id)).toEqual(['live', 'cancelled']);
    expect(courses.meta).toMatchObject({ total: 2 });
    expect(courses.links).toEqual({
      self: '/api/v1/cities/barcelona/courses',
    });
    const [live, cancelled] = courses.data as {
      attributes: Record<string, unknown>;
      relationships: Record<string, { data: unknown }>;
    }[];
    expect(live!.attributes).toMatchObject({
      title: 'TEST taller',
      schedule: 'Dilluns, 18:00',
      priceCents: null,
      currency: null,
      cancelled: false,
    });
    expect(cancelled!.attributes.cancelled).toBe(true);
    expect(live!.relationships.centre!.data).toEqual({
      type: 'centres',
      id: 'cc-test',
    });
    expect(api.city('barcelona').data).toMatchObject({
      type: 'cities',
      id: 'barcelona',
      attributes: { liveCourses: 2, region: { id: 'catalunya' } },
    });
  });

  it('lists the topics of live courses only on each city', () => {
    expect(api.city('barcelona').data).toMatchObject({
      attributes: { topics: ['idiomes'] },
    });
  });

  it('gives the alert form its cities and topics from the city list', () => {
    expect(alertOptionsFrom(api.cities())).toEqual({
      categories: ['idiomes'],
      cities: [{ id: 'barcelona', name: 'Barcelona', country_code: 'ES' }],
    });
    // Topics of several cities merge in the fixed topic order.
    const city = (id: string, topics: string[]) => ({
      type: 'cities',
      id,
      attributes: { name: id, countryCode: 'ES', topics, futureMember: 1 },
    });
    expect(
      alertOptionsFrom({
        data: [city('a', ['idiomes', 'altres']), city('b', ['musica'])],
      }).categories,
    ).toEqual(['musica', 'idiomes', 'altres']);
    expect(() => alertOptionsFrom({ data: null })).toThrow();
  });

  it('links centres to their city and courses, and every related link is a built document', () => {
    expect(api.centre('cc-test').data).toMatchObject({
      type: 'centres',
      attributes: { name: 'TEST centre', latitude: 41.4 },
      relationships: {
        city: { data: { type: 'cities', id: 'barcelona' } },
        courses: {
          links: { related: `${API_BASE}/centres/cc-test/courses` },
        },
      },
    });
    const built = new Set([
      api.entry().links.self,
      api.cities().links.self,
      ...api
        .cityIds()
        .flatMap((city) => [
          api.city(city).links.self,
          api.cityCentres(city).links.self,
          api.cityCourses(city).links.self,
        ]),
      ...api
        .centreIds()
        .flatMap((id) => [
          api.centre(id).links.self,
          api.centreCourses(id).links.self,
        ]),
    ]);
    const related = JSON.stringify([
      api.cities(),
      api.cityCentres('barcelona'),
      api.cityCourses('barcelona'),
    ]).match(/\/api\/v1\/[^"]*/g)!;
    for (const link of related) expect(built).toContain(link);
  });

  it('gives a city without live courses an empty collection', () => {
    const empty = buildApi(snapshot([]), TODAY);
    expect(empty.cityCourses('barcelona').data).toEqual([]);
    expect(empty.cityCourses('barcelona').meta.total).toBe(0);
  });
});

describe('API problem details', () => {
  it('answers unknown paths with 404 and other methods with 405', async () => {
    expect(apiProblem('GET', '/api/v1/nope')).toEqual({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: expect.stringContaining('Start from /api/v1/.'),
      instance: '/api/v1/nope',
    });
    const response = problemResponse(apiProblem('POST', '/api/v1/cities'));
    expect(response.status).toBe(405);
    expect(response.headers.get('Content-Type')).toBe(
      'application/problem+json',
    );
    expect(response.headers.get('Allow')).toBe('GET, HEAD, OPTIONS');
    expect(await response.json()).toMatchObject({
      title: 'Method Not Allowed',
      status: 405,
    });
    const head = problemResponse(apiProblem('HEAD', '/api/x'), true);
    expect(head.status).toBe(404);
    expect(await head.text()).toBe('');
  });
});
