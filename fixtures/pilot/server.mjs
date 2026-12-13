import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from './catalog.mjs';
import { SourceCache } from './cache.mjs';
import { createRepository } from './repository.mjs';
import { createService } from './service.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

export async function startPilot({ port = 0 } = {}) {
  const directory = await mkdtemp(path.join(tmpdir(), 'res-sky-pilot-'));
  const repository = createRepository(path.join(directory, 'pilot.sqlite'));
  const service = createService({ repository, cache: new SourceCache() });
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const shop = url.searchParams.get('shop') ?? 'shop-a';
    const json = (status, data) => {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(data));
    };
    if (!/^shop-[a-z0-9-]{1,40}$/.test(shop)) return json(400, { error: 'Invalid fixture shop' });
    try {
      if (url.pathname === '/api/catalog' && request.method === 'GET') return json(200, catalog);
      if (url.pathname === '/api/settings' && request.method === 'GET') return json(200, service.get(shop));
      if (url.pathname === '/api/settings' && request.method === 'POST') {
        let body = '';
        for await (const chunk of request) {
          body += chunk;
          if (Buffer.byteLength(body) > 8192) return json(413, { error: 'Too large' });
        }
        try {
          return json(200, service.save(shop, JSON.parse(body)));
        } catch {
          return json(400, { error: 'Invalid settings' });
        }
      }
      if (url.pathname === '/' || url.pathname === '/admin') {
        response.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
        return response.end(await readFile(path.join(ROOT, 'admin.html')));
      }
      if (url.pathname === '/storefront') {
        const template = await readFile(path.join(ROOT, 'storefront.html'), 'utf8');
        response.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' });
        return response.end(template.replace('CONFIG_JSON', safeJson(service.projection(shop))));
      }
      if (['/admin.mjs', '/widget.mjs', '/runtime.mjs'].includes(url.pathname)) {
        response.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' });
        return response.end(await readFile(path.join(ROOT, url.pathname.slice(1))));
      }
      json(404, { error: 'Not found' });
    } catch {
      if (!response.headersSent) json(500, { error: 'Fixture request failed' });
      else response.end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    service,
    async close() {
      await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
      repository.close();
      await rm(directory, { recursive: true, force: true });
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = process.argv.indexOf('--port');
  const instance = await startPilot({ port: index < 0 ? 4179 : Number(process.argv[index + 1]) });
  process.stdout.write(`Controlled pilot listening at ${instance.url}\n`);
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.once(signal, async () => {
      await instance.close();
      process.exit(0);
    });
}
