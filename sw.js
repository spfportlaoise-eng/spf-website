/* SPF app: lets the site install as an app and receive notifications.
   It does not cache pages, so people always see the latest version. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Shalom Prayer Fellowship", {
    body: d.body || "", icon: "/assets/icon-192.png", badge: "/assets/badge-96.png",
    tag: d.tag || undefined, data: { url: d.url || "/members/app.html" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/members/app.html", self.location.origin).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) if (c.url.startsWith(self.location.origin + "/members/")) { await c.focus(); try { await c.navigate(url); } catch (_) {} return; }
    await self.clients.openWindow(url);
  })());
});
