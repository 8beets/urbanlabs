import { geographyCity } from '../locations/registry';
import { defaultFilters } from '../catalog/discovery';
import { canonicalListing, filterCourses } from '../catalog/query';
import { centrePagesFrom, citiesFrom, directoryFrom } from '../catalog/pages';
import type { CourseListing, Snapshot, SnapshotCentre } from '../catalog/types';

// The static JSON:API (https://jsonapi.org/format/1.1/), docs/api.md and
// docs/adr/0015-static-json-api.md. Every document is prerendered from one snapshot, so
// the API agrees with the pages of the same build. Errors are not JSON:API documents:
// the Worker answers them with Problem Details (src/lib/api/problem.ts).

export const API_BASE = '/api/v1';
export const MEDIA_TYPE = 'application/vnd.api+json';
/** Courses per page of a city's course collection. */
export const COURSES_PER_PAGE = 500;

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

const cityPath = (city: string) => `${API_BASE}/cities/${city}.json`;
const centrePath = (centre: string) => `${API_BASE}/centres/${centre}.json`;
export const cityCentresPath = (city: string) =>
  `${API_BASE}/cities/${city}/centres.json`;
export const cityCoursesPath = (city: string, page: number) =>
  `${API_BASE}/cities/${city}/courses/${page}.json`;
export const centreCoursesPath = (centre: string) =>
  `${API_BASE}/centres/${centre}/courses.json`;

function cityResource(
  snapshot: Snapshot,
  city: { id: string; name: string; country_code: string; region_id: string },
  courses: number,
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
      // Who publishes the city's data and its reuse terms; credit it when showing it.
      dataCredit: credit ? { name: credit.names.es, url: credit.url } : null,
    },
    relationships: {
      centres: { links: { related: cityCentresPath(city.id) } },
      courses: { links: { related: cityCoursesPath(city.id, 1) } },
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
  const coursePages = (city: string) =>
    Math.max(
      1,
      Math.ceil((cityCourses.get(city)?.length ?? 0) / COURSES_PER_PAGE),
    );

  return {
    entry: (): ApiDocument =>
      document(snapshot, null, `${API_BASE}/index.json`, {
        links: { cities: `${API_BASE}/cities.json` },
        meta: {
          documentation:
            'https://github.com/8beets/urbanlabs/blob/main/docs/api.md',
        },
      }),

    cities: (): ApiDocument =>
      document(
        snapshot,
        cities.map(({ city, courses }) =>
          cityResource(snapshot, city, courses),
        ),
        `${API_BASE}/cities.json`,
      ),

    cityIds: () => cities.map(({ city }) => city.id),

    city: (id: string): ApiDocument => {
      const page = cities.find(({ city }) => city.id === id)!;
      return document(
        snapshot,
        cityResource(snapshot, page.city, page.courses),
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

    coursePages: (id: string) =>
      Array.from({ length: coursePages(id) }, (_, i) => i + 1),

    cityCourses: (id: string, page: number): ApiDocument => {
      const courses = cityCourses.get(id) ?? [];
      const last = coursePages(id);
      return document(
        snapshot,
        courses
          .slice((page - 1) * COURSES_PER_PAGE, page * COURSES_PER_PAGE)
          .map(courseResource),
        cityCoursesPath(id, page),
        {
          links: {
            first: cityCoursesPath(id, 1),
            prev: page > 1 ? cityCoursesPath(id, page - 1) : null,
            next: page < last ? cityCoursesPath(id, page + 1) : null,
            last: cityCoursesPath(id, last),
          },
          meta: { total: courses.length, pages: last },
        },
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
