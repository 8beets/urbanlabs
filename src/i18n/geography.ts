import { geographyCity } from '../lib/locations/registry';
import { sourceCities } from '../lib/sources';
import type { Locale } from './ui';

/** A city's name in the locale (data/geography.json), or its stored name. */
export function cityLabel(
  city: { id: string; name: string },
  locale: Locale,
): string {
  return geographyCity(city.id)?.names[locale] ?? city.name;
}

/**
 * A section's name in lists of sections (menus, city lists, the alert form). An area
 * (a comarca section, docs/adr/0014-area-sections.md) reads "Garraf (comarca)", the
 * same in Spanish and Catalan, so it is not mistaken for a town.
 */
export function sectionLabel(
  city: { id: string; name: string },
  locale: Locale,
): string {
  const name = cityLabel(city, locale);
  return geographyCity(city.id)?.kind === 'area' ? `${name} (comarca)` : name;
}

/** Cities with an approved source, labelled and sorted for the locale. */
export function sourceCityLabels(locale: Locale) {
  return sourceCities()
    .map((city) => ({ ...city, label: sectionLabel(city, locale) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
}

/** "Barcelona y Zaragoza": the cities UrbanLabs covers, for site copy. */
export function coveredCities(locale: Locale): string {
  return new Intl.ListFormat(locale, { type: 'conjunction' }).format(
    sourceCityLabels(locale).map((city) => city.label),
  );
}
