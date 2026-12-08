import { z } from 'zod';
import { TOPICS } from '../courses/categories';

/**
 * The categories and cities the alert form offers. The alert pages read them from the
 * public API's city list (docs/api.md), a static asset prerendered from the same
 * snapshot as every page, instead of D1 or a second website-only file.
 */
export const ALERT_OPTIONS_PATH = '/api/v1/cities';

// Only the members the alert pages use; the API may add more (docs/api.md, Versioning).
const citiesDocumentSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal('cities'),
      id: z.string().min(1),
      attributes: z.object({
        name: z.string(),
        countryCode: z.string(),
        topics: z.array(z.string()),
      }),
    }),
  ),
});

export interface AlertCity {
  id: string;
  name: string;
  country_code: string;
}

export interface AlertOptions {
  /** Topics with live courses in any city with its own section, in topic order. */
  categories: string[];
  cities: AlertCity[];
}

export function alertOptionsFrom(document: unknown): AlertOptions {
  const { data } = citiesDocumentSchema.parse(document);
  const topics = new Set(data.flatMap((city) => city.attributes.topics));
  return {
    categories: TOPICS.filter((topic) => topics.has(topic)),
    cities: data.map(({ id, attributes }) => ({
      id,
      name: attributes.name,
      country_code: attributes.countryCode,
    })),
  };
}

export async function loadAlertOptions(
  assets: Fetcher,
  origin: string,
): Promise<AlertOptions> {
  const response = await assets.fetch(new URL(ALERT_OPTIONS_PATH, origin));
  if (!response.ok)
    throw new Error(`Alert options unavailable: ${response.status}`);
  return alertOptionsFrom(await response.json());
}
