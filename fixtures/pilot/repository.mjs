import { DatabaseSync } from 'node:sqlite';

export function createRepository(filename) {
  const db = new DatabaseSync(filename);
  db.exec(
    'CREATE TABLE IF NOT EXISTS settings (shop TEXT PRIMARY KEY, payload TEXT NOT NULL, version INTEGER NOT NULL)',
  );
  const get = db.prepare('SELECT payload, version FROM settings WHERE shop = ?');
  const set = db.prepare(
    'INSERT INTO settings (shop, payload, version) VALUES (?, ?, 1) ON CONFLICT(shop) DO UPDATE SET payload = excluded.payload, version = settings.version + 1',
  );
  return {
    get(shop) {
      const row = get.get(shop);
      return row
        ? { ...JSON.parse(row.payload), version: row.version }
        : { title: 'Featured products', productIds: [], version: 0 };
    },
    set(shop, value) {
      set.run(shop, JSON.stringify(value));
      return this.get(shop);
    },
    close() {
      db.close();
    },
  };
}
