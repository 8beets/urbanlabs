import { expect, test } from '@playwright/test';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const locale of ['es', 'ca']) {
    const cities = `/${locale}/cursos`;
    const citySearch = /^\/(es|ca)\/[a-z0-9-]+\/cursos$/;
    test(
      `${locale}: homepage shows only the latest 20 courses and links to separate search`,
      { tag: '@mobile' },
      async ({ page }) => {
        await page.goto(`/${locale}/`);
        await expect(page.locator('.latest-courses .course')).toHaveCount(20);
        await expect(
          page.locator('.latest-courses .pagination, #filter-panel'),
        ).toHaveCount(0);
        await expect(page.locator('.brand')).toHaveAttribute(
          'aria-current',
          'page',
        );
        await expect(page.locator('.primary-nav [aria-current]')).toHaveCount(
          0,
        );
        const category = page.locator('.course-category').first();
        const categoryUrl = new URL(
          (await category.getAttribute('href'))!,
          'http://localhost',
        );
        expect(categoryUrl.pathname).toMatch(citySearch);
        expect(categoryUrl.searchParams.get('category')).toBeTruthy();
        await page.locator('.latest-courses .results-heading a').click();
        await expect(page).toHaveURL(cities);
        await page.locator('.city-list a').first().click();
        await expect(page.locator('#filter-panel')).toBeVisible();
        await expect(page.locator('.tiles,.latest-courses')).toHaveCount(0);
        await page.locator('.brand').click();
        await expect(page).toHaveURL(`/${locale}/`);
      },
    );
    test(`${locale}: old homepage filter parameters just show the homepage`, async ({
      page,
    }) => {
      // Legacy query strings are not carried over (ADR 0008): the static homepage answers.
      const response = await page.goto(
        `/${locale}/?centre=cc-sant-andreu&category=IDIOMES&page=2`,
      );
      expect(response?.status()).toBe(200);
      await expect(page.locator('.latest-courses .course')).toHaveCount(20);
    });
  }
});

test(
  'the homepage sentence searches the chosen city, and the topic tiles follow it',
  { tag: '@mobile' },
  async ({ page }) => {
    await page.goto('/es/');
    const tile = page.locator('.tile[data-topic="idiomes"]');
    await expect(tile).toHaveAttribute('href', '/es/barcelona/cursos/idiomes');
    await page.getByLabel('Ciudad', { exact: true }).selectOption('Zaragoza');
    await expect(tile).toHaveAttribute(
      'href',
      '/es/zaragoza/cursos?category=idiomes',
    );
    await page.getByLabel('Categoría', { exact: true }).selectOption('idiomes');
    await expect(page.locator('.band')).toHaveAttribute(
      'data-topic',
      'idiomes',
    );
    await page.getByRole('button', { name: 'Buscar cursos' }).click();
    await expect(page).toHaveURL(
      /\/es\/zaragoza\/cursos\?category=idiomes&day=&time=$/,
    );
    await expect(page.locator('article.course').first()).toBeVisible();
    await expect(page.locator('.course-category').first()).toHaveText(
      'Idiomas',
    );
    await page.goto('/es/');
    await page.getByLabel('Ciudad', { exact: true }).selectOption('Zaragoza');
    await page.getByLabel('Ciudad', { exact: true }).selectOption('Barcelona');
    await tile.click();
    await expect(page).toHaveURL('/es/barcelona/cursos/idiomes');
  },
);

test(
  'open header menus stay inside a phone screen',
  { tag: '@mobile' },
  async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/es/');
    for (const menu of await page.locator('.nav-menu').all()) {
      await menu.locator('summary').click();
      const list = (await menu.locator('ul').boundingBox())!;
      expect(list.x).toBeGreaterThanOrEqual(0);
      expect(list.x + list.width).toBeLessThanOrEqual(320);
    }
  },
);
