import { z } from 'zod';
import { centreProfileSchema } from './profile-schema';
import type { SourceConfig } from '../ingestion/types';
import { isTimeZone } from '../time/dates';

// Registration hosts are fetched automatically, so they are allowlisted here
// (SSRF protection): adding a platform host is a reviewed code change.
export const MIRAM_HOST_SUFFIXES = ['.inscripcionscc.com', '.miram.cloud'];

const reason = z.string().min(10).max(300);

// The probe script (npm run centre:probe) leaves "TODO" markers in fields a person
// must verify, so an unfinished draft can never validate.
const reviewedText = (min: number, max: number) =>
  z
    .string()
    .min(min)
    .max(max)
    .refine((value) => !/^TODO\b/.test(value), 'Unreviewed TODO placeholder');

// Every exclusion documents why a record is outside the course directory.
const exclusionSchema = z.union([
  z.strictObject({ categoryCode: z.string().min(1).max(20), reason }),
  z.strictObject({ externalId: z.string().regex(/^\d{1,10}$/), reason }),
]);

const miramRegistrationSchema = z.strictObject({
  platform: z.literal('miram'),
  origin: z.url().refine((value) => {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.port === '' &&
      url.username === '' &&
      url.password === '' &&
      url.origin === value &&
      MIRAM_HOST_SUFFIXES.some((suffix) => url.hostname.endsWith(suffix))
    );
  }, 'Miram origin must be an https origin on an approved host'),
  centreCode: z.number().int().positive(),
  // Miram activity type: AC is usually the course catalogue; Montcada i Reixac has one
  // type per centre (e.g. A2). Other types on the host are never followed.
  activityType: z.string().regex(/^[A-Z][A-Z0-9]$/),
  verifiedAt: z.iso.date(),
  // The importer refuses to run if a robots.txt appears, so only "absent" is valid
  // until a different policy has been reviewed and modelled explicitly.
  robotsTxt: z.literal('absent'),
  // Maintainer assertion for seasonal centres: an empty (but well-formed) listing is a
  // normal successful run with zero editions instead of a failure needing review.
  mayBeEmpty: z.boolean().optional(),
  exclusions: z.array(exclusionSchema).optional(),
  // A host shared by several centres (Cotxeres-Casinet): keep only cards whose "Espai"
  // line contains one of these texts (case and accents ignored), e.g. a street address.
  venues: z.array(z.string().min(3).max(100)).min(1).optional(),
});

// Alicante's municipal "Aula Abierta" culture classes: one page per classroom.
export const ALICANTE_ORIGIN = 'https://w3.alicante.es';
const aulaAbiertaRegistrationSchema = z.strictObject({
  platform: z.literal('alicante-aula-abierta'),
  origin: z.literal(ALICANTE_ORIGIN),
  // Classroom code used by the source's `aula` filter.
  aulaCode: z.number().int().positive(),
  verifiedAt: z.iso.date(),
  robotsTxt: z.literal('absent'),
  mayBeEmpty: z.boolean().optional(),
});

// Tarragona's municipal civic-centre network: programme pages on www.tarragona.cat
// linking to activity pages on inscripcions.tarragona.cat (fixed in the adapter).
export const TARRAGONA_ORIGIN = 'https://www.tarragona.cat';
const tarragonaRegistrationSchema = z.strictObject({
  platform: z.literal('tarragona-centres-civics'),
  origin: z.literal(TARRAGONA_ORIGIN),
  // The "c<N>" number in the network's activity codes, e.g. c2t26ac1ap is centre 2.
  centreCode: z.number().int().min(1).max(99),
  // The centre's own page on the network site; it is the source's listing URL.
  centrePage: z
    .string()
    .regex(/^\/centrescivics\/centres-civics\/[a-z0-9-]+\/[a-z0-9-]+$/),
  verifiedAt: z.iso.date(),
  // Reviewed policy: the `User-agent: *` group has an empty Disallow (named agents are
  // restricted separately). The adapter re-checks this on every run.
  robotsTxt: z.literal('allows-all'),
  mayBeEmpty: z.boolean().optional(),
});

// Zaragoza's municipal civic centres: the city's public events API (fixed paths in the
// adapter), one listing per centre.
export const ZARAGOZA_ORIGIN = 'https://www.zaragoza.es';
const zaragozaRegistrationSchema = z.strictObject({
  platform: z.literal('zaragoza-centros-civicos'),
  origin: z.literal(ZARAGOZA_ORIGIN),
  // The centre's facility id, which the events API uses as `idLugar`.
  placeId: z.number().int().positive(),
  verifiedAt: z.iso.date(),
  // Reviewed policy: the `User-agent: *` group disallows other paths (e.g. /api/,
  // *.csv) but not the JSON paths the adapter requests; it re-checks them every run.
  robotsTxt: z.literal('allows-requested-paths'),
  mayBeEmpty: z.boolean().optional(),
});

// Girona's civic-centre network: the Ajuntament's registration system, one offer
// listing every activity of the network (the adapter finds the current offer).
export const GIRONA_ORIGIN = 'https://seu.girona.cat';
const gironaRegistrationSchema = z.strictObject({
  platform: z.literal('girona-centres-civics'),
  origin: z.literal(GIRONA_ORIGIN),
  // The centre's own "Equipament" name in the listing, e.g. "C. C. Pont Major".
  venue: z.string().min(3).max(100),
  // Activities it runs at other venues (local socials, Espai Cívic Mercadal…) carry its
  // two-letter code prefix. Omitted when another centre's prefix is shared (Pedret).
  codePrefix: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  verifiedAt: z.iso.date(),
  robotsTxt: z.literal('absent'),
  mayBeEmpty: z.boolean().optional(),
});

// Vitoria-Gasteiz's civic centres: the sede electrónica's activity search (fixed paths
// in the adapter), one listing per centre.
export const VITORIA_ORIGIN = 'https://sedeelectronica.vitoria-gasteiz.org';
const vitoriaRegistrationSchema = z.strictObject({
  platform: z.literal('vitoria-gasteiz-actividades'),
  origin: z.literal(VITORIA_ORIGIN),
  // The centre's number in the activity search (`cen`), e.g. 4 is C.C. Iparralde.
  centreCode: z.number().int().positive(),
  // The centre's name on each group's detail page, e.g. "C.C. IPARRALDE".
  venue: z.string().min(3).max(100),
  verifiedAt: z.iso.date(),
  // Reviewed policy: the `User-agent: *` group disallows other paths (login, file
  // servlet) but not the activity search; the adapter re-checks it every run.
  robotsTxt: z.literal('allows-requested-paths'),
  mayBeEmpty: z.boolean().optional(),
});

// El Prat de Llobregat's course guide on www.elprat.cat (fixed paths in the adapter):
// one guide for the whole city; each course names its centre by the centre's page.
export const EL_PRAT_ORIGIN = 'https://www.elprat.cat';
const elPratRegistrationSchema = z.strictObject({
  platform: z.literal('el-prat-cursos'),
  origin: z.literal(EL_PRAT_ORIGIN),
  // The centre's page, as the guide links it from each course, e.g.
  // "/cultura/centre-civic-jardins-de-la-pau".
  centrePage: z.string().regex(/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/),
  verifiedAt: z.iso.date(),
  // Reviewed policy: the `User-agent: *` group disallows Drupal system paths, not the
  // guide, and asks for a 10-second crawl delay, which the adapter applies.
  robotsTxt: z.literal('allows-requested-paths'),
  mayBeEmpty: z.boolean().optional(),
});

// Sabadell's civic centres: one course catalogue on web.sabadell.cat (fixed paths in
// the adapter); each activity names its venue by its directory entry ("Lloc").
export const SABADELL_ORIGIN = 'https://web.sabadell.cat';
const sabadellRegistrationSchema = z.strictObject({
  platform: z.literal('sabadell-centres-civics'),
  origin: z.literal(SABADELL_ORIGIN),
  // The centre's directory entry id ("fitxes-repertori … id=25735"), also the
  // catalogue's centre filter value ("cod:lloc-25735-").
  venueCode: z.number().int().positive(),
  verifiedAt: z.iso.date(),
  // web.sabadell.cat has no robots.txt (404); the adapter honours one if it appears.
  robotsTxt: z.literal('absent'),
  mayBeEmpty: z.boolean().optional(),
});

// Madrid's district cultural centres: one open dataset on datos.madrid.es (CKAN,
// fixed dataset id in the adapter); each row names its centre in ORGANISMO_DESC.
export const MADRID_ORIGIN = 'https://datos.madrid.es';
const madridRegistrationSchema = z.strictObject({
  platform: z.literal('madrid-datos-cursos'),
  origin: z.literal(MADRID_ORIGIN),
  // The dataset's ORGANISMO_DESC for this centre, e.g. 'C.C. "CLARA DEL REY"'.
  organism: z.string().min(3).max(200),
  // The facility's number (PK) in the city's datasets, for its one-off workshops.
  placeId: z.number().int().positive(),
  exclusions: z.array(exclusionSchema).optional(),
  verifiedAt: z.iso.date(),
  mayBeEmpty: z.boolean().optional(),
});

// Madrid's municipal libraries, museums and other venues: the city's 100-day events agenda on datos.madrid.es
// (CKAN, fixed dataset id in the adapter); each event names its facility by number.
const madridAgendaRegistrationSchema = z.strictObject({
  platform: z.literal('madrid-datos-agenda'),
  origin: z.literal(MADRID_ORIGIN),
  // The facility's number (PK) in the city's datasets, e.g. 5975465 is Iván de Vargas.
  placeId: z.number().int().positive(),
  verifiedAt: z.iso.date(),
  mayBeEmpty: z.boolean().optional(),
});

// Reus's civic centres: the city's registration platform (inscripcions.reus.cat,
// fixed listing in the adapter); each activity names its centre in "Lloc".
export const REUS_ORIGIN = 'https://inscripcions.reus.cat';
const reusRegistrationSchema = z.strictObject({
  platform: z.literal('reus-inscripcions'),
  origin: z.literal(REUS_ORIGIN),
  // The centre's name as the listing and activity pages give it ("Lloc").
  venue: z.string().min(3).max(100),
  verifiedAt: z.iso.date(),
  // Reviewed policy: robots.txt disallows account, booking and payment paths only;
  // the adapter checks the listing and activity paths on every run.
  robotsTxt: z.literal('allows-requested-paths'),
  mayBeEmpty: z.boolean().optional(),
});

// Málaga's municipal agenda: one open dataset on datosabiertos.malaga.eu (a yearly
// CSV at a fixed path in the adapter); each row names its venue by ID_LUGAR.
export const MALAGA_ORIGIN = 'https://datosabiertos.malaga.eu';
const malagaRegistrationSchema = z.strictObject({
  platform: z.literal('malaga-datos-agenda'),
  origin: z.literal(MALAGA_ORIGIN),
  // The venue's ID_LUGAR in the dataset (the city's facility id), e.g. 116 is the
  // Manuel Altolaguirre library.
  placeId: z.number().int().positive(),
  verifiedAt: z.iso.date(),
  // Reviewed policy: the `User-agent: *` group disallows /api/ and other CKAN paths,
  // not the /recursos/ files, and asks for a 10-second crawl delay; the adapter
  // re-checks the CSV path on every run.
  robotsTxt: z.literal('allows-requested-paths'),
  mayBeEmpty: z.boolean().optional(),
});

// Cartagena's Universidad Popular: the city's open course CSV on www.cartagena.es (fixed
// path in the adapter); each course's page on up.cartagena.es names its venue.
export const CARTAGENA_ORIGIN = 'https://www.cartagena.es';
const cartagenaRegistrationSchema = z.strictObject({
  platform: z.literal('cartagena-datos-cursos'),
  origin: z.literal(CARTAGENA_ORIGIN),
  // Text every "Lugar" line of a course must contain (case, accents and quotes around
  // it ignored), e.g. "Ramón Alonso Luzzy".
  venue: z.string().min(5).max(100),
  verifiedAt: z.iso.date(),
  // Neither host has a robots.txt (404); the adapter honours one if it appears.
  robotsTxt: z.literal('absent'),
  mayBeEmpty: z.boolean().optional(),
});

// Gijón: the city's open events file on opendata.gijon.es (fixed path in the adapter).
export const GIJON_ORIGIN = 'https://opendata.gijon.es';
const gijonRegistrationSchema = z.strictObject({
  platform: z.literal('gijon-datos-eventos'),
  origin: z.literal(GIJON_ORIGIN),
  // The path of the venue's directory page, as in the file's `alias_directorio`.
  venue: z.string().regex(/^\/[a-z0-9-]+$/u),
  verifiedAt: z.iso.date(),
  // The host has no robots.txt (404); the adapter honours one if it appears.
  robotsTxt: z.literal('absent'),
  mayBeEmpty: z.boolean().optional(),
});

// Barcelona's city agenda: one open dataset on opendata-ajuntament.barcelona.cat
// (agenda-diaria). The portal answers 403 to GitHub Actions, so the adapter reads a
// filtered hand-made copy in urban-open-courses-data (fixed path in the adapter).
export const BARCELONA_OPENDATA_ORIGIN =
  'https://opendata-ajuntament.barcelona.cat';
const barcelonaAgendaRegistrationSchema = z.strictObject({
  platform: z.literal('barcelona-agenda'),
  origin: z.literal(BARCELONA_OPENDATA_ORIGIN),
  // Every spelling of the venue in the agenda's addresses_place, matched exactly, e.g.
  // both "Casal de Barri La Llacuna" and "Casal de Barri Comunitari La Llacuna".
  places: z.array(z.string().min(3).max(200)).min(1),
  verifiedAt: z.iso.date(),
  mayBeEmpty: z.boolean().optional(),
});

// The Diputació de Barcelona's library agenda: one open dataset on do.diba.cat
// (actesbiblioteques_ca, fixed in the adapter) for every municipal library in the
// province; each event names its library by `rel_punt`.
export const DIBA_ORIGIN = 'https://do.diba.cat';
const dibaLibrariesRegistrationSchema = z.strictObject({
  platform: z.literal('diba-biblioteques'),
  origin: z.literal(DIBA_ORIGIN),
  // The library's point id in the Diputació's data, e.g. "biblioteca423980".
  pointId: z.string().regex(/^biblioteca\d{3,15}$/),
  // The municipality's INE code; the adapter reads the agenda one municipality at a time.
  municipalityCode: z.string().regex(/^\d{5}$/),
  verifiedAt: z.iso.date(),
  // Reviewed policy: robots.txt disallows only /uploads/ and asks for a 10-second
  // crawl delay, which the adapter applies; it re-checks the path on every run.
  robotsTxt: z.literal('allows-requested-paths'),
  mayBeEmpty: z.boolean().optional(),
});

// Add new platforms as further members of this union, each with its own adapter
// (src/lib/ingestion/adapters) and a case in toSourceConfig.
export const registrationSchema = z.discriminatedUnion('platform', [
  miramRegistrationSchema,
  aulaAbiertaRegistrationSchema,
  tarragonaRegistrationSchema,
  zaragozaRegistrationSchema,
  gironaRegistrationSchema,
  vitoriaRegistrationSchema,
  elPratRegistrationSchema,
  sabadellRegistrationSchema,
  madridRegistrationSchema,
  madridAgendaRegistrationSchema,
  reusRegistrationSchema,
  malagaRegistrationSchema,
  cartagenaRegistrationSchema,
  gijonRegistrationSchema,
  barcelonaAgendaRegistrationSchema,
  dibaLibrariesRegistrationSchema,
]);

export const centreSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]{3,100}$/),
  slug: centreProfileSchema.shape.slug,
  name: reviewedText(3, 200),
  officialUrl: z.url().startsWith('https://'),
  address: reviewedText(5, 300),
  country: z.string().regex(/^[A-Z]{2}$/),
  city: z.string().min(1).max(100),
  cityId: z.string().regex(/^[a-z0-9-]{1,100}$/),
  // IANA zone of the centre; editions use it for local dates and daylight saving.
  timezone: z.string().refine(isTimeZone, 'Unknown IANA time zone'),
  profile: centreProfileSchema.omit({ slug: true }).default({}),
  // A paused centre stays validated in the registry but is never ingested or
  // published, e.g. while permission to reuse its source is pending.
  pausedReason: z.string().min(20).max(500).optional(),
  registration: registrationSchema,
});
export type Centre = z.infer<typeof centreSchema>;

export function miramListingUrl(
  registration: Extract<Centre['registration'], { platform: 'miram' }>,
): string {
  return `${registration.origin}/MiramModular/buscador/buscador.jsp?g=1&c=${registration.centreCode}&t=${registration.activityType}`;
}

export function aulaAbiertaListingUrl(
  registration: Extract<
    Centre['registration'],
    { platform: 'alicante-aula-abierta' }
  >,
): string {
  return `${registration.origin}/cultura/aula-abierta/consulta-cursos.php?aula=${registration.aulaCode}`;
}

function platformSource(
  centre: Centre,
  registration: Centre['registration'],
): Pick<
  SourceConfig,
  | 'name'
  | 'listingUrl'
  | 'centreCode'
  | 'venue'
  | 'venues'
  | 'codePrefix'
  | 'municipalityCode'
> {
  switch (registration.platform) {
    case 'miram':
      return registration.venues
        ? {
            name: `${centre.name} · Miram`,
            // Listing URLs are unique; the adapter ignores the fragment.
            listingUrl: `${miramListingUrl(registration)}#${centre.slug}`,
            venues: registration.venues,
          }
        : {
            name: `${centre.name} · Miram`,
            listingUrl: miramListingUrl(registration),
          };
    case 'alicante-aula-abierta':
      return {
        name: `${centre.name} · Aula Abierta`,
        listingUrl: aulaAbiertaListingUrl(registration),
      };
    case 'tarragona-centres-civics':
      return {
        name: `${centre.name} · Centres Cívics de Tarragona`,
        listingUrl: `${registration.origin}${registration.centrePage}`,
        centreCode: registration.centreCode,
      };
    case 'zaragoza-centros-civicos':
      return {
        name: `${centre.name} · Centros Cívicos de Zaragoza`,
        // The centre's public activity listing; the adapter reads its `idLugar`.
        listingUrl: `${registration.origin}/sede/servicio/cultura/evento/list?idLugar=${registration.placeId}`,
        centreCode: registration.placeId,
      };
    case 'girona-centres-civics':
      return {
        name: `${centre.name} · Centres Cívics de Girona`,
        // The centre's own page; the adapter reads the network's offer at the origin.
        listingUrl: centre.officialUrl,
        venue: registration.venue,
        ...(registration.codePrefix
          ? { codePrefix: registration.codePrefix }
          : {}),
      };
    case 'vitoria-gasteiz-actividades':
      return {
        name: `${centre.name} · Centros Cívicos de Vitoria-Gasteiz`,
        // The centre's activity list; the adapter adds the current season.
        listingUrl: `${registration.origin}/m01-10s/actividadAction.do?accion=verCentros&cen=${registration.centreCode}`,
        centreCode: registration.centreCode,
        venue: registration.venue,
      };
    case 'el-prat-cursos':
      return {
        name: `${centre.name} · Guia de cursos i tallers del Prat`,
        // The centre's page; the adapter reads the city's course guide.
        listingUrl: `${registration.origin}${registration.centrePage}`,
        venue: registration.centrePage,
      };
    case 'sabadell-centres-civics':
      return {
        name: `${centre.name} · Centres Cívics de Sabadell`,
        // The centre's own page; the adapter reads the city's course catalogue.
        listingUrl: centre.officialUrl,
        centreCode: registration.venueCode,
      };
    case 'madrid-datos-cursos':
      return {
        name: `${centre.name} · Centros culturales de Madrid`,
        // The centre's madrid.es page (listing URLs are unique); the adapter reads
        // the newest CSV snapshot of the city's dataset.
        listingUrl: centre.officialUrl,
        venue: registration.organism,
        centreCode: registration.placeId,
      };
    case 'madrid-datos-agenda':
      return {
        name: `${centre.name} · Agenda municipal de Madrid`,
        // The venue's madrid.es page (listing URLs are unique); the adapter reads
        // the city's agenda and keeps this venue's events.
        listingUrl: centre.officialUrl,
        centreCode: registration.placeId,
      };
    case 'reus-inscripcions':
      return {
        name: `${centre.name} · Xarxa de Centres Cívics de Reus`,
        // The centre's page on reus.cat; the adapter reads the network's listing.
        listingUrl: centre.officialUrl,
        venue: registration.venue,
      };
    case 'malaga-datos-agenda':
      return {
        name: `${centre.name} · Agenda municipal de Málaga`,
        // The venue's own page (listing URLs are unique); the adapter reads the
        // city's yearly agenda CSV and keeps this venue's rows.
        listingUrl: centre.officialUrl,
        centreCode: registration.placeId,
      };
    case 'cartagena-datos-cursos':
      return {
        name: `${centre.name} · Universidad Popular de Cartagena`,
        // The centre's page; the adapter reads the city's course CSV.
        listingUrl: centre.officialUrl,
        venue: registration.venue,
      };
    case 'gijon-datos-eventos':
      return {
        name: `${centre.name} · Ayuntamiento de Gijón`,
        // The venue's page; the adapter reads the city's events file.
        listingUrl: centre.officialUrl,
        venue: registration.venue,
      };
    case 'diba-biblioteques':
      return {
        name: `${centre.name} · Xarxa de Biblioteques Municipals`,
        // The library's page on the Biblioteca Virtual (listing URLs are unique); the
        // adapter reads its municipality's agenda and keeps this library's events.
        listingUrl: centre.officialUrl,
        venue: registration.pointId,
        municipalityCode: registration.municipalityCode,
      };
    case 'barcelona-agenda':
      return {
        name: `${centre.name} · Agenda de Barcelona`,
        // The venue's own page (listing URLs are unique); the adapter reads the
        // mirrored agenda and keeps the rows at this venue's places.
        listingUrl: centre.officialUrl,
        venues: registration.places,
      };
  }
}

export function toSourceConfig(centre: Centre): SourceConfig {
  const exclusions =
    'exclusions' in centre.registration
      ? (centre.registration.exclusions ?? [])
      : [];
  const categories = exclusions.flatMap((e) =>
    'categoryCode' in e ? [e.categoryCode] : [],
  );
  const records = exclusions.flatMap((e) =>
    'externalId' in e ? [e.externalId] : [],
  );
  return {
    id: `${centre.registration.platform}-${centre.slug}`,
    platform: centre.registration.platform,
    ...platformSource(centre, centre.registration),
    ...(categories.length ? { excludedCategoryCodes: categories } : {}),
    ...(records.length ? { excludedExternalIds: records } : {}),
    ...(centre.registration.mayBeEmpty ? { mayBeEmpty: true } : {}),
    institution: {
      id: centre.id,
      name: centre.name,
      url: centre.officialUrl,
      city: centre.city,
      cityId: centre.cityId,
      country: centre.country,
      address: centre.address,
      timezone: centre.timezone,
    },
  };
}
