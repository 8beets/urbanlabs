import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });
test(
  'page layouts fill desktop widths while retaining gutters and mobile bounds',
  { tag: '@mobile' },
  async ({ page }) => {
    for (const locale of ['es', 'ca']) {
      for (const path of [
        `/${locale}/`,
        locale === 'es' ? '/es/barcelona/cursos' : '/ca/barcelona/cursos',
        locale === 'es' ? '/es/centros' : '/ca/centres',
        locale === 'es' ? '/es/barcelona/centros' : '/ca/barcelona/centres',
        `${locale === 'es' ? '/es/barcelona/centros' : '/ca/barcelona/centres'}/sant-andreu`,
      ]) {
        await page.goto(path);
        for (const width of [1440, 1920, 2560, 390, 320]) {
          await page.setViewportSize({ width, height: 1000 });
          const clientWidth = await page.evaluate(
            () => document.documentElement.clientWidth,
          );
          for (const element of [
            'header.shell',
            'main.shell',
            'footer.shell',
          ]) {
            const box = (await page.locator(element).boundingBox())!;
            expect(Math.abs(box.x - 20)).toBeLessThan(1);
            expect(Math.abs(box.width - (clientWidth - 40))).toBeLessThan(1);
          }
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          ).toBe(true);
          if (path === `/${locale}/`) {
            // The colour band reaches both window edges.
            const band = (await page.locator('.band').boundingBox())!;
            expect(Math.abs(band.x)).toBeLessThan(1);
            expect(Math.abs(band.width - clientWidth)).toBeLessThan(1);
          }
          if (
            path ===
            (locale === 'es' ? '/es/barcelona/cursos' : '/ca/barcelona/cursos')
          ) {
            const form = (await page.locator('.filter-form').boundingBox())!;
            const results = (await page
              .locator('.discovery-content')
              .boundingBox())!;
            expect(form.y + form.height).toBeLessThan(results.y);
            expect(Math.abs(results.width - (clientWidth - 40))).toBeLessThan(
              1,
            );
          }
        }
      }
    }
  },
);
