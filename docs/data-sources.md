# Data source research

Research dates: 2026-11-05–06. Live results can change.

## Approved local research source: Miram / Centre Cívic Sant Andreu

- Official institution: https://ajuntament.barcelona.cat/ccivics/santandreu
- Public registration listing: https://santandreu.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=22&t=AC
- Platform: Miram Modular, shared with other civic centres.
- Institution configuration: the `cc-sant-andreu` record in `data/centres/es/barcelona.json`.
- Access: public HTML; no authentication, browser automation, or access-control bypass.
- `https://santandreu.inscripcionscc.com/robots.txt` returned HTTP 404. The adapter rechecks this before every import; any newly present policy blocks ingestion pending review.
- The official institution website links directly to this registration host. The listing footer confirms the institution address.
- Live verification fetched the category index and six course categories, producing 22 distinct activity IDs with titles, dates, base prices, and schedule text. A four-record language-category excerpt is saved in `tests/fixtures/miram-sant-andreu-languages.html`.
- Category links are discovered, not hardcoded. The initial pagination selector missed plain numbered anchors; the corrected adapter supports those alongside `.pagination` and `rel=next`. The complete 2026-11-06 refresh returned 37 editions.
- No public structured API/feed was established for this host during research. HTML is the verified fallback; no private endpoints were probed.

No blanket redistribution license was established for registration-site content. This milestone limits extraction to course facts and attribution, excluding descriptions, images, instructor biographies, and contact details. Review reuse terms with the maintainer before public publication or expanding collection. An absent robots file does not establish a reuse license.

Availability and course language remain unknown. Prices refer to the explicitly labelled base price; concessions and materials supplements are not represented. Listings must not be advertised as confirmed available, free when unpriced, or translated. Some observed weekday summaries and individual session dates disagree. We preserve the summary verbatim and do not generate recurring sessions or resolve those contradictions by inference.

## Centre Cívic Can Basté

Verified on 2026-11-06:

- Official centre: https://www.canbaste.com/
- Registration: https://canbaste.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=30&t=AC
- Address: Pg. de Fabra i Puig, 274, 08031 Barcelona, confirmed on the official site.
- `robots.txt` returned 404; the existing adapter's per-run check applies.
- The shared Miram adapter fetched and persisted **29 course editions** across nine course categories.
- The `ALTRES` category (code `14`) includes concerts and is explicitly excluded in institution configuration.
- A two-record excerpt of the real language listing is saved in `tests/fixtures/miram-can-baste-languages.html` and tested with the shared parser.
- The metadata-only, attribution, unknown-field, and pre-publication reuse-review limitations documented above also apply here. Descriptions and images are not published.

The initial 29-edition Can Basté import missed plain pagination links. The corrected 2026-11-06 cloud refresh returned 99 editions. Its photography category alone has six numbered pages; the adapter allows at most 60 pages per source, with the existing 1,000-record bound and sequential rate limiting.

## Centre Cívic Pati Llimona

Verified on 2026-11-06:

- Official centre: https://patillimona.net/
- Official seasonal programme linking to registration: https://patillimona.net/tallers-de-tardor-2026/
- Registration: https://patillimona.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=1&t=AC
- Address: C/ del Regomir, 3, 08002 Barcelona, confirmed by the official centre and listing footer.
- `robots.txt` returned 404; the existing per-run policy check applies.
- The shared adapter fetched and persisted **56 course editions** across nine categories, including photography and cinema workshops.
- Reviewed external IDs `5036` and `5038` explicitly indicate cancellation. As of issue #13, they are retained and labelled on the next successful import; `5088` remains excluded as a film screening.
- Minimal real fixtures cover cinema course `5005` and the photography category's plain numbered pagination links. Whitespace around category headings is normalized.
- The same metadata-only collection and source reuse limitations above apply. Stock photography in the interface is separately licensed and is not scraped from course providers.

## Centre Cívic Casa Golferichs

Verified on 2026-11-06:

- Requested listing: https://golferichs.inscripcionscc.com/MiramModular/buscador/buscador.jsp
- Official centre programme: https://www.golferichs.org/cursos-i-tallers/ links directly to this registration host.
- Canonical course root: https://golferichs.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=29&t=AC
- Institution address: Gran Via de les Corts Catalanes, 491, 08015 Barcelona, confirmed on the official site and registration footer.
- Registration `robots.txt` returned 404. The existing adapter rechecks before each import.
- The unchanged shared Miram adapter validated **113 distinct course editions** over 40 pages within the existing 60-page/1,000-record bounds. The seven course categories are Ciències i humanitats, Cuina, Recursos, Creativitat, Expressió, Salut, and Espai de fotografia F. Català-Roca.
- Course scope is explicitly `g=1&c=29&t=AC`; the separate shows/conferences group is not crawled.
- Minimal real fixtures cover photography `7350` and cooking `7284`, including prices, local dates, and original mixed-case category values.
- Its categories are mapped to the public topics in `data/categories.json` (ADR 0009); mixed ones such as Creativitat and Recursos are classified by title.
- The existing metadata-only collection, unknown availability/language, base-price/supplement, and reuse-review limitations also apply. No provider descriptions or photographs are published.

Cloud D1 holds 305 editions and 305 source records across the four imported centres. Discovery omits expired editions; course availability remains unconfirmed.

## Additional Miram sources — verified 2026-11-06

| Centre                | Source ID suffix        | Editions | Verified registration root                                                               |
| --------------------- | ----------------------- | -------: | ---------------------------------------------------------------------------------------- |
| La Casa Elizalde      | `casa-elizalde`         |      195 | https://casaelizalde.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=56&t=AC |
| Albareda              | `albareda`              |       27 | https://albareda.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=13&t=AC     |
| El Sortidor           | `el-sortidor`           |       50 | https://elsortidor.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=27&t=AC   |
| Vil·la Urània         | `vil-la-urania`         |      133 | https://vil-laurania.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=49&t=AC |
| Urgell                | `urgell`                |       42 | https://ccurgell.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=10&t=AC     |
| FAB Casa del Rellotge | `fab-casa-del-rellotge` |       14 | https://fabcasadelmig.miram.cloud/MiramModular/buscador/buscador.jsp?g=1&c=9903&t=CR     |
| FAB Casa del Mig      | `fab-casa-del-mig`      |       11 | https://fabcasadelmig.miram.cloud/MiramModular/buscador/buscador.jsp?g=1&c=9903&t=CM     |

All seven registration hosts returned 404 for `robots.txt`; the adapter rechecks before each live run. Official programme links, public municipal listings, and registration footers were used to establish institution identity and addresses. The same metadata-only collection, unknown availability/language, base-price/supplement, and reuse-review limitations above apply.

Casa Elizalde's main website still disallows general crawlers. Its officially linked `casaelizalde.inscripcionscc.com` host has a separate policy and provides the imported records; the blocked WordPress REST API is not used. On 2026-11-09 the course catalogue (`AC`) was empty and only shows and talks (`CE`, out of scope) were offered, so the centre is marked `mayBeEmpty`. Category `CO` is explicitly online-only and excluded. “Balls en línia” in the expression category is line dancing and is retained; online delivery is not inferred from that phrase.

El Sortidor category `TC` contains a musical show and is excluded; its family cooking workshop is included with its explicitly stated free price and single local date. Vil·la Urània exposes an advance-preview card with no stable edition identifier or dates, labelled with a future registration-opening notice. It is reported and omitted; no identity or schedule is invented. Urgell's uppercase headings and all new equivalent categories use the public category map.

The two FAB sources share `c=9903` and a host but use different activity types (`CR` versus `CM`) and separate institution/source IDs. Casa del Mig's meetups/talks category `02` is excluded. The user-supplied Miram URLs replace the former Casa del Rellotge official-link-only integration; its blocked main-site calendar remains unused.

The complete batch was assembled from real pages captured during manual live verification, with only missing pages fetched during subsequent parser validation. This avoided repeatedly fetching the same provider pages while resolving pagination and preview markup. Validated snapshots went through the authoritative ingestion runner for local and cloud persistence. They are not test fixtures or data-only SQL replays.

Cloud and local D1 each contain **777 editions with source records across 11 centres** after this batch (Fort Pienc was added later). Counts include expired editions; discovery omits those. The first four sources retain their earlier first-seen history. No fictional courses or inferred availability are published.

## Centre Cívic Ateneu Fort Pienc

Verified on 2026-11-08:

- Municipal entry: https://ajuntament.barcelona.cat/centrescivics/es/centre-civic/centre-civic-ateneu-fort-pienc, which links the official website https://www.fortpienc.org/.
- Registration: https://fortpienc.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=5&t=AC (linked from the official site; platform: Miram, the same shared adapter as the other centres).
- Address: Plaça Fort Pienc, 4-5, 08013 Barcelona, confirmed in the registration footer. Phone, email and coordinates come from the municipal guide entry https://guia.barcelona.cat/ca/detall/centre-civic-ateneu-fort-pienc_99043134828.html (`loadmapdetall` configuration; the phone matches the registration footer). `guia.barcelona.cat/robots.txt` sets a 10-second crawl delay and does not disallow the detail page.
- `fortpienc.inscripcionscc.com/robots.txt` returned 404; the adapter rechecks it on every run. The centre's own website `www.fortpienc.org` has `User-agent: *`, `Disallow: /` and `Crawl-delay: 300`. UrbanLabs does not collect from it. Its home page was fetched once, before that policy had been read, only to find the registration link; nothing else on that host was requested.
- The adapter, validation and normalization are unchanged; only the `cc-fort-pienc` registry record was added. The registration host offers three activity types: `AC` (Tallers Culturals, the course catalogue, seven categories), `BI` (itineraries) and `CE` (shows and talks). Only `AC` is configured; the adapter never follows links to other types.
- A live `source:verify` run on 2026-11-08 validated **62 course editions** without persistence. A one-card excerpt of the language listing is saved in `tests/fixtures/miram-fort-pienc-languages.html`.
- The same metadata-only collection, unknown availability/language, base-price (concession prices are not represented) and reuse-review limitations described above apply. Production ingestion is a separate, explicitly approved operation and has not been run.

## Centre Cívic Barceloneta, Baró de Viver and Can Castelló

Verified on 2026-11-08 on the shared Miram adapter:

| Centre                     | Source ID             | Editions | Verified registration root                                                                   |
| -------------------------- | --------------------- | -------: | -------------------------------------------------------------------------------------------- |
| Centre Cívic Barceloneta   | `miram-barceloneta`   |       72 | https://civicbarceloneta.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=51&t=AC |
| Centre Cívic Baró de Viver | `miram-baro-de-viver` |        5 | https://barodeviver.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=14&t=AC      |
| Centre Cívic Can Castelló  | `miram-can-castello`  |       21 | https://cancastello.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=32&t=AC      |

- Editions are the result of a live `source:verify`-style run without persistence on 2026-11-08 (Baró de Viver: 8 parsed cards, 3 excluded). Production ingestion has not been run.
- Registration hosts were found through municipal programme documents; each returned HTTP 404 for `robots.txt` (rechecked by the adapter on every run) and each footer names the centre and street address. The official municipal pages are `https://ajuntament.barcelona.cat/ccivics/barceloneta`, `/barodeviver` and `/cancastello`. Phone numbers, emails (where the municipal sources agree) and coordinates come from each centre's `guia.barcelona.cat` entry, respecting its 10-second crawl delay. Can Castelló's email is omitted because the municipal pages disagree.
- Each host also exposes a `CE` type (shows and talks) that is not followed; only `t=AC` (Tallers Culturals) is configured.
- Barceloneta's first category is the neighbourhood-programme label `#FEMBARRI`; it is kept verbatim. Prices of 0 are the explicit base price `Gratuït` or free programmes, not inferred.
- Baró de Viver lists three free childcare services ("Temps de dona: Acollida", IDs `2300`–`2302`) for another workshop's participants. They are single-session cards without the usual session accordion and without a year in their date. The adapter now falls back to the registration form's `activitat` identifier for such cards, keeping dates `null`, and configuration excludes these three IDs because they are not courses.
- The same metadata-only collection, unknown availability/language, base-price and reuse-review limitations described above apply.

## Centre Cívic La Sedeta, Navas, Parc Sandaru and Pere Pruna

Verified on 2026-11-10 on the shared Miram adapter:

| Centre                    | Source ID            | Editions | Verified registration root                                                                 |
| ------------------------- | -------------------- | -------: | ------------------------------------------------------------------------------------------ |
| Centre Cívic La Sedeta    | `miram-la-sedeta`    |       73 | https://cursoslasedeta.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=25&t=AC |
| Centre Cívic Navas        | `miram-navas`        |      151 | https://ccnavas.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=4&t=AC         |
| Centre Cívic Parc Sandaru | `miram-parc-sandaru` |       26 | https://sandaru.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=38&t=AC        |
| Centre Cívic Pere Pruna   | `miram-pere-pruna`   |       14 | https://ccperepruna.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=41&t=AC    |

- Editions come from a live `centre:probe --full` crawl without persistence; every record validated, none lacks a start date or price. Production ingestion is a separate, explicitly approved operation.
- The official municipal pages (`https://ajuntament.barcelona.cat/ccivics/lasedeta`, `/navas`, `/parcsandaru`, `/perepruna`) do not link the registration host, so the hosts were found through municipal programme documents and search results, then confirmed by each host's footer (centre name and street address). Each host returned HTTP 404 for `robots.txt`; the adapter rechecks it on every run.
- Phone numbers, addresses and coordinates come from each centre's `guia.barcelona.cat` entry (`loadmapdetall` configuration), respecting its 10-second crawl delay. Postcodes come from the registration footers. Navas is the exception: the guide gives Carrer de Las Navas de Tolosa, 312, while the registration footer prints Ptge. Doctor Torent, 1, 08027, so its postcode is omitted rather than guessed.
- Each host also exposes other types (`CE` shows and talks, and at Pere Pruna `BI` itineraries) that are not followed; only `t=AC` is configured. At Navas the `ITINERARIS` category (guided city walks with dates and prices) is part of `AC` and is kept. "Balls en línia" at La Sedeta is line dancing and is retained, as at Casa Elizalde. No exclusions were needed.
- Emails are omitted because the registration and municipal pages were not cross-checked.
- The same metadata-only collection, unknown availability/language, base-price and reuse-review limitations described above apply.

## Centre Cívic Trinitat Vella, Vallvidrera Vázquez Montalbán, Vil·la Florida, Zona Nord and Centre Cultural La Farinera del Clot

Verified on 2026-11-10 on the shared Miram adapter:

| Centre                                     | Source ID                             | Editions | Verified registration root                                                                     |
| ------------------------------------------ | ------------------------------------- | -------: | ---------------------------------------------------------------------------------------------- |
| Centre Cívic Trinitat Vella                | `miram-trinitat-vella`                |       22 | https://trinitatvella.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=42&t=AC      |
| Centre Cívic Vallvidrera Vázquez Montalbán | `miram-vallvidrera-vazquez-montalban` |       46 | https://ccvazquezmontalban.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=43&t=AC |
| Centre Cívic Vil·la Florida                | `miram-vil-la-florida`                |        9 | https://vflorida.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=50&t=AC           |
| Centre Cívic Zona Nord                     | `miram-zona-nord`                     |       36 | https://cczonanord.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=18&t=AC         |
| Centre Cultural La Farinera del Clot       | `miram-la-farinera-del-clot`          |       12 | https://lafarinera.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=20&t=AC         |

- Edition counts come from a live `centre:probe --full` crawl without persistence, after exclusions; every record validated. Only Trinitat Vella's "Rebosteria de tardor" lacks a start date (kept `null`); no record lacks a price. Production ingestion is a separate, explicitly approved operation.
- The official municipal pages do not link the registration hosts. The hosts were found by their `inscripcionscc.com` names and confirmed by each host's page title and footer (centre name and street address). Each host returned HTTP 404 for `robots.txt`; the adapter rechecks it on every run.
- Phone numbers, addresses and coordinates come from each centre's `guia.barcelona.cat` entry (`loadmapdetall` configuration), respecting its 10-second crawl delay. Postcodes come from the registration footers. La Farinera's official website is `farinera.org`, as listed in the guide; the others use their `ajuntament.barcelona.cat/ccivics/…` page.
- Full single-session cards at Trinitat Vella, Vallvidrera and Vil·la Florida carry neither a session accordion nor a registration form, so they expose no activity ID (and usually no dates). The adapter now skips such cards only when the footer says "Places exhaurides" or "En aquests moments no queden places online per aquesta activitat.", logging `ingestion_full_without_id_skipped`; any other identifier-less card still stops ingestion. A course seen earlier with an ID simply stops being refreshed while it is full.
- Exclusions: Trinitat Vella `1667` (theatre performance); Vallvidrera categories `CM` (concerts) and `XE` (talks) and `1575` (Festa Major opening); Zona Nord `1849` (film screening). Vallvidrera's environmental itineraries and family workshops are kept, as at Navas and El Sortidor.
- Vil·la Florida's `AC` type only lists cooking, family and balcony-garden workshops; the language, fitness and art workshops in the city guide are not published on this host, so they are not imported. Other types (`BI` itineraries, `CE` shows and talks) are not followed at any of these centres.
- Emails are omitted because the registration and municipal pages were not cross-checked.
- The same metadata-only collection, unknown availability/language, base-price and reuse-review limitations described above apply.

## Barcelona civic centres batch (issues #19–#49)

- Attribution: the Ajuntament de Barcelona's legal notice (https://ajuntament.barcelona.cat/ca/avis-legal, read 2026-11-17) allows reuse of the information on its websites provided it is not altered or distorted, the source is cited, and no municipal endorsement is implied. The footer and the project page therefore credit "Ajuntament de Barcelona" with a link to that notice (`dataCredit` in `data/geography.json`).

Verified on 2026-11-11 on the shared Miram adapter:

| Centre                                 | Source ID                       | Editions | Verified registration root                                                                 |
| -------------------------------------- | ------------------------------- | -------: | ------------------------------------------------------------------------------------------ |
| Centre Cívic Can Clariana Cultural     | `miram-can-clariana-cultural`   |       24 | https://canclariana.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=55&t=AC    |
| Centre Cívic Can Deu                   | `miram-can-deu`                 |      112 | https://cccandeu.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=44&t=AC       |
| Centre Cívic Can Felipa                | `miram-can-felipa`              |       41 | https://cccanfelipa.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=52&t=AC    |
| Centre Cívic Casa Groga                | `miram-casa-groga`              |       14 | https://casagroga.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=3&t=AC       |
| Centre Cívic Casa Orlandai             | `miram-casa-orlandai`           |       41 | https://casaorlandai.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=46&t=AC   |
| Centre Cívic Convent de Sant Agustí    | `miram-convent-de-sant-agusti`  |       33 | https://conventagusti.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=47&t=AC  |
| Centre Cívic Cotxeres Borrell          | `miram-cotxeres-borrell`        |       96 | https://cotxeresborrell.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=2&t=AC |
| Centre Cívic del Besòs i el Maresme    | `miram-besos-i-el-maresme`      |       54 | https://besos.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=15&t=AC          |
| Centre Cívic Bon Pastor                | `miram-bon-pastor`              |       12 | https://bonpastor.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=31&t=AC      |
| Centre Cívic Drassanes                 | `miram-drassanes`               |       49 | https://ccdrassanes.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=53&t=AC    |
| Centre Cívic El Carmel                 | `miram-el-carmel`               |       30 | https://carmel.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=28&t=AC         |
| Centre Cívic El Coll - La Bruguera     | `miram-el-coll-la-bruguera`     |       13 | https://ccelcoll.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=12&t=AC       |
| Centre Cívic Font de la Guatlla        | `miram-font-de-la-guatlla`      |       73 | https://laguatlla.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=21&t=AC      |
| Centre Cívic Guinardó                  | `miram-guinardo`                |       41 | https://guinardo.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=37&t=AC       |
| Centre Cívic Joan Oliver - Pere Quart  | `miram-joan-oliver-pere-quart`  |      109 | https://ccperequart.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=16&t=AC    |
| Centre Cívic l'Elèctric                | `miram-l-electric`              |       10 | https://cclelectric.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=40&t=AC    |
| Centre Cívic La Sagrera La Barraca     | `miram-la-sagrera-la-barraca`   |       42 | https://sagrera.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=23&t=AC        |
| Centre Cívic Sagrada Família           | `miram-sagrada-familia`         |      146 | https://sagradafamilia.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=39&t=AC |
| Centre Cívic Sant Martí                | `miram-sant-marti`              |       32 | https://santmarti.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=17&t=AC      |
| Centre Cívic Teixonera                 | `miram-teixonera`               |       39 | https://teixonera.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=19&t=AC      |
| Centre Cívic Tomasa Cuevas - Les Corts | `miram-tomasa-cuevas-les-corts` |       44 | https://lescorts.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=35&t=AC       |
| Centre Cívic Torre Llobeta             | `miram-torre-llobeta`           |        3 | https://torrellobeta.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=54&t=AC   |

- Edition counts come from a live crawl without persistence, after exclusions; every record validated. Unknown start dates are kept `null`: Tomasa Cuevas - Les Corts 9 (no parsable date range on the card), Sant Martí 3 (the same three also have no price). Production ingestion is a separate, explicitly approved operation.
- Hosts were found by their `inscripcionscc.com` names, municipal pages (Pere Quart and Tomasa Cuevas link theirs) and city-guide listings (El Coll, Font de la Guatlla), then confirmed by each host's page title and footer (centre name and street address). Every host returned HTTP 404 for `robots.txt`; the adapter rechecks it on every run.
- Phone numbers, addresses and coordinates come from each centre's `guia.barcelona.cat` entry (`loadmapdetall` configuration), respecting its 10-second crawl delay. Postcodes come from the registration footers. Official URLs are the municipal `ajuntament.barcelona.cat/ccivics/…` page, or the centre's own site where the guide lists one (Can Felipa, Casa Orlandai, Convent de Sant Agustí, Cotxeres Borrell, Sagrada Família).
- Parser: Cotxeres Borrell prints its full-card notice as "0 20/07/2026 Places exhaurides…", and Sant Martí shows an ID-less preview reading "Les inscripcions on-line les podreu fer a partir del …". Both exact forms are now recognised (and, since 2026-12-25, the preview with "on line" in place of "on-line", as Baró de Viver writes it); any other identifier-less card still stops ingestion. Sant Andreu shows a similar "Podreu realitzar les inscripcions on-line…" footer on cards that do have IDs, so that wording is deliberately not treated as a preview.
- Exclusions: Guinardó categories `sm` (adult planetarium and telescope sessions), `GE` (stage performances) and `XP` (exhibition events), its family planetarium sessions `3861`–`3863`, `3874`, `3907`–`3909` and round table `3912` (the two family astronomy workshops stay); Sagrada Família category `RP` ("Parlem…" talks); Drassanes category `BD` (Barcelona Districte Cultural shows, including an ID-less preview); Sant Martí `2633` (children's film screening). Guided walks and itineraries (Sagrada Família `IT`, Pere Quart `SO`, Font de la Guatlla `09`) are kept, as at Navas.
- **Can Verdaguer (#22)** had no course catalogue in November 2026; it was added on 2026-12-28 (see below).
- Emails are omitted because the registration and municipal pages were not cross-checked.
- The same metadata-only collection, unknown availability/language, base-price and reuse-review limitations described above apply.

### Remaining Barcelona civic centres (issues #25, #28, #37, #39) — verified 2026-11-13

| Centre                                 | Source ID                         | Editions | Verified registration root                                                                  |
| -------------------------------------- | --------------------------------- | -------: | ------------------------------------------------------------------------------------------- |
| Centre Cívic Cotxeres de Sants         | `miram-cotxeres-de-sants`         |      218 | https://cotxerescasinet.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=34&t=AC |
| Centre Cívic Casinet d'Hostafrancs     | `miram-casinet-d-hostafrancs`     |      103 | https://cotxerescasinet.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=34&t=AC |
| Centre Cívic Josep Maria Trias i Peitx | `miram-josep-maria-trias-i-peitx` |       66 | https://ccjmtriasipeitx.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=45&t=AC |
| Centre Cívic La Cadena                 | `miram-la-cadena`                 |        0 | https://lacadena.inscripcionscc.com/MiramModular/buscador/buscador.jsp?g=1&c=33&t=AC        |

- Edition counts come from a live `source:verify` run (nothing stored). Every host returned HTTP 404 for `robots.txt`, and each was confirmed by its page title and footer.
- **Cotxeres-Casinet** is one Miram host for both centres. They are run under one municipal agreement by the Secretariat d'Entitats de Sants, Hostafrancs i la Bordeta. Every card names its room and building on an "Espai:" line, and the `venues` registration field keeps only the cards whose line contains one of the centre's texts:
  - **Casinet:** "Rector Triadó, 53", 103 cards.
  - **Cotxeres:** "Sants, 79" or "Bonet i Muixí", 218 cards. The barcelona.cat guide gives Plaça Bonet i Muixí 7 for Cotxeres, so its "Edifici C" and the Masia del Rellotge are counted as Cotxeres.
  - **Neither centre:** 56 cards held elsewhere are left out because their building belongs to neither centre: Institut Montserrat (C/ Cros 6-8), C/ Sant Roc 28, Mercat de Sants, C/ Mir i Geribert 8, MNAC, Plaça Cerdà, and the "Aula virtual" online sessions.
  - **Excluded category:** `20` (online workshops).
  - **Listing URL:** both sources read the same listing, so each `listingUrl` carries the centre slug as a fragment to stay unique. The adapter drops it.
  - **Crawl size:** the host has about 100 listing pages, so the Miram page bound is now 120. Each source crawls the host separately.
- **Josep Maria Trias i Peitx** now registers through `ccjmtriasipeitx.inscripcionscc.com` (centre code 45), found by a contributor on #37.
- **La Cadena:** the root page exposes centre code 33, and the `AC` listing is well formed but empty while the winter 2026 workshops are not yet online. The centre is marked `mayBeEmpty`, so an empty run is a normal success.
- **Fort Pienc and La Sedeta** (2026-11-14): the scheduled run of 2026-11-13 failed on both because their `AC` listings show no categories between the autumn and winter 2026 terms. Both are now `mayBeEmpty`, like La Cadena.
- **Can Basté** (2026-11-14): the same run failed on nine winter cards with no identifier and the footer "Podreu realitzar les inscripcions on-line a partir del 15/12/2026". This wording is now recognised as an unpublished preview and skipped.
- **Can Verdaguer** (#22, 2026-12-28): `canverdaguer.inscripcionscc.com` (centre code 24, `miram-can-verdaguer`) now publishes an `AC` catalogue for winter 2027. A read-only run returned 49 editions in 11 categories, all with dates and prices; every title was reviewed and none needed excluding. Its `CE` shows and talks are not followed. The listing was empty between terms in November, so the centre is `mayBeEmpty`. `robots.txt` is still a 404. The official page is the municipal one, because `/ccivics/canverdaguer` answers 500.
- Phones, addresses and coordinates come from each centre's `guia.barcelona.cat` entry, and postcodes from the registration footers. The Casinet footer shows only the shared C/ Sants 79 address, so Casinet has no postcode. The shared `cotxeres-casinet@secretariat.cat` email appears both in the guide and in the registration footer, so it is kept for Cotxeres and Casinet. Trias i Peitx and La Cadena emails are omitted because the sources disagree.

## Alicante — Aula Abierta (municipal culture classes), paused

- Listing: https://w3.alicante.es/cultura/aula-abierta/consulta-cursos.php (optionally `?aula=<code>`); researched 2026-11-09.
- Platform: a server-rendered municipal PHP page, adapter `alicante-aula-abierta`. One request per classroom returns every course of that classroom, grouped by specialty. There is no per-course page or unique identifier: the `data-codigo` attribute is only unique inside a specialty heading and is occasionally reused, so the identity is `<code>-<specialty slug>-<title slug>` (documented in the adapter). Because the course title is part of the identity, a renamed course becomes a new edition and the old one ages out by its end date.
- `https://w3.alicante.es/robots.txt` returned HTTP 404; the adapter rechecks it before every import.
- Data used: title, specialty (category), dates (`dd-MM-yyyy`, one or two), weekday and time text, and the explicit "Gratuito" label (price 0). Every other price stays unknown: the page also marks some courses `pago_monitor`, which is not interpreted. Classroom address and phone come from the listing header. No coordinates were verified, so these centres show the honest "location not verified" fallback.
- Six in-person classrooms are registered in `data/centres/es/alicante.json`: Chalet Ingeniero de Tranvías (301), Francisco Liberal (302), Juan XXIII 2º Sector (402), Plaza de Argel (401), Centro Comunitario Playas (601) and Centro Municipal de las Artes (103). "AULA ONLINE" (701) is outside the in-person directory and is not registered.
- **Permission pending.** The Ayuntamiento's legal notice (https://www.alicante.es/es/contenidos/aviso-legal) allows free reproduction for non-profit purposes by people at educational or research institutions, citing the source; other institutions, bodies and companies need written permission. UrbanLabs does not qualify automatically, so every Alicante centre carries `pausedReason` and is **not ingested, scheduled or published** until permission is granted. A draft request is in `docs/alicante-permission-request.md`. Once granted, remove `pausedReason` from the records and refresh through the normal workflow.

## Tarragona — Centres Cívics (municipal network), paused

Researched 2026-11-10; five centres registered in `data/centres/es/tarragona.json`: Bonavista (`c2`), Llevant (`c6`), Sant Pere i Sant Pau (`c3`), Sant Salvador (`c4`) and Torreforta (`c1`). Adapter `tarragona-centres-civics`.

- **Where the data is.** The programme is published on `www.tarragona.cat/centrescivics` (a CMS whose term path, e.g. `t2026`, changes every season). The "Activitats i cursos monogràfics" catalogue has one page per category, and every workshop links to its activity page on `inscripcions.tarragona.cat`, which carries a schema.org `Event` plus visible blocks (dates, times, place, price). The adapter finds the newest catalogue from the stable index page, reads the category pages, and fetches only the activity pages whose code contains the source's `c<N>` centre number.
- **Access.** `tarragona.cat/robots.txt` exists but only restricts named agents (`User-agent: *` has an empty `Disallow`); the adapter re-checks this every run and stops on any stricter policy. `inscripcions.tarragona.cat/robots.txt` returns 404. The registration home page `centrescivics.tarragona.cat` answers automated clients with a Cloudflare block (HTTP 403); that access control is not bypassed and the host is not used. The public listing at `inscripcions.tarragona.cat/ca` does not list the civic-centre activities, so it is not used either.
- **Identity.** The internal activity code (e.g. `c2t26ac1ae`) is shared by different courses of one centre ("BATXATA - iniciació/continuació"), so the activity page slug is the `externalId`. The `Event` name embeds that code, which is stripped from the title. The `startDate` in the structured data carries a wrong UTC offset, so dates and times come from the visible "Data i hora" block; times are stored verbatim and no weekday or recurrence is inferred.
- **Price.** The visible "Preu" block gives the base price (`68.5€`) or "Gratuït" (0); discount codes (50 %, 25 %) are not represented. Anything else stays unknown.
- **Scope.** Only the monogràfics catalogue (courses and workshops). Exhibitions, talks, outings (`c5`, no centre), SCAN, URV and other programme sections are not followed. A live read-only run validated 50 activities (Bonavista 8, Llevant 12, Sant Pere i Sant Pau 8, Sant Salvador 12, Torreforta 10), none without dates or price.
- **Profiles.** Address, phone, email and coordinates come from each centre's page on `tarragona.cat` (`/centrescivics/centres-civics/...`).
- **Permission pending.** The Ajuntament's legal notice (https://www.tarragona.cat/avis-legal) allows the user to use the site's material "únicament i exclusivament per al seu ús personal" and does not allow reproduction, distribution or public communication of its content without authorization. UrbanLabs republishes course metadata, so all five centres carry `pausedReason`: validated but **not ingested, scheduled or published** until written permission is granted. A draft request is in `docs/tarragona-permission-request.md`.

## Zaragoza — Centros Cívicos (municipal network)

Researched 2026-11-12 (issue #99); 23 centres registered in `data/centres/es/zaragoza.json`. Adapter `zaragoza-centros-civicos`.

- **Where the data is.** The city's public events API publishes one programme per season ("Cursos y talleres Centros Cívicos 2026-2027", programme `2425`). The adapter finds the newest one by title (`/sede/servicio/actividades/evento/programa-list.json?q=title==*Centros*&sort=id desc`) and reads one listing per centre (`/sede/servicio/cultura/evento/list.json?program.id=<id>&idLugar=<facility id>&rows=500&sort=id asc`). Without `sort`, paging repeats rows, and a listing whose `totalCount` exceeds what one request returned is rejected rather than paged.
- **Records.** Each course is an event with a stable numeric id (the external id), one location (the centre's facility id, checked against the source), season dates (2026-09-07 to 2027-06-20), weekly sessions (`openingHours`) and the source category. Session notes in the description ("1 jueves al mes") are kept in the schedule text. The official URL is the course page on `zaragoza.es`. The courses are run by local associations selected in the city's "Actividades Estables" call; enrolment is with the organiser, and no price is published, so the price stays unknown. The organiser's name (`organizer[0].title`) is stored so cards can say whom to ask about the price; its phones, emails and addresses are not collected (some are personal), and the linked course page on `zaragoza.es` shows them.
- **Scope.** Rehearsals, meetings and members' days of resident groups ("Ensayo …", "Reuniones …", "Día del socio") share the programme and are left out. On 2026-11-12 the 23 listings held 852 events, 823 of them courses.
- **Profiles.** Address, phone, email and WGS84 coordinates come from the city's facility directory (`/sede/servicio/equipamiento/list.json?srsname=wgs84`); the facility id equals the events' `idLugar`, and each centre's page is `/sede/servicio/equipamiento/<id>`.
- **Access.** `www.zaragoza.es/robots.txt` disallows `/api/`, `/buscador/`, `*.csv`, `*.geojson` and other paths for `User-agent: *`. The JSON paths above are not disallowed; the adapter checks each requested path against the generic rules on every run and stops if one becomes disallowed.
- **Reuse.** The legal notice (https://www.zaragoza.es/sede/portal/aviso-legal#condiciones) allows commercial and non-commercial reuse under Ley 37/2007, on condition of citing the source ("Origen de los datos: Ayuntamiento de Zaragoza") and the last update date, not distorting the information and not suggesting endorsement. Course cards link to the official page with their verification date, and the site footer carries the attribution. The centres are active (not paused).

## Girona — Centres Cívics (municipal network)

Researched 2026-11-12 (issue #111); 8 civic centres registered in `data/centres/es/girona.json`. Adapter `girona-centres-civics`.

- **Where the data is.** The Ajuntament's registration system (https://seu.girona.cat/si/activitats/consulta) lists its current offers; the civic-centre network's is "Cursos i tallers de la Xarxa de Centres Cívics 2026-2027" (offer `181`, registration 17/09/2026 – 30/06/2027). The adapter finds the newest offer by that title. The offer page (`/si/activitats/consulta2/<offer>`) lists every activity of the network in one server-rendered page (667 on 2026-11-12) and redirects to the index without the session cookie the index sets, so the fetcher keeps that cookie for the run. Each activity's detail fragment (`/si/activitats/consulta3/<id>`) needs no session and is the course's official link.
- **Records.** The numeric detail id is the external id (activity codes such as `BV26258` are occasionally repeated). The listing gives the code, title, group (the source category, e.g. "Dansa i ball - anuals") and free places; the detail gives the period, the schedule text and the tariffs. "Places lliures: 0" marks the course as sold out. Only an explicit `Preu públic: N €` is a price; per-term (`PREU TRIMESTRAL`, `PREU PÚBLIC TRIMESTRE`), monthly and members' prices stay unknown, since they are not the price of the listed period.
- **Centres and venues.** The two letters of the code name the managing civic centre (BV Barri Vell-Mercadal, ON Onyar, PA Pla de Palau, PM Pont Major, SN Sant Narcís, SE Santa Eugènia, TE Ter). A centre lists the courses at its own venue and those it runs elsewhere under its prefix (local socials, Espai Cívic Mercadal, Can Gibert del Pla…); for those, the card's schedule names the venue. Pedret's courses carry the PM prefix but are held at Pedret, so Pedret has no prefix and another civic centre's venue is never claimed by prefix.
- **Profiles.** Addresses and phones come from https://web.girona.cat/ccivics/localitzacio; emails and coordinates (the official map on each centre's page) from `https://web.girona.cat/ccivics/<centre>`.
- **Access.** `seu.girona.cat` has no robots.txt (404); the adapter honours one if it appears. A refresh reads the offer index and listing (~1 MB) once per centre and one small fragment per course, about 670 fragments a day at one request per second.
- **Reuse.** The legal notice (https://web.girona.cat/avislegal) says "Podeu reutilitzar els continguts que apareixen en aquest web sempre que respecteu els límits permesos a la corresponent llicència Creative Commons", without naming the licence. UrbanLabs publishes course facts only (no descriptions or teacher names), links each card to the official page and credits the Ajuntament de Girona in the footer. The centres are active.

## Igualada — Equipaments cívics (municipal network)

Researched 2027-01-01; the city's three civic centres registered in `data/centres/es/igualada.json` (Centre Cívic de Fàtima, Centre Cívic Nord, Espai Cívic Centre). Adapter `miram`, unchanged: each centre has its own `*.miram.cloud` host with the standard markup.

- **Live check.** A read-only run on 2027-01-01 returned 167 activities (47, 51 and 69), all with dates and a price; 114 had not ended. The season runs October–February, February–June and July.
- **Scope.** Outings (`SORTIDES`), talks (`XERRADES`), meeting groups (`GRUPS DE TROBADA` and one filed under crafts) and a board-game championship are excluded, which leaves 157 activities, 111 of them not ended. Homework support for children stays, as in other centres.
- **Categories.** Reviewed in `data/categories.json`. `MÚSICA I BALL(S)` is mostly dance, so it maps to dance with music titles refined.
- **Section.** Igualada has its own city section, because a section has one data credit. Its Biblioteca Central stays in the Anoia section, which credits the Diputació ([ADR 0014](adr/0014-area-sections.md)), so its workshops are not listed under Igualada.
- **Profiles.** Address, phone and email come from the centres' pages on `igualada.cat`; Centre Cívic Nord has no page there, so its official URL is its registration site and its details come from the Generalitat's directory of facilities (`8gmd-gz7i` on analisi.transparenciacatalunya.cat), which also gives all coordinates. For Fàtima that directory's latitude/longitude and UTM fields disagree by about 1.5 km: the stored point is converted from the UTM pair (EPSG:25831), which matches the centre's position on OpenStreetMap. The same conversion reproduces Nord's published latitude/longitude exactly.
- **Access.** The three hosts return 404 for `robots.txt` (the adapter rechecks before every import); `www.igualada.cat/robots.txt` disallows nothing for `User-agent: *`.
- **Reuse.** The city's legal notice (https://www.igualada.cat/ca/avis-legal) is ambiguous: its general text forbids unauthorised reproduction except for personal use, and asks to cite the source, while the same page licenses the work "Igualada" under [CC BY 3.0 ES](https://creativecommons.org/licenses/by/3.0/es/). The maintainer decided on 2027-01-01 to rely on the licence. UrbanLabs publishes course facts only (no descriptions, images or teacher names), links each card to the registration page and credits the Ajuntament d'Igualada with the licence in the footer. The registration hosts carry no terms of their own. If the city objects, add `pausedReason` to the three records.

## Santa Coloma de Gramenet — Xarxa de centres cívics i casals (municipal network)

Researched 2027-01-01; seven centres registered in `data/centres/es/santa-coloma-de-gramenet.json` (Fondo, Can Mariner, Riu, Singuerlín, Llatí, Raval and Casal Les Oliveres). Adapter `miram`, unchanged: all share `tallersccgramenet.miram.cloud` (centre code 10043) and are told apart by the card's "Espai" line (`venues`), as Cotxeres-Casinet does.

- **Live check.** A read-only run on 2027-01-01 returned 63 workshops (19, 7, 10, 14, 9, 2 and 2), all starting from January 2027 on and every one assigned to a centre. A centre added to the network later would be skipped until it is registered.
- **Access.** `robots.txt` returns 404 (rechecked before every import). Each centre reads the whole listing, about 20 pages, so one import makes about 150 requests at the usual rate limit.
- **Profiles.** Addresses, phones and coordinates come from the Generalitat's directory (`8gmd-gz7i`); five of the seven positions were compared with OpenStreetMap and agree. The directory calls Llatí and Les Oliveres "casal municipal"; the names here follow the registration site. Its email addresses are on an old domain, so the network's own address from the registration site is used.
- **Reuse.** The council's [legal notice](https://www.seu-e.cat/ca/web/santacolomadegramenet/avis-legal) (the maintainer supplied its full text on 2027-01-01) generally authorises reproduction, distribution and derived works of the content and data the council holds (section II.1, Ley 37/2007). Section II.4 asks to leave the content unaltered, not distort its meaning, cite the source and state the last-update date. Express authorisation is only required for the council's logos, marks and coats of arms (section IV), which UrbanLabs does not use. Titles, dates and prices are published as listed, each course links to its official page with the date it was last checked (the listing gives no update date of its own), and the footer credits the council. The notice is for the seu-e.cat portal and does not name the registration site, whose footer names a contractor, Trànsit Projectes, as technical manager. If the council objects, add `pausedReason` to the seven records.

## Montcada i Reixac — Xarxa d'Equipaments (municipal network)

Researched 2027-01-01; four centres registered in `data/centres/es/montcada-i-reixac.json`. Adapter `miram`: all share `centrescivicsmontcada.miram.cloud` (centre code 10025), with one activity type per centre: `CC` Can Cuiàs, `CM` Casa de la Mina, `LR` La Ribera and `A2` L'Alzina. The schema now accepts a digit in the second position of the type.

- **Live check.** A read-only run on 2027-01-01 returned 49 courses (18, 21, 8 and 2), all from January 2027 on.
- **Scope.** Casa de la Mina keeps only cards held there (`venues`): its listing also carries a writing course that takes place at La Ribera, which would otherwise show the wrong address. The music and art schools on `casavilamir.miram.cloud` are left out: the cards checked have no dates, and the art school's have no identifier.
- **Profiles.** `www.montcada.cat` resets connections from cloud servers, so addresses, phones and emails were read as search excerpts of its facility pages and its 2019 welcome guide (La Ribera). Coordinates come from OpenStreetMap for Can Cuiàs and Casa de la Mina; La Ribera and L'Alzina have none, because only their streets were found.
- **Reuse.** The council's [legal notice](https://www.montcada.cat/altres-continguts/avis-legal/) (the maintainer supplied its full text on 2027-01-01) permits reproduction, distribution and derived works under Ley 37/2007 if the meaning is not distorted, the source is cited and the last-update date is given. It excludes the council's logos, marks and coats of arms, which UrbanLabs does not use. The conditions are met as for Santa Coloma. The notice covers `www.montcada.cat` and does not name the registration site, whose footer names the council itself. If the council objects, add `pausedReason` to the four records.

## Vitoria-Gasteiz — Centros Cívicos (municipal network), paused

Researched 2026-11-13; the 14 civic centres registered in `data/centres/es/vitoria-gasteiz.json` (Abetxuko, Aldabe, Arana, Ariznabarra, Arriaga, El Campillo, El Pilar, Hegoalde, Ibaiondo, Iparralde, Judimendi, Lakua, Salburua, Zabalgana). Adapter `vitoria-gasteiz-actividades`.

- **Where the data is.** The sede electrónica's activity search (`https://sedeelectronica.vitoria-gasteiz.org/m01-10s/actividadAction.do`), server-rendered HTML. The start page (`accion=inicio`) links with the current season (`anio=2026` for 2026-27). Per centre (`accion=verCentros&cen=<n>`) it lists the centre's activities; each activity lists its groups at the centre, 20 per page (`nuevaPag`); each group has a detail page with the fields below. The adapter follows every page and rejects an activity whose groups do not add up to the listed total.
- **Records.** The group id (`2026||4||AGIA||2||1`: season, centre, activity, group, part) is the external id (`2026-4-AGIA-2-1`) and its detail page the official URL. The detail gives the title, centre (checked against the source's venue, e.g. `C.C. IPARRALDE`), dates, weekdays (`L`, `M`, `X`, `J`, `V`, `S`, `D`, written out; unknown codes kept verbatim), times and free places ("0" is sold out, "--" unknown). The listing's status marks cancelled groups. Descriptions, requirements, material costs and age limits are not imported. No source category is kept yet (`category: null`), so every course is "altres" until a reviewed mapping exists.
- **Price.** The price is the "TARIFA NORMAL" for joining on the first day (the first tariff column, whose date must equal the start date): the whole course. Members' (abonado/a), age and unemployment tariffs and later joining dates are not represented. `0.0 €` is free.
- **Scope.** Only the 14 civic centres. The search also lists sports facilities (polideportivos, frontones), BIZAN senior centres (open to their card holders) and other venues, which are not registered.
- **Live check.** A read-only run on 2026-11-13 for Iparralde returned 197 groups across 87 activities, all valid, all with dates and price (5 free), 59 sold out. It took 10.7 minutes at one request per second (one listing, ~87 activity pages and ~197 detail pages), so before unpausing, check the batch size against the ingestion job's 30-minute timeout.
- **Profiles.** Address and phone come from each centre's page on `www.vitoria-gasteiz.org` (no postcode or coordinates are published there, so none are stored).
- **Access.** `/robots.txt` redirects to `/portal/robots.txt`, whose `User-agent: *` group disallows the control panel, `/j07-01s/J07GetFileServlet?` and `/cas/login?`, not the activity search; the adapter checks the requested path on every run. The city's open-data catalogue has no current course dataset (the CC BY "Actividades c. cívicos e instalaciones deportivas" is a 2019 statistics sheet).
- **Permission pending.** The sede's legal notice (https://sedeelectronica.vitoria-gasteiz.org/portal/es/aviso-legal) says "Todos los derechos están reservados. No está permitida la modificación de la web ni de sus contenidos." and names no reuse licence. All 14 centres carry `pausedReason`: validated but **not ingested, scheduled or published** until written permission is granted. A draft request is in `docs/vitoria-gasteiz-permission-request.md`.

## El Prat de Llobregat — Guia de cursos i tallers (municipal)

Researched 2026-11-13; the 3 civic centres registered in `data/centres/es/el-prat-de-llobregat.json` (Jardins de la Pau, Sant Jordi - Ribera Baixa, Palmira Domènech). Adapter `el-prat-cursos`.

- **Where the data is.** One course guide for the whole city on `www.elprat.cat` (`/la-ciutat/guia-cursos-i-tallers`), server-rendered Drupal pages: six course cards per page, followed through the pager's "next" item (12 pages, 67 courses on 2026-11-13). Each card gives the course page, its type ("Cuina", "Dansa"… the source category), the centre (linked by the centre's page, which is the source's `centrePage`) and an "Activitat Cancel·lada" mark. Each course page gives "Quan" (dates and times) and "Inscripció" (price). A centre's source reads every guide page and only its own course pages; the course page slug is the external id and the page is the official URL.
- **Records.** Dates: "Del 06/10/2026 al 01/12/2026 …" gives start and end; a single date ("13/11/2026 Divendres, de 18 a 20 h (1 sessió)") is a one-day course; anything else stays unknown. The schedule is the "Quan" text without its dates (times written inside a date range are kept). Price: "37€ 9 sessions", "24€" and "12,50 €" are prices for the listed course; "Inscripció gratuïta" and "Gratuït" are free; anything else, including an empty block, stays unknown. The guide shows no free places, so nothing is marked sold out; registration open/closed is not stored. Descriptions, organisers and course images are not imported.
- **Categories.** The guide's types are mapped in `data/categories.json` (e.g. "Informàtica, internet i noves tecnologies" → tecnologia, "Manualitats" → arts i manualitats); "Altres" stays unmapped.
- **Scope.** Only the three civic centres. The guide also lists the Centre de Promoció Econòmica's employment courses (often without schedule or price) and single courses at other municipal venues, which are not registered.
- **Between terms.** On 2026-12-25 the guide listed 10 courses on two pages, none at Sant Jordi - Ribera Baixa, so that centre carries `mayBeEmpty`; its daily import had failed since mid-December for having no courses.
- **Profiles.** Address, phone, email and coordinates (the "Adreça" map link) come from each centre's page on `www.elprat.cat`. The site gives no postcode for the centres, so none is stored.
- **Access.** `robots.txt` disallows Drupal system paths (`/admin/`, `/search/`, `/user/…`) for `User-agent: *`, not the guide, and sets `Crawl-delay: 10`; the adapter waits 10 seconds between requests and re-checks the guide path on every run. A centre's refresh is ~12 listing pages plus its course pages (about 30 requests, 5–6 minutes).
- **Reuse.** The legal notice (https://www.elprat.cat/avis-legal-i-politica-de-privacitat) says "L'Ajuntament del Prat de Llobregat permet la reutilització dels continguts i de les dades, quan no s'indiqui el contrari, sempre que no s'alteri el contingut de la informació, no es desnaturalitzi i s'esmenti la font". It does not allow the city's logos or coats of arms, which are not used. UrbanLabs publishes course facts unaltered, links each card to the official page and credits the Ajuntament del Prat de Llobregat in the footer. The centres are active.

## Sabadell — Centres Cívics (municipal network), paused

Researched 2026-11-13 (issue #118); 13 civic centres registered in `data/centres/es/sabadell.json`. Adapter `sabadell-centres-civics`.

- **Where the data is.** One Joomla blog on `web.sabadell.cat` lists the long-running courses and workshops of every civic centre ([Cursos i tallers](https://web.sabadell.cat/activitats-subhome/activitats-llarga-durada-als-centres-civics-cursos-i-tallers), 10 per page via `?start=`; 33 pages on 2026-11-13). Each card links an article (`index.php?option=com_content&view=article&id=<id>`) whose "Data i Horari" gives "De dilluns 14 de setembre de 2026 a divendres 23 de juliol de 2027" and "Horari: dimecres de 20:15 a 21:15 h", whose "Lloc" links the venue's directory entry (`fitxes-repertori … id=25735`) and whose "Organitza" names the entity running it. The per-centre search is a POST form with a token, so the adapter reads the whole catalogue once per process (cached for an hour) and each centre's source keeps the articles whose venue id is its `venueCode`.
- **Records.** The article id is the external id; its page is the official URL. Dates are read only from a full "De … a …" range (Catalan month names, including elided "d'octubre"); anything else stays unknown. The organiser is stored; no price is published (many courses are run by neighbourhood associations), so it stays unknown. No source category is kept yet. The per-course iCalendar export (`com_iasicalendar`) is not used: its `DTSTART`/`DTEND` are not the course dates.
- **Live check.** A read-only run on 2026-11-13 read the whole catalogue in 9.9 minutes: 327 activities, all valid and with dates and schedule, across 11 centres (Can Rull 47, Concòrdia 44, Can Llong 42, Sant Oleguer 42, Creu Alta 41, Plans Molina 39, Ca n'Oriac 32, Parc del Nord 15, Torre-romeu 14, Can Puiggener 7, Gràcia 4). Creu de Barberà and Poblenou listed none, so they carry `mayBeEmpty`. Torre-romeu and Can Puiggener name no organiser.
- **Access.** `web.sabadell.cat/robots.txt` returns 404; the adapter honours one if it appears.
- **Profiles.** Address and phone from each centre's page (`/centres-civics-relacio/<centre>`); no coordinates are published there.
- **Permission pending.** The [Condicions d'ús](https://web.sabadell.cat/condicions-d-us) say "queden prohibides la reproducció —excepte per a l'ús privat—, transformació, distribució, comunicació pública … de tot o part dels continguts". All 13 centres carry `pausedReason`: validated but **not ingested, scheduled or published** until written permission is granted. A draft request is in `docs/sabadell-permission-request.md`.

## Madrid — Centros culturales de distrito (open dataset)

Researched 2026-11-12 (issue #98); 83 district cultural centres registered in `data/centres/es/madrid.json`. Adapter `madrid-datos-cursos`.

- **Where the data is.** The open dataset [Cursos y talleres en los centros culturales de los distritos](https://datos.madrid.es/dataset/50064-0-talleres-culturales-cursos) (CC BY 4.0). The adapter reads the nightly copy of its newest CSV in [urban-open-courses-data](https://github.com/8beets/urban-open-courses-data) (`es/comunidad-de-madrid/madrid/talleres-culturales-cursos.csv`, as published: semicolon-separated, UTF-8 with BOM). One row per course group: centre (`ORGANISMO_DESC`), activity, group, audience, places and a duration and start time per weekday. The snapshot is read once per process (cached for an hour) and each centre's source keeps the rows whose trimmed `ORGANISMO_DESC` is its `organism`.
- **Records.** Title is `ACTIVIDAD_DESC`; the schedule is built from the weekday columns ("Lunes y miércoles, 19:00 (1 hora)"). The dataset has no course dates, prices, pages or ids: dates and price stay unknown and the official URL is the centre's madrid.es page. Identity is the activity, group and audience (the same group name exists for children and adults), as a slug plus a hash of the exact source values; a renamed activity or group becomes a new edition. `NUM_PLAZAS_LIBRES` = 0 is stored as sold out (an explicit count on the snapshot date). No source category is kept yet, so topics come from titles only.
- **Snapshot check.** The 2026-11-11 snapshot (6,345 rows, 84 centres) maps to 6,305 valid records with unique ids per centre; 3 groups list no weekday and get no schedule.
- **Centres.** Matched by hand-reviewed name and district to the [Centros culturales municipales](https://datos.madrid.es/dataset/200304-0-centros-culturales) directory (CC BY 4.0), which gives the name, address, coordinates and madrid.es page. "C.C. USERA" (40 rows) is left out: the directory has both "Centro Cultural Usera 1" and "Usera 2" and the dataset does not say which.
- **Access authorised by the portal.** `datos.madrid.es/robots.txt` disallows `/api/`, `/dataset/*/resource/*` and any query string for `User-agent: *`, with `Crawl-delay: 10`. On 2026-11-17 the portal's team (Portal de datos abiertos del Ayuntamiento de Madrid) answered by email that those rules target search-engine crawlers and that automated reuse should use the CKAN API and the resources' download URLs, and confirmed the CC BY 4.0 licence. The download therefore does not check robots.txt for this source; it keeps the 10-second delay between requests.
- **Why a copy.** From 2026-11-17 to 2027-01-01 the adapter read the portal directly, once per ingestion server. The portal refuses (403) or times out on some cloud servers and not others: each of the four scheduled runs of 30 and 31 December lost 16 to 45 of the 119 Madrid sources. So the private `urban-open-courses-sync` repository downloads the CSV (and the agenda below) once a night on our own runner, which fetched both three times out of three on 2027-01-01, and commits them. If a night fails, the previous copy stays. The district registration catalogue on sede.madrid.es still answers "Access Denied" (Akamai) to automated clients and is not used.
- **Freshness.** The portal publishes a snapshot every day. The adapter fails when the copy's `FECHA_DATOS_FIN` is more than 7 days old, so a dataset or a nightly job that stops updating is never served as current; the existing editions are kept, and the freshness report flags the source once it has gone without a successful run.
- **Attribution.** `data/geography.json` gives Madrid a `dataCredit` for the CC BY 4.0 notice.

## Madrid — Bibliotecas públicas municipales (open dataset)

Researched 2026-12-28; the 36 municipal libraries registered in `data/centres/es/madrid.json`. Adapter `madrid-datos-agenda`.

- **Where the data is.** The open dataset [Actividades culturales y de ocio municipal en los próximos 100 días](https://datos.madrid.es/dataset/206974-0-agenda-eventos-culturales-100) (CC BY 4.0), updated daily. The adapter reads the nightly copy of its `CursosTalleres` events in [urban-open-courses-data](https://github.com/8beets/urban-open-courses-data) (`es/comunidad-de-madrid/madrid/agenda-cursos-talleres.json`, without descriptions), once per process and shared by the libraries. The download, its reason and the portal's authorisation are those of the section above. The adapter fails when the portal's file date (`last_modified`) is more than 7 days old.
- **Scope.** Only events typed `CursosTalleres` whose facility number (`relation`) is a registered library. Reading clubs, talks and shows have other types and are left out. The 17 other entries in the libraries dataset are the Comunidad de Madrid's libraries and a study room, not municipal libraries.
- **Records.** `id` is the external id and `link` the official page. Free only when `free` is 1; a stated "N euros" is that amount; anything else is unknown. The source marks all seven days when nobody chose one ("Lunes de encuentro"), so then only the time is kept, as when an excluded day is not a date. Other excluded days are listed when a session would fall on them; some events exclude every other day of the season. The audience ("Niños", "Jovenes,Niños"…) is kept as the category and mapped in `data/categories.json`. Descriptions are never read, so a fortnightly rhythm stated only there is not shown.
- **Live check.** A read-only run of all 36 libraries on 2026-12-28 returned 43 valid records at 21 libraries. Nothing was persisted.
- **Other venues (added 2027-01-01).** Of the agenda's 130 `CursosTalleres` events on 2027-01-01, 79 were outside the libraries and were reviewed one by one:
  - _District cultural centres:_ their one-off workshops (23) are only in the agenda, not in the courses CSV, so each centre's source adds the agenda's events at its `placeId`, the number in the centres directory. Open play sessions ("Ludotecas") are left out by title, and one entry at Valle Inclán by an exclusion.
  - _New venues (39):_ the Museo de Historia and the Ermita de San Antonio de la Florida (visits with a hands-on workshop), three environmental education centres (Maris Stella, Casa de Campo, La Cabaña del Retiro), the Teatro Municipal de Vallecas, Matadero Medialab and the Edificio Marta Escudero. Addresses and coordinates come from the city's museums, venues and centres datasets, or from the agenda itself for Casa de Campo and La Cabaña.
  - _Not registered (17):_ Condeduque's comic-book sessions (6), Matadero's school workshops (2), workshops in the Retiro gardens (4; the agenda gives the park's gate, not the cabin where they are held), Nave 10's 160-euro playwriting workshop, the Hemeroteca's visits, a magic show in a square, and two events without a facility.
- **Profiles.** Name, address, phone, email and coordinates come from [Bibliotecas de Madrid](https://datos.madrid.es/dataset/201747-0-bibliobuses-bibliotecas) (CC BY 4.0).

## Reus — Xarxa de Centres Cívics (municipal network), paused

Researched 2026-11-13; the 7 civic centres registered in `data/centres/es/reus.json` (del Carme, Gregal, Llevant, Mas Abelló, Mestral, Migjorn, Ponent). Adapter `reus-inscripcions`.

- **Where the data is.** The city's registration platform `inscripcions.reus.cat` (the "inscribirme" platform also used by Tarragona, with another page template). The home listing filtered to the Centres Cívics department (`?page=<n>&depart=6&…`) shows 21 cards per page (7 pages, 143 activities on 2026-11-13); each card names the centre ("Centre Cívic Migjorn", sometimes with ", Reus"). The adapter follows the pages while a "Next" link exists and reads only the source centre's activity pages.
- **Records.** The page slug is the external id and the page the official URL. Each activity page has a schema.org `Event` (name, place, offers with availability) and visible blocks: "Data i Hora" ("Dimarts, 24 Novembre 2026 - Dimarts, 02 Febrer 2027" and "19:45h - 21:15h"), "Lloc" and "Preu" ("55.65€", "Gratuïta"). Dates come from the visible block; the times are stored verbatim and no weekday or recurrence is inferred. The trailing "– CC <centre>" is removed from titles. Sold out only when every offer is `SoldOut`; cancelled when `eventStatus` is `EventCancelled`. Only a single exact price (or "Gratuït/Gratuïta") is kept. The activity page's place must match the card's centre; titles can name another centre ("TAST DE CERVESES - CC DEL CARME" at Migjorn), and the place wins. No source category is kept yet (the cards' hashtags, e.g. #Formatives, #Salut, are not mapped).
- **Scope.** The department lists courses, one-off workshops, talks and visits together; they are not told apart yet.
- **Access.** `inscripcions.reus.cat/robots.txt` disallows account, booking, payment, `/api/` and `/ajax/` paths for `User-agent: *`; the adapter checks the listing and each activity path on every run.
- **Profiles.** Address, phone, email and coordinates come from the network page on reus.cat ([Centres Cívics](https://www.reus.cat/centres-civics)); Gregal has no page of its own there, so its official URL is that network page.
- **Permission pending.** The [avís legal](https://www.reus.cat/avis-legal) allows the content only "exclusivament per al seu ús personal, privat i no lucratiu" and subjects any other use to "prèvia i expressa autorització". All 7 centres carry `pausedReason`: validated but **not ingested, scheduled or published** until written permission is granted. A draft request is in `docs/reus-permission-request.md`.

## Cartagena — Universidad Popular (open dataset)

Researched 2027-01-02; one centre, Centro Cultural Ramón Alonso Luzzy, registered in `data/centres/es/cartagena.json`. Adapter `cartagena-datos-cursos`.

- **Where the data is.** The city's open dataset "Cursos y Talleres", one CSV at `https://www.cartagena.es/api/cursos_talleres/csv.asp` (Windows-1252, 2 MB, 1,552 rows going back years). The adapter keeps the rows of `Universidad Popular` that have not ended. The employment agency's and youth department's courses are left out.
- **Venue.** The CSV has no venue column, but each row links the course's page on `up.cartagena.es`, which has a "Lugar" line. The adapter reads those pages (about 80 per import, one a second) only to decide whether the course is held at the centre; nothing from them is published. The pages' footer gives the centre's address on every course and is ignored.
- **Live check.** A read-only run on 2027-01-02 returned 59 of the 82 current courses, 32 of them still to start. The other 23 are left out: 19 are held elsewhere (neighbourhood and women's associations, a furniture workshop at Calle Doctor Luis Calandre, a pottery workshop, an urban allotment and a youth hall), two photography courses have a practical part at a venue still to be decided, one has a broken link (`1809`) and one links an empty page (`1740`).
- **Records.** External id: `dc:identificador`. Price: "Gratuito" or the single full payment ("Pago único sin bonificación"); an enrolment fee plus a monthly fee stays unknown. Descriptions, which can name teachers, are not read.
- **Empty seasons.** The centre carries `mayBeEmpty` for the summer; a run still fails if there are current courses and none of their pages names a venue.
- **Access.** `robots.txt` returns 404 on both hosts; the adapter honours one if it appears.
- **Profile.** Address, phone and email come from `up.cartagena.es`; the position is the centre's [OpenStreetMap way](https://www.openstreetmap.org/way/77213369) (ODbL).
- **Reuse.** The [open data page](https://www.cartagena.es/open_data.asp) licenses the datasets under CC BY 3.0, commercial use included, if the meaning is not distorted, the source is cited and the last-update date is stated. UrbanLabs publishes the CSV's facts as listed, links each course to its page with the date it was last checked (the CSV gives no update date) and credits the council with the licence in the footer. The city's general [legal notice](https://www.cartagena.es/avisolegal.asp) forbids reproducing the websites' own contents without authorisation, which is why nothing is published from the course pages.

## Gijón — municipal events (open dataset)

Researched 2027-01-02; 4 venues registered in `data/centres/es/gijon.json`. Adapter `gijon-datos-eventos`.

- **Where the data is.** The city's open dataset "Eventos", one JSON file at `https://opendata.gijon.es/descargar.php?id=728&tipo=JSON` (about 240 KB, described as updated hourly), with the municipal agenda's events that have not ended: 204 rows on 2027-01-02. It is read once per process for all venues.
- **Courses.** An event counts as a course when its title starts with "Taller" or "Curso". The file's type is not used: "Formación" includes a children's theatre show and is missing on some workshops. This leaves out shows, talks (a "Charla-Taller" too), contests, enrolment notices, and the year-long "Escuela de Teatro", which has no weekly timetable.
- **Venues.** A source keeps the events whose `alias_directorio` is its `venue`: Jardín Botánico Atlántico, the municipal centres El Llano and Pumarín Gijón Sur, and El Palacio. The other municipal centres (Ateneo de La Calzada, L'Arena and El Coto) had events but no workshop, so they are not registered.
- **Records.** External id: `id`. An event has one row for each session; they become one course from the first to the last session still listed, with the time kept only when all sessions share it. Midnight stands for an unknown hour. The file has no prices, so the price stays unknown. Descriptions are not in the file.
- **Live check.** A read-only run on 2027-01-02 returned 16 valid records: 12 at the botanical garden, 2 at Pumarín Gijón Sur and 1 each at El Llano and El Palacio. All start after that day.
- **Not covered.** The Universidad Popular's term courses are not in the dataset; they are only in PDF leaflets.
- **Empty venues.** Every venue carries `mayBeEmpty`; an empty or changed file still fails the run.
- **Access.** `opendata.gijon.es/robots.txt` returns 404; the adapter honours one if it appears.
- **Profiles.** Address, phone, email and position come from the city's open "Directorio" dataset (`descargar.php?id=756&tipo=JSON`, same licence). Its position for El Palacio is in the city centre, about 1.7 km from the building, so that one uses the [OpenStreetMap way](https://www.openstreetmap.org/way/272093368) (ODbL).
- **Reuse.** The city's own [dataset catalogue](https://opendata.gijon.es/descargar.php?id=721&tipo=TXT) licenses both datasets under CC BY 4.0 ("Creative Commons Reconocimiento 4.0"). UrbanLabs publishes the facts as listed, links each workshop to its page on gijon.es and credits the council with the licence in the footer.

## Málaga — Bibliotecas Públicas Municipales (open dataset)

Researched 2026-11-14; 12 municipal libraries registered in `data/centres/es/malaga.json`. Adapter `malaga-datos-agenda`.

- **Where the data is.** The open dataset "Agenda" of the Ayuntamiento de Málaga, one CSV per year at `https://datosabiertos.malaga.eu/recursos/cultura/agenda/<year>.csv` (CC BY-SA 4.0), described as updated daily. The adapter reads the current year's file (in Europe/Madrid) once per process, cached for an hour, and each library's source keeps the "Cursos y talleres" activities whose `ID_LUGAR` is its `placeId`. The file was 1.9 MB in November 2026, so this source allows responses up to 8 MB (the default limit is 2 MB).
- **Records.** One record per `ID_ACTIVIDAD` (the external id); an activity repeats once per extra category or specialty, and a date, price or schedule is kept only when all its rows agree. Title and schedule (`HORARIO`) are stored as plain text (the source uses HTML). Dates are read only in the dataset's `dd/mm/yyyy 00:00:00` form. Price: an explicit "Gratuito" (alone or followed by registration terms) is free; anything else, including "Entrada libre…" and empty, stays unknown. Cancellation is detected from the title only. No source category is kept yet. Activities have no page of their own, so a course links to its library's page. Descriptions and the phone and email columns are never read (some name individual staff).
- **Scope.** Only activities at the 12 libraries, which are 168 of the 375 courses in the 2026 file. Online and employment courses and the MUCAC museum's workshops have `ID_LUGAR` 0 and a free-text place, so they match no venue; one-off venues (La Caja Blanca, Archivo Municipal, Tabacalera…) are not registered. A weekly series is often one activity per session (`149693`, `149694`), so it appears as several one-day editions.
- **Live check.** A read-only run on 2026-11-14 for all 12 libraries made 2 requests (robots.txt and the file) and returned 168 valid records, all dated: Manuel Altolaguirre 68, Cristóbal Cuevas 46, Vicente Espinel 11, Emilio Prados 9, Jorge Guillén 8, Dámaso Alonso 8, and 3 each at the other six. 9 had not ended. Nothing was persisted.
- **Empty venues.** The yearly file starts again each January, so every library carries `mayBeEmpty`; a malformed file (missing columns, wrong field counts) still fails the run.
- **Access.** robots.txt disallows `/api/`, `/revision/` and some dataset paths for `User-agent: *` and sets `Crawl-delay: 10`; the adapter checks the file path on every run and waits 10 seconds between requests.
- **Profiles.** Address, phone and email come from each library's page on `bibliotecas.malaga.eu`. Coordinates come from the city's [Bibliotecas](https://datosabiertos.malaga.eu/dataset/bibliotecas) dataset (CC BY 4.0, WGS84 CSV under `/recursos/`), matched by the library page URL it lists.
- **Two addresses checked.** The library pages and the dataset disagreed for two libraries; the maintainer confirmed the library-page addresses on 2026-11-14. Vicente Espinel (Calle Escritora Matilde del Nido) keeps the dataset point, which OpenStreetMap places within about 20 m of the library building on the corner with Calle Compositor Enrique Aranda. Jorge Guillén (Calle Eslava, 8, the former Convento de San Andrés) is about 190 m from the dataset point (given as Calle Malpica, 11), so its point is the library's OpenStreetMap node (https://www.openstreetmap.org/node/5282070645, ODbL).
- **Reuse.** The dataset is CC BY-SA 4.0. UrbanLabs publishes course facts only (title, dates, schedule, explicit free price; no descriptions or contacts), links each course to its library's page and credits "Ayuntamiento de Málaga – datosabiertos.malaga.eu (CC BY-SA 4.0)" in the footer, linking the dataset (`dataCredit` in `data/geography.json`). Published from 2026-11-14 at the maintainer's decision; all 12 libraries are active.
- **Not covered: district workshops.** Málaga's civic-centre-style courses are the Aula de Formación Ciudadana, run by the municipal company Más Cerca (https://mascerca.malaga.eu/es/servicios/aula-de-formacion-ciudadana/), reviewed 2026-11-14. The 2026–27 edition has about 140 in-person workshops across the 11 districts (computing, dance, keep-fit, painting, sewing, crafts) at Centros Ciudadanos, district council offices and social services centres, plus online workshops. They are published only as a 12-page, 16 MB InDesign PDF catalogue (`/opencms/export/sites/mascerca/.content/galerias/documentos/CATALOGO-AFC.pdf`): one row per workshop with a reference number, title, venue and schedule. Dates (5 Oct–18 Dec 2026 and 25 Jan–18 Jun 2027) and fees (€25/€40 per phase) apply to the whole programme. Schedule corrections are published only as errata on the web page, and registration needs a "Málaga en tus manos" account. The text extraction wraps titles over lines and misaligns columns, and several rows name only "Centro de Servicios Sociales Comunitarios" without saying which, so no adapter was built. `mascerca.malaga.eu/robots.txt` returns 404; the legal notice was not reviewed. The agenda dataset has none of these workshops. Revisit if Más Cerca publishes the catalogue as open data.

## Barcelona — Agenda (open dataset, mirrored nightly)

Verified on 2026-11-24 (urbanlabs#144):

- **Source.** The city agenda, [`agenda-diaria`](https://opendata-ajuntament.barcelona.cat/data/dataset/agenda-diaria) on Open Data BCN (CC BY 4.0, source "Ajuntament de Barcelona", updated daily). Its extended file `opendatabcn_agenda-ampliada-csv.csv` (~325 MB, UTF-16LE with BOM, CRLF) has one row per event and filter or contact. It names the venue in `addresses_place`, the category in `secondary_filters_fullpath` ("Agenda >> Cursos i tallers >> …") and prices in the `timetable` HTML. `agenda-cultural` is a 2021 snapshot, and the plain `agenda-diaria` CSV has no category.
- **Why a mirror.** From a home connection `robots.txt`, the CKAN API and the file all answer 200. From a GitHub Actions runner `robots.txt` and the file answer 403 and only the API answers ([run 45353590672](https://github.com/8beets/urban-open-courses-data/actions/runs/45353590672), plain curl). The block was not bypassed. On 2026-12-28 this had not changed: from a cloud server the API answers, while `robots.txt` and the portal pages return 403. The API route is not used because the portal's `robots.txt` disallows it for automated clients; it would replace the copy if the city allows it. The file is also over GitHub's 100 MB limit, so since 2027-01-01 the private `urban-open-courses-sync` repository downloads it every night on our own runner, runs `scripts/filter-barcelona-agenda.py` from [urban-open-courses-data](https://github.com/8beets/urban-open-courses-data) and commits the copy there. The portal's robots.txt disallows `/data/dataset/*/download` for crawlers; the project owner decided to download the file on the grounds that the law grants its reuse. The script keeps the "Cursos i tallers" events at casals, libraries, museums and ateneus (centres cívics are left out: they come from Miram), copying rows byte for byte. The adapter reads `es/catalunya/barcelona/agenda-diaria-cursos-i-tallers.csv` from raw.githubusercontent.com (one request per run) and fails when the copy's newest `modified` date is over 31 days old, so a forgotten refresh shows in the freshness report.
- **Coverage.** The open data has only a small share of the civic centres' courses (Casa Golferichs: 11 vs 113 in Miram; Can Basté: 1 vs 99), so it does not replace Miram. For the venues here it is the only structured source. The 2026-11-24 copy has 215 events: 151 at casals, 28 at libraries, 26 at museums and 10 at ateneus. It is well below the 644 "Cursos i tallers" shown on the casals de barri hub agenda.
- **Venues.** 68 venues are registered with `mayBeEmpty`, since courses come and go. Each lists every spelling the agenda uses in `addresses_place` (e.g. "Casal de Barri La Llacuna" and "Casal de Barri Comunitari La Llacuna"), matched exactly. Name, address, coordinates and guide id come from the city's facility datasets (`culturailleure-espaisparticipaciociutadana`, `culturailleure-bibliotequesimuseus`, `equipament-cultura-i-lleure`, `equipament-associacions`), matched by name; six renamed venues were matched by hand (the casals de gent gran are now "Espai de Persones Grans …"). The official URL is the venue's page on guia.barcelona.cat. Phone numbers are not copied: some are associations' mobiles. Not registered: Biblioteca Vilapicina i la Torre Llobeta (the agenda marks it "Tancada fins a nou avís"), Casal Artesà d'Hostafrancs and MUHBA Plaça del Rei (no facility record), one event each.
- **Records.** One record per `register_id`. The publisher's export starts every id with a stray byte-order mark, which is dropped. An event belongs to a venue when every named place on its rows is one of the venue's places. A blank place is ignored, and an event also held at another venue (e.g. Museu Marítim and Moll de la Fusta) belongs to neither. Dates are the local date of `start_date` / `end_date`. A reversed range or a missing date stays unknown. The schedule is the timetable's day and hour cells, with cells that span rows repeated. Only a base price is kept, when every timetable row states the same one: "Entrada Gratuïta" is free and "Entrada general: N €" is N euros, whatever notes follow (concessions and supplements are not represented). Ranges ("de 8.08 a 26.89 €"), monthly or yearly fees and anything else stay unknown. Cancellation is detected from the title only. Each course links to its own guide page (`https://guia.barcelona.cat/ca/detall/_<register_id>.html`; the guide ignores the slug, and its robots.txt allows detail pages). Descriptions (`body`), images and contacts are never read.
- **Live check.** A read-only run on 2026-11-24 of all 68 sources against the mirror returned 205 valid records. 5 venues were empty (their only events are held at two venues). 10 mirror events matched no venue: the three unregistered venues and events held at two venues. Nothing was persisted.
- **Reuse.** CC BY 4.0. UrbanLabs publishes course facts only and links each course to the city guide. The footer already credits "Ajuntament de Barcelona" for the city (`dataCredit` in `data/geography.json`).

## Investigated and deferred

### FAB Casa del Rellotge — official programme link

Requested programme: https://fabcasadelrellotge.cat/formacio/

Reviewed on 2026-11-06. The official page identifies training sections for capacitacions, maker workshops, older people, and families/young people. It uses WordPress/EventON calendars loaded dynamically; the initial HTML does not provide individual course records. No external registration feed was linked in the inspected page.

The host's `robots.txt` returned HTTP 200 with `User-agent: *`, `Disallow: /`, and `Crawl-delay: 300`. Its separate Googlebot/Bingbot exceptions do not apply to UrbanLabs. Automated collection stopped after that policy was read. No REST/AJAX endpoint, PDF, browser automation, or alternate user agent was used to collect courses.

The discovery page links directly to the official programme under “Otros espacios para aprender” / “Altres espais per aprendre”. The link is configured in `src/lib/institutions/linked-centres.ts`, outside the approved ingestion registry. No course dates, prices, availability, or D1 records were invented; this centre is not offered as a course filter. Importing individual editions requires permission from the centre or a permitted official feed. This linked-only centre does not contribute imported course editions or course-filter categories.

### Barcelona Open Data: civic-centre training

https://opendata-ajuntament.barcelona.cat/data/dataset/centres-civics-formacio

The dataset metadata describes annual aggregate statistics (activities, attendance, available area), not bookable course editions. It is unsuitable as a course feed. Its robots policy also disallows API paths and query-string crawling; no automated importer was implemented.

### Barcelona casals de barri comunitaris (issue #144) — reviewed 2026-11-23

https://ajuntament.barcelona.cat/casalsdebarri/ca

- **Usefulness:** high. The network has 44 community centres (Servei de Benestar i Cures Comunitàries), separate from the civic centres already ingested through Miram. On 2026-11-23 its agenda listed 856 activities, 644 of them under "Cursos i tallers", many free (498 free, 358 paid across all types).
- **Casal websites:** 23 casals link their own website, each on a different platform (e.g. `ateneuelpoblet.cat`, `cblapau.org`, `elmercatcultural.cat`, a webador.es site). The others link none. There is no shared registration platform like Miram, so per-site adapters would not be maintainable.
- **Casal pages on ajuntament.barcelona.cat:** address and description only; no activity list.
- **Hub agenda (`/casalsdebarri/ca/agenda`):**
  - The HTML shows the first 10 results.
  - "Mostra'n més" loads the rest from `/casalsdebarri/ca/api/guia/show_more/…?pg=search&…`, which `ajuntament.barcelona.cat/robots.txt` disallows (`*?pg=search&`, also `*/search/`, `*/llistat/`).
  - Filtered links (`?code0=…`) return the same first 10 results.
  - Not used.
- **guia.barcelona.cat** (the municipal guide behind the agenda):
  - Detail pages are allowed, with a 10-second crawl delay.
  - Every listing is disallowed (`/search/`, `*/llistat`, `/*pg=search`), so activities cannot be discovered there.
  - Not used.
- **Barcelona Open Data portal:** the city agenda is published as open data on `opendata-ajuntament.barcelona.cat`, the natural source. From the cloud development environment the server answered HTTP 403 to every request, including `robots.txt`, with or without the project user agent. The datos.gob.es federation answered with an Incapsula bot challenge. Neither block was bypassed. Whether the files can be read from GitHub Actions is unverified.
- **Resolved 2026-11-24:** the open-data agenda names the venue, category and prices and is CC BY 4.0. It is ingested from a mirror; see [Barcelona — Agenda](#barcelona--agenda-open-dataset-mirrored-nightly).

### Garraf (Vilanova i la Geltrú, Sitges, Sant Pere de Ribes, Cubelles…) — reviewed 2026-11-25

**Diputació de Barcelona library agenda** ("Biblioteques i bibliobusos: agenda d'activitats", dataset `actesbiblioteques_ca`):

- **Outages:** the API stopped answering on 2026-12-13 ([#174](https://github.com/8beets/urbanlabs/issues/174)) and again from 2026-12-23. Ingestion was paused both times, the second from 2026-12-25 to 2026-12-28, when a read-only run of all 169 libraries succeeded (109 records at 45 libraries). It failed again from 2026-12-30 while it answered our own runner, so since 2027-01-01 the adapter reads a nightly copy instead.
- **Source:** `https://do.diba.cat/api/dataset/actesbiblioteques_ca/format/json`, licensed CC BY 4.0 (`llicencia` in the dataset metadata), updated daily (`freq_actualitzacio: 1`), maintained by the Gerència de Serveis de Biblioteques. On 2026-11-25 it held 36,475 events from the municipal libraries of the whole province of Barcelona.
- **robots.txt:** `do.diba.cat/robots.txt` disallows only `/uploads/` and sets `Crawl-delay: 10`.
- **Fields:**
  - `acte_id` (stable), `titol`, `data_inici`, `data_fi`, `acte_organitzadors` (library), `grup_adreca` (address and coordinates);
  - `rel_municipis` (INE code, municipality, `grup_comarca`; the Garraf is comarca 17);
  - `tipus` (e.g. `Taller`, `Curs`, `Hora del conte`, `Xerrada`), `public` (e.g. `Infants`), `preu` (e.g. `Gratuït`), `dies`, `observacions_horari`, `inscripcio`, `url_inscripcions`, `acte_url`;
  - and contact phone and email (library contacts, not to be published).
- **Filtering:** by municipality with `/camp-rel_municipis/<INE>`.
- **Garraf coverage** (all events in the dataset / `Taller` or `Curs` in the 12 months to 2026-11-25 / upcoming `Taller` or `Curs`):

  | Municipality (INE)           | Events | Workshops/courses, 12 months | Upcoming |
  | ---------------------------- | ------ | ---------------------------- | -------- |
  | Vilanova i la Geltrú (08307) | 365    | 20                           | 1        |
  | Cubelles (08074)             | 219    | 26                           | 4        |
  | Sant Pere de Ribes (08231)   | 114    | 17                           | 1        |
  | Sitges (08270)               | 401    | 12                           | 0        |
  | Olivella (08145)             | 0      | –                            | –        |

  Canyelles was not checked: the code tried (08044) returned Capellades.

- **Assessment:**
  - About 75 workshops a year in the Garraf, mostly free one-off library sessions ("Taller infantil…") rather than term courses.
  - The same adapter would cover every municipal library in the province.
  - An adapter would keep `Taller` and `Curs` events, map each library (`rel_punt`, e.g. `biblioteca423964`) to a centre, use `preu` and `public`, and never publish the contact fields.

**Town-council courses — reviewed 2027-01-02.** No town offers a shared registration platform or an open dataset of its own courses. Nothing was imported.

| Town                 | What its own website has                                                                                                                                             | Status                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Sitges               | The adult education centre (CFA Sitges) lists its [2026/27 courses](https://www.sitges.cat/serveis/ensenyament/formacio-dadults/cursos-i-tallers-2026-2027) as HTML. | Usable, no reuse terms published. Ask first.                                                                  |
| Vilanova i la Geltrú | A [municipal agenda](https://www.vilanova.cat/agenda/resultats_cerca) as HTML, and the civic centres' programme as a quarterly PDF.                                  | Blocked by the legal notice. Ask first.                                                                       |
| Cubelles             | Agenda and news pages for single workshops and the Espai Jove, older people's and Centre Violeta programmes (seen in search results only).                           | `cubelles.cat` resets connections from the cloud; robots.txt and terms not read.                              |
| Olivella             | Agenda pages for single workshops (seen in search results only).                                                                                                     | `olivella.cat` resets connections from the cloud; robots.txt and terms not read.                              |
| Sant Pere de Ribes   | No course listing found in search results: a page about the Centre Cívic L'Espai, and PDF catalogues.                                                                | Site not read: its server sends the wrong intermediate certificate, so TLS verification fails.                |
| Canyelles            | Older PDF leaflets in search results (Artifex 2024–25, older people's activities 2023).                                                                              | Its robots.txt answers 403 with a CAPTCHA page, so nothing else was requested. Blocked for automated clients. |

- **Sitges (CFA Sitges):**
  - The short courses ("tastets") are on three pages (artistic, technological, cultural) with labelled fields per course: dates, times, enrolment period, draw date and fee. On 2027-01-02 they held 29 editions, 21 of them starting after that day. Dates are day lists without a year ("18 i 25 de gener, 1,15, 22 de febrer i 1 de març"), so the year has to come from the course year in the page's address. Some courses have two editions in one block.
  - Languages and memory courses are year-long, with one timetable per level or group.
  - Teachers' names are on the pages and must not be stored.
  - `www.sitges.cat/robots.txt` restricts only Googlebot. The [policies page](https://www.sitges.cat/politiques) covers cookies and privacy and says nothing about reuse. `culturasitges.cat` lists shows, exhibitions and guided routes, not courses.
  - It needs its own adapter. Draft request in `docs/sitges-permission-request.md`.
- **Vilanova i la Geltrú:**
  - The agenda had 129 events on 2027-01-02, 7 of them in "Tallers, formacions i cursos" (`cat67`); one of the 7 is the civic centres' whole programme. Event pages give dates, times, price, venue and coordinates. `/agenda/rss.xml` covers only the next seven days.
  - Most courses are in the [winter 2027 programme](https://www.vilanova.cat/doc/doc_70523752.pdf) of the Xarxa de Centres Cívics, a PDF with activity, centre, day and time, duration, price and organiser. Many are run by associations with the price "A consultar", and the file's address changes every quarter.
  - There is no robots.txt: the address returns the site's HTML.
  - The [legal notice](https://www.vilanova.cat/avis_legal) does not allow reproduction, distribution or public communication of the contents without authorisation, unless the law permits it. Draft request in `docs/vilanova-i-la-geltru-permission-request.md`, which also asks for the programme as open data.
  - IMET (`www.imet.cat`), the municipal education and employment institute, could not be read because its TLS certificate chain does not verify. Search results show training for jobseekers funded by the Servei d'Ocupació de Catalunya, not open workshops.

**Status (2026-11-29, issue #152):** the library agenda is ingested for the Garraf.

- **Section:** the Garraf is an area section, `/es/garraf/…` ([ADR 0014](adr/0014-area-sections.md)), with one centre per library in `data/centres/es/garraf.json`. Cards show each library's municipality.
- **Libraries:** the seven in the dataset, as `rel_punt`:
  - Cubelles: Mn. Joan Avinyó (`biblioteca373323967`)
  - Sant Pere de Ribes: Josep Pla (`biblioteca423056`), Manuel de Pedrolo (`biblioteca423580`)
  - Sitges: Santiago Rusiñol (`biblioteca423136`), Josep Roig i Raventós (`biblioteca423660`)
  - Vilanova i la Geltrú: Joan Oliva i Milà (`biblioteca423980`), Armand Cardona Torrandell (`biblioteca424040`)

  Canyelles and Olivella have no library events in the dataset. The 100 Vilanova events without a library (`rel_punt` empty) are not imported.

- **Centre details:** addresses, coordinates, phones and emails come from each library's point record (`https://do.diba.cat/api/tipus/punt/camp-punt_id/<id>/format/json`). Official links are the library's page on the Biblioteca Virtual (`https://bibliotecavirtual.diba.cat/ca/<municipality>-biblioteca-<name>`, all seven checked on 2026-11-29; robots.txt there allows everything), because the records' `url_general` is malformed for one library and shared by both Vilanova libraries.
- **Adapter (`diba-biblioteques`):**
  - Reads the nightly copy in [urban-open-courses-data](https://github.com/8beets/urban-open-courses-data) (`es/catalunya/diputacio-de-barcelona/actesbiblioteques-vigents.json`), once per run, shared by every library, and fails when the copy is over 7 days old. The private `urban-open-courses-sync` repository makes it on our own runner, because the API drops connections from cloud servers: it reads `/camp-data_fi-greaterequal/datetime:now/pag-ini/…/pag-fi/…`, the province's events that have not ended (989 on 2027-01-01), 10 seconds apart, and leaves out contact phones and emails. Each library keeps its own events (`rel_punt`) in its own municipality (`rel_municipis.ine`).
  - Keeps `tipus` `Taller` or `Curs` events of the library that have not ended.
  - Maps `acte_id`, `titol`, the start and end dates, a schedule from `dies`, the start time and `durada`, the price (only `Gratuït` → free), a single `public` value as the category (so the audience rules apply), and `acte_url` (only on bibliotecavirtual.diba.cat) as the link. Contact fields are never read.
- **Credit:** "Diputació de Barcelona – Xarxa de Biblioteques Municipals (CC BY 4.0)", linking to the dataset page on dadesobertes.diba.cat.
- **On 2026-11-29** a live run found 6 upcoming workshops at 3 libraries.

**Province of Barcelona (2026-11-29):** the same adapter now covers every comarca with a municipal library, as area sections: Alt Penedès, Anoia, Bages, Baix Llobregat, Barcelonès, Berguedà, Maresme, Moianès, Osona, Vallès Occidental and Vallès Oriental (plus the Garraf). The libraries come from the Diputació's library points (`https://do.diba.cat/api/dataset/biblioteques/format/json`, 238 on 2026-11-29), generated into `data/centres/es/<comarca>.json`; each official link was checked on the Biblioteca Virtual one by one. Contact phones are taken only when the record has a real number (some say "XXX XXX XXX"). One library (`biblioteca448834578`) has no coordinates in the source and has no map marker. 162 libraries were added; 19 more are left out until each has a verified official page: their Biblioteca Virtual page was not found under any spelling tried, and their own record's link is missing, shared, plain HTTP or a town homepage. They are the 7 libraries of L'Hospitalet de Llobregat (Bellvitge, La Florida, La Bòbila, Josep Janés, Can Sumarro, Plaça d'Europa, Tecla Sala, which have their own network site), La Roca del Vallès, Les Franqueses del Vallès (2), La Llagosta, La Garriga, El Pont de Vilomara i Rocafort, El Masnou, Begues, Vallirana, El Bruc, Sant Pere de Riudebitlles and El Papiol. Mobile-library (bibliobús) events have no municipality and are not imported. Barcelona (42 libraries, 13 already from the city agenda), El Prat de Llobregat (1) and Sabadell (7) are left out for now; see [ADR 0014](adr/0014-area-sections.md). A live run on 2026-11-29 found 211 upcoming workshops or courses at 82 of the added libraries.

### Paused cities — terms re-checked 2026-12-28

- **Tarragona, Reus, Alicante and Vitoria-Gasteiz:** the legal notices still carry the restrictions that led to the pauses, so these cities still need written permission.
- **Sabadell:** not re-checked. `web.sabadell.cat` reset every connection from the cloud environment.
- **Generalitat de Catalunya, "Agenda cultural de Catalunya (per localitzacions)"** (`rhpv-yr4f` on analisi.transparenciacatalunya.cat, open API): not a substitute. It lists theatre, concerts and exhibitions; the current entries for Tarragona, Reus and Sabadell include no courses or workshops.

### New city candidates — reviewed 2027-01-01

- **Palma (casals de barri):** nine Miram hosts (`escorxador`, `catalinajonquet`, `songotleu`, `campserralta`, `jordihostalot`, `peregarau`, `santagusti`, `soncladera`, `canavessardina`, all `.miram.cloud`). The adapter read the first two unchanged: 122 courses starting in January 2027. The centres' site (`casalsdebarri.cat`) links its "Avís legal" to a cookies page and `www.palma.es` resets connections from the cloud, so the reuse terms are unknown. Ask the city before registering them.
- **Sant Just Desvern:** `xecsantjust.miram.cloud` (centre code 9901), 27 upcoming workshops read unchanged. Its [legal notice](https://www.xecsantjust.cat/avis-legal/) grants no licence to reuse content, so it needs permission.
- **Alcobendas (reviewed 2027-01-02):** has an open "Cursos" dataset at `https://datos.alcobendas.org/dataset/cursos`, but the host answers 403 to cloud servers and to our local runner, `robots.txt` included. The maintainer supplied its content: 123 courses not ended, with titles, dates and numeric venue codes but no link, price, schedule or stable id. Its licence is open but stated in different ways. Ask the city for access first.
- **Oviedo (2027-01-02):** `actividadesoviedo.es` is readable, but its legal notice forbids commercial reproduction without authorisation. **Basauri:** the [legal notice](https://www.basauri.eus/es/aviso-legal) reserves all rights. Both need permission.
- **Santander (2027-01-02):** read from our local runner, because the site drops cloud connections. The 2026–27 programme is a PDF and the pages link no legal notice. Needs permission and a data file. **Getafe:** `ocio.getafe.es` only shows a login page.
- **Murcia (2027-01-02):** [Enclave Cultura](https://www.enclavecultura.com/talleres/talleres.php) lists 320 workshops with centre, dates, times and links. It answers 403 to the cloud and was read from our local runner. Its [legal notice](https://www.enclavecultura.com/aviso-legal.php) allows personal, non-commercial use and sharing without changes (CC BY-NC-ND 4.0), so it needs permission.
- **Estepona:** its [municipal agenda](https://www.estepona.es/datos-abiertos/agenda-eventos) is CC BY 4.0 JSON, but none of its 10 current entries on 2027-01-01 was identifiable as a workshop.
- **Sevilla:** about 1,794 workshops a year, published as one PDF per district. The [legal notice](https://www.sevilla.org/aviso-legal) forbids reproduction without authorisation.
- **A Coruña:** the civic-centre programme is a PDF per centre. The [legal notice](https://www.coruna.gal/web/es/aviso-legal) cites Ley 37/2007's reuse conditions but also forbids reproducing the portal's contents.
- **Burgos:** `www.aytoburgos.es` resets connections from the cloud; not reviewed.
- **Rivas Vaciamadrid:** separate registration forms and leaflets, no course catalogue.
- **Euskadi cultural agenda:** CC BY 4.0 confirmed on its [catalogue page](https://opendata.euskadi.eus/catalogo/-/kulturklik-agenda-cultural/), but only 51 type 11 entries had not ended, many of them talks or single events.

### Other cities — reviewed 2026-11-13

One request per site (robots.txt and the listing page) with curl's default user agent. No block was bypassed, and nothing was imported. Revisit when the site or its policy changes.

| City                     | Source                                                                                                               | Problem found                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pamplona (Civivox)       | pamplonaescultura.es → `alaia.pamplona.es/publico/portal/listadoeventos.aspx`; bookings on `aytopamplona.nubapp.com` | The WordPress site allows everything in robots.txt but has no course records. Courses are in an iframe to the Alaia portal, and that portal answers non-browser clients (robots.txt included) with a 302 to www.pamplona.es. Blocked for automated clients. Civivox event bookings also run on Nubapp; see [Pamplona Civivox on Nubapp](#pamplona-civivox-on-nubapp--reviewed-2026-11-14). |
| Donostia / San Sebastián | donostiakultura.eus (Donostia Kultura, ~600 courses a year)                                                          | robots.txt allows paths without a query string, but Cloudflare answers every page with a 403 challenge ("Attention Required"). Blocked.                                                                                                                                                                                                                                                    |
| Valencia                 | universitatpopular.com (Universitat Popular)                                                                         | Cloudflare managed challenge on every path, robots.txt included. Blocked.                                                                                                                                                                                                                                                                                                                  |
| Bilbao                   | bilbao.eus (municipal courses and the open-data catalogue)                                                           | robots.txt has `User-agent: *` / `Disallow: /` for the whole host. No course dataset was found in the open-data catalogue, which is on the same host.                                                                                                                                                                                                                                      |
| Granollers               | granollers.cat (Xarxa de Centres Cívics)                                                                             | The programme is published only as a seasonal PDF. `inscripcions.granollers.cat` redirects to an AOC login.                                                                                                                                                                                                                                                                                |
| Cornellà de Llobregat    | agenda.cornella.cat                                                                                                  | No robots.txt (404), and the activity pages (`fitxa.aspx?idAct=`) are readable HTML with labelled fields (Quan, Horari, Organitza, venue). However, the training category ("Mapa capacitació") listed only two library workshops. The civic-centre courses are published as seasonal PDFs. Not worth an adapter yet. `inscripcions.cornella.cat` returns 403.                              |
| Gijón                    | gijon.es (Universidad Popular)                                                                                       | Only per-district PDF agendas and leaflets. Registration goes through the citizen card or app. No structured listing was found. The city agenda is open data and is published (see the Gijón section above).                                                                                                                                                                               |
| Valladolid               | valladolid.es (centros cívicos)                                                                                      | One PDF programme per civic centre. No structured listing was found.                                                                                                                                                                                                                                                                                                                       |
| Lleida                   | paeria.cat (centres cívics and locals socials)                                                                       | Yearly PDF activity guide. Some registrations go through neighbourhood associations. No structured listing was found.                                                                                                                                                                                                                                                                      |

| Terrassa | terrassa.cat | Registration is through the e-government portal (seuelectronica). No public course listing was found. |

The Tarragona/Reus registration platform was also probed under `inscripcions.<town>.cat` for 18 Catalan towns:

- Granollers (login) and Cornellà (403) are covered in the table above.
- Lleida (`inscripcions.paeria.cat`) and Salt failed TLS verification and were not inspected further.
- Rubí timed out.
- The remaining 13 hosts do not resolve.

No other town on that platform was found.

### Pamplona Civivox on Nubapp — reviewed 2026-11-14

`https://aytopamplona.nubapp.com/api/v4/activities/activities-calendar/guests?app_version=…&id_application=75702898&start_timestamp=DD-MM-YYYY&end_timestamp=DD-MM-YYYY&last_timestamp=…`

- **Shape.** An unauthenticated JSON endpoint behind Nubapp's guest booking app (Nubapp is a third-party booking platform). Each entry in `data.activities_calendar` is one session: `id_activity_calendar`, `id_activity`, `name_activity`, `start_timestamp`/`end_timestamp` (local wall-clock time, no zone), `cancelled`, `n_capacity`, `n_inscribed`, `n_waiting_list`, `blocked_venues` (Civivox centre names tagged `[ES]…[EU]…`), `is_course`, `min_age`/`max_age`, `id_language`, `id_category_activity`, `guest_prices`, `guest_info.price`, `image`, and an HTML `description` with Spanish and Basque text. Past sessions are not returned (a window ending before today came back empty).
- **Content.** 64 sessions from 15 Nov 2026 to 31 Jan 2027, all `is_course = 0`: cinema, theatre, concerts, talks, guided visits, plus a few one-off workshops (3D printing, stop-motion, cooking). The term-long Civivox courses are not in this feed; they stay on the Alaia portal.
- **Access blocked.** `aytopamplona.nubapp.com/robots.txt` returns `User-agent: *` / `Disallow: /`. Six requests reached the host (the November window, `robots.txt`, the home page and three date-window probes) before that policy was read. Nothing was stored or imported, and automated collection stopped once the policy was read. No adapter was built.
- **Next step.** Since the feed has almost no courses, permission is only worth asking for if one-off workshops are in scope. A draft request is in `docs/pamplona-permission-request.md`.

### Regional and municipal open data — reviewed 2026-11-14

Checked for course feeds in open-data portals and APIs, since the city websites above block automated clients. Read-only requests from a cloud server, with a browser user agent where noted; no block was bypassed and nothing was imported.

**Euskadi cultural events API — usable candidate.** `https://api.euskadi.eus/culture/events/v1.0` (the Kulturklik agenda) is public JSON with no key: about 20,400 events, paginated with `_elements` and `_page`. Type 11 "Formación" (`/events/byType/11`) had 313 events on 2026-11-14. Other types may hold workshops: 14 "Actividad Infantil", 6 "Conferencia". `/eventType` lists them. Filter paths by municipality returned 404, so a city filter would use `municipalityNoraCode` on our side.

- **Fields.** Spanish and Basque name and description (HTML), `startDate`/`endDate` (UTC midnight, the overall range), `openingHoursEs` (free text), `priceEs` (free text), venue (`establishmentEs`), municipality with NORA code and coordinates, `sourceNameEs`/`sourceUrlEs` (the original organiser page) and `language` (`ES`, `EU`, `EN`, `VI`; `VI` is undocumented, possibly bilingual).
- **Coverage of type 11.** Vitoria-Gasteiz 62 (29 from the city's own agenda: crafts, family and intergenerational workshops), Donostia 61 (35 Tabakalera; Larrotxene, San Telmo, EHU summer courses at Palacio Miramar), Bilbao 60 (Azkuna Zentroa, Guggenheim, Bellas Artes, Museo de Reproducciones, Biblioteca Foral, BilbaoArte, JAZZON), Getxo 8, Pamplona 9, and 1–7 in about 55 other towns, including the French Basque Country. Mostly arts and culture workshops; few are general adult-education courses.
- **Not suitable as-is.**
  - The municipal catalogues appear only as single announcements: Bilbao's "Cursos y talleres culturales 2026-2027", "Cursos Donostia Kultura 2026-2027: abierta la matriculación", Pamplona's "CURSOS CIVIVOX".
  - Enrolment notices and talks are mixed in with courses. A cancellation shows only in the title ("(suspendido) …").
  - Prices can be non-prices ("Inscripción", "septiembre 2026", "Adulta/o, Menor de 12 años").
  - Dates are often the enrolment window or the whole programme (ZAWP ukulele: 2023→2033).
  - Recurring sessions appear as separate events. One course can be listed twice by different organisers.
  - Vitoria's names carry undecoded HTML entities (`&quot;`). Some events have no venue or municipality.
- **Before an adapter.** Reuse licence of the API not yet confirmed (the Bilbao agenda dataset below is CC BY 4.0, which does not necessarily cover it). Access from GitHub Actions/Cloudflare not yet verified.
- **SPARQL.** `https://api.euskadi.eus/sparql/` has no event graph: catalogue (DCAT), legislation, NORA places, directory and heritage. Whole-store scans return HTTP 500.

**Bilbao "Agenda Municipal" dataset.** Listed on Open Data Euskadi (`opendata.euskadi.eus/catalogo/-/agenda-municipal-bilbao/`, CC BY 4.0). Its XML and JSON distributions are on `www.bilbao.eus`, whose F5 firewall answered HTTP 403 to every request from this server, robots.txt and home page included.

**Donostia.** Open Data Euskadi lists only Donostia's contract registers. The city's CKAN portal `www.donostia.eus/datosabiertos` (143 datasets) returns 429 unless requests are spaced about 20 seconds apart. Its only related dataset, `actividades-dk`, has no title, licence or description and is a 28-row count of bilingual activities by type and audience (Aug 2025): statistics, not courses. Donostia Kultura (623 courses for 2026–27 by its own announcement) is still behind the Cloudflare block in the table above.

**València.** The city's CKAN portal `opendata.vlci.valencia.es` (268 datasets) has no agenda or course dataset; it resets connections when requests are close together. Venue layers exist (`joventut-juventud`, `centros-educativos-en-valencia`, `majors-mayores`; CC BY, via `geoportal.valencia.es`). The city agenda is HTML only.

**Galicia.**

- Vigo's CKAN `datos-ckan.vigo.org` (172 datasets, ODC-BY) has `agenda-cultura`, but its only file is `https://datos.vigo.org/data/axenda/agenda-hoy.json`. It is today's agenda only (44 entries on 2026-11-14, 26 permanent), with title, dates, category code and venue. There is no description, price, link or time, and courses appear only as programme umbrellas (library and Casa das Mulleres programmes). Vigo publishes useful venue datasets (`centros-culturales`, `distritos-bibliotecas`, `sociedad-centros-*`, `educacion-centros-*`).
- No course or agenda datasets were found for A Coruña, Santiago, Lugo, Ourense, Pontevedra or Ferrol. Listing their datasets on datos.gob.es by publisher code returned 0 for all, but the codes were not verified, so this is inconclusive.
- `abertos.xunta.gal` reset every connection and was not inspected.

**Andalucía — Málaga "Agenda 2026" (published; see the Málaga section above).** `https://datosabiertos.malaga.eu/recursos/cultura/agenda/2026.csv` (CC BY-SA 4.0; earlier years were CC BY 4.0), described as updated daily, with entries through December 2026. The portal's robots.txt disallows `/api/` and sets `Crawl-delay: 10`; the `/recursos/` files are allowed. One CKAN `package_show` request was made before the policy was read; nothing else under `/api/` was requested.

- **Shape.** UTF-8, comma-separated, quoted strings, LF line endings, multi-line descriptions. 1,274 rows on 2026-11-14 for 814 activities (`ID_ACTIVIDAD`, the stable external id) in 135 events (`ID_EVENTO`). An activity repeats once per extra category or specialty (and sometimes image), so rows must be grouped by `ID_ACTIVIDAD`.
- **Fields.** Name (sometimes with HTML), description (HTML), `F_INICIO`/`F_FIN` (`dd/mm/yyyy 00:00:00`, local dates), `HORARIO` (free text), venue name, street and district (`EQP_*`) or `OTROS_LUGARES`, audience, `PRECIO` (free text), registration dates (`F_INICIO_INS`/`F_FIN_INS`, `dd-MON-yy`), website, phone, email. `ORGANIZA` is nearly always empty.
- **Courses.** 375 activities are `CATEGORIA` "Cursos y talleres", 36 of them not yet ended on 2026-11-14: library reading clubs, poetry, family and children's chess workshops (about 150, specialty "Literatura"); municipal employment and skills courses (photography, garment making, heavy-goods licence, IT literacy, mindfulness); MUCAC museum family workshops. Price is almost always "Gratuito", sometimes with registration text.
- **Not suitable as-is.** About a third of the current courses are online ("Online", "Webinars") and out of scope. A weekly series can appear as one activity per session with equal start and end dates (`149693`, `149694`). Many employment courses list an individual staff email, which should not be stored. One character was lost in encoding (a bullet shown as `¿`). The `metadata_modified` date (2026-03-26) does not move with the daily updates; check freshness over several days before relying on it.
- **Fixture.** `tests/fixtures/malaga-agenda.csv` (see `tests/fixtures/README.md`), used by `tests/unit/malaga.test.ts`.

**Andalucía — Junta de Andalucía.** The CKAN catalogue at `www.juntadeandalucia.es/datosabiertos/portal` (robots.txt restricts only some listing parameters) has no course or workshop agenda. "Cursos de Formación Profesional para el Empleo (FPE) de ámbito estatal" (CC BY 4.0) is current, but the ten newest courses sampled through its Atom feed were all online ("Teleformación") with no location. "Agenda de eventos organizados por la Junta de Andalucía" (CC BY 4.0) covers government events; its CSV/JSON/OpenAPI files are on `datos.juntadeandalucia.es`, which was not checked. Granada and Córdoba are covered below; Sevilla and the other provincial capitals were not checked.

**Andalucía — Granada** (reviewed 2026-11-14). The civic centres (Albayzín, Beiro, Chana, Genil, Norte, Ronda, Zaidín…) run a yearly workshop programme through the Participación Ciudadana area, which press releases put at about 122 courses and 3,683 places. Registration is through the city's online office, and the programme is published as a PDF (`talleres-centros-civicos.pdf` on `www.granada.org`). No open dataset was found. `www.granada.org` answered "Access Denied" (Akamai) to every automated request, robots.txt included, so nothing was reviewed further and no block was bypassed. Ley 37/2007 (consolidated text on BOE, last updated 2023-05-09) gives a right to reuse published public documents under the article 8 conditions (no alteration or distortion, cite the source, give the last-updated date) and a request procedure with a 20-day decision period (article 10). It says nothing about automated access or crawling, and article 5.3 does not oblige administrations to create or adapt formats. A draft article 10 request asking for open data or allowed automated access is in `docs/granada-permission-request.md`.

**Andalucía — Córdoba** (reviewed 2026-11-14). No municipal open-data portal or course dataset was found; the Diputación's provincial catalogue covers the province, not city courses.

- **Agenda.** The city's agenda, the "Agenda única" (`agendaunica.cordoba.es`, WordPress; robots.txt disallows only `/wp-admin/`), exposes its posts through the WordPress REST API. Type `evento` has 2,189 posts. Event dates and venues are not in the API fields: only `localizacion`/`organizadores` term ids, with dates in the rendered page through the "vortice-calendar" plugin. The content is mostly concerts, competitions, fairs and festivities: 7 of the latest 100 titles mention a workshop or contest, and only 2 are workshops. The `workshop` type ("talleres") holds 2 posts from 2021, one a test.
- **Other sources.** The participation office's activities site (`participa.cordoba.es`) answered with an Imperva (Incapsula) block, and its robots.txt allows everything. The older people's activity pages on `www.cordoba.es/ciudadania/mayores` were not reviewed further.
- **Verdict.** Not a course source as it stands.

**Castilla y León — regional cultural agenda.** The Junta de Castilla y León publishes "Eventos de la agenda cultural categorizados y geolocalizados" (CC BY 4.0) on its OpenDataSoft portal (`analisis.datosabiertos.jcyl.es`, Explore API v2.1 under `/api/`; robots.txt disallows the `/explore/…/download` and RSS/Atom paths, not the API). It held 610 events on 2026-11-14, updated daily. Fields: title, HTML description, `tematica` (Taller, Conferencia, Club de lectura…), `categoria` (only 54 are "Conferencias y Cursos"), start date (end date often empty), start time as text, price (mostly empty), audience, venue with street, postcode and coordinates, and a link to the organiser's page. Almost all events are at the Junta's own public libraries and museums: for the cities of Salamanca and Valladolid, 78 of 86 events are at the Biblioteca Pública de Salamanca and the Biblioteca de Castilla y León. About 20 are workshops: digital skills for people over 60, children's robotics and music, family crafts, flamenco and traditional dance. Most are single sessions, and each session of a series is a separate event. A small but clean candidate for the regional libraries; municipal centres are not in it. The portal reset several connections during the review.

**Castilla y León — Salamanca.** The city's CKAN portal (`opendata.aytosalamanca.es`) has "Actividades Centros Municipales" (GFDL, last updated July 2024), which is a 73-row count of activities by type per municipal integrated centre (e.g. "CMI Tejares; TALLERES FORMATIVOS; 3"): statistics, not courses. The portal reset connections and returned 502 for robots.txt during the review. No course listing was found; the municipal libraries publish their programme as a quarterly PDF.

**Castilla y León — Valladolid.** Besides the per-centre PDF programmes noted above, the city's open-data catalogue page on `www.valladolid.es` answered 403 to an automated request, and no agenda or course dataset was found by search. The catalogue also lists a "Centros de participación ciudadana" dataset; its methodology document describes a list of the civic centres, which was not opened.

**Extremadura — Badajoz and its region** (reviewed 2026-11-14).

- **Badajoz city.** The Universidad Popular de Badajoz (the city's Servicio de Emprendimiento, Empleo y Formación) offers 50 courses with 832 places in its first 2026–27 call. Pre-registration ran 11–28 September through a web form, and places were drawn by lot. The announcement page is HTML (https://www.aytobadajoz.es/es/ayto/especiales/especial/60185/universidad-popular-de-badajoz-cursos-2026-2027-1-edicin/), but the course list, leaflet and admission lists are PDF attachments under `/files/archivos/`, which `www.aytobadajoz.es/robots.txt` disallows for all crawlers (`Disallow: *.pdf$`), so they were not fetched. The free Spanish-for-foreigners classes and the digital-skills space are described in the page text only, with timetables but no individual courses. The municipal sports foundation's courses (`/es/fmd/cursos`: padel, tennis, swimming, fitness) are also PDF attachments per quarter. The city agenda (`/es/ayto/agenda/`) is HTML event pages with no feed found, mostly one-off events.
- **Diputación de Badajoz (province).** The CKAN portal `datosabiertos.dip-badajoz.es` reset every connection and returned HTTP 500 for robots.txt, so it was not inspected. On datos.gob.es its only matching dataset is parks and recreation areas.
- **Junta de Extremadura (region).** No cultural agenda or course dataset was found. Its 2026 open-data catalogue lists 51 datasets; the culture-related one is heritage sites (Bienes de Interés Cultural), not events. The datos.gob.es keyword searches (agenda, cultura, cursos, talleres, ocio) matched no Extremadura dataset beyond the Diputación's parks, though four of the eight searches failed through the proxy.

## Adding an institution

A centre is one JSON record in `data/centres/<country>/<city>.json` (lower-case ISO country, seeded city ID; for example `es/barcelona.json`). The registry (`src/lib/centres/registry.ts`) validates every record with Zod when it loads, and the approved sources and reviewed profiles are generated from it. No per-centre code is needed for a platform that already has an adapter.

1. Find the centre's registration link from its official website or the municipal directory. Do not guess hosts.
2. Run `npm run centre:probe -- <registration URL>`. It checks `robots.txt` (stopping if a policy exists), reads the public navigation and footer, and prints a draft record. Add `--full` for a bounded, rate-limited crawl without persistence that lists category counts and sample titles for review.
3. Complete every `TODO` by hand from official sources: identity, official URL, address, phone, email, and coordinates with their source URL and verification date. The schema rejects drafts that still contain placeholders, and it never prefills profile values.
4. Document each exclusion (shows, online-only workshops, services) with a `reason`; exclusions without one fail validation. Registration hosts must be `https` on an approved Miram host (`*.inscripcionscc.com`, `*.miram.cloud`).
5. For a new city, create the file and import it in `src/lib/centres/registry.ts`; a test fails if a data file is not registered or a record sits in the wrong file.
6. A centre whose source may not be reused yet gets `pausedReason` (a documented reason). It stays validated in the registry but is excluded from `sources`, so it is never ingested, scheduled or published.
7. For a seasonal centre that can legitimately publish no courses, set `registration.mayBeEmpty: true`. A well-formed empty listing is then a successful run with zero editions (existing editions are kept and age out by their end dates); a broken or changed page still fails. Verify on the live site that the listing is empty before setting it.
8. Add a saved one-card fixture only if the centre's markup differs from existing fixtures, then document verified behaviour in this file.

Reuse Miram extraction only after the probe shows the standard markup. A different platform needs its own adapter and a new member of the `registration` union in `src/lib/centres/schema.ts`.

## Centre directory locations and contacts

Eleven centre locations and contacts were manually verified on 2026-11-06, and those of Fort Pienc, Barceloneta, Baró de Viver and Can Castelló on 2026-11-08, against
Barcelona City Council's public municipal directory (`guia.barcelona.cat`). Exact
source URLs, coordinates and verification dates live in
the `profile` of each record in `data/centres/`. Coordinates come from each official detail
page's `loadmapdetall(latitude, longitude, ...)` map configuration, without geocoding
or estimating an address. Public detail pages were fetched respecting the guide's
10-second crawl delay. Profile updates are reviewed explicitly, separately from
course extraction. FAB Casa del Mig's municipal entry currently reports temporary
closure; its page displays that notice without assuming courses are cancelled.

Directory and individual centre pages share a locally bundled Leaflet map component,
with OpenStreetMap raster tiles, verified markers and visible attribution. Centre
pages retain larger-map links and municipal location provenance. Unknown locations
show an address-search link and an explicit unverified-location message. There is
no runtime geocoding, map API key or paid map service. Leaflet and its CSS load only
when a map approaches the viewport. Without JavaScript, directory links and centre
location links remain available. Routine E2E tests intercept tile requests and
verify markers without contacting live map services.
