import { expect, test } from 'playwright/test';
import { password, signIn } from './help';

test('a buyer orders, the seller delivers, the buyer reviews', async ({ page, browser }) => {
  await page.goto('/');
  await page.getByLabel('Search the shop').fill('steel');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('link', { name: /Steel water bottle/ }).click();
  await page.getByRole('link', { name: 'Sign in to buy' }).click();
  await page.getByLabel('Email').fill('buyer@nexify.test');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is wrong')).toBeVisible();
  await expect(page.getByLabel('Email'), 'the email is kept').toHaveValue('buyer@nexify.test');
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Back on the product, not on the home page.
  await expect(page.getByRole('heading', { name: 'Steel water bottle, 750 ml' })).toBeVisible();
  await page.getByLabel('How many').fill('2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('In your cart')).toBeVisible();
  await page.getByRole('link', { name: 'Cart (2)' }).click();
  await expect(page.getByRole('heading', { name: '৳1,780' })).toBeVisible();
  await page.getByLabel('Deliver to').fill('7 Lake Road, Sylhet');
  await page.getByRole('button', { name: 'Place the order' }).click();
  await expect(page.getByText('Your order is placed')).toBeVisible();
  await expect(page.getByText('Waiting for the seller')).toBeVisible();

  const seller = await (await browser.newContext()).newPage();
  await signIn(seller, 'seller', '/orders');
  await expect(seller.getByText('Deliver to: 7 Lake Road, Sylhet')).toBeVisible();
  for (const step of ['Start packing', 'Mark as sent', 'Mark as delivered and paid']) {
    await seller.getByRole('button', { name: step }).click();
    await expect(seller.getByRole('button', { name: step })).toHaveCount(0);
  }

  await page.reload();
  await page.getByRole('link', { name: /Account \(\d+ new\)/ }).click();
  await expect(page.getByText(/Order \d+: delivered/)).toBeVisible();
  await page.goto('/products/2');
  await page.getByLabel('Your review').getByLabel('Your review').fill('No dents after a month.');
  await page.getByRole('button', { name: 'Save my review' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'No dents after a month.' })).toContainText(
    'Nadia, 5 out of 5',
  );
});

test('a new seller waits for the administrator, then adds a product', async ({ page, browser }) => {
  await page.goto('/sign-up');
  await page.getByLabel('I want to').selectOption('seller');
  await page.getByLabel('Name').fill('Test Shop');
  await page.getByLabel('Email').fill('testshop@nexify.test');
  await page.getByLabel('Password').fill(password);
  await page.getByLabel('Phone').fill('not a phone');
  await page.getByLabel('Address').fill('1 Test Lane, Khulna');
  await page.getByRole('button', { name: 'Make my account' }).click();
  await expect(page.getByText('Enter a valid phone number')).toBeVisible();
  await expect(page.getByLabel('Name')).toHaveValue('Test Shop');
  await expect(page.getByLabel('I want to')).toHaveValue('seller');
  await page.getByLabel('Password').fill(password);
  await page.getByLabel('Phone').fill('01712345678');
  await page.getByRole('button', { name: 'Make my account' }).click();
  await expect(page.getByText('sent for approval')).toBeVisible();

  const admin = await (await browser.newContext()).newPage();
  await signIn(admin, 'admin');
  const form = admin.getByRole('form', { name: 'Change Test Shop' });
  await form.getByLabel('Reason').fill('Checked by phone');
  await form.getByRole('button', { name: 'Do it' }).click();
  await expect(admin.getByText('Approve: Test Shop')).toBeVisible();

  await signIn(page, 'testshop');
  await page.getByRole('link', { name: 'Add a product' }).click();
  await page.getByLabel('Name').fill('Bamboo cup <script>alert(1)</script>');
  await page.getByLabel('Price in taka').fill('150.50');
  await page.getByLabel('Pieces in stock').fill('3');
  await page.getByLabel('Drawing').selectOption('cup');
  await page.getByLabel('Made of').fill('Bamboo');
  await page.getByLabel('After use').fill('Compost it');
  await page.getByLabel('Description').fill('A light cup for travel.');
  await page.getByRole('button', { name: 'Put it in the shop' }).click();
  await expect(page.getByRole('link', { name: 'Bamboo cup <script>alert(1)</script>' })).toBeVisible();
  await expect(page.getByText('৳150.50, 3 in stock')).toBeVisible();
});

test('a supplier offers stock and the seller accepts', async ({ page, browser }) => {
  await signIn(page, 'supplier', '/products/12');
  await expect(page.getByText('Sold out')).toBeVisible();
  await page.getByLabel('Pieces').fill('25');
  await page.getByLabel('Your price for each').fill('180');
  await page.getByRole('button', { name: 'Send the offer' }).click();
  await expect(page.getByText('Your offer was sent')).toBeVisible();
  const seller = await (await browser.newContext()).newPage();
  await signIn(seller, 'seller2', '/offers');
  await seller.getByRole('button', { name: 'Accept' }).click();
  await expect(seller.getByText('Accepted')).toBeVisible();
  await page.reload();
  await expect(page.getByText('25 in stock')).toBeVisible();
});

test('the session is safe', async ({ page, context, request }) => {
  await signIn(page, 'buyer', '//evil.example/');
  expect(new URL(page.url()).host, 'never sent to another site').toBe('localhost:3071');
  const cookie = (await context.cookies()).find((c) => c.name === 'session')!;
  expect([cookie.httpOnly, cookie.secure, cookie.sameSite]).toEqual([true, true, 'Lax']);
  expect(await page.evaluate(() => document.cookie)).toBe('');
  expect(await page.content(), 'the token is not in the page').not.toContain(cookie.value);
  for (const url of ['/admin', '/sell', '/offers']) {
    await page.goto(url);
    expect(new URL(page.url()).pathname, url).toBe('/');
  }
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['content-security-policy']).toMatch(/script-src 'self' 'nonce-/);
  expect(headers['x-powered-by']).toBeUndefined();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  expect((await context.cookies()).some((c) => c.name === 'session')).toBe(false);
});
