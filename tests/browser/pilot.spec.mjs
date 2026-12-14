import { test, expect } from '@playwright/test';

test('title-only edit refreshes the storefront while preserving products and shop separation', async ({
  page,
  request,
}) => {
  const productIds = ['gid://shopify/Product/101', 'gid://shopify/Product/102'];
  const otherSettings = { title: 'Other shop title', productIds: ['gid://shopify/Product/103'] };
  expect(
    (await request.post('/api/settings?shop=shop-title-edit', { data: { title: 'Original title', productIds } })).ok(),
  ).toBeTruthy();
  expect((await request.post('/api/settings?shop=shop-title-other', { data: otherSettings })).ok()).toBeTruthy();
  await page.goto('/storefront?shop=shop-title-edit');
  await expect(page.getByRole('heading', { name: 'Original title' })).toBeVisible();
  await page.goto('/storefront?shop=shop-title-other');
  await expect(page.getByRole('heading', { name: 'Other shop title' })).toBeVisible();
  await page.goto('/admin?shop=shop-title-edit');
  await expect(page.getByLabel('Widget title')).toHaveValue('Original title');
  await page.getByLabel('Widget title').fill('Changed title');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved version 2');
  await page.getByRole('link', { name: 'View storefront' }).click();
  await expect(page.getByRole('heading', { name: 'Changed title' })).toBeVisible();
  const saved = await (await request.get('/api/settings?shop=shop-title-edit')).json();
  expect(saved).toEqual({ title: 'Changed title', productIds, version: 2 });
  await expect(page.getByRole('button', { name: 'Select Linen shirt' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Select Canvas bag' })).toBeVisible();
  await expect(page.locator('rss-featured-products button')).toHaveCount(2);
  await page.goto('/storefront?shop=shop-title-other');
  await expect(page.getByRole('heading', { name: 'Other shop title' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Select Wool scarf' })).toBeVisible();
  expect(await (await request.get('/api/settings?shop=shop-title-other')).json()).toEqual({
    ...otherSettings,
    version: 1,
  });
});

test('merchant selection persists and invalidates a warm storefront projection', async ({ page, request }) => {
  await request.get('/api/settings?shop=shop-flow');
  await page.goto('/admin?shop=shop-flow');
  await page.getByLabel('Widget title').fill('Selected for you');
  await page.getByRole('button', { name: 'Choose products' }).click();
  await page.getByRole('checkbox', { name: 'Linen shirt' }).check();
  await page.getByRole('button', { name: 'Apply selection' }).click();
  await expect(page.getByRole('list', { name: 'Selected products' })).toContainText('Linen shirt');
  await page.getByRole('button', { name: 'Choose products' }).click();
  await expect(page.getByRole('checkbox', { name: 'Linen shirt' })).toBeChecked();
  await page.getByRole('checkbox', { name: 'Canvas bag' }).check();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Selected products' })).not.toContainText('Canvas bag');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved version 1');
  const saved = await (await request.get('/api/settings?shop=shop-flow')).json();
  expect(saved).toMatchObject({ title: 'Selected for you', productIds: ['gid://shopify/Product/101'], version: 1 });
  await page.getByRole('link', { name: 'View storefront' }).click();
  await expect(page.getByRole('heading', { name: 'Selected for you' })).toBeVisible();
  await page.getByRole('button', { name: 'Select Linen shirt' }).click();
  await expect(page.getByRole('status')).toHaveText('Selected Linen shirt');
});

test('failed save preserves draft data and retry establishes persistence', async ({ page }) => {
  await page.goto('/admin?shop=shop-retry');
  await page.getByLabel('Widget title').fill('Keep this draft');
  await page.route('**/api/settings?shop=shop-retry', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 503, body: '{}' }) : route.continue(),
  );
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByRole('status')).toHaveText('Save failed; your changes are preserved');
  await expect(page.getByLabel('Widget title')).toHaveValue('Keep this draft');
  await page.unroute('**/api/settings?shop=shop-retry');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved version 1');
});

test('shared widget survives reconnection and respects its styling boundary', async ({ page, request }) => {
  await request.post('/api/settings?shop=shop-lifecycle', {
    data: { title: 'Reusable widget', productIds: ['gid://shopify/Product/102'] },
  });
  await page.goto('/storefront?shop=shop-lifecycle');
  const widget = page.locator('rss-featured-products');
  await expect(widget.getByRole('button', { name: 'Select Canvas bag' })).toBeVisible();
  await page.addStyleTag({
    content: 'button { display: none !important; } rss-featured-products::part(title) { color: rgb(12, 34, 56); }',
  });
  await expect(widget.getByRole('button', { name: 'Select Canvas bag' })).toBeVisible();
  await expect(widget.getByRole('heading', { name: 'Reusable widget' })).toHaveCSS('color', 'rgb(12, 34, 56)');
  await widget.evaluate((element) => {
    const owner = element.parentNode;
    element.remove();
    owner.append(element);
  });
  await expect(widget.getByRole('button', { name: 'Select Canvas bag' })).toHaveCount(1);
  await widget.getByRole('button', { name: 'Select Canvas bag' }).click();
  await expect(page.getByRole('status')).toHaveText('Selected Canvas bag');
});
