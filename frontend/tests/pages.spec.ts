import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from 'playwright/test';
import { signIn } from './help';

const pages: [string | null, string[]][] = [
  [null, ['/', '/products/1', '/?search=nothing-like-this', '/sign-in', '/sign-up', '/nowhere']],
  ['buyer', ['/orders', '/cart', '/account', '/products/1']],
  ['seller', ['/sell', '/sell/new', '/sell/1', '/offers', '/orders']],
  ['admin', ['/admin', '/admin?status=active']],
];
for (const [who, urls] of pages)
  test(`${who ?? 'visitor'} pages are accessible, fit the screen and have no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text());
    });
    if (who) await signIn(page, who);
    for (const url of urls) {
      await page.goto(url);
      const { violations } = await new AxeBuilder({ page: page as never }).analyze();
      expect(violations.map((v) => `${url} ${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        url,
      ).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
