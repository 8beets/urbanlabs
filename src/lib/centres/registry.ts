import { z } from 'zod';
// The explicit attribute is required by the Worker dev runtime (workerd) and Node.
import esAlicante from '../../../data/centres/es/alicante.json' with { type: 'json' };
import esTarragona from '../../../data/centres/es/tarragona.json' with { type: 'json' };
import esBarcelona from '../../../data/centres/es/barcelona.json' with { type: 'json' };
import esZaragoza from '../../../data/centres/es/zaragoza.json' with { type: 'json' };
import esGarraf from '../../../data/centres/es/garraf.json' with { type: 'json' };
import esGirona from '../../../data/centres/es/girona.json' with { type: 'json' };
import esElPrat from '../../../data/centres/es/el-prat-de-llobregat.json' with { type: 'json' };
import esMadrid from '../../../data/centres/es/madrid.json' with { type: 'json' };
import esMalaga from '../../../data/centres/es/malaga.json' with { type: 'json' };
import esReus from '../../../data/centres/es/reus.json' with { type: 'json' };
import esSabadell from '../../../data/centres/es/sabadell.json' with { type: 'json' };
import esVitoriaGasteiz from '../../../data/centres/es/vitoria-gasteiz.json' with { type: 'json' };
import { centreSchema, toSourceConfig, type Centre } from './schema';
import type { CentreProfile } from './profile-schema';
import { geographyCity } from '../locations/registry';

// One JSON file per city at data/centres/<country>/<city>.json (lower-case ISO
// country, seeded city ID). Import new files here; a test checks that every file
// is listed and that each record belongs to its path.
export const centreFiles: Record<string, unknown[]> = {
  'es/alicante': esAlicante,
  'es/barcelona': esBarcelona,
  'es/el-prat-de-llobregat': esElPrat,
  'es/garraf': esGarraf,
  'es/girona': esGirona,
  'es/madrid': esMadrid,
  'es/malaga': esMalaga,
  'es/reus': esReus,
  'es/sabadell': esSabadell,
  'es/tarragona': esTarragona,
  'es/vitoria-gasteiz': esVitoriaGasteiz,
  'es/zaragoza': esZaragoza,
};
const records = Object.values(centreFiles).flat();

function unique(values: string[], label: string) {
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) throw new Error(`Duplicate centre ${label}: ${value}`);
    seen.add(value);
  }
}

// Fail at import time: an invalid registry must never reach ingestion or the Worker.
export const centres: Centre[] = z.array(centreSchema).parse(records);
unique(
  centres.map((c) => c.id),
  'id',
);
unique(
  centres.map((c) => c.slug),
  'slug',
);
unique(
  centres.map((c) => toSourceConfig(c).id),
  'source id',
);
unique(
  centres.map((c) => toSourceConfig(c).listingUrl),
  'listing URL',
);

for (const centre of centres) {
  const section = geographyCity(centre.cityId);
  if (section?.country !== centre.country)
    throw new Error(
      `Centre ${centre.id} is in ${centre.country}/${centre.cityId}, which data/geography.json does not list`,
    );
  // A centre in an area (a comarca section) names one of the area's municipalities.
  if (
    section.municipalities &&
    !section.municipalities.some((town) => town.name === centre.city)
  )
    throw new Error(
      `Centre ${centre.id} is not in a municipality of ${centre.cityId}`,
    );
}

/** The municipality of each centre in an area section, by centre id. */
export const areaMunicipalities: ReadonlyMap<string, string> = new Map(
  centres
    .filter((centre) => geographyCity(centre.cityId)?.kind === 'area')
    .map((centre) => [centre.id, centre.city]),
);

export const centreProfiles: Record<string, CentreProfile> = Object.fromEntries(
  centres.map((c) => [c.id, { slug: c.slug, ...c.profile }]),
);
