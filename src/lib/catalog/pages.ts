import { sources } from '../sources';
import { areaMunicipalities } from '../centres/registry';
import { alertsAdvertised } from '../alerts/page';
import { defaultFilters, discover, type DiscoveryPageData } from './discovery';
import { buildDate, loadSnapshot } from './snapshot-file';
import {
  canonicalListing,
  catalogToday,
  filterCourses,
  isLive,
  listLatestCourses,
} from './query';
import {
  buildSearchIndexes,
  type CitySearchFiles,
  type OfficialSource,
} from './search-index';
import type { City } from '../locations/geography';
import type {
  SnapshotCentre,
  CentreMapPoint,
  CourseListing,
  Snapshot,
} from './types';

// Build-time page data. Everything is computed from one snapshot at its own date, so
// all pages and the search index of a build agree with each other.

// Editions of centres in an area section carry their municipality for the card badge.
const withMunicipalities = new WeakMap<Snapshot, Snapshot>();
function areaSnapshot(snapshot: Snapshot): Snapshot {
  let enriched = withMunicipalities.get(snapshot);
  if (!enriched) {
    enriched = {
      ...snapshot,
      editions: snapshot.editions.map((edition) => {
        const municipality = areaMunicipalities.get(edition.institution_id);
        return municipality ? { ...edition, municipality } : edition;
      }),
    };
    withMunicipalities.set(snapshot, enriched);
  }
  return enriched;
}

/** The build's snapshot (with area municipalities) and its catalogue date. */
export function catalogContext() {
  const snapshot = areaSnapshot(loadSnapshot());
  return { snapshot, today: catalogToday(snapshot, buildDate(snapshot)) };
}
const context = catalogContext;

/** Time zones for the browser's expired-edition check on prerendered cards. */
export function catalogTimeZones(): string[] {
  return loadSnapshot().timeZones;
}

export interface CityPage {
  city: City;
  /** Live editions in the city as of the build. */
  courses: number;
}

/** Cities with at least one located centre; each gets its own section of the site. */
export function citiesFrom(snapshot: Snapshot, today: string): CityPage[] {
  const located = new Set(snapshot.locations.map((row) => row.city_id));
  return snapshot.geography.cities
    .filter((city) => located.has(city.id))
    .map((city) => ({
      city,
      courses: snapshot.editions.filter(
        (edition) => edition.city_id === city.id && isLive(edition, today),
      ).length,
    }));
}

export interface HomepageData {
  courses: CourseListing[];
  /** Sections with live courses, the largest first: the search starts on that one. */
  cities: CityPage[];
  /** Topics with live courses in the first city; each links to its page there. */
  topics: string[];
}

export function loadHomepage(): HomepageData {
  const { snapshot, today } = context();
  const cities = citiesFrom(snapshot, today)
    .filter((page) => page.courses > 0)
    .sort((a, b) => b.courses - a.courses);
  const first = cities[0];
  return {
    courses: listLatestCourses(snapshot.editions, today),
    cities,
    topics: first
      ? discover(snapshot, cityParams(first.city.id), today).categories
      : [],
  };
}

export function loadCities(): CityPage[] {
  const { snapshot, today } = context();
  return citiesFrom(snapshot, today);
}

/** Centre id → city id, for centres with a reviewed location. */
function centreCities(snapshot: Snapshot): Map<string, string> {
  const centres = new Set(snapshot.centres.map((centre) => centre.id));
  return new Map(
    snapshot.locations
      .filter((row) => centres.has(row.institution_id))
      .map((row) => [row.institution_id, row.city_id]),
  );
}

const cityParams = (city: string) => new URLSearchParams({ city });

/** A city's search page as it looks without filters; the browser takes over from there. */
export function loadSearchShell(city: string): DiscoveryPageData {
  const { snapshot, today } = context();
  return discover(snapshot, cityParams(city), today);
}

export function alertsEnabled(): boolean {
  return alertsAdvertised(process.env);
}

export function officialSources(): OfficialSource[] {
  return sources.map((source) => ({
    institutionId: source.institution.id,
    institutionName: source.institution.name,
    country: source.institution.country,
    cityId: source.institution.cityId,
    listingUrl: source.listingUrl,
  }));
}

// Keyed by the loaded snapshot, so a new snapshot (in development) rebuilds them.
const searchFiles = new WeakMap<Snapshot, Map<string, CitySearchFiles>>();

/** A city's search files, built once per snapshot (the detail routes ask per file). */
export function searchIndexes(city: string): CitySearchFiles {
  const { snapshot, today } = context();
  let byCity = searchFiles.get(snapshot);
  if (!byCity) searchFiles.set(snapshot, (byCity = new Map()));
  let files = byCity.get(city);
  if (!files) {
    files = buildSearchIndexes(snapshot, officialSources(), today, city);
    byCity.set(city, files);
  }
  return files;
}

export interface CentrePage {
  centre: SnapshotCentre;
  city: string;
  courses: CourseListing[];
}

/** Every centre with a profile and a city, and its live editions, in listing order. */
export function centrePagesFrom(
  snapshot: Snapshot,
  today: string,
): CentrePage[] {
  const cities = centreCities(snapshot);
  return snapshot.centres.flatMap((centre) => {
    const city = cities.get(centre.id);
    return city
      ? [
          {
            centre,
            city,
            courses: filterCourses(
              snapshot,
              { ...defaultFilters, centre: centre.id },
              today,
            ).map(canonicalListing),
          },
        ]
      : [];
  });
}

export function loadCentrePages(): CentrePage[] {
  const { snapshot, today } = context();
  return centrePagesFrom(snapshot, today);
}

export interface DirectoryData {
  centres: SnapshotCentre[];
  mapCentres: CentreMapPoint[];
  mapHasMore: boolean;
}

export function loadDirectory(city: string): DirectoryData {
  return directoryFrom(loadSnapshot(), city);
}

/** One city's centres and the mapped ones among them. */
export function directoryFrom(snapshot: Snapshot, city: string): DirectoryData {
  const cities = centreCities(snapshot);
  const inCity = (id: string) => cities.get(id) === city;
  return {
    centres: snapshot.centres.filter((centre) => inCity(centre.id)),
    mapCentres: snapshot.map.mapCentres.filter((centre) => inCity(centre.id)),
    mapHasMore: snapshot.map.mapHasMore,
  };
}

export interface CategoryPage {
  city: string;
  slug: string;
  category: string;
  courses: CourseListing[];
}

/**
 * One browsable page per city and topic with live editions, so the catalogue stays
 * reachable without JavaScript. Topic ids are the slugs.
 */
export function loadCategoryPages(): CategoryPage[] {
  const { snapshot, today } = context();
  return categoryPagesFrom(snapshot, today);
}

export function categoryPagesFrom(
  snapshot: Snapshot,
  today: string,
): CategoryPage[] {
  return citiesFrom(snapshot, today).flatMap(({ city }) => {
    const { categories } = discover(snapshot, cityParams(city.id), today);
    return categories.map((category) => ({
      city: city.id,
      slug: category,
      category,
      courses: filterCourses(
        snapshot,
        { ...defaultFilters, city: city.id, category },
        today,
      ).map(canonicalListing),
    }));
  });
}
