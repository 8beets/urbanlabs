import { geographyCity } from '../locations/registry';
import { defaultFilters } from '../catalog/discovery';
import {
  canonicalListing,
  filterCourses,
  listCategories,
} from '../catalog/query';
import { centrePagesFrom, citiesFrom, directoryFrom } from '../catalog/pages';
import type { CourseListing, Snapshot, SnapshotCentre } from '../catalog/types';

// The static JSON:API (https://jsonapi.org/format/1.1/), docs/api.md and
// docs/adr/0015-static-json-api.md. Every document is prerendered from one snapshot, so
// the API agrees with the pages of the same build.
// URLs have no extension: each document is built as a .html file (the routes are
// `*.html.ts`), which the static asset server serves without the extension, and
// public/_headers gives every /api/v1/ response the JSON:API media type. check:build
// fails if a document is built under another name. Errors are not JSON:API documents:
// the Worker answers them with Problem Details (src/lib/api/problem.ts).

export const API_BASE = '/api/v1';
export const MEDIA_TYPE = 'application/vnd.api+json';

type Links = Record<string, string | null>;
interface ResourceObject {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { links?: Links; data?: unknown }>;
  // Courses have no document of their own, so no self link.
  links?: Links;
}
export interface ApiDocument {
  jsonapi: { version: '1.1' };
  data: ResourceObject | ResourceObject[] | null;
  links: Links;
  meta: Record<string, unknown>;
}

const document = (
  snapshot: Snapshot,
  data: ApiDocument['data'],
  self: string,
  extra: { links?: Links; meta?: Record<string, unknown> } = {},
): ApiDocument => ({
  jsonapi: { version: '1.1' },
  data,
  links: { self, ...extra.links },
  // generatedAt is when the catalogue was exported from the database.
  meta: { generatedAt: snapshot.generatedAt, ...extra.meta },
});

const cityPath = (city: string) => `${API_BASE}/cities/${city}`;
const centrePath = (centre: string) => `${API_BASE}/centres/${centre}`;
export const cityCentresPath = (city: string) =>
  `${API_BASE}/cities/${city}/centres`;
export const cityCoursesPath = (city: string) =>
  `${API_BASE}/cities/${city}/courses`;
export const centreCoursesPath = (centre: string) =>
  `${API_BASE}/centres/${centre}/courses`;

function cityResource(
  snapshot: Snapshot,
  city: { id: string; name: string; country_code: string; region_id: string },
  courses: number,
  today: string,
): ResourceObject {
  const region = snapshot.geography.regions.find(
    (r) => r.id === city.region_id,
  );
  const credit = geographyCity(city.id)?.dataCredit;
  return {
    type: 'cities',
    id: city.id,
    attributes: {
      name: city.name,
      countryCode: city.country_code,
      region: region ? { id: region.id, name: region.name } : null,
      liveCourses: courses,
      // Topic ids with live courses in the city, in the website's fixed topic order.
      topics: listCategories(snapshot, today, '', { city: city.id }),
      // Who publishes the city's data and its reuse terms; credit it when showing it.
      dataCredit: credit ? { name: credit.names.es, url: credit.url } : null,
    },
    relationships: {
      centres: { links: { related: cityCentresPath(city.id) } },
      courses: { links: { related: cityCoursesPath(city.id) } },
    },
    links: { self: cityPath(city.id) },
  };
}

function centreResource(centre: SnapshotCentre, city: string): ResourceObject {
  return {
    type: 'centres',
    id: centre.id,
    attributes: {
      name: centre.name,
      slug: centre.slug,
      address: centre.address,
      officialUrl: centre.official_url,
      description: centre.description,
      descriptionLanguage: centre.description_language,
      phone: centre.phone,
      email: centre.email,
      latitude: centre.latitude,
      longitude: centre.longitude,
      // 'temporary_closure' or null.
      notice: centre.notice,
    },
    relationships: {
      city: {
        data: { type: 'cities', id: city },
        links: { related: cityPath(city) },
      },
      courses: { links: { related: centreCoursesPath(centre.id) } },
    },
    links: { self: centrePath(centre.id) },
  };
}

function courseResource(course: CourseListing): ResourceObject {
  return {
    type: 'courses',
    id: course.id,
    attributes: {
      title: course.title,
      // The topic id the website groups courses by.
      topic: course.category,
      startDate: course.start_date,
      endDate: course.end_date,
      schedule: course.schedule_text,
      // Unknown values are null, never guessed: a null price is "not published".
      priceCents: course.price_cents,
      currency: course.currency,
      cancelled: course.is_cancelled === 1,
      soldOut: course.is_sold_out === 1,
      organizer: course.organizer,
      municipality: course.municipality ?? null,
      officialUrl: course.official_url,
      lastVerifiedAt: course.last_successfully_verified_at,
    },
    relationships: {
      centre: {
        data: { type: 'centres', id: course.institution_id },
        links: { related: centrePath(course.institution_id) },
      },
      city: {
        data: { type: 'cities', id: course.city_id },
        links: { related: cityPath(course.city_id) },
      },
    },
  };
}

/** Builds every document of the API from one snapshot as of `today`. */
export function buildApi(snapshot: Snapshot, today: string) {
  const cities = citiesFrom(snapshot, today);
  const centres = centrePagesFrom(snapshot, today);
  const cityCourses = new Map(
    cities.map(({ city }) => [
      city.id,
      filterCourses(snapshot, { ...defaultFilters, city: city.id }, today).map(
        canonicalListing,
      ),
    ]),
  );

  return {
    entry: (): ApiDocument =>
      document(snapshot, null, `${API_BASE}/`, {
        links: { cities: `${API_BASE}/cities` },
        meta: {
          documentation:
            'https://github.com/8beets/urbanlabs/blob/main/docs/api.md',
        },
      }),

    cities: (): ApiDocument =>
      document(
        snapshot,
        cities.map(({ city, courses }) =>
          cityResource(snapshot, city, courses, today),
        ),
        `${API_BASE}/cities`,
      ),

    cityIds: () => cities.map(({ city }) => city.id),

    city: (id: string): ApiDocument => {
      const page = cities.find(({ city }) => city.id === id)!;
      return document(
        snapshot,
        cityResource(snapshot, page.city, page.courses, today),
        cityPath(id),
      );
    },

    cityCentres: (id: string): ApiDocument =>
      document(
        snapshot,
        directoryFrom(snapshot, id).centres.map((centre) =>
          centreResource(centre, id),
        ),
        cityCentresPath(id),
      ),

    // Every live course of the city in one document: the API cannot filter, so a
    // client needs them all anyway (ADR 0015). check:build bounds the file size.
    cityCourses: (id: string): ApiDocument => {
      const courses = cityCourses.get(id) ?? [];
      return document(
        snapshot,
        courses.map(courseResource),
        cityCoursesPath(id),
        { meta: { total: courses.length } },
      );
    },

    centreIds: () => centres.map(({ centre }) => centre.id),

    centre: (id: string): ApiDocument => {
      const page = centres.find(({ centre }) => centre.id === id)!;
      return document(
        snapshot,
        centreResource(page.centre, page.city),
        centrePath(id),
      );
    },

    centreCourses: (id: string): ApiDocument => {
      const page = centres.find(({ centre }) => centre.id === id)!;
      return document(
        snapshot,
        page.courses.map(courseResource),
        centreCoursesPath(id),
        { meta: { total: page.courses.length } },
      );
    },
  };
}
