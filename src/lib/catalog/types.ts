import { z } from 'zod';
import type { GeographicFilters } from '../locations/geography';
import type { Audience } from '../courses/categories';
import type { DayPart } from '../courses/sessions';

export type { GeographicFilters };

const nullableText = z.string().nullable();
// Source links are rendered as hrefs; only web URLs may ever reach a page.
const webUrl = z.string().regex(/^https?:\/\/\S+$/);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const flag = z.union([z.literal(0), z.literal(1)]);

/** One published course edition as listed on cards (category is the raw source value). */
export const courseListingSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  title_reviewed: flag,
  category: nullableText,
  institution: z.string(),
  institution_id: z.string().min(1),
  institution_slug: z.string().min(1),
  city_id: z.string().min(1),
  start_date: isoDate.nullable(),
  end_date: isoDate.nullable(),
  schedule_text: nullableText,
  price_cents: z.number().int().nullable(),
  currency: nullableText,
  is_cancelled: flag,
  is_sold_out: flag,
  organizer: nullableText,
  official_url: webUrl,
  last_successfully_verified_at: z.string().min(10),
  /**
   * The centre's municipality when its section is an area (a comarca, ADR 0014),
   * shown on cards. Added at build time from the centre registry, never stored.
   */
  municipality: z.string().nullable().optional(),
  /**
   * Weekdays and parts of the day packed by `sessionsMask`. Set only on editions decoded
   * from the search index, which has no schedule text; elsewhere it is computed.
   */
  sessions_mask: z.number().int().nonnegative().optional(),
});

/** Snapshot rows also carry the provenance used to order the latest additions. */
export const snapshotEditionSchema = courseListingSchema.extend({
  first_seen_at: z.string().min(1),
  source_id: z.string().min(1),
  external_id: z.string().min(1),
});

export const locationSchema = z.object({
  institution_id: z.string().min(1),
  country_code: z.string().min(1),
  city_id: z.string().min(1),
  region_id: z.string().min(1),
});

export const geographySchema = z.object({
  countries: z.array(z.object({ code: z.string(), name: z.string() })),
  regions: z.array(
    z.object({ id: z.string(), country_code: z.string(), name: z.string() }),
  ),
  cities: z.array(
    z.object({
      id: z.string(),
      country_code: z.string(),
      region_id: z.string(),
      name: z.string(),
    }),
  ),
});

export const centreSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]{1,100}$/),
  name: z.string(),
  address: z.string(),
  city: z.string(),
  country: z.string(),
  official_url: webUrl,
  description: nullableText,
  description_language: nullableText,
  phone: nullableText,
  email: nullableText,
  details_source_url: nullableText,
  details_verified_at: nullableText,
  notice: z.literal('temporary_closure').nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  coordinates_source_url: nullableText,
  coordinates_verified_at: nullableText,
});

export const mapCentreSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

export const SNAPSHOT_VERSION = 1;

/**
 * Everything the static build reads from D1, taken in one pass so every page of a
 * build describes the same moment. Only published, already-validated fields; no
 * source payloads or personal data.
 */
export const snapshotSchema = z.object({
  version: z.literal(SNAPSHOT_VERSION),
  generatedAt: z.string().min(1),
  timeZones: z.array(z.string()),
  geography: geographySchema,
  locations: z.array(locationSchema),
  centres: z.array(centreSchema),
  map: z.object({
    mapCentres: z.array(mapCentreSchema),
    mapHasMore: z.boolean(),
  }),
  editions: z.array(snapshotEditionSchema),
});

export type Snapshot = z.infer<typeof snapshotSchema>;
export type CourseListing = z.infer<typeof courseListingSchema>;
export type SnapshotEdition = z.infer<typeof snapshotEditionSchema>;
export type InstitutionLocation = z.infer<typeof locationSchema>;
export type SnapshotCentre = z.infer<typeof centreSchema>;
export type CentreMapPoint = z.infer<typeof mapCentreSchema>;

/** The subset of a snapshot that discovery queries need (also the browser index). */
export interface Catalog {
  timeZones: string[];
  geography: Snapshot['geography'];
  locations: InstitutionLocation[];
  editions: CourseListing[];
}

export interface DiscoveryFilters extends GeographicFilters {
  cancellation?: '' | 'hide' | 'only';
  /** 'available' hides editions the source reports as sold out. */
  places?: '' | 'available';
  /** Lists editions that have already ended instead of the live ones. */
  archive?: boolean;
  q: string;
  page: number;
  maxPriceCents: number | null;
  startMonth?: string;
  /** ISO weekday (1 = Monday) of a session; 0 is any day. */
  weekday?: number;
  /** Part of the day in which a session starts. */
  dayPart?: '' | DayPart;
  /** A topic id, or a legacy source category from an old link. */
  category: string;
  audience?: '' | Audience;
  centre: string;
}
