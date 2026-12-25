import { expect, type Page } from 'playwright/test';

export const password = 'browser-test-password';
export async function signIn(page: Page, who: string, next = '') {
  await page.goto(`/sign-in${next && `?next=${next}`}`);
  await page.getByLabel('Email').fill(`${who}@nexify.test`);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}
