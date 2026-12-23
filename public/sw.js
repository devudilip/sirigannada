/*
 * Sirigannada service worker — hand-written, no build step.
 *
 * Strategy:
 *  - Build files (/_next/static/**): cache-first. Their names carry a content hash, so a cached
 *    copy is never out of date and asking the network again only costs a slow phone time.
 *  - Pages: network first, but after NAVIGATION_TIMEOUT_MS a saved copy is shown if everything it
 *    needs is saved too, so a weak signal does not hold the app on its splash screen.
 *  - Other shell files (icons, pictures): stale-while-revalidate. Fast, and updates in the background.
 *    Only the core routes (home, dictionary, library, proverbs, games, hubs, offline manager) are
 *    precached at install; every other page is cached the first time it is opened, so recently
 *    visited pages work offline and the rest need the network once.
 *  - Data (/data/**): cache-first. Dictionary shards, images and audio never change once
 *    built. The catalogue files in PRECACHE_DATA (manifests, proverbs, game data) and book text DO change
 *    on every content deploy, so they are stale-while-revalidate in the same cache: instant
 *    from cache, refreshed in the background, new books visible on the next open. Bumping
 *    DATA_CACHE is reserved for format changes, since it drops everything saved for offline.
 *  - Picture-book illustrations and narration live on another origin (ASSET_BASE, passed as
 *    ?assets= by the registrar): cache-first in DATA_CACHE like the rest of /data/**, fetched
 *    with CORS so the stored response is a real 200 and can answer Range requests offline.
 *  - Navigation fallback: if offline and the page is not cached, serve the cached home page.
 */
const SHELL_CACHE = "sg-shell-v25";
const ASSET_BASE = new URL(self.location.href).searchParams.get("assets") || null;
const ASSET_ORIGIN = ASSET_BASE ? new URL(ASSET_BASE).origin : null;
// Keep DATA_CACHE in lockstep with src/lib/cacheNames.ts (enforced by cacheNames.test.ts).
const DATA_CACHE = "sg-data-v5";
const PRECACHE_SHELL = ["/children", "/", "/dictionary", "/library", "/search", "/proverbs", "/collections", "/learn/practice", "/games", "/games/word", "/games/padabandha", "/stories", "/children/keli-odi", "/children/picturebooks", "/more", "/tools/offline", "/manifest.webmanifest", "/favicon.svg"];
// Not precached: /search fetches the meta and the first-letter shards a query needs (all of them
// when books are saved for offline), then they are revalidated like book text.
const SEARCH_INDEX = /^\/data\/search\/[^/]+\.json$/;
const PRECACHE_DATA = ["/data/books/manifest.json", "/data/dict/manifest.json", "/data/dict/wordgame.json", "/data/dict/padabandha.json", "/data/proverbs.json", "/data/stories/manifest.json", "/data/picturebooks/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_SHELL).catch(() => undefined)),
      caches.open(DATA_CACHE).then(async (cache) => {
        await cache.delete("/data/dict/wordgame-5.json");
        return cache.addAll(PRECACHE_DATA).catch(() => undefined);
      }),
    ])
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL_CACHE && k !== DATA_CACHE).map((k) => caches.delete(k)))),
      migrateSavedAssets(),
    ])
  );
  self.clients.claim();
});

/**
 * Books cached before the assets moved off this origin: illustrations and audio are keyed by
 * their old /data/picturebooks/<slug>/<file> URLs, and each cached <slug>.json still names
 * those paths. Re-key the files and rewrite the JSON so those books keep working, online and
 * offline, without a re-download.
 */
async function migrateSavedAssets() {
  if (!ASSET_BASE) return;
  const cache = await caches.open(DATA_CACHE);
  for (const req of await cache.keys()) {
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) continue;
    const file = /^\/data\/(picturebooks\/[^/]+\/[^/]+)$/.exec(url.pathname);
    if (file) {
      const res = await cache.match(req);
      if (res && res.status === 200) await cache.put(`${ASSET_BASE}/${file[1]}`, res);
      await cache.delete(req);
      continue;
    }
    if (/^\/data\/picturebooks\/[^/]+\.json$/.test(url.pathname)) {
      const res = await cache.match(req);
      if (!res || res.status !== 200) continue;
      const text = await res.text();
      if (!text.includes('"/data/picturebooks/')) continue;
      const body = text.replaceAll('"/data/picturebooks/', `"${ASSET_BASE}/picturebooks/`);
      await cache.put(req, new Response(body, { status: 200, headers: res.headers }));
    }
  }
}

/**
 * Asset fetch: with CORS, so the stored response is a real 200 that can be sliced, and past the
 * HTTP cache — an <img> on an uncontrolled first visit stores a no-CORS copy there under the same
 * URL (the bucket only sends Access-Control-Allow-Origin when asked with an Origin header), and a
 * later CORS fetch would reuse that copy and be rejected. Cache Storage is our cache anyway. If
 * the CORS fetch still fails, fall back to the plain request: the picture shows, it just is not stored.
 */
async function fetchAsset(request) {
  const range = request.headers.get("range");
  try {
    return await fetch(new Request(request.url, { mode: "cors", cache: "no-store", headers: range ? { Range: range } : {} }));
  } catch {
    return fetch(request);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (ASSET_ORIGIN && url.origin === ASSET_ORIGIN) {
    event.respondWith(cacheFirst(request, DATA_CACHE, fetchAsset));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Pre-R2 picture-book asset URLs (stale book JSON, old pages): Pages answers them with a 301 to
  // the asset host (public/_redirects). Redirect here too, so the asset branch above serves the copy
  // migrateSavedAssets re-keyed, offline included; never cache-first them on this origin.
  const legacyAsset = /^\/data\/(picturebooks\/[^/]+\/[^/]+)$/.exec(url.pathname);
  if (legacyAsset) {
    if (ASSET_BASE) event.respondWith(Response.redirect(`${ASSET_BASE}/${legacyAsset[1]}`, 301));
    return;
  }

  if (url.pathname.startsWith("/data/")) {
    // Book text is revalidated too: a book grows when more sandhis are imported, and a
    // cache-first copy would hide the new chapters from returning readers forever. Picture-book
    // JSON likewise: its asset URLs and page text have changed after publication.
    const isCatalogue =
      PRECACHE_DATA.includes(url.pathname) || SEARCH_INDEX.test(url.pathname) || /^\/data\/(books|picturebooks)\/[^/]+\.json$/.test(url.pathname);
    event.respondWith(isCatalogue ? staleWhileRevalidate(request, DATA_CACHE) : cacheFirst(request, DATA_CACHE));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirstWithFallback(request, (work) => event.waitUntil(work)));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
    return;
  }
  event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
});

async function cacheFirst(request, cacheName, fetcher = fetch) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreVary: true });
  const range = request.headers.get("range");
  if (hit) return range ? await sliceRange(hit, range) : hit;
  const res = await fetcher(request);
  // Audio elements ask for byte ranges (206); only whole files (200) go in the cache.
  if (res.status === 200) cache.put(request, res.clone());
  return res;
}

/** Answer a Range request from a fully cached response so cached audio can seek offline. */
async function sliceRange(full, rangeHeader) {
  const buf = await full.clone().arrayBuffer();
  const total = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
  if (!m) return full;
  const start = m[1] === "" ? Math.max(0, total - Number(m[2])) : Number(m[1]);
  const end = m[2] === "" || m[1] === "" ? total - 1 : Math.min(total - 1, Number(m[2]));
  if (start > end || start >= total) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  const headers = new Headers(full.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
  headers.set("Content-Length", String(end - start + 1));
  headers.set("Accept-Ranges", "bytes");
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  // Bypass the HTTP cache (/data/* is served with max-age=86400) so a changed file is picked up
  // on the next open rather than a day later.
  const refresh = fetch(request, { cache: "no-cache" })
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || refresh;
}

const NAVIGATION_TIMEOUT_MS = 3000;

async function networkFirstWithFallback(request, keepAlive) {
  const cache = await caches.open(SHELL_CACHE);
  // Pages are static HTML; the query string (e.g. ?q=word) is handled client-side, so cache by path.
  const key = new URL(request.url);
  key.search = "";
  const network = fetch(request).then((res) => {
    if (res.ok) cache.put(key.href, res.clone());
    return res;
  });
  // The page still refreshes for next time when the saved copy wins the race.
  keepAlive(network.catch(() => undefined));
  let timer;
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(savedCompletePage(cache, key.href).catch(() => undefined)), NAVIGATION_TIMEOUT_MS);
  });
  try {
    return (await Promise.race([network, slow])) || (await network);
  } catch {
    return (await cache.match(key.href, { ignoreSearch: true })) || (await cache.match("/")) || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

/** A saved page, only if every build file it names is saved too: after a deploy the old files may be gone from the server. */
async function savedCompletePage(cache, href) {
  const page = await cache.match(href);
  if (!page) return undefined;
  // `noModule` scripts are for browsers too old to run this worker: they are never fetched, so never saved.
  const html = (await page.clone().text()).replace(/<script\b[^>]*\bnoModule\b[^>]*>/gi, "");
  const files = new Set(html.match(/\/_next\/static\/[^"'\\\s)]+\.(?:js|css)/g) || []);
  const saved = await Promise.all([...files].map((file) => cache.match(file)));
  return saved.every(Boolean) ? page : undefined;
}
