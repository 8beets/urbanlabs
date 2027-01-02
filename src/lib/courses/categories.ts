import { foldText } from '../catalog/title-match';
// The explicit attribute is required by the Worker dev runtime (workerd) and Node.
import data from '../../../data/categories.json' with { type: 'json' };
import type { ReviewedCategories } from './category-tables';

// Centres label their courses with hundreds of inconsistent categories. Every course
// is shown under one of these fixed topics instead, chosen deterministically from
// reviewed tables (issue #95). Source categories stay stored unchanged, so a change
// here only needs a rebuild.

/** Topic ids double as URL values (`?category=`) and category page slugs. */
export const TOPICS = [
  'arts-i-manualitats',
  'fotografia-i-audiovisual',
  'musica',
  'dansa',
  'teatre',
  'activitat-fisica',
  'benestar',
  'cuina',
  'idiomes',
  'humanitats-i-ciencia',
  'tecnologia',
  'natura',
  'altres',
] as const;
export type Topic = (typeof TOPICS)[number];

export const AUDIENCES = [
  'families',
  'infants-i-joves',
  'gent-gran',
  'dones',
] as const;
export type Audience = (typeof AUDIENCES)[number];

// Matched in order against the folded title (lowercase, no accents); the first match
// wins, so narrower topics come first ("fotografia amb el mòbil" is photography,
// "cuina japonesa" is cooking, "ball flamenc i àrab" is dance). Madrid's
// titles are Spanish and have no source category, so the rules cover both languages.
// Chess, board games, magic and school support have no topic and stay under "Altres".
const titleTopicRules: readonly (readonly [Topic, RegExp])[] = [
  [
    'fotografia-i-audiovisual',
    /fotogra|\bfotos?\b|lightroom|\bcine|cinema|audiovisual|\bvideo|curtmetratge|radio|podcast|cianotip|antotip|photoshop|stop.?motion|cut-out|zootrop|personatge animat|\bpeliculas?\b|movilgraf|series modernes/,
  ],
  [
    'cuina',
    /cuina|gastronom|recept|reboster|postres|aperitiu|canelons|galetes|cookies|torrons|bombons|xocolat|risotto|\bpans?\b|coques|panellets|dolcos|\bmenu\b|cocina|reposter|panaderia|baguette|pizza|pasta fresca|sushi|dim sum|\bsopes\b|arrossos|escudella|\bcoca de\b|\bla mona\b|pica-pica|que mengem|plats facils|\btapas\b|\bcatas? de\b|\btast de\b|\bvinos\b|\bvins\b|cerveses|maridat|maridaj/,
  ],
  [
    'musica',
    /music|\bcanta?r?\b|cante|\bcoro?\b|coral|guitarr|ukelele|piano|percussi|caixo|cajon|\bdj i\b|dj set|harmonica|palmes|combo|orquestra|vocal|\bveus?\b(?! femenin)|\bband\b|\bcanto\b|violin|clarinete|\bsaxo|teclado|\bopera\b|batucada|castanyoles|\bgong\b|basket beat|\binstruments\b|experimentacio sonora|rondalla|(?<!sonoritzar un )\bconcert|pau casals/,
  ],
  [
    'dansa',
    /dansa|danse|dance|afrobeat|heels|ritmes (llatins|caribenys)|twerk|xarleston|charleston|femme style|groove|jazz|coreograf|baila|\bballs?\b|\bbailes?\b|danza|balfolk|kpop|konpa|paloteado|ballet|sevillan|flamenc|salsa|swing|bollywood|country|claque|tango|bachata|burlesque|zumdance|\bballa\b|\bballem\b|\ba ballar\b|sardan(a|es)\b|funky|hip.?hop|lindy hop|k-pop|ritmos caribenos|aerobaile/,
  ],
  [
    'teatre',
    /teatr|\bimpro(?!ve)|clown|\bcirco?\b|trapezi|\baeris\b|acrobacia|\bteles\b|cabaret|interpretaci|interpretem|titelles|bufo|escena/,
  ],
  [
    'idiomes',
    /angles|frances|alemany|italia|arab\b|castella\b|catala\b|\benglish|speak|deutsch|\bidiom|llengua|conversa (en|catala|castella)|grup de conversa|\bingles\b|aleman|(?<!\barte )\bespanol\b|lengua de signos|alfabetizaci|francais|\bchino\b|^japones\b|\bportugues\b/,
  ],
  [
    'activitat-fisica',
    /\bioga|\biogu|yoga|pilates|txi.?kung|chi.?kung|tai\W*txi|\bgac\b|stretching|\bbarre\b|feldenkrais|balance flow|moviment conscient|tecniques de moviment|en forma|gimnas(?!tica mental|ia cerebral)|estiraments|tonifica|aerobic|marxa nordica|running|hipopressiv|sol pelvia|fitness|zumba|tennis|ping pong|arts marcials|autodefensa|defensa personal|esquena|postural|\bforca\b|manteniment|tai\W*chi|yoguilates|estiramiento|\bbody (balance|combat|complet|vive)\b|entrenament funcional|\bhiit\b|\bcore\b|\bfuerza\b|aerobox|batuka|\bfit\b|baletfit|hipopresiv|espalda|abdominals|pelvis|postpart|prepart|marcha nordica|\bjudo\b|kung.?fu|capoeira|\bskate\b|alpinismo|psicomotricitat/,
  ],
  [
    'benestar',
    /mindfulness|\bmental|medita|\bment\b|respira|psicolog|sensibilitat|qui soc|terapi|dolor cronic|memoria|activa.?ment|cervell|relaxaci|estres|emocio|autoajuda|coneixer.te|creixement|risoterap|autoestima|ansietat|assertiv|menopausa|bienestar|relajaci|masaje|massatge|shiatsu|reflexolog|neurobic|estimulacio (cognitiva|sensorial)|tecnicas terapeuticas|nutrici|dietetic|educacion para la salud|farmaciola/,
  ],
  [
    'tecnologia',
    /informatic|ordinador|telefon|fulls de calcul|touchdesigner|inventor|sonoritz|il.lumin|mobil(?!itat)|smartphone|tablet|tauletes|internet|digital|\bia\b|intel.ligencia artificial|chatgpt|windows|arduino|\b3d\b|robot|programaci|\bapps?\b|maker|ofimatica|(nuevas|noves) tecnologi|taller tecnologic|dispositivos moviles|aplicaciones moviles|inteligencia artificial|ciberse|ciberaula|privacitat en linia|trabajar en la nube|wordpress|gmail|coders|beebot|\bstea?m\b/,
  ],
  [
    'arts-i-manualitats',
    /ceramic[ao]s?\b|ceramiques|telares?\b|ambientador|esmalt|color|sumi|cistell|sashiko|flor seca|lettering|diari visual|acrilic|enquadern|model viu|humor grafic|kintsugi|nerikomi|argila|\bfang\b|grafiques|scrapbook|patronatge|confecci|\bnino\b|xapa|garland|il.lustr|portagots|maquillatge|artesania|teixir|pinten|xampu|unguent|centre de taula|pintura|dibuix|aquarel|il.lustraci|sketching|costura|cosir|ganxet|\bmitja|patchwork|macrame|brodat|bordado|esparto|punt de creu|joieria|bijuteria|resina|serigrafia|collage|fanzin|manga|comic|restauraci|floral|espelmes|decoraci|feltre|origami|tiffany|manualitat|estampaci|retrat|puntes|cosmetica|sabo\b|colonies|perfum|bricolatge|tex?til|\broba\b|(?<!arte de la )acuarela|dibujo|pintar\b|\bpintem\b|pintades|escultura|modelado|artes plasticas|arte para ninos|diseno grafico|caligrafia|letering|vinyetes|\bmural\b|mandales|land art|grabado|\bgravat\b|litograf|estampar?\b|segells|encuadernaci|bisuteria|joyeria|arracades|polseres|cosim\b|costureres|tejido|bolillos|ganchillo|croche|\bpunto\b|tapiceria|tapices|marqueteria|talla en madera|\btalla i decora|\bfusta\b|\bllana\b|\bllapis\b|totebag|dissenyadors de moda|vidriera|manualidad|reparaciones domesticas|papiroflexia|espelma\b|fanalet|postals?\b|guarniment|guarnim\b|ornaments|decorem|(corona|arbres?) de nadal|boles nadalenques|quadres nadalencs|calendari d.advent|mascares|barret\b|coixi\b|reciclats?\b|reciclatge creatiu|recicl-art|crema corporal/,
  ],
  [
    'natura',
    /\bhuerta\b|orquidea|orquidies|\bpoda\b|\bhort|jardi|plantes|botanic|natura|ornitolog|senderisme|kokedam|bolets|remeis|cactus|sostenib|medi ambient|huerto|agricultur|bonsai|terraris|\bplantar\b|balcons verds|ocells/,
  ],
  [
    'humanitats-i-ciencia',
    /histor|contes|cementiri|cronica|narra|ficcio|editorial|lector|filosof|literar|literatur|escriptura|escritura|tertulia|escriu|llibre|lectura|poesia|museu|exposici|\bruta\b|visita|itinerari|antropolog|cienci|neurocien|astronom|univers|(?<!es)cultur|microrelat|haiku|poetic|\bcuentos?\b|escritoras|con autores|presentaci\w+ de libro|generacio del 27|conocer +(madrid|comunidad|chamartin)|ciudades (patrimonio|para viajar)|sortides per barcelona|civilizaciones|arqueolog|arquitect|mitolog|geografia|diplomacia|derecho|estats units|(teoria de las artes|arte del siglo|arte egipcio|entendre l.art|leer un cuadro)|museos|matematic|criptograf|planetari|sistema solar|science/,
  ],
];

const titleAudienceRules: readonly (readonly [Audience, RegExp])[] = [
  [
    'families',
    /en famili|\bfamilies\b|taller familiar|educativos? familiar|familiar \(|nadons|mares i/,
  ],
  [
    'gent-gran',
    /gent gran|persones grans|personas mayores|tertulia mayores|\bsenior\b|envejecimiento|\+ ?6[05]\b/,
  ],
  [
    'infants-i-joves',
    /infant|\bnens\b|\bnenes\b|\bjoves\b|\bninos\b|\bninas\b|\bjoven(es)?\b|adolescent|\bkids\b|junior|\d+ ?(a|-) ?\d+ anys|a partir de \d+ anys/,
  ],
  [
    'dones',
    /per a (la )?(dona|dones)\b|para mujeres|no mixta|autodefensa feminista|empoderament femeni/,
  ],
];

export function comparisonKey(value: string): string {
  return value
    .normalize('NFC')
    .trim()
    .replace(/\s+/gu, ' ')
    .toLocaleUpperCase('ca');
}

// data/categories.json, described in category-tables.ts. tests/unit/categories.test.ts
// validates it there, so zod stays out of the browser bundle.
const reviewed = data as ReviewedCategories;

/** Source category key → topic, or null when the title decides. */
const categoryTopics = new Map<string, Topic | null>([
  ...Object.entries(reviewed.topics).flatMap(([topic, categories]) =>
    categories.map(
      (category) => [comparisonKey(category), topic as Topic] as const,
    ),
  ),
  ...reviewed.mixed.map((category) => [comparisonKey(category), null] as const),
]);

const refinements = new Map(
  Object.entries(reviewed.refinements).map(
    ([category, topics]) =>
      [
        comparisonKey(category),
        titleTopicRules.filter(([topic]) => topics.includes(topic)),
      ] as const,
  ),
);

const categoryAudiences = new Map<string, Audience>(
  Object.entries(reviewed.audiences).flatMap(([audience, categories]) =>
    categories.map(
      (category) => [comparisonKey(category), audience as Audience] as const,
    ),
  ),
);

const topicSet: ReadonlySet<string> = new Set(TOPICS);
export const isTopic = (value: string): value is Topic => topicSet.has(value);
const audienceSet: ReadonlySet<string> = new Set(AUDIENCES);
export const isAudience = (value: string): value is Audience =>
  audienceSet.has(value);

interface Classifiable {
  category: string | null;
  title: string;
}

function byTitle<T>(
  rules: readonly (readonly [T, RegExp])[],
  title: string,
): T | null {
  const folded = foldText(title);
  return rules.find(([, pattern]) => pattern.test(folded))?.[0] ?? null;
}

/** The one topic a course is listed under; never guessed beyond the reviewed rules. */
export function courseTopic({ category, title }: Classifiable): Topic {
  const key = category ? comparisonKey(category) : null;
  const mapped = key ? categoryTopics.get(key) : null;
  const refined = key ? refinements.get(key) : undefined;
  if (mapped && refined) return byTitle(refined, title) ?? mapped;
  return mapped ?? byTitle(titleTopicRules, title) ?? 'altres';
}

/** Who a course is for, when its category or title says so. */
export function courseAudience({
  category,
  title,
}: Classifiable): Audience | null {
  return (
    (category ? categoryAudiences.get(comparisonKey(category)) : undefined) ??
    byTitle(titleAudienceRules, title)
  );
}

/** Source categories not yet reviewed into data/categories.json, for the freshness report. */
export function unmappedCategories(categories: Iterable<string>): string[] {
  return [
    ...new Set(
      [...categories].filter(
        (category) => !categoryTopics.has(comparisonKey(category)),
      ),
    ),
  ].sort();
}
