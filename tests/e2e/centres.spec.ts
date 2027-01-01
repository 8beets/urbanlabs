import { expect, test } from '@playwright/test';
import { sources } from '../../src/lib/sources';
import { PAGE_SIZE } from '../../src/lib/catalog/query';
import { centreProfile } from '../../src/lib/institutions/profiles';
import { directoryLinks } from './directory';

// Routine browser checks never depend on OSM or its tile servers being available.
test.setTimeout(120000);

test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.abort(),
  );
  await page.route('https://www.openstreetmap.org/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Offline map fixture</title>',
    }),
  );
});
for (const locale of ['es', 'ca'] as const) {
  const directory = (city: string) =>
    `/${locale}/${city}/${locale === 'es' ? 'centros' : 'centres'}`;
  const base = directory('barcelona');
  const barcelona = sources.filter((s) => s.institution.cityId === 'barcelona');
  test(
    `${locale}: directory links to all Barcelona centres`,
    { tag: '@mobile' },
    async ({ page }) => {
      await page.goto(locale === 'es' ? '/es/' : '/ca/');
      await page
        .getByRole('navigation', {
          name:
            locale === 'es' ? 'Navegación principal' : 'Navegació principal',
        })
        .locator('.nav-menu summary', {
          hasText: locale === 'es' ? 'Centros' : 'Centres',
        })
        .click();
      await page
        .locator('.nav-menu[open]')
        .getByRole('link', { name: 'Barcelona', exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(`${base}$`));
      // Every Barcelona centre plus the isolated test centre without a verified location.
      const links = await directoryLinks(page);
      expect(links).toHaveLength(barcelona.length + 1);
      for (const source of barcelona) {
        const profile = centreProfile(source.institution.id);
        expect(links).toContainEqual(
          expect.objectContaining({
            href: `${base}/${profile.slug}`,
            name: source.institution.name,
          }),
        );
      }
    },
  );
  // One test per city, its timeout scaled to the city's centres (Madrid has 83).
  for (const city of new Set(sources.map((s) => s.institution.cityId)))
    test(
      `${locale}: ${city} centre pages show their exact verified Leaflet marker`,
      { tag: '@mobile' },
      async ({ page }) => {
        // Library pages (one template, Diputació data) are sampled: three per section,
        // to keep the run bounded; a unit test checks every library's location.
        const inCity = sources.filter((s) => s.institution.cityId === city);
        const libraries = inCity.filter(
          (s) => s.platform === 'diba-biblioteques',
        );
        const cityCentres = [
          ...inCity.filter((s) => s.platform !== 'diba-biblioteques'),
          ...libraries
            .filter((s) => centreProfile(s.institution.id).location)
            .slice(0, 3),
        ];
        test.setTimeout(30_000 + cityCentres.length * 3_000);
        for (const source of cityCentres) {
          const profile = centreProfile(source.institution.id);
          const centrePage = `${directory(source.institution.cityId)}/${profile.slug}`;
          await page.goto(centrePage);
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(
            source.institution.name,
          );
          const map = page.locator('.centre-map [data-centre-map]');
          if (!profile.location) {
            // No verified position: an address search link instead of a marker.
            await expect(map).toHaveCount(0);
            await expect(page.locator('.centre-map > a')).toHaveAttribute(
              'href',
              /openstreetmap\.org\/search\?/,
            );
            continue;
          }
          await map.scrollIntoViewIfNeeded();
          await expect(map).toHaveAttribute('data-map-ready', 'true');
          await expect(map.locator('.centre-map-marker')).toHaveCount(1);
          const points = JSON.parse((await map.getAttribute('data-centres'))!);
          expect(points).toEqual([
            {
              id: source.institution.id,
              slug: profile.slug,
              name: source.institution.name,
              latitude: profile.location.latitude,
              longitude: profile.location.longitude,
            },
          ]);
          await expect(map.getByRole('region')).toHaveAttribute(
            'aria-label',
            `Mapa de ${source.institution.name}`,
          );
          await expect(
            page.locator('.centre-map > p a').filter({
              hasText:
                locale === 'es'
                  ? 'Colaboradores de OpenStreetMap'
                  : 'Col·laboradors d’OpenStreetMap',
            }),
          ).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');
          await expect(
            page.locator('.course .institution a').first(),
          ).toHaveAttribute('href', centrePage);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= window.innerWidth,
            ),
          ).toBe(true);
        }
      },
    );
  test(`${locale}: locale switching preserves centre, pagination is scoped, and unknown location has no fake marker`, async ({
    page,
  }) => {
    await page.goto(`${base}/sant-andreu`);
    await expect(page.locator('.course')).toHaveCount(PAGE_SIZE);
    await page.locator('a[rel="next"]').click();
    await expect(page).toHaveURL(`${base}/sant-andreu/2`);
    expect(await page.locator('.course').count()).toBeGreaterThan(0);
    await expect(
      page.locator('.course .institution a').first().first(),
    ).toHaveAttribute('href', `${base}/sant-andreu`);
    await page
      .getByRole('navigation', { name: locale === 'es' ? 'Idioma' : 'Idioma' })
      .getByRole('link', { name: locale === 'es' ? 'Català' : 'Español' })
      .click();
    await expect(page).toHaveURL(
      `${locale === 'es' ? '/ca/barcelona/centres' : '/es/barcelona/centros'}/sant-andreu/2`,
    );
    await page.goto(`${base}/test-no-location`);
    await expect(page.locator('.centre-map [data-centre-map]')).toHaveCount(0);
    const fallback = page.locator('.centre-map > a');
    expect(new URL((await fallback.getAttribute('href'))!).pathname).toBe(
      '/search',
    );
    await expect(page.locator('.course')).toHaveCount(0);
    await expect(page.locator('.error')).toContainText(
      locale === 'es' ? 'cerrado temporalmente' : 'tancat temporalment',
    );
    await page.goto(base);
    // Only centres flagged as temporarily closed carry the label, on any directory page.
    const closedNames = (await directoryLinks(page))
      .filter((link) => link.closed)
      .map((link) => link.name);
    expect(closedNames).toHaveLength(1);
    expect(closedNames[0]).toContain('TEST unverified location');
    // The directory filter narrows the static list as the user types, ignoring accents.
    const visible = page.locator('.centre-directory article:visible');
    await page.locator('#centre-q').fill('casa del mig');
    await expect(visible).toHaveCount(1);
    await expect(visible.locator('.closure-label')).toHaveCount(0);
    await page.locator('#centre-q').fill('civic pienc');
    await expect(visible).toHaveCount(1);
    await page.locator('#centre-q').fill('zzzz');
    await expect(visible).toHaveCount(0);
    await expect(page.locator('[data-centre-empty]')).toBeVisible();
    await page.goto(`${base}/fab-casa-del-mig`);
    await expect(page.locator('main')).toContainText('Miquel Bleach');
    await expect(page.locator('.error')).toHaveCount(0);
    expect((await page.goto(`${base}/unknown`))?.status()).toBe(404);
  });
}
