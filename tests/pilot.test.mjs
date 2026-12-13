import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { SourceCache } from '../fixtures/pilot/cache.mjs';
import { createRepository } from '../fixtures/pilot/repository.mjs';
import { createService } from '../fixtures/pilot/service.mjs';
import { normalizeSettings } from '../fixtures/pilot/catalog.mjs';

test('source freshness does not extend when cached values are read or restored', () => {
  let now = 100;
  const cache = new SourceCache({ now: () => now });
  cache.set('shop-a', { value: 1 }, 100, 10);
  now = 109;
  const restored = cache.get('shop-a');
  assert.equal(restored.expiresAt, 110);
  cache.set('shop-a', restored.value, restored.observedAt, 10);
  now = 110;
  assert.equal(cache.get('shop-a'), null);
});

test('cache entries cannot mutate the stored source and capacity is bounded', () => {
  const cache = new SourceCache({ now: () => 1, limit: 1 });
  cache.set('shop-a', { title: 'A' }, 1, 10);
  cache.get('shop-a').value.title = 'Changed';
  assert.equal(cache.get('shop-a').value.title, 'A');
  cache.set('shop-b', { title: 'B' }, 1, 10);
  assert.equal(cache.get('shop-a'), null);
});

test('settings normalization rejects malformed or unsupported records and deduplicates IDs', () => {
  assert.throws(() => normalizeSettings({ title: '', productIds: [] }));
  assert.throws(() => normalizeSettings({ title: 'A', productIds: ['unknown'] }));
  assert.deepEqual(
    normalizeSettings({ title: ' A ', productIds: ['gid://shopify/Product/101', 'gid://shopify/Product/101'] }),
    { title: 'A', productIds: ['gid://shopify/Product/101'] },
  );
});

test('confirmed persistence invalidates only the owning shop and projects compatible public data', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-persistence-test-'));
  const filename = path.join(directory, 'test.sqlite');
  const repository = createRepository(filename);
  t.after(async () => {
    repository.close();
    await rm(directory, { recursive: true, force: true });
  });
  const service = createService({ repository, cache: new SourceCache() });
  service.get('shop-a');
  service.get('shop-b');
  service.save('shop-a', { title: 'New title', productIds: ['gid://shopify/Product/102'] });
  assert.deepEqual(service.projection('shop-a'), {
    title: 'New title',
    version: 1,
    products: [{ id: 'gid://shopify/Product/102', title: 'Canvas bag' }],
  });
  assert.equal(service.get('shop-b').title, 'Featured products');
  const secondReader = createRepository(filename);
  try {
    assert.equal(secondReader.get('shop-a').title, 'New title');
  } finally {
    secondReader.close();
  }
  assert.throws(() => service.save('shop-a', { title: '', productIds: [] }));
  assert.equal(service.get('shop-a').version, 1);
});

test('title-only saves preserve selected products and reuse the other shop cache', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-title-test-'));
  const repository = createRepository(path.join(directory, 'test.sqlite'));
  t.after(async () => {
    repository.close();
    await rm(directory, { recursive: true, force: true });
  });
  const productIds = ['gid://shopify/Product/101', 'gid://shopify/Product/102'];
  repository.set('shop-a', { title: 'Original title', productIds });
  repository.set('shop-b', { title: 'Other shop', productIds: ['gid://shopify/Product/103'] });
  const reads = [];
  let failWrite = false;
  const service = createService({
    repository: {
      get(shop) {
        reads.push(shop);
        return repository.get(shop);
      },
      set(shop, value) {
        if (failWrite) throw new Error('Database unavailable');
        return repository.set(shop, value);
      },
    },
    cache: new SourceCache({ now: () => 100 }),
    now: () => 100,
  });
  const original = service.get('shop-a');
  const otherShop = service.get('shop-b');
  assert.deepEqual(reads, ['shop-a', 'shop-b']);

  const saved = service.save('shop-a', { ...original, title: 'Changed title' });
  assert.deepEqual(saved, { title: 'Changed title', productIds, version: 2 });
  assert.deepEqual(service.get('shop-a'), saved);
  assert.deepEqual(
    service.projection('shop-a').products.map(({ id }) => id),
    productIds,
  );
  assert.deepEqual(service.get('shop-b'), otherShop);
  assert.deepEqual(reads, ['shop-a', 'shop-b', 'shop-a']);

  failWrite = true;
  assert.throws(() => service.save('shop-a', { ...saved, title: 'Unsaved title' }), /Database unavailable/);
  assert.deepEqual(service.get('shop-a'), saved);
  assert.deepEqual(repository.get('shop-a'), saved);
  assert.deepEqual(reads, ['shop-a', 'shop-b', 'shop-a']);
});
