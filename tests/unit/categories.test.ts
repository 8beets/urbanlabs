import { describe, expect, it } from 'vitest';
import data from '../../data/categories.json' with { type: 'json' };
import { reviewedCategoriesSchema } from '../../src/lib/courses/category-tables';
import {
  TOPICS,
  courseAudience,
  courseTopic,
  unmappedCategories,
} from '../../src/lib/courses/categories';
import { categoryLabel } from '../../src/i18n/ui';
import { parseFilters } from '../../src/lib/courses/discovery';

// Category and title pairs are real production values (issue #95).
describe('course topics', () => {
  it('reads reviewed tables that pass their schema', () => {
    expect(reviewedCategoriesSchema.safeParse(data).error).toBeUndefined();
    const twice = structuredClone(data);
    twice.mixed.push(twice.mixed[0]!);
    expect(reviewedCategoriesSchema.safeParse(twice).success).toBe(false);
  });

  it.each([
    [
      'ESPAI FOTOGRÀFIC PATI LLIMONA',
      'Taller X-Ville',
      'fotografia-i-audiovisual',
    ],
    [' idiomes ', 'SPEAK UP!', 'idiomes'],
    ['Cuina', 'Sabors de tardor', 'cuina'],
    ['DANSA', 'MOVIMENT, EXPRESSIÓ I PERCEPCIÓ', 'dansa'],
    ['SALUT I BENESTAR', "POSA'T + A", 'activitat-fisica'],
    // Igualada's civic centres.
    ['AULA DE NOVES TECNOLOGIES', 'Manteniment del núvol', 'tecnologia'],
    ['ENTRE FOGONS', 'Tortell de Reis', 'cuina'],
    ['MÚSICA I BALLS', 'Batxata tradicional i merengue', 'dansa'],
    ['MÚSICA I BALL', 'Tast de lindy-hop', 'dansa'],
    ['MÚSICA I BALLS', 'Guitarra (Avançat)', 'musica'],
    ['FORMACIÓ', 'Filosofes: la veu femenina florint', 'humanitats-i-ciencia'],
    // Santa Coloma de Gramenet and Montcada i Reixac.
    ['DANSA, EXPRESSIÓ I MOVIMENT', 'CLAQUE - CC Riu', 'dansa'],
    [
      'DANSA, EXPRESSIÓ I MOVIMENT',
      'ZUMBA - CC Can Mariner',
      'activitat-fisica',
    ],
    ['TÈCNIQUES', 'GUITARRA - CC Riu', 'musica'],
    ['TÈCNIQUES', 'APREN A CONEIXER-TE PER VIURE MES FELIÇ', 'benestar'],
    ['Salut i creixement personal', 'MOBILITAT GENT GRAN', 'altres'],
    ['Salut i creixement personal', 'PILATES La Ribera', 'activitat-fisica'],
    [
      'Salut i creixement personal',
      'CLUB DE LECTURA Alzina',
      'humanitats-i-ciencia',
    ],
    // Gijón's botanical garden.
    [null, 'Taller familiar cerámico: Vida en tu vida', 'arts-i-manualitats'],
    [null, 'Taller familiar: Telares naturales', 'arts-i-manualitats'],
    [null, 'Taller para adultos. Poda de frutales', 'natura'],
    [null, 'Taller familiar: Manos a la huerta', 'natura'],
    [null, 'Taller familiar: Cocina con la huerta de temporada', 'cuina'],
    // Cartagena's Universidad Popular.
    [
      'Nuevas Tecnologías',
      'FOTOGRAFÍA DIGITAL. Nivel Inicial',
      'fotografia-i-audiovisual',
    ],
    ['Nuevas Tecnologías', 'DIGITALICT INTERMEDIO Marzo', 'tecnologia'],
    ['Talleres', 'CORO UP', 'musica'],
    ['Talleres', 'BORDADO EN ORO CARTAGENERO Febrero', 'arts-i-manualitats'],
    ['Talleres', 'ESPARTO Marzo', 'arts-i-manualitats'],
    ['Talleres', 'SAPERE AUDE. Atrévete a saber', 'altres'],
    ['Pintura', 'PINTURA I', 'arts-i-manualitats'],
    [
      'Literatura',
      'BAZAR DE LETRAS: Luzzy Jueves Mañana',
      'humanitats-i-ciencia',
    ],
    ['Art i pensament', 'Els estils cinematogràfics', 'humanitats-i-ciencia'],
  ])('maps the reviewed category %s', (category, title, topic) => {
    expect(courseTopic({ category, title })).toBe(topic);
  });

  it.each([
    ['EXPRESSIÓ', 'GIMNÀSTICA SUAU (Dv 10.30h)', 'activitat-fisica'],
    ['EXPRESSIÓ', 'Sevillanes', 'dansa'],
    ['EXPRESSIÓ', 'Improvisació teatral', 'teatre'],
    ['Recursos', 'INTRODUCCIÓ A L’ÀRAB', 'idiomes'],
    ['Recursos', 'Costura', 'arts-i-manualitats'],
    ['SALUT I CREIXEMENT PERSONAL', 'ACTIVA LA MENT', 'benestar'],
    ['COMUNITAT DIGITAL', 'CLUB DE LA FOTOGRAFIA', 'fotografia-i-audiovisual'],
    ['FAMILIARS', 'CIRC AERI EN FAMÍLIA', 'teatre'],
    // "Dj" is dijous (Thursday), not a DJ course.
    ['CREATIVITAT', 'PINTURA A L’OLI (Dj 18.30h)', 'arts-i-manualitats'],
    ['TROBA’T', 'IMPROVE YOUR ENGLISH', 'idiomes'],
    ['Expressió', 'Ball flamenc i àrab', 'dansa'],
    ['Persones Grans', 'Món digital: IA, núvol i seguretat', 'tecnologia'],
  ])(
    'classifies the mixed category %s by the title %s',
    (category, title, topic) => {
      expect(courseTopic({ category, title })).toBe(topic);
    },
  );

  // Zaragoza (Spanish categories and titles, 2026-27 civic-centre programme).
  it.each([
    ['Música', 'Sevillanas', 'dansa'],
    ['Música', 'Canto de jota', 'musica'],
    ['Deporte', 'Bailes Latinos', 'dansa'],
    ['Deporte', 'Zumba', 'activitat-fisica'],
    ['Desarrollo personal', 'Defensa personal', 'activitat-fisica'],
    ['Desarrollo personal', 'Gimnasia cerebral', 'benestar'],
    ['Formación', 'Clases español alfabetización', 'idiomes'],
    ['Formación', 'Escritura creativa', 'humanitats-i-ciencia'],
    ['Otros', 'Brecha digital I y II', 'tecnologia'],
    ['Otros', 'Ajedrez iniciación', 'altres'],
    ['Imagen y sonido', 'Fotografía creativa', 'fotografia-i-audiovisual'],
    ['Teatro y Artes Escénicas', 'Teatro para adultos', 'teatre'],
  ])('classifies Zaragoza %s / %s as %s', (category, title, topic) => {
    expect(courseTopic({ category, title })).toBe(topic);
  });

  // Real titles that had no matching rule, mostly Spanish ones without a category.
  it.each([
    ['CONOCER MADRID', 'humanitats-i-ciencia'],
    ['La hora del Cuento. B.P.M. Manuel Altolaguirre', 'humanitats-i-ciencia'],
    ['APRENDE A LEER UN CUADRO', 'humanitats-i-ciencia'],
    ['TAI CHI', 'activitat-fisica'],
    ['YOGUILATES', 'activitat-fisica'],
    ['BODY BALANCE', 'activitat-fisica'],
    ['ACUARELA', 'arts-i-manualitats'],
    ['ENCAJE DE BOLILLOS', 'arts-i-manualitats'],
    ['Cosim juntes, teixim barri - G1', 'arts-i-manualitats'],
    ['Taller de fanalets', 'arts-i-manualitats'],
    ['TECLADO ELECTRÓNICO INDIVIDUAL', 'musica'],
    ['INICIACIÓN AL CANTO', 'musica'],
    ['CATA DE VINOS', 'cuina'],
    ['TAST DE VI A CEGUES TV01', 'cuina'],
    ['INTRODUCCIÓN A LA INTELIGENCIA ARTIFICIAL', 'tecnologia'],
    ['OFIMÁTICA', 'tecnologia'],
    ['TRATAMIENTO DE IMÁGENES. PHOTOSHOP', 'fotografia-i-audiovisual'],
    ['BALLEM SARDANES', 'dansa'],
    ['EL MÓN DELS AERIS EN FAMÍLIA', 'teatre'],
    ['TÉCNICAS DE RELAJACIÓN', 'benestar'],
    ['BONSÁIS', 'natura'],
    ['PORTUGUÉS', 'idiomes'],
  ])('classifies the title %s as %s', (title, topic) => {
    expect(courseTopic({ category: null, title })).toBe(topic);
  });

  // Keywords that used to match inside an unrelated word or phrase.
  it.each([
    ['ESCULTURA', 'arts-i-manualitats'], // "cultur"
    ['AGRICULTURA ECOLÓGICA Y HUERTOS URBANOS', 'natura'], // "cultur"
    ["Taller 'Espai de trobada: Sardanes'", 'dansa'], // "roba"
    ['INICIACIÓ A L’ACROBÀCIA', 'teatre'], // "roba"
    ["Taller 'Punt de trobada'", 'altres'], // "roba"
    ['HISTORIA DEL ARTE ESPAÑOL', 'humanitats-i-ciencia'], // "espanol"
    [
      'Reinterpreta la teva roba: mending i sashiko (brodat japonès)',
      'arts-i-manualitats',
    ],
  ])('does not misread %s', (title, topic) => {
    expect(courseTopic({ category: null, title })).toBe(topic);
  });

  it.each([
    'AJEDREZ',
    'Ajedrez entrenamiento y partidas',
    'MAGIA',
    "Taller 'Rummikub I'",
    'Refuerzo educativo',
    'ACTIVIDADES CREATIVAS',
  ])('leaves %s under Altres', (title) => {
    expect(courseTopic({ category: null, title })).toBe('altres');
  });

  it('falls back to Altres instead of guessing', () => {
    expect(courseTopic({ category: 'Recursos', title: 'Escacs' })).toBe(
      'altres',
    );
    expect(courseTopic({ category: 'NOVA CATEGORIA', title: 'Xyz' })).toBe(
      'altres',
    );
    expect(courseTopic({ category: null, title: 'Pilates' })).toBe(
      'activitat-fisica',
    );
  });

  it('accepts only topic ids as the category filter', () => {
    expect(parseFilters(new URLSearchParams('category=idiomes')).category).toBe(
      'idiomes',
    );
    for (const value of [
      'IDIOMES',
      'ESPAI FOTOGRÀFIC',
      "' OR 1=1 --",
      '__proto__',
    ])
      expect(() =>
        parseFilters(new URLSearchParams({ category: value })),
      ).toThrow('Invalid category');
  });

  it('labels every topic in both locales', () => {
    for (const topic of TOPICS)
      for (const locale of ['es', 'ca'] as const)
        expect(categoryLabel(topic, locale)).not.toBe(topic);
    expect(categoryLabel('fotografia-i-audiovisual', 'es')).toBe(
      'Fotografía y audiovisual',
    );
  });

  it('lists source categories missing from the reviewed tables', () => {
    expect(
      unmappedCategories(['IDIOMES', 'Idiomes', 'Monografics', 'NOVA', 'NOVA']),
    ).toEqual(['NOVA']);
  });

  it('reviews the categories reported in issue #198', () => {
    expect(
      unmappedCategories([
        'Ball de la Gent Gran.',
        'TALLERS / WORKSHOPS / PASSEJADES',
        'Tallers Comunitaris',
      ]),
    ).toEqual([]);
    const ball = { category: 'Ball de la Gent Gran.', title: 'CARNESTOLTES' };
    expect(courseTopic(ball)).toBe('dansa');
    expect(courseAudience(ball)).toBe('gent-gran');
    // Community workshops and the workshops/walks format mix subjects, so the
    // title decides.
    expect(
      courseTopic({
        category: 'Tallers Comunitaris',
        title: 'La Cuina de Baró',
      }),
    ).toBe('cuina');
    expect(
      courseTopic({
        category: 'Tallers Comunitaris',
        title: 'Petit Intercanvi - Dimarts',
      }),
    ).toBe('altres');
    expect(
      courseTopic({
        category: 'TALLERS / WORKSHOPS / PASSEJADES',
        title: 'ANIMALUSA - NETWORKING / SKETCHBOMB PER A CASA PORTUGUESA',
      }),
    ).toBe('altres');
  });

  it('reviews the categories reported in issue #180', () => {
    expect(
      unmappedCategories([
        'Entrades Auditori',
        'FARINERA MÚSICA',
        'Fabularum Locus',
      ]),
    ).toEqual([]);
    expect(
      courseTopic({ category: 'FARINERA MÚSICA', title: 'Taller obert' }),
    ).toBe('musica');
    // A family reading space whose own name says nothing the title rules match.
    const fabularum = { category: 'Fabularum Locus', title: 'Fabularum Locus' };
    expect(courseTopic(fabularum)).toBe('humanitats-i-ciencia');
    expect(courseAudience(fabularum)).toBe('families');
    // Auditorium tickets cover any kind of show, so the title decides.
    expect(
      courseTopic({ category: 'Entrades Auditori', title: 'Concert de piano' }),
    ).toBe('musica');
    expect(
      courseTopic({ category: 'Entrades Auditori', title: 'Obra de teatre' }),
    ).toBe('teatre');
  });

  it('reviews the categories reported in issue #175', () => {
    expect(
      unmappedCategories([
        'Creació Sonora',
        'Creació Visual',
        'Itineraris temàtics',
        'Tallers per a persones grans',
        'Temps de Dona',
        'Vivertimento!',
        'Xerrades',
      ]),
    ).toEqual([]);
    expect(
      courseAudience({
        category: 'Tallers per a persones grans',
        title: 'Mòbil',
      }),
    ).toBe('gent-gran');
    expect(courseAudience({ category: 'Temps de Dona', title: 'Cinema' })).toBe(
      'dones',
    );
    expect(courseTopic({ category: 'Xerrades', title: 'Ceràmica' })).toBe(
      'arts-i-manualitats',
    );
  });

  it('reviews the categories reported in issue #162', () => {
    const reported = [
      'AVÍS - ULTIMS SEMINARIS - ITINERARIS OD26',
      'BALLS DE SALÓ O BALLS TRADICIONALS',
      'Creatius',
      'Cultura i Coneixement',
      'DIVERSOS',
      'Dissabtes de ciència familiar',
      'Els més populars',
      'Especials 8M',
      'Espectacles familiars',
      'FARINERA AMB EL TEU NADÓ',
      'FARINERA ARTS ESCÈNIQUES',
      'FARINERA DANSA',
      'INTENSIUS ADULTS',
      'INTENSIUS INFANTILS',
      'INTENSIUS JOVE',
      'Itineraris culturals',
      'Llengua',
      'MEMÒRIA I SALUT',
      'PATI DE BUTAQUES',
      'PORTES OBERTES',
      'SALUT I QUALITAT DE VIDA',
      'SETMANA 7 - Festival de la ciència',
      'TALLERS DE VOLUNTARIS 2026-2027',
      'Tallers Infantils i familiars',
      'Tallers per a gent gran',
      'Tecnològics',
      'VINE A SABER-NE MÉS',
    ];
    expect(unmappedCategories(reported)).toEqual([]);
    expect(
      courseTopic({ category: 'FARINERA DANSA', title: 'Taller obert' }),
    ).toBe('dansa');
    expect(courseTopic({ category: 'Llengua', title: 'Nivell B1' })).toBe(
      'idiomes',
    );
    // Programme and format categories leave the topic to the title.
    expect(
      courseTopic({ category: 'PORTES OBERTES', title: 'Ioga suau' }),
    ).toBe('activitat-fisica');
    expect(
      courseTopic({ category: 'INTENSIUS ADULTS', title: 'Ceràmica' }),
    ).toBe('arts-i-manualitats');
    expect(
      courseAudience({
        category: 'Dissabtes de ciència familiar',
        title: 'Experiments',
      }),
    ).toBe('families');
    expect(
      courseAudience({ category: 'INTENSIUS JOVE', title: 'Teatre' }),
    ).toBe('infants-i-joves');
    expect(
      courseAudience({ category: 'Tallers per a gent gran', title: 'Mòbil' }),
    ).toBe('gent-gran');
    expect(
      courseAudience({ category: 'Especials 8M', title: 'Cinema' }),
    ).toBeNull();
  });

  it('reviews the categories reported in issue #146', () => {
    expect(
      unmappedCategories([
        'ART I EXPRESSIÓ',
        'FAMILIAR',
        'INFANTIL',
        'SOSTENIBILITAT, RECICLATGE I MEDI AMBIENT',
        'TALLERS EN FAMILIA',
      ]),
    ).toEqual([]);
    expect(
      courseTopic({
        category: 'SOSTENIBILITAT, RECICLATGE I MEDI AMBIENT',
        title: 'Hort urbà',
      }),
    ).toBe('natura');
    expect(
      courseAudience({ category: 'TALLERS EN FAMILIA', title: 'Titelles' }),
    ).toBe('families');
    expect(courseAudience({ category: 'INFANTIL', title: 'Contes' })).toBe(
      'infants-i-joves',
    );
  });

  it('reviews the categories reported in issue #136', () => {
    expect(
      unmappedCategories([
        "ACTIVITATS A L'AIRE LLIURE",
        'ACTIVITATS EN FAMÍLIA',
        'ARTS I ARTESANIES',
        'BALLS I DANCES',
        'BENESTAR EMOCIONAL',
        "ESPAI D'INFORMÀTICA",
        'EXPRESSIO PLASTICA',
        'HUMAN. I CIENC. SOC.',
        'INFORM. I COMUNIC.',
        'MUSICALS',
        'PROJECCIONS DE CINEMA',
        'RACO INF. I JUV.',
        'SALUT I CREIX. PERS.',
        'TALLERS DE MÚSICA CLÀSSICA',
        'TALLERS DE TARDOR 26',
        'Tallers infantils',
        "Tallers nous d'hivern",
      ]),
    ).toEqual([]);
    expect(
      courseTopic({ category: 'BALLS I DANCES', title: 'Sevillanes' }),
    ).toBe('dansa');
    expect(
      courseAudience({ category: 'RACO INF. I JUV.', title: 'Jocs de taula' }),
    ).toBe('infants-i-joves');
  });
});

describe('course audiences', () => {
  it.each([
    ['Activitats familiars', 'Tarda de jocs', 'families'],
    [
      'INFANTILS i JUVENILS',
      'CERÀMICA INFANTIL (de 9 a 12 anys)',
      'infants-i-joves',
    ],
    ['Persones Grans', 'Memòria (Grup F)', 'gent-gran'],
    ['Música', 'Música en família', 'families'],
    [
      'Benestar personal',
      'IOGA SUAU PER A GENT GRAN - dones Raval +65',
      'gent-gran',
    ],
    ['Danses', 'Dancehall (curs subvencionat per a joves)', 'infants-i-joves'],
    [
      'Cos i moviment',
      'Moviment Conscient per a Dones Majors de 40 Anys',
      'dones',
    ],
    ['Habilitats i competències', 'Genealogia i història familiar', null],
    ['COR', 'COR JOVE B', null],
    ['DONA', 'IOGA RESTAURADOR', 'dones'],
    ['Espai Dona', "EL VENTRE DE LES DEESES D'EGIPTE", 'dones'],
    ['COS', 'Ioga per a la Dona - NOU', 'dones'],
    ['Salut i esport', 'Autodefensa feminista', 'dones'],
    ['Art i creació', 'Dones que pinten flors (Dimarts 17 h)', null],
    ['Deporte', 'Zumba senior', 'gent-gran'],
    ['Música', 'Baile para mujeres', 'dones'],
    ['Idiomas', 'Inglés para niños', 'infants-i-joves'],
    ['Otros', 'Talleres educativos familiares', 'families'],
    ['Deporte', 'Defensa personal joven', 'infants-i-joves'],
  ])('reads %s / %s as %s', (category, title, audience) => {
    expect(courseAudience({ category, title })).toBe(audience);
  });

  it('validates the audience filter', () => {
    expect(
      parseFilters(new URLSearchParams('audience=gent-gran')).audience,
    ).toBe('gent-gran');
    expect(() => parseFilters(new URLSearchParams('audience=adults'))).toThrow(
      'Invalid audience filter',
    );
  });
});
