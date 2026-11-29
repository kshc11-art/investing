/* app.js v0.3.1 - phone manual for the Flex Prime rig system (stage view, send screen, Korean status names).
   Inlined into web/index.html by tools/build.py; all data comes from window.FLEX
   (built from data/ and rigs/). Nothing here talks to the network.
   Routes are plain "#name" hashes (ASCII letters, digits, hyphens; parts joined by "--"),
   because the Claude artifact frame passes only those. Document anchors and search text stay
   in page memory. Records: Claude account store (artifact "db", per person) when the page runs
   as a Claude artifact, otherwise the browser's localStorage, otherwise this page view only. */
(function () {
  'use strict';
  var D = window.FLEX;
  var MINUS = '−';
  var HOLD_MS = 1000; // manual: hold FS2/FS3 "for over one second" (4.11, 4.13)

  // ------------------------------------------------------------ helpers
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fv(v) {
    if (v === true) return 'On';
    if (v === false) return 'Off';
    if (v === null || v === undefined) return '기본값';
    return String(v);
  }
  function sdb(v) {
    if (v === null || v === undefined || v === '') return '—';
    v = Number(v);
    if (v === 0) return '0 dB';
    return (v > 0 ? '+' : MINUS) + Math.abs(v) + ' dB';
  }
  function now() { return new Date().toISOString().slice(0, 16).replace('T', ' '); }
  function H() {
    var a = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i] !== undefined && arguments[i] !== null && arguments[i] !== '') a.push(String(arguments[i]));
    return '#' + a.join('--');
  }
  // Status names stay in English in the docs and the validator; on screen they read in Korean (English in the tooltip).
  var KO = { 'HARDWARE TEST REQUIRED': '실기 확인 필요', 'DEVICE SUPPORT UNKNOWN': '기기 지원 미확인', 'DOCUMENT': '문서 대조', 'STATIC': '정적 검사',
    'STATIC PASS': '정적 검사 통과', 'STATIC WARN': '정적 검사 경고', 'PASS': '통과', 'WARN': '경고', 'FAIL': '실패', 'UNKNOWN': '미확인',
    'UNVERIFIED': '미검증', 'HARDWARE VERIFIED': '실기 확인됨' };
  function badge(text, cls, title) {
    var ko = KO[text];
    if (ko) title = (title ? title + ' · ' : '') + text;
    return '<span class="badge ' + (cls || '') + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(ko || text) + '</span>';
  }
  var ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.6v10.8l8.6-5.4z" fill="currentColor"/></svg>',
    send: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.5V2M4.6 5.4 8 2l3.4 3.4M2.8 9.5v3.7h10.4V9.5"/></svg>'
  };

  // indexes
  var RIG = {}; D.rigs.forEach(function (r) { RIG[r.id] = r; });
  var CHECK = {};
  D.checks.forEach(function (g) { g.items.forEach(function (it) { CHECK[it.id] = { g: g, it: it }; }); });
  var TROUBLE = {};
  D.troubles.forEach(function (g) { g.items.forEach(function (it) { TROUBLE[it.id] = { g: g, it: it }; }); });
  var TUT = {}; D.tutorials.tutorials.forEach(function (t) { TUT[t.id] = t; });
  var MODEL = {}, MODELK = {}; D.models.forEach(function (m) { MODEL[m.n] = m; MODELK[m.k] = m; });
  var DOCK = {}, DOCF = {};
  D.docs.forEach(function (d) { DOCK[d.k] = d; DOCF[d.file] = d; });
  var FILEK = {}; (D.files || []).forEach(function (f) { FILEK[f.k] = f; });
  function docHref(file, anchor) {
    var d = DOCF[file];
    return d ? 'href="' + H('doc', d.k) + '"' + (anchor ? ' data-a="' + esc(anchor) + '"' : '') : 'href="#find"';
  }
  function modelHref(name) { var m = MODEL[name]; return m ? H('learn', 'model', m.k) : '#learn--effects'; }

  function linkify(text) {
    var s = esc(text).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    // "08 문서", "08·06 문서", "05, 06 문서": link every number of the group
    s = s.replace(/\b((?:\d{2}\s?[·,]\s?)*\d{2}) 문서/g, function (all, grp) {
      return grp.replace(/\d{2}/g, function (n) { return DOCK[n] ? '<a href="' + H('doc', n) + '">' + n + '</a>' : n; }) + ' 문서';
    });
    s = s.replace(/\b([HSXNM]-\d{2}|E\d{2})\b/g, function (all) { return CHECK[all] ? '<a href="' + H('diag', 'item', all) + '">' + all + '</a>' : all; });
    s = s.replace(/\bP-\d{2}\b/g, function (all) { return TROUBLE[all] ? '<a href="' + H('diag', 'trouble', all) + '">' + all + '</a>' : all; });
    s = s.replace(/\b([FTGA]\d{2})\b/g, function (all) { return TUT[all] ? '<a href="' + H('learn', 'tut', all) + '">' + all + '</a>' : all; });
    return s;
  }

  // ------------------------------------------------------------ records
  // Store order: Claude account store ("db" capability, private per person, survives reloads and
  // devices) > browser localStorage (this browser only, may be cleared) > this page view only.
  // Every change goes to localStorage at once (when it works) and to db after a short pause,
  // one write at a time. Loaded data is cleaned entry by entry; a store that cannot be read is
  // kept untouched (localStorage copy under BAK, db document never overwritten).
  var KEY = 'flexrig.v3', BAK = 'flexrig.v3.bak';
  var REC = null;
  var ST = { todo: '미실시', pass: '통과', fail: '실패', partial: '부분', blocked: '보류', done1: '완료(v0.2 이관)' };
  var STORE = { local: false, ref: null, state: 'memory', note: '', err: '', timer: null, busy: false, again: false, last: '', retried: false };
  function blank() { return { v: 3, env: {}, tut: {}, steps: {}, chk: {}, diag: {}, lvl: {}, bpm: {}, ui: {}, perf: {} }; }
  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function str(x) { return typeof x === 'string' ? x.slice(0, 4000) : (typeof x === 'number' && isFinite(x) ? String(x) : ''); }
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  // Untrusted input (old store, import file, account store) -> clean v3 record. Throws when it is not v3.
  function cleanRec(o) {
    if (!isObj(o)) throw new Error('기록 형식이 아닙니다');
    if (o.v !== 3) throw new Error('기록 형식 v' + String(o.v).slice(0, 20) + ' — 이 매뉴얼은 v3만 읽습니다');
    var r = blank(), bad = 0;
    function each(sec, fn) {
      if (o[sec] === undefined) return;
      if (!isObj(o[sec])) { bad++; return; }
      Object.keys(o[sec]).forEach(function (k) { var v = fn(k, o[sec][k]); if (v === undefined) bad++; else r[sec][k] = v; });
    }
    var RES = ['done', 'skip', 'fail'];
    each('env', function (k, v) { return typeof v === 'string' ? v.slice(0, 200) : undefined; });
    each('steps', function (k, v) { return RES.indexOf(v) >= 0 ? v : undefined; });
    each('tut', function (k, v) { if (!isObj(v)) return undefined; var x = { t: str(v.t) }; if (RES.indexOf(v.st) >= 0) x.st = v.st; if (v.note) x.note = str(v.note); return x; });
    each('chk', function (k, v) {
      if (!isObj(v) || !CHECK[k.split('@')[0]]) return undefined;
      var x = { st: ST[v.st] ? v.st : 'todo', t: str(v.t) };
      ['meas', 'env', 'ev', 'note'].forEach(function (f) { if (v[f]) x[f] = str(v[f]); });
      return x;
    });
    each('diag', function (k, v) {
      if (!Array.isArray(v) || !CHECK[k]) return undefined;
      var a = v.filter(isObj).map(function (m) { var x = {}; Object.keys(m).forEach(function (f) { if (/^(t|val|pick|path|thr|stage|note|s[1-6])$/.test(f)) x[f] = str(m[f]); }); return x; });
      bad += v.length - a.length;
      return a;
    });
    each('lvl', function (k, v) { return isObj(v) && (v.m === '' || (typeof v.m === 'number' && isFinite(v.m))) ? { m: v.m, t: str(v.t) } : undefined; });
    each('bpm', function (k, v) { return typeof v === 'number' && v >= 20 && v <= 300 ? v : undefined; });
    each('ui', function (k, v) { return typeof v === 'string' ? v.slice(0, 100) : undefined; });
    // perf: song sections the person re-ordered or rewrote on this phone (scene must exist in the rig)
    each('perf', function (k, v) {
      var rr = RIG[k];
      if (!rr || !isObj(v) || !Array.isArray(v.s)) return undefined;
      var names = rr.scenes.map(function (x) { return x.name; });
      var a = v.s.filter(function (x) { return isObj(x) && names.indexOf(x.scene) >= 0; }).slice(0, 60).map(function (x) {
        var y = { scene: x.scene, name: str(x.name).slice(0, 60) || x.scene };
        ['chords', 'pickup', 'play', 'pedal', 'src'].forEach(function (f) { if (x[f]) y[f] = str(x[f]).slice(0, 300); });
        return y;
      });
      bad += v.s.length - a.length;
      return { t: str(v.t), s: a };
    });
    return { rec: r, bad: bad };
  }
  // Merge b into REC: newer time wins per entry; returns how many entries changed.
  function mergeRec(b) {
    var n = 0;
    ['chk', 'tut', 'lvl', 'perf'].forEach(function (sec) {
      Object.keys(b[sec]).forEach(function (k) {
        var a = REC[sec][k], x = b[sec][k];
        if (!a || (x.t && (!a.t || x.t > a.t))) { REC[sec][k] = x; n++; }
      });
    });
    Object.keys(b.steps).forEach(function (k) { if (!REC.steps[k]) { REC.steps[k] = b.steps[k]; n++; } });
    Object.keys(b.diag).forEach(function (k) {
      var have = (REC.diag[k] || []).map(function (m) { return JSON.stringify(m); });
      b.diag[k].forEach(function (m) { if (have.indexOf(JSON.stringify(m)) < 0) { (REC.diag[k] = REC.diag[k] || []).push(m); n++; } });
    });
    Object.keys(b.env).forEach(function (k) { if (!REC.env[k]) { REC.env[k] = b.env[k]; n++; } });
    Object.keys(b.bpm).forEach(function (k) { if (!REC.bpm[k]) REC.bpm[k] = b.bpm[k]; });
    return n;
  }
  function storeWhere() {
    if (STORE.state === 'db') return 'Claude 계정 저장소 (이 사람 전용, 기기를 바꿔도 유지)';
    if (STORE.state === 'dbload') return '계정 저장소 확인 중 — 그동안 ' + (STORE.local ? '이 브라우저' : '이 화면') + '에 저장';
    if (STORE.local) return '이 브라우저의 저장소 (이 기기·이 브라우저만, 브라우저가 지우면 사라짐)';
    return '저장 안 됨 — 이 화면을 닫으면 사라짐';
  }
  function showStore() {
    var w = $('#storewarn'), msg = STORE.err || (STORE.state === 'memory' ? '기록을 저장할 곳이 없습니다 (개인정보 보호 모드 등). 이 화면을 닫기 전에 진단 > 기록에서 복사하세요.' : '') || STORE.note;
    if (!w) return;
    w.hidden = !msg; w.textContent = msg || '';
  }
  function loadRec() {
    REC = blank();
    STORE.local = lsSet('flexrig.test', '1');
    if (STORE.local) { try { window.localStorage.removeItem('flexrig.test'); } catch (e) { /* ignore */ } }
    var raw = STORE.local ? lsGet(KEY) : null;
    if (raw) {
      try {
        var c = cleanRec(JSON.parse(raw));
        REC = c.rec;
        if (c.bad) { lsSet(BAK, raw); STORE.note = '저장된 기록 중 ' + c.bad + '건은 형식이 맞지 않아 읽지 않았습니다 (원본은 ' + BAK + '에 보관).'; }
      } catch (e) {
        lsSet(BAK, raw);
        STORE.note = '저장된 기록을 읽지 못했습니다 (' + e.message + '). 원본은 ' + BAK + '에 보관하고 빈 기록으로 시작합니다.';
      }
    } else if (STORE.local) {
      var old = lsGet('flexrig.v1');
      if (old) {
        try {
          var o = JSON.parse(old) || {};
          Object.keys(o).forEach(function (k) { if (o[k] === true && CHECK[k]) REC.chk[k] = { st: 'done1', note: 'v0.2 체크 이관 (측정값 없음)', t: now() }; });
          lsSet(KEY, JSON.stringify(REC));
        } catch (e) { STORE.note = 'v0.2 기록(flexrig.v1)을 읽지 못했습니다: ' + e.message; }
      }
    }
    STORE.state = STORE.local ? 'local' : 'memory';
    showStore();
  }
  function saveRec() {
    var txt = JSON.stringify(REC);
    if (STORE.local && !lsSet(KEY, txt)) { STORE.local = false; if (STORE.state === 'local') STORE.state = 'memory'; STORE.err = STORE.ref ? '' : '브라우저 저장 공간에 쓰지 못했습니다 — 진단 > 기록에서 복사해 두세요.'; }
    if (STORE.ref) { clearTimeout(STORE.timer); STORE.timer = setTimeout(flushDb, 800); }
    showStore();
    updateBadge();
  }
  function dbErr(code) {
    return { quota_exceeded: '계정 저장소 용량 초과', resource_exhausted: '계정 저장소 요청이 많음 — 잠시 뒤 다시 저장됨', revoked: '계정 저장소 권한이 바뀜', invalid_argument: '계정 저장소에 쓸 권한이 없음' }[code] || ('계정 저장소 오류 ' + (code || ''));
  }
  function flushDb() {
    if (!STORE.ref) return;
    if (STORE.busy) { STORE.again = true; return; }
    var txt = JSON.stringify(REC);
    if (txt === STORE.last) return;
    if (txt.length > 240000) { STORE.err = '기록이 커서 계정 저장소에 넣지 못했습니다 (240 KB 초과) — 내보낸 뒤 측정 기록을 정리하세요.'; showStore(); return; }
    STORE.busy = true;
    STORE.ref.set({ v: 3, app: 'flexrig', saved: new Date().toISOString(), json: txt }).then(function () {
      STORE.last = txt; STORE.err = ''; STORE.retried = false; STORE.state = 'db';
    }, function (e) {
      var code = e && e.code;
      if ((code === 'unavailable' || code === 'resource_exhausted') && !STORE.retried) { STORE.retried = true; setTimeout(flushDb, 1500 + Math.random() * 2000); }
      else {
        STORE.err = dbErr(code) + ' — ' + (STORE.local ? '이 브라우저에는 저장됨' : '진단 > 기록에서 복사하세요');
        if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].indexOf(code) >= 0) { STORE.ref = null; STORE.state = STORE.local ? 'local' : 'memory'; }
      }
    }).then(function () { STORE.busy = false; showStore(); if (STORE.again) { STORE.again = false; flushDb(); } });
  }
  // Claude artifact: per-person document data/users/<id>/flexrig in the account store.
  function initDb() {
    var C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    Promise.all([C.use('db'), C.use('user')]).then(function (x) {
      var db = x[0], user = x[1];
      if (!db || !user || typeof user.id !== 'function') return null;
      return Promise.resolve(user.id()).then(function (uid) {
        if (!uid) return;
        var ref = db.doc('data/users/' + uid + '/flexrig');
        STORE.state = 'dbload'; showStore();
        var timer = setTimeout(function () { STORE.err = '계정 저장소가 10초 넘게 응답하지 않습니다 — ' + (STORE.local ? '이 브라우저에 저장 중' : '기록을 복사해 두세요'); showStore(); }, 10000);
        return ref.get().then(function (snap) {
          clearTimeout(timer);
          var d = snap && snap.exists ? snap.data() : null, n = 0;
          if (d && typeof d.json === 'string') {
            try { var c = cleanRec(JSON.parse(d.json)); n = mergeRec(c.rec); STORE.last = d.json; if (c.bad) STORE.note = '계정 저장소 기록 중 ' + c.bad + '건은 형식이 맞지 않아 읽지 않았습니다.'; }
            catch (e) { STORE.err = '계정 저장소의 기록을 읽지 못해 그대로 두었습니다 (' + e.message + ') — 이 기기 저장으로 계속'; STORE.state = STORE.local ? 'local' : 'memory'; showStore(); return; }
          }
          STORE.ref = ref; STORE.state = 'db'; STORE.err = '';
          saveRec();
          var ae = document.activeElement;
          if (n && !(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) route();
        }, function (e) { clearTimeout(timer); STORE.err = dbErr(e && e.code) + ' — 이 기기 저장으로 계속'; STORE.state = STORE.local ? 'local' : 'memory'; showStore(); });
      });
    }).catch(function () { /* no account store in this view */ });
  }
  var DL = null; // "downloads" capability of the Claude artifact, when granted
  function initDownloads() {
    var C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    C.use('downloads').then(function (d) { DL = d; if (d && $('#savefile')) $('#savefile').hidden = false; }).catch(function () { /* none */ });
  }
  function canSaveFile() { return !!DL || !window.claude; }
  function hwCount() {
    var n = 0, ev = 0;
    Object.keys(REC.chk).forEach(function (k) { var r = REC.chk[k]; if (r && r.st === 'pass') { n++; if (r.ev) ev++; } });
    return { n: n, ev: ev };
  }
  function updateBadge() {
    var c = hwCount();
    var b = $('#hwbadge');
    b.textContent = '실기 ' + c.n;
    b.title = '사용자가 통과로 기록한 실기 항목 ' + c.n + '건 (증거 기록 ' + c.ev + '건). 문서·정적·브라우저 검증은 포함하지 않음';
  }

  // ------------------------------------------------------------ sheet
  function openSheet(title, html) {
    $('#sheetttl').textContent = title;
    $('#sheetbody').innerHTML = html;
    var s = $('#sheet'); s.classList.add('open'); s.setAttribute('aria-hidden', 'false');
    var b = $('.grab button', s); if (b) b.focus();
  }
  function closeSheet() { var s = $('#sheet'); s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  // ------------------------------------------------------------ fw
  var FW = ['미확인', '5.2.0', '5.1.0', '5.0.1', '5.0.0', '4.1.1', '4.1.0', '4.0.0', '4.0 미만'];
  function fwCmp(a, b) {
    var pa = a.split('.').map(Number), pb = b.split('.').map(Number);
    for (var i = 0; i < 3; i++) { var d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
    return 0;
  }
  function fwBadge(minFw) {
    if (!minFw) return '';
    var cur = REC.env.fw || '미확인';
    if (cur === '미확인') return badge('펌웨어 ' + minFw + ' 이상 필요 — 설치 버전 확인 후 사용', 'b-warn');
    if (cur === '4.0 미만' || fwCmp(cur, minFw) < 0) return badge('현재 ' + cur + ' — 이 기능 없음 (' + minFw + ' 이상)', 'b-hw');
    return badge('펌웨어 ' + minFw + '~ (현재 ' + cur + ')', 'b-ok');
  }

  // ------------------------------------------------------------ views
  var V = {};

  V.home = function () {
    var e = REC.env;
    function sel(id, label, opts) {
      return '<div class="field"><label for="env-' + id + '">' + esc(label) + '</label><select id="env-' + id + '" data-env="' + id + '">' +
        opts.map(function (o) { return '<option' + ((e[id] || opts[0]) === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
    }
    var c = hwCount();
    var wl = (e.thr || '').indexOf('Wireless') >= 0;
    var safety = '';
    if (wl && e.circle === '없음') safety = '<div class="banner red">THR-II 안전 공지 대상: 하부 원형 표식이 없는 Wireless 본체 → PC 확보 시 본체 펌웨어 업데이트 1순위 (G10T 보유와 무관). ' + linkify('06 문서') + '</div>';
    else if (wl && (e.circle || '미확인') === '미확인') safety = '<div class="banner">THR-II Wireless: 본체 하부 원형 표식 유무를 확인해 주세요 (2020 안전 공지 절차가 달라짐, H-26).</div>';
    var next = D.tutorials.tutorials.filter(function (t) { return t.cat === 'first' && !(REC.tut[t.id] && REC.tut[t.id].st === 'done'); })[0];
    var pend = ['H-01', 'H-22', 'H-26', 'H-25', 'H-20'].filter(function (id) { return CHECK[id] && !(REC.chk[id] && REC.chk[id].st === 'pass'); });
    var cue = next
      ? '<section class="cue" aria-labelledby="cue-t"><span class="tape">다음 단계 ' + esc(next.id) + '</span><h2 id="cue-t">' + esc(next.title) + '</h2><p>' + linkify(next.what) + '</p><a class="btn pri" href="' + H('learn', 'tut', next.id) + '">튜토리얼 열기</a></section>'
      : '<section class="cue" aria-labelledby="cue-t"><span class="tape">처음 사용 완료</span><h2 id="cue-t">실기 확인을 이어 가세요</h2><p>아래 항목을 기기에서 해 보고 진단 탭에 기록합니다.</p><a class="btn pri" href="' + H('diag', 'checks') + '">실기 체크 열기</a></section>';
    var setlist = (D.setlist || []).map(function (x, i) {
      var r = RIG[x.rig];
      if (!r) return '';
      return '<li><a href="' + H('rig', r.id) + '"><span class="no">' + (i + 1) + '</span><span class="grow"><span class="rn">' + esc(r.title) + '</span><span class="who">' + esc(r.artist) +
        (x.alt && RIG[x.alt] ? ' · 또는 ' + esc(x.alt) : '') + '</span><span class="tuning">' + linkify(x.tuning || r.tuning) + '</span></span></a>' +
        '<a class="play" href="' + H('play', r.id) + '" aria-label="' + esc(r.title + ' 연주 화면') + '">' + ICON.play + '</a></li>';
    }).join('');
    return safety + cue +
      (pend.length ? '<div class="card"><h3>기기에서 확인할 것</h3><ul class="list">' + pend.map(function (id) { return '<li><a href="' + H('diag', 'item', id) + '"><span class="grow"><b>' + esc(id) + '</b> ' + esc(CHECK[id].it.cells[0].slice(0, 60)) + '</span>›</a></li>'; }).join('') + '</ul></div>' : '') +
      '<div class="card"><h3>합주 세트리스트</h3><ul class="setlist">' + setlist + '</ul><div class="row" style="margin-top:10px"><a class="btn" href="#send">' + ICON.send + '기기로 보내기</a></div><p class="small mut" style="margin:8px 0 0">재생 단추 = 연주 화면 (구간·스위치·코드). 범용 Rig와 검사 결과는 Rig 탭에 있습니다.</p></div>' +
      '<div class="card"><h3>장비 상태</h3><p class="small mut">모르면 "미확인" 그대로 두세요. 저장 위치: ' + esc(storeWhere()) + '</p>' +
      sel('fw', 'Flex Prime 펌웨어 (Global Settings > Info)', FW) +
      sel('thr', 'THR-II 기종 (05 문서 1.1 식별법)', ['미확인', 'THR10II', 'THR10II Wireless', 'THR30II Wireless']) +
      '<div class="field"><label for="env-thrFw">THR-II 펌웨어 — 확인 방법 미확인: TAP 누른 채 전원 ON 시도 (1세대 THR 방법, H-22). TAP+USER MEMORY 1 = 업데이트 모드, USER MEMORY 1+3+5 = 메모리 초기화, Wireless는 TAP/TUNER 누른 채 전원 OFF = ECO 전환</label><input id="env-thrFw" data-env="thrFw" value="' + esc(e.thrFw || '') + '" placeholder="예: 1.50 (모르면 비움)"></div>' +
      sel('circle', 'Wireless 하부 원형 표식', ['미확인', '있음', '없음', '해당 없음']) +
      sel('conn', '연결 방식 (05 문서)', ['방식 A (PHONES → AUX)', '방식 B', '방식 C (1/4" → INPUT)', '미정']) +
      sel('hp', 'Britz ANC1000XL3 3.5 mm 아날로그 입력 (H-25)', ['미확인', '됨', '안 됨 (마이크 전용)']) + '</div>' +
      '<div class="card"><h3>빠른 설정</h3>' + D.tutorials.quick.map(function (q) {
        return '<details><summary><b>' + esc(q.t) + '</b></summary><ul>' + q.s.map(function (x) { return '<li>' + linkify(x) + '</li>'; }).join('') + '</ul></details>';
      }).join('') + '</div>' +
      '<details class="card"><summary><b>검증 표시 읽는 법</b></summary><dl class="kv"><dt>실기 통과 기록</dt><dd><b>' + c.n + '건</b> (증거 기록 ' + c.ev + '건) — 사용자가 직접 기록한 것만 셈</dd>' +
      '<dt>문서 대조</dt><dd>' + badge('DOCUMENT', 'b-doc') + ' 매뉴얼 원문과 맞춘 것 — 기기에서 해 본 것이 아님</dd>' +
      '<dt>정적 검사</dt><dd>' + badge('STATIC', 'b-doc') + ' validate_rigdesign v' + esc(D.meta.validator) + ' — 소리·CPU·메뉴는 판정 못 함</dd>' +
      '<dt>기기 지원</dt><dd>' + badge('DEVICE SUPPORT UNKNOWN', 'b-unk') + ' 모델 목록은 Prime 기준</dd>' +
      '<dt>실기</dt><dd>' + badge('HARDWARE TEST REQUIRED', 'b-hw') + ' 모든 Rig·메뉴·값</dd></dl></details>' +
      '<p class="small mut">데이터: Rig ' + D.meta.counts.rigs + ', 체크 ' + D.meta.counts.checks + ', 문제 해결 ' + D.meta.counts.troubles + ', 튜토리얼 ' + D.meta.counts.tutorials + ', 모델 ' + D.meta.counts.models + ', 기준 펌웨어 ' + D.meta.fwBase + '</p>';
  };

  // ---------------------------------------------------------- learn
  var CATS = D.tutorials.categories;
  V.learn = function (p) {
    if (p[0] === 'tut') return tutView(p[1]);
    if (p[0] === 'effects') return effectsView(p[1] || '');
    if (p[0] === 'model') return modelView(p[1]);
    if (p[0] === 'compare') return compareView();
    if (p[0] === 'tones') return tonesView();
    if (p[0] === 'tone' && p[1]) return toneView(p[1]);
    var cat = p[0] || 'first';
    var seg = '<div class="seg" role="group" aria-label="분류">' + D.tutorials.order.map(function (c) {
      return '<button type="button" data-go="' + H('learn', c) + '" aria-pressed="' + (c === cat) + '">' + esc(CATS[c]) + '</button>';
    }).join('') + '<button type="button" data-go="#learn--effects" aria-pressed="false">이펙터 사전</button></div>';
    var items = D.tutorials.tutorials.filter(function (t) { return t.cat === cat; }).map(function (t) {
      var r = REC.tut[t.id];
      return '<li><a href="' + H('learn', 'tut', t.id) + '"><span class="grow"><b>' + esc(t.id) + '</b> ' + esc(t.title) + '<br><span class="small mut">' + esc(t.what) + '</span></span>' +
        (r ? badge({ done: '완료', skip: '건너뜀', fail: '실패' }[r.st] || r.st, r.st === 'done' ? 'b-ok' : 'b-warn') : '') + '</a></li>';
    }).join('');
    var extra = cat === 'tone' ? '<li><a href="#learn--tones"><span class="grow"><b>음색 레시피 ' + D.tones.tones.length + '종</b><br><span class="small mut">클린·드라이브·리드/특수 — 체인·시작값·픽업·주의 (13 문서 6장)</span></span>›</a></li>' : '';
    return '<h2>배우기</h2>' + seg + '<p class="small mut">단계는 매뉴얼 원문 기준(' + badge('DOCUMENT', 'b-doc') + ')이며 기기에서 확인한 것이 아닙니다. 실제와 다르면 진단 탭에 기록하세요.</p><ul class="list">' + extra + items + '</ul>';
  };

  // Control map: a small original schematic (screen, encoder, three footswitches, expression pedal and
  // its toe switch), not the maker's artwork, with the controls a step names lit. Holding is drawn as a ring.
  var CTL = [['scr', '화면', /터치|화면|Menu|메뉴|Global Settings|Hardware Assign|Scene Editor|Rig Edit|Settings/],
    ['enc', '인코더', /인코더|Encoder|노브를 돌|다이얼/], ['fs1', 'FS1', /FS1/], ['fs2', 'FS2', /FS2/], ['fs3', 'FS3', /FS3/],
    ['exp', 'EXP', /익스프레션|EXP|Expression|페달을|페달 위치|힐|토 끝/], ['toe', '토 스위치', /토 스위치|Toe Switch|토스위치/]];
  function ctlMap(text) {
    var on = {}, names = [];
    CTL.forEach(function (c) { if (c[2].test(text)) { on[c[0]] = 1; names.push(c[1]); } });
    if (!names.length) return '';
    var hold = /길게|Hold|홀드/.test(text);
    function cl(k) { return 'class="part' + (on[k] ? ' lit' : '') + '"'; }
    function ring(k, x, y) { return hold && on[k] ? '<circle class="ring" cx="' + x + '" cy="' + y + '" r="14"/>' : ''; }
    return '<svg class="ctlmap" viewBox="0 0 240 78" role="img" aria-label="' + esc('조작 위치: ' + names.join(', ') + (hold ? ', 1초 이상 길게' : '')) + '">' +
      '<rect class="body" x="0" y="0" width="240" height="78" rx="10"/>' +
      '<rect ' + cl('scr') + ' x="12" y="9" width="104" height="30" rx="3"/><circle ' + cl('enc') + ' cx="134" cy="24" r="9"/>' +
      [['fs1', 30], ['fs2', 74], ['fs3', 118]].map(function (f) { return ring(f[0], f[1], 58) + '<circle ' + cl(f[0]) + ' cx="' + f[1] + '" cy="58" r="10"/>'; }).join('') +
      '<rect ' + cl('exp') + ' x="160" y="9" width="68" height="60" rx="7"/><rect ' + cl('toe') + ' x="204" y="14" width="18" height="12" rx="3"/>' +
      (hold ? '<text class="on" x="12" y="76">HOLD 1s+</text>' : '') + '</svg>';
  }
  function tutView(id) {
    var t = TUT[id];
    if (!t) return '<p>튜토리얼을 찾지 못했습니다.</p>';
    var r = REC.tut[id] || {};
    var steps = t.steps.map(function (s, i) {
      var k = id + ':' + (i + 1), st = REC.steps[k];
      return '<li style="margin:10px 0"><div><b>' + (i + 1) + '.</b> ' + linkify(s.do) + (s.minFw ? ' ' + fwBadge(s.minFw) : '') + '</div>' + ctlMap(s.do) +
        '<div class="small">성공: ' + linkify(s.ok) + '</div><div class="small mut">안 되면: ' + linkify(s.fail) + '</div>' +
        '<div class="row" role="group" aria-label="단계 ' + (i + 1) + ' 결과">' + ['done', 'skip', 'fail'].map(function (v) {
          return '<button type="button" class="btn sm" data-step="' + k + '" data-v="' + v + '" aria-pressed="' + (st === v) + '">' + { done: '했음', skip: '건너뜀', fail: '실패' }[v] + '</button>';
        }).join('') + '</div></li>';
    }).join('');
    return '<p><a href="' + H('learn', t.cat) + '">‹ ' + esc(CATS[t.cat]) + '</a></p><h2>' + esc(t.id + ' ' + t.title) + '</h2><div class="row">' + fwBadge(t.minFw) + badge(t.verify, 'b-doc') + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</div>' +
      '<div class="card"><dl class="kv"><dt>무엇</dt><dd>' + linkify(t.what) + '</dd><dt>왜</dt><dd>' + linkify(t.why) + '</dd><dt>실제 메뉴</dt><dd>' + linkify(t.menu) + '</dd></dl></div>' +
      '<h3>단계별 조작</h3><ol class="list" style="list-style:none">' + steps + '</ol>' +
      (t.values && t.values.length ? '<h3>값의 의미</h3><div class="card flat"><dl class="kv">' + t.values.map(function (v) { return '<dt>' + esc(v.name) + '</dt><dd>' + linkify(v.meaning) + (v.minFw ? ' ' + fwBadge(v.minFw) : '') + '</dd>'; }).join('') + '</dl></div>' : '') +
      '<h3>예상 결과</h3><p>' + linkify(t.expect) + '</p>' +
      (t.conflicts && t.conflicts.length ? '<h3>다른 기능과 충돌·주의</h3><ul>' + t.conflicts.map(function (c) { return '<li>' + linkify(c) + '</li>'; }).join('') + '</ul>' : '') +
      '<h3>출처·검증</h3><p class="small">' + esc(t.sources.join(' · ')) + '<br>실기 항목: ' + (t.hw.length ? t.hw.map(function (h) { return linkify(h); }).join(', ') : '—') + '</p>' +
      '<div class="card"><h3>이 튜토리얼 결과</h3><div class="row">' + ['done', 'skip', 'fail'].map(function (v) {
        return '<button type="button" class="btn" data-tut="' + id + '" data-v="' + v + '" aria-pressed="' + (r.st === v) + '">' + { done: '완료', skip: '건너뜀', fail: '실패' }[v] + '</button>';
      }).join('') + '</div><div class="field"><label for="tutnote">메모 (화면이 달랐던 점 등)</label><textarea id="tutnote" data-tutnote="' + id + '">' + esc(r.note || '') + '</textarea></div></div>';
  }

  // ------------------------------------------------------- tones
  function tonesView() {
    var T = D.tones;
    return '<p><a href="#learn--tone">‹ 음색 설계</a></p><h2>음색 레시피 ' + T.tones.length + '종</h2><p class="small mut">모든 값은 시작값 [실험값], 블록 이름은 공식 목록과 대조됨 — 소리는 ' + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</p>' +
      Object.keys(T.groups).map(function (g) {
        return '<h3 style="margin-top:12px">' + esc(T.groups[g]) + '</h3><ul class="list">' + T.tones.filter(function (t) { return t.group === g; }).map(function (t) {
          return '<li><a href="' + H('learn', 'tone', t.id) + '"><span class="grow"><b>' + esc(t.id + ' ' + t.name) + '</b><br><span class="small mut">' + esc(t.purpose) + ' · ' + esc(t.amp[0]) + '</span></span>' + badge('DSP ' + t.dsp) + '</a></li>';
        }).join('') + '</ul>';
      }).join('') + '<details class="card"><summary><b>모든 레시피 공통</b></summary><dl class="kv">' + [['input', 'Input'], ['gate', 'Gate'], ['output', 'Output·음량'], ['room', 'THR 보정'], ['thr', 'THR AUX'], ['realAmp', '일반 앰프'], ['verify', '검증'], ['scenes', 'Scene']].map(function (k) { return '<dt>' + k[1] + '</dt><dd>' + linkify(T.common[k[0]]) + '</dd>'; }).join('') + '</dl></details>';
  }
  function toneView(id) {
    var t = D.tones.tones.filter(function (x) { return x.id === id; })[0];
    if (!t) return '<p>레시피를 찾지 못했습니다.</p>';
    function blk(n, set) { var m = MODEL[n] || D.models.filter(function (x) { return x.n.toLowerCase() === n.toLowerCase(); })[0]; return '<li><a href="' + (m ? H('learn', 'model', m.k) : '#learn--effects') + '"><span class="grow"><b>' + esc(n) + '</b>' + (m && m.i ? ' <span class="small mut">(' + esc(m.i) + ')</span>' : '') + '<br><span class="small">' + esc(set) + '</span></span>›</a></li>'; }
    return '<p><a href="#learn--tones">‹ 레시피 목록</a></p><h2>' + esc(t.id + ' ' + t.name) + '</h2><div class="row">' + badge('시작값 [실험값]', 'b-warn') + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</div>' +
      '<div class="card"><dl class="kv"><dt>목적</dt><dd>' + esc(t.purpose) + '</dd><dt>픽업</dt><dd>' + esc(t.pickup) + '</dd><dt>기타 노브</dt><dd>' + esc(t.guitar) + '</dd><dt>튜닝</dt><dd>' + esc(t.tuning) + (t.virtual ? '<br>가상: ' + esc(t.virtual) : '') + '</dd>' +
      '<dt>익스프레션</dt><dd>' + linkify(t.exp) + '</dd><dt>스테레오</dt><dd>' + esc(t.stereo) + '</dd><dt>DSP 예상</dt><dd>' + esc(t.dsp) + ' [추론]</dd><dt>주의</dt><dd>' + linkify(t.note) + '</dd></dl></div>' +
      '<h3>신호 체인 (입력 → 출력)</h3><ul class="list">' + t.pre.map(function (x) { return blk(x[0], x[1]); }).join('') + blk(t.amp[0], 'Amp · ' + t.amp[1]) + blk(t.cab[0], 'Cab · Mic ' + t.cab[1] + ' · ' + t.cab[2]) + t.post.map(function (x) { return blk(x[0], x[1]); }).join('') + '</ul>' +
      '<p class="small mut">공통 항목(Input·Output·THR 보정·검증)은 레시피 목록 아래 "모든 레시피 공통" 참조</p>';
  }

  // ------------------------------------------------------- effects
  var MCATS = [['all', '전체'], ['amp', '앰프'], ['cab', '캐비닛'], ['mic', '마이크'], ['ir', 'IR'], ['fx', '이펙트']];
  function mcat(m) {
    if (/AMP MODELS/.test(m.s)) return 'amp';
    if (/CAB MICS/.test(m.s)) return 'mic';
    if (/CAB/.test(m.s)) return 'cab';
    if (/IMPULSE/.test(m.s)) return 'ir';
    return 'fx';
  }
  var cmpSel = [];
  function effectsView(cat) {
    cat = MCATS.some(function (c) { return c[0] === cat; }) ? cat : 'all';
    var ql = (UI.mq || '').toLowerCase();
    var list = D.models.filter(function (m) {
      if (cat !== 'all' && mcat(m) !== cat) return false;
      if (!ql) return true;
      return (m.n + ' ' + m.i + ' ' + m.s).toLowerCase().indexOf(ql) >= 0;
    });
    return '<p><a href="#learn">‹ 배우기</a></p><h2>이펙터 사전</h2>' +
      '<p class="small mut">이름·Inspired by = HeadRush Prime 공식 목록. Flex Prime 지원은 모델별 ' + badge('미확인', 'b-unk') + ' · 파라미터 의미는 일반 원리 [추론]</p>' +
      '<div class="seg">' + MCATS.map(function (c) { return '<button type="button" data-go="' + H('learn', 'effects', c[0]) + '" aria-pressed="' + (c[0] === cat) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<input type="search" id="mq" aria-label="모델 검색" placeholder="모델명·원본 장비 (예: Klon, 4x12, fuzz)" value="' + esc(UI.mq || '') + '" data-cat="' + esc(cat) + '">' +
      (cmpSel.length ? '<p class="row"><span class="small">비교: ' + cmpSel.map(esc).join(' / ') + '</span><a class="btn sm" href="#learn--compare">비교 보기</a><button type="button" class="btn sm" data-cmpclear="1">비우기</button></p>' : '') +
      '<p class="small mut">' + list.length + '개</p><ul class="list">' + list.slice(0, 200).map(function (m) {
        return '<li><a href="' + H('learn', 'model', m.k) + '"><span class="grow"><b>' + esc(m.n) + '</b>' + (m.fw ? ' ' + badge('fw ' + m.fw) : '') + (m.vocal ? ' ' + badge('보컬 — Flex 없음', 'b-hw') : '') +
          '<br><span class="small mut">' + esc(m.i || '—') + ' · ' + esc(m.s) + '</span></span>' + (m.u.length ? badge(m.u.length + ' Rig', 'b-ok') : '') + '</a></li>';
      }).join('') + '</ul>' + (list.length > 200 ? '<p class="small mut">200개까지 표시 — 검색어를 좁히세요.</p>' : '');
  }
  function glossFor(key) {
    var G = D.glossary;
    if (!key) return null;
    if (G[key]) return G[key];
    var pat = key.replace(/\d+$/, '#');
    if (G[pat]) return G[pat];
    if (/2$/.test(key) && G[key.slice(0, -1)]) return G[key.slice(0, -1)];
    return null;
  }
  function modelView(key) {
    var m = MODELK[key];
    if (!m) return '<p>모델을 찾지 못했습니다.</p>';
    var sl = D.screenLabels[m.n] || {};
    var rows = m.p.map(function (p) {
      var g = glossFor(p[0]) || {};
      var rng = p[4] && p[4].length ? p[4].slice(0, 8).join(' · ') + (p[4].length > 8 ? ' …(' + p[4].length + ')' : '') : (p[2] !== null && p[2] !== undefined ? Math.min(p[2], p[3]) + ' ~ ' + Math.max(p[2], p[3]) : (p[1] === 'boolean' ? 'On/Off' : '—'));
      return '<tr><td><b>' + esc(p[0]) + '</b>' + (sl[p[0]] ? '<br><span class="small">화면: ' + esc(sl[p[0]]) + '</span>' : '') + '</td><td>' + esc(rng) + '<br><span class="small mut">' + esc(g.unit || '단위 미확인') + '</span></td><td>' + esc(g.meaning || '—') + (g.response ? '<br><span class="small mut">' + esc(g.response) + '</span>' : '') + '</td></tr>';
    }).join('');
    var inCmp = cmpSel.indexOf(m.n) >= 0;
    return '<p><a href="' + H('learn', 'effects', mcat(m)) + '">‹ 이펙터 사전</a></p><h2>' + esc(m.n) + '</h2>' +
      '<div class="card"><dl class="kv"><dt>Inspired by</dt><dd>' + esc(m.i || '—') + '</dd><dt>분류</dt><dd>' + esc(m.s) + ' (' + esc(m.c) + ')</dd>' +
      '<dt>Prime 목록</dt><dd>있음 ' + badge('공식 S07', 'b-doc') + '</dd><dt>Flex Prime 지원</dt><dd>' + (m.vocal ? '없음 (FAQ: 보컬 FX 없음)' : badge('미확인', 'b-unk') + ' 기기 목록에서 확인') + '</dd>' +
      (m.fw ? '<dt>추가 펌웨어</dt><dd>' + esc(m.fw) + ' ' + fwBadge(m.fw) + (m.fwSrc ? ' <span class="small mut">[공식 ' + esc(m.fwSrc) + ']</span>' : '') + '</dd>' : '') +
      '<dt>쓰는 Rig</dt><dd>' + (m.u.length ? m.u.map(function (r) { return '<a href="' + H('rig', r) + '">' + esc(r) + '</a>'; }).join(', ') : '—') + '</dd>' +
      (m.note ? '<dt>메모</dt><dd>' + linkify(m.note) + ' [추론]</dd>' : '') + '</dl>' +
      '<button type="button" class="btn sm" data-cmp="' + esc(m.n) + '">' + (inCmp ? '비교에서 빼기' : '비교에 추가 (2개까지)') + '</button></div>' +
      (rows ? '<h3>파라미터 (커뮤니티 카탈로그 — 내부 키)</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>키</th><th>범위·단위</th><th>의미·음향 반응 [추론]</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut">파라미터 카탈로그 없음 — 기기 화면에서 확인</p>');
  }
  function compareView() {
    if (cmpSel.length < 2) return '<p><a href="#learn--effects">‹ 이펙터 사전</a></p><p>모델 두 개를 비교에 추가하세요.</p>';
    var a = MODEL[cmpSel[0]], b = MODEL[cmpSel[1]];
    var keys = [];
    [a, b].forEach(function (m) { m.p.forEach(function (p) { if (keys.indexOf(p[0]) < 0) keys.push(p[0]); }); });
    function has(m, k) { var p = m.p.filter(function (x) { return x[0] === k; })[0]; return p ? (p[4] && p[4].length ? '옵션 ' + p[4].length : (p[2] !== null && p[2] !== undefined ? Math.min(p[2], p[3]) + '~' + Math.max(p[2], p[3]) : p[1])) : '—'; }
    return '<p><a href="#learn--effects">‹ 이펙터 사전</a></p><h2>모델 비교</h2><p class="small mut">공식 이름·원본 장비와 카탈로그 파라미터 비교 — 소리 비교가 아님</p><div class="tblwrap"><table class="tbl"><thead><tr><th></th><th>' + esc(a.n) + '</th><th>' + esc(b.n) + '</th></tr></thead><tbody>' +
      '<tr><td>원본</td><td>' + esc(a.i) + '</td><td>' + esc(b.i) + '</td></tr><tr><td>분류</td><td>' + esc(a.s) + '</td><td>' + esc(b.s) + '</td></tr>' +
      '<tr><td>쓰는 Rig</td><td>' + esc(a.u.join(', ') || '—') + '</td><td>' + esc(b.u.join(', ') || '—') + '</td></tr>' +
      keys.map(function (k) { var ha = has(a, k), hb = has(b, k); return '<tr' + (ha !== hb ? ' class="diffon"' : '') + '><td>' + esc(k) + '</td><td>' + esc(ha) + '</td><td>' + esc(hb) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  // ------------------------------------------------------------ rig
  var RIGTABS = [['scene', 'Scene'], ['blocks', '블록'], ['diff', 'Scene 비교'], ['train', '연습'], ['pedal', '페달'], ['level', '음량'], ['cue', '구간·딜레이'], ['check', '검사']];
  var UI = { scene: {}, bank: {}, diffA: {}, diffB: {}, mq: '', q: '', tq: '', docAnchor: '', exp: 'json' };
  V.rig = function (p) {
    if (!p[0]) {
      function card(r) {
        var s = r.validation.summary || {};
        return '<li><a href="' + H('rig', r.id) + '"><span class="grow"><span class="rn">' + esc(r.title) + '</span><span class="who">' + esc(r.artist) + '</span><span class="who">' + esc(r.id) + ', ' + esc(r.role) + ', ' + esc(r.tempoText) + '</span></span>' +
          badge(s.verdict === 'STATIC PASS' ? 'PASS' : (s.verdict === 'FAIL' ? 'FAIL' : 'WARN'), s.verdict === 'STATIC PASS' ? 'b-ok' : 'b-warn', s.verdict) + '</a></li>';
      }
      return '<h2>Rig</h2><p class="small mut">모든 Rig ' + badge('HARDWARE TEST REQUIRED', 'b-hw') + ' — 값은 시작값 [실험값]</p><h3>곡별 Rig</h3><ul class="setlist">' +
        D.rigs.filter(function (r) { return r.kind === 'song'; }).map(card).join('') + '</ul><h3 style="margin-top:18px">범용 Rig</h3><ul class="setlist">' +
        D.rigs.filter(function (r) { return r.kind !== 'song'; }).map(card).join('') + '</ul>';
    }
    var r = RIG[p[0]];
    if (!r) return '<p>Rig를 찾지 못했습니다.</p>';
    if (REC.ui.rig !== r.id) { REC.ui.rig = r.id; saveRec(); }
    var tab = p[1] || 'scene';
    var s = r.validation.summary || {};
    var head = '<p><a href="#rig">‹ Rig 목록</a></p><h2>' + esc(r.title) + ' <span class="mut small">' + esc(r.artist) + '</span></h2>' +
      '<div class="rigact"><a class="btn pri" href="' + H('play', r.id) + '">' + ICON.play + '연주 시작</a><a class="btn" href="' + H('send', r.id) + '">' + ICON.send + '기기로 보내기</a></div>' +
      '<div class="row" style="margin:6px 0">' + badge(s.verdict || '—', s.verdict === 'STATIC PASS' ? 'b-ok' : 'b-warn') + badge('DEVICE SUPPORT UNKNOWN', 'b-unk') + badge('HARDWARE TEST REQUIRED', 'b-hw') + (r.minFw ? fwBadge(r.minFw) : '') + '</div>' +
      '<details><summary class="small">Rig 정보: ' + esc(r.tempoText) + ', ' + esc((r.footswitch || {}).function || '') + ', 저장 Scene ' + esc(r.savedScene) + '</summary><dl class="kv small"><dt>Rig 파일</dt><dd>' + esc(r.file) + ' (v' + esc(r.rigVersion) + ')</dd><dt>템포</dt><dd>' + esc(r.tempoText) + ' · Rig Tempo ' + esc((r.tempo || {}).mode) + ((r.tempo || {}).bpm ? ' ' + r.tempo.bpm + ' BPM' : '') + '</dd>' +
      '<dt>튜닝</dt><dd>' + esc(r.tuning) + '</dd><dt>스위치</dt><dd>' + esc((r.footswitch || {}).function || '—') + ((r.footswitch || {}).fs2Hold ? ' · FS2 길게 ' + esc(r.footswitch.fs2Hold) : '') + ((r.footswitch || {}).fs3Hold ? ' · FS3 길게 ' + esc(r.footswitch.fs3Hold) : '') + '</dd>' +
      '<dt>저장 상태</dt><dd>' + esc(r.savedScene) + ' (R5)</dd>' +
      '<dt>최소 펌웨어</dt><dd>' + (r.minFw ? esc(r.minFw) + ' 이상 — 릴리스 노트 기준, 기기 확인 아님<ul class="small">' + r.fwWhy.map(function (w) { return '<li>' + esc(w.replace(/^firmware [\d.]+ or later: /, '')) + '</li>'; }).join('') + '</ul>' : '—') + '</dd>' +
      (r.variant ? '<dt>변형</dt><dd>' + esc(r.variant.of) + ' 기반 — ' + esc(r.variant.note || '') + '</dd>' : '') +
      '<dt>문서</dt><dd>' + r.docs.map(function (d) { return '<a ' + docHref(d.file) + '>' + esc(d.file) + ' ' + esc(d.section) + '</a>'; }).join(', ') + '</dd></dl></details>' +
      '<div class="seg" role="group" aria-label="Rig 화면">' + RIGTABS.map(function (t) { return '<button type="button" data-go="' + H('rig', r.id, t[0]) + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var body = { scene: rigScene, blocks: rigBlocks, diff: rigDiff, train: rigTrain, pedal: rigPedal, level: rigLevel, cue: rigCue, check: rigCheck }[tab] || rigScene;
    return head + body(r);
  };

  function sceneByName(r, n) { return r.scenes.filter(function (s) { return s.name === n; })[0]; }
  function curScene(r) { return sceneByName(r, UI.scene[r.id]) || sceneByName(r, r.savedScene) || r.scenes[0]; }
  function stateOf(b, sc) {
    if (b.control === 'auto-engage') return { cls: 'auto', label: 'AUTO', tip: 'Scene에서는 Off (R6), Off Pos에서 Off Delay 뒤 바이패스 [공식 4.6.3] — 페달을 움직이면 켜짐은 [추론]' };
    var st = sc ? sc.states[String(b.slot)] : null;
    if (st === 'O') return { cls: 'on', label: 'ON' };
    if (st === 'X') return { cls: 'off', label: 'OFF' };
    if (st === '-') return { cls: 'keep', label: '유지', tip: 'No Change — 이전 상태에 따라 다름 (수동 블록)' };
    return { cls: 'keep', label: 'UNKNOWN', tip: 'Scene 값 없음' };
  }
  function sideOf(b, sc) { return b.doubling ? ((sc && sc.doubling) || 'A') : 'A'; }
  function resolve(b, side) {
    var v = b.sides[side] || b.sides.A;
    var name = b.block, sub = [];
    if (v.model !== undefined) name = v.model ? b.block + ': ' + v.model : b.block + ' ' + side + ': 모델 미설정';
    if (v.cab !== undefined) name = v.cab ? b.block + ': ' + v.cab : b.block + ' ' + side + ': 캐비닛 미설정';
    if (v.mic !== undefined) sub.push(v.mic ? 'Mic ' + v.mic : 'Mic ' + side + ' 미설정');
    if (b.doubling) sub.unshift('Doubling ' + side);
    if (b.preset) sub.push('프리셋 ' + b.preset);
    return { name: name, sub: sub.join(', '), view: v };
  }
  function tile(r, b, sc) {
    var st = stateOf(b, sc), side = sideOf(b, sc), rs = resolve(b, side);
    return '<button type="button" class="tile ' + st.cls + '" data-block="' + b.slot + '" data-side="' + side + '" aria-label="' + esc('슬롯 ' + b.slot + ' ' + rs.name + ' ' + st.label) + '">' +
      '<span class="led" aria-hidden="true"></span><div class="st"><span class="sl">' + b.slot + '</span>' + esc(st.label) + '</div><div class="nm">' + esc(rs.name) + '</div><div class="sub">' + esc(rs.sub || b.role) + '</div></button>';
  }
  function rigScene(r) {
    var sc = curScene(r);
    var bank = UI.bank[r.id] || sc.bank || 'A';
    var banks = ['A', 'B'].filter(function (k) { return r.scenes.some(function (s) { return s.bank === k; }); });
    var btns = [1, 2, 3].map(function (pos) {
      var s = r.scenes.filter(function (x) { return x.bank === bank && x.pos === pos; })[0];
      if (!s) return '<button type="button" disabled><span class="tape">빈 칸</span><span class="cap" aria-hidden="true"></span><span class="fsl">FS' + pos + '</span></button>';
      return '<button type="button" data-scene="' + esc(s.name) + '" aria-pressed="' + (s.name === sc.name) + '" aria-label="' + esc('FS' + pos + ' ' + s.name) + '"><span class="tape">' + esc(s.name) + '</span><span class="cap" aria-hidden="true"></span><span class="fsl">FS' + pos + '</span></button>';
    }).join('');
    var tiles = r.blocks.map(function (b) { return tile(r, b, sc); }).join('');
    var on = r.blocks.filter(function (b) { return stateOf(b, sc).cls === 'on'; }).length;
    return '<div class="banner"><b>Scene 목표 상태 미리보기</b> — 이 Scene이 켜진 뒤 블록이 있어야 할 상태입니다. 기기 동작 재현이 아니며, 수동 블록(유지)은 이전 상태에 따라 다르고, 켜진 Scene을 다시 누를 때의 동작은 ' + badge('UNKNOWN', 'b-unk') + '(H-06)입니다.</div>' +
      '<div class="dev"><div class="row"><span class="mut small">Bank</span>' + banks.map(function (k) { return '<button type="button" class="btn sm" data-bank="' + k + '" aria-pressed="' + (k === bank) + '">' + k + '</button>'; }).join('') +
      '<span class="mut small">Bank 전환: ' + esc(r.footswitch && r.footswitch.function === 'On Press' ? 'On Press — Hold 불가, Bank B는 MIDI로만 (15 문서)' : 'FS2 길게 (On Release)') + '</span></div>' +
      '<div class="scn" style="margin-top:12px">' + btns + '</div>' +
      '<dl class="boardstat"><div><dt>켜진 블록</dt><dd>' + on + '</dd></div>' + (sc.doubling ? '<div><dt>Doubling</dt><dd>' + esc(sc.doubling) + '</dd></div>' : '') +
      '<div><dt>목표 음량' + (r.levelRef ? ' (' + esc(r.levelRef) + ' 대비)' : '') + '</dt><dd>' + sdb(sc.target) + '</dd></div></dl>' +
      '<div class="flow" aria-hidden="true"></div><div class="small mut">입력에서 출력까지 슬롯 순서, 목표 음량은 설계 목표값</div>' +
      '<div class="chain">' + tiles + '</div></div>' +
      '<p class="small mut">블록을 누르면 A/B 값과 파라미터 의미가 열립니다. 선은 개념도이며 실제 오디오 신호 측정이 아닙니다.</p>';
  }
  function paramTable(v, b) {
    if (!v) return '<p class="mut">B 쪽 없음</p>';
    var unset = (v.unset || []).length ? '<p class="small" style="color:var(--amber)">' + esc(v.side) + ' 미설정: ' + esc(v.unset.join(', ')) + ' — 이 설계에 값이 없음. 기기에서 B를 고를 때 어떤 값으로 시작하는지(모델 기본값인지 A 값 복사인지)는 매뉴얼에 없음 [추론 불가, 화면에서 확인 H-07]</p>' : '';
    var head = '';
    if (v.model !== undefined) head += '<dt>Model ' + v.side + '</dt><dd>' + esc(v.model || '미설정') + (v.modelInsp ? ' <span class="small mut">(' + esc(v.modelInsp) + ')</span>' : '') + '</dd>';
    if (v.cab !== undefined) head += '<dt>Cab ' + v.side + '</dt><dd>' + esc(v.cab || '미설정') + (v.cabInsp ? ' <span class="small mut">(' + esc(v.cabInsp) + ')</span>' : '') + '</dd>';
    if (v.mic !== undefined) head += '<dt>Mic ' + v.side + '</dt><dd>' + esc(v.mic || '미설정') + '</dd>';
    var rows = v.params.map(function (p) {
      var g = glossFor(p.g) || {};
      var val = p.kind === 'default' ? '기본값 유지' : fv(p.value) + (p.unit && p.value !== null && p.value !== undefined && p.kind !== 'unknown' ? ' ' + p.unit : '');
      var kind = { normalized: '0~100 눈금', physical: '물리 단위', default: '기본값', unknown: '단위 미확인' }[p.kind] || p.kind;
      return '<tr><td><b>' + esc(p.label || p.key || '—') + '</b><br><span class="small mut">키 ' + esc(p.key || '미확인') + '</span></td><td>' + esc(val) +
        '<br><span class="small mut">' + esc(kind) + (p.range ? ' · 범위 ' + p.range[0] + '~' + p.range[1] : '') + (p.nopt ? ' · 옵션 ' + p.nopt + '개' : '') + '</span></td>' +
        '<td>' + esc(g.meaning || '—') + (g.response ? '<br><span class="small mut">' + esc(g.response) + '</span>' : '') + (p.note ? '<br><span class="small">메모: ' + linkify(p.note) + '</span>' : '') +
        '<br>' + verBadge(p) + '</td></tr>';
    }).join('');
    return (head ? '<dl class="kv">' + head + '</dl>' : '') + unset +
      (rows ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>화면 라벨 / 키</th><th>값</th><th>의미·검증</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small">입력할 파라미터 없음 — 기기 기본값</p>');
  }
  // Green only with evidence: a HARDWARE VERIFIED claim without a record stays unverified (validator E-EVIDENCE).
  function verBadge(p) {
    if (p.ver === 'HARDWARE VERIFIED' && p.ev) return badge('HARDWARE VERIFIED', 'b-ok', (p.src || '') + ' / 증거: ' + p.ev);
    if (p.ver === 'HARDWARE VERIFIED') return badge('증거 없음 — 미검증 취급', 'b-warn', p.src || '');
    return badge(p.ver || 'UNVERIFIED', 'b-unk', p.src || '');
  }
  function blockSheet(r, slot, side) {
    var b = r.blocks.filter(function (x) { return x.slot === slot; })[0];
    if (!b) return;
    var items = r.validation.items.filter(function (i) { return i.msg.indexOf('slot ' + slot + ' ') >= 0 || i.msg.indexOf('-> slot ' + slot + ' ') >= 0; });
    var sides = b.doubling ? ['A', 'B'] : ['A'];
    var html = '<dl class="kv"><dt>역할</dt><dd>' + linkify(b.role || '—') + '</dd><dt>제어</dt><dd>' + esc(b.ctlLabel) + '</dd>' +
      (b.note ? '<dt>메모</dt><dd>' + linkify(b.note) + '</dd>' : '') +
      (b.insp ? '<dt>원본 장비</dt><dd>' + esc(b.insp) + '</dd>' : '') +
      (b.preset ? '<dt>블록 프리셋</dt><dd>' + esc(b.preset) + (b.overrides.length ? ' (변경: ' + esc(b.overrides.join(', ')) + ')' : '') + '</dd>' : '') +
      (b.dep ? '<dt>외부 파일</dt><dd>' + esc(b.dep) + '</dd>' : '') + '<dt>시작값</dt><dd class="small">' + esc(b.start) + '</dd></dl>' +
      (b.doubling ? '<div class="seg">' + sides.map(function (s) { return '<button type="button" data-sheetside="' + s + '" aria-pressed="' + (s === side) + '">' + s + (s === side ? ' (이 Scene)' : '') + '</button>'; }).join('') + '</div>' : '') +
      sides.map(function (s) { return '<div data-sidepane="' + s + '"' + (s !== side ? ' hidden' : '') + '>' + paramTable(b.sides[s], b) + '</div>'; }).join('') +
      (b.advanced.length ? '<p class="small">Advanced Block Edit: ' + b.advanced.map(function (a) { return esc(a.key === 'OutputGain_dB' ? 'Output Gain ' + sdb(a.value) : a.key + ' ' + fv(a.value)); }).join(', ') + '</p>' : '') +
      (items.length ? '<h4>검사 결과</h4><ul class="small">' + items.map(function (i) { return '<li>' + esc(i.level + ' ' + i.code + ': ' + i.msg) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="small mut">키 = 커뮤니티 카탈로그 내부 이름 (화면 라벨과 다를 수 있음). 의미·반응은 일반 원리 [추론].</p>';
    openSheet('슬롯 ' + slot + ' — ' + b.block, html);
  }
  function rigBlocks(r) {
    return '<p class="small mut">모든 값 시작값 [실험값] · ' + badge('UNVERIFIED', 'b-unk') + ' = 기기에서 확인 전</p>' + r.blocks.map(function (b) {
      return '<div class="card"><h3>' + b.slot + '. ' + esc(b.title) + '</h3><p class="small"><b>' + esc(b.ctlLabel) + '</b><br>' + linkify(b.role || '') + '</p>' + (b.note ? '<p class="small">메모: ' + linkify(b.note) + '</p>' : '') +
        (b.doubling ? '<h4>A</h4>' + paramTable(b.sides.A, b) + '<h4>B</h4>' + paramTable(b.sides.B, b) : paramTable(b.sides.A, b)) + '</div>';
    }).join('') + (r.io ? '<div class="card"><h3>입력·출력</h3>' + ['input', 'output'].map(function (k) {
      return (r.io[k] || []).map(function (s) { return '<div class="small"><b>' + esc(s.label) + '</b> ' + esc(fv(s.value) + ' ' + (s.unit || '')) + ' — ' + esc(s.note || '') + '</div>'; }).join('');
    }).join('') + '</div>' : '');
  }
  function rigDiff(r) {
    var a = sceneByName(r, UI.diffA[r.id]) || r.scenes[0], b = sceneByName(r, UI.diffB[r.id]) || r.scenes[1] || r.scenes[0];
    function sel(id, cur) { return '<select id="' + id + '" data-diff="' + id + '" aria-label="' + (id === 'dA' ? '이전 Scene' : '새 Scene') + '">' + r.scenes.map(function (s) { return '<option' + (s.name === cur.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>'; }
    var rows = r.blocks.map(function (bl) {
      var x = stateOf(bl, a), y = stateOf(bl, b);
      var sx = sideOf(bl, a), sy = sideOf(bl, b);
      var rx = resolve(bl, sx), ry = resolve(bl, sy);
      var ch = x.label !== y.label || (bl.doubling && sx !== sy);
      var what = x.label + ' → ' + y.label;
      if (bl.doubling && sx !== sy) what += ' · ' + rx.name + ' → ' + ry.name + (rx.view.mic !== undefined ? ' (Mic ' + (rx.view.mic || '미설정') + ' → ' + (ry.view.mic || '미설정') + ')' : '');
      if (x.cls === 'keep' || y.cls === 'keep') what += ' — 수동 블록은 Scene이 바꾸지 않음';
      return '<tr class="' + (ch ? 'diffon' : 'dim') + '"><td>' + bl.slot + ' ' + esc(bl.block) + '</td><td>' + esc(what) + '</td></tr>';
    }).join('');
    var same = a.name === b.name;
    return '<p class="small mut">이전 Scene에서 새 Scene으로 바뀌는 블록을 강조합니다 (도착 Scene만으로 결정되는 설계 — R2). 시간·끊김은 표시하지 않음.</p><div class="row">' + sel('dA', a) + '<span>→</span>' + sel('dB', b) + '</div>' +
      (same ? '<div class="banner">같은 Scene 재입력: 매뉴얼은 "누를 때마다 Scene On/Off"라고만 기재 → 결과 ' + badge('UNKNOWN', 'b-unk') + ' (R7, H-06). 공연에서 연속 입력 금지.</div>' : '') +
      '<p>목표 음량: ' + sdb(a.target) + ' → ' + sdb(b.target) + ' (목표값)</p><div class="tblwrap"><table class="tbl"><tbody>' + rows + '</tbody></table></div>';
  }

  // ---------------------------------------------- footswitch trainer
  var SIM = {};
  function simInit(r) {
    var sc = sceneByName(r, r.savedScene) || r.scenes[0];
    var blocks = {};
    r.blocks.forEach(function (b) {
      var st = sc.states[String(b.slot)];
      blocks[b.slot] = b.control === 'manual' ? 'saved' : (st === 'O' ? 'O' : 'X');
    });
    if (SIM[r.id] && SIM[r.id].timer) clearTimeout(SIM[r.id].timer);
    SIM[r.id] = { bank: sc.bank, scene: sc.name, blocks: blocks, doubling: sc.doubling || 'A', pedal: (r.expression && r.expression.savedPedal) || 'A', pos: 0, auto: {}, log: [], down: {}, timer: null };
    simLog(r, 'Rig 로드: 저장 상태 = ' + sc.name + ' (R5 설계) [가정: 저장 상태 그대로 불러옴]');
  }
  function simLog(r, msg) { var s = SIM[r.id]; s.log.unshift(now().slice(11) + ' ' + msg); s.log = s.log.slice(0, 40); }
  function simPress(r, fs) {
    var s = SIM[r.id];
    var sc = r.scenes.filter(function (x) { return x.bank === s.bank && x.pos === fs; })[0];
    if (!sc) { simLog(r, 'FS' + fs + ': 이 Bank에 할당 없음'); return; }
    if (sc.name === s.scene) { simLog(r, 'FS' + fs + ' 재입력 (' + sc.name + '): 매뉴얼 미기재 → UNKNOWN, 연습 모드는 상태를 바꾸지 않음 [가정]'); return; }
    var autoOn = Object.keys(s.auto).filter(function (k) { return s.auto[k]; });
    r.blocks.forEach(function (b) {
      var st = sc.states[String(b.slot)];
      if (b.control === 'manual') return;
      if (b.control === 'auto-engage') { s.blocks[b.slot] = 'X'; return; }
      s.blocks[b.slot] = st === 'O' ? 'O' : 'X';
    });
    if (autoOn.length) { simLog(r, 'Auto-Engage 중 Scene 전환: 우선순위 매뉴얼 미기재 → UNKNOWN (H-09), 연습 모드는 Scene 값(X)으로 표시 [가정]'); s.auto = {}; }
    if (sc.doubling) s.doubling = sc.doubling;
    s.scene = sc.name;
    simLog(r, 'FS' + fs + ' → ' + sc.name + (sc.doubling ? ' (Doubling ' + sc.doubling + ')' : '') + ' [공식: Scene On]');
  }
  function simHold(r, fs) {
    var s = SIM[r.id], f = r.footswitch || {};
    if (f.function === 'On Press') { simLog(r, 'FS' + fs + ' 길게: On Press에서는 Hold 기능 없음 [공식 4.6.1]'); return false; }
    var what = fs === 1 ? '모드 선택 화면' : (fs === 2 ? f.fs2Hold || 'Looper' : f.fs3Hold || 'Tuner');
    if (what === 'Bank A/B') {
      var hasB = r.scenes.some(function (x) { return x.bank === 'B'; });
      s.bank = s.bank === 'A' ? 'B' : 'A';
      simLog(r, 'FS' + fs + ' 길게 → Bank ' + s.bank + (hasB ? '' : ' (이 Rig는 Bank B Scene 없음)') + ' [공식: Bank A/B 전환]');
    } else {
      simLog(r, 'FS' + fs + ' 길게 → ' + what + ' 열림 (연습 모드는 표시만) [공식]');
    }
    return true;
  }
  function autoCfg(r) { var e = r.expression; return e && e.mode === 'Auto-Engage' ? e.pedals[SIM[r.id].pedal] : null; }
  // Off Pos: Toe Up = 0 % (heel down) and Toe Down = 100 % [manual 4.6.3/4.13, 5.1.0 notes "0% (heel down/toe up)"].
  // The manual documents only the bypass; switching on when the pedal moves is modelled as [추론].
  function simPedal(r, pos) {
    var s = SIM[r.id]; s.pos = pos;
    var cfg = autoCfg(r);
    if (!cfg) return;
    var off = cfg.offPos === 'Toe Down' ? 100 : 0;
    var atOff = cfg.offPos === 'Stop' ? false : pos === off;
    var slots = cfg.targets.map(function (t) { return t.slot; });
    if (s.timer) { clearTimeout(s.timer); s.timer = null; }
    function later(msg) {
      s.timer = setTimeout(function () { s.timer = null; slots.forEach(function (k) { s.auto[k] = false; }); simLog(r, msg); refreshTrain(r); }, cfg.offDelay || 0);
    }
    if (!atOff) {
      if (!slots.every(function (k) { return s.auto[k]; })) simLog(r, '페달 ' + s.pedal + ' 움직임 → ' + slots.join(', ') + '번 블록 켜짐 (Auto-Engage) [추론: 매뉴얼은 바이패스 조건만 기재, H-09]');
      slots.forEach(function (k) { s.auto[k] = true; });
      if (cfg.offPos === 'Stop') later('페달 멈춤 ' + cfg.offDelay + ' ms → 바이패스 [공식 4.6.3: Off Pos Stop]');
    } else if (slots.some(function (k) { return s.auto[k]; })) {
      later('Off Pos ' + cfg.offPos + '(' + off + ' %) 도달 ' + cfg.offDelay + ' ms 후 바이패스 [공식 4.6.3]');
    }
  }
  function simToe(r) {
    var s = SIM[r.id], e = r.expression;
    if (!e) { simLog(r, '토 스위치: 이 Rig는 페달 할당 없음'); return; }
    var prev = s.pedal;
    s.pedal = prev === 'A' ? 'B' : 'A';
    if (e.mode === 'Advanced') simLog(r, '토 스위치 → 페달 ' + s.pedal + ', 페달 ' + prev + ' 파라미터는 최대값으로 남음 [공식 4.6.3]');
    else { s.auto = {}; if (s.timer) { clearTimeout(s.timer); s.timer = null; } simLog(r, '토 스위치 → 페달 ' + s.pedal + ', 페달 ' + prev + ' 파라미터 바이패스 [공식 4.6.3]'); }
  }
  function rigTrain(r) {
    if (!SIM[r.id]) simInit(r);
    return '<div class="banner"><b>연습 모드 (시뮬레이션)</b> — 매뉴얼에 적힌 동작만 단순화한 모형입니다. 실제 반응 시간·끊김·소리를 재현하지 않으며, 문서에 없는 동작은 UNKNOWN 또는 [추론]으로 기록됩니다. 길게 누르기 기준 1초 [공식: "over one second"]. 스위치 방식은 Global Settings 값이라 모든 Rig에 같이 적용됩니다 — 아래 표시는 이 Rig 설계가 가정한 값입니다.</div><div id="trainbox">' + trainBox(r) + '</div>';
  }
  function trainHead(r) {
    var s = SIM[r.id], f = r.footswitch || {}, exp = r.expression;
    return '<span>스위치 방식 <b>' + esc(f.function || '—') + '</b> (Global Settings — 모든 Rig 공통)</span><span>Bank <b>' + s.bank + '</b></span><span>Scene <b>' + esc(s.scene) + '</b></span>' + (exp ? '<span>페달 <b>' + s.pedal + '</b> (' + esc(exp.mode) + ') ' + s.pos + ' %</span>' : '');
  }
  function trainLog(r) { return SIM[r.id].log.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join(''); }
  function trainChain(r) {
    var s = SIM[r.id];
    return r.blocks.map(function (b) {
      var st = s.blocks[b.slot];
      var on = b.control === 'auto-engage' ? !!s.auto[b.slot] : st === 'O';
      var keep = st === 'saved';
      var side = b.doubling ? s.doubling : 'A', rs = resolve(b, side);
      return '<div class="tile ' + (keep ? 'keep' : (b.control === 'auto-engage' ? (on ? 'on' : 'auto') : (on ? 'on' : 'off'))) + '" data-tslot="' + b.slot + '"><span class="led" aria-hidden="true"></span><div class="st"><span class="sl">' + b.slot + '</span>' + (keep ? '저장값' : (on ? 'ON' : 'OFF')) + '</div><div class="nm">' + esc(rs.name) + '</div><div class="sub">' + esc(rs.sub) + '</div></div>';
    }).join('');
  }
  function trainBox(r) {
    var s = SIM[r.id], exp = r.expression;
    var lit = [1, 2, 3].map(function (pos) { var sc = r.scenes.filter(function (x) { return x.bank === s.bank && x.pos === pos; })[0]; return sc && sc.name === s.scene; });
    return '<div class="dev"><div class="row small" id="trainhead">' + trainHead(r) + '</div>' +
      '<div class="fs">' + [1, 2, 3].map(function (n) { return '<button type="button" data-fs="' + n + '" class="' + (lit[n - 1] ? 'lit' : '') + '" aria-label="풋스위치 ' + n + '">FS' + n + '</button>'; }).join('') + '</div>' +
      (exp ? '<div class="row"><label class="small" for="simpos">페달 위치 (힐 0 ↔ 토 100)</label><input id="simpos" type="range" min="0" max="100" value="' + s.pos + '" data-simpos="1" style="flex:1"><button type="button" class="btn sm" data-toe="1">토 스위치</button></div>' : '') +
      '<div class="chain" id="trainchain">' + trainChain(r) + '</div><div class="row" style="margin-top:8px"><button type="button" class="btn sm" data-simreset="1">처음 상태로</button></div>' +
      '<div class="log" id="trainlog" aria-live="polite">' + trainLog(r) + '</div></div>';
  }
  // Redraw only while this rig's trainer is on screen (a pending Off Delay timer may fire after leaving).
  function onTrainer(r) { var c = curRig(); return c && c.id === r.id && $('#trainbox'); }
  function redrawTrain(r) { if (onTrainer(r)) $('#trainbox').innerHTML = trainBox(r); }
  function refreshTrain(r) {
    if (!onTrainer(r)) return;
    $('#trainhead').innerHTML = trainHead(r); $('#trainchain').innerHTML = trainChain(r); $('#trainlog').innerHTML = trainLog(r);
  }

  // ------------------------------------------------- pedal / level / cue
  function rigPedal(r) {
    var e = r.expression;
    if (!e) return '<p>이 Rig는 익스프레션 할당이 없습니다.</p>';
    var pos = UI.pedalPos || 50;
    var mode = { Classic: '페달당 1개, 토 스위치로 다른 페달을 고르면 현재 파라미터 블록이 바이패스, 할당 파라미터는 다른 화면에서 잠김', Advanced: '페달당 최대 4개 동시, 토 스위치 전환 시 이전 페달 파라미터는 최대값으로 남음', 'Auto-Engage': '페달당 최대 2개, Off Pos에서 Off Delay 뒤 바이패스' }[e.mode] || '';
    var html = '<div class="card"><h3>' + esc(e.mode) + '</h3><p class="small">' + esc(mode) + ' [공식 4.6.3] · 저장 시 선택 페달 ' + esc(e.savedPedal) + ' 저장</p>' + (e.note ? '<p class="small">' + linkify(e.note) + '</p>' : '') +
      '<div class="row"><label for="pedpos" class="small">페달 위치</label><input id="pedpos" type="range" min="0" max="100" value="' + pos + '" data-pedpos="1" style="flex:1"><b id="pedval">' + pos + '%</b></div>' +
      '<p class="small mut">Heel·Toe = 파라미터 전체 범위 대비 % [공식]. 중간 값은 <b>선형으로 가정</b>해 계산 — 실제 페달 곡선 미확인 (X-01, H-10).</p></div>';
    Object.keys(e.pedals).forEach(function (p) {
      var cfg = e.pedals[p];
      html += '<div class="card"><h3>페달 ' + p + (cfg.offPos ? ' · Off Pos ' + esc(cfg.offPos) + ' · Off Delay ' + cfg.offDelay + ' ms' : '') + '</h3>' + cfg.targets.map(function (t) {
        var pct = t.heel + (t.toe - t.heel) * pos / 100;
        var phys = t.range ? t.range[0] + (t.range[1] - t.range[0]) * pct / 100 : null;
        return '<div style="margin:8px 0"><div><b>' + t.slot + ' ' + esc(t.block) + '</b> › ' + esc(t.param || '파라미터 미확인') + '</div>' +
          '<div class="meter" aria-hidden="true"><i data-pct="' + p + t.slot + '" style="width:' + pct.toFixed(1) + '%"></i></div>' +
          '<div class="small" data-pctxt="' + p + t.slot + '" data-heel="' + t.heel + '" data-toe="' + t.toe + '" data-r0="' + (t.range ? t.range[0] : '') + '" data-r1="' + (t.range ? t.range[1] : '') + '" data-unit="' + esc(t.unit || '') + '">' +
          '힐 ' + t.heel + '% → 토 ' + t.toe + '% · 지금 ' + pct.toFixed(1) + '%' + (phys !== null ? ' ≈ ' + phys.toFixed(2) + ' (' + esc(t.unit || '단위 미확인') + ')' : '') + '</div>' + (t.note ? '<div class="small mut">' + esc(t.note) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    });
    return html;
  }
  function rigLevel(r) {
    if (!r.scenes.some(function (s) { return s.target !== null && s.target !== undefined; })) return '<p>음량 목표가 없습니다.</p>';
    return '<p class="small">목표값은 ' + esc(r.levelRef) + ' 대비 목표입니다 — 측정값이 아닙니다. Graphic EQ +3 dB 같은 설정도 최종 체감 +3 dB를 보장하지 않으므로 실측을 적고 차이를 보세요 (허용 ±1 dB, 측정 방법: Out 화면 출력 미터 최대값, ' + linkify('10 문서') + ').</p>' +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>Scene</th><th>목표</th><th>실측 (dB, 기준 대비)</th><th>차이</th></tr></thead><tbody>' + r.scenes.map(function (s) {
        var k = r.id + '|' + s.name, m = REC.lvl[k];
        var d = m && m.m !== '' && m.m !== null && m.m !== undefined && s.target !== null && s.target !== undefined ? (Number(m.m) - s.target) : null;
        return '<tr><td>' + esc(s.name) + '</td><td>' + sdb(s.target) + '</td><td><input type="number" step="0.5" inputmode="decimal" aria-label="' + esc(s.name + ' 실측') + '" data-lvl="' + esc(k) + '" value="' + (m ? esc(m.m) : '') + '" style="width:90px;min-height:44px"></td><td>' +
          (d === null ? '—' : '<span style="color:' + (Math.abs(d) <= 1 ? 'var(--ok)' : 'var(--red)') + '">' + (d > 0 ? '+' : (d < 0 ? MINUS : '')) + Math.abs(d).toFixed(1) + ' dB</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function rigCue(r) {
    var bpm = REC.bpm[r.id] || (r.tempo && r.tempo.bpm) || 120;
    var rows = [['1/2 (2분음표)', 2], ['1/4 (4분음표)', 1], ['3/16 (점8분음표)', 0.75], ['1/8 (8분음표)', 0.5], ['1/8T (8분 셋잇단)', 1 / 3], ['1/16 (16분음표)', 0.25]];
    return secCard(r) + '<div class="card"><h3>큐</h3><ul>' + r.cues.map(function (c) { return '<li>' + linkify(c) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h3>딜레이 계산</h3><div class="row"><label for="bpm">BPM (이 Rig만)</label><input id="bpm" type="number" min="20" max="300" inputmode="numeric" value="' + bpm + '" data-bpm="' + esc(r.id) + '" style="width:110px;min-height:44px"></div>' +
      '<div class="tblwrap"><table class="tbl" id="bpmtbl"><tbody>' + rows.map(function (x) { return '<tr><td>' + x[0] + '</td><td data-beat="' + x[1] + '">' + (60000 / bpm * x[1]).toFixed(0) + ' ms</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="small mut">60000 ÷ BPM × 박자. Tape Echo Delay 범위 20~2400 (커뮤니티 카탈로그, ms로 추정). 계산값은 목표이며 원곡 채보가 아님.</p></div>';
  }
  function rigCheck(r) {
    var s = r.validation.summary || {};
    return '<div class="card"><h3>정적 검사 ' + badge(s.verdict || '—', s.verdict === 'STATIC PASS' ? 'b-ok' : 'b-warn') + '</h3><dl class="kv"><dt>SCHEMA</dt><dd>' + esc(s.SCHEMA) + '</dd><dt>CATALOG</dt><dd>' + esc(s.CATALOG) + '</dd><dt>RULES</dt><dd>' + esc(s.RULES) + '</dd><dt>DEVICE SUPPORT</dt><dd>UNKNOWN</dd><dt>HARDWARE</dt><dd>TEST REQUIRED</dd></dl>' +
      '<ul class="small">' + r.validation.items.map(function (i) { return '<li><b>' + esc(i.level + ' ' + i.code) + '</b> ' + esc(i.msg) + '</li>'; }).join('') + r.validation.info.map(function (i) { return '<li class="mut">' + esc('INFO ' + i.code + ' ' + i.msg) + '</li>'; }).join('') + '</ul>' +
      '<p class="small mut">정적 검사는 이름·자료형·범위·Scene 규칙만 봅니다. 소리·CPU·메뉴 동작은 판정하지 못합니다.</p></div>' +
      '<div class="card"><h3>이 Rig의 실기 항목</h3><ul class="list">' + D.checks.reduce(function (a, g) { return a.concat(g.items.filter(function (it) { return it.perRig === 'all' || (Array.isArray(it.perRig) && it.perRig.indexOf(r.id) >= 0); })); }, []).map(function (it) {
        var rec = REC.chk[it.id + '@' + r.id];
        return '<li><a href="' + H('diag', 'item', it.id, r.id) + '"><span class="grow"><b>' + esc(it.id) + '</b> ' + esc(it.cells[0].slice(0, 70)) + '</span>' + badge(rec ? ST[rec.st] : '미실시', rec && rec.st === 'pass' ? 'b-ok' : '') + '</a></li>';
      }).join('') + '</ul></div>';
  }

  // ------------------------------------------------------------ diag
  V.diag = function (p) {
    if (p[0] === 'item') return itemView(p[1] || '', p[2] || null);
    if (p[0] === 'trouble') return troubleView(p[1] || '');
    var sub = p[0] || 'string6';
    var seg = '<div class="seg" role="group" aria-label="진단 화면">' + [['string6', '6번 현'], ['checks', '실기 체크'], ['troubles', '문제 해결'], ['records', '기록']].map(function (x) {
      return '<button type="button" data-go="' + H('diag', x[0]) + '" aria-pressed="' + (x[0] === sub) + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    return '<h2>진단</h2>' + seg + ({ string6: diagString6, checks: diagChecks, troubles: diagTroubles, records: diagRecords }[sub] || diagString6)(p);
  };
  var TREE = [
    { q: '① 앰프 없이 기타 생음에서도 6번 현만 튀거나 울렁이나요?', yes: ['기타 자체 가능성 → E01·E14·E15', ['E01', 'E14', 'E15']], no: 2 },
    { q: '② 기타 → THR INPUT 직결(AMP = FLAT 또는 CLEAN, EQ 12시)에서도 과다한가요?', yes: 3, no: ['Flex 쪽 설정 가능성 → E06·E09·E10', ['E06', 'E09', 'E10']] },
    { q: '③ Flex AUX로 평소 듣는 음악을 틀어도 저역이 붕붕거리나요?', yes: ['THR 위치·방 가능성 → E12·E13 (헤드폰 E11은 확인 후)', ['E12', 'E13', 'E11']], no: ['기타·픽업 가능성 → E02·E04·E05·E03', ['E02', 'E04', 'E05', 'E03']] }
  ];
  function diagString6() {
    var path = UI.tree || [];
    var html = '<div class="banner">결정 트리는 <b>검사 순서 안내</b>이며 원인 확률이 아닙니다 (실측 0건, 04 문서 0장). 답이 애매하면 측정 카드에 기록하고 다음으로 넘어가세요.</div><div class="card">';
    var node = 1, i = 0, result = null;
    while (node && typeof node === 'number' && i < 5) {
      var t = TREE[node - 1], ans = path[i];
      html += '<div class="tree"><p>' + esc(t.q) + '</p><div class="row"><button type="button" class="btn sm" data-tree="' + i + '" data-v="yes" aria-pressed="' + (ans === 'yes') + '">예</button><button type="button" class="btn sm" data-tree="' + i + '" data-v="no" aria-pressed="' + (ans === 'no') + '">아니오</button></div></div>';
      if (!ans) { node = null; break; }
      var nx = t[ans];
      if (typeof nx === 'number') node = nx; else { result = nx; node = null; }
      i++;
    }
    if (result) html += '<p><b>' + esc(result[0]) + '</b></p><div class="row">' + result[1].map(function (id) { return '<a class="btn sm" href="' + H('diag', 'item', id) + '">' + id + '</a>'; }).join('') + '</div><p class="small mut">E04(현별 출력)·E16(피킹)은 어느 경우든 기록해 두면 비교에 쓸 수 있습니다.</p>';
    html += '<button type="button" class="btn sm" data-treereset="1">처음부터</button></div><h3>E01~E16 진단 카드</h3><ul class="list">';
    var E = D.checks.filter(function (g) { return g.id === 'E'; })[0];
    html += E.items.map(function (it) {
      var rec = REC.chk[it.id], n = (REC.diag[it.id] || []).length;
      return '<li><a href="' + H('diag', 'item', it.id) + '"><span class="grow"><b>' + it.id + '</b> ' + esc(it.cells[0]) + '<br><span class="small mut">' + esc(it.cells[1]) + '</span></span>' +
        (it.status === 'BLOCKED' ? badge('보류', 'b-warn') : '') + (n ? badge('기록 ' + n, 'b-doc') : '') + (rec ? badge(ST[rec.st], rec.st === 'pass' ? 'b-ok' : 'b-warn') : '') + '</a></li>';
    }).join('') + '</ul>';
    return html;
  }
  function recFields(key, isE) {
    var r = REC.chk[key] || {};
    var envSel = isE ? '' : '';
    return '<div class="card"><h3>결과 기록</h3><div class="field"><label for="st-' + esc(key) + '">상태</label><select id="st-' + esc(key) + '" data-rec="' + esc(key) + '" data-f="st">' +
      Object.keys(ST).filter(function (k) { return k !== 'done1' || r.st === 'done1'; }).map(function (k) { return '<option value="' + k + '"' + ((r.st || 'todo') === k ? ' selected' : '') + '>' + ST[k] + '</option>'; }).join('') + '</select></div>' +
      [['meas', '측정값·관찰'], ['env', '실기 환경 (펌웨어·연결·위치)'], ['ev', '증거 (사진·영상 파일명, 메모)'], ['note', '메모']].map(function (f) {
        return '<div class="field"><label for="' + f[0] + '-' + esc(key) + '">' + f[1] + '</label><textarea id="' + f[0] + '-' + esc(key) + '" data-rec="' + esc(key) + '" data-f="' + f[0] + '">' + esc(r[f[0]] || '') + '</textarea></div>';
      }).join('') + envSel + '<p class="small mut">' + (r.t ? '마지막 저장 ' + esc(r.t) : '아직 기록 없음') + ' · "통과"는 기기에서 직접 확인했을 때만 고르세요.</p></div>';
  }
  function itemView(id, rigId) {
    var c = CHECK[id];
    if (!c) return '<p>항목을 찾지 못했습니다.</p>';
    var g = c.g, it = c.it;
    var key = rigId ? id + '@' + rigId : id;
    var cols = '<dl class="kv">' + g.columns.map(function (col, i) { return '<dt>' + esc(col) + '</dt><dd>' + linkify(it.cells[i]) + '</dd>'; }).join('') + '</dl>';
    var per = '';
    if (it.perRig) {
      var rigs = it.perRig === 'all' ? D.rigs.map(function (r) { return r.id; }) : it.perRig;
      per = '<div class="card flat"><b>Rig마다 따로 기록</b> — 체크 1개로 전 Rig 완료가 아닙니다.<div class="seg" style="margin-top:6px">' + rigs.map(function (rid) {
        var rr = REC.chk[id + '@' + rid];
        return '<button type="button" data-go="' + H('diag', 'item', id, rid) + '" aria-pressed="' + (rid === rigId) + '">' + esc(rid) + (rr ? ' · ' + ST[rr.st] : '') + '</button>';
      }).join('') + '</div></div>';
    }
    var html = '<p><a href="' + H('diag', g.id === 'E' ? 'string6' : 'checks') + '">‹ ' + esc(g.title) + '</a></p><h2>' + esc(id) + (rigId ? ' · ' + esc(rigId) : '') + '</h2>' +
      '<p class="small mut">' + esc(g.title) + ' · 원문 <a ' + docHref(g.doc) + '>' + esc(g.doc) + ' ' + esc(g.section) + '</a></p>' + (it.status === 'BLOCKED' ? '<div class="banner">이 실험은 보류 상태입니다 — 사유는 아래 조작 칸.</div>' : '') +
      '<div class="card">' + cols + '</div>' + per + ((it.perRig && !rigId) ? '' : recFields(key, g.id === 'E'));
    if (g.id === 'E') html += diagMeasure(id);
    return html;
  }
  function diagMeasure(id) {
    var list = REC.diag[id] || [];
    var strings = id === 'E04' || id === 'E03';
    var form = '<div class="card"><h3>측정 기록 추가 (전후 비교용)</h3>' +
      (strings ? '<div class="row">' + [6, 5, 4, 3, 2, 1].map(function (n) { return '<div class="field" style="width:30%"><label for="m-s' + n + '">' + n + '현 피크 (Gate Thrsh 눈금, dB)</label><input id="m-s' + n + '" type="number" step="0.5" inputmode="decimal" data-m="s' + n + '"></div>'; }).join('') + '</div>' : '<div class="field"><label for="m-val">측정값·관찰</label><input id="m-val" data-m="val"></div>') +
      '<div class="field"><label for="m-pick">픽업 위치</label><select id="m-pick" data-m="pick"><option>미기록</option><option>넥</option><option>중간</option><option>브릿지</option></select></div>' +
      '<div class="field"><label for="m-path">연결 경로</label><select id="m-path" data-m="path"><option>미기록</option><option>방식 A (Flex PHONES → THR AUX)</option><option>방식 C (Flex 1/4" → THR INPUT)</option><option>기타 → THR 직결</option><option>헤드폰</option></select></div>' +
      '<div class="field"><label for="m-thr">THR 위치·Extended Stereo</label><input id="m-thr" data-m="thr" placeholder="예: 책상 위, 벽에서 30 cm, ES On"></div>' +
      '<div class="field"><label for="m-stage">전/후</label><select id="m-stage" data-m="stage"><option>조정 전</option><option>조정 후</option><option>반복 측정</option></select></div>' +
      '<div class="field"><label for="m-note">메모 (3회 평균, 현 상태 등)</label><input id="m-note" data-m="note"></div>' +
      '<button type="button" class="btn pri" data-maddr="' + id + '">기록 추가</button></div>';
    var hist = list.length ? '<div class="card"><h3>기록 ' + list.length + '건</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>시각</th><th>값</th><th>조건</th><th></th></tr></thead><tbody>' + list.map(function (m, i) {
      var v = strings ? [6, 5, 4, 3, 2, 1].map(function (n) { return n + '현 ' + (m['s' + n] === '' || m['s' + n] === undefined ? '—' : m['s' + n]); }).join(' · ') : (m.val || '—');
      return '<tr><td>' + esc(m.t) + '<br>' + esc(m.stage || '') + '</td><td>' + esc(v) + '</td><td class="small">' + esc([m.pick, m.path, m.thr, m.note].filter(function (x) { return x && x !== '미기록'; }).join(' · ')) + '</td><td><button type="button" class="btn sm warn" data-mdel="' + id + '" data-i="' + i + '" aria-label="기록 삭제">삭제</button></td></tr>';
    }).join('') + '</tbody></table></div>' + (strings && list.length >= 2 ? diffStrings(list) : '') + '</div>' : '';
    return form + hist;
  }
  function diffStrings(list) {
    var a = list[list.length - 1], b = list[0];
    return '<p class="small">처음 기록 대비 마지막 기록: ' + [6, 5, 4, 3, 2, 1].map(function (n) {
      var x = parseFloat(a['s' + n]), y = parseFloat(b['s' + n]);
      return n + '현 ' + (isNaN(x) || isNaN(y) ? '—' : ((y - x) > 0 ? '+' : (y - x < 0 ? MINUS : '')) + Math.abs(y - x).toFixed(1));
    }).join(' · ') + ' (상대 피크 비교 — 측정기 dB 아님)</p>';
  }
  function diagChecks() {
    return D.checks.filter(function (g) { return g.id !== 'E'; }).map(function (g) {
      return '<div class="card"><h3>' + esc(g.id + ' — ' + g.title) + '</h3><p class="small mut"><a ' + docHref(g.doc) + '>' + esc(g.doc) + '</a></p><ul class="list">' + g.items.map(function (it) {
        var rec = REC.chk[it.id];
        var perN = it.perRig ? Object.keys(REC.chk).filter(function (k) { return k.indexOf(it.id + '@') === 0; }).length : 0;
        return '<li><a href="' + H('diag', 'item', it.id) + '"><span class="grow"><b>' + esc(it.id) + '</b> ' + esc(it.cells[0]) + (it.cells[1] ? '<br><span class="small mut">' + g.columns.slice(1).map(function (c, i) { return esc(c + ': ' + it.cells[i + 1]); }).join(' · ') + '</span>' : '') + '</span>' +
          (it.perRig ? badge('Rig별 ' + perN, 'b-doc') : (rec ? badge(ST[rec.st], rec.st === 'pass' ? 'b-ok' : 'b-warn') : badge('미실시'))) + '</a></li>';
      }).join('') + '</ul></div>';
    }).join('');
  }
  function diagTroubles() {
    var q = (UI.tq || '').toLowerCase();
    return '<input type="search" id="tq" aria-label="증상 검색" placeholder="증상 검색 (예: 끊김, 무음, CPU)" value="' + esc(UI.tq || '') + '">' + D.troubles.map(function (g) {
      var items = g.items.filter(function (it) { return !q || it.cells.join(' ').toLowerCase().indexOf(q) >= 0; });
      if (!items.length) return '';
      return '<div class="card"><h3>' + esc(g.title) + '</h3>' + items.map(function (it) {
        return '<details' + (q ? ' open' : '') + ' id="tr-' + it.id + '"><summary><b>' + esc(it.id) + '</b>&nbsp;' + esc(it.cells[0]) + '</summary><dl class="kv">' + g.columns.slice(1).map(function (c, i) { return '<dt>' + esc(c) + '</dt><dd>' + linkify(it.cells[i + 1]) + '</dd>'; }).join('') + '</dl></details>';
      }).join('') + '</div>';
    }).join('');
  }
  function troubleView(id) {
    var t = TROUBLE[id];
    if (!t) return '<p>항목을 찾지 못했습니다.</p>';
    return '<p><a href="#diag--troubles">‹ 문제 해결</a></p><h2>' + esc(id) + ' ' + esc(t.it.cells[0]) + '</h2><div class="card"><dl class="kv">' + t.g.columns.slice(1).map(function (c, i) { return '<dt>' + esc(c) + '</dt><dd>' + linkify(t.it.cells[i + 1]) + '</dd>'; }).join('') + '</dl></div>';
  }
  function diagRecords() {
    var c = hwCount();
    var nchk = Object.keys(REC.chk).length, nd = Object.keys(REC.diag).reduce(function (a, k) { return a + (REC.diag[k] || []).length; }, 0);
    var kinds = [['json', 'JSON (복원용)'], ['csv', 'CSV (표)'], ['md', 'Markdown (보고서)']];
    return '<div class="card"><h3>기록 요약</h3><dl class="kv"><dt>저장 위치</dt><dd>' + (STORE.state === 'memory' ? '<b style="color:var(--red)">' + esc(storeWhere()) + '</b>' : esc(storeWhere())) + '</dd><dt>체크 기록</dt><dd>' + nchk + '건 (실기 통과 ' + c.n + ', 증거 ' + c.ev + ')</dd><dt>측정 기록</dt><dd>' + nd + '건</dd>' +
      '<dt>튜토리얼</dt><dd>' + Object.keys(REC.tut).length + '건</dd><dt>음량 실측</dt><dd>' + Object.keys(REC.lvl).length + '건</dd></dl>' +
      '<p class="small mut">Claude 앱에서 열면 계정 저장소에 저장되어 다른 기기에서도 이어집니다. 파일·브라우저로 열면 그 브라우저에만 남으므로 실기 결과는 복사해 Claude 대화에 붙여 넣거나 파일로 보관하세요 (21 문서).</p></div>' +
      '<div class="card"><h3>내보내기</h3><div class="seg" role="group" aria-label="형식">' + kinds.map(function (k) { return '<button type="button" data-export="' + k[0] + '" aria-pressed="' + (UI.exp === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<textarea id="exportbox" aria-label="내보내기 내용" style="width:100%;min-height:140px" readonly>' + esc(exportData(UI.exp)) + '</textarea>' +
      '<div class="row"><button type="button" class="btn pri" data-copy="1">복사</button><button type="button" class="btn" id="savefile" data-savefile="1"' + (canSaveFile() ? '' : ' hidden') + '>파일로 저장</button><span id="copymsg" class="small" role="status"></span></div>' +
      '<p class="small mut">복사가 막히면 칸을 길게 눌러 전체 선택 → 복사. "파일로 저장"은 Claude 앱이 허용할 때만 보입니다.</p></div>' +
      '<div class="card"><h3>가져오기</h3><input type="file" id="importfile" accept="application/json,.json" aria-label="JSON 기록 파일 선택">' +
      '<div class="field"><label for="importbox">또는 JSON 붙여넣기</label><textarea id="importbox" placeholder="{&quot;app&quot;:&quot;flexrig&quot;, ...}"></textarea></div><button type="button" class="btn" data-importtxt="1">붙여넣은 기록 가져오기</button>' +
      '<p class="small mut">같은 항목은 더 최근 기록으로 합칩니다. 형식이 틀린 항목은 건너뛰고 개수를 알려 줍니다.</p><p id="importmsg" class="small" role="status"></p></div>' +
      '<div class="card"><h3>초기화</h3><button type="button" class="btn warn" data-reset="1">' + (UI.resetArm ? '한 번 더 누르면 모두 삭제' : '모든 기록 지우기') + '</button></div>';
  }
  function exportData(kind) {
    var stamp = now();
    if (kind === 'json') return JSON.stringify({ app: 'flexrig', schema: 'flexrig-records/3', manual: D.meta.version, exported: stamp, data: REC }, null, 1);
    var rows = [['id', 'group', 'rig', 'status', 'measured', 'env', 'evidence', 'note', 'time', 'item']];
    Object.keys(REC.chk).sort().forEach(function (k) {
      var parts = k.split('@'), c = CHECK[parts[0]], r = REC.chk[k];
      rows.push([parts[0], c ? c.g.id : '', parts[1] || '', ST[r.st] || r.st, r.meas || '', r.env || '', r.ev || '', r.note || '', r.t || '', c ? c.it.cells[0] : '']);
    });
    if (kind === 'csv') return rows.map(function (r) { return r.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var md = ['# Flex Rig 기록 보고서', '', '- 내보낸 시각: ' + stamp + ' · 매뉴얼 v' + D.meta.version, '- 장비: ' + Object.keys(REC.env).map(function (k) { return k + '=' + REC.env[k]; }).join(', '), '', '| ID | Rig | 상태 | 측정값 | 환경 | 증거 | 메모 | 시각 |', '|---|---|---|---|---|---|---|---|'];
    rows.slice(1).forEach(function (r) { md.push('| ' + [r[0], r[2], r[3], r[4], r[5], r[6], r[7], r[8]].map(function (x) { return String(x).replace(/\|/g, '/').replace(/\n/g, ' '); }).join(' | ') + ' |'); });
    md.push('', '## 측정 기록');
    Object.keys(REC.diag).forEach(function (k) { (REC.diag[k] || []).forEach(function (m) { md.push('- ' + k + ' ' + m.t + ' ' + (m.stage || '') + ': ' + JSON.stringify(m)); }); });
    md.push('', '## 음량 실측');
    Object.keys(REC.lvl).forEach(function (k) { md.push('- ' + k + ': ' + REC.lvl[k].m + ' dB (' + REC.lvl[k].t + ')'); });
    return md.join('\n');
  }
  // Save a file: the Claude app's "downloads" capability when granted, a plain download link when the
  // page is opened as a file (no Claude frame). Inside the artifact frame <a download> is refused.
  function saveFile(name, text, type, done) {
    if (DL) {
      Promise.resolve(DL.save({ filename: name, data: text })).then(function () { done('저장했습니다: ' + name); }, function (e) {
        var c = e && e.code;
        if (c === 'declined') { done('저장을 취소했습니다'); return; }
        if (c === 'rate_limited') { done('저장 창이 이미 열려 있거나 요청이 많습니다 — 잠시 뒤 다시 누르세요'); return; }
        if (['unavailable', 'host_unavailable', 'not_granted', 'capability_disabled', 'capability_removed'].indexOf(c) >= 0 || !c) { DL = null; var b = $('#savefile'); if (b) b.hidden = true; }
        done('파일로 저장할 수 없습니다' + (c ? ' (' + c + ')' : '') + ' — 복사를 쓰세요');
      });
      return;
    }
    if (window.claude) { done('이 화면에서는 파일 저장을 쓸 수 없습니다 — 복사를 쓰세요'); return; }
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      done('파일 저장: ' + name);
    } catch (e) { done('파일 저장 실패 — 복사를 쓰세요'); }
  }
  function copyText(box, done) {
    var txt = box.value;
    function fallback() {
      try { box.removeAttribute('readonly'); box.focus(); box.select(); box.setSelectionRange(0, txt.length); var ok = document.execCommand('copy'); box.setAttribute('readonly', ''); done(ok ? '복사했습니다 (' + txt.length + '자)' : '자동 복사 실패 — 칸을 길게 눌러 복사하세요'); }
      catch (e) { done('자동 복사 실패 — 칸을 길게 눌러 복사하세요'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done('복사했습니다 (' + txt.length + '자)'); }, fallback);
    else fallback();
  }
  function importJSON(text) {
    var o = JSON.parse(text);
    if (!isObj(o) || o.app !== 'flexrig' || !isObj(o.data)) throw new Error('flexrig 기록 파일(schema flexrig-records/3)이 아닙니다');
    var c = cleanRec(o.data);
    var n = mergeRec(c.rec);
    saveRec();
    return { n: n, bad: c.bad };
  }

  // ------------------------------------------------------------ find / docs
  var SIDX = null;
  function buildIndex() {
    var idx = [];
    var tmp = document.createElement('div');
    D.docs.forEach(function (d) {
      if (!d.html) { idx.push({ t: 'doc', title: d.title, text: d.title, go: H('doc', d.k) }); return; }
      tmp.innerHTML = d.html;
      var cur = { id: '', title: d.title, text: '' };
      var push = function () { if (cur.text || cur.id) idx.push({ t: 'doc', title: d.file.replace(/\.md$/, '') + ' › ' + cur.title, text: cur.text, go: H('doc', d.k), a: cur.id }); };
      Array.prototype.forEach.call(tmp.children, function (el) {
        if (/^H[1-4]$/.test(el.tagName)) { push(); cur = { id: el.id, title: el.textContent, text: '' }; }
        else cur.text += ' ' + el.textContent;
      });
      push();
    });
    D.models.forEach(function (m) { idx.push({ t: 'model', title: m.n, text: m.i + ' ' + m.s + ' ' + (m.fw ? 'fw ' + m.fw + ' ' : '') + m.p.map(function (p) { return p[0]; }).join(' '), go: H('learn', 'model', m.k) }); });
    D.checks.forEach(function (g) { g.items.forEach(function (it) { idx.push({ t: 'check', title: it.id + ' ' + it.cells[0], text: it.cells.join(' '), go: H('diag', 'item', it.id) }); }); });
    D.troubles.forEach(function (g) { g.items.forEach(function (it) { idx.push({ t: 'trouble', title: it.id + ' ' + it.cells[0], text: it.cells.join(' '), go: H('diag', 'trouble', it.id) }); }); });
    D.tutorials.tutorials.forEach(function (t) { idx.push({ t: 'tut', title: t.id + ' ' + t.title, text: [t.what, t.why, t.menu].concat(t.steps.map(function (s) { return s.do + ' ' + s.ok + ' ' + s.fail; })).join(' '), go: H('learn', 'tut', t.id) }); });
    D.tones.tones.forEach(function (t) { idx.push({ t: 'tone', title: t.id + ' ' + t.name, text: [t.purpose, t.pickup, t.amp[0], t.cab[0], t.note].concat(t.pre.map(function (x) { return x[0]; }), t.post.map(function (x) { return x[0]; })).join(' '), go: H('learn', 'tone', t.id) }); });
    D.rigs.forEach(function (r) { idx.push({ t: 'rig', title: r.id + ' — ' + r.title, text: [r.artist, r.role, r.tuning, r.minFw ? 'fw ' + r.minFw : ''].concat(r.blocks.map(function (b) { return b.title + ' ' + b.role; }), r.scenes.map(function (s) { return s.name; })).join(' '), go: H('rig', r.id) }); });
    Object.keys(D.glossary).forEach(function (k) { var g = D.glossary[k]; idx.push({ t: 'param', title: k, text: g.meaning + ' ' + g.response + ' ' + g.unit, go: H('learn', 'effects', 'all'), q: k.replace('#', '') }); });
    (D.midi.controlChanges || []).forEach(function (c) { idx.push({ t: 'midi', title: 'CC#' + c.cc + ' ' + c.action, text: 'midi cc ' + c.cc + ' ' + c.action, go: DOCK['17'] ? H('doc', '17') : '#find' }); });
    idx.forEach(function (x) { x.lt = x.title.toLowerCase(); x.lx = (x.title + ' ' + x.text).toLowerCase(); });
    return idx;
  }
  var TLABEL = { tone: '레시피', doc: '문서', model: '모델', check: '체크', trouble: '문제', tut: '튜토리얼', rig: 'Rig', param: '파라미터', midi: 'MIDI' };
  function search(q) {
    if (!SIDX) SIDX = buildIndex();
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var res = [];
    SIDX.forEach(function (x) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) { if (x.lx.indexOf(terms[i]) < 0) return; score += x.lt.indexOf(terms[i]) >= 0 ? 5 : 1; }
      res.push([score, x]);
    });
    res.sort(function (a, b) { return b[0] - a[0]; });
    return res.slice(0, 60).map(function (r) { return r[1]; });
  }
  function snippet(x, q) {
    var t = q.toLowerCase().split(/\s+/)[0], s = x.text, i = s.toLowerCase().indexOf(t);
    if (i < 0) return esc(s.slice(0, 90));
    var a = Math.max(0, i - 40);
    return (a ? '…' : '') + esc(s.slice(a, i)) + '<mark class="hl">' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length, i + 80)) + '…';
  }
  V.find = function (p, query) {
    var q = UI.q || '';
    var res = q ? search(q) : [];
    var docs = D.docs.map(function (d) { return '<li><a href="' + H('doc', d.k) + '"><span class="grow">' + esc(d.title) + '<br><span class="small mut">' + esc(d.file) + '</span></span>›</a></li>'; }).join('');
    return '<h2>찾기</h2><input type="search" id="q" aria-label="통합 검색" placeholder="모델·원본 장비·증상·메뉴·곡·펌웨어 (예: Klon, 끊김, Bank, 5.1.0)" value="' + esc(q) + '" autocomplete="off">' +
      '<div id="results">' + resultsHtml(res, q) + '</div><h3 style="margin-top:16px">문서</h3><ul class="list">' + docs + '</ul>';
  };
  function resultsHtml(res, q) {
    if (!q) return '<p class="small mut">문서 본문·모델 380개·체크·문제 해결·튜토리얼·Rig·파라미터·MIDI를 한 번에 찾습니다.</p>';
    if (!res.length) return '<p>결과 없음</p>';
    return '<p class="small mut">' + res.length + '건' + (res.length === 60 ? ' 이상' : '') + '</p><ul class="list">' + res.map(function (x) {
      return '<li><a href="' + x.go + '"' + (x.a ? ' data-a="' + esc(x.a) + '"' : '') + (x.q ? ' data-q="' + esc(x.q) + '"' : '') + '><span class="grow">' + badge(TLABEL[x.t]) + ' <b>' + esc(x.title) + '</b><br><span class="small mut">' + snippet(x, q) + '</span></span></a></li>';
    }).join('') + '</ul>';
  }
  V.doc = function (p) {
    var d = DOCK[p[0] || ''];
    if (!d) return '<p>문서를 찾지 못했습니다.</p>';
    if (!d.html) return '<p><a href="#find">‹ 찾기</a></p><h2>' + esc(d.title) + '</h2><p>이 문서는 이펙터 사전 화면과 같은 데이터로 생성됩니다.</p><a class="btn pri" href="' + H('learn', 'effects', d.generatedView === 'amps' ? 'amp' : 'fx') + '">이펙터 사전 열기</a>';
    var toc = d.anchors.filter(function (a) { return a[2] <= 3; }).map(function (a) { return '<a href="' + H('doc', d.k) + '" data-a="' + esc(a[0]) + '" style="padding-left:' + ((a[2] - 1) * 12) + 'px">' + esc(a[1]) + '</a>'; }).join('');
    return '<p><a href="#find">‹ 찾기</a> · <span class="small mut">' + esc(d.file) + '</span></p><details class="card toc"><summary>목차</summary>' + toc + '</details><article class="doc">' + d.html + '</article>';
  };
  V.file = function (p) {
    var f = FILEK[p[0] || ''];
    if (!f) return '<p><a href="#find">‹ 찾기</a></p><p>파일을 찾지 못했습니다.</p>';
    return '<p><a href="#find">‹ 찾기</a></p><h2>' + esc(f.path) + '</h2>' + (f.text ? '<pre class="filetext">' + esc(f.text) + '</pre>' : '<p>웹 매뉴얼에 내용이 들어 있지 않은 파일입니다 (' + f.size + ' bytes) — 저장소에서 여세요.</p>');
  };


  // ------------------------------------------------------------ song sections (songs.json perform)
  // Default order comes from data/songs.json (the same table as the docs); an edit on this phone is kept in
  // REC.perf[rig] and wins until "처음 순서로". The switch to press is recomputed from the rig's footswitch settings.
  function scenePos(n) { var m = /^([AB])([1-3]) /.exec(n || ''); return m ? { bank: m[1], pos: Number(m[2]) } : { bank: null, pos: null }; }
  function switchAct(r, prev, scene) {
    var a = scenePos(prev), b = scenePos(scene), fs = r.footswitch || {};
    if (scene === prev) return '유지';
    if (a.bank === b.bank) return 'FS' + b.pos;
    var hold = fs.fs2Hold === 'Bank A/B' ? 2 : (fs.fs3Hold === 'Bank A/B' ? 3 : 0);
    if (fs.function !== 'On Release' || !hold) return null;
    return 'FS' + hold + ' 길게 → Bank ' + b.bank + ', FS' + b.pos;
  }
  function perfOf(r) {
    var base = r.perform, own = REC.perf[r.id];
    var list = own && own.s.length ? own.s : (base ? base.sections : r.scenes.map(function (x) { return { name: x.name, scene: x.name, play: '' }; }));
    var prev = r.savedScene, out = [];
    list.forEach(function (x, i) {
      var act = switchAct(r, prev, x.scene);
      if (i === 0 && x.scene === r.savedScene) act = 'Rig 불러온 상태 그대로';
      out.push(Object.assign({}, x, { act: act === null ? 'Bank 전환 불가' : act, bad: act === null }));
      prev = x.scene;
    });
    return { base: base, edited: !!(own && own.s.length), generic: !base && !(own && own.s.length), sections: out };
  }
  function secCard(r) {
    var pf = perfOf(r), p = pf.base || {};
    var meta = [p.key, p.bpm ? '♩ = ' + p.bpm : '', p.meter].filter(Boolean).join(' · ');
    return '<div class="card"><div class="row" style="justify-content:space-between"><h3>구간·연주</h3>' + (pf.edited ? badge('이 휴대폰에서 고침', 'b-warn') : '') + '</div>' +
      (pf.generic ? '<p class="small mut">곡 구간이 없는 범용 Rig — Scene 순서로 보여 줍니다.</p>' : '<p class="small mut">' + esc(meta || '키·템포 미확인') + (p.src ? ' — ' + esc(p.src) : '') + '</p>') +
      (p.note ? '<p class="small">' + esc(p.note) + '</p>' : '') +
      '<ol class="secs">' + pf.sections.map(function (x, i) {
        var pl = [x.play, x.pickup ? '픽업 ' + x.pickup : '', x.pedal].filter(Boolean).join(' · ');
        return '<li><span class="i">' + (i + 1) + '</span><span><span class="nm">' + esc(x.name) + '</span> <span class="act">' + esc(/^(유지|Rig 불러온)/.test(x.act) ? x.act + ' · ' + x.scene : x.act + ' → ' + x.scene) + '</span>' +
          (x.bad ? ' ' + badge('Bank 전환 불가', 'b-hw', '이 Rig의 풋스위치 설정으로는 다른 Bank로 갈 수 없음') : '') + '</span>' +
          '<button type="button" class="btn sm ed" data-secedit="' + i + '" aria-label="' + esc((i + 1) + '번 ' + x.name + ' 고치기') + '">고치기</button>' +
          (x.chords ? '<span></span><span class="ch">' + esc(x.chords) + (x.roman ? ' <span class="mut small">(' + esc(x.roman) + ')</span>' : '') + '</span>' : '') +
          (pl || x.src ? '<span></span><span class="pl">' + esc(pl) + (x.src ? ' ' + esc(x.src) : '') + '</span>' : '') + '</li>';
      }).join('') + '</ol>' +
      (p.end ? '<p class="small mut">' + esc(p.end) + '</p>' : '') +
      '<div class="row" style="margin-top:8px"><a class="btn pri" href="' + H('play', r.id) + '">' + ICON.play + '연주 시작</a><button type="button" class="btn" data-secadd="1">구간 추가</button>' +
      (pf.edited ? '<button type="button" class="btn warn" data-secreset="1">' + (UI.secResetArm ? '한 번 더 누르면 처음 순서로' : '처음 순서로') + '</button>' : '') + '</div>' +
      '<p class="small mut">고친 순서는 기록(' + esc(storeWhere()) + ')에만 저장됩니다 — 문서와 설계 파일은 그대로.</p></div>';
  }
  function secSheet(r, i) {
    var pf = perfOf(r), x = i >= 0 ? pf.sections[i] : { name: '', scene: r.savedScene };
    function inp(id, label, v, max, ph) { return '<div class="field"><label for="se-' + id + '">' + label + '</label><input id="se-' + id + '" value="' + esc(v || '') + '" maxlength="' + max + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '></div>'; }
    var html = inp('name', '구간 이름', x.name, 60, '예: 후렴 2') +
      '<div class="field"><label for="se-scene">Scene</label><select id="se-scene">' + r.scenes.map(function (s) { return '<option' + (s.name === x.scene ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></div>' +
      inp('chords', '코드', x.chords, 300, '예: Am E Dm Am') +
      '<div class="field"><label for="se-play">연주법</label><textarea id="se-play" maxlength="300">' + esc(x.play || '') + '</textarea></div>' +
      inp('pickup', '픽업', x.pickup, 60, '넥 / 중간 / 브릿지') + inp('pedal', '페달', x.pedal, 300, '') +
      '<div class="row"><button type="button" class="btn pri" data-secsave="' + i + '">저장</button>' +
      (i >= 0 ? '<button type="button" class="btn" data-secmove="' + i + ':-1"' + (i === 0 ? ' disabled' : '') + '>위로</button><button type="button" class="btn" data-secmove="' + i + ':1"' + (i === pf.sections.length - 1 ? ' disabled' : '') + '>아래로</button><button type="button" class="btn warn" data-secdel="' + i + '">삭제</button>' : '') + '</div>';
    openSheet(i >= 0 ? (i + 1) + '번 구간 고치기' : '구간 추가', html);
  }
  function secWrite(r, fn) {
    var list = perfOf(r).sections.map(function (x) { var y = { name: x.name, scene: x.scene }; ['chords', 'pickup', 'play', 'pedal', 'src'].forEach(function (f) { if (x[f]) y[f] = x[f]; }); return y; });
    fn(list);
    REC.perf[r.id] = { t: now(), s: list };
    UI.secResetArm = false;
    saveRec(); closeSheet(); route();
  }

  // ------------------------------------------------------------ stage view (#play--ID)
  // One section at a time in large type: what to press, chords, how to play, what comes next.
  // Tap the right of the screen (or 다음, → ↓, PageDown, Space — Bluetooth page-turner pedals send these) to move on,
  // the left (or ← ↑, PageUp) to go back. 잠금 ignores touches until the button is held; keys keep working.
  var PLAY = { id: null, i: 0, locked: false, beat: false, wl: null, bt: null, sx: null, sy: null, swiped: 0, hold: null, unlockedAt: 0 };
  var RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function nextSong(r) {
    var L = D.setlist || [], k = -1;
    L.forEach(function (x, i) { if (x.rig === r.id || x.alt === r.id) k = i; });
    return k >= 0 && L[k + 1] && RIG[L[k + 1].rig] ? { r: RIG[L[k + 1].rig], tuning: L[k + 1].tuning } : null;
  }
  function pressRow(r, x) {
    var act = x.act || '', hold = /길게/.test(act) ? Number(act.charAt(2)) : 0, go = scenePos(x.scene).pos;
    var idle = act === '유지' || act === 'Rig 불러온 상태 그대로';
    var fs = (r.footswitch || {}).function;
    var dots = [1, 2, 3].map(function (n) { return '<i class="' + (!idle && n === go ? 'go' : '') + (hold && n === hold ? ' hold' : '') + '"></i>'; }).join('');
    var how = idle ? '누르지 않음' : (fs === 'On Release' ? '발을 뗄 때 바뀜 — 박자 앞에서 미리' : (fs === 'On Press' ? '밟는 순간 바뀜' : ''));
    return '<div class="press"><span class="fsr" aria-hidden="true">' + dots + '</span><span class="what"><b>' + esc(idle ? act : act + ' → ' + x.scene) + '</b><span>' +
      esc((idle ? x.scene + ' · ' : 'Bank ' + scenePos(x.scene).bank + ' · ') + how) + '</span></span></div>';
  }
  V.play = function (p) {
    var r = RIG[p[0]];
    if (!r) return '<p><a href="#rig">‹ Rig 목록</a></p><p>Rig를 찾지 못했습니다.</p>';
    if (PLAY.id !== r.id) { PLAY.id = r.id; PLAY.i = 0; PLAY.locked = false; }
    if (REC.ui.rig !== r.id) { REC.ui.rig = r.id; saveRec(); }
    var pf = perfOf(r), S = pf.sections, n = S.length, base = pf.base || {};
    PLAY.i = Math.max(0, Math.min(PLAY.i, n - 1));
    var x = S[PLAY.i], nx = S[PLAY.i + 1], ns = nx ? null : nextSong(r);
    var bpm = REC.bpm[r.id] || base.bpm || (r.tempo && r.tempo.bpm) || null;
    var head = [base.key, bpm ? '♩ ' + bpm : ''].filter(Boolean).join(' · ');
    var meta = [x.pickup ? '<b>픽업</b> ' + esc(x.pickup) : '', x.pedal ? '<b>페달</b> ' + esc(x.pedal) : ''].filter(Boolean).join(' · ');
    var next = nx ? '<div class="w"><span>다음</span><b>' + esc(nx.name) + ' · ' + esc(nx.act === '유지' ? '유지' : nx.act) + '</b></div>'
      : (ns ? '<div class="w"><span>다음 곡 · 튜닝 ' + esc(String(ns.tuning || ns.r.tuning).replace(/\*\*/g, '')) + '</span><b>' + esc(ns.r.title) + '</b></div><a class="sbtn" href="' + H('play', ns.r.id) + '">다음 곡</a>'
        : '<div class="w"><span>끝</span><b>' + (pf.generic ? 'Scene 끝' : '곡 끝') + '</b></div>');
    return '<div class="stage' + (PLAY.locked ? ' locked' : '') + '" id="stage" role="region" aria-label="연주 화면">' +
      '<div class="top"><a class="sbtn" href="' + H('rig', r.id, 'cue') + '" aria-label="연주 화면 닫기">닫기</a>' +
      '<div class="t"><b>' + esc(r.title) + '</b><span>' + esc(head || r.tempoText) + (bpm ? '<i class="beat" id="beat" aria-hidden="true"></i>' : '') + '</span></div>' +
      (bpm ? '<button type="button" class="sbtn" data-pbeat="1" aria-pressed="' + (PLAY.beat && !RM.matches) + '"' + (RM.matches ? ' disabled title="동작 줄이기 설정에서는 끔"' : '') + '>박자</button>' : '') +
      '<button type="button" class="sbtn" data-plock="1" aria-pressed="' + PLAY.locked + '">' + (PLAY.locked ? '잠김' : '잠금') + '</button></div>' +
      '<div class="prog" aria-hidden="true">' + S.map(function (_, i) { return '<i class="' + (i < PLAY.i ? 'done' : (i === PLAY.i ? 'cur' : '')) + '"></i>'; }).join('') + '</div>' +
      '<div class="pos">' + (PLAY.i + 1) + ' / ' + n + ' · 튜닝 ' + esc(r.tuning) + ' · <span id="wake">화면 켜짐 확인 중</span></div>' +
      '<div class="now" data-pnow="1"><div class="lbl">지금</div><h2 class="sec" aria-live="polite">' + esc(x.name) + '</h2>' + pressRow(r, x) +
      (x.chords ? '<div class="chords">' + esc(x.chords) + '</div>' : '') + (x.roman ? '<div class="roman">' + esc(x.roman) + '</div>' : '') +
      (x.play ? '<div class="play">' + esc(x.play) + '</div>' : '') + (meta ? '<div class="meta">' + meta + '</div>' : '') +
      (x.bad ? '<div class="meta" style="color:#ff8a80">이 Rig의 풋스위치 설정으로는 이 Bank로 갈 수 없음 — 구간을 고치세요</div>' : '') + '</div>' +
      '<div class="nxt">' + next + '</div>' +
      '<div class="nav"><button type="button" class="sbtn" data-pprev="1"' + (PLAY.i === 0 || PLAY.locked ? ' disabled' : '') + '>이전</button><button type="button" class="sbtn go" data-pnext="1"' + (!nx || PLAY.locked ? ' disabled' : '') + '>다음</button></div>' +
      '<div class="lockmsg" id="lockmsg">' + (PLAY.locked ? '잠김: 화면을 눌러도 넘어가지 않음 (페달·방향키는 동작) — 잠김 단추를 길게 눌러 풀기' : '화면 오른쪽 = 다음, 왼쪽 = 이전 · 블루투스 페이지 페달(방향키·PageUp/Down) 사용 가능') + '</div></div>';
  };
  function playStep(d) {
    var r = RIG[PLAY.id]; if (!r) return;
    var n = perfOf(r).sections.length, j = PLAY.i + d;
    if (j < 0 || j >= n) return;
    PLAY.i = j; route();
  }
  function wakeNote(on) { var w = $('#wake'); if (w) { w.textContent = on ? '화면 켜짐 유지' : '자동 잠금 주의'; w.title = on ? '' : '이 화면에서는 화면 켜짐 유지를 쓸 수 없음 — 설정 > 디스플레이 > 자동 잠금을 길게'; } }
  function startPlay() {
    if (PLAY.wl) { wakeNote(true); return; }
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (lock) {
          PLAY.wl = lock; wakeNote(true);
          if (lock.addEventListener) lock.addEventListener('release', function () { PLAY.wl = null; wakeNote(false); });
        }, function () { wakeNote(false); });
      } else wakeNote(false);
    } catch (e) { wakeNote(false); }
    beatRun();
  }
  function stopPlay() {
    if (PLAY.wl) { try { PLAY.wl.release(); } catch (e) { /* gone */ } PLAY.wl = null; }
    clearInterval(PLAY.bt); PLAY.bt = null;
  }
  function beatRun() {
    clearInterval(PLAY.bt); PLAY.bt = null;
    var r = RIG[PLAY.id]; if (!r || !PLAY.beat || RM.matches) return;
    var bpm = REC.bpm[r.id] || (r.perform || {}).bpm || (r.tempo && r.tempo.bpm);
    if (!bpm) return;
    PLAY.bt = setInterval(function () { var b = $('#beat'); if (!b) return; b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 90); }, 60000 / bpm);
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && document.body.classList.contains('playing') && !PLAY.wl) startPlay(); });
  document.addEventListener('keydown', function (e) {
    if (!document.body.classList.contains('playing') || $('#sheet').classList.contains('open')) return;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button,a,input,select,textarea')) return;
    // page-turner pedals send keys: AirTurn/PEDpro default Up/Down arrows, Coda Left/Right, presentation mode PageUp/PageDown
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); playStep(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); playStep(-1); }
    else if (e.key === 'Escape' && PLAY.id) nav(H('rig', PLAY.id, 'cue'));
  });

  // ------------------------------------------------------------ send to the device (#send--ID)
  // Target (22 doc, P2): make a .rig here -> iPhone Dropbox folder -> File Browser > Dropbox > Load on the unit.
  // Not possible until one real .rig sample is analysed; until then one compact entry sheet per rig.
  function presetText(name) {
    var p = (D.presets || []).filter(function (x) { return x.name === name; })[0];
    return p ? Object.keys(p.params || {}).map(function (k) { return k + ' ' + fv(p.params[k]); }).join(', ') : '';
  }
  function entryBlocks(r) {
    return r.blocks.map(function (b) {
      var A = b.sides.A || {}, B = b.doubling ? b.sides.B : null, nm = b.block;
      function one(v) { return v.model !== undefined ? (v.model || '모델 미설정') : (v.cab !== undefined ? (v.cab || '캐비닛 미설정') + (v.mic ? ' · ' + v.mic : '') : ''); }
      var m = one(A);
      if (m) nm += ': ' + m;
      if (B && one(B)) nm += ' / B: ' + one(B);
      return { slot: b.slot, name: nm, ctl: b.ctlLabel, val: b.start + (b.preset ? ' = ' + presetText(b.preset) : ''), adv: b.advanced };
    });
  }
  function entryText(r) {
    var L = ['[Rig] ' + r.id + ' (' + r.title + ') · 경로 ' + r.path + ' · 스위치 ' + ((r.footswitch || {}).function || '—') + ' · Rig Tempo ' + ((r.tempo || {}).mode || '—') + ((r.tempo || {}).bpm ? ' ' + r.tempo.bpm + ' BPM' : '') + ' · 저장 Scene ' + r.savedScene, '', '[블록] 값은 시작값 [실험값]'];
    entryBlocks(r).forEach(function (b) { L.push(b.slot + ' ' + b.name + ' — ' + b.ctl + ' — ' + b.val); });
    L.push('', '[Scene] O = On, X = Off, ' + MINUS + ' = 유지', 'Scene | ' + r.blocks.map(function (b) { return b.slot; }).join(' ') + (r.blocks.some(function (b) { return b.doubling; }) ? ' | Doubling' : ''));
    r.scenes.forEach(function (sc) { L.push(sc.name + ' | ' + r.blocks.map(function (b) { var st = sc.states[String(b.slot)]; return b.control === 'auto-engage' ? 'A' : (st === '-' ? MINUS : (st || '?')); }).join(' ') + (sc.doubling ? ' | ' + sc.doubling : '')); });
    var ex = r.expression;
    if (ex) {
      L.push('', '[페달] ' + ex.mode + ' · 저장 페달 ' + ex.savedPedal);
      Object.keys(ex.pedals || {}).forEach(function (k) { var pd = ex.pedals[k]; L.push('EXP ' + k + ': ' + pd.targets.map(function (t) { return '슬롯 ' + t.slot + ' ' + t.block + ' > ' + (t.param || '?') + ' ' + t.heel + '→' + t.toe; }).join(', ') + (pd.offPos ? ' · Off Pos ' + pd.offPos + ' · Off Delay ' + pd.offDelay + ' ms' : '')); });
    }
    return L.join('\n');
  }
  V.send = function (p) {
    var r = RIG[p[0] || ''];
    if (!r) {
      return '<p><a href="#home">‹ 홈</a></p><h2>기기로 보내기</h2><p class="small mut">보낼 Rig를 고르세요.</p><div class="card"><ul class="list">' + D.rigs.map(function (x) {
        return '<li><a href="' + H('send', x.id) + '"><span class="grow"><b>' + esc(x.title) + '</b> <span class="small mut">' + esc(x.id) + '</span></span><span class="chev" aria-hidden="true"></span></a></li>';
      }).join('') + '</ul></div>';
    }
    var eb = entryBlocks(r), dbl = r.blocks.some(function (b) { return b.doubling; });
    var scen = '<div class="tblwrap"><table class="tbl small"><thead><tr><th>Scene</th>' + r.blocks.map(function (b) { return '<th>' + b.slot + '</th>'; }).join('') + (dbl ? '<th>A/B</th>' : '') + '</tr></thead><tbody>' +
      r.scenes.map(function (sc) { return '<tr><td><b>' + esc(sc.name) + '</b></td>' + r.blocks.map(function (b) { var st = sc.states[String(b.slot)]; return '<td>' + (b.control === 'auto-engage' ? 'A' : esc(st === '-' ? MINUS : (st || '?'))) + '</td>'; }).join('') + (dbl ? '<td>' + esc(sc.doubling || '') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>';
    var ex = r.expression, ped = ex ? Object.keys(ex.pedals || {}).map(function (k) { var pd = ex.pedals[k]; return '<li>EXP ' + esc(k) + ': ' + esc(pd.targets.map(function (t) { return '슬롯 ' + t.slot + ' ' + t.block + ' > ' + (t.param || '?') + ' ' + t.heel + '→' + t.toe; }).join(', ')) + (pd.offPos ? ' · Off Pos ' + esc(pd.offPos) + ' · Off Delay ' + esc(pd.offDelay) + ' ms' : '') + '</li>'; }).join('') : '';
    return '<p><a href="' + H('rig', r.id) + '">‹ ' + esc(r.title) + '</a></p><h2>기기로 보내기 <span class="mut">' + esc(r.title + ' · ' + r.file) + '</span></h2>' +
      '<div class="card"><div class="state"><span class="ic" aria-hidden="true">1</span><div><h3>바로 전송 (Dropbox) — 준비 중</h3>' +
      '<p class="small">목표: 이 화면에서 .rig 파일을 만들어 아이폰 Dropbox 폴더에 저장 → 기기 메뉴 > Browse > Dropbox에서 불러오기 → Save. 값을 하나하나 넣지 않습니다.</p>' +
      '<p class="small mut">' + linkify('아직 안 되는 이유: .rig 파일 형식이 공개되지 않았고 기기에서 만든 샘플이 없음 (22 문서 3장 P2). 샘플 1개가 오면 변환기를 만들어 이 자리에 "파일 만들기" 단추가 생깁니다. Dropbox 가져오기는 공식 기능, 기기 → Dropbox 내보내기는 H-33으로 확인') + '</p></div></div></div>' +
      '<div class="card"><h3>샘플 1개 보내기 (한 번만)</h3><ol class="steps">' +
      '<li>' + linkify('기기 Global Settings > Wi-Fi 연결 → 메뉴 > Browse에서 Dropbox 연결') + '</li>' +
      '<li>' + linkify('Rig 하나의 파일 메뉴에 Export(내보내기)가 있는지 확인 → H-33에 기록') + '</li>' +
      '<li>있으면: 그 Rig를 Dropbox로 내보내기 → 아이폰 Dropbox 앱에서 파일 공유 → Claude 대화에 첨부</li>' +
      '<li>' + linkify('없으면: PC로 한 번 USB Transfer → Rigs 폴더의 .rig 파일 첨부 (08 문서 백업 절차)') + '</li></ol>' +
      '<p class="small mut">' + linkify('같은 Rig의 화면 사진을 함께 주면 분석이 빨라집니다 (22 문서 4.1 샘플 세트)') + '</p><a class="btn" href="' + H('diag', 'item', 'H-33') + '">H-33 기록하기</a></div>' +
      '<div class="card"><h3>지금은: 한 화면 입력표 (임시)</h3><p class="small mut">파일 전송이 될 때까지 기기 화면 옆에 이 표 하나만 두고 입력합니다. 값은 모두 시작값 [실험값].</p>' +
      '<dl class="kv small"><dt>경로·스위치</dt><dd>' + esc(r.path + ' · ' + ((r.footswitch || {}).function || '—')) + ((r.footswitch || {}).fs2Hold ? ' · FS2 길게 ' + esc(r.footswitch.fs2Hold) : '') + '</dd><dt>Rig Tempo</dt><dd>' + esc(((r.tempo || {}).mode || '—') + ((r.tempo || {}).bpm ? ' ' + r.tempo.bpm + ' BPM' : '')) + '</dd><dt>저장 Scene</dt><dd>' + esc(r.savedScene) + ' — 블록 상태를 이 Scene과 같게 두고 저장</dd></dl>' +
      '<div class="tblwrap"><table class="tbl small"><thead><tr><th>슬롯</th><th>블록 · 모델</th><th>값</th></tr></thead><tbody>' + eb.map(function (b) {
        return '<tr><td><b>' + b.slot + '</b></td><td>' + esc(b.name) + '<br><span class="mut">' + esc(b.ctl) + '</span></td><td>' + esc(b.val) + '</td></tr>';
      }).join('') + '</tbody></table></div><h4 style="margin-top:12px">Scene (O = On, X = Off, A = 페달 Auto-Engage, ' + MINUS + ' = 유지)</h4>' + scen +
      (ped ? '<h4 style="margin-top:12px">페달 · ' + esc(ex.mode) + '</h4><ul class="small">' + ped + '</ul>' : '') +
      '<details style="margin-top:8px"><summary>텍스트로 복사</summary><textarea id="exportbox" class="entry mono" readonly aria-label="입력표 텍스트">' + esc(entryText(r)) + '</textarea>' +
      '<div class="row"><button type="button" class="btn" data-copy="1">복사</button></div><p id="copymsg" class="small" role="status"></p></details></div>' +
      '<div class="card"><h3>Wi-Fi로 값 넣기 (실험 경로)</h3><p class="small">' + linkify('커뮤니티 앱 RushLink가 Flex Prime 5.1·5.2의 Wi-Fi API로 블록 값을 바꾸는 것을 확인했습니다 (01 문서 S88). 브라우저는 보안 규칙 때문에 이 페이지에서 기기 주소로 직접 보낼 수 없어 별도 앱이 필요합니다 (22 문서 3장 P3).') + '</p></div>';
  };

  // ------------------------------------------------------------ chrome: header title, accessory, scroll
  function hdrTitle() {
    var h = $('#view > h2'), t = $('#hdrttl');
    if (!t) return;
    var x = '';
    if (h) { var c = h.cloneNode(true); $$('.mut,.badge', c).forEach(function (el) { el.remove(); }); x = c.textContent.trim(); }
    t.textContent = x;
  }
  function accUpdate() {
    var el = $('#acc');
    if (!el) return;
    var r = RIG[REC.ui.rig];
    if (!r) { el.hidden = true; el.innerHTML = ''; return; }
    var sub = [r.savedScene, (r.tempo && r.tempo.bpm) ? '♩ ' + r.tempo.bpm : '', r.tuning && r.tuning !== '표준' ? r.tuning : ''].filter(Boolean).join(' · ');
    el.innerHTML = '<a class="accrig" href="' + H('rig', r.id) + '"><span class="lamp" aria-hidden="true"></span><span class="acct"><b>' + esc(r.title) + '</b><span>' + esc(sub) + '</span></span></a>' +
      '<a class="accplay" href="' + H('play', r.id) + '" aria-label="' + esc(r.title + ' 연주 화면') + '">' + ICON.play + '연주</a>';
    el.hidden = false;
  }
  var lastY = 0;
  window.addEventListener('scroll', function () {
    var b = document.body.classList;
    if (b.contains('playing')) return;
    var y = window.scrollY || 0;
    b.toggle('scrolled', y > 24);
    if (y > lastY + 6 && y > 160) b.add('mini');
    else if (y < lastY - 6 || y < 80) b.remove('mini');
    lastY = y;
  }, { passive: true });

  // ------------------------------------------------------------ router
  // "#rig--LEMON-DT--scene" -> V.rig(['LEMON-DT', 'scene']). Anything else (old "#/..." links) -> home.
  function route() {
    var h = location.hash.replace(/^#/, '');
    if (!/^[A-Za-z0-9-]*$/.test(h)) h = '';
    var parts = (h || 'home').split('--');
    var name = parts.shift();
    if (!V.hasOwnProperty(name)) { name = 'home'; parts = []; }
    var html;
    try { html = V[name](parts); }
    catch (e) { html = '<div class="banner red">화면을 그리지 못했습니다: ' + esc(e.message) + '</div>'; if (window.console) console.error(e); }
    var view = $('#view');
    document.body.classList.toggle('playing', name === 'play');
    if (name !== 'play') stopPlay();
    view.innerHTML = html;
    var tabName = name === 'doc' || name === 'file' ? 'find' : (name === 'play' || name === 'send' ? 'rig' : name);
    $$('.tabs a').forEach(function (a) { if (a.getAttribute('data-tab') === tabName) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    moveDrop();
    hdrTitle();
    accUpdate();
    var sp = $('#view .seg button[aria-pressed=true]');
    if (sp && sp.parentNode.scrollWidth > sp.parentNode.clientWidth) sp.parentNode.scrollLeft = Math.max(0, sp.offsetLeft - sp.parentNode.offsetLeft - 24);
    document.body.classList.remove('mini', 'scrolled'); lastY = 0;
    if (name === 'play') startPlay();
    var anchor = UI.docAnchor; UI.docAnchor = '';
    if (name === 'doc' && anchor) {
      var el = document.getElementById(anchor);
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }
  // Liquid tab bar: the drop slides under the open tab and stretches while it moves (CSS skips it under reduced motion).
  function moveDrop() {
    var bar = $('.tabs'), drop = $('.tabs .drop'), cur = $('.tabs a[aria-current=page]');
    if (!bar || !drop) return;
    if (!cur) { drop.hidden = true; return; }
    var x = cur.offsetLeft, w = cur.offsetWidth, first = drop.hidden;
    drop.hidden = false;
    drop.style.width = w + 'px';
    if (first) { drop.style.transition = 'none'; drop.style.setProperty('--dx', x + 'px'); void drop.offsetWidth; drop.style.transition = ''; return; }
    if (drop.style.getPropertyValue('--dx') === x + 'px') return;
    drop.classList.add('stretch');
    drop.style.setProperty('--dx', x + 'px');
    clearTimeout(drop._t); drop._t = setTimeout(function () { drop.classList.remove('stretch'); }, 230);
  }
  window.addEventListener('resize', function () { var d = $('.tabs .drop'); if (d) { d.hidden = true; } moveDrop(); });
  function nav(h) {
    closeSheet();
    if (location.hash === h || (!location.hash && h === '#home')) route(); else location.hash = h;
  }
  window.addEventListener('hashchange', route);
  // Internal links: keep the anchor / search text in memory, then navigate (same hash -> redraw).
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    if (a.closest('.tabs') && document.body.classList.contains('mini')) { document.body.classList.remove('mini'); return; }
    UI.docAnchor = a.getAttribute('data-a') || '';
    if (a.hasAttribute('data-q')) UI.mq = a.getAttribute('data-q');
    nav(a.getAttribute('href'));
  });

  // ------------------------------------------------------------ events
  function curRig() { var m = location.hash.match(/^#rig--([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)/); return m ? RIG[m[1]] || null : null; }
  var view = $('#view');
  view.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-go]');
    if (!t) {
      // stage view: right two thirds = next, left third = back (ignored while locked or right after a swipe)
      var zone = e.target.closest('[data-pnow]');
      if (!zone || e.target.closest('a') || (PLAY.swiped && Date.now() - PLAY.swiped < 450)) return;
      if (PLAY.locked) { var lm0 = $('#lockmsg'); if (lm0) lm0.textContent = '잠김 — 잠김 단추를 길게 눌러 풀기 (페달·방향키는 동작)'; return; }
      var bx = zone.getBoundingClientRect(); playStep(e.clientX - bx.left < bx.width / 3 ? -1 : 1);
      return;
    }
    var r = curRig();
    if (t.hasAttribute('data-go')) { nav(t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-pnext')) { playStep(1); return; }
    if (t.hasAttribute('data-pprev')) { playStep(-1); return; }
    if (t.hasAttribute('data-plock')) { if (Date.now() - (PLAY.unlockedAt || 0) < 800) return; if (!PLAY.locked) { PLAY.locked = true; route(); } else { var lm = $('#lockmsg'); if (lm) lm.textContent = '풀려면 잠김 단추를 길게 누르세요'; } return; }
    if (t.hasAttribute('data-pbeat')) { PLAY.beat = !PLAY.beat; t.setAttribute('aria-pressed', String(PLAY.beat)); beatRun(); return; }
    if (t.hasAttribute('data-secedit') && r) { secSheet(r, Number(t.getAttribute('data-secedit'))); return; }
    if (t.hasAttribute('data-secadd') && r) { secSheet(r, -1); return; }
    if (t.hasAttribute('data-secreset') && r) { if (UI.secResetArm) { delete REC.perf[r.id]; UI.secResetArm = false; saveRec(); } else UI.secResetArm = true; route(); return; }
    if (t.hasAttribute('data-scene') && r) { UI.scene[r.id] = t.getAttribute('data-scene'); route(); return; }
    if (t.hasAttribute('data-bank') && r) { UI.bank[r.id] = t.getAttribute('data-bank'); route(); return; }
    if (t.hasAttribute('data-block') && r) { blockSheet(r, Number(t.getAttribute('data-block')), t.getAttribute('data-side')); return; }
    if (t.hasAttribute('data-step')) { var k = t.getAttribute('data-step'), v = t.getAttribute('data-v'); REC.steps[k] = REC.steps[k] === v ? undefined : v; if (!REC.steps[k]) delete REC.steps[k]; saveRec(); route(); return; }
    if (t.hasAttribute('data-tut')) { var id = t.getAttribute('data-tut'); REC.tut[id] = Object.assign(REC.tut[id] || {}, { st: t.getAttribute('data-v'), t: now() }); saveRec(); route(); return; }
    if (t.hasAttribute('data-cmp')) { var n = t.getAttribute('data-cmp'), i = cmpSel.indexOf(n); if (i >= 0) cmpSel.splice(i, 1); else { cmpSel.push(n); if (cmpSel.length > 2) cmpSel.shift(); } route(); return; }
    if (t.hasAttribute('data-cmpclear')) { cmpSel = []; route(); return; }
    if (t.hasAttribute('data-tree')) { var lv = Number(t.getAttribute('data-tree')); UI.tree = (UI.tree || []).slice(0, lv); UI.tree[lv] = t.getAttribute('data-v'); route(); return; }
    if (t.hasAttribute('data-treereset')) { UI.tree = []; route(); return; }
    if (t.hasAttribute('data-maddr')) {
      var mid = t.getAttribute('data-maddr'), m = { t: now() };
      $$('[data-m]', view).forEach(function (el) { m[el.getAttribute('data-m')] = el.value; });
      (REC.diag[mid] = REC.diag[mid] || []).unshift(m); saveRec(); route(); return;
    }
    if (t.hasAttribute('data-mdel')) { var did = t.getAttribute('data-mdel'); REC.diag[did].splice(Number(t.getAttribute('data-i')), 1); saveRec(); route(); return; }
    if (t.hasAttribute('data-export')) { UI.exp = t.getAttribute('data-export'); route(); return; }
    if (t.hasAttribute('data-copy')) { copyText($('#exportbox'), function (m) { $('#copymsg').textContent = m; }); return; }
    if (t.hasAttribute('data-savefile')) {
      var kind = UI.exp;
      saveFile('flexrig-records-' + now().slice(0, 10) + '.' + kind, exportData(kind), kind === 'json' ? 'application/json' : (kind === 'csv' ? 'text/csv' : 'text/markdown'), function (m) { var x = $('#copymsg'); if (x) x.textContent = m; });
      return;
    }
    if (t.hasAttribute('data-importtxt')) { var box = $('#importbox'); importMsg(box ? box.value : ''); return; }
    if (t.hasAttribute('data-reset')) { if (UI.resetArm) { REC = blank(); saveRec(); UI.resetArm = false; } else UI.resetArm = true; route(); return; }
    if (t.hasAttribute('data-simreset') && r) { simInit(r); redrawTrain(r); return; }
    if (t.hasAttribute('data-simreset')) return;
    if (t.hasAttribute('data-toe') && r) { simToe(r); redrawTrain(r); return; }
  });
  view.addEventListener('pointerdown', function (e) {
    if (e.target.closest('[data-pnow]')) { PLAY.sx = e.clientX; PLAY.sy = e.clientY; }
    if (e.target.closest('[data-plock]') && PLAY.locked) { clearTimeout(PLAY.hold); PLAY.hold = setTimeout(function () { PLAY.locked = false; PLAY.unlockedAt = Date.now(); route(); }, 700); }
  });
  view.addEventListener('pointerup', function (e) {
    clearTimeout(PLAY.hold);
    if (PLAY.sx === null || PLAY.sx === undefined) return;
    var dx = e.clientX - PLAY.sx, dy = e.clientY - PLAY.sy; PLAY.sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && !PLAY.locked) { PLAY.swiped = Date.now(); playStep(dx < 0 ? 1 : -1); }
  });
  view.addEventListener('pointercancel', function () { clearTimeout(PLAY.hold); PLAY.sx = null; });
  // footswitch press/hold (pointer events; On Press acts on down, On Release on up)
  view.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('[data-fs]'); var r = curRig();
    if (!t || !r) return;
    e.preventDefault();
    var fs = Number(t.getAttribute('data-fs')), s = SIM[r.id];
    s.down[fs] = Date.now();
    if ((r.footswitch || {}).function === 'On Press') { simPress(r, fs); redrawTrain(r); }
  });
  view.addEventListener('pointerup', function (e) {
    var t = e.target.closest('[data-fs]'); var r = curRig();
    if (!t || !r) return;
    var fs = Number(t.getAttribute('data-fs')), s = SIM[r.id];
    var held = s.down[fs] ? Date.now() - s.down[fs] : 0;
    delete s.down[fs];
    if ((r.footswitch || {}).function === 'On Press') { if (held >= HOLD_MS) { simHold(r, fs); redrawTrain(r); } return; }
    if (held >= HOLD_MS) simHold(r, fs); else simPress(r, fs);
    redrawTrain(r);
  });
  view.addEventListener('keydown', function (e) {
    var t = e.target.closest('[data-fs]'); var r = curRig();
    if (!t || !r || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    var fs = Number(t.getAttribute('data-fs'));
    if (e.shiftKey) simHold(r, fs); else simPress(r, fs);
    redrawTrain(r);
  });
  view.addEventListener('input', function (e) {
    var t = e.target, r = curRig();
    if (t.id === 'q') { UI.q = t.value; $('#results').innerHTML = resultsHtml(search(t.value), t.value); return; }
    if (t.id === 'mq') { UI.mq = t.value; clearTimeout(t._tm); t._tm = setTimeout(function () { route(); var x = $('#mq'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 350); return; }
    if (t.id === 'tq') { UI.tq = t.value; clearTimeout(t._tm); t._tm = setTimeout(function () { route(); var x = $('#tq'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 350); return; }
    if (t.hasAttribute('data-simpos') && r) { simPedal(r, Number(t.value)); refreshTrain(r); return; }
    if (t.hasAttribute('data-pedpos')) {
      var pos = Number(t.value); UI.pedalPos = pos; $('#pedval').textContent = pos + '%';
      $$('[data-pctxt]').forEach(function (el) {
        var h = Number(el.getAttribute('data-heel')), to = Number(el.getAttribute('data-toe')), pct = h + (to - h) * pos / 100;
        var r0 = el.getAttribute('data-r0'), r1 = el.getAttribute('data-r1');
        var phys = r0 !== '' ? Number(r0) + (Number(r1) - Number(r0)) * pct / 100 : null;
        el.textContent = '힐 ' + h + '% → 토 ' + to + '% · 지금 ' + pct.toFixed(1) + '%' + (phys !== null ? ' ≈ ' + phys.toFixed(2) + ' (' + (el.getAttribute('data-unit') || '단위 미확인') + ')' : '');
        var bar = $('[data-pct="' + el.getAttribute('data-pctxt') + '"]'); if (bar) bar.style.width = pct.toFixed(1) + '%';
      });
      return;
    }
    if (t.hasAttribute('data-bpm')) {
      var bpm = Number(t.value); if (!(bpm >= 20 && bpm <= 300)) return;
      REC.bpm[t.getAttribute('data-bpm')] = bpm; clearTimeout(t._tm); t._tm = setTimeout(saveRec, 600);
      $$('[data-beat]').forEach(function (el) { el.textContent = (60000 / bpm * Number(el.getAttribute('data-beat'))).toFixed(0) + ' ms'; });
    }
  });
  view.addEventListener('change', function (e) {
    var t = e.target, r = curRig();
    if (t.hasAttribute('data-env')) { REC.env[t.getAttribute('data-env')] = t.value; saveRec(); if (t.tagName === 'SELECT') route(); return; }
    if (t.hasAttribute('data-rec')) {
      var k = t.getAttribute('data-rec');
      REC.chk[k] = Object.assign(REC.chk[k] || { st: 'todo' }, {}); REC.chk[k][t.getAttribute('data-f')] = t.value; REC.chk[k].t = now();
      saveRec(); return;
    }
    if (t.hasAttribute('data-tutnote')) { var id = t.getAttribute('data-tutnote'); REC.tut[id] = Object.assign(REC.tut[id] || {}, { note: t.value, t: now() }); saveRec(); return; }
    if (t.hasAttribute('data-lvl')) { REC.lvl[t.getAttribute('data-lvl')] = { m: t.value === '' ? '' : Number(t.value), t: now() }; saveRec(); route(); return; }
    if (t.hasAttribute('data-diff') && r) { if (t.id === 'dA') UI.diffA[r.id] = t.value; else UI.diffB[r.id] = t.value; route(); return; }
    if (t.id === 'importfile' && t.files && t.files[0]) {
      var fr = new FileReader();
      fr.onload = function () { importMsg(fr.result); };
      fr.onerror = function () { $('#importmsg').textContent = '파일을 읽지 못했습니다'; };
      fr.readAsText(t.files[0]);
    }
  });
  function importMsg(text) {
    var el = $('#importmsg');
    try { var x = importJSON(text); el.textContent = x.n + '건 가져옴' + (x.bad ? ' · 형식이 틀린 ' + x.bad + '건 건너뜀' : ''); }
    catch (err) { el.textContent = '가져오기 실패: ' + (err && err.message ? err.message : err); }
  }
  $('#sheet').addEventListener('click', function (e) {
    var sv = e.target.closest('[data-secsave],[data-secmove],[data-secdel]'), rr = curRig();
    if (sv && rr) {
      if (sv.hasAttribute('data-secsave')) {
        var i = Number(sv.getAttribute('data-secsave')), y = { name: ($('#se-name').value || '').trim() || $('#se-scene').value, scene: $('#se-scene').value };
        ['chords', 'play', 'pickup', 'pedal'].forEach(function (f) { var v = ($('#se-' + f).value || '').trim(); if (v) y[f] = v; });
        secWrite(rr, function (L) { if (i >= 0) { if (L[i] && L[i].src) y.src = L[i].src; L[i] = y; } else L.push(y); });
      } else if (sv.hasAttribute('data-secmove')) {
        var mv = sv.getAttribute('data-secmove').split(':').map(Number);
        secWrite(rr, function (L) { var j = mv[0] + mv[1]; if (j < 0 || j >= L.length) return; var tmp = L[j]; L[j] = L[mv[0]]; L[mv[0]] = tmp; });
      } else {
        var di = Number(sv.getAttribute('data-secdel'));
        secWrite(rr, function (L) { if (L.length > 1) L.splice(di, 1); });
      }
      return;
    }
    var t = e.target.closest('[data-sheetside]');
    if (!t) return;
    var s = t.getAttribute('data-sheetside');
    $$('[data-sheetside]', $('#sheet')).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
    $$('[data-sidepane]', $('#sheet')).forEach(function (p) { p.hidden = p.getAttribute('data-sidepane') !== s; });
  });
  // ------------------------------------------------------------ start
  // No theme switch: the Claude viewer sets data-theme on the root; prefers-color-scheme covers the rest.
  loadRec();
  updateBadge();
  route();
  initDb();
  initDownloads();
  window.FLEXAPP = { search: search, resolve: resolve, stateOf: stateOf, sideOf: sideOf, RIG: RIG, REC: function () { return REC; }, STORE: function () { return STORE; }, H: H };
})();
