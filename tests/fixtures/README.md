# Fixture provenance

`miram-pati-llimona-cancelled.html` contains minimal excerpts of real activities
`5036` and `5038`, fetched on 2026-11-07 from:

https://patillimona.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=1&t=AC&f=11

The source titles explicitly use `CANCEL·LADA` and `CANCEL.LAT`, and both prices
are `Gratuït`. Descriptions and session contents were removed. The existing FAB Casa
del Mig fixture preserves activity `674` with its explicit description notice
`ACTIVITAT ANUL·LADA TEMPORALMENT FINS A NOU AVÍS` and nonzero source price; the same
notice was verified live on 2026-11-07 for `674` and `666`. E2E changes dates only in
isolated test state. These fixtures do not assert current availability.

`alicante-aula-abierta-chalet.html` and `alicante-aula-abierta-juan-xxiii.html` are trimmed copies of the public listing pages for classrooms 301 and 402, fetched on 2026-11-09 (scripts, styles and comments removed; only the classroom header, filter form and a few courses kept):

https://w3.alicante.es/cultura/aula-abierta/consulta-cursos.php?aula=301
https://w3.alicante.es/cultura/aula-abierta/consulta-cursos.php?aula=402

The first contains two different courses sharing the same `data-codigo` within one specialty; the second contains an explicitly free ("Gratuito") course. Tests mutate them in memory for malformed dates and missing identities. They document past content, not current availability, and the Ayuntamiento's reuse permission is still pending (see `docs/data-sources.md`).

`tarragona-*.html` are trimmed excerpts of public Tarragona civic-centre pages fetched on 2026-11-10: the stable index (`tarragona-index.html`, links only), the autumn 2026 monogràfics catalogue (`tarragona-catalogue.html`, category links), the arts category (`tarragona-category-arts.html`, activity links), and two activity pages on `inscripcions.tarragona.cat` (`tarragona-activity-paid.html`: "TALLER D’AQUAREL·LA", Bonavista; `tarragona-activity-free.html`: "ALIADES +: ENTRENAMENT FÍSIC", Sant Pere i Sant Pau). Scripts, styles and unrelated markup were removed; the real structured data and detail blocks are kept. They document past content, not current availability, and the Ajuntament's reuse permission is still pending (see `docs/data-sources.md`).

`miram-casa-elizalde-empty.html` is the Casa Elizalde course listing as served on 2026-11-09 (scripts and styles removed), when it published no courses or workshops and its navigation offered only the `CE` shows-and-talks type:

https://casaelizalde.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=56&t=AC

It has the page structure but no activity cards, and exercises the `mayBeEmpty` path. It documents a past state, not current availability.

`miram-sant-andreu-languages.html` is an excerpt of the public language-category listing fetched on 2026-11-05:

https://santandreu.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=22&t=AC&f=ID

It preserves the actual course markup and four external IDs (1725, 1723, 1724, 1726). Contact/footer content and unrelated scripts were excluded. It is a historical source fixture, not a claim of current availability. Source prose appears only in this isolated test artifact and is not published by the application or imported as descriptions.

Tests mutate this saved fixture in memory to exercise missing IDs, malformed prices, and pagination. These mutations are synthetic test cases, not verified source variants.

`miram-can-baste-languages.html` contains two actual course cards (IDs 3825 and 3824) from the public Can Basté language listing, retrieved on 2026-11-06. The excerpt was serialized with Cheerio, preserving course values but normalizing HTML syntax:

https://canbaste.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=30&t=AC&f=07

Browser tests seed synthetic future dates and extra records in `.wrangler/e2e-state`, served only by the isolated test server on port 4322. They never seed `.wrangler/state`, which holds the app's real browsing data.

`miram-pati-llimona-cinema.html` contains actual course `5005` from Pati Llimona's public CINEMA listing, retrieved 2026-11-06:

https://patillimona.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=1&t=AC&f=2

`miram-pati-llimona-pagination.html` contains one actual photography course, its whitespace-padded heading, and the original unstyled anchors for pages 1–3, from the same host's `f=1` listing. Both excerpts were serialized with Cheerio; contact details, scripts, and unrelated content were removed. E2E dates are changed only in isolated test state.

`miram-golferichs-photography.html` and `miram-golferichs-cooking.html` are one-card excerpts from the public Golferichs listings, retrieved on 2026-11-06:

- https://golferichs.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=29&t=AC&f=XX — photography course `7350`.
- https://golferichs.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=29&t=AC&f=CU — cooking course `7284`.

They preserve the original category heading, category selector, and course markup, serialized with Cheerio. Scripts, contact details, and unrelated cards were removed; trailing whitespace was stripped. Browser fixtures change dates only in isolated E2E state.

## Seven-centre expansion (2026-11-06)

These are minimal real course-card excerpts from the approved Miram registration hosts, serialized with Cheerio. Contact details, scripts, and unrelated content were removed. Original course values are preserved; whitespace and HTML syntax were normalized.

| Fixture                            | Host / category                                     | External ID |
| ---------------------------------- | --------------------------------------------------- | ----------- |
| `miram-casa-elizalde.html`         | `casaelizalde.inscripcionscc.com`, `c=56&t=AC&f=H2` | 10051       |
| `miram-albareda-music-first.html`  | `albareda.inscripcionscc.com`, `c=13&t=AC&f=02`     | 2264        |
| `miram-albareda-music-next.html`   | Same category, `p=1`                                | 2267        |
| `miram-sortidor-family.html`       | `elsortidor.inscripcionscc.com`, `c=27&t=AC&f=TI`   | 3412        |
| `miram-vil-la-urania.html`         | `vil-laurania.inscripcionscc.com`, `c=49&t=AC&f=AC` | 8583        |
| `miram-urgell.html`                | `ccurgell.inscripcionscc.com`, `c=10&t=AC&f=H`      | 6864        |
| `miram-fab-casa-del-rellotge.html` | `fabcasadelmig.miram.cloud`, `c=9903&t=CR&f=01`     | 675         |
| `miram-fab-casa-del-mig.html`      | Same host, `c=9903&t=CM&f=01`                       | 674         |

All roots use HTTPS and `/MiramModular/buscador/buscador.jsp?g=1&...`. The Albareda excerpts retain reduced pagination anchors illustrating the real zero-indexed URLs: default/`p=0` versus distinct `p=1` records.

`miram-urania-unpublished.html` preserves the actual advance-preview card on `f=HU&p=1` titled “Què hi pintem, les dones? Una nova mirada a la història de l'art”. It has no edition ID/date and explicitly announces future registration; it is excluded, not assigned a fabricated identity. It is a parser-regression fixture, not an imported edition.

Browser fixtures change dates to 2099 only inside isolated E2E state. Real browsing data was loaded from separately verified source snapshots, never these test fixtures.

`miram-fort-pienc-languages.html` is a one-card excerpt of course `4343` ("Iniciació a la llengua i la cultura xineses") from the public Fort Pienc language listing, retrieved on 2026-11-08:

https://fortpienc.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=5&t=AC&f=ID

It preserves the category heading, selector, schedule, date range and base price, serialized with Cheerio. The description, instructor line, concession prices, session calendar contents, image and contact details were removed; an empty element keeps the original `accordion4343` activity identifier. It is a parser fixture, not a claim of current availability.

`miram-barceloneta-circus.html` (course `4427`), `miram-can-castello-dance.html` (course `1930`) and `miram-baro-de-viver-single-session.html` (service `2302`) are one-card excerpts retrieved on 2026-11-08 from:

- https://civicbarceloneta.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=51&t=AC&f=01
- https://cancastello.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=32&t=AC&f=04
- https://barodeviver.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=14&t=AC&f=01

They keep the category heading, selector, schedule, date range, space and base price, serialized with Cheerio. Descriptions, instructors, concession prices, images and session calendars were removed; the first two keep an empty element with the original `accordion` identifier. The Baró de Viver card is a single-session free childcare service with no session accordion: its identifier comes from the registration form's hidden `activitat` input, and its date has no year, so it is parsed with null dates (and excluded in configuration because it is not a course).

`miram-fort-pienc-root.html` is an excerpt of the public Fort Pienc registration home page, retrieved on 2026-11-08, for the centre probe tests: the page title, the navigation entries (activity types and categories) and the footer name and address block (the footer's phone and email lines are not asserted or reported). Scripts and unrelated markup were removed.

`miram-vallvidrera-full-without-id.html` was retrieved on 2026-11-10 from:

https://ccvazquezmontalban.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=43&t=AC&f=IN

It keeps the category heading, selector and two cards serialized with Cheerio: course `1603` ("Reforç educatiu", with an empty element keeping its `accordion1603` identifier) and a full single-session "Teatre" card whose footer reads "Places exhaurides…" and which has no accordion, registration form or date range. Descriptions, instructors, images and session calendars were removed. It is a parser fixture for skipping identifier-less full cards, not a claim of current availability.

`zaragoza-programmes.json` is the Zaragoza events API's programme list filtered by `title==*Centros*` (ids and titles only), and `zaragoza-universidad.json` eleven of the 67 events of the 2026-27 civic-centre programme at Centro Cívico Universidad (`idLugar=2119`), both fetched on 2026-11-12 from https://www.zaragoza.es/sede/servicio/. Organiser contacts (everything but the organiser's id and name), registration contacts, images and other unused fields were removed and `totalCount` set to the kept events; the course values are unchanged. The excerpt includes a rehearsal, a meeting and a members' day (left out by the adapter), session notes, multi-session courses and dance classes under "Música" and "Deporte". Tests mutate it in memory for malformed values. It documents past content, not current availability.

`malaga-agenda.csv` is an excerpt of Málaga's open dataset "Agenda 2026" (CC BY-SA 4.0), fetched on 2026-11-14 from https://datosabiertos.malaga.eu/recursos/cultura/agenda/2026.csv. It keeps the header and every row of five activities, byte for byte, except that two instructor names were removed from descriptions. Rows without individual staff email addresses were chosen. It covers a library poetry workshop (`149694`, one session of a weekly series, with equal start and end dates), a children's chess workshop listed twice under two specialties (`149701`), an online employment course (`148583`, with registration dates in `06-JUL-26` form), a museum family workshop (`149705`) and a non-course show listed under two categories with HTML in its title (`149545`). It documents past content, not current availability; `tests/unit/malaga.test.ts` uses it.

`gijon-eventos.json` is an excerpt of Gijón's open dataset "Eventos" (CC BY 4.0), fetched on 2027-01-02 from https://opendata.gijon.es/descargar.php?id=728&tipo=JSON. It keeps every row and field of seven events: an untyped family workshop (`44774`), a workshop with two sessions (`44190`), a course over several days (`26125`), two workshops without an end time (`44922`, `45021`), a theatre show typed "Formación" (`44656`) and an enrolment notice (`36934`). The rows were re-indented. `tests/unit/gijon.test.ts` uses it.

`cartagena-cursos.csv` is an excerpt of Cartagena's open dataset "Cursos y Talleres" (CC BY 3.0), fetched on 2027-01-02 from https://www.cartagena.es/api/cursos_talleres/csv.asp, in Windows-1252 as published. It keeps the header and six rows: three Universidad Popular courses whose pages name a venue (`1795` free, `1719` with enrolment and monthly fees, `1693` held at a neighbourhood association), one whose link is broken (`1809`), one that had ended, and an employment course by another department (`1665`, with its notes emptied). It documents past content, not current availability; `tests/unit/cartagena.test.ts` and the E2E seed use it.

`barcelona-agenda.csv` is an excerpt of the urban-open-courses-data copy of Barcelona's open dataset "agenda-diaria" (`opendatabcn_agenda-ampliada-csv.csv`, CC BY 4.0), downloaded on 2026-11-24. It keeps the header and every row of six events in UTF-16LE with a BOM and CRLF rows, as published. Columns the adapter does not read (descriptions, contacts, images, filter ids) were emptied and the rows rewritten with minimal quoting. It covers a course whose timetable has a weekday spanning four rows (`99400761536`, Torre de la Sagrera), a free one-day workshop (`99400746347`), an event at a casal and a park (`99400746801`), a monthly fee with a blank place on some rows (`99400742722`), a price range (`99400784067`) and a museum activity without an end date (`99400705101`). It documents past content, not current availability; `tests/unit/barcelona-agenda.test.ts` and the E2E seed use it.

`diba-biblioteques-garraf.json` is an excerpt of the Diputació de Barcelona's open dataset "Biblioteques i bibliobusos: agenda d'activitats" (`actesbiblioteques_ca`, CC BY 4.0), fetched on 2026-11-29 from https://do.diba.cat/api/dataset/actesbiblioteques_ca/format/json/camp-rel_comarca/17 (two pages). It keeps the dataset metadata and every Garraf event ending on or after 2026-11-01 (83), plus two earlier workshops, with `entitats` set to the kept events. Event and town-hall phone numbers, emails and fax numbers were blanked; everything else is as published. It covers workshops for children, families and adults at four municipalities' libraries, storytimes, talks and exhibitions (left out by the adapter), and Vilanova events without a library. It documents past content, not current availability; `tests/unit/diba-biblioteques.test.ts` and the E2E seed use it. `downloaded_at` was added on 2027-01-01 to match the nightly copy the adapter reads.

`miram-can-baste-empty-category.html` is Can Basté's "Tallers Culturals (ALTRES)" category page (`f=14`) as served on 2026-11-29 (scripts and styles removed, the centre's two email addresses blanked), when the centre's listing linked it but it had no activity cards. It failed scheduled ingestion #60 as an empty listing; `tests/unit/miram.test.ts` uses it to check that an empty category page is skipped while an empty centre listing still fails.

`madrid-agenda.json` contains seven real events from Madrid's 100-day agenda (CC BY 4.0, "Origen de los datos: Ayuntamiento de Madrid"), downloaded on 2026-12-28, without descriptions, addresses or organisers. `dataset`, `last_modified` and `downloaded_at` were added on 2027-01-01 to match the nightly copy the adapter reads:

https://datos.madrid.es/dataset/206974-0-agenda-eventos-culturales-100

It includes a Monday activity marked for all seven days, a malformed excluded day ("/6/2027"), a reading club and an event without a facility. It documents past content, not current availability.
