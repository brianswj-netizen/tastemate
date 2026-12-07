// Retire the legacy cache-first shell so existing visitors receive the redesigned app.
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => { for (const key of await caches.keys()) { if (key.startsWith("tastemate-")) await caches.delete(key); } await self.clients.claim(); await self.registration.unregister(); })()));
