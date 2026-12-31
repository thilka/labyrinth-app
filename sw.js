// Service worker: keeps a copy of the game on the device, so it starts without internet.
// Every version has its own copy. A new version is downloaded in the background and waits
// until the player agrees to update (see "Updates" in index.html).
"use strict";
const VERSION = "1.3.2 · 2026-12-31 · 057e6ee"; // filled in by scripts/deploy.mjs
const PREFIX = "labyrinth-"; // other apps on the same address have caches of their own
const CACHE = PREFIX + VERSION;
const FILES = ["./", "scenes.js", "manifest.webmanifest", "icons/icon.svg", "icons/180.png", "icons/192.png", "icons/512.png"];

addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map(async file => {
    // The version in the address avoids getting an old copy from a cache on the way
    const response = await fetch(`${file}?v=${encodeURIComponent(VERSION)}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`${file}: ${response.status}`);
    await cache.put(file, response);
  }));
})()));

addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
  await clients.claim();
})()));

addEventListener("message", event => { if (event.data === "update") skipWaiting(); });

addEventListener("fetch", event => {
  const { request } = event, url = new URL(request.url), home = new URL("./", location.href);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname === home.pathname + "index.html") url.pathname = home.pathname;
  url.search = "";
  event.respondWith((async () => (await (await caches.open(CACHE)).match(url.href)) || fetch(request))());
});
