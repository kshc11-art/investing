/* Flex Rig: opening without the network is turned off (OFFLINE = False in tools/build.py, which writes this file). It deletes
   the kept copies and the worker on the phones; never delete the file itself, a missing one leaves both there. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (L) {
    return Promise.all(L.filter(function (k) { return /^flexrig-/.test(k); }).map(function (k) { return caches.delete(k); }));
  }).catch(function () {}).then(function () { return self.registration.unregister(); }));
});
