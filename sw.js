/* Flex Rig: the manual opens without the network. Written by tools/build.py, do not edit by hand.
   No page logic and no version in here: this file changes when an alphaTab file does (VENDOR), not with a release of the page. */
var VENDOR = '31ab3568dd3b', CACHE = 'flexrig-1', LIMIT = 4000, SHORT = 1000, AFTER = 10000;
var KEEP = ['./', 'web/index.html', 'web/vendor/alphatab/alphaTab.min.js', 'web/vendor/alphatab/Bravura.woff2'];
var BYTES = [0, 0, 1208042, 313348]; // how long each of them is, 0: a page (its end tag says it is whole)
var URLS = KEEP.map(function (k) { return new URL(k, self.location.href).href; });
var MARK = new URL('flexrig-vendor', self.location.href).href; // only in the cache: the VENDOR of the two alphaTab files in it
var NEXT = '?next'; // a new copy waits here while it takes the place of the old one
var FROM = {}; // pages shown from the kept copy, by client id: 1, then 2 when a newer copy is kept since
var slow = 0; // when an answer last ran into LIMIT, or a newer page was kept: for AFTER from then the wait is SHORT
var mending = null, line = Promise.resolve();

// one thing at a time with the kept files: Safari loses one that is read or written while it is being written
function turn(f) { var p = line.then(function () { return caches.open(CACHE); }).then(f); line = p.catch(function () {}); return p; }
function kept(u) { return turn(function (c) { return c.match(u).then(function (o) { return o || c.match(u + NEXT); }); }).catch(function () {}); }
// only ours and only whole: a page has our title (not the login page of a Wi-Fi) and its last tag, an alphaTab file its length.
// Safari takes a download that broke off for a finished one, so half a page would take the place of the kept one
function ours(u, r) {
  var n = BYTES[URLS.indexOf(u)];
  if (n === undefined) return Promise.resolve(true);
  return n ? r.clone().blob().then(function (b) { return b.size === n; })
    : r.clone().text().then(function (t) { return /<title>Flex Rig/.test(t) && /<\/html>\s*$/.test(t); });
}
function same(a, b) { return Promise.all([a.text(), b.text()]).then(function (t) { return t[0] === t[1]; }); }
// true once the whole answer is stored and read back; one that breaks on the way, or a refused write, leaves the old copy as it is. A
// worker can be stopped at any moment, with the old copy gone and the new one not yet in: so the new one is stored next to it first,
// and written over it after that. The same file again is not written at all
function keep(u, r) {
  return ours(u, r).then(function (y) {
    return y && turn(function (c) {
      return c.match(u).then(function (o) {
        // Safari says yes to a put over a file it has lost, and stores nothing until that file is deleted
        if (!o) return c.delete(u);
        return same(o, r.clone()).then(function (z) { return z ? 'same' : c.put(u + NEXT, r.clone()); });
      }).then(function (z) {
        return z === 'same' || c.put(u, r).then(function () { return c.match(u); }).then(function (o) {
          return !!o && c.delete(u + NEXT).then(function () { return true; });
        });
      });
    });
  }).catch(function () { return false; });
}
// past the browser's own cache, which may hold an old file for 10 minutes: 'reload' whole, 'no-cache' only when it has changed
function load(u, how) { return fetch(u, { cache: how }).then(function (r) { return r.ok && !r.redirected && keep(u, r); }).catch(function () {}); }
// the page's stamp (<meta name="flexrig-build">), not the ETag: a release that leaves the page as it is says nothing
function build(r) { return r ? r.text().then(function (t) { return (/<meta name="flexrig-build" content="([^"]*)"/.exec(t) || [])[1] || ''; }) : Promise.resolve(''); }
// the install loads all four; later a missing one, and both alphaTab files as long as they are not known to be those of VENDOR
function fill(all) {
  return kept(MARK).then(function (r) { return r && r.text(); }).catch(function () {}).then(function (v) {
    return Promise.all(URLS.map(function (u) {
      return kept(u).then(function (o) { return !all && o && (v === VENDOR || !/\/vendor\//.test(u)) || load(u, all ? 'reload' : 'no-cache'); });
    })).then(function (L) { return v !== VENDOR && L.every(Boolean) && keep(MARK, new Response(VENDOR)); });
  });
}
function mend() {
  if (!mending) mending = fill().then(function () { mending = null; });
  return mending;
}

self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(fill(true)); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (L) {
    return Promise.all(L.filter(function (k) { return /^flexrig-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).catch(function () {}).then(function () { return self.clients.claim(); }));
});

// The network first, handed over as soon as its headers are in; the kept copy when there is no answer in LIMIT, no network, a
// 5xx or a 429. Any other answer (404: the manual has moved) is the server's own. The download is stored in both cases. On a line
// that was just slow the wait is SHORT: the redirect page and then the manual, or 새로 고침, would each wait LIMIT again.
self.addEventListener('fetch', function (e) {
  var q = e.request, u = q.url.split(/[?#]/)[0], page = q.mode === 'navigate', id = page && e.resultingClientId, given = false, old, was, net, copy, timer,
    wait = Date.now() - slow < AFTER ? SHORT : LIMIT;
  if (q.method !== 'GET' || URLS.indexOf(u) < 0) return;
  old = kept(u);
  // a page is asked for past the browser's own copy too: that one may be 10 minutes old, and opens without the network
  net = page && q.cache === 'default' ? fetch(q.url, { cache: 'no-cache', redirect: 'manual', credentials: 'same-origin' }) : fetch(q);
  e.respondWith(new Promise(function (done, fail) {
    function give(r) { if (!given) { given = true; done(r); } }
    function useKept(none) {
      old.then(function (o) {
        if (given) return;
        if (!o) { if (none) none(); return; }
        if (id) { FROM[id] = 1; was = build(o.clone()); }
        give(o);
      });
    }
    // Safari로 열기 only sends the browser on to the unit: no waiting
    if (/[?&]go=remote(&|$)/.test(q.url)) useKept(); else timer = setTimeout(function () { if (wait === LIMIT) slow = Date.now(); useKept(); }, wait);
    net.then(function (r) {
      clearTimeout(timer);
      if (r.ok) copy = given ? r : r.clone();
      if (r.status === 429 || r.status >= 500) useKept(function () { give(r); }); else give(r);
    }, function (x) { clearTimeout(timer); useKept(function () { fail(x); }); });
  }));
  e.waitUntil(net.then(function () { return copy && keep(u, copy); }).then(function (ok) {
    if (!ok || !page) return;
    return Promise.all([was, was && kept(u).then(build)]).then(function (b) {
      if (b[0] === b[1]) return;
      FROM[id] = 2;
      slow = Date.now();
      return self.clients.get(id).then(function (c) { if (c) c.postMessage({ flexrig: 'new' }); });
    }).then(mend);
  }).catch(function () {}));
});

// a page asks once where it came from
self.addEventListener('message', function (e) {
  if (e.data !== 'flexrig-src' || !e.source) return;
  e.source.postMessage({ flexrig: 'src', cache: !!FROM[e.source.id] });
  if (FROM[e.source.id] === 2) e.source.postMessage({ flexrig: 'new' });
});
