import assert from 'node:assert/strict';
import { existsSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { homeRecipes } from '../server/home-recipes.mjs';

const root = 'dist/eat_it_ng/browser';
const read = (file) => readFileSync(join(root, file), 'utf8');
const origin = 'https://homie-web.app';

// Angular names the client-only fallback index.csr.html when prerendering.
// Nginx, Capacitor and the OTA publisher all expect the app at /index.html.
const fallback = join(root, 'index.csr.html');
if (existsSync(fallback)) {
  const entry = join(root, 'index.html');
  assert.ok(!existsSync(entry), 'The session-dependent app must not be prerendered');
  renameSync(fallback, entry);
  const sitemap = new JSDOM(read('sitemap.xml'), { contentType: 'text/xml' }).window.document;
  const urls = [...sitemap.querySelectorAll('loc')].map((item) => item.textContent);
  assert.deepEqual(
    urls,
    ['/', '/info', '/recipes'].map((path) => origin + path),
  );
  assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'));
  const titles = new Set();
  for (const url of urls) {
    const route = new URL(url).pathname.slice(1);
    const { document } = new JSDOM(read(join(route, 'index.html'))).window;
    assert.ok(document.title && !titles.has(document.title), url);
    titles.add(document.title);
    assert.equal(document.querySelector('link[rel="canonical"]')?.getAttribute('href'), url);
    assert.equal(document.querySelector('meta[property="og:url"]')?.content, url);
    assert.ok(document.querySelector('meta[name="description"]')?.content, url);
    assert.equal(JSON.parse(document.getElementById('site-schema').textContent).url, url);
    if (route) assert.equal(document.querySelectorAll('h1').length, 1, url);
    if (route === 'info') assert.ok(document.querySelector('a[href="/recipes"]'));
    if (route === 'recipes') {
      assert.equal(document.querySelectorAll('details').length, homeRecipes.length);
      for (const recipe of homeRecipes) assert.ok(document.body.textContent.includes(recipe.title));
    }
  }
  console.log('Verified public pages, sitemap and client-only application entry.');
}
