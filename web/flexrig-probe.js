/* Flex Rig Wi-Fi probe: read-only look at the HeadRush Flex Prime Remote Editor page (22 doc 3 P3, check H-16).
   Run from a Safari bookmark while the official editor (http://headrushflexprime.local) is open.
   It only sends GET requests, never PUT/POST. It records how the editor talks to the device
   (endpoints, auth header names, message shapes) with values that could identify the user masked.
   The result is one JSON text the user copies into the chat. No dependencies, ES5. */
(function () {
  'use strict';
  var PV = '0.18.0';
  if (window.__flexrigProbe) { window.__flexrigProbe.show(); return; }
  var T0 = Date.now(), LOG = [], PERSTEP = 40, CNT = {}, LOGFULL = false, STARTED = false, AUTH = null, WSN = 0, DUP = {}, ui = null;
  // the scripted capture (22 doc 3.2): the user does these in the official editor and taps 완료 after each,
  // so every request in the report carries the step it belongs to
  var STEPS = ['블록 추가 (빈 칸에)', '모델 바꾸기', '그 블록 빼기', '다른 블록 켜기/끄기', '노브 하나 돌리기', '다른 이름 저장 TST-PROBE', '다시 TST-PROBE로 저장', '다른 Rig 불러오기'], STEP = 0;
  // the short bookmark loads this file with a script tag; the long one runs it from the bookmark itself
  var VIA = document.currentScript && document.currentScript.src ? '짧은 책갈피 (스크립트 불러옴)' : '긴 책갈피 (내장)';
  var SENS = /pass|pwd|token|secret|apikey|api_key|auth|cookie|session|e-?mail|ssid|wifi|wlan|account|user|login|serial|mac|owner|hostname|device_?name|nickname|phone|address|uuid|guid|cloud|tidal|dropbox|tone3000|bearer|pin$/i;

  // ------------------------------------------------------------ masking: keep shapes and device paths, hide what could identify the user
  function maskStr(s, key) {
    s = String(s);
    if (key && SENS.test(key)) return '[가림 ' + s.length + '자]';
    s = s.replace(/\b([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b/g, 'xx:xx:xx:xx:xx:xx').replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, 'x.x.x.x').replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]');
    if (/^eyJ[\w-]+\.[\w-]+/.test(s) || /^[A-Fa-f0-9]{32,}$/.test(s) || /^[A-Za-z0-9+\/=_-]{40,}$/.test(s)) return '[가림 ' + s.length + '자 토큰 모양]';
    var lim = s.charAt(0) === '/' ? 160 : 60;
    return s.length > lim ? s.slice(0, lim) + '…[' + s.length + '자]' : s;
  }
  // a JSON value as its shape: objects to depth 5 (40 keys), arrays as length + first 3, strings masked
  function shape(v, key, d, budget) {
    budget = budget || { n: 0 };
    if (++budget.n > 1500) return '…';
    if (v === null || typeof v === 'boolean') return v;
    if (typeof v === 'number') return key && SENS.test(key) ? '[가림 숫자]' : v;
    if (typeof v === 'string') return maskStr(v, key);
    if (Array.isArray(v)) {
      if (d >= 5) return '[목록 ' + v.length + '개]';
      var a = v.slice(0, 3).map(function (x) { return shape(x, key, d + 1, budget); });
      if (v.length > 3) a.push('…총 ' + v.length + '개');
      return a;
    }
    if (typeof v === 'object') {
      var ks = Object.keys(v), o = {};
      if (d >= 5) return '{키 ' + ks.length + '개: ' + ks.slice(0, 8).join(', ') + (ks.length > 8 ? ' …' : '') + '}';
      ks.slice(0, 40).forEach(function (k) { o[k] = shape(v[k], k, d + 1, budget); });
      if (ks.length > 40) o['…'] = '키 ' + ks.length + '개 중 40개';
      return o;
    }
    return typeof v;
  }
  // every device object path seen in a JSON value (strings that start with /Evil/ and nested keys that do)
  function paths(v, out, d) {
    if (out.length >= 300 || d > 12 || v == null) return out;
    if (typeof v === 'string') { if (/^\/Evil\//.test(v) && out.indexOf(v) < 0) out.push(v.slice(0, 160)); return out; }
    if (typeof v !== 'object') return out;
    Object.keys(v).forEach(function (k) { if (/^\/Evil\//.test(k) && out.indexOf(k) < 0 && out.length < 300) out.push(k.slice(0, 160)); paths(v[k], out, d + 1); });
    return out;
  }
  function body(text, ctype) {
    if (text == null) return null;
    text = String(text);
    var j = null;
    if (/json/i.test(ctype || '') || /^\s*[\[{]/.test(text)) { try { j = JSON.parse(text); } catch (e) { j = null; } }
    if (j !== null) { var r = { json: shape(j, '', 0) }, p = paths(j, [], 0); if (p.length) r.paths = p; return r; }
    // a form body (a=1&b=2) masked by key, and key=value / key: value pairs inside any other text
    if (/^[\w.%\[\]-]+=[^&]*(&[\w.%\[\]-]+=[^&]*)*$/.test(text.trim())) {
      var f = {}; try { new URLSearchParams(text.trim()).forEach(function (v, k) { f[k] = maskStr(v, k); }); return { form: f, bytes: text.length }; } catch (e) { /* plain text */ }
    }
    var t = text.replace(/([\w.-]+)(\s*[=:]\s*)("[^"]*"|'[^']*'|[^\s,;&"']+)/g, function (a, k, sep, v) { return SENS.test(k) ? k + sep + '[가림 ' + v.length + '자]' : a; });
    return { text: maskStr(t.replace(/\s+/g, ' ').slice(0, 400)), bytes: text.length };
  }
  // short query keys that often carry a session or ticket, and path segments that look like a token (device paths kept)
  var QSENS = /^(sid|key|k|t|access.*|ticket|auth.*|sig|signature|code|state|nonce)$/i;
  function maskPath(p) {
    if (/^\/Evil\//.test(p)) return maskStr(p);
    return maskStr(p.split('/').map(function (g) { return g.length >= 20 && /[A-Za-z]/.test(g) && /\d/.test(g) ? '[가림 ' + g.length + '자]' : g; }).join('/'));
  }
  function urlInfo(u) {
    try {
      var x = new URL(u, location.href), q = {};
      x.searchParams.forEach(function (v, k) { q[k] = QSENS.test(k) ? '[가림 ' + v.length + '자]' : maskStr(v, k); });
      return { same: x.origin === location.origin, origin: x.origin === location.origin ? '' : maskStr(x.protocol + '//' + x.host), path: maskPath(x.pathname), query: Object.keys(q).length ? q : undefined };
    } catch (e) { return { path: maskStr(u) }; }
  }
  function hdrNames(h) {
    var out = [];
    Object.keys(h || {}).forEach(function (k) {
      var v = String(h[k]);
      out.push(/^authorization$/i.test(k) ? k + ': ' + (v.split(' ')[0] || '') + ' …(' + v.length + '자)' : (SENS.test(k) ? k + ': [가림 ' + v.length + '자]' : k + ': ' + maskStr(v)));
    });
    return out;
  }
  function isApi(u) { try { var x = new URL(u, location.href); return x.origin === location.origin && !/\.(js|css|png|jpe?g|svg|woff2?|ttf|ico|map|html?)$/i.test(x.pathname); } catch (e) { return false; } }
  function log(e) {
    e.t = Date.now() - T0;
    if (e.kind === 'mark') { LOG.push(e); if (ui) ui.count(); return; }  // step marks are always kept
    // each step has its own room (40 entries), so a flood in one step cannot crowd out the next;
    // traffic before 점검 시작 or the first 완료 goes to '시작 전'
    var b = STARTED ? String(STEP) : 'pre';
    e.step = !STARTED ? '시작 전' : STEP < STEPS.length ? STEPS[STEP] : '끝';
    var sig = b + ' ' + e.kind + ' ' + (e.method || '') + ' ' + (e.url && e.url.path) + ' ' + (e.sig || '');
    delete e.sig;
    if (DUP[sig]) { DUP[sig].repeat = (DUP[sig].repeat || 1) + 1; return; }
    if ((CNT[b] || 0) >= PERSTEP) { if (!LOGFULL) { LOGFULL = true; if (ui) ui.step(); } return; }
    CNT[b] = (CNT[b] || 0) + 1; DUP[sig] = e; LOG.push(e); if (ui) ui.count();
  }
  function mark() {
    if (STEP >= STEPS.length) return;
    STARTED = true;
    log({ kind: 'mark', i: STEP + 1, step: STEPS[STEP] });
    STEP++;
    if (ui) ui.step();
  }
  function remember(h) {
    // the official editor's own auth header (kept in memory only, never in the report) so the read test can repeat it
    Object.keys(h || {}).forEach(function (k) { if (/^(authorization|x-[a-z-]*(token|auth|key|session)[a-z-]*)$/i.test(k)) AUTH = { name: k, value: String(h[k]) }; });
  }

  // ------------------------------------------------------------ hooks: what the official editor sends from now on
  var oFetch = window.fetch;
  if (oFetch) {
    window.fetch = function (input, init) {
      var t0 = Date.now(), p = oFetch.apply(window, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || String(input), m = (init && init.method) || (input && input.method) || 'GET', h = {};
        var ih = (init && init.headers) || (input && input.headers);
        if (ih && typeof ih.forEach === 'function') ih.forEach(function (v, k) { h[k] = v; }); else if (ih) Object.keys(ih).forEach(function (k) { h[k] = ih[k]; });
        if (isApi(url)) {
          remember(h);
          var e = { kind: 'fetch', method: String(m).toUpperCase(), url: urlInfo(url), headers: hdrNames(h), sent: init && init.body != null ? body(typeof init.body === 'string' ? init.body : '[' + typeof init.body + ']', '') : undefined };
          p.then(function (r) {
            e.status = r.status; e.ms = Date.now() - t0;
            var ct = r.headers.get('content-type') || '';
            return r.clone().text().then(function (t) { e.got = body(t.length > 400000 ? t.slice(0, 400000) : t, ct); });
          }).catch(function (er) { e.error = String(er && er.message || er); });
          log(e);
        }
      } catch (er) { /* never break the editor */ }
      return p;
    };
  }
  var XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send, XH = XMLHttpRequest.prototype.setRequestHeader;
  XMLHttpRequest.prototype.open = function (m, u) { try { this.__fr = { m: String(m).toUpperCase(), u: String(u), h: {} }; } catch (e) { /* ignore */ } return XO.apply(this, arguments); };
  XMLHttpRequest.prototype.setRequestHeader = function (k, v) { try { if (this.__fr) this.__fr.h[k] = v; } catch (e) { /* ignore */ } return XH.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (b) {
    try {
      var x = this, fr = x.__fr, t0 = Date.now();
      if (fr && isApi(fr.u)) {
        remember(fr.h);
        var e = { kind: 'xhr', method: fr.m, url: urlInfo(fr.u), headers: hdrNames(fr.h), sent: b != null ? body(typeof b === 'string' ? b : '[' + typeof b + ']', '') : undefined };
        x.addEventListener('loadend', function () {
          try { e.status = x.status; e.ms = Date.now() - t0; if (!x.responseType || x.responseType === 'text') e.got = body(x.responseText, x.getResponseHeader('content-type')); else if (x.responseType === 'json') e.got = { json: shape(x.response, '', 0), paths: paths(x.response, [], 0) }; } catch (er) { /* ignore */ }
        });
        log(e);
      }
    } catch (er) { /* ignore */ }
    return XS.apply(this, arguments);
  };
  var OW = window.WebSocket, WSNOTE = '점검 전에 열린 연결은 보낼 때나 전역에 있을 때부터 기록 (그 전 메시지는 못 봄) · 못 보는 것: 받기만 하고 전역에 없는 연결, iframe·Worker 안 연결, 원래 send를 따로 쥔 코드';
  function wsMsg(d) { return body(typeof d === 'string' ? d : '[' + Object.prototype.toString.call(d) + ']', ''); }
  function wsSig(d) { return typeof d === 'string' ? d.replace(/[-\d.]+/g, '0').slice(0, 80) : 'bin'; }
  // each socket once: a number, its address, and what it receives from now on (how: open = made after the probe,
  // send = an earlier socket found when it sends, global = an earlier socket found in a global variable)
  function hookWs(ws, how, pr) {
    if (ws.__frN) return ws.__frN;
    var n = ++WSN;
    try { Object.defineProperty(ws, '__frN', { value: n }); } catch (e) { ws.__frN = n; }
    try {
      log({ kind: how === 'open' ? 'ws-open' : 'ws-seen', n: n, how: how, url: urlInfo(ws.url), protocols: pr === undefined ? undefined : [].concat(pr).map(function (x) { x = String(x); return x.length >= 20 && /\d/.test(x) ? '[가림 ' + x.length + '자]' : maskStr(x); }), sig: String(n) });
      ws.addEventListener('message', function (ev) { try { log({ kind: 'ws-recv', n: n, msg: wsMsg(ev.data), sig: wsSig(ev.data) }); } catch (e) { /* ignore */ } });
      ws.addEventListener('close', function (ev) { log({ kind: 'ws-close', n: n, code: ev.code }); });
    } catch (e) { /* ignore */ }
    return n;
  }
  // the page's own globals: window keys a clean frame of the same browser does not have
  function pageGlobals() {
    try {
      var f = document.createElement('iframe'); f.style.display = 'none'; document.documentElement.appendChild(f);
      var base = f.contentWindow, out = Object.keys(window).filter(function (k) { return !(k in base) && k.indexOf('__flexrig') !== 0; });
      f.remove(); return out;
    } catch (e) { return Object.keys(window).filter(function (k) { return k.indexOf('__flexrig') !== 0; }); }
  }
  // earlier sockets kept in the page's globals or one level inside them (not DOM nodes), at most 400 values looked at
  function findSockets() {
    var found = 0, looked = 0;
    function check(v) { if (v instanceof OW && !v.__frN) { hookWs(v, 'global'); found++; } }
    try {
      pageGlobals().forEach(function (k) {
        if (looked > 400) return;
        try {
          var v = window[k]; looked++;
          check(v);
          if (v && typeof v === 'object' && !(v instanceof OW) && v !== window && v !== document && !(window.Node && v instanceof Node)) {
            Object.keys(v).slice(0, 50).forEach(function (k2) { looked++; try { check(v[k2]); } catch (e) { /* getter */ } });
          }
        } catch (e) { /* getter threw */ }
      });
    } catch (e) { /* none */ }
    return found;
  }
  if (OW) {
    var W = function (u, pr) {
      var ws = pr === undefined ? new OW(u) : new OW(u, pr);
      try { hookWs(ws, 'open', pr); } catch (e) { /* ignore */ }
      return ws;
    };
    W.prototype = OW.prototype;
    ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (k) { W[k] = OW[k]; });
    // every send, from sockets made before or after the probe
    var PSEND = OW.prototype.send;
    OW.prototype.send = function (d) {
      try { log({ kind: 'ws-send', n: hookWs(this, 'send'), msg: wsMsg(d), sig: wsSig(d) }); } catch (e) { /* ignore */ }
      return PSEND.apply(this, arguments);
    };
    window.WebSocket = W;
    findSockets();
  }

  // ------------------------------------------------------------ read test: GET only, against the paths the device API is known to use (22 doc 1)
  var CHAIN = '/Evil/Engine/Patch/Chain';
  var TRY = ['/api/v1', '/api/v1/subtree', '/api/v1/subtree?path=' + CHAIN, '/api/v1/subtree?object=' + CHAIN, '/api/v1/object-meta?path=' + CHAIN,
    '/api/v1/object-properties?path=' + CHAIN, '/api/v1/object-properties?object=' + CHAIN, '/api/v1/object-properties?path=/Evil/Engine/Patch/Rig'];
  // only names that read: an endpoint found in the editor's code is tried when it looks like a read and carries no write word
  var READ = /subtree|meta|propert|info|version|status|list|state/i, WRITE = /auth|login|pair|pin|set|save|delete|remove|reset|update|upload|method|reboot|restart|firmware|factory|format|wifi|network|write|put|post|create|rename|move|copy|load|store|toggle|select|next|prev|activate|enable|disable|bypass|tap|tune|play|stop|start|mute|send|apply|clear|sync|connect|exec|run|call|invoke|import|export|scan|join|forget|change|edit|patch|add/i;
  function get(url, extra) {
    var ctl = window.AbortController ? new AbortController() : null, t0 = Date.now(), h = {};
    if (extra) h[extra.name] = extra.value;
    var tm = ctl ? setTimeout(function () { ctl.abort(); }, 7000) : 0;
    return (oFetch || window.fetch).call(window, url, { method: 'GET', credentials: 'include', cache: 'no-store', headers: h, signal: ctl ? ctl.signal : undefined }).then(function (r) {
      clearTimeout(tm);
      var ct = r.headers.get('content-type') || '';
      return r.text().then(function (t) {
        return { status: r.status, ms: Date.now() - t0, type: ct, cors: r.headers.get('access-control-allow-origin') || undefined, bytes: t.length, body: body(t.length > 400000 ? t.slice(0, 400000) : t, ct) };
      });
    }, function (e) { clearTimeout(tm); return { error: String(e && (e.name === 'AbortError' ? '7초 응답 없음' : e.message) || e), ms: Date.now() - t0 }; });
  }
  function seq(list, fn) { return list.reduce(function (p, x) { return p.then(function (acc) { return fn(x).then(function (r) { acc.push(r); return acc; }); }); }, Promise.resolve([])); }
  function storage(st) {
    var out = [];
    try {
      for (var i = 0; i < st.length; i++) {
        var k = st.key(i), v = String(st.getItem(k) || ''), kind = 'text', keys;
        if (/^eyJ[\w-]+\.[\w-]+/.test(v)) kind = 'jwt 모양';
        else if (/^[A-Fa-f0-9-]{32,}$/.test(v)) kind = '16진수/uuid 모양';
        else if (/^-?\d+(\.\d+)?$/.test(v)) kind = '숫자';
        else { try { var j = JSON.parse(v); kind = 'json'; if (j && typeof j === 'object') keys = Object.keys(j).slice(0, 30).map(function (x) { return maskStr(x); }); } catch (e) { /* text */ } }
        out.push({ key: maskStr(k), len: v.length, kind: kind, keys: keys });
        if (kind === 'jwt 모양' || (/token|auth|session|key/i.test(k) && v.length >= 16 && v.length < 4000)) out[out.length - 1].token = true;
      }
    } catch (e) { out.push({ error: String(e.message || e) }); }
    return out;
  }
  function tokens() {
    var out = [];
    [window.localStorage, window.sessionStorage].forEach(function (st) {
      try { for (var i = 0; i < st.length; i++) { var k = st.key(i), v = String(st.getItem(k) || ''); if (/^eyJ[\w-]+\.[\w-]+/.test(v) || (/token|auth|session|key/i.test(k) && v.length >= 16 && v.length < 4000 && !/^[\[{]/.test(v))) out.push({ from: k, value: v }); } } catch (e) { /* blocked */ }
    });
    return out;
  }
  function scanScripts() {
    var srcs = [], inl = [];
    Array.prototype.forEach.call(document.scripts, function (s) { if (s.src) { if (srcs.indexOf(s.src) < 0 && s.src.indexOf('flexrig-probe') < 0) srcs.push(s.src); } else if (s.textContent.length) inl.push(s.textContent); });
    function grab(t) {
      var r = { bytes: t.length }, uniq = function (re, lim) { var a = [], m; re.lastIndex = 0; while ((m = re.exec(t)) && a.length < lim) { var v = m[1]; if (a.indexOf(v) < 0) a.push(v); } return a; };
      r.api = uniq(/["'`](\/?api\/[A-Za-z0-9_\-\/.{}$:]{0,80})["'`?]/g, 60);
      r.evil = uniq(/["'`](\/Evil\/[A-Za-z0-9_\-\/.]{1,100})["'`]/g, 120);
      r.ws = uniq(/["'`](wss?:\/\/[^"'`\s]{0,80}|\/ws[A-Za-z0-9_\-\/]{0,40})["'`]/g, 20).map(function (x) { return maskStr(x); });
      r.headers = uniq(/["'`](Authorization|X-[A-Za-z0-9-]{2,40}|Bearer|Basic)["'`]/g, 20);
      r.storageKeys = uniq(/(?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\(\s*["'`]([^"'`]{1,60})["'`]/g, 20);
      r.methods = uniq(/["'`](makeNewRig|saveRig[A-Za-z]*|setModuleType[A-Za-z]*|createNewSceneState|[a-z]+Rig[A-Za-z]*)["'`]/g, 40);
      return r;
    }
    var jobs = srcs.slice(0, 8).map(function (u) {
      var x = urlInfo(u);
      if (!x.same) return Promise.resolve({ src: (x.origin || '') + x.path, skipped: '다른 주소' });
      return (oFetch || window.fetch).call(window, u, { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (t) { var g = grab(t); g.src = x.path; return g; }, function (e) { return { src: x.path, error: String(e.message || e) }; });
    });
    inl.forEach(function (t, i) { var g = grab(t); g.src = '(페이지 안 스크립트 ' + (i + 1) + ')'; jobs.push(Promise.resolve(g)); });
    return Promise.all(jobs);
  }
  function globalsNow() { return pageGlobals().slice(0, 60); }
  function resources() {
    var seen = {}, out = [];
    try {
      performance.getEntriesByType('resource').forEach(function (r) {
        if (!isApi(r.name) && r.initiatorType !== 'xmlhttprequest' && r.initiatorType !== 'fetch') return;
        var u = urlInfo(r.name), k = r.initiatorType + ' ' + u.path;
        if (seen[k] || out.length >= 80) return;
        seen[k] = 1; out.push({ type: r.initiatorType, url: u, ms: Math.round(r.duration), kb: kb(r.transferSize || r.encodedBodySize) });
      });
    } catch (e) { /* none */ }
    return out;
  }
  function kb(b) { return Math.round((b || 0) / 102.4) / 10; }
  // where the editor's time goes: page load, the slowest files and calls, total size (the user finds the editor very slow)
  function speed() {
    var out = {};
    try {
      var n = performance.getEntriesByType('navigation')[0];
      if (n) out.page = { ms: Math.round(n.loadEventEnd ? n.loadEventEnd - n.startTime : n.duration), domReady: Math.round(n.domContentLoadedEventEnd - n.startTime), firstByte: Math.round(n.responseStart - n.startTime), kb: kb(n.transferSize || n.encodedBodySize) };
      var all = performance.getEntriesByType('resource'), tot = 0;
      all.forEach(function (r) { tot += r.transferSize || r.encodedBodySize || 0; });
      out.files = { count: all.length, kb: kb(tot) };
      out.slowest = all.slice().sort(function (a, b) { return b.duration - a.duration; }).slice(0, 10).map(function (r) {
        var u = urlInfo(r.name);
        return { type: r.initiatorType, path: (u.origin || '') + u.path, ms: Math.round(r.duration), kb: kb(r.transferSize || r.encodedBodySize) };
      });
    } catch (e) { out.error = String(e.message || e); }
    return out;
  }
  // taken when the bookmark is tapped, before the probe's own read test adds requests of its own
  var EARLY = { resources: resources(), speed: speed() };

  var REPORT = null, BUSY = false;
  function run() {
    if (BUSY) return;
    BUSY = true; STARTED = true;
    if (OW) findSockets();
    ui.status('점검 중… (10~30초)');
    var rep = { probe: 'flexrig-probe ' + PV, time: new Date().toISOString(), note: '읽기(GET)만 보냄 · 쿠키·토큰·Wi-Fi·계정 값은 가림 · IP는 x.x.x.x' };
    rep.page = { origin: maskStr(location.protocol + '//' + location.host), path: location.pathname, title: maskStr(document.title || ''), secureContext: !!window.isSecureContext,
      ua: navigator.userAgent.replace(/\(([^)]*)\)/, function (a, b) { return '(' + b.split(';').slice(0, 2).join(';') + ')'; }), frames: window.frames.length,
      cspMeta: Array.prototype.map.call(document.querySelectorAll('meta[http-equiv="Content-Security-Policy" i]'), function (m) { return m.content; }),
      clipboard: !!(navigator.clipboard && navigator.clipboard.writeText), share: !!navigator.share, via: VIA, contentType: document.contentType || '' };
    rep.storage = { cookies: (document.cookie ? document.cookie.split(/;\s*/) : []).map(function (c) { var i = c.indexOf('='); return { name: maskStr(c.slice(0, i < 0 ? c.length : i)), len: i < 0 ? 0 : c.length - i - 1 }; }),
      local: storage(window.localStorage), session: storage(window.sessionStorage) };
    rep.globals = globalsNow();
    rep.resources = EARLY.resources;
    rep.speed = EARLY.speed;
    var tk = tokens();
    return (oFetch || window.fetch).call(window, location.href, { cache: 'no-store', credentials: 'include' }).then(function (r) {
      var h = {}; r.headers.forEach(function (v, k) { h[k] = /cookie/i.test(k) ? '[가림]' : maskStr(v, k); }); rep.page.status = r.status; rep.page.headers = h;
    }, function () { /* headers unknown */ }).then(scanScripts).then(function (sc) {
      rep.scripts = sc;
      var found = [];
      sc.forEach(function (s) { (s.api || []).forEach(function (a) { var p = a.charAt(0) === '/' ? a : '/' + a; if (READ.test(p) && !WRITE.test(p) && !/[{}$:]/.test(p) && TRY.indexOf(p) < 0 && found.indexOf(p) < 0) found.push(p); }); });
      var list = TRY.concat(found.slice(0, 10));
      return seq(list, function (u) {
        return get(u).then(function (r) {
          r.url = u;
          if (r.status !== 401 && r.status !== 403) return r;
          // the API asked for credentials: repeat once with the editor's own header, then with a stored token
          var tries = [];
          if (AUTH) tries.push({ how: '공식 편집기 요청의 ' + AUTH.name + ' 헤더', h: AUTH });
          tk.slice(0, 2).forEach(function (t) { tries.push({ how: '저장소 ' + maskStr(t.from) + ' 값을 Authorization: Bearer로', h: { name: 'Authorization', value: 'Bearer ' + t.value } }); });
          var rs = [];
          return tries.reduce(function (p, x) {
            return p.then(function (done) { if (done) return true; return get(u, x.h).then(function (rr) { rr.with = x.how; rs.push(rr); return rr.status >= 200 && rr.status < 300; }); });
          }, Promise.resolve(false)).then(function () { if (rs.length) r.retry = rs; return r; });
        });
      });
    }).then(function (api) {
      rep.api = api;
      rep.traffic = LOG.slice();
      rep.trafficNote = LOG.length ? '점검 판을 연 뒤 공식 편집기가 보낸 요청 ' + LOG.length + '건 (같은 모양 반복은 repeat로 셈)' : '점검 판을 연 뒤 공식 편집기 요청 없음: 판을 접고 블록·Scene을 눌러 본 뒤 다시 점검';
      rep.authSeen = AUTH ? AUTH.name : null;
      rep.wsNote = WSNOTE;
      rep.steps = { done: STEP, of: STEPS.length };
      rep.logFull = LOGFULL;
      REPORT = JSON.stringify(rep, null, 1);
      ui.result(REPORT);
      ui.status('끝 · 결과 ' + Math.round(REPORT.length / 1000) + 'kB · 복사해서 대화에 붙여넣기');
      BUSY = false;
    }).catch(function (e) { BUSY = false; ui.status('점검 실패: ' + (e && e.message || e)); });
  }

  // ------------------------------------------------------------ panel (shadow DOM so the editor's styles do not reach it)
  ui = (function () {
    var host = document.createElement('div'), root, el = {};
    host.id = '__flexrig_probe';
    host.style.cssText = 'all:initial;position:fixed;left:0;right:0;bottom:0;z-index:2147483647';
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' +
      '.p{font:15px/1.5 -apple-system,"Apple SD Gothic Neo",sans-serif;color:#f4f1ea;background:#171513;border-top:1px solid #3a342c;box-shadow:0 -8px 24px rgba(0,0,0,.5);padding:12px 16px calc(12px + env(safe-area-inset-bottom));max-height:70vh;overflow:auto}' +
      '.h{display:flex;align-items:center;gap:8px}.h b{flex:1;font-size:16px}.s{margin:6px 0;color:#c9c0b2;font-size:14px}.n{color:#d8c39a}' +
      'button{font:inherit;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #4a4238;background:#26221d;color:#f4f1ea;margin:4px 6px 4px 0}' +
      'button.pri{background:#d8c39a;color:#1a1611;border-color:#d8c39a;font-weight:600}' +
      'textarea{width:100%;box-sizing:border-box;height:160px;font:12px/1.4 ui-monospace,Menlo,monospace;background:#0e0d0c;color:#f4f1ea;border:1px solid #3a342c;border-radius:8px;padding:8px}' +
      'ol{margin:6px 0 6px 20px;padding:0;color:#c9c0b2;font-size:14px}.hid{display:none}.m{display:flex;align-items:center;gap:8px}.m span{flex:1;color:#d8c39a;font-size:14px}</style>' +
      '<div class="p" role="dialog" aria-label="Flex Rig 점검"><div class="h"><b>Flex Rig 점검 (읽기만)</b><button type="button" data-a="fold">접기</button><button type="button" data-a="close">닫기</button></div>' +
      '<div class="m"><span data-k="step" role="status">다음: ' + STEPS[0] + '</span><button type="button" class="pri" data-a="mark">완료</button></div>' +
      '<div data-k="body"><ol><li>점검 시작 (기기에 쓰지 않음)</li><li>접기 → 판 머리의 순서대로 공식 편집기에서 하고, 하나 끝낼 때마다 완료 · 저장은 TST-PROBE 이름으로만 → 펴기 → 다시 점검</li><li>결과 복사 → 대화에 붙여넣기</li></ol>' +
      '<div><button type="button" class="pri" data-a="run">점검 시작</button><button type="button" data-a="copy">결과 복사</button><button type="button" data-a="save">파일로 저장</button></div>' +
      '<p class="s" data-k="status" role="status">준비 · 이 판을 연 뒤 공식 편집기 요청 <span class="n" data-k="count">0</span>건 기록</p>' +
      '<textarea data-k="out" readonly aria-label="점검 결과" placeholder="점검 결과가 여기에 나옵니다"></textarea></div></div>';
    ['body', 'status', 'count', 'out', 'step'].forEach(function (k) { el[k] = root.querySelector('[data-k="' + k + '"]'); });
    root.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-a');
      if (a === 'run') run();
      else if (a === 'fold') { var hid = el.body.classList.toggle('hid'); ev.target.textContent = hid ? '펴기' : '접기'; }
      else if (a === 'close') host.remove();
      else if (a === 'copy') copy();
      else if (a === 'save') save();
      else if (a === 'mark') mark();
    });
    function copy() {
      if (!REPORT) { status('먼저 점검 시작'); return; }
      var t = el.out, ok = false;
      try { t.removeAttribute('readonly'); t.focus(); t.select(); t.setSelectionRange(0, t.value.length); ok = document.execCommand('copy'); t.setAttribute('readonly', ''); } catch (e) { ok = false; }
      if (ok) { status('복사했습니다 (' + REPORT.length + '자) · 대화에 붙여넣기'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(REPORT).then(function () { status('복사했습니다'); }, function () { status('자동 복사 실패 · 결과 칸을 길게 눌러 전체 선택 → 복사'); });
      else status('자동 복사 실패 · 결과 칸을 길게 눌러 전체 선택 → 복사');
    }
    function save() {
      if (!REPORT) { status('먼저 점검 시작'); return; }
      try {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([REPORT], { type: 'application/json' })); a.download = 'flexrig-probe.json';
        root.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        status('파일로 저장: flexrig-probe.json (다운로드 폴더) · 대화에 첨부');
      } catch (e) { status('파일로 저장 실패 · 결과 복사 사용'); }
    }
    function status(m) { el.status.textContent = m; }
    (document.body || document.documentElement).appendChild(host);
    return {
      host: host, status: status,
      count: function () { if (el.count && el.count.isConnected) el.count.textContent = LOG.length; },
      result: function (t) { el.out.value = t; },
      step: function () { el.step.textContent = (STEP < STEPS.length ? '다음: ' + STEPS[STEP] : '끝') + (LOGFULL ? ' · 기록 가득 (한 단계 40건까지)' : ''); },
      show: function () { if (!host.isConnected) (document.body || document.documentElement).appendChild(host); el.body.classList.remove('hid'); }
    };
  })();
  window.__flexrigProbe = { version: PV, show: ui.show, run: run, report: function () { return REPORT; } };
})();
