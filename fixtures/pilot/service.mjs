import { catalog, normalizeSettings } from './catalog.mjs';

export function createService({ repository, cache, now = Date.now, ttl = 30_000 }) {
  const key = (shop) => `settings:${shop}`;
  return {
    get(shop) {
      const cached = cache.get(key(shop));
      if (cached) return cached.value;
      const value = repository.get(shop);
      cache.set(key(shop), value, now(), ttl);
      return value;
    },
    save(shop, input) {
      const value = normalizeSettings(input);
      const saved = repository.set(shop, value);
      cache.delete(key(shop));
      return saved;
    },
    projection(shop) {
      const value = this.get(shop);
      return {
        title: value.title,
        version: value.version,
        products: value.productIds.map((id) => catalog.find((product) => product.id === id)),
      };
    },
  };
}
