/* sw.js — chatttingusa.space notifications
   Upload this file next to your index.html (same folder, site root).
   The page registers it automatically. It lets notifications work on Chrome for
   Android and in background tabs, and is ready for Web Push payloads. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// Web Push (only fires if your server sends a push; JSON: {title, body, icon, image, roomId})
self.addEventListener('push', function (event) {
  var d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  var title = String(d.title || 'chatttingusa.space').slice(0, 60);
  var opts = {
    body: String(d.body || 'New message').slice(0, 140),
    icon: d.icon || '/favicon.ico',
    badge: d.badge || d.icon || '/favicon.ico',
    tag: d.roomId || 'general_notif',
    renotify: true,
    vibrate: [140, 70, 140],
    data: { roomId: d.roomId || '' }
  };
  if (d.image) opts.image = d.image;
  event.waitUntil(self.registration.showNotification(title, opts));
});

// Tap on a notification: focus the open tab (and open that chat) or open the site
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var roomId = (event.notification.data && event.notification.data.roomId) || '';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if ('focus' in c) { c.postMessage({ type: 'open_room', roomId: roomId }); return c.focus(); }
      }
      if (self.clients.openWindow) return self.clients.openWindow('/');
    })
  );
});
