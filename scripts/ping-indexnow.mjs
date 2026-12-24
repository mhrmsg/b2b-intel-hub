import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITE_HOST = 'mhrmsg.github.io';
const SITE_URL = 'https://mhrmsg.github.io/b2b-intel-hub';
const KEY = 'b2b8e4f19c7a4d2e8156f0a3c9e7d124';

const sitemap = readFileSync(join(__dirname, '..', 'docs', 'sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: SITE_HOST,
    key: KEY,
    keyLocation: `${SITE_URL}/${KEY}.txt`,
    urlList,
  }),
});

console.log(`IndexNow push status: HTTP ${res.status} (${urlList.length} URLs submitted to Bing / ChatGPT Search / Yandex / DuckDuckGo)`);
