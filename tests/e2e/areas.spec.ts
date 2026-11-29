import { expect, test } from '@playwright/test';

// The Garraf is an area section (a comarca, docs/adr/0014-area-sections.md): its
// libraries are in several municipalities, and cards say which.
test.use({ javaScriptEnabled: false });

test('an area section lists its towns’ courses with the municipality on each card', async ({
  page,
}) => {
  await page.goto('/es/cursos');
  const area = page.locator('.city-list a', { hasText: 'Garraf (comarca)' });
  await expect(area).toHaveCount(1);
  await area.click();
  await expect(page).toHaveURL('/es/garraf/cursos');
  const cards = page.locator('article.course');
  await expect(cards).toHaveCount(7);
  const cardona = cards.filter({
    hasText: 'Biblioteca Armand Cardona Torrandell',
  });
  await expect(cardona.locator('.course-city')).toHaveText(
    'Vilanova i la Geltrú',
  );
  await expect(cardona.locator('.source-link')).toHaveAttribute(
    'href',
    /^https:\/\/bibliotecavirtual\.diba\.cat\//,
  );
  await expect(
    cards
      .filter({ hasText: 'Biblioteca Santiago Rusiñol' })
      .locator('.course-city'),
  ).toHaveText('Sitges');
  // Centre pages live under the area too, with the library's own municipality.
  await cardona.locator('.institution a').click();
  await expect(page).toHaveURL(
    '/es/garraf/centros/biblioteca-armand-cardona-torrandell-vilanova-i-la-geltru',
  );
  await expect(page.locator('main')).toContainText('Vilanova i la Geltrú');
});

test('the footer credits the Diputació library network for the area', async ({
  page,
}) => {
  await page.goto('/ca/');
  const credits = page.getByRole('region', { name: 'Origen de les dades' });
  const garraf = credits
    .getByRole('listitem')
    .filter({ hasText: 'Garraf (comarca)' });
  await expect(
    garraf.getByRole('link', { name: /Xarxa de Biblioteques Municipals/ }),
  ).toHaveAttribute(
    'href',
    'https://dadesobertes.diba.cat/datasets/biblioteques-i-bibliobusos-agenda-dactivitats',
  );
});
