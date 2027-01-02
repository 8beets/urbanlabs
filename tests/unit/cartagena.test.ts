import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fakeSource } from '../helpers/source';
import {
  cartagenaPriceCents,
  cartagenaRows,
  courseVenues,
  coursePage,
  createCartagenaAdapter,
  currentRows,
  isHeldAt,
} from '../../src/lib/ingestion/adapters/cartagena-datos-cursos';
import { courseRecordSchema } from '../../src/lib/ingestion/validation/record';
import { sources } from '../../src/lib/sources';

const bytes = readFileSync(
  new URL('../fixtures/cartagena-cursos.csv', import.meta.url),
);
const rows = cartagenaRows(new TextDecoder('windows-1252').decode(bytes));
const row = (id: string) => rows.find((r) => r.id === id)!;
const source = sources.find((s) => s.platform === 'cartagena-datos-cursos')!;
const LUZZY = 'Ramón Alonso Luzzy';
// The shape of a course page; the footer names the centre on every one.
const page = (venue: string) =>
  `<body><p><strong>Horario:</strong> Lunes</p>${venue}<footer><p>Contacto</p><p>Centro Cultural Ramón Alonso Luzzy, Calle Jacinto Benavente, 7</p></footer></body>`;
const AT_LUZZY = page(
  '<div><strong>Lugar:&nbsp;</strong>Centro Cultural &quot;Ram&oacute;n Alonso Luzzy&quot;.<br />Plazas: 15</div>',
);
const ELSEWHERE = page(
  '<p><strong>Lugar:</strong> Asociación de Vecinos de Isla Plana.</p>',
);

describe('Cartagena course dataset', () => {
  it('keeps the Universidad Popular courses that have not ended', () => {
    expect(rows).toHaveLength(6);
    const ids = (today: string) =>
      currentRows(rows, today)
        .map((r) => r.id)
        .sort();
    expect(ids('2027-01-02')).toEqual(['1693', '1719', '1795', '1809']);
    // The last day of a course still counts.
    expect(ids('2027-05-28')).toEqual(['1693', '1719']);
    expect(ids('2027-05-29')).toEqual([]);
  });

  it('rejects a CSV without its columns or with broken rows', () => {
    expect(() => cartagenaRows('"id";"x"\n"1";"2"\n')).toThrow('lacks column');
    const text = new TextDecoder('windows-1252').decode(bytes);
    expect(() => cartagenaRows(`${text}"1";"2"\r\n`)).toThrow(
      'wrong number of fields',
    );
  });

  it('follows only course pages on the approved host', () => {
    expect(coursePage(row('1719'))).toBe(
      'https://up.cartagena.es/artesanias_detalle.asp?id=2459',
    );
    // Published with the title in place of the address.
    expect(coursePage(row('1809'))).toBeNull();
    for (const href of [
      'https://up.cartagena.es.example.org/a_detalle.asp?id=1',
      'http://up.cartagena.es/a_detalle.asp?id=1',
    ])
      expect(
        coursePage({ ...row('1719'), notes: `<a href='${href}'>aquí</a>` }),
      ).toBeNull();
  });

  it('reads the venue line, never the footer address', () => {
    expect(courseVenues(AT_LUZZY)).toEqual([
      'Centro Cultural "Ramón Alonso Luzzy".',
    ]);
    expect(
      courseVenues(
        page('<p><b>LUGAR</b></p><p>Huerto Urbano José M.ª Lapuerta</p>'),
      ),
    ).toEqual(['Huerto Urbano José M.ª Lapuerta']);
    expect(courseVenues(page('<p>Práctica: Lugar por determinar</p>'))).toEqual(
      [],
    );
    expect(isHeldAt(courseVenues(AT_LUZZY), LUZZY)).toBe(true);
    expect(isHeldAt(courseVenues(ELSEWHERE), LUZZY)).toBe(false);
    expect(isHeldAt([], LUZZY)).toBe(false);
    expect(isHeldAt([`C.C. ${LUZZY}`, 'Parque Torres'], LUZZY)).toBe(false);
  });

  it('publishes only a complete price', () => {
    expect(cartagenaPriceCents('Gratuito')).toBe(0);
    expect(cartagenaPriceCents(' Pago único sin bonificación 150 €')).toBe(
      15000,
    );
    expect(cartagenaPriceCents('Matrícula 21 € / Mensualidad 24 €')).toBeNull();
    expect(cartagenaPriceCents('Mensualidad 10 €')).toBeNull();
    expect(cartagenaPriceCents('')).toBeNull();
  });
});

describe('Cartagena adapter', () => {
  const run = (
    pages: Record<string, string>,
    now = '2027-01-02T10:00:00Z',
    robots: string | null = null,
  ) => {
    const { options, requests } = fakeSource((url) => {
      if (url.pathname === '/robots.txt') return robots;
      if (url.pathname.endsWith('/csv.asp')) return new Response(bytes);
      const html = pages[url.searchParams.get('id')!];
      // Course pages are Windows-1252 too; these only need Latin-1.
      return html === undefined
        ? null
        : new Response(Buffer.from(html, 'latin1'));
    });
    return {
      records: createCartagenaAdapter(
        options,
        () => new Date(now),
      ).fetchRecords(source),
      requests,
    };
  };

  it("publishes the dataset's facts for courses held at the centre", async () => {
    const { records, requests } = run({ 2459: AT_LUZZY, 2438: ELSEWHERE });
    const result = await records;
    // 2566 is missing, so its venue is unknown and it is left out.
    expect(result).toEqual([
      {
        externalId: '1719',
        title: 'PATCHWORK Y CREACIÓN TEXTIL Viernes Mañana',
        officialUrl: 'https://up.cartagena.es/artesanias_detalle.asp?id=2459',
        category: 'Patchwork',
        startDate: '2026-10-09',
        endDate: '2027-05-28',
        scheduleText: 'Viernes de 9:30 a 12:30 h',
        priceCents: null,
        currency: null,
        availability: null,
        isCancelled: false,
        isSoldOut: false,
        courseLanguage: null,
      },
    ]);
    expect(courseRecordSchema.safeParse(result[0]).success).toBe(true);
    // Two robots.txt, the CSV and one page for each current course with a link.
    expect(requests).toHaveLength(6);
  });

  it('fails when no course page names its venue', async () => {
    await expect(
      run({ 2459: page(''), 2438: page('') }).records,
    ).rejects.toThrow('names its venue');
  });

  it('accepts a season without courses', async () => {
    expect(await run({}, '2027-08-01T10:00:00Z').records).toEqual([]);
  });

  it('stops when robots.txt disallows the CSV', async () => {
    const { records, requests } = run(
      {},
      undefined,
      'User-agent: *\nDisallow: /api/\n',
    );
    await expect(records).rejects.toThrow('robots.txt');
    expect(requests).toEqual(['https://www.cartagena.es/robots.txt']);
  });
});
