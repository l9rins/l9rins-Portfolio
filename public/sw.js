// Kill switch. An earlier version of this site registered a cache-first
// service worker that could serve a stale homepage after deploys. This
// replacement clears every cache it made, unregisters itself, and reloads
// open tabs once so they get the live site. Safe to delete after a few months.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      clients.forEach((client) => client.navigate(client.url));
    })()
  );
});
