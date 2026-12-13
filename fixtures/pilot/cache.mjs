export class SourceCache {
  #entries = new Map();
  constructor({ now = Date.now, limit = 20 } = {}) {
    this.now = now;
    this.limit = limit;
  }
  get(key) {
    const entry = this.#entries.get(key);
    if (!entry) return null;
    if (this.now() >= entry.expiresAt) {
      this.#entries.delete(key);
      return null;
    }
    return structuredClone(entry);
  }
  set(key, value, observedAt, ttl) {
    if (observedAt + ttl <= this.now()) return;
    this.#entries.delete(key);
    this.#entries.set(key, { value: structuredClone(value), observedAt, expiresAt: observedAt + ttl });
    while (this.#entries.size > this.limit) this.#entries.delete(this.#entries.keys().next().value);
  }
  delete(key) {
    this.#entries.delete(key);
  }
}
