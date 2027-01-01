/* app.js v0.21.6 - phone manual for the Flex Prime rig system: virtual Flex Prime (one linked state for screen,
   footswitches, pedal, Hardware Assign, Scenes, banks and rigs) shown three ways (whole unit, touchscreen, signal
   graph), guided practice with a spotlight, principle labs incl. MIDI and TAIL timelines, connection lab, manual map
   (S01 contents -> where to learn it); stage view, entry sheet, Korean status names.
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
  // Record times carry seconds so two devices editing within the same minute still order correctly (v0.4.0).
  function stamp() { return new Date().toISOString().slice(0, 19).replace('T', ' '); }
  function H() {
    var a = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i] !== undefined && arguments[i] !== null && arguments[i] !== '') a.push(String(arguments[i]));
    return '#' + a.join('--');
  }
  // Status names stay in English in the docs and the validator; on screen they read in Korean (English in the tooltip).
  var KO = { 'HARDWARE TEST REQUIRED': '기기 확인 필요', 'DEVICE SUPPORT UNKNOWN': '기기 지원 미확인', 'DOCUMENT': '문서 비교', 'STATIC': '정적 검사',
    'STATIC PASS': '정적 검사 통과', 'STATIC WARN': '정적 검사 경고', 'STATIC PASS WITH WARNINGS': '정적 검사 경고', 'PASS': '검사 통과', 'WARN': '검사 경고', 'FAIL': '검사 실패', 'UNKNOWN': '미확인',
    'UNVERIFIED': '미검증', 'HARDWARE VERIFIED': '기기 확인됨' };
  // v0.34.1: a status is a sign (SIGN below) with the word as its name; the first of a kind on a screen keeps the word beside it
  // (signsHead). What is no status (a count, a firmware, a length) stays a short word. text 'word 12': the sign, then the number
  var BSIGN = { '기기 확인 필요': 'todo', '기기 지원 미확인': 'todo', '문서 비교': 'book', '공식': 'book', '문서': 'book', '정적 검사': 'chk', '정적 검사 통과': 'chk', '검사 통과': 'chk', '정적 검사 경고': 'warn', '검사 경고': 'warn', '검사 실패': 'fail',
    '미확인': 'todo', '미검증': 'todo', '기기 확인됨': 'ok', '가상': 'pretend', '실제 기기': 'real', '설계': 'own', '시작값 [실험값]': 'own', '기기 모형': 'pretend', '일부 모형': 'half', '그림·실험': 'viz', '미반영': 'none',
    '통과': 'pass', '완료': 'pass', '완료(v0.2 이관)': 'pass', '실패': 'fail', '부분': 'part', '보류': 'hold2', '해당 없음': 'skip', '미실시': 'none2' };
  function badge(text, cls, title, at) {
    var ko = KO[text], m = /^(.*?)(?: (\d+))?$/.exec(ko || text), id = BSIGN[m[1]];
    if (ko) title = (title ? title + ' · ' : '') + text;
    if (m[1] === '문서' && !title) id = ''; // the kind of a row of 찾기 is a word like the other kinds there
    if (id) return SIGN.get(id, { n: m[1] + (m[2] ? ' ' + m[2] : ''), w: m[1], v: m[2] || '', t: title, cls: 'badge', at: at, say: id === 'warn' });
    return '<span class="badge tag ' + (cls || '') + '"' + (title ? ' title="' + esc(title) + '"' : '') + (at || '') + '>' + esc(ko || text) + '</span>';
  }
  var ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.6v10.8l8.6-5.4z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2.5h2v11H3zM13.5 2.6v10.8L5.8 8z" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    tab: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 3.5h12M2 6.5h12M2 9.5h12M2 12.5h12"/></svg>',
    send: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.5V2M4.6 5.4 8 2l3.4 3.4M2.8 9.5v3.7h10.4V9.5"/></svg>'
  };

  // ------------------------------------------------------------ SIGN: the signs in place of words (v0.34.1)
  // One set for every screen. Each function gives markup with role img and a Korean name (aria-label), so the word stays for a
  // screen reader; data-sg is its id in SIGN.def, which the sheet behind the '?' of the header lists (only those of the screen,
  // signsHead / signsSheet). A sign that is not obvious (def.w) stands beside its word the first time on a screen (signsHead adds
  // .say); {bare: true} leaves that word out where the text beside already says it, {mute: true} takes the sign's name away where
  // the thing's own name stands beside. No sign says a fact alone that is nowhere in words: its name is that word.
  //   SIGN.plate(name, st, o)   block kind: st 'on' filled, 'off' outline, 'same' 그대로; o.size 'xs' | 'sm' | 'big'
  //   SIGN.to(name, a, b, o)    the plate before → the plate after
  //   SIGN.chain(list, o)       plates on their cable: [{n: block, st: 'on', t: its model}]; o.name what it is
  //   SIGN.state(st, word)      ● 켬  ○ 끔  – 그대로; word true: with the word
  //   SIGN.fs(g, n, o)          footswitch: 'tap' | 'hold' | 'two' (n '1+2') ; o.s seconds of a hold
  //   SIGN.touch(at, g, o)      a place on the small drawing of the unit, lit: at a key of SIGN.at; g 'tap' | 'dbl' | 'hold'
  //   SIGN.knob(d)  SIGN.drag(d)  SIGN.pedal(p)   turn 'left' | 'right' | ''; drag 'up' | 'down' | 'left' | 'right'; 'heel' | 'toe'
  //   SIGN.pickup(p)            the pickup in use: 'neck' | 'mid' | 'bridge'
  //   SIGN.path(p)              menu path 'Menu > Global Settings > Wi-Fi' or a list, with the unit's icons
  //   SIGN.proof(k, o)          'book' 매뉴얼, 'ok' 기기에서 확인, 'todo' 기기 확인 전, 'own' 설계값; o.n another name
  //   SIGN.get('guess' | 'user', o)   추론, 사용자·리뷰 보고: the other sources of a sentence (배우기 lx puts them for the brackets)
  //   SIGN.unit(k, o)           'real' the unit, 'pretend' the model of it
  //   SIGN.res(k, o)            a record: pass fail part hold skip todo
  //   SIGN.gauge(v, lo, hi, text, o)   the number and its place on the scale (0 inside: from the middle)
  //   SIGN.step(n, st)          number of a step, 'done' filled
  //   SIGN.device(lit, o)       the drawing of the unit: lit {fs3: 'hold', scr: 'tap'}; o.big with its screen, o.kinds plates on it
  //   SIGN.note(text)           a sentence about the app itself: not on the screen, first in the sheet behind '?'
  var KD = D.kinds, KDI = null, KDN = { etc: '그 밖' };
  var SIGN = (function () {
    var S = {}, P = KD.s;
    function svg(d, o) { return /^<svg/.test(d) ? d : '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true">' + (/^</.test(d) ? d : '<path d="' + d + '"/>') + (o || '') + '</svg>'; }
    // id: [group, name, the word beside it the first time, what it says (sheet), drawing]
    function TWO(a, b) { return '<svg class="gl wide" viewBox="0 0 44 24" aria-hidden="true"><path d="M14 12h16"/><circle class="f" cx="11" cy="12" r="8.5"/><circle class="f" cx="33" cy="12" r="8.5"/><text x="11" y="16">' + esc(a) + '</text><text x="33" y="16">' + esc(b) + '</text></svg>'; }
    var DOT = '<circle class="f" cx="12" cy="12" r="6.5"/>', RING = '<circle cx="12" cy="12" r="6"/>';
    S.def = {
      on: ['상태', '켬', '', '', DOT],
      off: ['상태', '끔', '', '', RING],
      same: ['상태', '그대로', '', '앞 상태를 이어 감', '<path d="M6 12h12"/>'],
      to: ['상태', '바뀜', '', '왼쪽이 앞, 오른쪽이 뒤', '<path d="M5 12h13M13.5 7.5 18 12l-4.5 4.5"/>'],
      lvl: ['화면', '음량', '', '', '<path d="M6 18v-4M12 18v-8M18 18V6"/>'],
      tap: ['발', '풋스위치 누름', '', '숫자 = 스위치 번호', '<circle class="f" cx="12" cy="12" r="8"/><text x="12" y="16">1</text>'],
      hold: ['발', '길게 누름', '', '고리 = 누르고 있는 시간', '<circle class="f" cx="12" cy="12" r="6.5"/><path d="M12 2.5a9.5 9.5 0 1 1-6.7 2.8"/><text x="12" y="15.6">3</text>'],
      two: ['발', '두 개 같이 누름', '', '', TWO(1, 2)],
      pedal: ['발', '페달', '', '', '<path d="M3.5 16.5 18 9.5l2.5 3.5L6 20zM3 20.5h18M8 15l1 1.6M11.2 13.5l1 1.6M14.4 12l1 1.6"/>'],
      heel: ['발', '페달 뒤꿈치 쪽 (0%)', '', '', '<path d="M3 19.5h18"/><path class="f" d="M4 15.8 19.4 7.2l1.4 2.4L5.4 18.2z"/><path d="M5 8v4.4M2.9 10.6 5 12.7l2.1-2.1"/>'],
      toe: ['발', '페달 앞꿈치 쪽 (100%)', '', '', '<path d="M3 19.5h18"/><path class="f" d="M4.6 7.2 20 15.8l-1.4 2.4L3.2 9.6z"/><path d="M19 7v4.4M16.9 9.6 19 11.7l2.1-2.1"/>'],
      touch: ['화면', '화면 터치', '', '켜진 점 = 누를 곳', '<circle class="f" cx="12" cy="12" r="4.5"/>'],
      dbl: ['화면', '두 번 터치', '', '고리 하나 더 = 두 번', '<circle class="f" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8.5"/>'],
      press: ['화면', '길게 터치', '', '', '<circle class="f" cx="12" cy="12" r="4"/><path d="M12 3.5a8.5 8.5 0 1 1-6 2.5"/>'],
      knob: ['화면', '노브 돌리기', '', '', '<circle cx="12" cy="13" r="5.5"/><path d="M12 13V9.5M5.2 8.2a8.6 8.6 0 0 1 13.6 0M18.9 4.6v3.8h-3.8"/>'],
      drag: ['화면', '끌기', '', '', '<circle class="f" cx="8" cy="12" r="4"/><path d="M14 12h7M18 9l3 3-3 3"/>'],
      book: ['근거', '공식 매뉴얼', '매뉴얼', '매뉴얼 원문과 비교 · 기기 시험 아님', '<path d="M12 6.5C10 5 7 4.5 3.5 4.7v13.6c3.5-.2 6.5.3 8.5 1.8 2-1.5 5-2 8.5-1.8V4.7C17 4.5 14 5 12 6.5zM12 6.5v13.6"/>'],
      ok: ['근거', '기기 확인됨', '확인됨', '기기에서 직접 확인', '<path d="' + P.sel + '"/>'],
      todo: ['근거', '기기 확인 필요', '기기 확인 전', '기기에서 아직 확인하지 않음', '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.3 3.38"/>'],
      own: ['근거', '설계', '설계', '이 매뉴얼의 설계값 · 기기에 보내지 않음', '<path d="M4.5 19.5l1-4.2L16 4.8a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.7 18.5zM14 6.8l3.2 3.2"/>'],
      chk: ['근거', '정적 검사', '정적 검사', '파일과 값만 검사 · 소리·CPU·메뉴 판정 불가', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'],
      guess: ['근거', '추론', '추론', '매뉴얼에 없음 · 일반 원리로 판단', '<path d="M9.5 17.5h5M10.5 20.5h3M9 15c-1.9-1.3-3-3-3-5.2a6 6 0 0 1 12 0c0 2.2-1.1 3.9-3 5.2z"/>'],
      user: ['근거', '사용자·리뷰 보고', '사용자', '커뮤니티 · 리뷰 · 언론 · 공식 아님', '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.9-4 3.8-6 7.5-6s6.6 2 7.5 6"/>'],
      warn: ['근거', '주의', '', 'Rig에서는 파일 검사 경고 · 내용은 Rig › 점검', '<path d="' + P.warn + '"/>'],
      viz: ['근거', '그림·실험', '그림·실험', '원리 그림·표로 설명 · 기기 동작 아님', '<path d="M4 4.5v15.5h16M7.5 15c2.5 0 3-7 5.5-7s2.5 5 6 5"/>'],
      unk: ['근거', '미확인', '미확인', '매뉴얼에 적혀 있지 않음', '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.4h.01"/>'],
      none: ['근거', '미반영', '미반영', '이 앱에 없음 · 매뉴얼 원문', '<circle cx="12" cy="12" r="8.5"/><path d="M6.2 17.8 17.8 6.2"/>'],
      real: ['기기', '실제 기기', '실제 기기', '리모컨에서만 조작 · 이 앱은 기기 상태를 읽지 못함', '<path class="f" d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path class="n" d="M15.5 5v14M5.8 9.3h6.4M6 14.8h.01M9 14.8h.01M12 14.8h.01"/>'],
      pretend: ['기기', '가상', '가상', '기기 없이 눌러 보기 · 보내는 것 없음', '<path d="' + P.dev + '"/>'],
      half: ['기기', '일부 모형', '일부 모형', '주요 동작만 · 비고에 빠진 것', '<path d="' + P.dev + '"/><path class="f" d="M4 5.5h11.5v13H4A1.5 1.5 0 0 1 2.5 17V7A1.5 1.5 0 0 1 4 5.5z"/>'],
      pass: ['기록', '통과', '', '', '<path d="' + P.sel + '"/>'],
      fail: ['기록', '실패', '', '', '<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>'],
      part: ['기록', '부분', '부분', '', '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/>'],
      pickup: ['연주', '픽업', '', '가는 것이 넥, 굵은 것이 브릿지 · 둘 다 = 중간', '<path class="th" style="stroke-width:3" d="M7 6v12"/><path class="hb" style="stroke-width:6" d="M16.500 7.500v9"/>'],
      hold2: ['기록', '보류', '보류', '', '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>'],
      skip: ['기록', '해당 없음', '해당 없음', '', '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>'],
      none2: ['기록', '미실시', '미실시', '', '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.3 3.38"/>']
    };
    // o.cls, o.n the name, o.t the tooltip, o.v text that stands after the sign, o.bare, o.mute; o.say: its word the first time although
    // def has none
    S.get = function (id, o) {
      var d = S.def[id];
      o = o || {};
      return '<span class="sgn si-' + id + (o.cls ? ' ' + o.cls : '') + '" data-sg="' + id + '"' + (o.mute ? ' aria-hidden="true"' : ' role="img" aria-label="' + esc(o.n || d[1]) + '"') +
        (o.t ? ' title="' + esc(o.t) + '"' : '') + (o.at || '') + '>' + svg(o.d || d[4]) + ((d[2] || o.say) && !o.bare && !o.mute ? '<span class="w">' + esc(o.w || d[2] || o.n || d[1]) + '</span>' : '') + (o.v ? '<b class="v">' + esc(o.v) + '</b>' : '') + '</span>';
    };
    // ---- block kinds, by the remote's own rule (kindOf there) and, for a model name, by the section of the model list
    function key(t) { var k = String(t === null || t === undefined ? '' : t).toLowerCase().replace(/[^a-z0-9]/g, ''); return KD.al.hasOwnProperty(k) ? KD.al[k] : k; }
    function index() {
      KDI = {};
      KD.k.forEach(function (x) {
        var p = x.split('|');
        KDN[p[0]] = p[1];
        String(KD.b[p[0]] || '').replace(/(^|;)[^:;|]*:/g, '$1').split(/[;|]/).forEach(function (n) { if (n) KDI['=' + key(n)] = p[0]; });
      });
      KD.re.forEach(function (r) { r[2] = new RegExp(r[1], 'i'); });
    }
    var SEC = [[/AMP/, 'amp'], [/CAB|IMPULSE/, 'cab'], [/OVERDRIVE|DISTORTION/, 'drive'], [/COMPRESSOR|DYNAMICS\/EQ/, 'comp'], [/^EQ/, 'eq'], [/CHORUS|PHASER|VIB|RHYTHMIC/, 'mod'], [/DELAY/, 'delay'], [/REVERB/, 'reverb'], [/PITCH/, 'pitch'], [/WAH/, 'wah'], [/VOLUME/, 'vol'], [/SYNTH|VOCAL/, 'voc']];
    S.kind = function (name) {
      var t = String(name || ''), m = /^(amp|cab)\b/i.exec(t), k, i;
      if (!KDI) index();
      if (KD.c[t]) return t;
      if (m) return m[1].toLowerCase();
      k = KDI['=' + key(t)] || (/\s[23]$/.test(t) && KDI['=' + key(t.slice(0, -2))]);
      if (k) return k;
      m = modelBy(t);
      if (m) for (i = 0; i < SEC.length; i++) if (SEC[i][0].test(m.s)) return SEC[i][1];
      for (i = 0; t && i < KD.re.length; i++) if (KD.re[i][2].test(t)) return KD.re[i][0];
      return 'etc';
    };
    S.kindName = function (id) { if (!KDI) index(); return KDN[id] || KDN.etc; };
    var STN = { on: '켬', off: '끔', same: '그대로' };
    S.plate = function (name, st, o) {
      var k = S.kind(name);
      o = o || {}; st = st || 'on';
      return '<span class="plt kc-' + k + (st === 'on' ? '' : ' ' + st) + (o.size ? ' ' + o.size : '') + '" data-sg="k-' + k + '" data-st="' + st + '"' +
        (o.mute ? ' aria-hidden="true"' : ' role="img" aria-label="' + esc((o.n || S.kindName(k)) + (o.plain ? '' : ' ' + STN[st])) + '"') + '>' + svg(KD.s[k]) + '</span>';
    };
    S.to = function (name, a, b, o) {
      o = o || {};
      return '<span class="plto" role="img" data-sg="to" aria-label="' + esc((o.n || S.kindName(S.kind(name))) + ' ' + STN[a] + ' → ' + STN[b]) + '">' + S.plate(name, a, { size: o.size || 'sm', mute: true }) + svg(S.def.to[4]) + S.plate(name, b, { size: o.size || 'sm', mute: true }) + '</span>';
    };
    S.chain = function (list, o) {
      o = o || {};
      return '<span class="chn' + (o.size ? ' ' + o.size : '') + '"' + (o.mute ? ' aria-hidden="true"' : ' role="img" aria-label="' + esc((o.name ? o.name + ' ' : '') + '블록 ' + list.length + '개: ' + list.map(function (b, i) { return (i + 1) + ' ' + (b.t || b.n) + (b.w || b.st ? ' ' + (b.w || STN[b.st]) : ''); }).join(', ')) + '"') + '>' +
        list.map(function (b) { return S.plate(b.n, b.st || 'on', { mute: true }); }).join('') + '</span>';
    };
    S.state = function (st, word) { return '<span class="stm ' + st + '" data-sg="' + st + '"' + (word ? '' : ' role="img" aria-label="' + STN[st] + '"') + '><i aria-hidden="true"></i>' + (word ? STN[st] : '') + '</span>'; };
    // ---- hands and feet
    S.fs = function (g, n, o) {
      var a = String(n || '').split('+'), s = (o && o.s) || (g === 'hold' ? 1 : 0), nm, d;
      if (g === 'two') { nm = '풋스위치 ' + a[0] + '와 ' + (a[1] || '') + ' 같이 누름'; d = TWO(a[0], a[1] || ''); }
      else if (g === 'hold') { nm = '풋스위치 ' + n + ' 길게 누름 ' + s + '초 이상'; d = '<circle class="f" cx="12" cy="12" r="6.8"/><path d="M12 2a10 10 0 1 1-7.1 2.9"/><text x="12" y="15.8">' + esc(n) + '</text>'; }
      else { nm = '풋스위치 ' + n + ' 누름'; d = '<circle class="f" cx="12" cy="12" r="8.5"/><text x="12" y="16">' + esc(n) + '</text>'; }
      return S.get(g, { n: nm, d: d, cls: 'fsg', v: g === 'hold' ? s + '초' : '', bare: true, mute: o && o.mute });
    };
    // the places of the drawing of the unit (320 x 138): the touchscreen as it is laid out on the unit, then its controls
    S.at = {
      menu: [74, 18, 'Menu (화면 왼쪽 위)'], plus: [204, 18, '+ (새 Rig)'], hw: [219, 18, '풋스위치 아이콘 (Hardware Assign)'], save: [234, 18, 'Save (화면 오른쪽 위)'], rig: [150, 18, 'Rig 이름'],
      'in': [72, 36, 'IN'], out: [234, 48, 'OUT'], tail: [205, 27, 'TAIL'], path: [225, 27, '신호 경로'], block: [140, 36, '블록'], scr: [154, 36, '화면'],
      s1: [92, 57, 'Scene 1'], s2: [154, 57, 'Scene 2'], s3: [216, 57, 'Scene 3'], main: [31, 24, 'MAIN 노브'], enc: [31, 76, '인코더'], fs1: [96, 102, 'FS1'], fs2: [156, 102, 'FS2'], fs3: [216, 102, 'FS3'], exp: [284, 80, '페달'], toe: [284, 27, '토 스위치']
    };
    var GN = { tap: '누름', hold: '길게 누름', dbl: '두 번 누름', turn: '돌리기', press: '길게 누름' };
    S.device = function (lit, o) {
      o = o || {}; lit = lit || {};
      var big = o.big, ks = o.kinds || ['wah', 'comp', 'drive', 'amp', 'cab', 'eq', 'mod', 'delay', 'reverb'], on = Object.keys(lit), i, h = '';
      function L(k) { return lit[k] ? ' lit' : ''; }
      function ring(x, y, r, g) { return g === 'hold' || g === 'press' ? '<path class="rg" d="M' + x + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 1 1-' + (r * 0.71).toFixed(1) + ' ' + (r * 0.29).toFixed(1) + '"/>' : (g === 'dbl' ? '<circle class="rg" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' : ''); }
      h += '<rect class="bd" x="1" y="1" width="318" height="136" rx="13"/><rect class="sc" x="62" y="10" width="184" height="54" rx="5"/>';
      if (big) {
        h += '<path class="ln" d="M66 37h176"/>';
        for (i = 0; i < 9 && ks[i]; i++) h += '<g transform="translate(' + (71 + i * 18.7) + ' 29)"><rect class="kc-' + ks[i] + ' ki" width="16" height="16" rx="4.5"/><path class="gi" transform="translate(2.3 2.3) scale(.475)" d="' + P[ks[i]] + '"/></g>';
        h += '<path class="mn" d="M68 15.5h3M73 15.5h3M78 15.5h3M68 19.5h3M73 19.5h3M78 19.5h3M228 15h10v6h-10z"/><rect class="nm" x="120" y="14" width="68" height="8" rx="2"/>';
      }
      [96, 156, 216].forEach(function (x, j) {
        if (big) h += '<rect class="sb" x="' + (x - 30) + '" y="51" width="56" height="9.5" rx="2"/>';
        h += '<rect class="ld l' + j + L('fs' + (j + 1)) + '" x="' + (x - 14) + '" y="71" width="28" height="4.5" rx="2.25"/>' + ring(x, 102, 17, lit['fs' + (j + 1)]) + '<circle class="pt' + L('fs' + (j + 1)) + '" cx="' + x + '" cy="102" r="12"/><circle class="cp' + L('fs' + (j + 1)) + '" cx="' + x + '" cy="102" r="7"/>' +
          (lit['fs' + (j + 1)] ? '<text class="no" x="' + x + '" y="107">' + (j + 1) + '</text>' : '');
      });
      h += '<circle class="pt kn' + L('main') + '" cx="31" cy="27" r="11"/><path class="kp" d="M31 27l4.5-7.5"/><circle class="pt' + L('enc') + '" cx="31" cy="76" r="11"/><path class="mn" d="M25 100l-4 4 4 4M37 100l4 4-4 4"/>' +
        '<rect class="pt' + L('exp') + '" x="258" y="10" width="52" height="118" rx="8"/><rect class="pd" x="264" y="' + (lit.exp === 'heel' ? 78 : lit.exp === 'toe' ? 18 : 40) + '" width="40" height="42" rx="5"/>' + (lit.toe ? '<rect class="pt lit" x="264" y="16" width="40" height="16" rx="5"/>' : '');
      on.forEach(function (k) { var a = S.at[k]; if (a && !/^(fs\d|main|enc|exp|toe)$/.test(k)) h += '<circle class="tp" cx="' + a[0] + '" cy="' + a[1] + '" r="' + (big ? 6 : 9) + '"/>' + ring(a[0], a[1], big ? 11 : 15, lit[k]); });
      return '<svg class="dvc' + (big ? ' big' : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 320 138"' + (o.mute ? ' aria-hidden="true"' : ' role="img" aria-label="' + esc(o.name || (on.length ? '누를 곳: ' + on.map(function (k) { return (S.at[k] || [0, 0, k])[2] + ' ' + (GN[lit[k]] || GN.tap); }).join(', ') : 'Flex Prime 그림')) + '"') + '>' + h + '</svg>';
    };
    S.touch = function (at, g, o) {
      var l = {}, id = g === 'dbl' ? 'dbl' : g === 'hold' ? 'press' : 'touch';
      l[at] = g || 'tap';
      return '<span class="sgn si-touch dv" data-sg="' + id + '">' + S.device(l, o) + '</span>';
    };
    S.knob = function (d) { return S.get('knob', { n: '노브 ' + (d === 'left' ? '왼쪽으로 돌리기' : d === 'right' ? '오른쪽으로 돌리기' : '돌리기'), cls: d === 'left' ? 'flip' : '' }); };
    S.drag = function (d) { return S.get('drag', { n: { up: '위로', down: '아래로', left: '왼쪽으로', right: '오른쪽으로' }[d] ? { up: '위로', down: '아래로', left: '왼쪽으로', right: '오른쪽으로' }[d] + ' 끌기' : '끌기', cls: 'to-' + (d || 'right') }); };
    // the pickup in use, 'neck' | 'mid' | 'bridge': the guitar has a single coil at the neck and a humbucker at the bridge, 중간 is both
    S.pickup = function (p, o) {
      return S.get('pickup', { n: '픽업', mute: o && o.mute, d: [['neck', '3', 'M7 6v12'], ['bridge', '6', 'M16.500 7.500v9']].map(function (x) { return '<path class="' + (p === x[0] || p === 'mid' ? 'hb' : 'th') + '" data-p="' + x[0] + '" style="stroke-width:' + x[1] + '" d="' + x[2] + '"/>'; }).join('') });
    };
    S.pedal = function (p) { return S.get(p === 'toe' ? 'toe' : 'heel'); };
    // ---- a menu path with the unit's own icons; the names of the unit stay (they are what the person looks for)
    var IC = { menu: 'menu', '메뉴': 'menu', save: 'save', 'hardware assign': 'fs', '+': 'plus' };
    var ICO = { tuner: 'M12 21v-6M7.5 3v6a4.5 4.5 0 0 0 9 0V3', 'global settings': 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4M9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4', looper: 'M7 8h8a4 4 0 0 1 0 8H9a4 4 0 0 1-4-4M9.5 5 6.5 8l3 3', 'wi-fi': 'M3 9.5a13 13 0 0 1 18 0M6.3 13a8.3 8.3 0 0 1 11.4 0M9.6 16.5a3.5 3.5 0 0 1 4.8 0M12 19.5h.01' };
    S.path = function (p) {
      var a = Array.isArray(p) ? p : String(p).split(/\s*(?:>|→|›)\s*/);
      return '<span class="pth">' + a.filter(Boolean).map(function (t) {
        var k = t.toLowerCase(), i = IC[k] ? SVGI[IC[k]] : ICO[k] ? svg(ICO[k]) : '';
        return '<span class="ps' + (i ? ' ic' : '') + '">' + i + '<span>' + esc(t) + '</span></span>';
      }).join('<i class="pa" role="img" aria-label="다음"></i>') + '</span>';
    };
    S.proof = function (k, o) { return S.get({ book: 'book', ok: 'ok', todo: 'todo', own: 'own', chk: 'chk' }[k] || 'todo', o); };
    S.unit = function (k, o) { return S.get(k === 'real' ? 'real' : 'pretend', o); };
    S.res = function (k, o) { return S.get({ pass: 'pass', done: 'pass', done1: 'pass', fail: 'fail', partial: 'part', part: 'part', blocked: 'hold2', hold: 'hold2', skip: 'skip', todo: 'none2' }[k] || 'none2', o); };
    S.gauge = function (v, lo, hi, text, o) {
      var p = Math.max(0, Math.min(100, (Number(v) - lo) / ((hi - lo) || 1) * 100)), z = lo < 0 && hi > 0 ? -lo / (hi - lo) * 100 : 0, a = Math.min(p, z), b = Math.max(p, z);
      o = o || {};
      return '<span class="gau"' + (o.name ? ' role="img" aria-label="' + esc(o.name + ' ' + text) + '"' : '') + '><b>' + esc(text) + '</b><i aria-hidden="true" style="--a:' + a.toFixed(1) + '%;--b:' + (b - a).toFixed(1) + '%;--p:' + p.toFixed(1) + '%"></i></span>';
    };
    S.step = function (n, st) { return '<span class="stno' + (st === 'done' ? ' done' : '') + '" role="img" aria-label="' + esc(n + '단계' + (st === 'done' ? ' 완료' : '')) + '">' + (st === 'done' ? svg('M5 12.5l4.5 4.5L19 7.5') : esc(n)) + '</span>'; };
    S.note = function (t) { return '<i class="sgnote" hidden data-sgnote="' + esc(t) + '"></i>'; };
    S.svg = svg;
    return S;
  })();
  // the '?' in the header: there while the screen draws a sign or keeps a note, and the word beside a sign the first time
  function signsHead() {
    var v = $('#view'), b = $('#hdrsg'), seen = {}, n = 0;
    if (!v || !b) return;
    $$('[data-sg]', v).forEach(function (e) {
      var id = e.getAttribute('data-sg'), d = SIGN.def[id];
      n++;
      if (d && !seen[id] && $('.w', e) && !e.closest('details:not([open])')) { seen[id] = 1; e.classList.add('say'); }
    });
    b.hidden = !n && !$('[data-sgnote]', v);
  }
  function signsSheet() {
    var v = $('#view'), ids = {}, st = {}, g = {}, h = '', notes = [];
    $$('[data-sg]', v).forEach(function (e) { ids[e.getAttribute('data-sg')] = 1; var s = e.getAttribute('data-st'); if (s) st[s] = 1; });
    $$('[data-sgnote]', v).forEach(function (e) { var t = e.getAttribute('data-sgnote'); if (notes.indexOf(t) < 0) notes.push(t); });
    if (st.off || st.same) { ids.on = 1; Object.keys(st).forEach(function (s) { ids[s] = 1; }); }
    var ks = KD.k.map(function (x) { return x.split('|')[0]; }).concat(['etc']).filter(function (k) { return ids['k-' + k]; });
    if (notes.length) h += '<ul class="sgn-n">' + notes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    if (ks.length) h += '<h4>블록 종류</h4><ul class="picks">' + ks.map(function (k) { return '<li>' + SIGN.plate(k, 'on', { size: 'sm', mute: true }) + '<span>' + esc(SIGN.kindName(k)) + '</span></li>'; }).join('') + '</ul>';
    Object.keys(SIGN.def).forEach(function (id) { if (ids[id]) (g[SIGN.def[id][0]] = g[SIGN.def[id][0]] || []).push(id); });
    Object.keys(g).forEach(function (k) {
      h += '<h4>' + esc(k) + '</h4><ul class="sgn-l">' + g[k].map(function (id) {
        var d = SIGN.def[id];
        return '<li>' + (/^(on|off|same)$/.test(id) ? SIGN.state(id).replace(' role="img"', ' aria-hidden="true"') : SIGN.get(id, { mute: true })) + '<span><b>' + esc(d[1]) + '</b>' + (d[3] ? '<span class="small mut">' + esc(d[3]) + '</span>' : '') + '</span></li>';
      }).join('') + '</ul>';
    });
    openSheet('표시', '<div class="sgn-s">' + h + '</div>');
  }

  // indexes
  var RIG = {}; D.rigs.forEach(function (r) { RIG[r.id] = r; });
  var CHECK = {};
  D.checks.forEach(function (g) { g.items.forEach(function (it) { CHECK[it.id] = { g: g, it: it }; }); });
  function chkT(it) { return it.t || it.cells[0]; } // short title for lists (E items: their first cell)
  function grpT(g) { return g.title.replace(/\s*\(HARDWARE TEST REQUIRED\)/, '').replace(/ 검증 항목$/, ''); }
  var TROUBLE = {};
  D.troubles.forEach(function (g) { g.items.forEach(function (it) { TROUBLE[it.id] = { g: g, it: it }; }); });
  var TUT = {}; D.tutorials.tutorials.forEach(function (t) { TUT[t.id] = t; });
  var MODEL = {}, MODELK = {}; D.models.forEach(function (m) { MODEL[m.n] = m; MODELK[m.k] = m; });
  var DOCK = {}, DOCF = {};
  D.docs.forEach(function (d) { DOCK[d.k] = d; DOCF[d.file] = d; });
  var FILEK = {}; (D.files || []).forEach(function (f) { FILEK[f.k] = f; });
  // v0.31.0 (plan v0.31.0 section 3): what the part under a heading is: 가상 (the model in the manual), 설계 (values the app holds,
  // nothing goes to the unit), 실제 기기 (the remote). One a part; data-mark: found by the tests. v0.34.1: a sign, its word the name
  function mark(w) { return ' ' + badge(w, '', '', ' data-mark="1"'); }
  // the heading over the remote's row (remoteRow)
  function remoteHead(t) { return '<h3 class="sech">' + (t || '기기 조작') + mark('실제 기기') + '</h3>'; }
  function docHref(file, anchor) {
    var d = DOCF[file];
    return d ? 'href="' + H('doc', d.k) + '"' + (anchor ? ' data-a="' + esc(anchor) + '"' : '') : 'href="#find"';
  }
  function modelHref(name) { var m = MODEL[name]; return m ? H('learn', 'model', m.k) : '#learn--effects'; }

  // v0.31.0: what a source reads as on screen (cites, linkify's lines, a Rig's own facts). The data keeps its ids (01 문서);
  // a person reads the source by its name: S01 with a section is the User Guide (매뉴얼 4.6.3), S02~S05 with a number the
  // release notes of that firmware (펌웨어 4.1.0). Any other S or R number goes with its separator, a pair of brackets left with
  // nothing goes whole. 대조 reads 비교. ver: this project's own versions (v0.x) go too: a Rig's and a song's texts
  function said(text, ver) {
    var ID = /(?:^|\s)(?:규칙 )?(?:H-S\d+|S\d{2,3}(?: p\.\d+)?|R[1-7](?:~R[1-7])?)(?=$|[\s:])/g, VER = /(?:^|\s)(?:GPT [A-Z]+ )?v0\.\d+(?:\.\d+)?(?:~v0\.\d+(?:\.\d+)?)?(?=$|\s)/g;
    function names(s) { return s.replace(/\bS01 (?=\d)/g, '매뉴얼 ').replace(/\bS0[2-5] (?=\d+\.\d)/g, '펌웨어 '); }
    // the parts of a pair of brackets: one that held nothing but an id goes with the separator before it
    function parts(s, v) {
      var a = names(s).split(/(\s*·\s*|, )/), out = '', cut = false, i, t;
      for (i = 0; i < a.length; i += 2) {
        t = a[i].replace(ID, ''); if (v) t = t.replace(VER, '');
        t = t.trim();
        if (!t) continue;
        out += (out ? (cut && /^(매뉴얼|펌웨어) /.test(t) ? ' ' : a[i - 1]) : '') + t;
        cut = i === 0 && t !== a[i].trim() && !/ /.test(t);
      }
      return out;
    }
    var s = String(text === null || text === undefined ? '' : text).replace(/( ?)(\[|\()([^\[\]()\n]*)(\]|\))/g, function (all, sp, a, x, b) {
      var cite = a === '[';
      if (!/\bS\d{2,3}\b|\bR[1-7]\b/.test(x) && !((ver || cite) && /\bv0\.\d/.test(x))) return all;
      var y = parts(x, ver || cite);
      return y ? sp + a + y + b : '';
    });
    s = names(s).replace(/( 문서) R[1-7](?:~R[1-7])?(?![\w-])/g, '$1').replace(/(^|\s)R[1-7]: /g, '$1');
    if (ver) s = s.replace(/(^|· )v0\.\d+(?:\.\d+)?: /g, '$1').replace(/\s?v0\.\d+(?:\.\d+)?(?![\d.])/g, '');
    if (!/^\s/.test(text)) s = s.replace(/^\s+(?:· )?/, '');
    return s.replace(/대조/g, '비교');
  }
  function linkify(text, ver) {
    var s = esc(said(text, ver)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    // "08 문서", "08·06 문서", "05, 06 문서": link every number of the group
    s = s.replace(/\b((?:\d{2}\s?[·,]\s?)*\d{2}) 문서/g, function (all, grp) {
      return grp.replace(/\d{2}/g, function (n) { return DOCK[n] ? '<a href="' + H('doc', n) + '">' + n + '</a>' : n; }) + ' 문서';
    });
    s = s.replace(/\b([HSXNM]-\d{2}|E\d{2})\b/g, function (all) { return CHECK[all] ? '<a href="' + H('diag', 'item', all) + '">' + all + '</a>' : all; });
    s = s.replace(/\bP-\d{2}\b/g, function (all) { return TROUBLE[all] ? '<a href="' + H('diag', 'trouble', all) + '">' + all + '</a>' : all; });
    s = s.replace(/\b([FTGA]\d{2})\b/g, function (all) { return TUT[all] ? '<a href="' + H('learn', 'tut', all) + '">' + all + '</a>' : all; });
    // evidence tags stay, but quietly: the sentence reads first (v0.5.5, user: "잔 설명")
    s = s.replace(/\[(?:공식|추론|실험값|커뮤니티|사용자|리뷰|언론|제3자|판매처|백과|출판 악보|음원 서비스|확인불가|실기확인|검색 요약|응용|미확인|개념)[^\]<]{0,60}\]/g, '<span class="cite">$&</span>');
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
  function blank() { return { v: 3, env: {}, tut: {}, steps: {}, chk: {}, diag: {}, lvl: {}, bpm: {}, ui: {}, perf: {}, prac: {}, ts: {}, resetAt: '', restoreAt: '' }; }
  // A measurement gets a stable id from its content, so the same entry has the same id on every phone and a deletion can travel.
  function hid(m) { var x = [m.t, m.stage, m.val, m.pick, m.path, m.thr, m.note, m.s1, m.s2, m.s3, m.s4, m.s5, m.s6].join('|'), h = 5381; for (var i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0; return 'm' + (h >>> 0).toString(36); }
  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function str(x) { return typeof x === 'string' ? x.slice(0, 4000) : (typeof x === 'number' && isFinite(x) ? String(x) : ''); }
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  // Untrusted input (old store, import file, account store) -> clean v3 record. Throws when it is not v3.
  function cleanRec(o) {
    if (!isObj(o)) throw new Error('기록 형식이 아닙니다');
    if (o.v !== 3) throw new Error('기록 형식 v' + String(o.v).slice(0, 20) + ' (이 매뉴얼은 v3만 읽음)');
    var r = blank(), bad = 0;
    function each(sec, fn) {
      if (o[sec] === undefined) return;
      if (!isObj(o[sec])) { bad++; return; }
      Object.keys(o[sec]).forEach(function (k) { var v = fn(k, o[sec][k]); if (v === undefined) bad++; else r[sec][k] = v; });
    }
    var RES = ['done', 'skip', 'fail'];
    each('env', function (k, v) { return typeof v === 'string' ? v.slice(0, 200) : undefined; });
    each('steps', function (k, v) { return RES.indexOf(v) >= 0 ? v : undefined; });
    each('tut', function (k, v) { if (!isObj(v)) return undefined; var x = { t: str(v.t) }; if (RES.indexOf(v.st) >= 0) x.st = v.st; if (v.note) x.note = str(v.note); if (v.q >= 0 && v.q <= 5) x.q = Math.floor(v.q); return x; });
    each('chk', function (k, v) {
      if (!isObj(v) || !CHECK[k.split('@')[0]]) return undefined;
      var x = { st: ST[v.st] ? v.st : 'todo', t: str(v.t) };
      ['meas', 'env', 'ev', 'note'].forEach(function (f) { if (v[f]) x[f] = str(v[f]); });
      return x;
    });
    each('diag', function (k, v) {
      if (!Array.isArray(v) || !CHECK[k]) return undefined;
      var a = v.filter(isObj).map(function (m) { var x = {}; Object.keys(m).forEach(function (f) { if (/^(t|val|pick|path|thr|stage|note|s[1-6]|id)$/.test(f)) x[f] = str(m[f]); }); if (!/^m[0-9a-z]{1,13}$/.test(x.id || '')) x.id = hid(x); return x; });
      bad += v.length - a.length;
      return a;
    });
    each('lvl', function (k, v) { return isObj(v) && (v.m === '' || (typeof v.m === 'number' && isFinite(v.m))) ? (v.u === 'm' ? { m: v.m, t: str(v.t), u: 'm' } : { m: v.m, t: str(v.t) }) : undefined; });
    each('bpm', function (k, v) { return typeof v === 'number' && v >= 20 && v <= 300 ? v : undefined; });
    each('ui', function (k, v) { return typeof v === 'string' ? v.slice(0, 100) : undefined; });
    each('prac', function (k, v) { return isObj(v) && /^P\d{2}$/.test(k) && v.st === 'done' ? { t: str(v.t), st: 'done' } : undefined; });
    each('ts', function (k, v) { return typeof v === 'string' && /^(steps|env|bpm|perf|diag)\./.test(k) ? v.slice(0, 25) : undefined; });
    if (typeof o.resetAt === 'string') r.resetAt = o.resetAt.slice(0, 25);
    if (typeof o.restoreAt === 'string') r.restoreAt = o.restoreAt.slice(0, 25);
    // perf: song sections the person re-ordered or rewrote on this phone (scene must exist in the rig)
    each('perf', function (k, v) {
      var rr = RIG[k];
      if (!rr || !isObj(v) || !Array.isArray(v.s)) return undefined;
      var names = rr.scenes.map(function (x) { return x.name; });
      var a = v.s.filter(function (x) { return isObj(x) && names.indexOf(x.scene) >= 0; }).slice(0, 60).map(function (x) {
        var y = { scene: x.scene, name: str(x.name).slice(0, 60) || x.scene };
        ['chords', 'pickup', 'play', 'pedal', 'src'].forEach(function (f) { if (x[f]) y[f] = str(x[f]).slice(0, 300); });
        // the bar range note ("1–8마디 · 0:01") the tab's Scene line reads and the Roman numerals travel with the section (T10)
        ['sub', 'roman'].forEach(function (f) { if (typeof x[f] === 'string' && x[f]) y[f] = x[f].slice(0, 300); });
        return y;
      });
      bad += v.s.length - a.length;
      return { t: str(v.t), s: a };
    });
    return { rec: r, bad: bad };
  }
  // Merge b into REC; returns how many entries changed (v0.4.1, GPT review C01-C04).
  // The result is the same whichever phone merges, in whatever order (so two phones end up equal):
  // - an entry with a newer time wins; at the same time the larger JSON wins (a fixed rule, not "the incoming one");
  // - a deletion is a time in REC.ts ("perf.<rig>", "diag.<id>", "steps.<k>" ...): it beats any older copy of the entry;
  // - "reset all" stores REC.resetAt: anything not newer than it is dropped on every phone, also from old backups.
  // ui (the open rig, device global settings) stays on each phone by design.
  function bigger(x, y) { return JSON.stringify(x) > JSON.stringify(y); }
  // "Reset all" stays in force until someone deliberately restores older records from a backup (restoreAt later than resetAt).
  function resetCut() { return (REC.restoreAt || '') > (REC.resetAt || '') ? '' : (REC.resetAt || ''); }
  function olderThanReset(r) {
    var cut = resetCut(), k = 0;
    if (!cut) return 0;
    ['chk', 'tut', 'lvl', 'perf', 'prac'].forEach(function (sec) { Object.keys(r[sec] || {}).forEach(function (x) { if (!((r[sec][x].t || '') > cut)) k++; }); });
    Object.keys(r.diag || {}).forEach(function (x) { r.diag[x].forEach(function (m) { if (!((m.t || '') > cut)) k++; }); });
    return k;
  }
  function mergeRec(b) {
    var n = 0, before = JSON.stringify(REC), ts0 = JSON.parse(JSON.stringify(REC.ts));
    if ((b.resetAt || '') > (REC.resetAt || '')) REC.resetAt = b.resetAt;
    if ((b.restoreAt || '') > (REC.restoreAt || '')) REC.restoreAt = b.restoreAt;
    var cut = resetCut();
    function alive(t) { return !cut || (t || '') > cut; }
    Object.keys(b.ts || {}).forEach(function (k) { if (!REC.ts[k] || b.ts[k] > REC.ts[k]) REC.ts[k] = b.ts[k]; });
    ['chk', 'tut', 'lvl', 'perf', 'prac'].forEach(function (sec) {
      Object.keys(b[sec] || {}).forEach(function (k) {
        var a = REC[sec][k], x = b[sec][k];
        // a level that only differs in the mark of the meter (v0.34.1 drops it on the way): the row that has it stands
        var mk = sec === 'lvl' && a && (x.t || '') === (a.t || '') && String(x.m) === String(a.m) && !x.u !== !a.u;
        if (!a || (x.t || '') > (a.t || '') || ((x.t || '') === (a.t || '') && (mk ? !!x.u : bigger(x, a)))) REC[sec][k] = x;
      });
      Object.keys(REC[sec]).forEach(function (k) {
        var e = REC[sec][k], gone = REC.ts[sec + '.' + k];
        if (!alive(e.t) || (gone && gone >= (e.t || ''))) delete REC[sec][k];
      });
    });
    ['steps', 'env', 'bpm'].forEach(function (sec) {
      var keys = {};
      Object.keys(b[sec]).forEach(function (k) { keys[k] = 1; });
      Object.keys(b.ts || {}).forEach(function (k) { if (k.indexOf(sec + '.') === 0) keys[k.slice(sec.length + 1)] = 1; });
      Object.keys(keys).forEach(function (k) {
        var tk = sec + '.' + k, ta = ts0[tk] || '', tb = (b.ts || {})[tk] || '', va = REC[sec][k], vb = b[sec][k];
        if (tb > ta || (tb && tb === ta && bigger(vb === undefined ? null : vb, va === undefined ? null : va))) { if (vb === undefined) delete REC[sec][k]; else REC[sec][k] = vb; }
        else if (!ta && !tb && va === undefined && vb !== undefined) REC[sec][k] = vb;
      });
    });
    Object.keys(b.diag).forEach(function (k) {
      var have = {}; (REC.diag[k] || []).forEach(function (m) { have[m.id] = 1; });
      b.diag[k].forEach(function (m) { if (!have[m.id]) { (REC.diag[k] = REC.diag[k] || []).push(m); have[m.id] = 1; } });
    });
    Object.keys(REC.diag).forEach(function (k) {
      REC.diag[k] = REC.diag[k].filter(function (m) { return alive(m.t) && !REC.ts['diag.' + m.id]; });
      if (!REC.diag[k].length) delete REC.diag[k];
    });
    if (cut) ['steps', 'env', 'bpm'].forEach(function (sec) { Object.keys(REC[sec]).forEach(function (k) { var t0 = REC.ts[sec + '.' + k]; if (t0 && t0 <= cut) delete REC[sec][k]; }); });
    if (JSON.stringify(REC) !== before) n = Math.max(1, countDiff(before));
    // records of a phone that is not a general one (its own gen '0', or v0.30.0, which stores none): the rule of loadRec
    if (general() && b.ui.gen !== '1' && ['chk', 'tut', 'steps'].some(function (k) { return Object.keys(b[k]).length && Object.keys(REC[k]).length; })) REC.ui.gen = '0';
    genRule();
    return n;
  }
  function countDiff(before) {
    var o = JSON.parse(before), n = 0;
    ['chk', 'tut', 'lvl', 'perf', 'prac', 'steps', 'env', 'bpm'].forEach(function (sec) {
      var ks = {}; Object.keys(o[sec] || {}).concat(Object.keys(REC[sec])).forEach(function (k) { ks[k] = 1; });
      Object.keys(ks).forEach(function (k) { if (JSON.stringify((o[sec] || {})[k]) !== JSON.stringify(REC[sec][k])) n++; });
    });
    Object.keys(REC.diag).concat(Object.keys(o.diag || {})).forEach(function (k) { if (JSON.stringify((o.diag || {})[k]) !== JSON.stringify(REC.diag[k])) n++; });
    return n;
  }
  function storeWhere() {
    if (STORE.state === 'db') return 'Claude 계정 저장소 (이 사람 전용, 기기를 바꿔도 유지)';
    if (STORE.state === 'dbload') return '계정 저장소 확인 중 · 그동안 ' + (STORE.local ? '이 브라우저' : '이 화면') + '에 저장';
    if (STORE.local) return '이 브라우저의 저장소 (다른 폰·브라우저에서는 안 보임, 브라우저가 지우면 사라짐)';
    return '저장 안 됨 (닫으면 사라짐)';
  }
  function showStore() {
    var w = $('#storewarn'), msg = STORE.err || (STORE.state === 'memory' ? '기록을 저장할 곳이 없습니다 (개인정보 보호 모드 등). 이 화면을 닫기 전에 문제 해결 > 기록에서 복사하세요.' : '') || STORE.note;
    if (!w) return;
    w.hidden = !msg; w.textContent = msg || '';
  }
  // v0.31.0 (plan v0.31.0 section 2): which first screens this phone gets. REC.ui.gen '1': no records of its own, so the general
  // unit is drawn and one person's gear and songs are folded (내 장비 · 예시); '0': the screens with that person's records. Decided
  // once: a phone that holds anything already, also only an opened song, is '0'. The first own record turns '1' into '0' (at a save
  // or a merge), never back; wiping all records decides anew. A string, since cleanRec keeps no other kind in ui
  var TABKEPT = false; // a 탭 연습 file is stored on this phone (fdbPut, tabKept)
  function general() { return REC.ui.gen === '1'; }
  function ownRec() {
    return TABKEPT || Object.keys(REC.env).some(function (k) { return REC.env[k] && REC.env[k] !== '미확인'; }) ||
      ['lvl', 'diag', 'bpm', 'perf', 'prac'].some(function (k) { return Object.keys(REC[k]).length; });
  }
  // here: a record made on this phone, not one that came from another. The screens then go on leading to 범용 합주, where it may
  // just have been made (REC.ui.core, read by homeRig()), until a song is opened
  function genRule(here) {
    if (!general() || !ownRec()) return;
    REC.ui.gen = '0';
    if (!here) return;
    REC.ui.core = '1';
    // a song only looked at (내 장비 · 예시) does not take the shortcuts over; one that holds this first record does
    if (TABKEPT || ['lvl', 'bpm', 'perf'].some(function (k) { return Object.keys(REC[k]).some(function (x) { return isSong(x.split('|')[0]); }); })) return;
    delete REC.ui.song;
    if (isSong(REC.ui.rig)) delete REC.ui.rig;
  }
  function genSet() {
    if (REC.ui.gen === '1' || REC.ui.gen === '0') return;
    REC.ui.gen = noRecord() ? '1' : '0';
    if (general()) tabKept();
  }
  // what is this phone's own (ui) is kept here at once; the account store gets it with this phone's next record
  function uiKeep() { if (STORE.local) lsSet(KEY, JSON.stringify(REC)); }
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
          var o = JSON.parse(old) || {}, src = isObj(o.checks) ? o.checks : o, moved = 0;
          Object.keys(src).forEach(function (k) {
            var v = src[k];
            if ((v === 1 || v === true || v === '1') && CHECK[k]) { REC.chk[k] = { st: 'done1', note: 'v0.2 체크 이관 (측정값 없음)', t: stamp() }; moved++; }
          });
          if (moved) STORE.note = 'v0.2 기록에서 완료 체크 ' + moved + '건을 옮겼습니다 (원본 flexrig.v1은 그대로 둠).';
          lsSet(KEY, JSON.stringify(REC));
        } catch (e) { STORE.note = 'v0.2 기록(flexrig.v1)을 읽지 못했습니다: ' + e.message; }
      }
    }
    genSet();
    STORE.state = STORE.local ? 'local' : 'memory';
    showStore();
  }
  function saveRec() {
    genRule(true);
    var txt = JSON.stringify(REC);
    if (STORE.local && !lsSet(KEY, txt)) { STORE.local = false; if (STORE.state === 'local') STORE.state = 'memory'; STORE.err = STORE.ref ? '' : '브라우저 저장 실패 · 문제 해결 > 기록에서 복사 보관'; }
    if (STORE.ref) { clearTimeout(STORE.timer); STORE.timer = setTimeout(flushDb, 800); }
    showStore();
  }
  function dbErr(code) {
    return { quota_exceeded: '계정 저장소 용량 초과', resource_exhausted: '계정 저장소 요청 과다 · 잠시 뒤 자동 저장', revoked: '계정 저장소 권한이 바뀜', invalid_argument: '계정 저장소에 쓸 권한이 없음' }[code] || ('계정 저장소 오류 ' + (code || ''));
  }
  // the records of this phone and of a stored text are the same, whatever their order; ui (last song, layout) is each phone's own
  function sameRecs(txt) {
    function canon(v) {
      if (!v || typeof v !== 'object') return JSON.stringify(v);
      if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
      return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    }
    try {
      var o = cleanRec(JSON.parse(txt)).rec, m = JSON.parse(JSON.stringify(REC));
      delete o.ui; delete m.ui;
      // a diag list: which measurements it holds (id), not their order: 기록 추가 puts one first, a merge puts it last
      [o, m].forEach(function (r) { Object.keys(r.diag).forEach(function (k) { var h = {}; r.diag[k].forEach(function (x) { h[x.id || hid(x)] = 1; }); r.diag[k] = Object.keys(h).sort(); }); });
      return canon(o) === canon(m);
    } catch (e) { return false; }
  }
  function flushDb() {
    if (!STORE.ref) return;
    if (STORE.busy) { STORE.again = true; return; }
    if (JSON.stringify(REC) === STORE.last) return;
    STORE.busy = true;
    var ref = STORE.ref, merged = 0;
    ref.get().then(function (snap) {
      var d = snap && snap.exists ? snap.data() : null;
      if (d && typeof d.json === 'string' && d.json !== STORE.last) {
        var c;
        try { c = cleanRec(JSON.parse(d.json)); } catch (e) { var er = new Error('unreadable'); er.code = 'unreadable'; throw er; }
        merged = mergeRec(c.rec);
      }
      var txt = JSON.stringify(REC);
      if (txt === STORE.last) return null;
      if (txt.length > 240000) { var big = new Error('big'); big.code = 'too_big'; throw big; }
      var rev = Math.max(STORE.rev || 0, (d && d.rev) || 0) + 1;
      return ref.set({ v: 3, app: 'flexrig', saved: new Date().toISOString(), rev: rev, json: txt }).then(function () { STORE.last = txt; STORE.rev = rev; });
    }).then(function () {
      STORE.err = ''; STORE.retried = false; STORE.state = 'db';
      if (merged) { STORE.note = '다른 폰·PC에서 바뀐 기록 ' + merged + '건을 합쳐 저장함'; lsSet(KEY, JSON.stringify(REC)); }
    }, function (e) {
      var code = e && e.code;
      if (code === 'unreadable') STORE.err = '계정 저장소 기록 형식 불일치 · 덮어쓰지 않음 · 이 기기 저장으로 계속';
      else if (code === 'too_big') STORE.err = '기록 240 KB 초과 · 계정 저장 실패 · 내보낸 뒤 측정 기록 정리';
      else if ((code === 'unavailable' || code === 'resource_exhausted') && !STORE.retried) { STORE.retried = true; setTimeout(flushDb, 1500 + Math.random() * 2000); }
      else {
        STORE.err = dbErr(code) + ' · ' + (STORE.local ? '이 브라우저에 저장됨' : '문제 해결 > 기록에서 복사 보관');
        if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].indexOf(code) >= 0) { STORE.ref = null; STORE.state = STORE.local ? 'local' : 'memory'; }
      }
    }).then(function () { STORE.busy = false; showStore(); if (STORE.again) { STORE.again = false; flushDb(); } });
  }
  // v0.32.0 (plan v0.32.0 section 2): the manual opens without the network. sw.js, written by tools/build.py, keeps the page and
  // the two alphaTab files; the page registers it and asks once where it came from. The last line of 홈 says a kept page (st 1),
  // and that a newer one is kept since (st 2) with 새로 고침; an open page is never reloaded by itself. Not in the Claude app or a
  // frame, and not from a file. D.meta.offline false (OFFLINE in build.py): the worker and its copies are taken off
  var OFF = { st: 0 };
  function offWeb() {
    try { return (location.protocol === 'https:' || /^(127\.0\.0\.1|localhost)$/.test(location.hostname)) && window.top === window && !window.claude && !!navigator.serviceWorker; }
    catch (e) { return false; }
  }
  function offLine() {
    return '<p class="small mut" data-off="' + OFF.st + '">매뉴얼 v' + esc(D.meta.version) + ' · 기준 펌웨어 ' + D.meta.fwBase + ['', ' · 저장된 화면', ' · 새 버전 받음'][OFF.st] + '</p>' +
      (OFF.st === 2 ? '<p class="row"><button type="button" class="btn sm" data-offnew="1">새로 고침</button></p>' : '');
  }
  function offInit() {
    if (!offWeb()) return;
    var sw = navigator.serviceWorker, at = new URL('../', location.href).href;
    if (!D.meta.offline) {
      sw.getRegistrations().then(function (L) { return Promise.all(L.map(function (r) { return r.scope === at && r.unregister(); })); })
        .then(function () { return caches.keys(); })
        .then(function (L) { return Promise.all(L.map(function (k) { return /^flexrig-/.test(k) && caches.delete(k); })); }).catch(function () {});
      return;
    }
    sw.addEventListener('message', function (e) {
      var d = e.data || {}, st = d.flexrig === 'new' ? 2 : d.flexrig === 'src' && d.cache ? 1 : 0;
      if (st <= OFF.st) return;
      OFF.st = st;
      var p = $('#view [data-off]'); // 홈 is open: its last line only, nothing else is drawn again
      if (p) p.outerHTML = offLine();
    });
    view.addEventListener('click', function (e) { if (e.target.closest('[data-offnew]')) location.reload(); });
    if (sw.controller) sw.controller.postMessage('flexrig-src');
    sw.register('../sw.js', { scope: '../' }).catch(function () {});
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
        var timer = setTimeout(function () { STORE.err = '계정 저장소 10초 무응답 · ' + (STORE.local ? '이 브라우저에 저장 중' : '기록을 복사해 두세요'); showStore(); }, 10000);
        return ref.get().then(function (snap) {
          clearTimeout(timer);
          var d = snap && snap.exists ? snap.data() : null, n = 0;
          if (d && typeof d.json === 'string') {
            try { var c = cleanRec(JSON.parse(d.json)); n = mergeRec(c.rec); STORE.last = d.json; if (c.bad) STORE.note = '계정 저장소 기록 중 ' + c.bad + '건은 형식이 맞지 않아 읽지 않았습니다.'; }
            catch (e) { STORE.err = '계정 저장소의 기록을 읽지 못해 그대로 두었습니다 (' + e.message + ') · 이 기기 저장으로 계속'; STORE.state = STORE.local ? 'local' : 'memory'; showStore(); return; }
          }
          STORE.ref = ref; STORE.state = 'db'; STORE.err = ''; STORE.rev = (d && d.rev) || 0;
          // The account store has no transactions (get/set/update/onSnapshot only), so two phones can write at the same moment.
          // Every phone merges with the same rules (mergeRec), listens for the other's writes and re-sends what the other lacks:
          // both end with the same record. Deletions and "reset all" carry times, so they are not undone.
          if (typeof ref.onSnapshot === 'function') {
            try {
              STORE.unsub = ref.onSnapshot(function (s2) {
                var d2 = s2 && s2.exists ? s2.data() : null;
                if (!d2 || typeof d2.json !== 'string' || d2.json === STORE.last) return;
                var c2;
                try { c2 = cleanRec(JSON.parse(d2.json)); } catch (er) { return; }
                STORE.rev = Math.max(STORE.rev || 0, d2.rev || 0);
                var m2 = mergeRec(c2.rec);
                STORE.last = d2.json;
                if (m2) {
                  lsSet(KEY, JSON.stringify(REC)); STORE.note = '다른 폰·PC에서 바뀐 기록 ' + m2 + '건을 합침'; showStore();
                  var ae2 = document.activeElement;
                  if (!(ae2 && /^(INPUT|TEXTAREA|SELECT)$/.test(ae2.tagName)) && !$('#dvfp')) redraw();
                }
                // v0.31.0: only a record the other lacks is sent back. Two open phones whose last song differs (ui) answered each
                // other without an end; ui goes out with this phone's own next change
                if (!sameRecs(d2.json)) { clearTimeout(STORE.timer); STORE.timer = setTimeout(flushDb, 600); }
              });
            } catch (er) { /* this view gives no live updates */ }
          }
          saveRec();
          var ae = document.activeElement;
          if (n && !(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) redraw();
        }, function (e) { clearTimeout(timer); STORE.err = dbErr(e && e.code) + ' · 이 기기 저장으로 계속'; STORE.state = STORE.local ? 'local' : 'memory'; showStore(); });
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
  // "기기 확인 N/M" (검증 표시, the check list, 기록): M = the hardware check items (kind 'hardware' groups), N = those the
  // person passed on the unit; an item checked per rig counts once every rig it lists has a pass. v0.30.0: the header chip
  // that said it on every screen is gone (it could not be tapped)
  function hwItems() {
    var n = 0, m = 0, ev = 0;
    D.checks.forEach(function (g) {
      if (g.kind !== 'hardware') return;
      g.items.forEach(function (it) {
        var ids = !it.perRig ? [it.id] : (it.perRig === 'all' ? D.rigs.map(function (r) { return r.id; }) : it.perRig).map(function (rid) { return it.id + '@' + rid; });
        var rs = ids.map(function (k) { return REC.chk[k]; });
        m++;
        if (rs.every(function (r) { return r && r.st === 'pass'; })) { n++; if (rs.some(function (r) { return r.ev; })) ev++; }
      });
    });
    return { n: n, m: m, ev: ev };
  }

  // ------------------------------------------------------------ sheet
  // Motion (web/vendor/motion, MIT): short, meaningful movement only; nothing moves under reduced motion
  function mo() {
    var M = window.Motion, rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return M && M.animate && !rm ? M : null;
  }
  // Motion keeps the last frame as an inline style; a transform left on #view would make it the box for fixed layers
  // (full-screen tab practice, the score), so every animated property is cleared when the animation ends
  function moRun(el, kf, opt) {
    var M = mo();
    if (el && el.__mo && !M) { var p0 = el.__mo; el.__mo = null; try { p0.a.cancel(); } catch (e) { /* gone */ } Object.keys(p0.kf).forEach(function (p) { el.style[p] = ''; }); } // reduced motion now: stop at once
    if (!M || !el) return null;
    try {
      // our animation cut short by a newer one leaves its frame behind: cancel it and clear what it animated
      var prev = el.__mo;
      if (prev) { try { prev.a.cancel(); } catch (e) { /* gone */ } Object.keys(prev.kf).forEach(function (p) { el.style[p] = ''; }); }
      var a = M.animate(el, kf, opt), me = el.__mo = { a: a, kf: kf };
      var clean = function () { if (el.__mo !== me) return; el.__mo = null; Object.keys(kf).forEach(function (p) { el.style[p] = ''; }); };
      if (a && a.finished) a.finished.then(clean, clean);
      return a;
    } catch (e) { return null; }
  }
  // A control is found again after a redraw by its id or all its data-* attributes (the node itself is replaced).
  function fKey(el) {
    if (!el || !el.getAttribute) return null;
    if (el.id) return [['id', el.id]];
    var k = [].filter.call(el.attributes, function (a) { return /^data-/.test(a.name); }).map(function (a) { return [a.name, a.value]; });
    return k.length ? k : null;
  }
  function fFind(root, k) {
    if (!k) return null;
    if (k[0][0] === 'id') return document.getElementById(k[0][1]);
    return [].filter.call(root.querySelectorAll('[' + k[0][0] + ']'), function (x) { return !x.disabled && k.every(function (p) { return x.getAttribute(p[0]) === p[1]; }); })[0] || null;
  }
  function fGo(el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  // While the sheet is open the page behind it is inert (no Tab, no screen reader); on close the focus goes back
  // to the control that opened it, or the same control redrawn, or the screen.
  // SHEETG: each open/close bumps it, so the end of an older close animation cannot hide a sheet opened since
  var SHEETA = null, SHEETRET = null, SHEETG = 0, SHEETBG = ['.hdr', '#storewarn', '#view', '.tabs'];
  function sheetBg(on) { SHEETBG.forEach(function (q) { var e = $(q); if (e) { if (on) e.setAttribute('inert', ''); else e.removeAttribute('inert'); } }); }
  function openSheet(title, html) {
    var s = $('#sheet'), M = mo(), ae = document.activeElement;
    if (!s.classList.contains('open') || s.classList.contains('closing')) SHEETRET = ae && ae !== document.body && !s.contains(ae) ? { el: ae, k: fKey(ae) } : null;
    $('#sheetttl').textContent = title;
    $('#sheetbody').innerHTML = html;
    sheetBg(true);
    SHEETG++;
    if (SHEETA) { try { SHEETA.stop(); } catch (e) { /* done */ } SHEETA = null; }
    s.removeAttribute('inert');
    s.classList.remove('closing'); s.classList.add('open'); s.setAttribute('aria-hidden', 'false');
    if (M) {
      moRun($('.bg', s), { opacity: [0, 1] }, { duration: 0.2 });
      moRun($('.pn', s), { transform: ['translateY(100%)', 'translateY(0)'] }, { type: M.spring, visualDuration: 0.32, bounce: 0.12 });
    }
    var b = $('.grab button', s); if (b) b.focus();
  }
  function closeSheet() {
    UI.tpClearArm = ''; // the first of the two taps of 이 곡 파일 모두 지우기 (tpCmd)
    var s = $('#sheet'), M = mo(), open = s.classList.contains('open') && !s.classList.contains('closing'), g = ++SHEETG;
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('inert', ''); // from the first frame of the slide away: no Tab or click lands in it
    sheetBg(false);
    if (open) {
      var r = SHEETRET, view = $('#view'), t = r && r.el && r.el.isConnected && !r.el.disabled ? r.el : (r ? fFind(view, r.k) : null);
      SHEETRET = null;
      if (s.contains(document.activeElement) || document.activeElement === document.body) fGo(t || view);
    }
    if (!M || !open) { s.classList.remove('open', 'closing'); return; }
    s.classList.add('closing'); // clicks pass through while it slides away
    // the backdrop ends a little after the panel: its style is cleared once the sheet is already hidden (no scrim flash)
    moRun($('.bg', s), { opacity: [1, 0] }, { duration: 0.2 });
    SHEETA = moRun($('.pn', s), { transform: ['translateY(0)', 'translateY(100%)'] }, { duration: 0.18, ease: [0.4, 0, 1, 1] });
    var done = function () { if (g !== SHEETG) return; s.classList.remove('open', 'closing'); SHEETA = null; };
    if (SHEETA && SHEETA.finished) SHEETA.finished.then(done, done); else done();
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); if (e.target.closest('[data-signs]')) signsSheet(); });
  document.addEventListener('keydown', function (e) {
    var s = $('#sheet');
    if (!s.classList.contains('open') || s.classList.contains('closing')) return;
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key !== 'Tab') return;
    // keep Tab inside the sheet (browsers without inert)
    var f = [].filter.call($('.pn', s).querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && x.getClientRects().length; });
    if (!f.length) return;
    var a = document.activeElement, first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (a === first || !s.contains(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !s.contains(a))) { e.preventDefault(); first.focus(); }
  });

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
    if (cur === '미확인') return badge('펌웨어 ' + minFw + ' 이상 필요 (설치 버전 확인)', 'b-warn');
    if (cur === '4.0 미만' || fwCmp(cur, minFw) < 0) return badge('현재 ' + cur + ' · 기능 없음 (' + minFw + ' 이상)', 'b-hw');
    return badge('펌웨어 ' + minFw + '~ (현재 ' + cur + ')', 'b-ok');
  }

  // ------------------------------------------------------------ views
  var V = {};
  var GICON = {
    conn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 3v4M11.5 3v4"/><rect x="5" y="7" width="9" height="6" rx="1.6"/><path d="M9.5 13v2.5a4.5 4.5 0 0 0 4.5 4.5h7"/></svg>',
    fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="4.2" ry="1.9"/><path d="M7.8 5.5v5.2c0 1 1.9 1.9 4.2 1.9s4.2-.9 4.2-1.9V5.5"/><path d="M4.5 15.8c0-1.6 3.4-2.8 7.5-2.8s7.5 1.2 7.5 2.8v2.4c0 1.6-3.4 2.8-7.5 2.8s-7.5-1.2-7.5-2.8z"/></svg>',
    pedal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 16.5 18 9.5l2.5 3.5L6 20z"/><path d="M3 20.5h18"/><path d="M8 15l1 1.6M11.2 13.5l1 1.6M14.4 12l1 1.6"/></svg>',
    scene: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="5.5" height="10" rx="1.2"/><rect x="9.25" y="7" width="5.5" height="10" rx="1.2" fill="currentColor"/><rect x="16" y="7" width="5.5" height="10" rx="1.2"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.5h3.5l5-4v13l-5-4H3.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M2 12c1.6-5 3.4-5 5 0s3.4 5 5 0 3.4-5 5 0 3.4 5 5 0"/></svg>',
    song: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h11M4 11h11M4 16h7"/><path d="M18.5 12v8M15.5 17l3 3 3-3"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8"/><path d="M12 11v9M9 17l3 3 3-3"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    cab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="14" r="4"/><circle cx="12" cy="7" r="1.2"/></svg>',
    xfer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-6a3 3 0 0 0-3 3"/><path d="M20 5v13h-7"/></svg>',
    rec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>'
  };
  // v0.34.1: a Rig as a picture: its blocks in a Scene as plates on their cable
  function rigPlates(r, sc) {
    return (r.blocks || []).map(function (b) {
      var st = stateOf(b, sc).cls, v = (b.sides && b.sides.A) || {}, m = v.model || v.cab || '';
      return { n: b.block, t: b.block + (m && m !== b.block ? ' ' + m : ''), st: { on: 'on', keep: 'same' }[st] || 'off', w: st === 'auto' ? 'AUTO' : '' };
    });
  }
  function rigChain(r, sc, o) { return SIGN.chain(rigPlates(r, sc), o || { name: r.title + (sc ? ' ' + sc.name : '') }); }
  // the Scenes of Bank A as on the footswitches 1 2 3: an LED in the Scene's colour, the Scene, and only the blocks that differ
  // between the three. Picking is design only (the link handler sets UI.scene / bank), nothing goes to the unit
  function sceneCards(r, hs) {
    var L = [1, 2, 3].map(function (pos) { return r.scenes.filter(function (x) { return x.bank === 'A' && x.pos === pos; })[0]; }), have = L.filter(Boolean);
    var dif = (r.blocks || []).filter(function (b) { return have.some(function (s) { return stateOf(b, s).cls !== stateOf(b, have[0]).cls; }); });
    return '<div class="scb">' + L.map(function (sc, i) {
      var col, m, lit;
      if (!sc) return '<span class="none" aria-label="FS' + (i + 1) + ' 비어 있음">—</span>';
      col = LEDCOL[sc.led] || RIGCOL[(i + 4) % 8]; m = /^([AB]\d) (.+)$/.exec(sc.name) || [0, sc.name, '']; lit = hs && sc.name === hs.name;
      return '<a href="' + H('rig', r.id) + '" data-hrig="' + esc(r.id) + '" data-hscene="' + esc(sc.name) + '" data-hbank="' + esc(sc.bank || 'A') + '" style="--led:' + col + '"' + (lit ? ' class="lit"' : '') +
        ' aria-label="' + esc(sc.name + ' · FS' + (i + 1) + (lit ? ' · 설계 시작 Scene' : '') + (dif.length ? ' · 켬 ' + (dif.filter(function (b) { return stateOf(b, sc).cls === 'on'; }).map(function (b) { return b.block; }).join(', ') || '없음') : '')) + '">' +
        '<b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span>' + (dif.length ? '<span class="d">' + dif.slice(0, 8).map(function (b) { return SIGN.plate(b.block, { on: 'on', keep: 'same' }[stateOf(b, sc).cls] || 'off', { size: 'xs', mute: true }); }).join('') + '</span>' : '') + '</a>';
    }).join('') + '</div>';
  }

  // the kind of block a lesson of 이펙터 학습 is about (its plate)
  var FXK = { boost: 'drive', dist: 'drive', fuzz: 'drive', chorus: 'mod', flanger: 'mod', phaser: 'mod', trem: 'mod', dyn: 'comp', synth: 'voc' };
  // ---- 이어서 (v0.34.1): the last Rig, song, lesson or guide opened on this phone, REC.ui.last (an address without '#'). lastOf
  // gives what 홈 shows of it: {go, k its kind, t its name, s a second line, pic}, null for an address that is no such place
  function lastOf(h) {
    var p = String(h || '').split('--'), id = p[1], x, q;
    function o(k, t, s, pic, big) { return { go: '#' + h, k: k, t: t, s: s || '', pic: pic, big: big }; }
    function icon(d) { return '<span class="gly big">' + d + '</span>'; }
    if (/^(rig|play|tab)$/.test(p[0]) && RIG.hasOwnProperty(id)) {
      x = RIG[id];
      return o(p[0] === 'rig' ? 'Rig' : p[0] === 'play' ? '연주' : '탭 연습', x.title, x.artist, rigChain(x, sceneByName(x, x.savedScene)), true);
    }
    if (p[0] === 'learn' && id === 'tut' && TUT.hasOwnProperty(p[2])) {
      x = TUT[p[2]]; q = x.steps.filter(function (s, i) { return REC.steps[p[2] + ':' + (i + 1)] === 'done'; }).length;
      return o(CATS[x.cat].replace(/ \(.*\)/, ''), x.title, q ? q + '/' + x.steps.length : '', tutPic(x), true);
    }
    if (p[0] === 'learn' && id === 'fx' && p[2]) {
      x = (LES.cats || {})[p[2]];
      if (x) return o('이펙터 학습', x.t, '', SIGN.plate(FXK[p[2]] || p[2], 'on', { size: 'big', mute: true }));
      return p[2] === 'chain' ? o('이펙터 학습', '순서 · 직렬 · 병렬', '', icon(SVGI.path)) : p[2] === 'lab' ? o('이펙터 학습', 'Tone Lab', '', icon(GICON.wave)) : null;
    }
    if (p[0] === 'learn' && id === 'tone' && p[2]) {
      x = D.tones.tones.filter(function (t) { return t.id === p[2]; })[0];
      return x ? o('음색 레시피', x.name, '', icon(GICON.wave)) : null;
    }
    if (p[0] === 'learn' && id === 'model' && MODELK.hasOwnProperty(p[2])) return o('이펙터 사전', MODELK[p[2]].n, '', SIGN.plate(MODELK[p[2]].n, 'on', { size: 'big', mute: true }));
    if (p[0] === 'learn' && !p[2]) { x = learnParts().filter(function (y) { return y[1] === '#' + h; })[0]; return x && id !== 'first' && !CATS[id] ? o('레슨', x[2] || x[0], '', icon(LIC[x[1]])) : null; }
    if (p[0] === 'remote' && id && id !== 'setup') { x = REMSEC.filter(function (y) { return y[0] === id; })[0]; return x ? o('리모컨 안내', x[1], '', icon(SIGN.svg(KD.s.dev))) : null; }
    if (p[0] === 'ai' && id) { x = aiTones().filter(function (t) { return t.id === id; })[0]; return x ? o('AI 톤', aiOwn(x) || x.name, aiOwn(x) ? x.name : '', icon(TIC.ai)) : null; }
    if (p[0] === 'dev' && id && /^(conn|midi)$/.test(id)) return o('가상 기기', id === 'conn' ? '연결: 단자와 케이블' : 'MIDI', '', icon(GICON.conn));
    return null;
  }
  // the small picture of a lesson is its own first drawing of the unit (ui.s of data/tutorials.json); nothing is lit where it draws none
  function tutPic(t, small) {
    var x = ((t.ui || {}).s || []).filter(function (y) { return /^d:/.test(y[0]); })[0];
    return SIGN.device(x ? litOf(x[0].slice(2)) : {}, { big: !small, mute: true });
  }
  function lastKeep() {
    var h = location.hash.replace(/^#/, '');
    if (h.length < 100 && REC.ui.last !== h && lastOf(h)) { REC.ui.last = h; uiKeep(); }
  }

  // v0.24.0 (21 doc 6.1): the rig in use on home and #tone: the rig opened last, else the first setlist song
  // v0.24.0 review: the home's 최근 곡, 합주 준비 and 톤 만들기 follow the last song rig (setlist rig or its alternative)
  // opened on a design page (REC.ui.song); a 범용 rig page or the virtual device (REC.ui.dvrig) does not move them
  function isSong(id) { return (D.setlist || []).some(function (x) { return x.rig === id || x.alt === id; }); }
  // v0.31.0: a phone without records has no song of its own: 범용 합주 (MASTER-D), also after its first record (genRule) until a
  // song is opened: the setlist's first song took over every shortcut while the person was at 음량 맞추기 of 범용 합주
  function coreOn() { return !!RIG['MASTER-D'] && (general() || (REC.ui.core === '1' && !songSeen())); }
  function homeRig() { return (coreOn() && RIG['MASTER-D']) || RIG[REC.ui.song] || (isSong(REC.ui.rig) && RIG[REC.ui.rig]) || RIG[((D.setlist || [])[0] || {}).rig] || D.rigs[0]; }
  function homeName(r) { return r.kind === 'song' ? r.title : r.artist; }
  function exRig() { return RIG[((D.setlist || [])[0] || {}).rig] || D.rigs[0]; } // 예시 Rig
  // v0.30.0 (master plan P5): a song opened on this phone; without one homeRig() is the setlist's first, an example
  function songSeen() { return !!(RIG[REC.ui.song] || (isSong(REC.ui.rig) && RIG[REC.ui.rig])); }
  // v0.31.0: what belongs to one person's gear and songs, one closed row at the end of a first screen of a phone without records;
  // id: the screen's (a fold opened stays open when the person comes back from one of its rows, as the check list's do); line:
  // what is inside; open: a link that leads inside opened it
  function mineFold(id, line, body, open) { // v0.34.1: a row on the ground (.fold), not a card
   
    id = 'mine-' + id;
    return '<details class="fold mine" data-chkg="' + id + '"' + (open || UI.chkOpen[id] ? ' open' : '') + '><summary><span class="grow"><b>내 장비 · 예시</b><span class="small mut">' + esc(line) + '</span></span></summary>' + body + '</details>';
  }
  // the first visit is a phone with nothing recorded: no song opened, no 장비 상태 (미확인 is none), no result, no note
  function noRecord() {
    return !songSeen() && !Object.keys(REC.env).some(function (k) { return REC.env[k] && REC.env[k] !== '미확인'; }) &&
      !['chk', 'tut', 'steps', 'lvl', 'diag', 'bpm', 'perf', 'prac'].some(function (k) { return Object.keys(REC[k]).length; });
  }
  function seenRig(r) { var c = false; if (REC.ui.rig !== r.id) { REC.ui.rig = r.id; c = true; } if (isSong(r.id) && REC.ui.song !== r.id) { REC.ui.song = r.id; c = true; } if (c) saveRec(); }
  // the phone remote (Safari userscript on the device address, #remote) is the only part that talks to the unit
  var REMOTEURL = 'http://headrushflexprime.local/api/v1';
  // a record time (UTC, from stamp()) as this phone's own date
  function localDay(t) {
    var d = new Date(String(t).replace(' ', 'T') + 'Z');
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return isNaN(d.getTime()) ? String(t).slice(0, 10) : d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }
  // v0.24.1 (plan A2): Userscripts runs only in the Safari app. A link tapped in the manual opened from its home-screen
  // icon or inside another app opens a window with X at the top left (not Safari): the device's 404 shows, the remote
  // does not. x-safari-… asks iOS to hand the address to Safari (no Apple document, H-16), so the ways that work
  // anywhere come in words first: the compass button of that window and the copied address.
  // v0.26.0 (H-16 2026-12-15): x-safari-http:// answered '주소가 유효하지 않기 때문에 Safari가 해당 페이지를 열 수 없습니다'
  // from the home-screen app; reports say only x-safari-https works (iOS 15, 17, 18). So Safari opens the manual's own
  // https address with ?go=remote and that Safari page goes on to the device (goRemote)
  // (the parameter carries no address: the device address is written there once)
  var MANUALURL = 'https://kshc11-art.github.io/investing/web/index.html';
  var SAFARIURL = 'x-safari-' + MANUALURL + '?go=remote';
  function isIOS() { var u = navigator.userAgent || ''; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1); }
  function remSafari(pri) { return isIOS() ? '<a class="btn' + (pri ? ' pri' : '') + '" href="' + SAFARIURL + '">Safari로 열기</a>' : ''; }
  // 주소 복사 answer and the address field it falls back to (hidden until the Clipboard API is missing or refuses)
  function remCopyBtn() { return '<button type="button" class="btn" data-remaddr="1">주소 복사</button>'; }
  function remAddr() { return '<p class="small remmsg" role="status"></p><input class="remaddr" type="text" readonly hidden value="' + REMOTEURL + '" aria-label="기기 주소">'; }
  // v0.25.0 (GPT review v0.4.0 UX): 리모컨 열기 stays in sight (and Safari로 열기 on iPhone/iPad); 주소 복사, 설정 방법 and
  // the checks fold into '연결 안 됨' (v0.25.0 review: with 설정 방법 the row took 315 of 326 px at 390 px and wrapped
  // at 375 px, pushing the task tiles down), in the order that tells the causes apart (a 404 alone names none): does the
  // official editor open (Wi-Fi, the unit) → Userscripts allowed on this site and its version → an IP address (the
  // script runs on the name only). The X window and compass line only where it applies (iPhone/iPad)
  // v0.28.0 (plan v0.28.0 rulings 6, 7): #remote is split into task screens; 설정 방법 opens 처음 설정 (#remote--setup),
  // the bookmark way is at its bottom
  // v0.34.1: the three cases as what is seen (the official editor, the remote) and the places to press, in their order
  function remHelp() {
    // what is seen: ✓ works, ✕ does not, its word beside it (red and green here only); w the same as a sentence for a screen reader.
    // how it should be (ck): words in the colour of text, under 확인
    function s(k, t) { return '<span class="s ' + k + '">' + SIGN.svg(SIGN.def[k === 'y' ? 'pass' : 'fail'][4]) + t + ' <i>' + (k === 'y' ? '열림' : t === '리모컨' ? '안 뜸' : '안 열림') + '</i></span>'; }
    function see(w, l) { return '<p class="see"><span class="trs" role="img" aria-label="' + w + '">' + l + '</span></p>'; }
    function ck(h, t, l) { return '<p class="ck"><span class="c0">' + h + '</span><span class="c1">' + t + '</span><span class="cl">' + l.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span></p>'; }
    function pth(l) { return '<span class="pth">' + l.map(function (x) { return '<span class="ps">' + x + '</span>'; }).join('<i class="pa" role="img" aria-label="→"></i>') + '</span>'; }
    var ME = '<b class="mn" role="img" aria-label="≡ 단추">≡</b>', US = '<b>Userscripts</b>';
    return '<ol class="tri">' +
      '<li><p class="adr">' + SIGN.svg('M4 7h16M4 12h16M4 17h10') + '<b>headrushflexprime.local</b><span class="vh">Safari 주소창에</span></p>' + see('공식 편집기가 열리는지 · 안 열리면', s('n', '공식 편집기')) +
        ck('확인', '<span role="img" aria-label="폰이 LTE·5G가 아닌지, 기기와 같은 Wi-Fi인지">폰</span>', ['기기와 같은 Wi-Fi', 'LTE·5G 아님', 'VPN 끔']) + ck('', '기기', ['Wi-Fi 연결', 'HeadRush Remote 켬']) + '<p class="small mut">리모컨 문제 아님</p></li>' +
      '<li>' + see('공식 편집기는 열리는데 리모컨이 안 뜨면', s('y', '공식 편집기') + s('n', '리모컨')) + pth(['새로 고침', ME, US, '이 웹 사이트 <b>항상 허용</b>']) +
        '<p class="ck"><span class="hz">Flex Rig Remote</span>목록에서 흐리면 꺼진 것, 눌러서 켜기</p><p class="ck"><span>버전</span>' + pth([ME, 'Userscripts', '<b>업데이트 확인</b>']) + '</p></li>' +
      '<li>' + see('IP 주소(192.168.…)로 열면 공식 편집기는 떠도 리모컨은 돌지 않음', '<b>IP 주소</b><span>192.168.…</span>' + s('y', '공식 편집기') + s('n', '리모컨')) + '' + pth(['이름 주소로 열기']) +
        '<p class="small mut">스크립트는 headrushflexprime.local에서만 · IP로만 열리면 책갈피 방법 (<a href="#remote--setup">처음 설정</a> 맨 아래)</p></li>' +
      // v0.34.2 (r2-9): the remote is up and says it cannot read, in its own words
      '<li><p class="see"><span class="trs" role="img" aria-label="리모컨은 열렸는데 기기를 못 읽으면"><span class="s y">' + SIGN.svg(SIGN.def.pass[4]) + '리모컨 <i>열림</i></span><span class="s n">' + SIGN.svg(SIGN.def.fail[4]) + '기기 <i>못 읽음</i></span></span></p>' +
        '<dl class="rsay"><dt>연결 끊김</dt><dd>같은 Wi-Fi 확인 → <b>다시 읽기</b></dd><dt>멈춤</dt><dd>기기에서 Rig가 바뀌었거나 읽기 실패 → <b>다시 읽기</b></dd><dt>Remote 꺼짐</dt><dd>기기에서 HeadRush Remote 켜기 → 리모컨 다시 열기</dd><dt>PIN</dt><dd>리모컨은 PIN 미지원 · 믿을 수 있는 집 Wi-Fi에서만 기기의 PIN 인증 끄기</dd></dl></li></ol>';
  }
  // plain (v0.30.0): the row without its accent, on a screen that has its white button (a Rig); demo (v0.34.1): 리모컨 미리보기 beside it,
  // the pair told apart by its signs (the unit filled, the pretend one an outline); on an iPhone the other way to open the remote
  // then stands on the line under them, with what it is for
  function remoteRow(plain, demo) {
    // from the home-screen icon (navigator.standalone) a plain link opens the X window, so Safari로 열기 leads there
    var ios = isIOS(), app = ios && navigator.standalone === true, open = '<a class="btn' + (app || plain ? '' : ' pri') + '" href="' + REMOTEURL + '" data-remopen="1">' + SIGN.unit('real', { mute: true }) + '리모컨 열기</a>';
    var one = app ? remSafari(!plain) : open, two = app ? open : remSafari(false), x = ios ? '<p class="small mut">X 단추가 있는 창에서는 리모컨이 안 뜸 · <span class="nowrap">오른쪽 아래 나침반 단추로</span> Safari에서 열기</p>' : '';
    return '<div class="remgo"><div class="row">' + one + (demo ? remDemo() : two) + '</div>' + (demo && ios ? '<div class="remx">' + x + two + '</div>' : x) +
      '<details class="remhelp"><summary>연결 안 됨</summary>' + remHelp() + '<div class="row">' + remCopyBtn() + '<a class="btn" href="#remote--setup">설정 방법</a></div>' + remAddr() + '</details></div>';
  }
  // the way to the remote as one link of a line (from the home-screen icon Safari has to open it, remSafari)
  function remOne() { return isIOS() && navigator.standalone === true ? remSafari(false) : '<a class="btn sm" href="' + REMOTEURL + '" data-remopen="1">' + SIGN.unit('real', { mute: true }) + '리모컨 열기</a>'; }
  // v0.34.0 리모컨 미리보기 (web/remote-demo.html, tools/build.py): the remote on a page beside this one, against a pretend unit
  function remDemo() { return '<a class="btn ghost remdemo" href="remote-demo.html" aria-label="리모컨 미리보기 · 가상 · 기기 없이 눌러 보기 · 보내는 것 없음">' + SIGN.unit('pretend', { mute: true }) + '미리보기</a>'; }
  function remCopy(box) {
    var f = box && $('.remaddr', box), m = box && $('.remmsg', box);
    if (!f) return;
    function say(x) { if (m) m.textContent = x; }
    function done() { f.hidden = true; say('복사함 · Safari 주소창에 붙여넣기'); }
    // the old way: a selected field and execCommand; when that fails too the field stays up, selected, to hold and copy
    function field() {
      var c = false;
      f.hidden = false;
      try { f.removeAttribute('readonly'); f.focus(); f.select(); f.setSelectionRange(0, f.value.length); c = document.execCommand('copy'); } catch (e) { c = false; }
      f.setAttribute('readonly', '');
      if (c) done(); else say('자동 복사 안 됨 · 아래 칸을 길게 눌러 복사');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(REMOTEURL).then(done, field);
    else field();
  }
  // v0.26.0: after a tap on Safari로 열기 Safari should come up and this page leave sight. No visibilitychange to hidden
  // and no pagehide within 1.5 s: the tap's row says to copy the address, shows it and opens the fold it sits in (the
  // tap's own default action is left alone)
  function remWatch(a) {
    var box = a && a.closest('.remgo'), gone = false;
    if (!box) return;
    function hid() { if (document.visibilityState === 'hidden') gone = true; }
    function left() { gone = true; }
    document.addEventListener('visibilitychange', hid);
    window.addEventListener('pagehide', left);
    setTimeout(function () {
      document.removeEventListener('visibilitychange', hid);
      window.removeEventListener('pagehide', left);
      if (gone || document.visibilityState === 'hidden' || !document.body.contains(box)) return;
      var m = $('.remmsg', box), f = $('.remaddr', box), d = f && f.closest('details');
      if (m) m.textContent = 'Safari가 안 열렸으면 주소 복사 → Safari 주소창에 붙여넣기';
      if (f) f.hidden = false;
      if (d && box.contains(d)) d.open = true;
    }, 1500);
  }
  // v0.26.0: this page opened by Safari로 열기 (?go=remote). v0.32.3 (the user's iPhone on LTE, 2026-12-30): it goes on to the
  // device only once it is drawn. A script in the head used to leave while the page was still being read; Safari then dropped the
  // page, so a unit that did not answer left the tab white, and a reload asked for the unit again. The parameters come off the
  // address first (a reload, or a tab iOS reopens later, stays on the manual) and home says where it is going. The link carries
  // the time of the tap (&t=): an address kept from an earlier day is the manual. In a home-screen app (no Safari) it stays
  function goRemote() {
    try {
      var m = /[?&]go=remote(?:&t=(\d+))?(?:&|$)/.exec(location.search), app = navigator.standalone === true, go;
      if (!m) return;
      go = !app && Math.abs(Date.now() - Number(m[1] || 0)) < 60000;
      UI.remGo = app ? '이 창은 Safari가 아님 · 주소 복사 → Safari 주소창에 붙여넣기' : go ? '기기 주소로 가는 중 · 안 열리면 아래 리모컨 열기' : '리모컨 열기를 누르면 기기 주소로 이동';
      history.replaceState(history.state, '', location.pathname + location.search.replace(m[0], m[0].charAt(0)).replace(/[?&]$/, '') + location.hash);
      // after load: Safari then keeps the manual one step back
      if (go) window.addEventListener('load', function () { setTimeout(function () { location.href = REMOTEURL; }, 50); });
    } catch (e) { /* the address keeps it: a reload is the manual once the minute is over */ }
  }
  // moved from home in v0.24.0: the next first-use tutorial (top of 레슨) and the quick settings
  // v0.30.0: a step marked 해당 없음 (record state 'skip': another amp, no pedal) is passed like a done one; 안 됨 stays the next step
  // v0.31.0: without the tutorial's number. A phone without records starts at its connections (#dev--conn) until that page was
  // opened once (REC.ui.conn), then goes on from F02: THR-II (F01) and 6번 현 (F09) are one person's, in the fold
  function firstTuts() { return D.tutorials.tutorials.filter(function (t) { return t.cat === 'first' && !(general() && (t.id === 'F01' || t.id === 'F09')); }); }
  function tutPast(t) { var r = REC.tut[t.id]; return !!r && (r.st === 'done' || r.st === 'skip'); }
  // v0.34.1: the next lesson is one line with its picture, and 연결, as long as it was not opened, a line under it
  function nextCue() {
    var c0 = general() && REC.ui.conn !== '1', what = '헤드폰 · 앰프 · 스피커 · 오디오 인터페이스에 맞는 단자', next = firstTuts().filter(function (t) { return !tutPast(t); })[0];
    return (next ? '<section class="cue line" aria-labelledby="cue-t"><h3 class="tape sech">다음 단계</h3><a href="' + H('learn', 'tut', next.id) + '"><span class="pic">' + tutPic(next, true) + '</span><h2 id="cue-t">' + esc(next.title) + '</h2><span class="chev" aria-hidden="true"></span></a></section>'
      : '<section class="cue line" aria-labelledby="cue-t"><h3 class="tape sech">처음 사용 완료</h3><a href="' + H('diag', 'checks') + '"><span class="gly">' + SIGN.svg(KD.s.sel) + '</span><h2 id="cue-t">기기 확인</h2><span class="chev" aria-hidden="true"></span></a>' + SIGN.note('기기에서 해 본 결과를 기기 확인에 기록') + '</section>') +
      (c0 ? '<ul class="setlist"><li><a href="' + H('dev', 'conn') + '" aria-label="' + esc('연결: 단자와 케이블 · ' + what) + '"><span class="gly">' + GICON.conn + '</span><span class="grow"><span class="rn">연결: 단자와 케이블</span></span><span class="chev" aria-hidden="true"></span></a></li></ul>' : '');
  }
  // the page of the connections was seen (V.dev draws it)
  function connSeen() { if (general() && REC.ui.conn !== '1') { REC.ui.conn = '1'; saveRec(); } }
  // v0.34.1: a setting stands as on the unit's screen, under the name of its page; footswitches and MIDI numbers as a sheet of two columns
  function quickItem(q, name) {
    var h = '', G = {}, set = /^Global/.test(q.t), two = q.t === '풋스위치로 가기' || q.t === '자주 쓰는 MIDI CC';
    if (set) {
      q.s.forEach(function (x) { // the settings of a page of the unit together, in the order of the first
        var m = /^(General|Expression Pedal) > (.+?) = (.+?)(?: \((.+)\))?$/.exec(x), k = m ? m[1] : '';
        (G[k] = G[k] || []).push(m ? '<span class="ur"><span>' + esc(m[2].replace(' > ', ' › ')) + (m[4] ? ' <span class="small mut">' + footText(m[4]) + '</span>' : '') + '</span> <b>' + esc(m[3]) + '</b></span>' : '<p class="small qi">' + lx(x) + '</p>');
      });
      h = Object.keys(G).map(function (k) { return k ? '<p class="stab">' + esc(k) + '</p><span class="uset">' + G[k].join(' ') + '</span>' : G[k].join(''); }).join('');
    }
    else if (two) h = '<dl class="kv qkv">' + q.s.map(function (x) { var m = /^(CC#[\d~]+) (.+)$/.exec(x) || /^([^:]+): (.+)$/.exec(x) || [0, '', x]; return '<dt>' + esc(m[1]) + '</dt><dd>' + footText(m[2]) + '</dd>'; }).join('') + '</dl>';
    else h = '<ul class="fx-ul">' + q.s.map(function (x) { return '<li>' + footText(x) + '</li>'; }).join('') + '</ul>';
    return '<details><summary><b>' + esc(name || q.t) + '</b></summary>' + h + '</details>';
  }
  // the footswitches a text names, as their signs: 'FS1 길게 → FS3'
  function footText(x) { return sx(x.replace(/FS(\d)\+FS(\d)/g, '{fs$1+$2}').replace(/FS(\d) 길게/g, '{fs$1:hold}').replace(/FS(\d)(?!\d)/g, '{fs$1}')); }
  // v0.31.0: one row on a phone without records, the two THR-II items in the fold (V.learn); its line names the four in short
  // (their full names took three lines at 320 px and stand right under it once it is opened)
  function quickCard() {
    if (!general()) return '<h3 class="sech">빠른 설정</h3><div class="folds">' + D.tutorials.quick.map(function (q) { return quickItem(q); }).join('') + '</div>';
    var qs = D.tutorials.quick.filter(function (q) { return !quickThr(q); });
    return '<details class="fold quick"><summary><span class="grow"><b>빠른 설정</b><span class="small mut">Global Settings · 풋스위치 · MIDI CC · 공연 전</span></span></summary>' + qs.map(function (q) { return quickItem(q); }).join('') + '</details>';
  }
  function quickThr(q) { return q.t === 'THR-II' ? 'THR-II 빠른 설정' : (q.t === '방식 A 레벨 맞추기' ? q.t : ''); }
  // moved from home in v0.24.0 to the end of the first 문제 해결 screen
  function verifyCard() {
    // the same count as the check list; all passes (diagnostics, song checks, per rig) are a second number
    var c = hwCount(), h = hwItems();
    function ln(b, t) { return '<li>' + b + '<span>' + t + '</span></li>'; }
    return '<details class="fold"><summary><b>검증 표시</b></summary><ul class="vfy">' +
      ln(SIGN.get('ok', { n: '통과 기록', bare: true }), '<b>기기 확인 ' + h.n + '/' + h.m + '</b> · 증거 ' + h.ev + '건 (사용자 기록만) · 진단·곡 확인까지 모든 통과 ' + c.n + '건') +
      ln(badge('DOCUMENT', 'b-doc'), '매뉴얼 원문과 비교 (기기 시험 아님)') + ln(badge('STATIC', 'b-doc'), '정적 검사 (소리·CPU·메뉴 판정 불가)') +
      ln(badge('DEVICE SUPPORT UNKNOWN', 'b-unk'), '모델 목록은 Prime 기준') + ln(badge('HARDWARE TEST REQUIRED', 'b-hw'), '모든 Rig·메뉴·값') + '</ul></details>';
  }

  // v0.28.0 (plan ruling 4): 합주 세트리스트 moved from home to the first 연습 screen, 장비 상태 to the first 기기 screen,
  // each whole (classes, ids env-*, data-env and their handlers as on home before)
  // v0.31.0: the start of a tempo or tuning text, up to its bracket or colon ('Eb 반음 내림 (탭 v0.3.6 기준)'); the rest stays on
  // the Rig's fold, with what the setlist adds about that tuning ('줄을 못 내리면 LEMON-DT …')
  function brief(t) { return String(t || '').split(/\s*[(:]/)[0]; }
  function tuneLong(r) {
    var x = (D.setlist || []).filter(function (q) { return q.rig === r.id; })[0], m = / · .+$/.exec((x && x.tuning) || '');
    return said(r.tuning + (m ? m[0] : ''), true);
  }
  // v0.34.1: one list of the songs: a row is its Rig, at the right end its tab (≡) and its stage (▶); the songs of the set by their
  // place, then those that only have a tab. It was two lists with the same names (합주 세트리스트, 탭 연습)
  function songList() {
    var inSet = {}, set = (D.setlist || []).filter(function (x) { return RIG[x.rig]; });
    function tabGo(r) { return '<a class="play tabgo" href="' + H('tab', r.id) + '" aria-label="' + esc(r.title + ' 탭 연습') + '">' + ICON.tab + '</a>'; }
    var rows = set.map(function (x, i) {
      var r = RIG[x.rig];
      inSet[r.id] = 1;
      return '<li><a href="' + H('rig', r.id) + '"><span class="no">' + (i + 1) + '</span><span class="grow"><span class="rn">' + esc(r.title) + '</span><span class="who"><span class="by">' + esc(r.artist) +
        (x.alt && RIG[x.alt] ? ' · <span class="nowrap">또는 ' + esc(x.alt) + '</span>' : '') + '</span>' + (/^표준/.test(x.tuning || r.tuning) ? '' : ' <span class="tuning">' + esc(brief(r.tuning)) + '</span>') + '</span></span></a>' + tabGo(r) +
        '<a class="play" href="' + H('play', r.id) + '" aria-label="' + esc(r.title + ' 연주 화면') + '">' + ICON.play + '</a></li>';
    }).join('');
    var more = D.rigs.filter(function (r) { return r.kind === 'song' && !inSet[r.id]; });
    return '<h3 class="sech" id="setl-t">합주 세트리스트</h3><ul class="setlist songs">' + rows + '</ul>' +
      (more.length ? '<h3 class="sech">탭 연습</h3><ul class="setlist songs" data-list="tab">' + more.map(function (r) {
        return '<li><a href="' + H('tab', r.id) + '"><span class="grow"><span class="rn">' + esc(r.title) + '</span><span class="who">' + esc(r.artist) + '</span></span></a>' + '<span class="play tabgo" aria-hidden="true">' + ICON.tab + '</span></li>';
      }).join('') + '</ul>' : '') + SIGN.note('표준이 아닌 튜닝만 표시') + SIGN.note('탭 연습: 채보 파일 + 음원 → 탭이 소리에 맞춰 움직임') +
      '<ul class="setlist"><li><a href="#send"><span class="gly">' + TIC.send + '</span><span class="grow"><span class="rn">입력표</span></span><span class="chev" aria-hidden="true"></span></a></li></ul>';
  }
  function envCard(open) {
    var e = REC.env;
    function sel(id, label, opts) {
      return '<div class="field"><label for="env-' + id + '">' + esc(label) + '</label><select id="env-' + id + '" data-env="' + id + '">' +
        opts.map(function (o) { return '<option' + ((e[id] || opts[0]) === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
    }
    function envLine(x) {
      var k = [['fw', 'Flex Prime'], ['thr', 'THR-II'], ['circle', '원형 표식'], ['hp', 'Britz']].filter(function (q) { return !x[q[0]] || x[q[0]] === '미확인'; }).length + (x.thrFw ? 0 : 1);
      return [x.fw && x.fw !== '미확인' ? 'FW ' + x.fw : '', x.thr && x.thr !== '미확인' ? x.thr : '', x.conn ? x.conn.replace(/\s*\(.*\)/, '') : '방식 A'].filter(Boolean).join(' · ') + (k ? ' · 미확인 ' + k : '');
    }
    return '<details class="fold envc" id="envc"' + (open ? ' open' : '') + '><summary><span class="grow"><b>장비 상태</b><span class="small mut">' + esc(envLine(e)) + '</span></span></summary><p class="small mut">모르는 항목은 미확인 · 저장 위치 ' + esc(storeWhere()) + '</p>' +
      sel('fw', 'Flex Prime 펌웨어 (Global Settings > Info)', FW) +
      // v0.23.2 (U01): the unit's switch settings as the person read them on it; the stage's switch advice follows these
      sel('fsFn', 'Footswitch Function (Global Settings)', ['미확인', 'On Release', 'On Press']) +
      sel('fs2', 'FS2 길게', ['미확인'].concat(Object.keys(F2).map(function (k) { return F2[k]; }))) +
      sel('fs3', 'FS3 길게', ['미확인'].concat(Object.keys(F3).map(function (k) { return F3[k]; }))) +
      '<p class="small mut">스위치 세 칸: 연주 안내 기준 · 미확인이면 Rig 설계값</p>' +
      sel('thr', 'THR-II 기종', ['미확인', 'THR10II', 'THR10II Wireless', 'THR30II Wireless']) +
      '<div class="field"><label for="env-thrFw">THR-II 펌웨어 (확인 방법 H-22)</label><input id="env-thrFw" data-env="thrFw" value="' + esc(e.thrFw || '') + '" placeholder="예: 1.50"><span class="small mut">누르지 말 것: TAP+USER MEMORY 1(업데이트 모드) · USER MEMORY 1+3+5(초기화)</span></div>' +
      sel('circle', 'Wireless 하부 원형 표식', ['미확인', '있음', '없음', '해당 없음']) +
      sel('conn', '연결 방식', ['방식 A (PHONES → AUX)', '방식 B', '방식 C (1/4" → INPUT)', '미정']) +
      sel('hp', 'Britz ANC1000XL3 유선 입력 (H-25)', ['미확인', '됨', '안 됨 (마이크 전용)']) + '</details>';
  }
  // v0.28.0 final review: the THR-II safety banner, on home and on the 기기 tab where 장비 상태 is picked
  function safetyBanner() {
    var e = REC.env, wl = (e.thr || '').indexOf('Wireless') >= 0;
    if (wl && e.circle === '없음') return '<div class="banner red">THR-II 안전 공지 대상 (원형 표식 없는 Wireless). 본체 펌웨어 업데이트 1순위. ' + linkify('06 문서') + '</div>';
    if (wl && (e.circle || '미확인') === '미확인') return '<div class="banner">THR-II Wireless 하부 원형 표식 확인 필요 (2020 안전 공지, H-26)</div>';
    return '';
  }
  // v0.30.0: the checks to do first, not passed yet, in two groups: those the remote waits for and the person's own gear.
  // The check list opens on them; home counts them. [{t: the group's name, items: ids}]
  function chkFirst() {
    return [['리모컨', ['H-16', 'H-41', 'H-42', 'H-43', 'H-44', 'H-45']], ['내 장비', ['H-01', 'H-22', 'H-26', 'H-25', 'H-20']]].map(function (g, i) {
      return { t: g[0], items: g[1].filter(function (id) { return CHECK[id] && !(REC.chk[id] && REC.chk[id].st === 'pass'); }), fold: i > 0 && general() };
    });
  }
  // how many of them 홈 and 기기 ask for (v0.31.0: without the folded group)
  function chkPend() { return chkFirst().reduce(function (n, g) { return g.fold ? n : n + g.items.length; }, 0); }
  // a Rig as one object: its name, its chain in the start Scene, its Scenes, 연주 시작 and 가상 기기. Not a card: it stands on the ground
  function rigObj(r, label, pri, tab) { // tab: 탭 연습 beside 연주 시작 (it was the last thing opened)
    var hs = sceneByName(r, r.savedScene);
    return '<section class="hero nowrig" aria-labelledby="nowrig-t"><h3 class="sech" id="nowrig-t">' + label + mark('설계') + '</h3>' +
      '<a class="obj" href="' + H('rig', r.id) + '"><b>' + esc(r.title) + '</b><span>' + esc(r.artist || '범용 Rig') + '</span><span class="chev" aria-hidden="true"></span></a>' + rigChain(r, hs) + sceneCards(r, hs) +
      '<div class="row"><a class="btn' + (pri ? ' pri' : '') + '" href="' + H('play', r.id) + '">' + ICON.play + '연주 시작</a>' + (tab ? '<a class="btn" href="' + H('tab', r.id) + '">' + ICON.tab + '탭 연습</a>' : '') + '<a class="btn ghost" href="' + H('dev', r.id) + '" aria-label="가상 기기 열기">' + SIGN.unit('pretend', { mute: true }) + '가상 기기</a></div>' +
      SIGN.note('Scene 단추: 설계에서 고름 · 기기 Scene은 그대로') + '</section>';
  }
  // the drawing of the unit as the door of 가상 기기
  function devDoor() {
    return '<a class="devdoor" href="#dev">' + SIGN.device({}, { big: true, name: '조작 실습 · 화면 · 풋스위치 · 노브 눌러 보기' }) + '<span class="cap"><h3>가상 기기' + mark('가상') + '</h3><span class="chev" aria-hidden="true"></span></span></a>';
  }
  V.home = function () {
    var safety = safetyBanner(), pend = chkPend(), gen = general();
    if (location.hash === '#home--text' && !UI.still) setTimeout(homeText, 0);
    // v0.31.0: hr the Rig of 합주 준비; cr the last song opened, on a phone without records the example (in the fold)
    var hr = homeRig(), cr = gen ? exRig() : hr;
    // v0.34.1: 홈 begins with what was opened last (last), from the first session on; when that is the Rig cr itself, its stage or its
    // tab, cr is it. 처음 설정 never leads: Safari may forget a page's storage, and what a phone remembers of a first visit with it
    var own = songSeen() || coreOn(), last = lastOf(REC.ui.last), same = !gen && last && last.go.split('--')[1] === cr.id && /^#(rig|play|tab)/.test(last.go);
    // 장비 상태 entries carry their change time in REC.ts ('env.<field>'): the newest is the last time the person read the unit
    var seen = Object.keys(REC.ts).filter(function (k) { var f = k.slice(4), v = REC.env[f]; return k.indexOf('env.') === 0 && f !== 'conn' && v && v !== '미확인'; })
      .map(function (k) { return REC.ts[k]; }).sort().pop() || '';
    var chk = '내 마지막 확인: ' + (seen ? localDay(seen) : '없음'), day = seen ? '<span class="who">' + SIGN.proof('ok', { mute: true }) + esc(localDay(seen)) + '</span>' : '';
    var real = '<section class="rempart" aria-labelledby="real-t"><h3 class="sech" id="real-t">기기 조작' + mark('실제 기기') + '</h3>' + (UI.remGo ? '<p class="small remgoing" role="status">' + esc(UI.remGo) + '</p>' : '') +
      remoteRow(false, true) + (gen || pend ? '<ul class="list">' + (gen ? '<li><a href="#remote--setup"><span class="grow"><b>처음 설정</b></span><span class="chev" aria-hidden="true"></span></a></li>' : '') +
      (pend ? '<li><a href="' + H('diag', 'checks') + '" aria-label="' + esc('먼저 확인할 것 ' + pend + ' · ' + chk) + '"><span class="grow"><b>먼저 확인할 것</b>' + day + '</span><span class="n">' + pend + '</span><span class="chev" aria-hidden="true"></span></a></li>' : '') + '</ul>' : '') +
      (pend ? '' : '<p class="small mut">' + esc(chk) + '</p>') + SIGN.note('기기 조작은 리모컨에서만 · 이 앱은 기기 상태를 읽지 못함') + '</section>';
    var cont = last && !same ? '<section class="cont" aria-labelledby="cont-t"><h3 class="sech" id="cont-t">이어서</h3><a class="' + (last.big ? 'big' : '') + '" href="' + last.go + '">' + (last.big ? '' : last.pic) +
      '<span class="grow"><b>' + esc(last.t) + '</b><span class="who">' + esc(last.k + (last.s ? ' · ' + last.s : '')) + '</span></span><span class="chev" aria-hidden="true"></span>' + (last.big ? '<span class="pic">' + last.pic + '</span>' : '') + '</a></section>' : '';
    // the unit itself opens 홈 while there is nothing to go on with; it is then the door of 가상 기기
    var pic = !cont && gen ? devDoor() : '';
    // an example Rig is nothing to go on with: it stands under the remote
    var rig = rigObj(cr, same ? '이어서' : gen || !own ? '예시 Rig' : !songSeen() ? '범용 Rig' : cont ? '최근 곡' : '이어서', false, same && /^#tab/.test(last.go));
    // v0.31.0: the two tasks that are no tab's name. v0.34.1: rows; what each is about is its signs
    var G = [['합주 준비', H('rig', hr.id, 'pedal'), GICON.scene, SIGN.get('lvl') + SIGN.get('pedal', { n: '볼륨 페달' }), homeName(hr)]].concat(pic ? [] : [['가상 기기', '#dev', GICON.fs, SIGN.unit('pretend', { n: gen ? '조작 실습' : '실습용 · 기기 아님', bare: true })]]);
    var goals = '<nav class="goals" aria-label="작업"><h3 class="sech">작업</h3>' + G.map(function (g) { return '<a href="' + g[1] + '"><span class="gly">' + g[2] + '</span><span class="gt"><b>' + esc(g[0]) + '</b>' + (g[4] ? ' <span class="who">' + esc(g[4]) + '</span>' : '') + '</span><span class="ends">' + g[3] + '</span><span class="chev" aria-hidden="true"></span></a>'; }).join('') + '</nav>';
    function ho(n, h) { return h ? '<div class="ho" style="order:' + n + '">' + h + '</div>' : ''; }
    // on wide screens the second column holds the tasks
    return '<h2 class="vh">Flex Prime 운용 매뉴얼<span class="mut">공식 매뉴얼 v5.2.0 기준</span></h2>' + SIGN.note('Flex Prime 운용 매뉴얼 · 공식 매뉴얼 v5.2.0 기준') +
      '<div class="hgrid"><div class="hc">' + ho(1, safety) + ho(2, cont || pic || (own ? rig : '')) + ho(3, real) + (!gen && (cont || !own) ? ho(4, rig) : '') + '</div>' +
      '<div class="hc">' + ho(5, goals) + (gen ? ho(6, mineFold('home', '예시 Rig ' + cr.title, rig)) : '') + '</div></div>' +
      '<div class="zrow"><div class="seg zsel" role="group" aria-label="글자 크기">' + UIZ.map(function (z) { return '<button type="button" data-uiz="' + z[0] + '" aria-pressed="' + (uizNow() === z[0]) + '" aria-label="글자 ' + z[1] + '" style="--g:' + z[0] + '">가</button>'; }).join('') + '</div>' +
      '<button type="button" class="btn" data-zoom="1" aria-pressed="' + zoomOk() + '" aria-label="두 손가락 확대 허용">' + SIGN.svg('M9.5 14.5 4 20M4 15.5V20h4.5M14.5 9.5 20 4M15.5 4H20v4.5') + '확대</button><span class="small mut" data-zoomnote="1" role="status"></span></div>' +
      SIGN.note('두 손가락 확대: 끄면 앱처럼 고정 · 켜면 브라우저 확대') + offLine();
  };
  // v0.30.0: #home--text (a search for 글자 크기 or 확대) opens home at 글자 크기 and 두 손가락 확대; after route()'s own scroll
  function homeText() {
    var z = $('#view .zsel');
    if (z && location.hash === '#home--text') z.scrollIntoView({ block: 'center' });
  }

  // ------------------------------------------------------------ tone (v0.24.0): 톤 만들기 hub
  // two sources kept apart in words: what the app designs (files, never sent to the unit) and what the remote applies
  // v0.34.1: the Rig in use stands once, above what is done with it; the rest are rows with their sign
  V.tone = function () {
    var r = homeRig();
    function row(x) {
      return '<li><a href="' + x[1] + '"' + (x[3] ? ' aria-label="' + esc(x[0] + ' · ' + x[3]) + '"' : '') + '><span class="gly">' + x[2] + '</span><span class="grow"><span class="rn">' + esc(x[0]) + '</span></span>' + (x[4] || '') + '<span class="chev" aria-hidden="true"></span></a></li>';
    }
    // v0.28.0 (plan ruling 2): the 설계 tab's first screen carries the tab's name
    return '<h2>설계</h2>' + SIGN.note('설계는 앱에서 · 기기 편집은 리모컨에서') + SIGN.note('앱에서 기기로 자동 전송 없음 · 리모컨이 기기에 지금 열린 Rig를 읽고 누른 것만 전송') +
      '<section class="hero top"><h3 class="sech">앱에서 설계' + SIGN.proof('own', { bare: true, cls: 'badge', at: ' data-mark="1"' }) + '</h3><a class="obj" href="' + H('rig', r.id) + '"><b>' + esc(homeName(r)) + '</b><span>' + esc(r.kind === 'song' ? r.artist : r.title) + '</span><span class="chev" aria-hidden="true"></span></a>' + rigChain(r, sceneByName(r, r.savedScene)) +
      '<ul class="setlist">' + row(['원곡과 비교', H('rig', r.id, 'compare'), TIC.cmp, '원곡 기타 파일과 내 녹음']) + row(['음량 맞추기', H('rig', r.id, 'level'), TIC.lvl, 'Scene별 음량 목표 · 내 기록']) + '</ul></section>' +
      '<h3 class="sech">Rig</h3><ul class="setlist">' + row(['곡 Rig 목록', '#rig', TIC.list, '곡별 · 범용 Rig 설계', '<span class="n">' + D.rigs.length + '</span>']) +
      row(['AI 톤', '#ai', TIC.ai, 'AI에게 설계 부탁 → 검사 → 기기용 .rig 저장', '<span class="n">.rig</span>']) + row(['입력표 · .rig', '#send', TIC.send, '블록 · Scene · 값']) + '</ul>' +
      remoteHead('기기에서 열린 Rig 편집') + remoteRow();
  };
  // the signs of the rows of 설계: two waves over each other, bars of a level, a list, a wish in words, the arrow out
  var TIC = {
    wav: SIGN.svg('M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3'), mic: SIGN.svg('M12 3.5a3 3 0 0 1 3 3V12a3 3 0 0 1-6 0V6.5a3 3 0 0 1 3-3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3'),
    cmp: SIGN.svg('M3 9c1.5-3 3-3 4.5 0s3 3 4.5 0 3-3 4.5 0 3 3 4.5 0M3 16c1.5-3 3-3 4.5 0s3 3 4.5 0 3-3 4.5 0 3 3 4.5 0'),
    lvl: SIGN.svg('M6 19v-6M12 19V9M18 19V5'), list: SIGN.svg(KD.s.rig), ai: SIGN.svg('M4.5 5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V17h-2A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5zM7.5 9.2h9M7.5 12.8h5'),
    send: SIGN.svg('M12 15V3.5M7.5 8 12 3.5 16.5 8M4.5 14v5.5h15V14')
  };

  // ---------------------------------------------------------- learn
  var CATS = D.tutorials.categories;
  V.learn = function (p) {
    if (p[0] === 'tut') return tutView(p[1]);
    if (p[0] === 'effects') return effectsView(p[1] || '');
    if (p[0] === 'model') return modelView(p[1]);
    if (p[0] === 'compare') return compareView();
    if (p[0] === 'tones') return tonesView(p[1]);
    if (p[0] === 'tone' && p[1]) return toneView(p[1]);
    if (p[0] === 'map') return mapView();
    if (p[0] === 'fb') return fbView();
    if (p[0] === 'rhythm') return rhView();
    if (p[0] === 'theory') return p[1] ? thLesson(p[1]) : thList();
    if (p[0] === 'sound') return soundView();
    if (p[0] === 'fx') return p[1] === 'chain' ? fxChainView() : (p[1] === 'lab' ? tlView() : (p[1] ? fxLesson(p[1]) : fxList()));
    // v0.31.0: on a phone without records #learn is the hub (learnHub), #learn--first the 처음 사용 list; with records both are
    // the first screen of v0.30.0
    if (!p[0] && general()) return learnHub();
    var cat = p[0] || 'first', full = cat === 'first' && !general();
    var seg = seglearn(cat);
    // v0.31.0: a row is the title and what it is; the number (F01) is on the tutorial's own screen and in 찾기
    // v0.34.1: its sign and its name; what it is about is in the row's name and the first line of the lesson
    var items = (cat === 'first' ? firstTuts() : D.tutorials.tutorials.filter(function (t) { return t.cat === cat; })).map(tutRow).join('');
    var extra = cat === 'tone' ? '<li><a href="#learn--tones" aria-label="음색 레시피 ' + D.tones.tones.length + '종 · 클린 · 드라이브 · 리드/특수"><span class="gly">' + SIGN.svg(KD.s.eq) + '</span><span class="grow"><b>음색 레시피</b></span><span class="n">' + D.tones.tones.length + '</span><span class="chev" aria-hidden="true"></span></a></li>' : '';
    if (cat === 'advanced') extra = '<li><a href="#learn--sound"><span class="gly">' + GICON.xfer + '</span><span class="grow"><b>소리 · 파일</b><span class="small mut">Practice Tool · NAM · Clone · IR · USB</span></span><span class="chev" aria-hidden="true"></span></a></li>';
    // v0.24.0: the first 레슨 screen starts with the next first-use step and the quick settings (were on home)
    // v0.28.0 (design-v0280 4): the first screen is the 배우기 tab: the virtual device (practice, not the unit), then 레슨
    // v0.34.1: its nine parts stand as names with their sign (learnGrid) instead of a strip with five of them off the screen
    return (full ? '<h2>배우기</h2>' + devDoor() + nextCue() + learnGrid() + quickCard() + '<h3 class="sech">처음 사용</h3>' : '<h2>레슨</h2>' + seg) +
      '<ul class="list">' + extra + items + '</ul>' + (cat === 'first' && !full ? learnMine(false) : '');
  };
  // what a tutorial is about, as a sign
  var TUTI = {
    F01: GICON.conn, F02: SIGN.svg('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4M9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4'), F03: SIGN.svg('M12 21v-6M7.5 3v6a4.5 4.5 0 0 0 9 0V3'),
    F04: SIGN.svg('M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM12 8v8M8 12h8'), F05: SIGN.svg('M3 12h7M7 8.5l3.5 3.5L7 15.5M14 12h7M18 8.5l3.5 3.5-3.5 3.5M12 5v14'), F06: SVGI0('M4 3h10l3 3v11H4zM7 3v4h6V3M7 17v-5h7v5'),
    F07: GICON.scene, F08: SIGN.svg('M4 6h.01M8 6h12M4 12h.01M8 12h12M4 18h.01M8 18h12'), F09: SIGN.svg(KD.s.sel), T01: SIGN.svg('M4 7h4v4H4zM10 7h4v4h-4zM16 7h4v4h-4zM4 14h4v4H4zM10 14h4v4h-4zM16 14h4v4h-4z'),
    T02: SIGN.svg(KD.s.amp), T03: GICON.pedal, T04: SIGN.svg('M9 4h6l3.5 16h-13zM12 14l5.5-7M7 15h10'), T05: SIGN.svg('M3 12h3l3-5h6l3 5h3M6 12l3 5h6l3-5'), T06: SIGN.svg(KD.s.eq), T07: GICON.fs, T08: SIGN.svg(KD.s.reverb),
    G01: SIGN.svg('M5 19V13M9.7 19V9M14.3 19v-7M19 19V5'), G02: SIGN.svg('M3 17c3 0 3.5-9 6.5-9s3 5 5.5 5 3-2 6-2'), G03: SIGN.svg('M3 12h18M5 9h4v6H5zM11 9h4v6h-4zM17 9h4v6h-4z'), A01: SIGN.svg('M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5zM11 17.5h2'),
    A02: GICON.xfer, A03: SIGN.svg('M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14'), A04: SIGN.svg('M5 12a7 7 0 0 1 14 0M5 12v4M19 12v4M9 12a3 3 0 0 1 6 0v7M9 12v7')
  };
  function SVGI0(d) { return '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="' + d + '"/></svg>'; }
  function tutRow(t) {
    var r = REC.tut[t.id], st = r && ({ done: '완료', skip: '해당 없음', fail: '실패' }[r.st] || r.st);
    return '<li><a href="' + H('learn', 'tut', t.id) + '" aria-label="' + esc(t.title + ' · ' + t.what + (st ? ' · ' + st : '')) + '"><span class="gly">' + (TUTI[t.id] || GICON.fs) + '</span><span class="grow"><b>' + dot(t.title.replace(/ \((?:전 Rig 공통|방식 A)\)$/, '')) + '</b></span>' +
      (st ? badge(st, { done: 'b-ok', skip: 'b-doc' }[r.st] || 'b-warn') : '') + '<span class="chev" aria-hidden="true"></span></a></li>';
  }
  // the fold of 배우기: the THR-II and 6번 현 steps; quick: with their two 빠른 설정 items
  function learnMine(quick) {
    var qs = quick ? D.tutorials.quick.filter(quickThr) : [];
    return mineFold('learn', 'THR-II 연결 · 6번 현 진단 기록', '<ul class="list">' + [['F01', 'THR-II 연결'], ['F09', '6번 현 진단 기록']].map(function (x) {
      return '<li><a href="' + H('learn', 'tut', x[0]) + '"><span class="grow">' + x[1] + '</span><span class="chev" aria-hidden="true"></span></a></li>';
    }).join('') + '</ul>' + qs.map(function (q) { return quickItem(q, quickThr(q)); }).join(''));
  }
  // v0.31.0: 배우기 of a phone without records: the next step, then every part of 레슨 as a row (5 of the strip's 9 were off the
  // screen's side), 빠른 설정 one row
  // v0.34.1: the drawing of the unit is the door of 가상 기기, the parts are names with their sign in two columns
  function learnHub() { return '<h2>배우기</h2>' + devDoor() + nextCue() + learnGrid() + quickCard() + learnMine(true); }
  function learnGrid() {
    var f = firstTuts();
    return '<h3 class="sech">레슨</h3><ul class="picks parts">' + learnParts().map(function (x) {
      return '<li><a href="' + x[1] + '"><span class="gly">' + LIC[x[1]] + '</span><span>' + dot(x[2] || x[0]) + (x[1] === '#learn--first' ? ' <span class="n">' + f.filter(tutPast).length + '/' + f.length + '</span>' : '') + '</span></a></li>';
    }).join('') + '</ul>';
  }
  var LIC = {
    '#learn--theory': SIGN.svg('M9.5 18V6l9-2v12M9.5 10l9-2M7 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5M16 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5'),
    '#learn--first': SIGN.svg('M4.5 20V4M4.5 5h12l-2.5 4 2.5 4h-12'), '#learn--feature': GICON.fs, '#learn--tone': SIGN.svg(KD.s.eq), '#learn--advanced': GICON.cloud, '#learn--fx': SIGN.svg(KD.s.drive), '#learn--effects': SIGN.svg('M4 5.5h6v6H4zM14 5.5h6v6h-6zM4 14.5h6v6H4zM14 14.5h6v6h-6z'),
    '#learn--fb': SIGN.svg('M4 5h16M4 10h16M4 15h16M4 20h16M9 5v15M15 5v15M12 12.5h.01M6.5 7.5h.01'), '#learn--rhythm': SIGN.svg('M7 4v15M3.5 15.5 7 19l3.5-3.5M17 20V5M13.5 8.5 17 5l3.5 3.5'), '#learn--map': SIGN.svg('M9 4.5 3.5 7v13L9 17.5l6 2.5 5.5-2.5v-13L15 7zM9 4.5v13M15 7v13')
  };
  // the ten parts of 레슨: [the strip's word, its address, the hub's word when it is another]
  function learnParts() {
    return [['기타 이론', '#learn--theory']].concat(D.tutorials.order.map(function (c) { return [CATS[c], H('learn', c), c === 'first' ? '처음 사용' : '']; })).concat([['이펙터 학습', '#learn--fx'], ['이펙터 사전', '#learn--effects'], ['지판', '#learn--fb'], ['리듬', '#learn--rhythm'], ['매뉴얼 지도', '#learn--map']]);
  }

  function seglearn(cat) {
    return '<div class="seg" role="group" aria-label="분류">' + learnParts().map(function (x) {
      return '<button type="button" data-go="' + x[1] + '" aria-pressed="' + (x[1] === H('learn', cat)) + '">' + esc(x[0]) + '</button>';
    }).join('') + '</div>';
  }
  // ------------------------------------------------------------ manual map (S01 v5.2.0 contents → where to learn it here)
  // [section, manual title, what it is, [[label, route or 'doc:<anchor of 07>' or 'doc<NN>:<anchor>']...], status, note]
  // Status: dev = the virtual device does it the manual's way; part = the main steps only (note says what is left out);
  // viz = a picture or table explains it (not a device action); doc = 07 document / tutorial only; none = not here.
  var MAN = [
    ['2.0', 'Setup', '연결 구성 · 출력 레벨 Amp/Line', [['연결 탭', '#dev--conn'], ['F01', '#learn--tut--F01'], ['07 5장', 'doc:5-입력출력전역-설정']], 'viz', '포트 지도와 소리 끊김 추적 (기기 연결 자체는 실기)'],
    ['3.1', 'Top Panel', '윗면: 화면 · MAIN · 엔코더 · 풋스위치 · LED · 페달', [['가상 기기', '#dev']], 'dev', ''],
    ['3.2', 'Rear Panel', '뒷면 단자 11개', [['연결 탭', '#dev--conn']], 'viz', '단자별 방향·케이블·주의'],
    ['4.1.1', 'Main Screen: Overview', '메인 화면 구성', [['가상 기기', '#dev']], 'dev', 'CPU 미터는 예측하지 않음 (S-02)'],
    ['4.1.2', 'Basic Operations', '탭 · 두 번 탭 · 끌기 · Rig 이름', [['실습 P02', '#dev--task--P02'], ['07 2장', 'doc:2-rig-관리']], 'dev', '끌기는 "길게 → 칸 탭"으로 대신'],
    ['4.1.3', 'Reverb/Delay Tail Spillover', 'TAIL과 블록 Tails', [['원리 TAIL', '#dev--lab--tail'], ['실습 P04', '#dev--task--P04'], ['T08', '#learn--tut--T08']], 'dev', '두 설정이 섞인 조합은 H-38'],
    ['4.1.4', 'Amp/Cab Doubling', 'X2: Stereo-Doubling · Switch-Doubling', [['실습 P07', '#dev--task--P07'], ['T02', '#learn--tut--T02'], ['07 3장', 'doc:3-블록-공통']], 'dev', ''],
    ['4.2', 'Menu Screen', '메뉴 화면', [['가상 기기', '#dev']], 'part', 'Drum Machine·Practice Tool·Hands-Free는 열기·나가기만'],
    ['4.3.1', 'Creating a New Rig', '새 Rig · 블록 추가', [['실습 P03', '#dev--task--P03'], ['F04', '#learn--tut--F04']], 'dev', ''],
    ['4.3.2', 'Signal Path', '신호 경로 5종 · Path Mix', [['기기 신호 흐름', '#dev'], ['실습 P04', '#dev--task--P04'], ['T05', '#learn--tut--T05'], ['07 4장', 'doc:4-신호-경로와-스테레오']], 'dev', '경로를 바꿀 때 블록 자리는 H-37'],
    ['4.3.3', 'Stereo vs. Mono', '스테레오 판정', [['기기 OUT · 신호 흐름', '#dev'], ['09 2장', 'doc09:2-모노스테레오-판정-공식-s01-433']], 'part', '규칙은 공식, 블록이 스테레오인지는 이름으로 추정'],
    ['4.3.4', 'Saving a Rig', '저장 · * 표시 · 확인 창', [['실습 P03', '#dev--task--P03'], ['실습 P10', '#dev--task--P10'], ['F06', '#learn--tut--F06']], 'dev', ''],
    ['4.3.5', 'Renaming a Rig', '이름 바꾸기', [['가상 기기', '#dev']], 'dev', 'Rig 이름 두 번 탭'],
    ['4.3.6', 'Deleting a Rig', 'Rig 삭제', [['가상 기기', '#dev']], 'dev', 'Rig 목록 휴지통 (가상 목록에서만)'],
    ['4.4.1', 'Adjusting Settings: Overview', '블록 설정 · Advanced Block Edit', [['가상 기기', '#dev'], ['T06', '#learn--tut--T06']], 'dev', ''],
    ['4.4.2', 'Parameters', '블록 · Input · Output · Mix 파라미터', [['이펙터 사전', '#learn--effects'], ['07 3장', 'doc:3-블록-공통']], 'part', '범위는 모델 DB, 기기의 기본값은 미확인'],
    ['4.4.3', 'Saving a Block Preset', '블록 프리셋 저장', [['가상 기기', '#dev'], ['07 3장', 'doc:3-블록-공통']], 'dev', ''],
    ['4.5', 'Footswitch Modes', 'Stomp · Rig · Hybrid · Setlist', [['실습 P05', '#dev--task--P05'], ['T07', '#learn--tut--T07'], ['07 6.1', 'doc:61-모드-전환-fs1-길게-누른-뒤']], 'dev', ''],
    ['4.6', 'Hardware Assign', 'Rig 색 · Tempo · MIDI PROG · MIDI SEND', [['실습 P01', '#dev--task--P01'], ['07 6.3', 'doc:63-hardware-assign']], 'part', 'MIDI SEND 설정 화면은 없음 (MIDI 원리에 흐름 그림)'],
    ['4.6.1', 'Footswitches', '풋스위치 할당 · Latch · Momnt · Bank A/B', [['실습 P14', '#dev--task--P14'], ['실습 P07', '#dev--task--P07'], ['T01', '#learn--tut--T01'], ['07 6.3', 'doc:63-hardware-assign']], 'dev', ''],
    ['4.6.2', 'Scenes', 'On · Off · No Change · 상태 2 · Doubling/Path', [['실습 P06', '#dev--task--P06'], ['F07', '#learn--tut--F07'], ['07 6.4', 'doc:64-scene'], ['15 문서', 'doc15:']], 'part', 'Scene의 Preset 칸·MIDI OUT 칸은 생략'],
    ['4.6.3', 'Expression Pedal', 'Classic · Advanced · Auto-Engage · RANGE · 토 스위치', [['실습 P08', '#dev--task--P08'], ['실습 P12', '#dev--task--P12'], ['원리 피치', '#dev--lab--pitch'], ['T03', '#learn--tut--T03'], ['07 6.3', 'doc:63-hardware-assign'], ['16 문서', 'doc16:']], 'dev', 'Auto-Engage 켜짐 조건 X-02'],
    ['4.6.4', 'MIDI Out Messages', 'Rig 로드 · Scene · 풋스위치에서 MIDI 최대 5개', [['원리 MIDI', '#dev--lab--midi'], ['07 8장', 'doc:8-midi']], 'viz', '보내는 흐름 그림만'],
    ['4.7', 'Hands-Free Mode', '풋스위치로 화면 조작', [['가상 기기', '#dev']], 'part', '들어가기·나가기만'],
    ['4.8', 'File Browser', '파일 브라우저', [['07 10장', 'doc:10-무선usb파일'], ['22 문서', 'doc22:']], 'doc', ''],
    ['4.9', 'Setlists', '셋리스트 · 빈 칸', [['실습 P13', '#dev--task--P13'], ['F08', '#learn--tut--F08']], 'dev', ''],
    ['4.10', 'Drum Machine', '드럼 머신', [['07 9장', 'doc:9-연습유틸리티']], 'doc', '가상 기기는 화면 이름만'],
    ['4.11', 'Looper', '루퍼', [['실습 P11', '#dev--task--P11'], ['07 9장', 'doc:9-연습유틸리티']], 'dev', ''],
    ['4.12', 'Metronome', '메트로놈', [['07 9장', 'doc:9-연습유틸리티'], ['원리 템포', '#dev--lab--tempo']], 'doc', ''],
    ['4.13', 'Tuner', '튜너', [['실습 P11', '#dev--task--P11'], ['F03', '#learn--tut--F03']], 'dev', '들어간 직후 Mute 여부 H-19'],
    ['4.14', 'Practice Tool', '연습 도구', [['07 9장', 'doc:9-연습유틸리티']], 'doc', '가상 기기는 화면 이름만'],
    ['4.15', 'USB: Files · Recording · Reamping', 'USB 파일 옮기기 · 녹음 · 리앰핑', [['A02', '#learn--tut--A02'], ['07 10장', 'doc:10-무선usb파일']], 'doc', ''],
    ['4.16', 'Lock Screen', '화면 잠금', [['가상 기기', '#dev']], 'dev', 'FS1 길게 → FS3 → FS1 길게'],
    ['4.17', 'HeadRush Cloud · TONE3000', '클라우드 · TONE3000', [['07 7장', 'doc:7-nam--tone3000--cloud'], ['A04', '#learn--tut--A04']], 'doc', ''],
    ['4.18', 'Global EQ', '전체 EQ', [['07 5장', 'doc:5-입력출력전역-설정'], ['원리 EQ', '#dev--lab--eq']], 'doc', 'EQ 곡선 원리는 개념 그림'],
    ['4.19.1', 'Global Settings: General', 'Footswitch Function · FS2/FS3 길게 · Confirm Unsaved', [['기기 메뉴', '#dev'], ['F02', '#learn--tut--F02']], 'part', '밝기 등 나머지 항목은 07 5장'],
    ['4.19.2', 'Global Settings: Audio', '출력 레벨 · FX Loop', [['07 5장', 'doc:5-입력출력전역-설정'], ['F02', '#learn--tut--F02']], 'doc', ''],
    ['4.19.3', 'Bluetooth · Wi-Fi (4.19.4)', '블루투스 · 와이파이', [['07 10장', 'doc:10-무선usb파일']], 'doc', ''],
    ['4.19.5', 'HeadRush Remote', '리모트', [['A01', '#learn--tut--A01'], ['07 10장', 'doc:10-무선usb파일']], 'doc', ''],
    ['4.19.6', 'Activations', '활성화 (드럼 키트 등 다운로드)', [['07 9장', 'doc:9-연습유틸리티']], 'doc', ''],
    ['4.19.7', 'USB Audio', 'USB 오디오', [['07 10장', 'doc:10-무선usb파일']], 'doc', '쓰면 잔향 이어짐이 안 됨 (원리 TAIL)'],
    ['4.19.8', 'MIDI Settings', 'MIDI 채널 · Prog Change · Clock', [['원리 MIDI', '#dev--lab--midi'], ['17 문서', 'doc17:']], 'viz', ''],
    ['4.19.9', 'Expression Pedal Settings', '캘리브레이션 · 볼륨 0 %에서 튜너', [['실습 P09', '#dev--task--P09'], ['16 문서', 'doc16:']], 'part', '캘리브레이션은 문서만'],
    ['4.19.10', 'Info', '펌웨어 확인', [['A03', '#learn--tut--A03'], ['기기 > 장비 상태', '#diag--env']], 'doc', ''],
    ['4.20', 'Clock', '시계', [['07 5장', 'doc:5-입력출력전역-설정']], 'doc', ''],
    ['4.21', 'External MIDI Control', '받는 CC 85개 · 값의 뜻', [['원리 MIDI', '#dev--lab--midi'], ['17 문서', 'doc17:']], 'dev', 'Scene 번호 대응 H-11'],
    ['4.22', 'Remote Editor Web UI', '웹 리모트 편집기', [['A01', '#learn--tut--A01'], ['07 10장', 'doc:10-무선usb파일']], 'doc', ''],
    ['5.1', 'Technical Specifications', '사양', [['07 10장', 'doc:10-무선usb파일']], 'doc', 'USB-A 표기 차이는 07 11.1']
  ];
  var MSTAT = { dev: ['기기 모형', 'b-ok', '가상 기기에서 매뉴얼 절차대로 눌러 볼 수 있음'], part: ['일부 모형', 'b-warn', '주요 동작만 · 비고에 빠진 것'], viz: ['그림·실험', 'b-doc', '원리 그림·표로 설명 (기기 동작 아님)'], doc: ['문서', 'b-unk', '07 문서 표·튜토리얼로'], none: ['미반영', 'b-hw', '이 앱에 없음 · 매뉴얼 원문'] };
  function manLink(l) {
    var m = /^doc(\d{2})?:(.*)$/.exec(l[1]);
    if (!m) return '<a href="' + l[1] + '">' + esc(l[0]) + '</a>';
    var d = DOCK[m[1] || '07'];
    return d ? '<a ' + docHref(d.file, m[2]) + '>' + esc(l[0]) + '</a>' : esc(l[0]);
  }
  // S01 section → the 07 section it is summarised in (evTag links there)
  function s01Anchor(ref) {
    // the section itself, else its parent (4.6.3 -> 4.6), the first map row that names a 07 section
    var m = /^S01 ([0-9.]+)/.exec(ref || ''), parts, k, i, d;
    if (!m) return '';
    parts = m[1].split('.');
    for (k = parts.length; k > 0; k--) {
      var sec = parts.slice(0, k).join('.');
      for (i = 0; i < MAN.length; i++) {
        if (MAN[i][0] !== sec && MAN[i][0] !== sec + '.0') continue;
        d = MAN[i][3].filter(function (l) { return /^doc:/.test(l[1]); })[0];
        if (d) return d[1].slice(4);
      }
    }
    return '';
  }
  var MANCH = [['2', '설치 · 외관', /^[23]\./], ['4.1', '화면 · Rig · 블록 (4.1~4.4)', /^4\.[1-4](\.|$)/], ['4.5', '풋스위치 · Hardware Assign (4.5~4.6)', /^4\.[56](\.|$)/], ['4.7', '연주 기능 (4.7~4.16)', /^4\.(7|8|9|1[0-6])(\.|$)/], ['4.17', '설정 · 연결 (4.17~4.22)', /^4\.(1[7-9]|2[0-2])(\.|$)/], ['5', '부록', /^5\./]];
  function mapView() {
    var n = {}; MAN.forEach(function (r) { n[r[4]] = (n[r[4]] || 0) + 1; });
    var sum = Object.keys(MSTAT).filter(function (k) { return n[k]; }).map(function (k) { return badge(MSTAT[k][0] + ' ' + n[k], MSTAT[k][1], MSTAT[k][2]); }).join('');
    function lk(l) { var u = l[1], ic = /^#dev/.test(u) ? SIGN.svg(KD.s.dev) : /^#learn--tut/.test(u) ? LIC['#learn--first'] : /^doc/.test(u) ? SIGN.svg(SIGN.def.book[4]) : ''; return manLink(l).replace(/^<a ([^>]*)>/, '<a $1>' + ic + '<span>').replace(/<\/a>$/, '</span></a>'); }
    return '<h2>매뉴얼 목차<span class="mut">공식 설명서 v5.2.0</span></h2>' + SIGN.note('절별 연습 위치: 가상 기기 · 실습 · 원리 실험 · 튜토리얼 · 07 문서') + seglearn('map') +
      '<p class="mstl">' + sum + '</p>' +
      MANCH.map(function (c) {
        var rows = MAN.filter(function (r) { return c[2].test(r[0]); }), m = /^(.*?)(?: \((.*)\))?$/.exec(c[1]);
        return '<details class="fold mapch"' + (c === MANCH[0] ? ' open' : '') + '><summary><span class="grow"><h3>' + esc(m[1]) + (m[2] ? '<span class="n">' + esc(m[2]) + '</span>' : '') + '</h3><span class="mst" role="img" aria-label="' + esc(rows.length + '절: ' + Object.keys(MSTAT).map(function (k) { var q = rows.filter(function (r) { return r[4] === k; }).length; return q ? MSTAT[k][0] + ' ' + q : ''; }).filter(Boolean).join(', ')) + '">' +
          rows.map(function (r) { return '<i class="ms-' + r[4] + '"></i>'; }).join('') + '</span></span></summary><ul class="mmap">' + rows.map(function (r) {
          return '<li><span class="sec">' + esc(r[0]) + '</span><span class="grow"><b>' + esc(r[1]) + '</b><span class="ko">' + esc(r[2]) + '</span><span class="go">' + r[3].map(lk).join('') + '</span>' + (r[5] ? '<span class="nt">' + lx(r[5]) + '</span>' : '') + '</span>' + badge(MSTAT[r[4]][0], MSTAT[r[4]][1], MSTAT[r[4]][2]) + '</li>';
        }).join('') + '</ul></details>';
      }).join('');
  }

  // ------------------------------------------------------------ 배우기 in signs (v0.34.1)
  // lx: a text with its sources as signs: [공식 매뉴얼 4.13] is the book with 4.13 beside it, the whole of it the sign's name
  var CTK = [[/^(공식|매뉴얼|펌웨어|출판)/, 'book'], [/^(추론|응용|개념|일반|판단)/, 'guess'], [/^실험값/, 'own'], [/^(사용자|커뮤니티|리뷰|언론|제3자|판매처|백과|음원|검색)/, 'user'], [/^(실기확인|미확인|확인불가|미검증)/, 'todo']];
  function ctSign(w) { // w: what stands in the brackets, its links kept
    var t = w.replace(/<[^>]+>/g, ''), id = 'guess', rest;
    CTK.some(function (x) { if (x[0].test(t)) { id = x[1]; return true; } return false; });
    rest = w.replace(/^(?:공식 매뉴얼|공식|추론|응용|개념|실험값|커뮤니티|사용자|리뷰|실기확인|미확인|확인불가|미검증|검색 요약)(?:[,:·]? ?)/, '');
    return SIGN.get(id, { n: t, w: { book: '매뉴얼', guess: '추론', own: '실험값', user: '사용자', todo: '실기 전' }[id], cls: 'ct' }) + (rest ? '<span class="ctr">' + rest + '</span>' : '');
  }
  function lx(text, ver) {
    return linkify(text, ver).replace(/<span class="cite">\[([^\]]*)\]<\/span>/g, function (all, w) { return ctSign(w); })
      .replace(/\[((?:공식|추론|실험값|커뮤니티|사용자|리뷰|실기확인|미확인|확인불가|미검증|개념|응용)(?:[^\]<]|<[^>]*>){0,120})\]/g, function (all, w) { return ctSign(w); });
  }
  // sx: the signs of a short text: {fs3} {fs3:hold} {fs1+2} {on} {k:Amp} {d:in=dbl} {hw}
  // one footswitch after another has the small arrow between them; ((words and a sign)) stay on one line
  function sx(text) {
    return lx(String(text).replace(/(\{fs[^}]*\})\s*(?=\{fs)/g, '$1{next}')).replace(/\{([^}]+)\}/g, function (all, x) {
      if (x === 'next') return '<i class="fsa" role="img" aria-label="다음"></i>';
      var m = /^fs(\d)(?:\+(\d))?(?::hold)?$/.exec(x);
      if (m) return (m[2] ? SIGN.fs('two', m[1] + '+' + m[2]) : SIGN.fs(/hold/.test(x) ? 'hold' : 'tap', m[1])).replace(/풋스위치 (\d)와 (\d)/, 'FS$1+FS$2').replace(/풋스위치 (\d)/, 'FS$1'); // the name as the texts and the unit say it
      if (/^(on|off|same)$/.test(x)) return SIGN.state(x, true) + ' ';
      if (x === 'hw') return '<span class="ps">' + SVGI.fs + '</span>';
      m = /^k:(.+)$/.exec(x);
      if (m) return SIGN.plate(m[1], 'on', { size: 'sm', plain: true }) + ' ';
      m = /^d:(.+)$/.exec(x);
      return m ? '<span class="sgn dv" data-sg="' + (/dbl/.test(m[1]) ? 'dbl' : 'touch') + '">' + SIGN.device(litOf(m[1]), {}) + '</span>' : all;
    }).replace(/\(\(/g, '<span class="nw">').replace(/\)\)/g, '</span>');
  }
  function litOf(a) { var l = {}; a.split(',').forEach(function (x) { var p = x.split('='); l[p[0]] = p[1] || 'tap'; }); return l; }
  // a turned knob: v 0..1 on its 300 degrees (null: no pointer), r its size in the drawing
  function knobG(x, y, r, v) {
    function at(f, q) { var a = (-150 + f * 300) * Math.PI / 180; return (x + Math.sin(a) * q).toFixed(1) + ' ' + (y - Math.cos(a) * q).toFixed(1); }
    var h = '<path class="kt" d="M' + at(0, r + 4) + 'A' + (r + 4) + ' ' + (r + 4) + ' 0 1 1 ' + at(1, r + 4) + '"/>';
    if (v !== null && v > 0) h += '<path class="kv" d="M' + at(0, r + 4) + 'A' + (r + 4) + ' ' + (r + 4) + ' 0 ' + (v > 0.6 ? 1 : 0) + ' 1 ' + at(v, r + 4) + '"/>';
    return h + '<circle class="kb" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' + (v === null ? '' : '<path class="kp" d="M' + at(v, r * 0.35) + 'L' + at(v, r * 0.92) + '"/>');
  }
  function knobSvg(v, cls) { return '<svg class="knb' + (cls ? ' ' + cls : '') + '" viewBox="0 0 48 44" aria-hidden="true">' + knobG(24, 24, 14, v) + '</svg>'; }
  // the unit's setting as it stands on its screen: name, value
  function setRows(a) {
    var i = a.indexOf('|');
    if (a.indexOf('||') > 0) return a.split('||').map(function (x) { return '<span class="stab">' + esc(x.split('|')[0]) + '</span>' + setRows(x); }).join('');
    return '<span class="uset">' + a.slice(i + 1).split(';').map(function (x) { var k = x.lastIndexOf('='); return '<span class="ur"><span>' + esc(x.slice(0, k)) + '</span> <b>' + esc(x.slice(k + 1)) + '</b></span>'; }).join(' ') + '</span>';
  }
  // the picture of a step; what it shows is in the words beside it, so it has no name of its own (but settings are text)
  function stepPic(p) {
    var m = /^(\w+):?(.*)$/.exec(p), k = m && m[1], a = m ? m[2] : '', A = 'M', h, l;
    function V(w, x) { return '<svg class="spv" viewBox="0 0 ' + w + ' 56" aria-hidden="true">' + x + '</svg>'; }
    function T(x, y, t, c) { return '<text x="' + x + '" y="' + y + '"' + (c ? ' class="' + c + '"' : '') + '>' + esc(t) + '</text>'; }
    if (!k) return '';
    if (k === 'd') { l = litOf(a); return SIGN.device(l, { mute: true }).replace('class="dvc', 'data-sg="' + (/dbl/.test(a) ? 'dbl' : /hold/.test(a) ? 'hold' : /fs/.test(a) ? 'tap' : /main|enc/.test(a) ? 'knob' : 'touch') + '" class="dvc'); }
    if (k === 'set') return setRows(a);
    if (k === 'chain') return SIGN.chain(a.split(',').map(function (n) { return { n: n }; }), { mute: true });
    if (k === 'knob') { l = a.split(','); A = Math.max(120, l.length * 44); return V(A, l.map(function (x, i) { var q = x.split('='), c = A / 2 + (i - (l.length - 1) / 2) * 44; return knobG(c, 22, l.length > 1 ? 11 : 14, Number(q[1])) + T(c, 53, q[0]); }).join('')); }
    if (k === 'wire') { l = a.split('>'); return V(120, '<circle class="jk" cx="16" cy="20" r="9"/><circle class="jh" cx="16" cy="20" r="3.5"/><circle class="jk" cx="104" cy="20" r="9"/><circle class="jh" cx="104" cy="20" r="3.5"/><path class="wr" d="M16 20C44 60 76 -20 104 20"/>' + T(18, 50, l[0]) + T(104, 50, l[1])); }
    if (k === 'tuner') return V(120, '<path class="gr" d="M30 14l16 14-16 14zM90 14 74 28l16 14z"/>' + T(60, 35, 'E', 'bg'));
    if (k === 'bar') { l = a.split('='); return V(120, T(60, 20, l[0]) + '<rect class="tr" x="10" y="30" width="100" height="8" rx="4"/><rect class="fl" x="10" y="30" width="' + (100 * l[1]) + '" height="8" rx="4"/>'); }
    if (k === 'meter') return V(120, '<rect class="tr" x="10" y="16" width="100" height="16" rx="3"/><rect class="fl" x="10" y="16" width="58" height="16" rx="3"/><path class="ln" d="M80 10v28"/>' + T(80, 52, 'Gate Thrsh'));
    if (k === 'range') return V(120, '<g class="ic" transform="translate(0 4) scale(1.2)">' + SIGN.def.heel[4] + '</g><g class="ic" transform="translate(91 4) scale(1.2)">' + SIGN.def.toe[4] + '</g><rect class="tr" x="35" y="16" width="50" height="6" rx="3"/><rect class="fl" x="43" y="16" width="32" height="6" rx="3"/>' + T(43, 38, '%') + T(75, 38, '%') + T(14, 52, 'Heel') + T(105, 52, 'Toe'));
    if (k === 'states') return '<span class="sts">' + [['Drive', 'on'], ['Chorus', 'off'], ['Delay', 'on']].map(function (x) { return SIGN.plate(x[0], x[1], { size: 'sm', mute: true }); }).join('') + '</span>';
    if (k === 'ab') return V(120, '<rect class="tr" x="16" y="10" width="88" height="36" rx="18"/><circle class="fl" cx="36" cy="28" r="14"/>' + T(36, 33, 'A', 'bk') + T(84, 33, 'B', 'bg'));
    if (k === 'stack' || k === 'stack2') return '<span class="stks"><span class="ab" aria-hidden="true"><i>A</i><i>B</i></span>' + (k === 'stack2' ? ['Amp', 'Cab'] : ['Amp']).map(function (x) { return '<span class="stk">' + SIGN.plate(x, 'on', { mute: true }) + SIGN.plate(x, 'off', { mute: true }) + '</span>'; }).join('') + '</span>';
    if (k === 'name') return V(120, '<rect class="ld" x="34" y="12" width="52" height="7" rx="3.5"/><rect class="tr" x="22" y="26" width="76" height="20" rx="5"/>' + T(60, 41, 'CLEAN', 'bg2'));
    if (k === 'lists') return V(120, [0, 1, 2].map(function (i) { return '<rect class="tr" x="8" y="' + (8 + i * 15) + '" width="40" height="10" rx="3"/>'; }).join('') + '<rect class="fl" x="72" y="8" width="40" height="10" rx="3"/><rect class="tr" x="72" y="23" width="40" height="10" rx="3"/><path class="ln" d="M52 28h12M59.5 23l5 5-5 5"/>');
    if (k === 'empty') return V(120, '<rect class="tr" x="38" y="6" width="44" height="12" rx="3"/><rect class="ds" x="38" y="22" width="44" height="12" rx="3"/><rect class="tr" x="38" y="38" width="44" height="12" rx="3"/>');
    if (k === 'split') return V(120, '<path class="ln" d="M6 28h20l12-14h44l12 14h20M26 28l12 14h44l12-14"/>' + [[16, 28], [50, 14], [70, 14], [50, 42], [70, 42], [104, 28]].map(function (c) { return '<circle class="fl" cx="' + c[0] + '" cy="' + c[1] + '" r="5"/>'; }).join(''));
    if (k === 'seg') return '<span class="sgs">' + a.split('|').map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span>';
    if (k === 'swap') { l = a.split('>'); return '<span class="swp">' + SIGN.plate('Para EQ', 'off', { size: 'sm', mute: true }) + SIGN.svg(SIGN.def.to[4]) + SIGN.plate('Para EQ', 'on', { size: 'sm', mute: true }) + '</span><span class="swt">' + esc(l[0]) + ' → <b>' + esc(l[1]) + '</b></span>'; }
    if (k === 'url') return '<span class="url">' + SIGN.svg('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M3.5 12h17M12 3.5c2.5 2.300 3.600 5.200 3.600 8.5s-1.1 6.200-3.600 8.5c-2.5-2.300-3.600-5.200-3.600-8.5s1.1-6.200 3.600-8.5') + esc(a) + '</span>';
    if (k === 'dir') { A = /^(.+?)(<?>)(.+)$/.exec(a); h = A[2] === '<>'; return '<span class="dir"><span>' + esc(A[1]) + '</span>' + SIGN.svg(h ? 'M4 8.5h15l-3.5-3.5M20 15.5H5l3.5 3.5' : 'M4 12h15M14 7l5 5-5 5') + '<span>' + esc(A[3]) + '</span></span>'; }
    if (k === 'flow') { l = [['Input', '입력'], ['Drive', '블록'], ['Amp', '앰프'], ['Rig', 'Rig'], ['Room', '장소']]; A = Number(a); return V(120, '<path class="ln" d="M8 22h104"/>' + l.map(function (x, i) { return '<circle class="' + (i === A ? 'fl' : 'tr') + '" cx="' + (14 + i * 23) + '" cy="22" r="' + (i === A ? 9 : 5.5) + '"/>' + (i === A ? T(14 + i * 23 + (i ? 0 : 4), 50, x[1], 'bg2') : ''); }).join('')); }
    return '';
  }
  // a scale with its ends and what stands on it (o.at a value, o.lab its words)
  function scaleOf(lo, hi, unit, at, name) {
    var f = function (v) { return String(v).replace('-', '−'); }, p = at === undefined || at === '' ? null : Math.max(0, Math.min(1, (at - lo) / (hi - lo)));
    return '<span class="rng"' + (name ? ' role="img" aria-label="' + esc(name) + '"' : '') + '><b>' + f(lo) + '</b><i aria-hidden="true"' + (p === null ? '' : ' class="at" style="--p:' + (p * 100).toFixed(1) + '%"') + '></i><b>' + f(hi) + (unit ? ' ' + esc(unit) : '') + '</b></span>';
  }
  // a row that unfolds holds no link (a tap meant to open it left the lesson); refs: those the opened part does not have, as a line of it
  function plain(h) { return h.replace(/<\/?a\b[^>]*>/g, ''); }
  function refs(row, more) {
    var l = (row.match(/<a [^>]*>[^<]*<\/a>/g) || []).filter(function (a, i, all) { return all.indexOf(a) === i && more.indexOf(a) < 0; });
    return l.length ? '<p class="rfs">' + l.join(' ') + '</p>' : '';
  }
  function dot(t) { return esc(t).replace(/·(?=\S)/g, '·<wbr>'); }
  // the words of a text that stand nowhere in what is shown already
  function moreThan(text, shown) {
    var h = String(shown).replace(/<[^>]+>/g, ' ').toLowerCase(), W = String(text).toLowerCase().match(/[0-9a-z][0-9a-z.,+/%#:~_'-]*|[가-힣]+/g) || [];
    return W.some(function (w) { var s = w.replace(/[.,:~'-]+$/, '').replace(/(으로|에서|까지|은|는|이|가|을|를|에|로|의|과|와|도|만|고|면)$/, ''); return s && h.indexOf(s) < 0; });
  }
  function fwTag(minFw) { // a firmware the unit needs: short where it has it, in words where it has not
    var cur = REC.env.fw || '미확인', ok = cur !== '미확인' && cur !== '4.0 미만' && fwCmp(cur, minFw) >= 0;
    return !minFw ? '' : ok ? '<span class="badge tag" role="img" aria-label="' + esc('펌웨어 ' + minFw + '~ (현재 ' + cur + ')') + '" title="' + esc('현재 ' + cur) + '">' + esc(minFw) + '~</span>' : fwBadge(minFw);
  }
  // the way there: signs first, then the menu with the unit's icons (SIGN.path); a word alone is that word
  function wayRow(w) {
    return w.split('|').map(function (x) {
      var m = /^((?:\{[^}]+\}\s*)*)(.*)$/.exec(x), a = m[2].split(' > ');
      return '<span class="way">' + sx(m[1]) + (!m[2] ? '' : a.length > 1 || a[0] === '+' ? SIGN.path(a) : '<b>' + esc(m[2]) + '</b>') + '</span>';
    }).join('');
  }
  function tutPath(html) { return html.replace(/ &gt; /g, ' <span class="sep">›</span> '); }
  function tutDo(text) {
    var h = tutPath(lx(text)), k = h.indexOf(' = ');
    return k > 0 ? h.slice(0, k) + ' <span class="eq">=</span> <b class="val">' + h.slice(k + 3) + '</b>' : h;
  }
  function filled(x) { return x && x !== '—' && x !== '-'; }
  function tutView(id) {
    var t = TUT[id], tab = '', way, lead, steps, u, r, done = 0;
    if (!t) return '<p>튜토리얼을 찾지 못했습니다.</p>';
    r = REC.tut[id] || {}; u = t.ui;
    steps = t.steps.map(function (s, i) {
      var k = id + ':' + (i + 1), st = REC.steps[k], x = u.s[i], top = /^\^/.test(x[0]), p = x[0].replace(/^\^/, ''), set = /^set:/.test(p), g = set && p.indexOf('||') < 0 ? p.slice(4).split('|')[0] : '', head = '', face, more = '', raw = '', wide = set || /^(seg|url|dir|swap)/.test(p) || p.split(',').length > 6;
      if (st === 'done') done++;
      if (g && g !== tab) head = '<p class="stab">' + esc(g) + '</p>';
      tab = g;
      face = (p ? '<span class="st-p' + (wide ? ' wd' : '') + '">' + stepPic(p) + '</span>' : '');
      face = (top ? '' : face) +
        (x[1] || x[2] || x[3] || s.minFw ? '<span class="st-t">' + (x[1] ? '<span class="sdo">' + sx(x[1]) + '</span>' : '') + (x[2] ? '<span class="sok">' + sx(x[2]) + '</span>' : '') +
          (x[3] ? '<span class="swn">' + WRN + '<span>' + sx(x[3]) + '</span></span>' : '') + (s.minFw ? fwTag(s.minFw) : '') + '</span>' : '') + (top ? face : '');
      raw = face; face = plain(face);
      if (moreThan(s.do, face)) more += '<p>' + tutDo(s.do) + '</p>';
      if (filled(s.ok) && moreThan(s.ok, face)) more += '<p class="sok">' + lx(s.ok) + '</p>';
      if (filled(s.fail)) more += '<p class="sfail"><b>안 될 때</b> ' + lx(s.fail) + '</p>';
      if (more) more += refs(raw, more);
      return '<li class="step' + (st ? ' is-' + st : '') + '"><button type="button" class="sn" data-step="' + k + '" data-v="done" aria-pressed="' + (st === 'done') + '" aria-label="' + (i + 1) + '단계 ' + (st === 'done' ? '완료됨 (다시 누르면 해제)' : '완료로 표시') + '">' + (st === 'done' ? '✓' : i + 1) + '</button><div class="sb">' + head +
        (more ? '<details class="st"><summary><span class="st-f">' + face + '</span></summary><div class="st-m">' + more + '</div></details>' : '<div class="st"><span class="st-f">' + face + '</span></div>') + '</div></li>';
    }).join('');
    way = u.w ? '<div class="tut-path" aria-label="메뉴" role="group">' + wayRow(u.w) + '</div>' : '';
    lead = (t.why ? '<p><b>까닭</b> ' + lx(t.why) + '</p>' : '') + (moreThan(t.menu, way) ? '<p><b>메뉴</b> ' + tutPath(lx(t.menu)) + '</p>' : '');
    return '<p><a href="' + H('learn', t.cat) + '">‹ ' + esc(CATS[t.cat].replace(/ \(.*\)$/, '')) + '</a></p><h2>' + dot(t.title) + '</h2>' +
      '<div class="row tut-tags"><span class="tid">' + esc(t.id) + '</span>' + (t.minFw ? fwTag(t.minFw) : '') + badge(t.verify, 'b-doc') + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</div>' +
      '<details class="tut-lead"><summary><span>' + plain(lx(t.what)) + '</span></summary>' + lead + refs(lx(t.what), lead) + '</details>' + way +
      '<h3 class="sech">순서<span class="tut-prog" aria-label="' + done + ' / ' + t.steps.length + ' 완료">' + done + '/' + t.steps.length + '</span></h3>' + SIGN.note('번호를 눌러 체크 · 완료') +
      '<ol class="steps">' + steps + '</ol>' +
      (filled(t.expect) ? '<div class="tut-goal"><span class="gly">' + SIGN.svg(KD.s.sel) + '</span><div><b>끝나면</b> ' + (u.e && moreThan(t.expect, sx(u.e)) ? '<details><summary><span>' + sx(u.e) + '</span></summary><p class="small mut">' + lx(t.expect) + '</p></details>' : '<span>' + (u.e ? sx(u.e) : lx(t.expect)) + '</span>') + '</div></div>' : '') +
      ((t.values || []).length ? '<h3 class="sech">설정값 뜻</h3><ul class="vset">' + t.values.map(function (v, i) { return valRow(v, u.v[i]); }).join('') + '</ul>' : '') +
      ((t.conflicts || []).length ? '<h3 class="sech">주의</h3><ul class="wrns">' + t.conflicts.map(function (c, i) { return warnRow(u.c[i], c); }).join('') + '</ul>' : '') +
      '<details class="tut-src"><summary>출처 · 기기 확인' + (t.hw.length ? ' ' + t.hw.length : '') + '</summary><p class="small">' + esc(t.sources.join(' · ')) + '<br>기기 확인: ' + (t.hw.length ? t.hw.map(function (h) { return linkify(h); }).join(', ') : '—') + '</p></details>' +
      '<div class="tut-end"><div class="row"><button type="button" class="btn' + (r.st === 'done' ? '' : ' pri') + '" data-tut="' + id + '" data-v="done" aria-pressed="' + (r.st === 'done') + '" aria-label="이 튜토리얼 ' + (r.st === 'done' ? '완료됨' : '완료') + '">' + (r.st === 'done' ? '완료됨 ✓' : '완료') + '</button>' +
      '<button type="button" class="btn sm tut-na" data-tut="' + id + '" data-v="skip" aria-pressed="' + (r.st === 'skip') + '">해당 없음</button>' +
      '<button type="button" class="btn sm tut-fail" data-tut="' + id + '" data-v="fail" aria-pressed="' + (r.st === 'fail') + '">안 됨</button></div>' +
      '<details class="tut-memo"' + (r.note ? ' open' : '') + '><summary>메모</summary><div class="field"><label for="tutnote">기기 화면이 달랐던 점</label><textarea id="tutnote" data-tutnote="' + id + '">' + esc(r.note || '') + '</textarea></div></details></div>' + tutNav(t, r.st === 'done' || r.st === 'skip');
  }
  // the lessons before and after it in the same list (처음 사용: the list of this phone), at its end the next list; after 완료 · 해당 없음
  // the way on is the white button
  function tutNav(t, on) {
    var L = firstTuts(), C = Object.keys(CATS), i, p, n, k;
    if (L.indexOf(t) < 0) L = D.tutorials.tutorials.filter(function (x) { return x.cat === t.cat; });
    i = L.indexOf(t); p = L[i - 1]; n = L[i + 1]; k = C[C.indexOf(t.cat) + 1];
    function a(h, say, txt, pri) { return '<a class="btn ' + (pri ? 'pri' : 'ghost') + '" href="' + h + '" aria-label="' + esc(say) + '"><span>' + txt + '</span></a>'; }
    return '<div class="row fx-nav">' + (p ? a(H('learn', 'tut', p.id), '이전 ' + p.title, '‹ 이전') : '') +
      (n ? a(H('learn', 'tut', n.id), '다음 ' + n.title, dot(n.title) + ' ›', on) : k ? a(H('learn', k), '다음 ' + CATS[k], dot(CATS[k].replace(/ \(.*\)$/, '')) + ' ›', on) : a('#learn', '배우기', '배우기 ›', on)) + '</div>';
  }
  // 설정값 뜻: the name, its scale with the ends (ui.v) or its short meaning; the sentence and its source one tap behind
  function valRow(v, y) {
    var g = y[0] ? y[0].split(',') : null, face = (g ? scaleOf(Number(g[0]), Number(g[1]), g[2], g[3] === undefined ? '' : Number(g[3]), v.name + ' ' + g[0] + ' ~ ' + g[1] + ' ' + g[2]) : '') + (y[1] ? '<span class="vm">' + sx(y[1]) + '</span>' : ''), more = '';
    if (!face) face = '<span class="vm">' + lx(v.meaning) + '</span>';
    else more = '<p>' + lx(v.meaning) + '</p>';
    face = '<b>' + esc(v.name) + (v.minFw ? ' ' + fwTag(v.minFw) : '') + '</b><span class="vf">' + face + '</span>';
    return '<li>' + (more ? '<details><summary><span class="vr">' + plain(face) + '</span></summary>' + more + refs(face, more) + '</details>' : '<span class="vr">' + face + '</span>') + '</li>';
  }
  var WRN = SIGN.svg(SIGN.def.warn[4]).replace(' aria-hidden="true"', ' role="img" aria-label="주의"');
  function warnRow(short, full) {
    var h = short ? short.split('|').map(sx).join('<br>') : lx(full), more = short && moreThan(full, h) ? '<p>' + lx(full) + '</p>' : '', f = function (x) { return '<span class="wr">' + WRN + '<span>' + x + '</span></span>'; };
    return '<li>' + (more ? '<details><summary>' + f(plain(h)) + '</summary>' + more + refs(h, more) + '</details>' : f(h)) + '</li>';
  }

  // ------------------------------------------------------- sound and files (#learn--sound)
  // Practice Tool, NAM, Clone, IR, USB: short cards from S01 v5.2.0 (4.4.2, 4.14, 4.15, 4.17.1) and the 18 document.
  function soundView() {
    function card(ic, t, one, body, open) {
      return '<details class="fold snd"' + (open ? ' open' : '') + '><summary><span class="gly" aria-hidden="true">' + ic + '</span><span class="grow"><b>' + t + '</b></span></summary><div class="snd-b"><p class="snd-is">' + one + '</p>' + body + '</div></details>';
    }
    function ol(a) { return '<ol class="snd-ol">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
    function kv(a) { return '<dl class="kv">' + a.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>'; }
    function chips(a) { return '<p class="snd-chips">' + a.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>'; }
    function warn(a) { return '<ul class="wrns">' + a.map(function (x) { return '<li><span class="wr">' + WRN + '<span>' + x + '</span></span></li>'; }).join('') + '</ul>'; }
    function way(a) { return '<div class="tut-path" role="group" aria-label="여는 법">' + wayRow(a) + '</div>'; }
    function sg(d, n) { return '<span class="bki" role="img" aria-label="' + n + '" title="' + n + '">' + SIGN.svg(d) + '</span>'; }
    // the six banks of Practice Tool on FS1 and FS2, as on a player
    var banks = [[['<path class="f" d="M5 6v12l8-6z"/><path d="M17 6v12M20.5 6v12"/>', '재생 · 멈춤'], ['<rect class="f" x="7" y="7" width="10" height="10" rx="1"/>', '정지']],
      [['M10 5H7v14h3M13 12h7M16 9l-3 3 3 3', '구간 시작'], ['M14 5h3v14h-3M4 12h7M8 9l3 3-3 3', '구간 끝']],
      [['<path class="f" d="M12 6v12l-8-6zM20 6v12l-8-6z"/>', '되감기'], ['<path class="f" d="M4 6v12l8-6zM12 6v12l8-6z"/>', '빨리 감기']],
      [['<path class="f" d="M18 6v12l-9-6z"/><path d="M6 6v12"/>', '이전 곡'], ['<path class="f" d="M6 6v12l9-6z"/><path d="M18 6v12"/>', '다음 곡']],
      [['M4 9.5h3l4.5-3.5v12L7 14.5H4zM15 12h6', '볼륨 −'], ['M4 9.5h3l4.5-3.5v12L7 14.5H4zM15 12h6M18 9v6', '볼륨 +']],
      [['M4.5 16a8 8 0 0 1 14-5M10 16l2.5-4M15 17h6', '속도 −'], ['M4.5 16a8 8 0 0 1 14-5M12 16l4-3.5M15 17h6M18 14v6', '속도 +']]];
    var fsTable = '<table class="snd-fs"><thead><tr><th>뱅크</th>' + banks.map(function (b, i) { return '<th scope="col">' + (i + 1) + '<small>' + ['재생', '구간', '감기', '곡', '볼륨', '속도'][i] + '</small></th>'; }).join('') + '</tr></thead><tbody>' + [0, 1].map(function (j) { return '<tr><th scope="row">FS' + (j + 1) + '</th>' + banks.map(function (b) { return '<td>' + sg(b[j][0], b[j][1]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
      '<p class="small fsn">' + sx('{fs3} 다음 뱅크') + ' ' + sx('{fs3:hold} 나가기') + '<span class="vh">FS3 = 다음 뱅크 · FS3 길게 = 나가기 (어느 뱅크에서나)</span></p>';
    return '<p><a href="#learn--advanced">‹ ' + esc(CATS.advanced) + '</a></p><h2>소리 · 파일</h2>' + SIGN.note('곡 · 캡처 · IR을 기기에 넣고 빼기') + '<div class="snds">' +
      card(GICON.song, '곡 따라 치기 · Practice Tool', '구간 반복 · 느리게 · 키 바꾸기',
        way('Menu > Practice Tool|{fs1:hold} {fs3} {fs2:hold}').replace(/(<span class="way">)(?!.*<span class="way">)/, '$1<span class="small mut">연주 중</span>') +
        '<h3>곡 넣기</h3>' + chips(['USB Transfer (컴퓨터)', 'Dropbox (Wi-Fi)', 'TIDAL DJ Extension']) +
        '<h3>화면</h3>' + kv([['Track', '곡 고르기 · X = 빼기'], ['Loop', 'On/Off · 파형 위 노란 화살표 = 구간'], ['Tempo', scaleOf(-10, 10, '%', 0, '속도 ±10%') + ' 음정 그대로'], ['Pitch', '반음 단위 · 속도 그대로'], ['Volume', '곡 음량']]) +
        '<h3>발로 조작</h3>' + fsTable +
        '<div class="row snd-go"><a class="btn" href="#tab" aria-label="이 앱의 탭 연습">' + ICON.tab + '탭 연습</a></div>' + SIGN.note('탭 연습: 같은 음원을 휴대폰에 넣으면 탭이 소리에 맞춰 넘어감') +
        '<p class="small mut">지원 형식(MP3 등)은 매뉴얼에 없음 → 실기 확인</p>', true) +
      card(GICON.cloud, '남의 장비 소리 받기 · NAM', 'TONE3000 캡처 50만 개+ · 기기에서 받기',
        '<p class="snd-one">실제 앰프·페달을 머신러닝으로 복제한 파일 (.nam) · 변환 없이 그대로 씀</p>' +
        '<h3>받기</h3>' + ol([SIGN.path(['Menu', 'HeadRush Cloud', 'TONE3000']) + ' <span class="small mut">오른쪽 아래</span>', 'QR을 휴대폰으로 찍어 로그인', '검색 → Demo로 듣기 → 다운로드', SIGN.path(['빈 슬롯', 'NAM', 'Model'])]) +
        '<p class="small mut">컴퓨터에서 받은 .nam은 USB Transfer · Dropbox로</p>' +
        '<h3>값</h3>' + kv([['개수', 'Rig당 A2 Full 2 · A2 Lite 4 · A1 1'], ['Input', scaleOf(-20, 20, 'dB', 0, 'Input −20~+20 dB') + ' 찌그러짐 양'], ['Output', scaleOf(-20, 20, 'dB', 0, 'Output −20~+20 dB') + ' 음량만'], ['Output Mode', '캡처에 레벨 정보 있음 → Calibrated<br>없음 → Normalize'], ['Cab', '풀 캡처(스피커 포함) → Cab 빼기<br>DI 캡처 → Cab · IR 필요']]) +
        warn(['불러오기 전에 Main 노브 내리기 (캡처마다 음량 차이 큼)', 'NAM이 있는 Rig → Rig 바꿀 때 잔향이 끊김', 'NAM 블록 2개 앞에 스테레오 이펙트 → 자동 Lite']) +
        '<div class="row snd-go"><a class="btn" href="' + H('learn', 'tut', 'A04') + '">A04 NAM 블록 쓰기</a></div>') +
      card(GICON.mic, '내 장비 소리 따기 · Clone', '기기 혼자서는 못 땀 · 컴퓨터로 만들어 넣기',
        '<p class="snd-one"><b>기기에 마이크 입력이 없어 캡처 기능도 없음</b> (공식 FAQ) · 만들기는 컴퓨터, 쓰기는 기기</p>' +
        '<h3>준비물</h3>' + chips(['컴퓨터', 'ReValver (제품 등록 시 제공 · Amp Cloner 포함)', '마이크 프리앰프 있는 오디오 인터페이스', '마이크', '내 앰프나 페달']) +
        '<h3>순서</h3>' + ol(['ReValver Amp Cloner로 캡처 → 클론 파일 (.ac)', 'USB Transfer로 기기에 복사', SIGN.path(['빈 슬롯', 'Clone 분류', 'Clone File']), '톤 스택으로 다듬기 · Amp & Cab 클론은 Cab Off → 내장 Cab이나 IR']) +
        '<h3>남이 만든 클론</h3>' + kv([['HeadRush Cloud', 'Browse → 필터 clone → 다운로드'], ['SuperClone', '게인 단계별 클론 묶음 · 공장 10개'], ['Prime · Core 클론', 'Flex Prime과 호환']]) +
        warn(['Cloud에 올리면 즉시 공개 → 백업 용도 아님'])) +
      card(GICON.cab, '캐비닛 바꾸기 · IR', 'WAV 한 장으로 스피커 소리 교체',
        kv([['파일', 'WAV · AIFF · 최대 192 kHz 32-bit'], ['넣는 곳', SIGN.path(['Impulse Responses', 'User'])], ['블록', 'IR 2048 = 온전 · IR 1024 = 가벼움 (CPU 아낌)'], ['한 블록에', '2장까지 (더블링)'], ['조절', 'Gain · HiCut · Lo-Cut · Mix']]) +
        warn(['파일이 없으면 빨간 "?" · 기본 IR로 바뀌지 않음', '리버브 IR은 C-Verb 블록 (Rig당 1개 · 최대 10초)'])) +
      card(GICON.xfer, '파일 옮기기 · USB Transfer', '컴퓨터 ↔ 기기 · 모든 파일이 닿는 길',
        ol(['USB 케이블로 컴퓨터 연결 → 기기 전원', SIGN.path(['Menu', 'USB Transfer']), '컴퓨터의 "HeadRush" 드라이브에 파일 끌어 넣기', '컴퓨터에서 꺼내기 (Eject)', '기기에서 Sync → 끝날 때까지 전원 유지']) +
        '<h3>옮길 수 있는 것</h3>' + chips(['Rig', 'Setlist', 'Block Preset', 'Loop', 'Clone', 'IR', '연습 곡', '잠금 화면 그림']) +
        warn(['폴더 · zip은 안 됨 → 파일 하나씩', '바꾼 내용은 즉시 반영 · 취소 불가 → 먼저 백업', 'Rig만 옮기면 NAM · IR · Clone은 빠짐 (이름으로만 연결)', 'Dropbox: 기기 Browse에서 불러오기만 (기기 → Dropbox 저장 없음)'])) +
      card(GICON.rec, '녹음 · 리앰프 · USB Audio', '기기를 컴퓨터 오디오 인터페이스로',
        '<table class="snd-ch"><thead><tr><th>채널</th><th>기기 → 컴퓨터</th><th>컴퓨터 → 기기</th></tr></thead><tbody>' +
        '<tr><td>1 · 2</td><td>처리된 소리 L/R</td><td>메인 · 헤드폰으로</td></tr><tr><td>3</td><td rowspan="2">원음 (효과 없음)</td><td>리앰프 입력</td></tr><tr><td>4</td><td>—</td></tr></tbody></table>' +
        kv([['USB Mode', 'Live = 기기 출력도 · DAW = 컴퓨터만 · ReAmp'], ['샘플레이트', '44.1 · 48 · 96 kHz (DAW와 같게)'], ['여는 법', SIGN.path(['Global Settings', 'USB Audio'])]]) +
        '<h3>리앰프</h3>' + ol(['Mode ReAmp → USB Audio On', 'DAW: 녹음된 원음 트랙 출력 → 3', '새 트랙 입력 1/2 (모노면 1) → 녹음']) +
        warn(['Windows는 드라이버 먼저 설치', 'USB Audio를 켜면 잔향 이어짐(Spillover) 꺼짐'])) + '</div>' +
      '<p class="small mut" style="margin-top:16px">' + SIGN.proof('book', { n: '출처', bare: true }) + ' 공식 매뉴얼 v5.2.0 4.4.2 · 4.14 · 4.15 · 4.17.1 · 18 문서 ' + badge('HARDWARE TEST REQUIRED', 'b-hw', '모든 절차') + '</p>';
  }

  // ------------------------------------------------------- effect demos (v0.10.0)
  // Made in the browser: a plucked-string phrase (Karplus-Strong) through Web Audio nodes that show what an effect
  // type does. Principle demos, not the Flex Prime's models or sound.
  var FXD = { src: null, wet: null, dry: null, chain: null, id: '', key: '', set: {}, on: true, bufs: {} };
  var FXPH = {
    arp: { bpm: 96, len: 8, dec: 0.9965, br: 0.55, n: [[0, 'E3'], [0.5, 'B3'], [1, 'E4'], [1.5, 'G4'], [2, 'C3'], [2.5, 'G3'], [3, 'C4'], [3.5, 'E4'], [4, 'G2'], [4.5, 'D3'], [5, 'G3'], [5.5, 'B3'], [6, 'D3'], [6.5, 'A3'], [7, 'D4'], [7.5, 'F#4']] },
    chords: { bpm: 96, len: 8, dec: 0.997, br: 0.5, n: [[0, 'E2 B2 E3 G3 B3 E4'], [2, 'C3 G3 C4 E4 G4'], [4, 'G2 D3 G3 B3 D4 G4'], [6, 'D3 A3 D4 F#4']] },
    riff: { bpm: 110, len: 8, dec: 0.986, br: 0.75, pm: 1, n: [[0, 'E2'], [0.5, 'E2'], [1, 'E2 B2'], [1.5, 'E2'], [2, 'G2 D3'], [2.5, 'E2'], [3, 'A2 E3'], [3.5, 'E2'], [4, 'E2'], [4.5, 'E2'], [5, 'E2 B2'], [5.5, 'E2'], [6, 'D3 A3'], [6.5, 'C3 G3'], [7, 'B2 F#3'], [7.5, 'E2']] },
    lead: { bpm: 80, len: 8, dec: 0.9993, br: 0.6, n: [[0, 'B4'], [1.5, 'D5'], [2, 'E5'], [4, 'G5'], [5, 'F#5'], [5.5, 'E5'], [6, 'D5']] }
  };
  function fxMidi(nm) { var m = /^([A-G])(#|b)?(\d)$/.exec(nm), base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]]; return 12 * (Number(m[3]) + 1) + base + (m[2] === '#' ? 1 : (m[2] === 'b' ? -1 : 0)); }
  function fxOnsets(ph) { var p = FXPH[ph]; return p.n.map(function (x) { return x[0] * 60 / p.bpm; }); }
  // one buffer per phrase (and per octave shift), normalised
  function fxBuf(ac, ph, shift) {
    var key = ph + ':' + (shift || 0) + ':' + ac.sampleRate;
    if (FXD.bufs[key]) return FXD.bufs[key];
    var p = FXPH[ph], sr = ac.sampleRate, beat = 60 / p.bpm, len = Math.ceil((p.len * beat + 0.05) * sr), out = new Float32Array(len), peak = 0, i;
    p.n.forEach(function (ev) {
      ev[1].split(' ').forEach(function (nm, k) {
        var f = 440 * Math.pow(2, (fxMidi(nm) + (shift || 0) - 69) / 12), N = Math.max(2, Math.round(sr / f)), ring = new Float32Array(N), idx = 0;
        var t0 = Math.floor((ev[0] * beat + k * 0.012) * sr), n = Math.min(len - t0, Math.floor((p.pm ? 0.35 : 3.2) * sr)), vel = 0.6 + 0.4 * Math.random();
        for (i = 0; i < N; i++) ring[i] = (Math.random() * 2 - 1) * vel;
        for (i = 1; i < N; i++) ring[i] = ring[i] * p.br + ring[i - 1] * (1 - p.br);
        for (i = 0; i < n; i++) { var a = ring[idx], b = ring[(idx + 1) % N]; ring[idx] = p.dec * 0.5 * (a + b); out[t0 + i] += a * (p.pm && i > 0.25 * sr ? Math.max(0, 1 - (i - 0.25 * sr) / (0.1 * sr)) : 1); idx = (idx + 1) % N; }
      });
    });
    for (i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
    var buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
    for (i = 0; i < len; i++) d[i] = out[i] / (peak || 1) * 0.7;
    FXD.bufs[key] = buf;
    return buf;
  }
  function fxIR(ac, secs, bright, spring) {
    var sr = ac.sampleRate, n = Math.floor(secs * sr), ir = ac.createBuffer(2, n, sr), c, i;
    for (c = 0; c < 2; c++) {
      var d = ir.getChannelData(c), lp = 0;
      for (i = 0; i < n; i++) {
        var t = i / sr, e = Math.pow(1 - i / n, 2.2), x = (Math.random() * 2 - 1);
        lp = lp + (x - lp) * (bright - 0.5 * bright * (i / n));
        d[i] = (spring ? lp * 0.6 + 0.4 * Math.sin(2 * Math.PI * (900 + 2400 * Math.exp(-t * 9)) * t) * Math.random() : lp) * e;
      }
    }
    return ir;
  }
  function fxCurve(k, kind) {
    var n = 2048, c = new Float32Array(n), i, x;
    for (i = 0; i < n; i++) {
      x = i * 2 / (n - 1) - 1;
      if (kind === 'hard') c[i] = Math.max(-0.7, Math.min(0.7, x * k)) / 0.7;
      else if (kind === 'fuzz') c[i] = x > 0 ? Math.min(1, x * k) : Math.max(-0.55, x * k * 0.8) / 0.55 * 0.8;
      else if (kind === 'rect') c[i] = Math.abs(x) * 2 - 0.6;
      else c[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    return c;
  }
  // build one effect: returns {i, o, set(k, v), stop()} and, for some, onNote(t, next), extra, noise, dryNode.
  // lab = Tone Lab: drives without their built-in cabinet, a plain cabinet block, octave up only
  function fxBuild(ac, id, set, ph, lab) {
    var I = ac.createGain(), O = ac.createGain(), stops = [], up = {}, R = {};
    function bq(type, f, q, g) { var b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; if (g !== undefined) b.gain.value = g; return b; }
    function chain(list) { for (var i = 0; i < list.length - 1; i++) list[i].connect(list[i + 1]); return list; }
    function lfo(rate, amt, target) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = rate; g.gain.value = amt; o.connect(g); g.connect(target); o.start(); stops.push(o); return { o: o, g: g }; }
    function cab() { return chain([bq('highpass', 90, 0.7), bq('peaking', 2400, 1, 3), bq('lowpass', 5200, 0.7)]); }
    function shaper(k, kind) { var w = ac.createWaveShaper(); w.curve = fxCurve(k, kind); w.oversample = '4x'; return w; }
    function mixer(dry, wet) {
      var d = ac.createGain(), w = ac.createGain(); d.gain.value = dry; w.gain.value = wet; I.connect(d); d.connect(O); w.connect(O);
      up.dry = function (v) { d.gain.value = v / 100; }; if (set.dry !== undefined) up.dry(Number(set.dry));
      return { d: d, w: w };
    }
    var S = function (k, dflt) { return set[k] !== undefined ? Number(set[k]) : dflt; }, now = ac.currentTime;
    if (id === 'comp') {
      var cp = ac.createDynamicsCompressor(), mk = ac.createGain();
      up.amount = function (v) { cp.threshold.value = -8 - v * 0.4; cp.ratio.value = 2 + v * 0.14; mk.gain.value = Math.pow(10, (v * 0.05) / 20); };
      cp.attack.value = 0.01; cp.release.value = 0.25; up.amount(S('amount', 60));
      chain([I, cp, mk, O]);
    } else if (id === 'boost' || id === 'od' || id === 'dist' || id === 'fuzz') {
      var pre = ac.createGain(), mid = bq('peaking', 720, 0.8, id === 'od' ? 6 : 0), hp = bq('highpass', id === 'fuzz' ? 40 : 120, 0.7), sh = ac.createWaveShaper(), tone = bq('lowpass', 3000, 0.7), lvl = ac.createGain(), c1 = cab();
      sh.oversample = '4x';
      var kind = id === 'dist' ? 'hard' : (id === 'fuzz' ? 'fuzz' : 'soft');
      up.drive = up.fuzz = function (v) { var k = id === 'boost' ? 1.6 : (id === 'od' ? 1.5 + v / 12 : (id === 'dist' ? 3 + v / 5 : 6 + v / 3)); sh.curve = fxCurve(k, kind); pre.gain.value = id === 'fuzz' ? 2 : 1; };
      up.level = function (v) { pre.gain.value = 1 + v / 12; sh.curve = fxCurve(1.2 + v / 40, 'soft'); };
      up.tone = function (v) { tone.frequency.value = 900 + v * 60; };
      if (id === 'boost') up.level(S('level', 60)); else up.drive(S(id === 'fuzz' ? 'fuzz' : 'drive', 60));
      up.tone(S('tone', 50)); lvl.gain.value = id === 'fuzz' || id === 'dist' ? 0.2 : (id === 'boost' ? 0.26 : 0.32);
      if (lab) { lvl.gain.value = { boost: 0.9, od: 0.6 }[id] || 0.45; chain([I, pre, hp, mid, sh, tone, lvl, O]); }
      else { chain([I, pre, hp, mid, sh, tone, lvl, c1[0]]); c1[c1.length - 1].connect(O); }
    } else if (id === 'eq') {
      var lo = bq('lowshelf', 120, undefined, 0), md = bq('peaking', 800, 0.9, 0), hi = bq('highshelf', 3200, undefined, 0);
      up.low = function (v) { lo.gain.value = (v - 50) * 0.24; }; up.mid = function (v) { md.gain.value = (v - 50) * 0.24; }; up.high = function (v) { hi.gain.value = (v - 50) * 0.24; };
      up.low(S('low', 70)); up.mid(S('mid', 30)); up.high(S('high', 65));
      chain([I, lo, md, hi, O]);
    } else if (id === 'wah' || id === 'autowah') {
      var wf = bq('bandpass', 700, 5), wg = ac.createGain(), wd = ac.createGain(); wg.gain.value = 3.2; wd.gain.value = 0.15;
      chain([I, wf, wg, O]); I.connect(wd); wd.connect(O);
      if (id === 'wah') { up.pedal = function (v) { wf.frequency.setTargetAtTime(400 * Math.pow(5, v / 100), ac.currentTime, 0.03); }; up.pedal(S('pedal', 60)); }
      else { var sens = 70; up.sens = function (v) { sens = v; }; up.sens(S('sens', 70)); R.onNote = function (t) { var top = 500 + sens * 22; wf.frequency.cancelScheduledValues(t); wf.frequency.setValueAtTime(450, t); wf.frequency.linearRampToValueAtTime(top, t + 0.06); wf.frequency.setTargetAtTime(450, t + 0.08, 0.18); }; }
    } else if (id === 'octave') {
      var mx = mixer(1, 0.6);
      if (lab || (set.mode || 'up') === 'up') { var rs = shaper(1, 'rect'), rh = bq('highpass', 120, 0.7), rl = bq('lowpass', 4000, 0.7); chain([I, rs, rh, rl, mx.w]); }
      else { R.extra = { shift: -12, gain: mx.w }; }
      up.mix = function (v) { mx.w.gain.value = v / 70; }; up.mix(S('mix', 60));
    } else if (id === 'chorus' || id === 'vibrato' || id === 'flanger') {
      var dl = ac.createDelay(0.05), dl2 = ac.createDelay(0.05), mg = ac.createChannelMerger(2), fb = ac.createGain(), base = id === 'flanger' ? 0.003 : (id === 'vibrato' ? 0.006 : 0.018);
      dl.delayTime.value = base; dl2.delayTime.value = base;
      var m2 = mixer(id === 'vibrato' ? 0 : 0.75, id === 'vibrato' ? 1 : 0.7);
      I.connect(dl); I.connect(dl2); dl.connect(mg, 0, 0); dl2.connect(mg, 0, 1); mg.connect(m2.w);
      if (id === 'flanger') { dl.connect(fb); fb.connect(dl); up.feedback = function (v) { fb.gain.value = v / 120; }; up.feedback(S('feedback', 60)); }
      var l1 = lfo(1, 0.002, dl.delayTime), l2 = lfo(1, -0.002, dl2.delayTime);
      up.rate = function (v) { var r = 0.1 + v / 100 * (id === 'vibrato' ? 7 : 3); l1.o.frequency.value = r; l2.o.frequency.value = r; };
      up.depth = function (v) { var a = (id === 'flanger' ? 0.0025 : (id === 'vibrato' ? 0.004 : 0.006)) * v / 100; l1.g.gain.value = a; l2.g.gain.value = -a; };
      up.rate(S('rate', 30)); up.depth(S('depth', 60));
    } else if (id === 'phaser') {
      var ap = [0, 1, 2, 3].map(function () { return bq('allpass', 700, 0.6); }), m3 = mixer(0.7, 0.7);
      chain([I].concat(ap, [m3.w]));
      var lf = ap.map(function (f) { return lfo(0.5, 500, f.frequency); });
      up.rate = function (v) { lf.forEach(function (x) { x.o.frequency.value = 0.08 + v / 100 * 4; }); };
      up.depth = function (v) { lf.forEach(function (x) { x.g.gain.value = 100 + v * 9; }); };
      up.rate(S('rate', 25)); up.depth(S('depth', 70));
    } else if (id === 'tremolo') {
      var tg = ac.createGain(); tg.gain.value = 0.6; chain([I, tg, O]);
      var tl = lfo(5, 0.4, tg.gain);
      up.rate = function (v) { tl.o.frequency.value = 1 + v / 100 * 10; }; up.depth = function (v) { tl.g.gain.value = v / 100 * 0.5; tg.gain.value = 1 - v / 200; };
      up.rate(S('rate', 45)); up.depth(S('depth', 70));
    } else if (id === 'delay' || id === 'tape') {
      var dd = ac.createDelay(2.5), dfb = ac.createGain(), dlp = bq('lowpass', id === 'tape' ? 2600 : 9000, 0.7), m4 = mixer(1, 0.5);
      I.connect(dd); dd.connect(dlp); dlp.connect(dfb); dfb.connect(dd); dlp.connect(m4.w);
      if (id === 'tape') lfo(0.7, 0.0015, dd.delayTime);
      up.time_ms = function (v) { dd.delayTime.setTargetAtTime(Math.max(0.03, v / 1000), ac.currentTime, 0.05); };
      up.feedback = function (v) { dfb.gain.value = Math.min(0.85, v / 100 * 0.85); }; up.mix = function (v) { m4.w.gain.value = v / 80; };
      up.time_ms(S('time_ms', 375)); up.feedback(S('feedback', 35)); up.mix(S('mix', 40));
    } else if (id === 'reverb' || id === 'spring') {
      var cv = ac.createConvolver(), m5 = mixer(1, 0.4);
      cv.buffer = fxIR(ac, id === 'spring' ? 1.6 : 0.6 + S('size', 50) / 100 * 3.4, id === 'spring' ? 0.5 : 0.35, id === 'spring');
      chain([I, cv, m5.w]);
      up.size = function (v) { cv.buffer = fxIR(ac, 0.6 + v / 100 * 3.4, 0.35, false); }; up.mix = function (v) { m5.w.gain.value = v / 60; };
      up.mix(S('mix', 40));
    } else if (id === 'swell' || id === 'gate') {
      var vg = ac.createGain(); chain([I, vg, O]);
      var att = 0.5, thr = 50;
      if (id === 'swell') { up.attack = function (v) { att = 0.05 + v / 100 * 0.9; }; up.attack(S('attack', 50)); R.onNote = function (t) { vg.gain.cancelScheduledValues(t); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(1, t + att); }; }
      else { up.threshold = function (v) { thr = v; }; up.threshold(S('threshold', 50)); R.noise = true; R.onNote = function (t, next) { vg.gain.cancelScheduledValues(t); vg.gain.setValueAtTime(1, t); var close = Math.min(next, t + 0.25 + (100 - thr) / 100 * 0.6); vg.gain.setTargetAtTime(0.02, close, 0.03); }; }
    } else if (id === 'cab' && lab) {
      // a cabinet alone: low cut, a box resonance, mic presence, high cut
      var lc = bq('highpass', 90, 0.7), res = bq('peaking', 110, 1.2, 3), pres = bq('peaking', 3000, 1, 5), hc = bq('lowpass', 5200, 0.7), cm = { near: 1, far: 0 }, hv = 50;
      up.lowcut = function (v) { lc.frequency.value = 40 * Math.pow(5, v / 100); };
      up.highcut = function (v) { hv = v; hc.frequency.value = 2500 * Math.pow(4, v / 100) * (cm.near ? 1 : 0.6); };
      up.mic = function (v) { cm.near = v !== 'far'; pres.gain.value = cm.near ? 5 : -4; up.highcut(hv); };
      up.lowcut(S('lowcut', 30)); up.mic(set.mic || 'near'); up.highcut(S('highcut', 50));
      chain([I, lc, res, pres, hc, O]);
    } else if (id === 'amp') {
      // preamp clipping, then a passive-style tone stack and the power level (Tone Lab only)
      var ahp = bq('highpass', 70, 0.7), ag = ac.createGain(), ash = ac.createWaveShaper(), ab = bq('lowshelf', 120, undefined, 0), am = bq('peaking', 650, 0.7, 0), atr = bq('highshelf', 2800, undefined, 0), ao = ac.createGain();
      ash.oversample = '4x';
      up.gain = function (v) { ag.gain.value = 1 + v / 8; ash.curve = fxCurve(1 + v / 14, 'soft'); ao.gain.value = 0.2 / (1 + v / 40); };
      up.bass = function (v) { ab.gain.value = (v - 50) * 0.24; }; up.mid = function (v) { am.gain.value = (v - 50) * 0.2; }; up.treble = function (v) { atr.gain.value = (v - 50) * 0.24; };
      up.gain(S('gain', 35)); up.bass(S('bass', 50)); up.mid(S('mid', 50)); up.treble(S('treble', 55));
      chain([I, ahp, ag, ash, ab, am, atr, ao, O]);
    } else if (id === 'cab') {
      var dsh = shaper(6, 'soft'), dg = ac.createGain(), mic = bq('peaking', 3000, 1, (set.mic || 'near') === 'near' ? 5 : -4), clp = bq('lowpass', (set.mic || 'near') === 'near' ? 6500 : 3200, 0.7), chp = bq('highpass', 90, 0.7);
      dg.gain.value = 0.3;
      // "off" here means the raw amp output without a cabinet; the dry path carries that, the wet path adds the cab
      R.dryNode = function () { var a = shaper(6, 'soft'), g = ac.createGain(); g.gain.value = 0.2; return [a, g]; };
      chain([I, dsh, chp, mic, clp, dg, O]);
    } else { I.connect(O); }
    R.i = I; R.o = O;
    R.set = function (k, v) { if (up[k]) up[k](k === 'mic' ? v : Number(v)); };
    R.stop = function () { stops.forEach(function (o) { try { o.stop(); } catch (e) { /* gone */ } }); };
    return R;
  }
  // a quiet hiss the length of a loop (for the gate)
  function fxNoise(ac, secs) {
    var sr = ac.sampleRate, nb = ac.createBuffer(1, Math.floor(secs * sr), sr), nd = nb.getChannelData(0), lp = 0;
    for (var i = 0; i < nd.length; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.3; nd[i] = lp * 0.05; }
    return nb;
  }
  // note events a little ahead, cycle after cycle (wah sweeps, swells, gate)
  function fxSched(ac, t0, loopLen, on) {
    var k = 0, cyc = 0;
    var sched = function () {
      var horizon = ac.currentTime + 0.3;
      while (true) {
        var t = t0 + cyc * loopLen + on[k];
        if (t > horizon) break;
        var nx = k + 1 < on.length ? t0 + cyc * loopLen + on[k + 1] : t0 + (cyc + 1) * loopLen + on[0];
        if (t >= ac.currentTime - 0.01 && FXD.onNote) FXD.onNote(t, nx);
        k++; if (k >= on.length) { k = 0; cyc++; }
      }
    };
    sched(); FXD.tick = setInterval(sched, 100);
  }
  function fxStop() {
    var wasLab = FXD.key === 'tonelab';
    (FXD.src || []).forEach(function (s) { try { s.stop(); } catch (e) { /* gone */ } });
    if (FXD.chain) FXD.chain.stop();
    if (FXD.master) {
      var mg = FXD.mgain, lm = FXD.master, ac0 = TP.ac;
      try { if (mg && ac0) mg.gain.setTargetAtTime(0, ac0.currentTime, 0.008); } catch (e) { /* gone */ }
      setTimeout(function () { try { lm.disconnect(); } catch (e) { /* gone */ } }, 80);
      FXD.master = null; FXD.mgain = null;
    }
    if (!TP.on) audioIdle();
    if (FXD.tick) clearInterval(FXD.tick);
    if (FXD.meter) clearInterval(FXD.meter);
    FXD.meter = 0; FXD.lab = null;
    RHA.last = null;
    if (FXD.key && !document.getElementById('tabp')) tpWake(false);
    var fin = FXD.end; FXD.end = null; // the course 기타 이론 puts its lights out (thPlay)
    FXD.src = null; FXD.chain = null; FXD.tick = 0; FXD.key = ''; FXD.onNote = null; FXD.extra = null; FXD.noise = false; FXD.dryNode = null;
    $$('[data-fx="play"]').forEach(function (b) { b.innerHTML = ICON.play + '듣기'; b.setAttribute('aria-pressed', 'false'); });
    if (wasLab) tlRender();
    if (fin) fin();
  }
  // play demo `key` (lesson id + index) in a loop; the A/B switch crossfades dry and effect
  function fxPlay(key, spec) {
    fxStop(); // first: it pauses the media keeper that audioUnlock starts
    var ac = audioUnlock(true);
    if (!ac) { $$('.fx-demo[data-k="' + key + '"] .small').forEach(function (p) { p.textContent = '이 브라우저는 소리를 만들 수 없음 (Web Audio 없음)'; }); return; }
    var ph = spec.src || 'arp', buf = fxBuf(ac, ph, 0);
    FXD.key = key; FXD.set = Object.assign({}, spec.set || {}); tpWake(true);
    var ch = FXD.chain = fxBuild(ac, spec.id, FXD.set, ph), t0 = ac.currentTime + 0.08, loopLen = buf.duration;
    FXD.onNote = ch.onNote || null; FXD.extra = ch.extra || null; FXD.noise = !!ch.noise; FXD.dryNode = ch.dryNode || null;
    var dry = FXD.dry = ac.createGain(), wet = FXD.wet = ac.createGain(), master = ac.createGain();
    var lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
    master.gain.value = 0.9; master.connect(lim); lim.connect(ac.destination); FXD.master = lim; FXD.mgain = master;
    dry.gain.value = FXD.on ? 0 : 1; wet.gain.value = FXD.on ? 1 : 0;
    var srcs = [];
    function mk(b) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = loopLen; s.start(t0); srcs.push(s); return s; }
    var s0 = mk(buf);
    var dpath = FXD.dryNode ? FXD.dryNode() : null;
    if (dpath) { s0.connect(dpath[0]); dpath[0].connect(dpath[1]); dpath[1].connect(dry); } else s0.connect(dry);
    s0.connect(ch.i); ch.o.connect(wet); dry.connect(master); wet.connect(master);
    if (FXD.extra) { var s1 = mk(fxBuf(ac, ph, FXD.extra.shift)); s1.connect(FXD.extra.gain); }
    if (FXD.noise) { var sn = mk(fxNoise(ac, loopLen)); sn.connect(dry); sn.connect(ch.i); }
    FXD.src = srcs;
    if (FXD.onNote) fxSched(ac, t0, loopLen, fxOnsets(ph));
    $$('[data-fx="play"]').forEach(function (b) { var me = b.getAttribute('data-k') === key; b.innerHTML = me ? ICON.pause + '멈춤' : ICON.play + '듣기'; b.setAttribute('aria-pressed', String(me)); });
  }
  function fxAB(on) {
    FXD.on = on;
    var ac = tpAC();
    if (ac && FXD.wet) { var t = ac.currentTime; FXD.wet.gain.setTargetAtTime(on ? 1 : 0, t, 0.03); FXD.dry.gain.setTargetAtTime(on ? 0 : 1, t, 0.03); }
    $$('[data-fx="ab"]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-a') === '1') === on)); });
  }
  // a demo card: play, A/B, sliders
  var FXRANGE = { time_ms: [60, 1200, 5] };
  function fxCard(key, spec) {
    var sl = Object.keys(spec.set || {}).filter(function (k) { return typeof spec.set[k] === 'number'; }).map(function (k) {
      var r = FXRANGE[k] || [0, 100, 1], lab = FXLAB[k] || k;
      return '<label class="fx-sl"><span>' + esc(lab) + '</span><input type="range" min="' + r[0] + '" max="' + r[1] + '" step="' + r[2] + '" value="' + spec.set[k] + '" data-fxs="' + esc(k) + '" data-k="' + esc(key) + '" aria-label="' + esc(lab) + '"></label>';
    }).join('');
    var on = FXD.key === key;
    return '<div class="fx-demo" data-k="' + esc(key) + '"><div class="fx-row"><button type="button" class="btn pri" data-fx="play" data-k="' + esc(key) + '" aria-pressed="' + on + '">' + (on ? ICON.pause + '멈춤' : ICON.play + '듣기') + '</button>' +
      '<div class="seg fx-ab" role="group" aria-label="비교"><button type="button" data-fx="ab" data-a="0" aria-pressed="' + !FXD.on + '">원래 소리</button><button type="button" data-fx="ab" data-a="1" aria-pressed="' + FXD.on + '">이펙트</button></div></div>' +
      '<div class="fx-viz" data-k="' + esc(key) + '">' + fxViz(spec) + '</div>' +
      (sl ? '<div class="fx-sls">' + sl + '</div>' : '') + '<p class="small mut">' + esc(spec.label || '') + ' ' + SIGN.unit('pretend', { n: '휴대폰에서 합성한 원리 시연음·그림, Flex Prime 소리 아님', w: '합성음 · Flex Prime 소리 아님' }) + '</p></div>';
  }
  // ------------------------------------------------------- effect pictures (v0.12.0): what the knob changes
  // Drawn from the same numbers the demo uses (fxBuild); principle pictures, not measurements of Flex Prime blocks.
  var VZ = { oc: null };
  function vzOC() {
    if (VZ.oc !== null) return VZ.oc;
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    try { VZ.oc = C ? new C(1, 1, 44100) : false; } catch (e) { VZ.oc = false; }
    return VZ.oc;
  }
  // magnitude (dB) of a chain of biquads at log-spaced frequencies 40 Hz..12 kHz
  var VZF = (function () { var f = new Float32Array(120), i; for (i = 0; i < 120; i++) f[i] = 40 * Math.pow(300, i / 119); return f; })();
  function vzResp(list) {
    var oc = vzOC(), db = new Float32Array(VZF.length), i;
    if (!oc) return null;
    list.forEach(function (q) {
      var b = oc.createBiquadFilter(), m = new Float32Array(VZF.length), ph = new Float32Array(VZF.length);
      b.type = q[0]; b.frequency.value = q[1]; if (q[2] !== undefined) b.Q.value = q[2]; if (q[3] !== undefined) b.gain.value = q[3];
      b.getFrequencyResponse(VZF, m, ph);
      for (i = 0; i < VZF.length; i++) db[i] += 20 * Math.log10(Math.max(1e-4, m[i]));
    });
    return db;
  }
  function vzSvg(inner, cap) { return '<svg class="vz" viewBox="0 0 320 120" aria-hidden="true">' + inner + '</svg><p class="vz-cap">' + cap + '</p>'; }
  function vzPath(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }
  // frequency plot: x log 40 Hz..12 kHz, y -24..+18 dB
  function vzFreq(curves, cap) {
    var X = function (i) { return 30 + i / (VZF.length - 1) * 282; }, Y = function (d) { return 10 + (18 - Math.max(-24, Math.min(18, d))) / 42 * 90; };
    var g = '<line class="g0" x1="30" x2="312" y1="' + Y(0) + '" y2="' + Y(0) + '"/>' + [100, 1000, 10000].map(function (f) { var x = 30 + Math.log(f / 40) / Math.log(300) * 282; return '<line class="g" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="10" y2="100"/><text class="t" x="' + x.toFixed(1) + '" y="114" text-anchor="middle">' + (f >= 1000 ? f / 1000 + 'k' : f) + '</text>'; }).join('') +
      '<text class="t" x="26" y="' + (Y(0) + 4) + '" text-anchor="end">0 dB</text>';
    return vzSvg(g + curves.map(function (c, k) { return c ? '<path class="c' + k + '" d="' + vzPath(Array.prototype.map.call(c, function (d, i) { return [X(i), Y(d)]; })) + '"/>' : ''; }).join(''), cap);
  }
  // transfer curve (input -1..1 → output) and what a sine becomes
  function vzShape(curve, cap) {
    var n = curve.length, pts = [], wav = [], i;
    for (i = 0; i <= 60; i++) { var x = -1 + i / 30, c = curve[Math.round((x + 1) / 2 * (n - 1))]; pts.push([20 + i / 60 * 110, 60 - c * 45]); }
    for (i = 0; i <= 80; i++) { var s = Math.sin(i / 80 * Math.PI * 2) * 0.9, c2 = curve[Math.round((s + 1) / 2 * (n - 1))]; wav.push([170 + i / 80 * 140, 60 - s * 45]); }
    var out = []; for (i = 0; i <= 80; i++) { var s2 = Math.sin(i / 80 * Math.PI * 2) * 0.9, c3 = curve[Math.round((s2 + 1) / 2 * (n - 1))]; out.push([170 + i / 80 * 140, 60 - c3 * 45]); }
    return vzSvg('<line class="g0" x1="20" x2="130" y1="60" y2="60"/><line class="g0" x1="75" x2="75" y1="12" y2="108"/><path class="c1" d="M20 105L130 15"/><path class="c0" d="' + vzPath(pts) + '"/>' +
      '<text class="t" x="75" y="118" text-anchor="middle">입력 → 출력</text><line class="g0" x1="170" x2="310" y1="60" y2="60"/><path class="c1" d="' + vzPath(wav) + '"/><path class="c0" d="' + vzPath(out) + '"/><text class="t" x="240" y="118" text-anchor="middle">사인파: 회색 원래 · 흰색 뒤</text>', cap);
  }
  function vzTime(series, cap, xlab) {
    var all = []; series.forEach(function (s) { all = all.concat(s); });
    return vzSvg('<line class="g0" x1="20" x2="312" y1="100" y2="100"/>' + series.map(function (s, k) { return '<path class="c' + k + '" d="' + vzPath(s) + '"/>'; }).join('') + (xlab ? '<text class="t" x="166" y="116" text-anchor="middle">' + xlab + '</text>' : ''), cap);
  }
  function fxViz(spec) {
    if (/^(eq|wah|autowah|cab|phaser)$/.test(spec.id) && !vzOC()) return '';
    var S = function (k, d) { return spec.set && spec.set[k] !== undefined ? Number(spec.set[k]) : d; }, id = spec.id, i, pts;
    if (id === 'delay' || id === 'tape') {
      var ms = S('time_ms', 375), fb = Math.min(0.85, S('feedback', 35) / 100 * 0.85), mix = S('mix', 40) / 80, span = ms * 6, bars = '<rect class="b1" x="20" y="10" width="6" height="90"/>', h = mix * 90;
      for (i = 1; i <= 8 && i * ms <= span; i++) { bars += '<rect class="b0" x="' + (20 + i * ms / span * 285).toFixed(1) + '" y="' + (100 - Math.max(1, h)).toFixed(1) + '" width="6" height="' + Math.max(1, h).toFixed(1) + '"/>'; h *= fb * (id === 'tape' ? 0.85 : 1); }
      var bpm = function (beats) { return Math.round(60000 * beats / ms); };
      return vzSvg('<line class="g0" x1="20" x2="312" y1="100" y2="100"/>' + bars + '<text class="t" x="20" y="116">0</text><text class="t" x="305" y="116" text-anchor="end">' + Math.round(span) + ' ms</text>',
        '<b>' + Math.round(ms) + ' ms</b> = 점8분 @' + bpm(0.75) + ' BPM · 8분 @' + bpm(0.5) + ' · 4분 @' + bpm(1) + ' BPM · 막대 = 반복음 크기 (되먹임마다 줄어듦)');
    }
    if (id === 'eq') {
      var lo = (S('low', 70) - 50) * 0.24, md = (S('mid', 30) - 50) * 0.24, hi = (S('high', 65) - 50) * 0.24;
      return vzFreq([vzResp([['lowshelf', 120, undefined, lo], ['peaking', 800, 0.9, md], ['highshelf', 3200, undefined, hi]])], '저음 ' + lo.toFixed(1) + ' dB · 중음 ' + md.toFixed(1) + ' dB · 고음 ' + hi.toFixed(1) + ' dB: 0 dB 선보다 위는 키움, 아래는 깎음');
    }
    if (id === 'wah') {
      var fw = 400 * Math.pow(5, S('pedal', 60) / 100);
      return vzFreq([vzResp([['bandpass', fw, 5]]).map(function (d) { return d + 10; }), vzResp([['bandpass', 400, 5]]).map(function (d) { return d + 10; }), vzResp([['bandpass', 2000, 5]]).map(function (d) { return d + 10; })],
        '흰색 = 지금 페달 위치 <b>' + Math.round(fw) + ' Hz</b> 봉우리 · 회색 = 발뒤꿈치(400 Hz)와 발끝(2 kHz)');
    }
    if (id === 'autowah') {
      var top = 500 + S('sens', 70) * 22;
      return vzFreq([vzResp([['bandpass', top, 5]]).map(function (d) { return d + 10; }), vzResp([['bandpass', 450, 5]]).map(function (d) { return d + 10; })], '피킹 순간 봉우리가 ' + Math.round(top) + ' Hz까지 올라갔다(흰색) 450 Hz로 돌아옴(회색): 감도가 높을수록 높이');
    }
    if (id === 'cab') {
      var near = (spec.set && spec.set.mic || 'near') === 'near';
      return vzFreq([vzResp([['highpass', 90, 0.7], ['peaking', 3000, 1, near ? 5 : -4], ['lowpass', near ? 6500 : 3200, 0.7]]), vzResp([['highpass', 90, 0.7], ['peaking', 3000, 1, near ? -4 : 5], ['lowpass', near ? 3200 : 6500, 0.7]])],
        '흰색 = 지금(' + (near ? '가까운 마이크: 3 kHz 밝음, 6.5 kHz까지' : '먼 마이크: 고역이 일찍 떨어짐') + ') · 회색 = 반대 위치 · 스피커가 저역 90 Hz 아래와 고역을 자름');
    }
    if (id === 'od' || id === 'dist' || id === 'fuzz' || id === 'boost') {
      var v = id === 'boost' ? S('level', 60) : S(id === 'fuzz' ? 'fuzz' : 'drive', 60), k = id === 'boost' ? 1.2 + v / 40 : (id === 'od' ? 1.5 + v / 12 : (id === 'dist' ? 3 + v / 5 : 6 + v / 3));
      var kind = id === 'dist' ? 'hard' : (id === 'fuzz' ? 'fuzz' : 'soft');
      return vzShape(fxCurve(k, kind), { od: '부드러운 클리핑: 끝이 둥글게 눌림, 세게 칠수록 더 찌그러짐', dist: '하드 클리핑: 일정 크기에서 평평하게 잘림, 배음이 많고 공격적', fuzz: '비대칭 강한 클리핑: 위아래가 다르게 잘려 거의 사각파, 짝수 배음까지', boost: '거의 직선: 소리를 키워 앰프를 더 밀어 줌 (끝만 살짝 눌림)' }[id]);
    }
    if (id === 'comp') {
      var amt = S('amount', 60), thr = -8 - amt * 0.4, ratio = 2 + amt * 0.14, mk = amt * 0.05;
      pts = []; for (i = 0; i <= 60; i++) { var inp = -60 + i, o = inp <= thr ? inp : thr + (inp - thr) / ratio; pts.push([20 + i / 60 * 290, 100 - (o + mk + 60) / 66 * 90]); }
      return vzSvg('<line class="g0" x1="20" x2="310" y1="100" y2="100"/><path class="c1" d="M20 100L310 ' + (100 - 60 / 66 * 90).toFixed(1) + '"/><path class="c0" d="' + vzPath(pts) + '"/><line class="g" x1="' + (20 + (thr + 60) / 60 * 290).toFixed(1) + '" x2="' + (20 + (thr + 60) / 60 * 290).toFixed(1) + '" y1="10" y2="100"/><text class="t" x="166" y="116" text-anchor="middle">들어오는 크기 (dB) →</text>',
        '꺾이는 점(문턱) <b>' + thr.toFixed(0) + ' dB</b>, 그 위는 ' + ratio.toFixed(1) + ' : 1로 눌림 · 회색 = 그대로 · 작은 소리는 보정 음량만큼 올라감');
    }
    if (id === 'chorus' || id === 'vibrato' || id === 'flanger') {
      var rate = 0.1 + S('rate', 30) / 100 * (id === 'vibrato' ? 7 : 3), base = id === 'flanger' ? 3 : (id === 'vibrato' ? 6 : 18), dep = (id === 'flanger' ? 2.5 : (id === 'vibrato' ? 4 : 6)) * S('depth', 60) / 100;
      pts = []; for (i = 0; i <= 120; i++) { var tt = i / 120 * 2; pts.push([20 + i / 120 * 290, 55 - Math.sin(2 * Math.PI * rate * tt) * dep / Math.max(dep, 6) * 40]); }
      var cap = '지연 시간이 ' + (base - dep).toFixed(1) + '~' + (base + dep).toFixed(1) + ' ms 사이를 초당 ' + rate.toFixed(2) + '번 오감 (2초 그림)' + (id === 'vibrato' ? ' · 원음 없이 젖은 소리만: 음정이 흔들림' : (id === 'flanger' ? ' · 짧은 지연 + 되먹임: 빗살 모양으로 파인 대역이 위아래로 움직임' : ' · 원음과 섞여 두 대가 치는 듯'));
      return vzTime([pts], cap, '시간 (2초)');
    }
    if (id === 'phaser') {
      var pr = 0.08 + S('rate', 25) / 100 * 4, pd = 100 + S('depth', 70) * 9, oc = vzOC();
      if (!oc) return '';
      var notch = function (fc) { var tot = new Float32Array(VZF.length), out = new Float32Array(VZF.length), j; for (j = 0; j < 4; j++) { var b = oc.createBiquadFilter(), m = new Float32Array(VZF.length), ph = new Float32Array(VZF.length); b.type = 'allpass'; b.frequency.value = fc; b.Q.value = 0.6; b.getFrequencyResponse(VZF, m, ph); for (i = 0; i < VZF.length; i++) tot[i] += ph[i]; } for (i = 0; i < VZF.length; i++) out[i] = 20 * Math.log10(Math.max(1e-3, Math.abs(Math.cos(tot[i] / 2)))); return out; };
      return vzFreq([notch(Math.max(80, 700)), notch(Math.max(80, 700 - pd * 0.6)), notch(700 + pd)], '파인 대역(노치)이 ' + Math.round(Math.max(80, 700 - pd)) + '~' + Math.round(700 + pd) + ' Hz 사이를 초당 ' + pr.toFixed(2) + '번 오감 · 흰색 = 가운데, 회색 = 양 끝');
    }
    if (id === 'tremolo') {
      var tr = 1 + S('rate', 45) / 100 * 10, td = S('depth', 70) / 100;
      pts = []; for (i = 0; i <= 160; i++) { var t2 = i / 160 * 2, g = 1 - td / 2 + td / 2 * Math.sin(2 * Math.PI * tr * t2); pts.push([20 + i / 160 * 290, 100 - g * 85]); }
      return vzTime([pts], '음량이 초당 ' + tr.toFixed(1) + '번 오르내림, 가장 작을 때 ' + Math.round((1 - td) * 100) + ' % (2초 그림)', '시간 (2초)');
    }
    if (id === 'reverb' || id === 'spring') {
      var len = id === 'spring' ? 1.6 : 0.6 + S('size', 50) / 100 * 3.4;
      pts = []; for (i = 0; i <= 120; i++) { var t3 = i / 120 * 5; pts.push([20 + i / 120 * 290, 100 - (t3 < len ? Math.pow(1 - t3 / len, 2.2) : 0) * 85]); }
      return vzTime([pts], '잔향이 약 <b>' + len.toFixed(1) + '초</b>에 걸쳐 사라짐 · 섞는 양 ' + S('mix', 40) + (id === 'spring' ? ' · 스프링은 짧고 철판 울림이 섞임' : ' · 크기를 키우면 꼬리가 길어짐'), '시간 (5초)');
    }
    if (id === 'swell') {
      var at = 0.05 + S('attack', 50) / 100 * 0.9;
      pts = []; for (i = 0; i <= 120; i++) { var t4 = i / 120 * 2, env = t4 < at ? t4 / at : Math.exp(-(t4 - at) * 1.2); pts.push([20 + i / 120 * 290, 100 - env * 85]); }
      var pick = []; for (i = 0; i <= 120; i++) { var t5 = i / 120 * 2; pick.push([20 + i / 120 * 290, 100 - Math.exp(-t5 * 1.2) * 85]); }
      return vzTime([pts, pick], '흰색 = 스웰: ' + Math.round(at * 1000) + ' ms 동안 서서히 커짐 · 회색 = 원래 피킹 (어택이 즉시 나옴)', '시간 (2초)');
    }
    if (id === 'gate') {
      var thrg = S('threshold', 50), hold = 0.25 + (100 - thrg) / 100 * 0.6;
      pts = []; for (i = 0; i <= 120; i++) { var t6 = i / 120 * 1.5, sig = Math.exp(-t6 * 3); pts.push([20 + i / 120 * 290, 100 - (t6 < hold ? sig : 0.02) * 85]); }
      var raw = []; for (i = 0; i <= 120; i++) { var t7 = i / 120 * 1.5; raw.push([20 + i / 120 * 290, 100 - Math.max(Math.exp(-t7 * 3), 0.12) * 85]); }
      return vzTime([pts, raw], '흰색 = 게이트 뒤: ' + Math.round(hold * 1000) + ' ms 뒤 닫혀 잡음이 사라짐 · 회색 = 원래 (음이 줄어든 뒤 잡음이 남음)', '시간 (1.5초)');
    }
    if (id === 'octave') {
      var up = (spec.set && spec.set.mode || 'up') === 'up', mx = S('mix', 60) / 70;
      var b0 = function (x, hh, cls, lab) { return '<rect class="' + cls + '" x="' + x + '" y="' + (100 - hh) + '" width="18" height="' + hh + '"/><text class="t" x="' + (x + 9) + '" y="114" text-anchor="middle">' + lab + '</text>'; };
      return vzSvg('<line class="g0" x1="20" x2="312" y1="100" y2="100"/>' + (up ? b0(110, 80, 'b1', '원음 f') + b0(200, Math.round(80 * Math.min(1, mx)), 'b0', '2f (한 옥타브 위)') : b0(80, Math.round(80 * Math.min(1, mx)), 'b0', 'f/2 (한 옥타브 아래)') + b0(180, 80, 'b1', '원음 f')),
        (up ? '원음 주파수의 2배 소리가 섞임' : '원음 주파수의 절반 소리가 섞임') + ' · 섞는 양 ' + S('mix', 60) + ' (시연은 아래 옥타브를 별도로 합성)');
    }
    return '';
  }
  var FXLAB = { amount: '양', level: '레벨', drive: '드라이브', tone: '톤', fuzz: '퍼즈', low: '저음', mid: '중음', high: '고음', pedal: '페달 위치', sens: '감도', mix: '섞는 양', rate: '속도', depth: '깊이', feedback: '되먹임', time_ms: '시간 (ms)', size: '크기', attack: '올라오는 시간', threshold: '닫히는 문턱', dry: '원음', gain: '게인', bass: '저음', treble: '고음', lowcut: '저역 컷', highcut: '고역 컷', mic: '마이크' };

  // ------------------------------------------------------- effects course (#learn--fx, v0.10.0)
  var FXSPEC = {}, LES = D.lessons || {}, ORIG = D.origins || {}, FXCAT = {};
  Object.keys(LES.cats || {}).forEach(function (c) { (LES.cats[c].models || []).forEach(function (n) { FXCAT[n] = c; }); });
  function fxReg(key, spec) { FXSPEC[key] = spec; return fxCard(key, spec); }
  // 이펙터 학습: the plate of the kind, its name, and what it does to a sound drawn small: grey dashed before, white after.
  // The sentence is the first line of the lesson and the name of the row
  function fxMini(c) {
    var W = 120, M = 18, i, a = [], b = [], h = '', PI = Math.PI;
    function L(f, n, x0, x1) { var p = []; n = n || 90; x0 = x0 || 0; x1 = x1 || W; for (i = 0; i <= n; i++) p.push([x0 + i / n * (x1 - x0), M - f(i / n) * 15]); return vzPath(p); }
    function two(g, w) { return (g ? '<path class="g" d="' + g + '"/>' : '') + '<path class="w" d="' + w + '"/>'; }
    function sin(k, amp) { return function (x) { return Math.sin(x * PI * 2 * k) * amp; }; }
    function clip(k, amp, f) { return function (x) { return f(Math.sin(x * PI * 2 * k)) * amp; }; }
    function pk(x, m, s) { return Math.exp(-Math.pow((x - m) / s, 2)); }
    function bars(l, cls) { return l.map(function (q) { return '<path class="' + (cls || 'w') + ' b" d="M' + q[0] + ' ' + (18 - q[1] * 15).toFixed(1) + 'V' + (18 + q[1] * 15).toFixed(1) + '"/>'; }).join(''); }
    if (c === 'comp') { [1, 0.35, 0.8, 0.25, 0.95, 0.4, 0.7, 0.3].forEach(function (v, k) { a.push([8 + k * 15, v]); b.push([8 + k * 15, 0.52 + v * 0.14]); }); return '<g class="fat">' + bars(a, 'g') + '</g>' + bars(b); }
    if (c === 'boost') return two(L(sin(3, 0.4)), L(sin(3, 0.95)));
    if (c === 'drive') return two(L(sin(3, 0.95)), L(clip(3, 0.75, function (v) { return Math.tanh(v * 2.2); })));
    if (c === 'dist') return two(L(sin(3, 0.95)), L(clip(3, 0.75, function (v) { return Math.max(-1, Math.min(1, v * 3)); }), 180));
    if (c === 'fuzz') return two(L(sin(3, 0.95)), L(clip(3, 1, function (v) { return v > -0.15 ? 0.85 : -0.6; }), 240));
    if (c === 'eq') return two('M0 18H120', L(function (x) { return -0.75 * pk(x, 0.16, 0.12) + 0.65 * pk(x, 0.55, 0.13) + 0.3 * pk(x, 0.95, 0.12); }));
    if (c === 'wah') return two(L(function (x) { return -0.85 + 1.5 * pk(x, 0.25, 0.09); }) + L(function (x) { return -0.85 + 1.5 * pk(x, 0.78, 0.09); }), L(function (x) { return -0.85 + 1.75 * pk(x, 0.5, 0.09); }));
    if (c === 'pitch') return two(L(sin(2, 0.9)), L(sin(4, 0.9)));
    if (c === 'chorus') return two(L(sin(4, 0.75)), L(function (x) { return Math.sin(x * PI * 8 + 0.9 * Math.sin(x * PI * 2)) * 0.75; }) );
    if (c === 'flanger') return two('M0 6H120', L(function (x) { return 0.8 - 1.5 * Math.pow(Math.abs(Math.cos(PI * (0.6 + x * x * 7.5))), 14); }, 260));
    if (c === 'phaser') return two('M0 6H120', L(function (x) { return 0.8 - 1.5 * pk(x, 0.27, 0.07) - 1.5 * pk(x, 0.68, 0.09); }, 160));
    if (c === 'trem') return two(L(function (x) { return 0.55 + 0.42 * Math.sin(x * PI * 6 - PI / 2); }) + L(function (x) { return -0.55 - 0.42 * Math.sin(x * PI * 6 - PI / 2); }), L(function (x) { return Math.sin(x * PI * 44) * (0.55 + 0.42 * Math.sin(x * PI * 6 - PI / 2)); }, 300));
    if (c === 'delay') return bars([[8, 1]], 'g') + bars([[34, 0.72], [60, 0.48], [86, 0.3], [112, 0.17]]);
    if (c === 'reverb') { for (i = 0; i < 26; i++) b.push([14 + i * 4.1, 0.85 * Math.exp(-i / 9) * (0.75 + 0.25 * Math.sin(i * 5.1))]); return bars([[6, 1]], 'g') + '<g class="thin">' + bars(b) + '</g>'; }
    if (c === 'dyn') return two(L(function (x) { return x < 0.08 ? 0 : 0.95 * Math.exp(-(x - 0.08) * 3); }), L(function (x) { return x < 0.08 ? 0 : 0.95 * Math.pow(Math.sin(PI * Math.min(1, (x - 0.08) / 0.92)), 1.4); }));
    if (c === 'amp') return two(L(sin(2, 0.4), 90, 0, 48), L(clip(2, 0.95, function (v) { return Math.tanh(v * 2.6 + 0.4) * 0.9; }), 90, 72, 120)) + '<path class="g s" d="M53 18h12M61 13.5l4.5 4.5-4.5 4.5"/>';
    if (c === 'cab') return two('M0 8H120', L(function (x) { return 0.55 - 1.6 * pk(x, 0, 0.12) + 0.3 * pk(x, 0.6, 0.12) - 1.7 / (1 + Math.exp(-(x - 0.82) * 26)); }));
    if (c === 'synth') return two(L(sin(3, 0.8)), 'M0 18' + [0, 1, 2, 3, 4, 5].map(function (k) { return 'V5L' + (k + 1) * 20 + ' 31'; }).join(''));
    return h;
  }
  function fxMiniSvg(c) { return '<svg class="fxmini" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true">' + fxMini(c) + '</svg>'; }
  function fxList() {
    var cats = LES.order || [], CH = LES.chain || {};
    function door(go, ic, t, s) { return '<li><a class="fx-chainlink" href="' + go + '" aria-label="' + esc(t + ' · ' + s) + '"><span class="gly">' + ic + '</span><span>' + esc(t) + '</span></a></li>'; }
    return '<p><a href="#learn--effects">‹ 이펙터 사전</a></p><h2>이펙터 학습</h2>' + SIGN.note('종류별 원리 · 노브 · 조합 · Flex Prime 적용') + SIGN.note('회색 점선 = 원래 소리, 흰색 = 이펙트 뒤') + SIGN.note('시연음은 휴대폰에서 합성한 원리 소리 · 실제 블록 소리는 기기에서') +
      '<ul class="fx-cats">' + cats.map(function (c) {
        var x = LES.cats[c], n = (x.models || []).length;
        return '<li><a href="' + H('learn', 'fx', c) + '" aria-label="' + esc(x.t + ' · ' + x.one + (n ? ' · 블록 ' + n : '')) + '">' + fxMiniSvg(c) + '<span class="nm">' + SIGN.plate(FXK[c] || c, 'on', { size: 'xs', mute: true }) + '<b>' + dot(x.t.replace(/ \(.*\)$/, '')) + '</b>' + (n ? '<span class="n">' + n + '</span>' : '') + '</span></a></li>';
      }).join('') + '</ul>' +
      '<h3 class="sech">이어 보기</h3><ul class="picks">' + door('#learn--fx--chain', SVGI.path, CH.t || '순서 · 직렬 · 병렬', '블록 순서, 분기 경로, Mix 블록, Block Mix로 병렬 만들기') + door('#learn--fx--lab', GICON.pedal, 'Tone Lab', '블록을 골라 순서·직렬·병렬로 잇고 듣기, 내 기타 파일도') + '</ul>';
  }
  var FXT = { tab: 'how', dm: {} }, FXSRCN = { arp: '아르페지오', chords: '코드', riff: '리프', lead: '리드' };
  // switch a lesson's tab or demo in place (the playing demo keeps going unless it is the one hidden)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fxtab],[data-fxd],[data-fxcv]');
    if (!b) return;
    var root = $('#view');
    if (b.hasAttribute('data-fxtab')) {
      FXT.tab = b.getAttribute('data-fxtab');
      $$('#view [data-fxtab]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('#view .fx-pane[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== FXT.tab; if (!p.hidden) moRun(p, { opacity: [0, 1], transform: ['translateY(6px)', 'none'] }, { duration: 0.18 }); });
    } else if (b.hasAttribute('data-fxd')) {
      var k = Number(b.getAttribute('data-fxd')), c = b.getAttribute('data-c');
      FXT.dm[c] = k;
      if (FXD.key && FXD.key.indexOf(c + ':') === 0 && FXD.key !== c + ':' + k) fxStop();
      $$('#view [data-fxd]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('#view .fx-dw').forEach(function (p) { p.hidden = Number(p.getAttribute('data-dk')) !== k; });
    } else {
      FXCV.tab = Number(b.getAttribute('data-fxcv'));
      $$('#view [data-fxcv]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('#view .fx-pane[data-cvp]').forEach(function (p) { p.hidden = Number(p.getAttribute('data-cvp')) !== FXCV.tab; if (!p.hidden) moRun(p, { opacity: [0, 1], transform: ['translateY(6px)', 'none'] }, { duration: 0.18 }); });
    }
    if (root && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'nearest' });
  });
  function fxLines(a) { return '<ul class="fx-ul">' + (a || []).map(function (x) { return '<li>' + lx(x) + '</li>'; }).join('') + '</ul>'; }
  // a block by its name: the plate of its kind before it, where the name is one the unit has
  function blockTag(n, cls) {
    if (/ \+ /.test(n) && !cls) return '<span class="btag bt2">' + n.split(' + ').map(function (x) { return blockTag(x, ' '); }).join('<span class="mut">+</span>') + '</span>';
    var b = n.replace(/\s*[(:].*$/, ''), k = SIGN.kind(b), t = lx(n), m = k === 'etc' && b.length > 5 && D.models.filter(function (x) { return x.n.indexOf(b) === 0; })[0];
    if (m) k = SIGN.kind(m.n);
    if (k === 'etc') k = SIGN.kind(n);
    if (k === 'etc') KOK.some(function (x) { if (x[0].test(n)) { k = x[1]; return true; } return false; });
    return '<span class="btag' + (cls ? ' ' + cls : '') + '">' + (k === 'etc' ? '' : SIGN.plate(k, 'on', { size: 'xs', mute: true })) + '<span>' + t + '</span></span>';
  }
  function tagChain(a, cls) { return '<ol class="chainstrip pl' + (cls ? ' ' + cls : '') + '">' + a.map(function (n) { return '<li' + (n[1] === true ? ' class="on"' : '') + '>' + blockTag(n[1] === true ? n[0] : n) + '</li>'; }).join('') + '</ol>'; }
  // 'A → B → C: why': the blocks as plates in their order, the why under them
  function combo(x, bad) {
    var k = x.search(/: /), h = k > 0 ? x.slice(0, k) : x, w = k > 0 ? x.slice(k + 2) : '', a = h.split(/ → /);
    return '<li>' + (bad ? '<span class="wi">' + WRN + '</span>' : '') + '<div>' + (a.length > 1 ? tagChain(a) : '<b>' + lx(h) + '</b>') + (w ? '<p>' + lx(w) + '</p>' : '') + '</div></li>';
  }
  // the place of a kind in the usual order, its own plates lit
  var FXAT = { comp: ['comp'], boost: ['drive'], drive: ['drive'], dist: ['drive'], fuzz: ['drive'], eq: ['eq'], wah: ['wah'], pitch: ['pitch'], chorus: ['mod'], flanger: ['mod'], phaser: ['mod'], trem: ['mod'], delay: ['delay'], reverb: ['reverb'], dyn: ['vol'], amp: ['amp'], cab: ['cab'], synth: ['voc'] };
  function fxAt(c) {
    var l = ['pitch', 'wah', 'comp', 'eq', 'drive', 'amp', 'cab', 'mod', 'vol', 'delay', 'reverb', 'eq'], on = FXAT[c] || [];
    if (c === 'synth') l.unshift('voc');
    return SIGN.chain(l.map(function (k) { return { n: k, st: on.indexOf(k) >= 0 ? 'on' : 'same' }; }), { mute: true });
  }
  // a parameter of a block as the catalog of the unit's blocks has it (data/block_params_community.json, RF): its key, its range and
  // its options; null for a name the catalog does not have. The Gain of an amp is its GainA
  function blkPar(block, name) {
    var m = MODEL[block], amp = m && /AMP MODELS/.test(m.s), b = amp ? RF.blocks[/REVALVER/.test(m.s) ? 'ReValver Amp' : 'Amp'] : (rfBlock(block) || {}).spec, k = rfNorm(name), p;
    if (!b) return null;
    if (amp && k === 'gain') k = 'gaina';
    p = b.p.filter(function (x) { return rfNorm(x[0]) === k; })[0];
    return p ? { key: p[0], lo: p[2], hi: p[3], opt: p[4] || (p[1] === 'b' ? ['Off', 'On'] : null) } : null;
  }
  // where a value stands on its range, 0 to 1; null where there is no range or the value is not in it: then no pointer is drawn
  function parAt(p, v) { return p && !p.opt && typeof p.lo === 'number' && p.hi > p.lo && v !== null && v >= p.lo && v <= p.hi ? (v - p.lo) / (p.hi - p.lo) : null; }
  // a start value of the data: '30~40' '−24 [실험값]' '5 ms' '40 (COMP-ROSS)' → {v: its number (of two the middle), t: its words, c: where it is from,
  // q: the brackets}; words or a formula ('60000 ÷ BPM') have no number
  function startOf(x) {
    var q = [], c = '', m;
    x = String(x || '').replace(/\s*\[([^\]]*)\]/g, function (all, w) { q.push(w); return ''; }).replace(/에서 시작$/, '').replace(/\s*\(([^()]*)\)$/, function (all, w) { c = w; return ''; });
    m = /^([+-]?\d+(?:\.\d+)?)(?:~([+-]?\d+(?:\.\d+)?))?\s*(?:%|ms|Hz|dB)?$/.exec(x);
    return { v: m ? (Number(m[1]) + Number(m[2] === undefined ? m[1] : m[2])) / 2 : null, t: x.replace(/^-/, '−'), c: c, q: q };
  }
  // the knobs of a lesson on the pedals they belong to: data knobs [name, what it does, start, [pedals]], a pedal 'Gray Comp · …|low end|high end'
  // or 'Gray Comp|=' (a switch: its options are the block's own), then the start of that pedal alone ('-' none); '?' after a name: a key the
  // catalog does not have. The pointer comes from the start value and the block's range; the sentence is one tap behind
  function knobFace(k, d) {
    var ped = d[0].replace(/\?$/, ''), p = /\?$/.test(d[0]) ? null : blkPar(ped.split(' · ')[0], k[0]), sw = /^=/.test(d[1] || ''), own = d[sw ? 2 : 3], st = startOf(own === '-' ? '' : own || k[2]), sg = '', at, o, on, i, show, same, named, h;
    (String(k[1]).match(/\[[^\]]+\]/g) || []).forEach(function (w) { if (!/^\[공식/.test(w)) sg += lx(w); });
    h = '<span class="kpk" data-ped="' + esc(ped) + '" data-key="' + esc(k[0]) + '"><b>' + esc(k[0]) + (sg ? '<span class="ksg">' + sg + '</span>' : '') + '</b>';
    if (sw) {
      o = p ? p.opt || [] : d[1].slice(1).split('/'); same = function (a, b) { return a.toLowerCase().trim() === b.toLowerCase().trim(); }; named = st.t.split(/ 또는 | \/ /);
      on = named.every(function (w) { return o.some(function (x) { return same(w, x); }); }) ? o.map(function (x) { return named.some(function (w) { return same(w, x); }); }) : []; i = on.indexOf(true);
      show = o.length < 5 ? 0 : Math.max(0, Math.min(o.length - 3, i - 1));
      h += '<span class="pkc">' + o.map(function (x, n) { return o.length < 5 || (n >= show && n < show + 3) || on[n] ? '<span' + (on[n] ? ' class="on"' : '') + '>' + esc(x) + '</span>' : ''; }).join('') + (o.length > 4 ? '<small>모두 ' + o.length + '</small>' : '') + '</span>';
      if (i >= 0) st.t = '';
    } else {
      at = parAt(p, st.v);
      h += knobSvg(at) + '<span class="pke"><span>' + esc(d[1] || '') + '</span><span>' + esc(d[2] || '') + '</span></span>';
    }
    return h + (st.t || st.c || st.q.length ? '<span class="pkv">' + (st.t ? '<b>' + esc(st.t) + '</b>' : '') + (st.c ? ' <small>(' + esc(st.c) + ')</small>' : '') + st.q.map(function (w) { return ' ' + ctSign(esc(said('[' + w + ']').slice(1, -1))); }).join('') + '</span>' : '') + '</span>';
  }
  function fxKnobs(L) {
    var G = [], by = {};
    (L.knobs || []).forEach(function (k) { (k[3] || []).forEach(function (x) { var d = x.split('|'), n = d[0].replace(/\?$/, ''); if (!by[n]) { by[n] = { n: n, l: [] }; G.push(by[n]); } by[n].l.push([k, d]); }); });
    return SIGN.note('노브 바늘 = 시작값이 그 블록의 범위에서 서는 자리 · 바늘 없음 = 범위나 숫자가 없음') + '<div class="peds">' + G.map(function (g) {
      var kd = SIGN.kind(g.n.split(' · ')[0]);
      return '<details class="kped"><summary><b class="pn">' + SIGN.plate(kd === 'etc' ? (FXAT[FXT.cat] || ['etc'])[0] : kd, 'on', { size: 'xs', mute: true }) + '<span>' + esc(g.n) + '</span></b><span class="pks">' +
        g.l.map(function (x) { return knobFace(x[0], x[1]); }).join('') + '</span></summary><dl class="kv">' + g.l.map(function (x) { var k = x[0]; return '<dt>' + esc(k[0]) + '</dt><dd>' + lx(k[1]) + (k[2] ? ' <span class="ks">' + lx(k[2]) + '</span>' : '') + '</dd>'; }).join('') + '</dl></details>';
    }).join('') + '</div>';
  }
  function fxLesson(c) {
    var L = (LES.cats || {})[c];
    if (!L) return '<p>항목을 찾지 못했습니다.</p>';
    FXT.cat = c;
    var i = (LES.order || []).indexOf(c), prev = LES.order[i - 1], next = LES.order[i + 1];
    var models = (L.models || []).map(function (n) { var m = MODEL[n]; return m ? '<a class="chip" href="' + H('learn', 'model', m.k) + '">' + esc(n) + (ORIG[n] ? '<span class="og" role="img" aria-label="원본 장비 카드 있음"></span>' : '') + '</a>' : '<span class="chip">' + esc(n) + '</span>'; }).join('');
    var recipes = (L.recipes || []).map(function (id) { var t = D.tones.tones.filter(function (x) { return x.id === id; })[0]; return t ? '<a class="chip" href="' + H('learn', 'tone', t.id) + '">' + esc(t.id + ' ' + t.name) + '</a>' : ''; }).join('');
    var wh = String(L.where || ''), wk = wh.indexOf(': ');
    var panes = [
      ['how', '원리', fxLines(L.what)],
      ['knob', '노브', (L.knobs || []).length ? fxKnobs(L) : ''],
      ['mix', '조합', (wh ? '<h3 class="sech">체인 위치</h3>' + fxAt(c) + '<p class="fx-wh"><b>' + lx(wk > 0 ? wh.slice(0, wk) : wh) + '</b>' + (wk > 0 ? '<span>' + lx(wh.slice(wk + 2)) + '</span>' : '') + '</p>' : '') + ((L.good || []).length ? '<h3 class="sech">잘 맞는 조합</h3><ul class="cmb">' + L.good.map(function (x) { return combo(x); }).join('') + '</ul>' : '') +
        ((L.bad || []).length ? '<h3 class="sech">피할 조합 · 주의</h3><ul class="cmb">' + L.bad.map(function (x) { return combo(x, true); }).join('') + '</ul>' : '')],
      ['flex', 'Flex Prime', ((L.flex || []).length ? fxLines(L.flex) : '') + (models ? '<h3 class="sech">이 종류의 블록</h3><p class="chips">' + models + '</p>' + SIGN.note('블록 이름의 점 = 원본 장비 카드 있음') : '') +
        (recipes ? '<h3 class="sech">쓰는 음색 레시피</h3><p class="chips">' + recipes + '</p>' : '') + ((L.src || []).length ? '<p class="small mut" style="margin-top:18px">근거: ' + esc(L.src.join(' · ')) + '</p>' : '')]
    ].filter(function (p) { return p[2]; });
    // the first Rig with a block of this kind
    var rg = D.rigs.filter(function (x) { return (L.models || []).some(function (n) { return MODEL[n] && MODEL[n].u.indexOf(x.id) >= 0; }); })[0];
    var cur = panes.some(function (p) { return p[0] === FXT.tab; }) ? FXT.tab : panes[0][0], dm = L.demo || [], dk = Math.min(FXT.dm[c] || 0, Math.max(0, dm.length - 1));
    return '<p><a href="#learn--fx">‹ 이펙터 학습</a></p><h2 class="wpl">' + SIGN.plate(FXK[c] || c, 'on', { size: 'big', mute: true }) + '<span>' + dot(L.t).replace(/ (\(.*\))$/, ' <span class="small mut">$1</span>') + '</span><span class="n" role="img" aria-label="' + esc(String(i + 1).padStart(2, '0') + ' / ' + LES.order.length) + '">' + (i + 1) + '/' + LES.order.length + '</span></h2>' +
      '<p class="fx-one">' + esc(L.one) + '</p>' +
      (dm.length > 1 ? '<div class="seg fx-dsel" role="group" aria-label="시연">' + dm.map(function (d, k) { return '<button type="button" data-fxd="' + k + '" data-c="' + esc(c) + '" aria-pressed="' + (k === dk) + '" aria-label="' + esc('시연 ' + (k + 1) + ' · ' + (FXSRCN[d.src || 'arp'] || '')) + '">' + (k + 1) + ' ' + esc(FXSRCN[d.src || 'arp'] || '') + '</button>'; }).join('') + '</div>' : '') +
      dm.map(function (d, k) { return '<div class="fx-dw" data-dk="' + k + '"' + (k === dk ? '' : ' hidden') + '>' + fxReg(c + ':' + k, d) + '</div>'; }).join('') +
      '<div class="seg fx-tabs" role="group" aria-label="내용">' + panes.map(function (p) { return '<button type="button" data-fxtab="' + p[0] + '" aria-pressed="' + (p[0] === cur) + '">' + esc(p[1]) + '</button>'; }).join('') + '</div>' +
      panes.map(function (p) { return '<div class="fx-pane" data-pane="' + p[0] + '"' + (p[0] === cur ? '' : ' hidden') + '>' + p[2] + '</div>'; }).join('') +
      (rg ? '<p class="row"><a class="btn sm" href="' + H('dev', rg.id) + '" aria-label="' + esc('가상 기기에서 보기 · ' + rg.title) + '">' + esc('가상 기기에서 보기 · ' + rg.title) + ' ›</a></p>' : '') +
      '<div class="row fx-nav">' + (prev ? '<a class="btn ghost" href="' + H('learn', 'fx', prev) + '" aria-label="' + esc('앞 ' + LES.cats[prev].t) + '"><span>‹ ' + dot(LES.cats[prev].t.replace(/ \(.*\)$/, '')) + '</span></a>' : '') + (next ? '<a class="btn ghost" href="' + H('learn', 'fx', next) + '" aria-label="' + esc('다음 ' + LES.cats[next].t) + '"><span>' + dot(LES.cats[next].t.replace(/ \(.*\)$/, '')) + ' ›</span></a>' : '<a class="btn ghost" href="#learn--fx--chain">순서 · 직렬 · 병렬 ›</a>') + '</div>';
  }
  function fxFlow(f) {
    if (!f) return '';
    if (!(f.a || f.b)) return '<div class="fx-flow">' + tagChain(f.pre || []) + '</div>';
    return '<div class="fx-flow">' + ((f.pre || []).length ? tagChain(f.pre) : '') +
      '<div class="fx-split"><div><span class="fx-br">A</span>' + tagChain(f.a || []) + '</div><div><span class="fx-br">B</span>' + tagChain(f.b || []) + '</div></div>' +
      ((f.post || []).length ? '<div class="fx-merge" role="img" aria-label="합침 (Mix)"><b>Mix</b></div>' + tagChain(f.post) : '') + '</div>';
  }
  // order, Flex Prime paths and parallel tools, parallel builds (folded), the user's rigs (folded)
  function fxGroups(parts) {
    var G = [{ t: '순서', parts: [] }, { t: 'Flex Prime 경로 · 병렬 도구', parts: [] }, { t: '병렬 구성 예', parts: [], fold: true }, { t: '내 Rig 배선', parts: [], fold: true }];
    parts.forEach(function (p) {
      var k = /^내 Rig/.test(p.h) ? 3 : (/^(병렬|전환)/.test(p.h) ? 2 : (/Flex Prime|Mix|Block Mix|스테레오|잔향|CPU/.test(p.h) ? 1 : 0));
      G[k].parts.push(p);
    });
    return G.filter(function (g) { return g.parts.length; });
  }
  var FXCV = { tab: 0 }, FXGS = { '순서': '순서', 'Flex Prime 경로 · 병렬 도구': '경로·도구', '병렬 구성 예': '병렬 예', '내 Rig 배선': '내 Rig' };
  // where one block sits in a short chain, for the parts that compare positions: [block, base chain, place per line]
  var FXPOS = {
    '컴프 위치 세 가지': ['컴프', ['드라이브', '앰프', '캐비닛', '딜레이', '리버브'], [0, 3, 'mix']],
    'EQ 앞과 뒤': ['EQ', ['컴프', '드라이브', '앰프', '캐비닛', '딜레이', '리버브'], [1, 4]],
    '볼륨 페달 위치': ['볼륨', ['드라이브', '앰프', '캐비닛', '딜레이', '리버브'], [0, 3, 5]]
  };
  // the words of the order in Korean → the kinds they mean, for the plates before a line
  var KOK = [[/피치|와미|튜닝/, 'pitch'], [/와우|필터/, 'wah'], [/컴프/, 'comp'], [/EQ|PRE-LOW|ROOM-THR/, 'eq'], [/드라이브|퍼즈|OD/, 'drive'], [/앰프/, 'amp'], [/캐비닛|IR/, 'cab'], [/모듈레이션|코러스/, 'mod'], [/볼륨/, 'vol'], [/딜레이/, 'delay'], [/리버브/, 'reverb']];
  function koPlates(t) { return t.split(/·|→/).map(function (w) { var k = KOK.filter(function (x) { return x[0].test(w); })[0]; return k ? SIGN.plate(k[1], 'on', { size: 'sm', mute: true }) : ''; }).join(''); }
  // lines 'what: how' as the name and its words
  function lineList(a) {
    return '<ul class="fx-ul">' + a.map(function (x) { var k = x.search(/: /); return '<li>' + (k > 0 && k < 40 ? '<b>' + lx(x.slice(0, k)) + '</b> ' + lx(x.slice(k + 2)) : lx(x)) + '</li>'; }).join('') + '</ul>';
  }
  function fxPosHtml(p) {
    var spec = FXPOS[p.h];
    return '<ul class="fx-posl">' + p.lines.map(function (ln, i) {
      var at = spec[2][i], strip = '', arr;
      if (at !== undefined) {
        arr = spec[1].map(function (x) { return [x, false]; });
        if (at === 'mix') arr.unshift([spec[0], true, 'Mix 60 %']); else arr.splice(at, 0, [spec[0], true]);
        strip = '<ol class="chainstrip ko" aria-label="' + esc(arr.map(function (x) { return x[0]; }).join(' → ')) + '">' + arr.map(function (x) { return '<li' + (x[1] ? ' class="on"' : '') + '>' + koPlates(x[0]) + (x[1] ? '<span>' + esc(x[0] + (x[2] ? ' · ' + x[2] : '')) + '</span>' : '') + '</li>'; }).join('') + '</ol>';
      }
      return '<li>' + strip + '<p>' + lx(ln) + '</p></li>';
    }).join('') + '</ul>';
  }
  // the order from input to output, a plate and a name a place; the reason one tap behind
  function fxLadder(p) {
    return '<ol class="fx-ladder">' + p.lines.map(function (ln) { var k = ln.indexOf(': '), n = ln.slice(0, k); return '<li><details><summary><span class="pls">' + koPlates(n) + '</span><b>' + esc(n) + '</b></summary><p>' + lx(ln.slice(k + 2)) + '</p></details></li>'; }).join('') + '</ol>';
  }
  // the five Flex Prime signal paths drawn from PATHS: slots before the split, the two lanes, slots after
  function fxPathsHtml(p) {
    var pics = PATHS.map(function (q) {
      var w = 15, gap = 4, x = 4, h = '', y0 = 18, ya = 4, yb = 32, k, cols = q.pre + q.split + q.post;
      var step = Math.min(w + gap, 292 / Math.max(cols, 1)), bw = step - gap;
      for (k = 0; k < q.pre; k++) { h += '<rect class="pb0" x="' + x.toFixed(1) + '" y="' + y0 + '" width="' + bw.toFixed(1) + '" height="14" rx="3"/>'; x += step; }
      if (q.split) {
        var xs = x;
        h += '<path class="pl" d="M' + (xs - 2).toFixed(1) + ' 25 L' + (xs + 2).toFixed(1) + ' 11 M' + (xs - 2).toFixed(1) + ' 25 L' + (xs + 2).toFixed(1) + ' 39"/>';
        for (k = 0; k < q.split; k++) { h += '<rect class="pbA" x="' + (x + 4).toFixed(1) + '" y="' + ya + '" width="' + bw.toFixed(1) + '" height="14" rx="3"/><rect class="pbB" x="' + (x + 4).toFixed(1) + '" y="' + yb + '" width="' + bw.toFixed(1) + '" height="14" rx="3"/>'; x += step; }
        h += '<text class="pt" x="' + (xs + 5).toFixed(1) + '" y="' + (ya + 10.5) + '">A</text><text class="pt" x="' + (xs + 5).toFixed(1) + '" y="' + (yb + 10.5) + '">B</text>';
        h += '<path class="pl" d="M' + (x + 4).toFixed(1) + ' 11 L' + (x + 8).toFixed(1) + ' 25 M' + (x + 4).toFixed(1) + ' 39 L' + (x + 8).toFixed(1) + ' 25"/>';
        x += 8;
      }
      for (k = 0; k < q.post; k++) { h += '<rect class="pb0" x="' + (x + 2).toFixed(1) + '" y="' + y0 + '" width="' + bw.toFixed(1) + '" height="14" rx="3"/>'; x += step; }
      var count = q.split ? (q.pre ? '앞 ' + q.pre + ' · ' : '입력부터 ') + '갈래 ' + q.split + ' + ' + q.split + ' · 뒤 ' + q.post : '14칸 직렬';
      return '<div class="fx-path"><b>' + esc(q.name) + '</b><span class="small mut">' + count + '</span><svg viewBox="0 0 300 50" role="img" aria-label="' + esc(q.name + ': ' + count) + '">' + h + '</svg></div>';
    }).join('');
    var rest = p.lines.filter(function (ln) { return !/^(Straight|Middle Split [\d-]+|Immediate Split):/.test(ln); });
    return '<div class="fx-paths">' + pics + '</div>' + lineList(rest);
  }
  function fxPartHtml(p, fold) {
    var body, m, n = p.lines.length, up;
    if (FXPOS[p.h]) body = fxPosHtml(p);
    else if (p.h === '각 자리에 두는 이유') body = fxLadder(p);
    else if (p.h === 'Flex Prime 슬롯과 경로 5종') body = fxPathsHtml(p);
    else if (p.h === '기본 직렬 순서') {
      m = p.lines.slice(0, 2).join(' '); up = p.lines.slice(2);
      body = '<div class="kop" role="img" aria-label="' + esc(m) + '">' + m.split(/ → /).map(function (x) { return koPlates(x); }).join('') + '</div><details class="fx-ex"><summary>예: MASTER-D</summary>' + fxFlow(p.flow) + fxLines(up) + '</details>';
    } else if (p.h === '일부러 순서를 바꾸는 경우') body = '<ul class="cmb">' + p.lines.map(function (x) { return combo(x); }).join('') + '</ul>';
    else body = fxFlow(p.flow) + (p.flow && !fold ? '<details class="fx-ex"><summary>풀이 ' + n + '</summary>' + lineList(p.lines) + '</details>' : lineList(p.lines));
    return fold ? '<details class="fold fx-part"><summary><b>' + esc(p.h) + '</b></summary>' + body + '</details>' : '<section class="fx-part"><h3>' + esc(p.h) + '</h3>' + body + '</section>';
  }
  function fxChainView() {
    var C = LES.chain || { t: '순서 · 직렬 · 병렬', parts: [] }, G = fxGroups(C.parts || []), cur = Math.min(FXCV.tab, G.length - 1);
    return '<p><a href="#learn--fx">‹ 이펙터 학습</a></p><h2>' + esc(C.t) + '</h2>' +
      '<div class="seg fx-tabs" role="group" aria-label="묶음">' + G.map(function (g, k) { return '<button type="button" data-fxcv="' + k + '" aria-pressed="' + (k === cur) + '">' + esc(FXGS[g.t] || g.t) + '</button>'; }).join('') + '</div>' +
      G.map(function (g, k) { return '<div class="fx-pane" data-cvp="' + k + '"' + (k === cur ? '' : ' hidden') + '>' + g.parts.map(function (p) { return fxPartHtml(p, g.fold); }).join('') + '</div>'; }).join('') +
      '<ul class="list" style="margin-top:24px"><li><a href="#learn--fx--lab" aria-label="Tone Lab에서 직접 이어 듣기"><span class="gly">' + GICON.pedal + '</span><span class="grow"><b>Tone Lab</b></span><span class="chev" aria-hidden="true"></span></a></li></ul>' +
      '<p class="small mut">' + SIGN.proof('book', { mute: true }) + ' <a ' + docHref('09_SIGNAL_CHAIN_ENGINEERING.md') + ' aria-label="경로·Mix 블록 근거: 09 문서">09 문서</a> · 07 문서 4장</p>';
  }
  // ------------------------------------------------------- app-like shell (v0.15.2)
  // Fixed like an app by default (the owner's choice). "두 손가락 확대" lifts it for people who need page zoom (WCAG 1.4.4).
  // ZOOM is the one value the viewport, the gesture handlers and the button read; storage only remembers it
  var ZOOM = (function () { try { return localStorage.getItem('flexrig.zoom') === '1'; } catch (e) { return false; } })();
  function zoomOk() { return ZOOM; }
  function zoomApply(on) {
    var m = document.querySelector('meta[name=viewport]');
    // locking again while zoomed in: maximum-scale=1 first brings the page back to 1x, then pinch is closed
    if (m) m.setAttribute('content', 'width=device-width,initial-scale=1,' + (on ? '' : 'maximum-scale=1,minimum-scale=1,user-scalable=no,') + 'viewport-fit=cover');
    document.documentElement.classList.toggle('zoomok', on);
  }
  if (zoomOk()) zoomApply(true);
  ['gesturestart', 'gesturechange'].forEach(function (n) { document.addEventListener(n, function (e) { if (!zoomOk()) e.preventDefault(); }, { passive: false }); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (!b) return;
    var on = ZOOM = !ZOOM, kept = true;
    try { localStorage.setItem('flexrig.zoom', on ? '1' : '0'); kept = localStorage.getItem('flexrig.zoom') === (on ? '1' : '0'); } catch (x) { kept = false; }
    zoomApply(on); b.setAttribute('aria-pressed', String(on));
    var n = b.parentNode && b.parentNode.querySelector('[data-zoomnote]');
    if (n) n.textContent = kept ? '끄면 앱처럼 고정 · 켜면 브라우저 확대' : '이 화면에서만 ' + (on ? '켜짐' : '꺼짐') + ' · 브라우저가 설정을 저장하지 못해 다시 열면 고정';
  });
  var UIZ =[[1, '기본'], [1.12, '크게'], [1.25, '더 크게'], [1.4, '최대']];
  function uizSet(z) { try { localStorage.setItem('flexrig.uiz', String(z)); } catch (e) { /* this viewer only */ } document.documentElement.style.setProperty('--uiz', z); }
  (function () { var z = 1; try { z = Number(localStorage.getItem('flexrig.uiz')) || 1; } catch (e) { /* default */ } if (z !== 1) document.documentElement.style.setProperty('--uiz', z); })();
  function uizNow() { return Number(getComputedStyle(document.documentElement).getPropertyValue('--uiz')) || 1; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-uiz]');
    if (!b) return;
    uizSet(Number(b.getAttribute('data-uiz')));
    $$('[data-uiz]').forEach(function (x) { x.setAttribute('aria-pressed', String(Number(x.getAttribute('data-uiz')) === uizNow())); });
  });
  // ------------------------------------------------------- Tone Lab (v0.14.0)
  // Blocks in order, in series or split in two lanes and mixed, heard on the demo phrases or the user's own DI file.
  // The same principle engine as the demo cards (fxBuild): what order and parallel lanes change, not Flex Prime's sound.
  var TLT = {
    comp: ['컴프', 'comp', { amount: 50 }], boost: ['부스트', 'boost', { level: 50 }],
    od: ['오버드라이브', 'drive', { drive: 45, tone: 50 }], dist: ['디스토션', 'dist', { drive: 55, tone: 50 }], fuzz: ['퍼즈', 'fuzz', { fuzz: 60, tone: 50 }],
    eq: ['EQ', 'eq', { low: 50, mid: 50, high: 50 }], wah: ['와우', 'wah', { pedal: 55 }], autowah: ['오토와우', 'wah', { sens: 60 }],
    octave: ['옥타브 위', 'pitch', { mix: 40, dry: 100 }],
    amp: ['앰프', 'amp', { gain: 35, bass: 50, mid: 50, treble: 55 }], cab: ['캐비닛', 'cab', { mic: 'near', lowcut: 30, highcut: 50 }],
    chorus: ['코러스', 'chorus', { rate: 30, depth: 50, dry: 75 }], flanger: ['플랜저', 'flanger', { rate: 15, depth: 60, feedback: 40, dry: 75 }],
    phaser: ['페이저', 'phaser', { rate: 25, depth: 60, dry: 70 }], tremolo: ['트레몰로', 'trem', { rate: 45, depth: 60 }], vibrato: ['비브라토', 'trem', { rate: 20, depth: 30 }],
    delay: ['딜레이', 'delay', { time_ms: 375, feedback: 35, mix: 40, dry: 100 }], tape: ['테이프 에코', 'delay', { time_ms: 345, feedback: 25, mix: 30, dry: 100 }],
    reverb: ['리버브', 'reverb', { size: 50, mix: 40, dry: 100 }], spring: ['스프링 리버브', 'reverb', { mix: 30, dry: 100 }],
    swell: ['스웰', 'dyn', { attack: 60 }], gate: ['게이트', 'dyn', { threshold: 50 }]
  };
  var TLOPT = { mic: [['near', '마이크 가까이'], ['far', '마이크 멀리']] };
  var TLSRC = [['arp', '아르페지오'], ['chords', '코드'], ['riff', '리프'], ['lead', '리드'], ['di', '내 파일']];
  var TLLANE = { pre: '앞', a: 'A', b: 'B', post: '뒤' };
  // examples from the chain course (#learn--fx--chain), moved onto the demo blocks; delay times are dotted 8ths of the phrase
  var TLPRE = [
    { t: '기본 직렬', d: '컴프 → 드라이브 → 앰프 → 캐비닛 → 코러스 → 딜레이 → 리버브: 이 프로젝트 Rig의 기본 순서', src: 'chords', pre: ['comp', 'od', ['amp', { gain: 30 }], 'cab', 'chorus', ['delay', { time_ms: 469 }], 'reverb'] },
    { t: '딜레이를 퍼즈 앞에', d: '반복음까지 퍼즈로 찌그러져 두꺼운 벽이 됨, 되먹임은 낮게', src: 'lead', pre: ['comp', ['tape', { time_ms: 563, feedback: 20, mix: 40 }], 'fuzz', ['amp', { gain: 25 }], 'cab', 'reverb'] },
    { t: '딜레이를 퍼즈 뒤에', d: '같은 블록, 순서만 바꿈: 반복음이 또렷 (위 예시와 번갈아 듣기)', src: 'lead', pre: ['comp', 'fuzz', ['amp', { gain: 25 }], 'cab', ['tape', { time_ms: 563, feedback: 20, mix: 40 }], 'reverb'] },
    { t: '병렬: 클린 + 퍼즈', d: 'A 클린 앰프, B 퍼즈 앰프: 퍼즈가 잃는 저역과 어택을 클린 갈래가 채움', src: 'riff', par: true, pre: ['comp'], a: [['amp', { gain: 10 }], 'cab'], b: ['fuzz', ['amp', { gain: 40 }], 'cab'], post: [['tape', { time_ms: 409, mix: 20 }], 'reverb'] },
    { t: '병렬: 원음 / 공간 분리', d: 'A 원음, B 딜레이 → 리버브(원음 0): 공간 양은 A·B 비율로, 원음 어택은 그대로', src: 'lead', par: true, bal: 40, pre: ['comp', 'od', ['amp', { gain: 30 }], 'cab'], a: [], b: [['delay', { time_ms: 563, dry: 0, mix: 80 }], ['reverb', { dry: 0, mix: 80, size: 70 }]], post: [] },
    { t: '병렬: 딜레이와 리버브 나란히', d: '직렬이면 리버브가 반복음까지 번짐, 나란히 두면 반복음이 또렷', src: 'lead', par: true, pre: ['comp', 'od', ['amp', { gain: 30 }], 'cab'], a: [['delay', { time_ms: 563 }]], b: [['reverb', { dry: 0, mix: 70, size: 70 }]], post: [] },
    { t: '빈 체인', d: '블록 없이 원래 소리부터 하나씩 넣어 보기', src: 'riff', pre: [] }
  ];
  var TL = { n: 0, sel: '', di: null, msg: '', match: true, noise: false };
  function tlNew(x) { var id = typeof x === 'string' ? x : x[0]; return { u: 'b' + (++TL.n), id: id, on: true, set: Object.assign({}, TLT[id][2], typeof x === 'string' ? {} : x[1]) }; }
  function tlLoad(p) {
    TL.src = p.src || 'riff'; TL.par = !!p.par; TL.bal = p.bal === undefined ? 50 : p.bal; TL.sel = '';
    ['pre', 'a', 'b', 'post'].forEach(function (k) { TL[k] = (p[k] || []).filter(function (x) { return TLT[typeof x === 'string' ? x : x[0]]; }).map(tlNew); });
  }
  function tlState() {
    var o = { src: TL.src, par: TL.par, bal: TL.bal, match: TL.match, noise: TL.noise };
    ['pre', 'a', 'b', 'post'].forEach(function (k) { o[k] = TL[k].map(function (b) { return { id: b.id, on: b.on, set: b.set }; }); });
    return o;
  }
  function tlSave() { try { localStorage.setItem('flexrig.tonelab', JSON.stringify(tlState())); } catch (e) { /* this viewer only */ } }
  // a stored chain ({id, on, set}; unknown blocks and values are dropped): from this browser, from a file, or the one before an example
  function tlTake(s) {
    tlLoad({ src: TLSRC.some(function (x) { return x[0] === s.src; }) ? s.src : 'riff', par: s.par, bal: Number(s.bal) >= 0 && Number(s.bal) <= 100 ? Number(s.bal) : 50 });
    TL.match = s.match !== false; TL.noise = !!s.noise;
    ['pre', 'a', 'b', 'post'].forEach(function (k) {
      TL[k] = (Array.isArray(s[k]) ? s[k] : []).filter(function (b) { return b && TLT[b.id]; }).map(function (b) {
        var nb = tlNew(b.id);
        nb.on = b.on !== false;
        Object.keys(nb.set).forEach(function (key) { var v = b.set && b.set[key]; if (TLOPT[key] ? TLOPT[key].some(function (o) { return o[0] === v; }) : (typeof v === 'number' && isFinite(v))) nb.set[key] = v; });
        return nb;
      });
    });
  }
  (function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('flexrig.tonelab') || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') { tlLoad(TLPRE[0]); return; }
    tlTake(s);
  })();
  // another chain in place of the one that stands: that one is kept for 되돌리기. An example nobody touched is not worth
  // keeping: after two examples in a row 되돌리기 still brings back the own chain
  function tlKey(o) { return JSON.stringify([o.par, o.bal, o.pre, o.a, o.b, o.post]); }
  function tlSwap(fn, msg) {
    var now = tlState();
    if (!TL.undo || tlKey(now) !== TL.asis) TL.undo = now;
    fn();
    if (TL.src === 'di' && !TL.di) TL.src = 'riff';
    TL.asis = tlKey(tlState()); TL.msg = msg;
  }
  function tlFile(f) {
    var fr = new FileReader();
    fr.onload = function () {
      var s = null;
      try { s = JSON.parse(fr.result); } catch (e) { s = null; }
      if (!s || !['pre', 'a', 'b', 'post'].every(function (k) { return Array.isArray(s[k]); })) { tlSay('Tone Lab 체인 파일이 아님: ' + f.name); tlSee(); return; }
      tlSwap(function () { tlTake(s); }, '불러옴: ' + f.name);
      tlSave(); if (FXD.key === 'tonelab') tlPlay(); tlRender(); tlSee();
    };
    fr.onerror = function () { tlSay('파일을 읽지 못함: ' + f.name); tlSee(); };
    fr.readAsText(f);
  }
  // the line that says it, with 되돌리기, and the new chain under it
  function tlSee() { var m = document.getElementById('tlmsg'); if (m) m.scrollIntoView({ block: 'start' }); }
  function tlFind(u) {
    var out = null;
    ['pre', 'a', 'b', 'post'].forEach(function (k) { TL[k].forEach(function (b, i) { if (b.u === u) out = { b: b, k: k, i: i }; }); });
    return out;
  }
  // the blocks as Web Audio nodes: series lanes, or front → A and B side by side → mix → back
  function tlChain(ac) {
    var I = ac.createGain(), O = ac.createGain(), all = [], by = {}, R = { i: I, o: O, by: by };
    function run(list, from) {
      var node = from;
      list.forEach(function (b) { if (!b.on || !TLT[b.id]) return; var x = fxBuild(ac, b.id, b.set, TL.src, true); node.connect(x.i); node = x.o; all.push(x); by[b.u] = x; });
      return node;
    }
    var n = run(TL.pre, I);
    if (TL.par) {
      var ga = ac.createGain(), gb = ac.createGain(), mg = ac.createGain();
      run(TL.a, n).connect(ga); run(TL.b, n).connect(gb); ga.connect(mg); gb.connect(mg);
      R.bal = function (v) { ga.gain.value = (100 - v) / 100; gb.gain.value = v / 100; };
      R.bal(TL.bal); n = mg;
    }
    run(TL.post, n).connect(O);
    R.onNote = function (t, nx) { all.forEach(function (x) { if (x.onNote) x.onNote(t, nx); }); };
    R.stop = function () { all.forEach(function (x) { x.stop(); }); };
    return R;
  }
  function tlSay(m) { TL.msg = m; var e = document.getElementById('tlmsg'); if (e) e.textContent = m; }
  function tlPlay() {
    fxStop();
    var ac = audioUnlock(true);
    if (!ac) { tlSay('이 브라우저는 소리를 만들 수 없음 (Web Audio 없음)'); return; }
    var di = TL.src === 'di';
    if (di && !TL.di) { tlSay('파일을 아직 읽지 못함: 내 기타 파일 고르기'); return; }
    var buf = di ? TL.di.buf : fxBuf(ac, TL.src, 0), t0 = ac.currentTime + 0.08, loopLen = buf.duration;
    var ch = tlChain(ac), bus = ac.createGain(), mt = ac.createGain(), dry = FXD.dry = ac.createGain(), wet = FXD.wet = ac.createGain(), master = ac.createGain();
    var lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
    master.gain.value = 0.9; master.connect(lim); lim.connect(ac.destination); FXD.master = lim; FXD.mgain = master;
    dry.gain.value = FXD.on ? 0 : 1; wet.gain.value = FXD.on ? 1 : 0;
    var aD = ac.createAnalyser(), aW = ac.createAnalyser();
    aD.fftSize = aW.fftSize = 4096; aD.smoothingTimeConstant = aW.smoothingTimeConstant = 0.75;
    bus.connect(dry); bus.connect(aD); bus.connect(ch.i); ch.o.connect(mt); ch.o.connect(aW); mt.connect(wet); dry.connect(master); wet.connect(master);
    var s0 = ac.createBufferSource(); s0.buffer = buf; s0.loop = true; s0.loopEnd = loopLen; s0.start(t0); s0.connect(bus);
    var srcs = [s0];
    if (TL.noise) { var sn = ac.createBufferSource(); sn.buffer = fxNoise(ac, loopLen); sn.loop = true; sn.start(t0); sn.connect(bus); srcs.push(sn); }
    FXD.src = srcs; FXD.chain = ch; FXD.key = 'tonelab'; FXD.hash = location.hash; tpWake(true);
    FXD.lab = { ac: ac, bus: bus, mt: mt, aD: aD, aW: aW, pD: 0, pW: 0, g: 1, td: new Float32Array(4096), tw: new Float32Array(4096), fd: new Float32Array(2048) };
    FXD.onNote = function (t, nx) { if (FXD.chain && FXD.chain.onNote) FXD.chain.onNote(t, nx); };
    var on = di ? TL.di.on : fxOnsets(TL.src);
    if (on.length) fxSched(ac, t0, loopLen, on);
    FXD.meter = setInterval(tlMeter, 120);
    $$('[data-fx="play"]').forEach(function (b) { var me = b.getAttribute('data-k') === 'tonelab'; b.innerHTML = me ? ICON.pause + '멈춤' : ICON.play + '듣기'; b.setAttribute('aria-pressed', String(me)); });
  }
  // a changed chain while playing: the phrase keeps going, the new blocks take over
  function tlRebuild() {
    var L = FXD.lab;
    if (FXD.key !== 'tonelab' || !L) return;
    var old = FXD.chain, ch = tlChain(L.ac);
    L.bus.connect(ch.i); ch.o.connect(L.mt); ch.o.connect(L.aW);
    FXD.chain = ch; L.pW = 0;
    old.i.gain.value = 0;
    try { L.bus.disconnect(old.i); } catch (e) { /* silenced above */ }
    setTimeout(function () { try { old.o.disconnect(); } catch (e) { /* gone */ } old.stop(); }, 60);
  }
  function tlPow(an, buf) {
    var n = an.fftSize, s = 0, pk = 0, i, v;
    if (an.getFloatTimeDomainData) an.getFloatTimeDomainData(buf);
    else { var b8 = new Uint8Array(n); an.getByteTimeDomainData(b8); for (i = 0; i < n; i++) buf[i] = (b8[i] - 128) / 128; }
    for (i = 0; i < n; i++) { v = buf[i]; s += v * v; if (Math.abs(v) > pk) pk = Math.abs(v); }
    return s / n;
  }
  function tlDb(p) { return p > 1e-10 ? 10 * Math.log10(p) : -100; }
  // level (RMS) of the original and the chain; with matching on, the chain is brought to the original's level
  function tlMeter() {
    var L = FXD.lab;
    if (!L || FXD.key !== 'tonelab') return;
    var a = tlPow(L.aD, L.td), b = tlPow(L.aW, L.tw);
    L.pD = L.pD ? L.pD * 0.8 + a * 0.2 : a; L.pW = L.pW ? L.pW * 0.8 + b * 0.2 : b;
    var g = L.pD > 1e-8 && L.pW > 1e-8 ? Math.max(0.05, Math.min(4, Math.sqrt(L.pD / L.pW))) : 1;
    L.g = TL.match ? g : 1;
    try { L.mt.gain.setTargetAtTime(L.g, L.ac.currentTime, 0.3); } catch (e) { /* closed */ }
    var lv = document.getElementById('tllv');
    if (lv) lv.textContent = TL.lv = '원래 ' + tlDb(L.pD).toFixed(1) + ' dB · 체인 ' + tlDb(L.pW).toFixed(1) + ' dB' + (TL.match ? ' · 맞춤 ' + (20 * Math.log10(L.g)).toFixed(1) + ' dB' : ' · 차이 ' + (tlDb(L.pW) - tlDb(L.pD)).toFixed(1) + ' dB (맞춤 꺼짐)');
    tlSpec(L);
  }
  var TLF = (function () { var a = []; for (var i = 0; i <= 96; i++) a.push(40 * Math.pow(300, i / 96)); return a; })(); // 40 Hz .. 12 kHz
  function tlY(db) { return 8 + (Math.max(-110, Math.min(-20, db)) + 20) / -90 * 96; }
  function tlSpec(L) {
    var pd = document.getElementById('tlsd'), pw = document.getElementById('tlsw'), sc = document.getElementById('tlsc');
    if (!pd || !pw) return;
    var sr = L.ac.sampleRate, N = L.aD.frequencyBinCount, off = 20 * Math.log10(L.g || 1);
    function curve(an, add) {
      an.getFloatFrequencyData(L.fd);
      var k0 = 0;
      return vzPath(TLF.map(function (f, i) {
        var k1 = Math.max(k0 + 1, Math.min(N - 1, Math.round(f / (sr / 2) * N))), p = 0, c = 0, k;
        for (k = k0; k < k1; k++) { if (isFinite(L.fd[k])) p += Math.pow(10, L.fd[k] / 10); c++; }
        k0 = k1;
        return [22 + i / 96 * 292, tlY((p > 0 ? 10 * Math.log10(p / c) : -120) + add)];
      }));
    }
    pd.setAttribute('d', curve(L.aD, 0));
    pw.setAttribute('d', curve(L.aW, off));
    if (sc) { var pts = [], g = L.g || 1; for (var i = 0; i < 256; i++) pts.push([i * 320 / 255, 24 - Math.max(-1, Math.min(1, L.tw[i * 4] * g)) * 22]); sc.setAttribute('d', vzPath(pts)); }
  }
  function tlSpecSvg() {
    var g = '', X = function (f) { return (22 + Math.log(f / 40) / Math.log(300) * 292).toFixed(1); };
    [100, 1000, 10000].forEach(function (f) { g += '<line class="g" x1="' + X(f) + '" x2="' + X(f) + '" y1="8" y2="104"/><text class="t" x="' + X(f) + '" y="117" text-anchor="middle">' + (f >= 1000 ? f / 1000 + 'k' : f) + '</text>'; });
    [-40, -70, -100].forEach(function (d) { var y = tlY(d).toFixed(1); g += '<line class="g" x1="22" x2="314" y1="' + y + '" y2="' + y + '"/><text class="t" x="0" y="' + (Number(y) + 3) + '">' + d + '</text>'; });
    return '<svg class="vz" viewBox="0 0 320 120" aria-hidden="true">' + g + '<path id="tlsd" class="c1" d=""/><path id="tlsw" class="c0" d=""/></svg>' +
      '<svg class="vz tl-sc" viewBox="0 0 320 48" aria-hidden="true"><line class="g0" x1="0" x2="320" y1="24" y2="24"/><path id="tlsc" class="c0" d=""/></svg>' +
      '<p class="vz-cap">주파수 분석 (Hz, dB): 회색 점선 원래 소리 · <b>흰색 체인</b>, 음량 맞춤 반영 · 아래 줄은 체인 파형</p>';
  }
  // the user's own guitar file (best: a DI recording, no effects): first 30 s, mono, normalised; note starts found by level
  function tlOnsets(d, sr) {
    var hop = 512, out = [], hist = [], last = -1, i, j;
    for (i = 0; i + hop <= d.length; i += hop) {
      var s = 0, avg = 0, t = i / sr;
      for (j = i; j < i + hop; j++) s += d[j] * d[j];
      var r = Math.sqrt(s / hop);
      for (j = 0; j < hist.length; j++) avg += hist[j] / hist.length;
      if (r > 0.03 && r > avg * 1.8 + 0.005 && t - last > 0.09) { out.push(t); last = t; }
      hist.push(r); if (hist.length > 8) hist.shift();
    }
    return out;
  }
  // a WAV: its format chunk and the first `secs` of samples, rebuilt as a small WAV; chunks are read one header at a
  // time, so large metadata chunks (bext, iXML, JUNK) before the samples are skipped without reading them
  // from (v0.21.0, optional): seconds to skip before the cut, in whole frames
  function tlWavCut(f, secs, done, from) {
    function rd(a, b, cb) { var r = new FileReader(); r.onload = function () { cb(r.result); }; r.onerror = function () { cb(null); }; r.readAsArrayBuffer(f.slice(a, b)); }
    var lost = 'WAV 안에서 소리 부분을 찾지 못함';
    rd(0, 12, function (h) {
      if (!h || h.byteLength < 12) return done(null);
      var v = new DataView(h), id0 = v.getUint32(0, false);
      if (v.getUint32(8, false) !== 0x57415645 || (id0 !== 0x52494646 && id0 !== 0x52463634)) return done(null);
      if (id0 === 0x52463634) return done(null, 'RF64(큰 WAV 형식)은 읽지 못함: 일반 WAV로 내보내기');
      var fmt = null;
      (function walk(p, n) {
        if (p + 8 > f.size || n > 64) return done(null, lost);
        rd(p, p + 8, function (ch) {
          if (!ch || ch.byteLength < 8) return done(null, lost);
          var w = new DataView(ch), id = w.getUint32(0, false), sz = w.getUint32(4, true);
          if (id === 0x666d7420) { rd(p + 8, p + 8 + sz, function (body) { if (!body || body.byteLength < 16) return done(null, lost); fmt = body; walk(p + 8 + sz + (sz % 2), n + 1); }); return; }
          if (id !== 0x64617461) { walk(p + 8 + sz + (sz % 2), n + 1); return; }
          if (!fmt) return done(null, lost);
          var fv = new DataView(fmt), byteRate = fv.getUint32(8, true), align = fv.getUint16(12, true) || 1;
          if (!sz || sz === 0xFFFFFFFF) sz = f.size - p - 8;
          // external review A03: a start at or past the end is an error, not the last frame
          var have = Math.min(sz, f.size - p - 8), skip = Math.floor((from || 0) * byteRate / align) * align;
          if (have < align) return done(null, lost);
          if (skip >= have) return done(null, '시작 시각이 파일 길이를 넘음');
          var keep = Math.min(have - skip, Math.floor(secs * byteRate / align) * align); // bytes, whole frames
          keep -= keep % align;
          if (keep <= 0) return done(null, '시작 시각이 파일 길이를 넘음');
          rd(p + 8 + skip, p + 8 + skip + keep, function (pcm) {
            if (!pcm) return done(null, lost);
            var out = new ArrayBuffer(20 + fmt.byteLength + 8 + pcm.byteLength), o = new DataView(out), u = new Uint8Array(out), q = 20 + fmt.byteLength;
            o.setUint32(0, 0x52494646, false); o.setUint32(4, out.byteLength - 8, true); o.setUint32(8, 0x57415645, false);
            o.setUint32(12, 0x666d7420, false); o.setUint32(16, fmt.byteLength, true); u.set(new Uint8Array(fmt), 20);
            o.setUint32(q, 0x64617461, false); o.setUint32(q + 4, pcm.byteLength, true); u.set(new Uint8Array(pcm), q + 8);
            done(out);
          });
        });
      })(12, 0);
    });
  }
  // a load that fails: say why; a saved file that no longer reads leaves the lab on a demo phrase
  function tlDiFail(msg, fresh) {
    tlSay(msg);
    if (!fresh && TL.src === 'di' && !TL.di) { TL.src = 'riff'; tlSave(); tlRender(); }
  }
  // each load has a number: a slower earlier load (the saved file, or a previous pick) never replaces a newer one
  function tlDiFile(f, fresh, name) {
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext, seq = TL.diSeq = (TL.diSeq || 0) + 1;
    name = name || f.name || '내 파일';
    if (!C) { tlDiFail('이 브라우저는 파일 소리를 읽지 못함', fresh); return; }
    tlSay('파일 읽는 중: ' + name);
    tlWavCut(f, 30, function (wav, why) {
      if (seq !== TL.diSeq) return;
      if (wav) return tlDiDecode(C, wav, fresh ? new Blob([wav], { type: 'audio/wav' }) : null, name, seq);
      if (why) return tlDiFail(why + ' · ' + name, fresh);
      if (f.size > 3 * 1024 * 1024) return tlDiFail('WAV가 아닌 파일은 3 MB까지 (약 3분): 30초 정도로 잘라서 넣기 · ' + name, fresh);
      var fr = new FileReader();
      fr.onload = function () { if (seq === TL.diSeq) tlDiDecode(C, fr.result, fresh ? f : null, name, seq); };
      fr.onerror = function () { if (seq === TL.diSeq) tlDiFail('파일을 읽지 못함: ' + name, fresh); };
      fr.readAsArrayBuffer(f);
    });
  }
  function tlDiDecode(C, data, keepBlob, name, seq) {
    var oc = null;
    try { oc = new C(1, 1, 44100); } catch (e) { tlDiFail('파일 소리를 읽지 못함', !!keepBlob); return; }
    var bad = function () { if (seq === TL.diSeq) tlDiFail('소리 파일로 읽지 못함: ' + name, !!keepBlob); };
    var ok = function (buf) {
      if (seq !== TL.diSeq) return;
      var n = Math.min(buf.length, Math.floor(30 * buf.sampleRate)), d = new Float32Array(n), ch = buf.numberOfChannels, i, c, pk = 0;
      for (c = 0; c < ch; c++) { var s = buf.getChannelData(c); for (i = 0; i < n; i++) d[i] += s[i] / ch; }
      for (i = 0; i < n; i++) if (Math.abs(d[i]) > pk) pk = Math.abs(d[i]);
      if (pk < 1e-4) { tlDiFail('소리가 거의 없는 파일: ' + name, !!keepBlob); return; }
      var out = oc.createBuffer(1, n, buf.sampleRate), o = out.getChannelData(0);
      for (i = 0; i < n; i++) o[i] = d[i] / pk * 0.7;
      TL.di = { name: name, buf: out, on: tlOnsets(o, buf.sampleRate) };
      TL.msg = '';
      if (keepBlob) { TL.src = 'di'; tlSave(); fdbSave('tonelab:di', { name: name, blob: keepBlob }, tlSay); }
      if (FXD.key === 'tonelab' && TL.src === 'di') tlPlay();
      tlRender();
    };
    try { var pr = oc.decodeAudioData(data, ok, bad); if (pr && pr.then) pr.then(null, function () { /* bad() said it */ }); } catch (e) { bad(); }
  }
  function tlDiRestore() {
    if (TL.diTry || TL.di) return;
    TL.diTry = true;
    fdbGet('tonelab:di', function (x) { if (x && x.blob) tlDiFile(x.blob, false, x.name); else if (TL.src === 'di') { TL.src = 'riff'; TL.msg = '지난번 DI 파일이 이 브라우저에 남아 있지 않음: 다시 넣기 (저장 실패·사이트 데이터 삭제·개인정보 보호 모드)'; tlSave(); tlRender(); } });
  }
  // 듣기 and 원래 소리 · 체인 stay in sight while a block further down is set. The line of the two levels (#tllv) changes eight times a
  // second above the chain: its text is kept over a redraw and it always has the room of two lines, or the block under the thumb would
  // move between touching and letting go (Safari does not hold the page still when something above it grows), and the press be lost
  function tlBarHtml() {
    var on = FXD.key === 'tonelab';
    return '<button type="button" class="btn pri" data-fx="play" data-k="tonelab" aria-pressed="' + on + '">' + (on ? ICON.pause + '멈춤' : ICON.play + '듣기') + '</button>' +
      '<div class="seg fx-ab" role="group" aria-label="비교"><button type="button" data-fx="ab" data-a="0" aria-pressed="' + !FXD.on + '">원래 소리</button><button type="button" data-fx="ab" data-a="1" aria-pressed="' + FXD.on + '">체인</button></div>';
  }
  function tlPlayHtml() {
    var on = FXD.key === 'tonelab';
    return '<div class="seg tl-src" role="group" aria-label="입력 소리">' + TLSRC.map(function (s) { return '<button type="button" data-tl="src" data-a="' + s[0] + '" aria-pressed="' + (TL.src === s[0]) + '"' + (s[0] === 'di' && !TL.di ? ' disabled' : '') + '>' + esc(s[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="row tl-opt"><label class="btn sm tp-pick">내 기타 파일 고르기<input type="file" id="tldi" accept="audio/*,.wav,.mp3,.m4a,.aac,.flac"></label>' +
      '<button type="button" class="btn sm" data-tl="match" aria-pressed="' + TL.match + '">음량 맞춤</button><button type="button" class="btn sm" data-tl="noise" aria-pressed="' + TL.noise + '">잡음 섞기</button></div>' +
      '<p class="small mut">' + (TL.di ? '내 파일: ' + esc(TL.di.name) + ' · ' + TL.di.buf.duration.toFixed(1) + '초 · 음 시작 ' + TL.di.on.length + '곳' : '이펙트 없이 녹음한 기타(DI) · 앞 30초') + '</p>' + SIGN.note('내 파일: 이펙트 없이 녹음한 기타(DI)가 가장 잘 맞음 · 앞 30초 · 이 브라우저에만 저장') +
      '<p class="small tl-lv" id="tllv" role="status">' + (on ? esc(TL.lv || '') : '듣기를 누르면 원래 소리와 체인의 음량(RMS)을 잼') + '</p>' +
      '<div class="fx-viz">' + tlSpecSvg() + '</div>' +
      '<p class="small" id="tlmsg" role="status">' + esc(TL.msg || '') + '</p>' + (TL.undo ? '<p class="row"><button type="button" class="btn sm" data-tl="undo" aria-label="되돌리기 · 앞 체인으로">되돌리기</button></p>' : '') +
      '<p class="small mut">' + SIGN.unit('pretend', { n: '휴대폰에서 합성한 원리 시연음, Flex Prime 소리 아님', w: '합성음 · Flex Prime 소리 아님' }) + '</p>' + SIGN.note('음량 맞춤: 체인을 원래 소리와 같은 음량으로 맞춰 "커서 좋게 들리는" 착각을 줄임');
  }
  function tlLane(k, lab) {
    return '<div class="tl-lane">' + (k === 'a' || k === 'b' ? '<span class="fx-br">' + lab + '</span>' : '<span class="tl-lk">' + esc(lab) + '</span>') + '<ol class="chainstrip">' +
      TL[k].map(function (b) { var nm = TLT[b.id][0]; return '<li><button type="button" class="tl-b' + (b.on ? '' : ' off') + '" data-tl="sel" data-a="' + b.u + '" aria-pressed="' + (TL.sel === b.u) + '"' + (b.on ? '' : ' aria-label="' + esc(nm) + ' 꺼짐"') + '>' + SIGN.plate(FXK[TLT[b.id][1]] || TLT[b.id][1], b.on ? 'on' : 'off', { size: 'sm', mute: true }) + '<span>' + esc(nm) + '</span></button></li>'; }).join('') +
      '<li><button type="button" class="tl-b add" data-tl="add" data-a="' + k + '" aria-label="' + esc(lab) + '에 블록 넣기">+</button></li></ol></div>';
  }
  function tlEditor(x) {
    var b = x.b, T = TLT[b.id], L = (LES.cats || {})[T[1]], last = TL[x.k].length - 1;
    var sl = Object.keys(b.set).map(function (k) {
      if (TLOPT[k]) return '<div class="seg" role="group" aria-label="' + esc(FXLAB[k] || k) + '">' + TLOPT[k].map(function (o) { return '<button type="button" data-tl="opt" data-a="' + k + ':' + o[0] + '" aria-pressed="' + (b.set[k] === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
      var r = FXRANGE[k] || [0, 100, 1], lab = FXLAB[k] || k;
      return '<label class="fx-sl"><span>' + esc(lab) + '</span><input type="range" min="' + r[0] + '" max="' + r[1] + '" step="' + r[2] + '" value="' + b.set[k] + '" data-tls="' + k + '" data-u="' + b.u + '" aria-label="' + esc(lab) + '"></label>';
    }).join('');
    return '<div class="card tl-ed"><div class="row"><b class="grow">' + esc(T[0]) + ' <span class="small mut">' + (TL.par || TL.post.length ? TLLANE[x.k] + ' 줄 ' : '') + (x.i + 1) + '번째</span></b>' + (L ? '<a class="small" href="' + H('learn', 'fx', T[1]) + '">' + esc(L.t) + ' 배우기 ›</a>' : '') + '</div>' +
      '<div class="row"><button type="button" class="btn sm" data-tl="on" aria-pressed="' + b.on + '">' + (b.on ? '켜짐' : '꺼짐') + '</button>' +
      '<button type="button" class="btn sm" data-tl="mv" data-a="-1"' + (x.i === 0 ? ' disabled' : '') + '>‹ 앞으로</button><button type="button" class="btn sm" data-tl="mv" data-a="1"' + (x.i === last ? ' disabled' : '') + '>뒤로 ›</button>' +
      (TL.par ? '<button type="button" class="btn sm" data-tl="lane">다른 줄로</button>' : '') + '<button type="button" class="btn sm warn" data-tl="del">빼기</button></div>' +
      '<div class="fx-sls">' + sl + '</div></div>';
  }
  function tlFlex() {
    var lanes = TL.par ? ['pre', 'a', 'b', 'post'] : ['pre', 'post'], n = 0, rows = '';
    lanes.forEach(function (k) {
      TL[k].forEach(function (b) {
        n++;
        var T = TLT[b.id], L = (LES.cats || {})[T[1]] || {};
        var ms = (L.models || []).slice(0, 3).map(function (nm) { var m = MODEL[nm]; return m ? '<a class="chip" href="' + H('learn', 'model', m.k) + '">' + esc(nm) + '</a>' : '<span class="chip">' + esc(nm) + '</span>'; }).join('');
        rows += '<li><div class="pl-h"><b>' + (TL.par || TL.post.length ? TLLANE[k] + ' · ' : '') + esc(T[0]) + (b.on ? '' : ' (꺼짐)') + '</b></div>' + (ms ? '<p class="chips">' + ms + '</p>' : '') + '</li>';
      });
    });
    var path = TL.par ? '분기 경로 (Immediate · Middle Split 등): 앞 ' + TL.pre.length + ' · A ' + TL.a.length + ' · B ' + TL.b.length + ' · 뒤 ' + TL.post.length + '칸, 갈래별 칸 수는 경로마다 정해져 있음' : 'Straight 경로 (14칸 직렬)';
    return '<h3 class="sech">Flex Prime에서 만들기</h3><details class="fold fx-part tl-flex"' + (TL.flexOpen ? ' open' : '') + '><summary><span class="grow"><b>' + esc(path) + '</b><span class="small mut"> · 블록 ' + n + '개 / 14칸</span> ' + (n > 14 ? badge('14칸 넘음', 'b-warn') : '') + '</span></summary><div class="snd-b">' + (rows ? '<ul class="plist">' + rows + '</ul>' : '') +
      '<p class="small mut">블록마다 같은 종류의 기기 블록 예 (이펙터 학습의 목록) · 시연 블록은 원리 모형이라 기기 블록과 소리가 다름 [추론] · 경로: <a href="#learn--fx--chain">순서 · 직렬 · 병렬</a></p></div></details>' +
      '<div class="row tl-exp"><button type="button" class="btn sm" data-tl="export">체인 내보내기 (JSON)</button><label class="btn sm tp-pick">체인 불러오기<input type="file" id="tlimp" accept=".json,application/json"></label></div><textarea id="tlexp" class="entry mono" readonly hidden aria-label="체인 JSON (복사용)"></textarea>';
  }
  function tlChainHtml() {
    var x = tlFind(TL.sel), h = '<h3 class="sech">신호 체인</h3><div class="row tl-par"><button type="button" class="btn sm" data-tl="par" aria-pressed="' + TL.par + '">두 갈래로 나누기 (병렬)</button>' + SIGN.note(TL.par ? '앞 → A·B 나란히 → 합침 → 뒤' : '신호 체인: 입력 → 순서대로 → 출력') + '</div>';
    if (!TL.par) h += tlLane('pre', TL.post.length ? '앞' : '직렬') + (TL.post.length ? tlLane('post', '뒤') : '');
    else h += tlLane('pre', '앞') + '<div class="fx-split">' + tlLane('a', 'A') + tlLane('b', 'B') + '</div>' +
      '<div class="fx-merge">합침 (Mix)</div><label class="fx-sl"><span>A ↔ B</span><input type="range" min="0" max="100" step="1" value="' + TL.bal + '" data-tlbal="1" aria-label="A와 B 비율"></label>' + tlLane('post', '뒤');
    if (!TL.par && (TL.a.length || TL.b.length)) h += '<p class="small mut">A·B 갈래 블록 ' + (TL.a.length + TL.b.length) + '개는 병렬을 켜면 다시 쓰임</p>';
    h += x ? tlEditor(x) : '<p class="small mut">블록을 누르면 설정 · 켜고 끄기 · 순서 바꾸기</p>';
    return h + tlFlex();
  }
  function tlAddSheet(k) {
    var have = {};
    Object.keys(TLT).forEach(function (id) { (have[TLT[id][1]] = have[TLT[id][1]] || []).push(id); });
    return '<div class="tl-add">' + (LES.order || []).filter(function (c) { return have[c]; }).map(function (c) {
      return '<p class="small mut">' + SIGN.plate(FXK[c] || c, 'on', { size: 'xs', mute: true }) + ' ' + esc(LES.cats[c].t) + '</p><div class="row">' + have[c].map(function (id) { return '<button type="button" class="btn sm" data-tl="put" data-a="' + k + ':' + id + '">' + esc(TLT[id][0]) + '</button>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }
  // redraw the two live regions in place; focus goes back to the control that was pressed
  function tlRender() {
    var ae = document.activeElement, key = ae && ae.getAttribute ? [ae.getAttribute('data-tl') || ae.getAttribute('data-fx'), ae.getAttribute('data-a')] : null;
    var pl = document.getElementById('tlplay'), ch = document.getElementById('tlchain'), was = {};
    if (ch && mo()) $$('#tlchain .tl-b[data-tl="sel"]').forEach(function (b) { was[b.getAttribute('data-a')] = b.getBoundingClientRect(); });
    if (pl) { pl.innerHTML = tlPlayHtml(); document.getElementById('tlbar').innerHTML = tlBarHtml(); }
    if (ch) ch.innerHTML = tlChainHtml();
    if (ch && mo()) $$('#tlchain .tl-b[data-tl="sel"]').forEach(function (b) {
      var r0 = was[b.getAttribute('data-a')], r1 = b.getBoundingClientRect(), M = mo();
      if (!r0) { moRun(b, { opacity: [0, 1], transform: ['scale(.85)', 'scale(1)'] }, { type: M.spring, visualDuration: 0.3, bounce: 0.2 }); return; }
      var z = uizNow(), dx = (r0.left - r1.left) / z, dy = (r0.top - r1.top) / z;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moRun(b, { transform: ['translate(' + dx + 'px,' + dy + 'px)', 'translate(0,0)'] }, { type: M.spring, visualDuration: 0.34, bounce: 0.15 });
    });
    if (key && key[0]) {
      var t = [].filter.call(document.querySelectorAll('#tlplay [data-tl],#tlbar [data-fx],#tlchain [data-tl]'), function (e) { return (e.getAttribute('data-tl') || e.getAttribute('data-fx')) === key[0] && e.getAttribute('data-a') === key[1]; })[0];
      if (t && !t.disabled) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
    }
  }
  // an example as its plates; two lanes stand one over the other
  function tlPreChain(p) {
    function l(a) { return SIGN.chain((a || []).map(function (x) { var id = Array.isArray(x) ? x[0] : x; return { n: FXK[TLT[id][1]] || TLT[id][1] }; }), { mute: true }); }
    return '<span class="tlc" aria-hidden="true">' + ((p.pre || []).length ? l(p.pre) : p.par ? '' : '<i class="none">+</i>') + (p.par ? '<span class="two">' + l(p.a) + l(p.b) + '</span>' : '') + ((p.post || []).length ? l(p.post) : '') + '</span>';
  }
  function tlView() {
    tlDiRestore();
    return '<p><a href="#learn--fx">‹ 이펙터 학습</a></p><h2>Tone Lab</h2>' + SIGN.note('블록 조합 · 순서 · 직렬과 병렬: 같은 연주에 블록을 넣고 순서와 갈래를 바꾸며 무엇이 달라지는지 듣기') +
      '<div class="fx-row tl-bar" id="tlbar">' + tlBarHtml() + '</div><div class="fx-demo tl-play" id="tlplay">' + tlPlayHtml() + '</div>' +
      '<div id="tlchain">' + tlChainHtml() + '</div>' +
      '<h3 class="sech">예시 체인</h3><ul class="list tl-pre">' + TLPRE.map(function (p, i) { return '<li><button type="button" data-tl="preset" data-a="' + i + '" aria-label="' + esc(p.t + ' · ' + p.d) + '"><span class="grow"><b>' + esc(p.t) + '</b>' + tlPreChain(p) + '</span></button></li>'; }).join('') + '</ul>' +
      SIGN.note('예시는 순서 · 직렬 · 병렬의 구성을 시연 블록으로 옮긴 것 · 블록과 설정은 이 브라우저에 저장') + '<p class="small"><a href="#learn--fx--chain">순서 · 직렬 · 병렬</a></p>';
  }
  function tlCmd(c, a) {
    var x = tlFind(TL.sel), restart = false, rebuild = false;
    if (c === 'add') { openSheet('블록 넣기 · ' + (TL.par || TL.post.length ? TLLANE[a] + ' 줄' : '직렬'), tlAddSheet(a)); return; }
    if (c === 'put') { var p = String(a).split(':'); if (!TL[p[0]] || !TLT[p[1]]) return; var nb = tlNew(p[1]); TL[p[0]].push(nb); TL.sel = nb.u; closeSheet(); rebuild = true; }
    else if (c === 'sel') TL.sel = TL.sel === a ? '' : a;
    else if (c === 'on' && x) { x.b.on = !x.b.on; rebuild = true; }
    else if (c === 'mv' && x) { var j = x.i + Number(a), Ln = TL[x.k]; if (j < 0 || j >= Ln.length) return; Ln.splice(x.i, 1); Ln.splice(j, 0, x.b); rebuild = true; }
    else if (c === 'lane' && x) { var order = ['pre', 'a', 'b', 'post'], nk = order[(order.indexOf(x.k) + 1) % 4]; TL[x.k].splice(x.i, 1); TL[nk].push(x.b); rebuild = true; }
    else if (c === 'del' && x) { TL[x.k].splice(x.i, 1); TL.sel = ''; rebuild = true; }
    else if (c === 'opt' && x) { var q = String(a).split(':'); x.b.set[q[0]] = q[1]; if (FXD.key === 'tonelab' && FXD.chain && FXD.chain.by[x.b.u]) FXD.chain.by[x.b.u].set(q[0], q[1]); }
    else if (c === 'par') { TL.par = !TL.par; if (!TL.par && x && (x.k === 'a' || x.k === 'b')) TL.sel = ''; rebuild = true; }
    else if (c === 'preset') { var P = TLPRE[Number(a)]; if (!P) return; var keep = TL.src === 'di' && TL.di; tlSwap(function () { tlLoad(P); if (keep) TL.src = 'di'; }, '예시: ' + P.t); restart = true; }
    // work done on the example changes places with the chain from before it: 되돌리기 again brings it back
    else if (c === 'undo') { if (!TL.undo) return; var un = Object.assign({}, TL.undo, { match: TL.match, noise: TL.noise }); TL.undo = tlKey(tlState()) !== TL.asis ? tlState() : null; tlTake(un); TL.asis = ''; if (TL.src === 'di' && !TL.di) TL.src = 'riff'; TL.msg = '앞 체인으로 되돌림'; restart = true; }
    else if (c === 'src') { if (a === 'di' && !TL.di) return; TL.src = a; restart = true; }
    else if (c === 'match') TL.match = !TL.match;
    else if (c === 'noise') { TL.noise = !TL.noise; restart = true; }
    else if (c === 'export') {
      var tj = JSON.stringify(Object.assign({ tool: 'flexrig tone lab', exported: new Date().toISOString(), note: '시연 블록 원리 모형, Flex Prime 블록 값 아님' }, tlState()), null, 1);
      saveFile('tonelab_chain.json', tj, 'application/json', function (m) {
        if (!/복사/.test(m)) { tlSay(m); return; }
        tlSay(m.replace(/ · 복사 사용$/, '') + ' · 아래 글을 복사');
        var box = document.getElementById('tlexp'); if (box) { box.hidden = false; box.value = tj; box.focus(); box.select(); }
      });
      return;
    }
    tlSave();
    if (restart && FXD.key === 'tonelab') tlPlay();
    else if (rebuild) tlRebuild();
    tlRender();
    if (c === 'preset') tlSee();
    var to = c === 'put' ? '[data-tl="sel"][data-a="' + TL.sel + '"]' : (c === 'del' && x ? '[data-tl="add"][data-a="' + x.k + '"]' : '');
    var fe = to && document.querySelector('#tlchain ' + to);
    if (!fe && /^(mv|del|lane|on|par)$/.test(c) && (!document.activeElement || document.activeElement === document.body)) fe = document.querySelector('#tlchain [data-tl="sel"][data-a="' + TL.sel + '"]') || document.querySelector('#tlchain [data-tl="add"]');
    if (fe) { try { fe.focus({ preventScroll: true }); } catch (e) { fe.focus(); } }
  }
  document.addEventListener('toggle', function (e) { if (e.target && e.target.classList && e.target.classList.contains('tl-flex')) TL.flexOpen = e.target.open; }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-tl]');
    if (!t || t.disabled) return;
    e.preventDefault();
    tlCmd(t.getAttribute('data-tl'), t.getAttribute('data-a'));
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.hasAttribute('data-tlbal')) { TL.bal = Number(t.value); if (FXD.key === 'tonelab' && FXD.chain && FXD.chain.bal) FXD.chain.bal(TL.bal); tlSave(); return; }
    var k = t.getAttribute('data-tls'), x = k ? tlFind(t.getAttribute('data-u')) : null;
    if (!x) return;
    x.b.set[k] = Number(t.value);
    if (k !== 'size' && FXD.key === 'tonelab' && FXD.chain && FXD.chain.by[x.b.u]) FXD.chain.by[x.b.u].set(k, t.value);
    tlSave();
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'tlimp' && t.files && t.files[0]) { tlFile(t.files[0]); t.value = ''; return; }
    if (t.id === 'tldi' && t.files && t.files[0]) { tlDiFile(t.files[0], true); return; }
    // a room size makes a new impulse response: once, when the slider is let go
    if (t.getAttribute && t.getAttribute('data-tls') === 'size') { var x = tlFind(t.getAttribute('data-u')); if (x && FXD.key === 'tonelab' && FXD.chain && FXD.chain.by[x.b.u]) FXD.chain.by[x.b.u].set('size', t.value); }
  });
  // ------------------------------------------------------- fretboard and theory (v0.15.0, #learn--fb)
  // Scales and chords on the neck for a tuning, spelled by degree; chord shapes; diatonic chords; scales over a chord.
  // General music theory: no claim about any song's key.
  var FBNM = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], FBNm = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  var FBNAT = [0, 2, 4, 5, 7, 9, 11], FBSTR = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var FBI = { R: [0, 1, 'R'], b2: [1, 2, '♭2'], 2: [2, 2, '2'], 9: [2, 2, '9'], b3: [3, 3, '♭3'], 3: [4, 3, '3'], 4: [5, 4, '4'], s4: [6, 4, '♯4'], b5: [6, 5, '♭5'], 5: [7, 5, '5'], b6: [8, 6, '♭6'], 6: [9, 6, '6'], b7: [10, 7, '♭7'], bb7: [9, 7, '♭♭7'], 7: [11, 7, '7'] };
  var FBSC = [
    ['mpent', '마이너 펜타토닉', 'R b3 4 5 b7', '록·블루스 솔로의 기본 다섯 음'],
    ['Mpent', '메이저 펜타토닉', 'R 2 3 5 6', '밝은 다섯 음: 컨트리·팝 솔로'],
    ['blues', '블루스', 'R b3 4 b5 5 b7', '마이너 펜타토닉 + ♭5(블루 노트)'],
    ['maj', '메이저 (이오니안)', 'R 2 3 4 5 6 7', '밝음: 대부분의 팝 멜로디'],
    ['min', '내추럴 마이너 (에올리안)', 'R 2 b3 4 5 b6 b7', '어두움: 발라드·록'],
    ['dor', '도리안', 'R 2 b3 4 5 6 b7', '마이너에 밝은 6: 펑크·퓨전'],
    ['mix', '믹솔리디안', 'R 2 3 4 5 6 b7', '메이저에 ♭7: 록·블루스 리프'],
    ['phr', '프리지안', 'R b2 b3 4 5 b6 b7', '♭2: 메탈·스패니시 느낌'],
    ['lyd', '리디안', 'R 2 3 s4 5 6 7', '♯4: 떠 있는 느낌'],
    ['hmin', '하모닉 마이너', 'R 2 b3 4 5 b6 7', '♭6과 7 사이가 넓음: 네오클래시컬']
  ];
  var FBCH = [
    ['maj', '', '메이저', 'R 3 5'], ['min', 'm', '마이너', 'R b3 5'], ['5', '5', '파워 코드', 'R 5'],
    ['7', '7', '도미넌트 7', 'R 3 5 b7'], ['maj7', 'maj7', '메이저 7', 'R 3 5 7'], ['m7', 'm7', '마이너 7', 'R b3 5 b7'],
    ['sus2', 'sus2', 'sus2', 'R 2 5'], ['sus4', 'sus4', 'sus4', 'R 4 5'], ['add9', 'add9', 'add9', 'R 3 5 9'],
    ['dim', 'dim', '디미니시', 'R b3 b5'], ['m7b5', 'm7♭5', '하프 디미니시', 'R b3 b5 b7'], ['dim7', 'dim7', '디미니시 7', 'R b3 b5 bb7']
  ];
  // standard-tuning shapes, frets from the root fret, low string first (null = not played)
  var FBSH = {
    E: { maj: [0, 2, 2, 1, 0, 0], min: [0, 2, 2, 0, 0, 0], 5: [0, 2, 2, null, null, null], 7: [0, 2, 0, 1, 0, 0], maj7: [0, null, 1, 1, 0, null], m7: [0, 2, 0, 0, 0, 0], sus4: [0, 2, 2, 2, 0, 0], dim: [0, 1, 2, 0, null, null], m7b5: [0, 1, 0, 0, null, null] },
    A: { maj: [null, 0, 2, 2, 2, 0], min: [null, 0, 2, 2, 1, 0], 5: [null, 0, 2, 2, null, null], 7: [null, 0, 2, 0, 2, 0], maj7: [null, 0, 2, 1, 2, 0], m7: [null, 0, 2, 0, 1, 0], sus2: [null, 0, 2, 2, 0, 0], sus4: [null, 0, 2, 2, 3, 0], add9: [null, 0, 2, 4, 2, 0], dim: [null, 0, 1, 2, 1, null], m7b5: [null, 0, 1, 0, 1, null], dim7: [null, 0, 1, 2, 1, 2] }
  };
  // scales that sit over a chord: [scale, root offset in semitones]
  var FBFIT = { maj: [['maj', 0], ['Mpent', 0], ['lyd', 0]], min: [['min', 0], ['mpent', 0], ['dor', 0]], 5: [['mpent', 0], ['blues', 0], ['min', 0]], 7: [['mix', 0], ['blues', 0], ['Mpent', 0]], maj7: [['maj', 0], ['lyd', 0]], m7: [['dor', 0], ['mpent', 0], ['min', 0]], sus2: [['Mpent', 0], ['mix', 0]], sus4: [['mix', 0], ['Mpent', 0]], add9: [['maj', 0], ['Mpent', 0]], dim: [['hmin', 1]], m7b5: [['maj', 1], ['min', 10]], dim7: [['hmin', 1]] };
  var FBTUN = [['std', '표준', [40, 45, 50, 55, 59, 64], '대부분의 곡 · LEMON-DT도 줄은 표준(기기가 음을 내림)'], ['half', '반음 내림', [39, 44, 49, 54, 58, 63], '줄을 실제로 반음 내린 경우'], ['dropd', 'Drop D', [38, 45, 50, 55, 59, 64], 'ASSASSIN'], ['c6', '6번 현만 C', [36, 45, 50, 55, 59, 64], 'MOTP (20 문서 6장)']];
  var FB = { mode: 'scale', root: 9, sc: 'mpent', ch: 'm7', lab: 'iv', tun: 'std', win: -1, info: '', sp: null };
  (function () {
    try {
      var s = JSON.parse(localStorage.getItem('flexrig.fb') || 'null');
      if (!s) return;
      if (s.mode === 'scale' || s.mode === 'chord') FB.mode = s.mode;
      if (s.root >= 0 && s.root < 12) FB.root = Math.floor(s.root);
      if (FBSC.some(function (x) { return x[0] === s.sc; })) FB.sc = s.sc;
      if (FBCH.some(function (x) { return x[0] === s.ch; })) FB.ch = s.ch;
      if (s.lab === 'iv' || s.lab === 'nn') FB.lab = s.lab;
      if (FBTUN.some(function (x) { return x[0] === s.tun; })) FB.tun = s.tun;
      if (s.win >= -1 && s.win <= 11) FB.win = Math.floor(s.win);
      if (s.sp && /^[A-G][♯♭]{0,2}$/.test(s.sp.name) && fbPc(s.sp.name) === FB.root) FB.sp = { name: s.sp.name };
    } catch (e) { /* defaults */ }
  })();
  function fbSave() { try { localStorage.setItem('flexrig.fb', JSON.stringify({ mode: FB.mode, root: FB.root, sc: FB.sc, ch: FB.ch, lab: FB.lab, tun: FB.tun, win: FB.win, sp: FB.sp })); } catch (e) { /* this viewer only */ } }
  function fbRow(list, id) { return list.filter(function (x) { return x[0] === id; })[0] || list[0]; }
  function fbTun() { return fbRow(FBTUN, FB.tun); }
  // the tones in use: [{s: semitones, l: label, d: degree}]
  function fbSet(mode, id) { var row = mode === 'chord' ? fbRow(FBCH, id) : fbRow(FBSC, id); return row[mode === 'chord' ? 3 : 2].split(' ').map(function (k) { var x = FBI[k]; return { s: x[0], d: x[1], l: x[2] }; }); }
  function fbMinorish(set) { return set.some(function (t) { return t.s === 3 && t.d === 3; }) && !set.some(function (t) { return t.s === 4 && t.d === 3; }); }
  function fbAcc(name) { return (name.match(/♯/g) || []).length - (name.match(/♭/g) || []).length; }
  function fbPc(name) { return ((FBNAT['CDEFGAB'.indexOf(name.charAt(0))] + fbAcc(name)) % 12 + 12) % 12; }
  function fbRootName(pc, set) { pc = (pc % 12 + 12) % 12; return FB.sp && pc === FB.root && fbPc(FB.sp.name) === pc ? FB.sp.name : (fbMinorish(set) ? FBNm : FBNM)[pc]; }
  // spell a tone by its degree: the letter that many steps above the root, with sharps or flats
  function fbSpell(rootName, t) {
    var L = 'CDEFGAB'.indexOf(rootName.charAt(0)), r = FBNAT[L] + fbAcc(rootName);
    var li = (L + t.d - 1) % 7, acc = ((r + t.s - FBNAT[li]) % 12 + 18) % 12 - 6;
    return 'CDEFGAB'.charAt(li) + (acc === -2 ? '♭♭' : acc === -1 ? '♭' : acc === 1 ? '♯' : acc === 2 ? '♯♯' : '');
  }
  function fbOct(m, name) { return Math.floor((m - fbAcc(name || '')) / 12) - 1; }
  // ---- sound: a plucked string per note (same method as the effect demos), short and without the media keeper
  var FBA = { bufs: {}, srcs: [] };
  function fbBuf(ac, m) {
    var key = m + ':' + ac.sampleRate;
    if (FBA.bufs[key]) return FBA.bufs[key];
    var sr = ac.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.6), ring = new Float32Array(N), out = new Float32Array(len), i, idx = 0, pk = 0;
    for (i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    for (i = 1; i < N; i++) ring[i] = ring[i] * 0.55 + ring[i - 1] * 0.45;
    // v0.35.0 in tune: a ring of N samples that averages each with the one after it is N - 0.5 samples long (G5 was 23 cents high): it is
    // read at the rate that makes the note what it is called
    var rate = f * (N - 0.5) / sr, a = 0, b = 0, at = -1, pos = 0;
    for (i = 0; i < len; i++, pos += rate) {
      while (at < Math.floor(pos) + 1) { a = b; b = ring[idx]; ring[idx] = 0.996 * 0.5 * (b + ring[(idx + 1) % N]); idx = (idx + 1) % N; at++; }
      out[i] = a + (b - a) * (pos - Math.floor(pos)); if (Math.abs(out[i]) > pk) pk = Math.abs(out[i]);
    }
    var buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
    for (i = 0; i < len; i++) d[i] = out[i] / (pk || 1) * 0.5 * Math.min(1, (len - i) / (0.2 * sr));
    FBA.bufs[key] = buf;
    return buf;
  }
  function fbPlay(notes, gap) {
    var ac = audioUnlock(false);
    if (!ac || !notes.length) return;
    FBA.srcs.forEach(function (s) { try { s.stop(); } catch (e) { /* gone */ } });
    FBA.srcs = [];
    if (!FBA.out || FBA.out.context !== ac) {
      var lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
      FBA.out = ac.createGain(); FBA.out.gain.value = 0.7; FBA.out.connect(lim); lim.connect(ac.destination);
    }
    var t = ac.currentTime + 0.05, g = FBA.out;
    notes.forEach(function (m, i) { var s = ac.createBufferSource(); s.buffer = fbBuf(ac, m); s.connect(g); s.start(t + i * gap); FBA.srcs.push(s); });
  }
  // ---- the neck: drawn upright like a chord chart (nut on top, low string left), frets 0..15
  var FBH = 40, FBX = function (i) { return 40 + i * 48; }, FBY = function (f) { return f === 0 ? 34 : 52 + (f - 0.5) * FBH; };
  function fbNotes() {
    var set = fbSet(FB.mode, FB.mode === 'chord' ? FB.ch : FB.sc), rn = fbRootName(FB.root, set), by = {}, open = fbTun()[2], out = [];
    set.forEach(function (t) { by[t.s] = t; });
    open.forEach(function (o, i) {
      for (var f = 0; f <= 15; f++) {
        var m = o + f, iv = ((m - FB.root) % 12 + 12) % 12, t = by[iv];
        if (t) out.push({ i: i, f: f, m: m, t: t, n: fbSpell(rn, t), inw: FB.win < 0 || (f >= FB.win && f <= FB.win + 4) });
      }
    });
    return { set: set, rn: rn, notes: out };
  }
  function fbNeck(N) {
    var open = fbTun()[2], h = '', k;
    if (FB.win >= 0) { var y0 = FB.win === 0 ? 18 : 52 + (FB.win - 1) * FBH, y1 = 52 + Math.min(15, FB.win + 4) * FBH; h += '<rect class="fb-win" x="16" y="' + y0 + '" width="288" height="' + (y1 - y0) + '" rx="8"/>'; }
    open.forEach(function (o, i) { h += '<text class="fb-sn" x="' + FBX(i) + '" y="12" text-anchor="middle">' + esc(FBSTR[o % 12]) + '</text>'; });
    h += '<line class="fb-nut" x1="' + FBX(0) + '" x2="' + FBX(5) + '" y1="52" y2="52"/>';
    for (k = 1; k <= 15; k++) h += '<line class="fb-fr" x1="' + FBX(0) + '" x2="' + FBX(5) + '" y1="' + (52 + k * FBH) + '" y2="' + (52 + k * FBH) + '"/><text class="fb-fn" x="10" y="' + (FBY(k) + 4) + '">' + k + '</text>';
    [3, 5, 7, 9, 15].forEach(function (f) { h += '<circle class="fb-in" cx="160" cy="' + FBY(f) + '" r="5"/>'; });
    h += '<circle class="fb-in" cx="136" cy="' + FBY(12) + '" r="5"/><circle class="fb-in" cx="184" cy="' + FBY(12) + '" r="5"/>';
    open.forEach(function (o, i) { h += '<line class="fb-st" x1="' + FBX(i) + '" x2="' + FBX(i) + '" y1="52" y2="' + (52 + 15 * FBH) + '" style="stroke-width:' + (2.2 - i * 0.3).toFixed(1) + '"/>'; });
    N.notes.forEach(function (x) {
      var lab = FB.lab === 'nn' ? x.n : x.t.l;
      h += '<g class="fb-nt' + (x.t.s === 0 ? ' r' : '') + (x.inw ? '' : ' out') + '" data-fbm="' + x.m + '" data-fbi="' + x.i + '" data-fbf="' + x.f + '"><rect class="fb-hit" x="' + (FBX(x.i) - 24) + '" y="' + (x.f === 0 ? 18 : FBY(x.f) - FBH / 2) + '" width="48" height="' + (x.f === 0 ? 34 : FBH) + '"/><circle cx="' + FBX(x.i) + '" cy="' + FBY(x.f) + '" r="14"/><text x="' + FBX(x.i) + '" y="' + (FBY(x.f) + 4) + '" text-anchor="middle">' + esc(lab) + '</text></g>';
    });
    var name = FB.mode === 'chord' ? N.rn + fbRow(FBCH, FB.ch)[1] : N.rn + ' ' + fbRow(FBSC, FB.sc)[1];
    return '<svg class="fb-neck" id="fbneck" viewBox="0 0 320 ' + (62 + 15 * FBH) + '" role="img" aria-label="' + esc(name + ' 지판, ' + fbTun()[1] + ' 튜닝, ' + N.set.map(function (t) { return fbSpell(N.rn, t) + ' ' + t.l; }).join(', ')) + '">' + h + '</svg>';
  }
  // ---- chord shapes: the two movable shapes, moved to the root and corrected for the tuning
  function fbShape(sh) {
    var STD = [40, 45, 50, 55, 59, 64], open = fbTun()[2], si = FBSH.E === sh ? 0 : 1, shape = sh[FB.ch];
    if (!shape) return null;
    var r = ((FB.root - STD[si]) % 12 + 12) % 12;
    var fr = shape.map(function (o, i) { return o === null ? null : r + o + (STD[i] - open[i]); });
    if (fr.some(function (f) { return f !== null && f < 0; })) fr = fr.map(function (f) { return f === null ? null : f + 12; });
    if (fr.every(function (f) { return f === null || f >= 12; })) fr = fr.map(function (f) { return f === null ? null : f - 12; }); // same notes an octave down (Drop D: D5 = 0 0 0)
    return fr;
  }
  function fbDiagram(fr, title) {
    var on = fr.filter(function (f) { return f !== null; }), lo = Math.min.apply(null, on.filter(function (f) { return f > 0; }).concat([99])), hi = Math.max.apply(null, on);
    var base = hi <= 4 ? 1 : lo, h = '', x = function (i) { return 16 + i * 18; }, y = function (f) { return 26 + (f - base + 0.5) * 20; }, open = fbTun()[2];
    for (var k = 0; k <= 5; k++) h += '<line class="fb-fr" x1="16" x2="106" y1="' + (26 + k * 20) + '" y2="' + (26 + k * 20) + '"/>';
    if (base === 1) h += '<line class="fb-nut" x1="16" x2="106" y1="26" y2="26"/>'; else h += '<text class="fb-fn" x="110" y="' + (y(base) + 4) + '">' + base + 'fr</text>';
    for (var i = 0; i < 6; i++) {
      h += '<line class="fb-st" x1="' + x(i) + '" x2="' + x(i) + '" y1="26" y2="126"/>';
      var f = fr[i];
      if (f === null) h += '<text class="fb-xo" x="' + x(i) + '" y="18" text-anchor="middle">×</text>';
      else if (f === 0) h += '<circle class="fb-o" cx="' + x(i) + '" cy="14" r="4"/>';
      else { var iv = ((open[i] + f - FB.root) % 12 + 12) % 12; h += '<circle class="fb-d' + (iv === 0 ? ' r' : '') + '" cx="' + x(i) + '" cy="' + y(f) + '" r="7"/>'; }
    }
    var notes = fr.map(function (f, i) { return f === null ? null : open[i] + f; }).filter(function (m) { return m !== null; });
    return '<div class="fb-dia"><svg viewBox="0 0 130 132" role="img" aria-label="' + esc(title + ': 낮은 줄부터 ' + fr.map(function (f) { return f === null ? '×' : f; }).join(' ')) + '">' + h + '</svg>' +
      '<p class="small">' + esc(title) + '<br><span class="mut">' + fr.map(function (f) { return f === null ? '×' : f; }).join(' ') + '</span></p>' +
      '<button type="button" class="btn sm" data-fb="strum" data-a="' + notes.join(',') + '">' + ICON.play + '듣기</button></div>';
  }
  // ---- chords made from a seven-note scale, by stacking every other note
  function fbDiatonic(set, rn) {
    if (set.length !== 7) return [];
    var sc = set.map(function (t) { return t.s; });
    return sc.map(function (s, i) {
      var t3 = (sc[(i + 2) % 7] - s + 12) % 12, t5 = (sc[(i + 4) % 7] - s + 12) % 12, t7 = (sc[(i + 6) % 7] - s + 12) % 12;
      var tri = t3 === 4 && t5 === 7 ? 'maj' : (t3 === 3 && t5 === 7 ? 'min' : (t3 === 3 && t5 === 6 ? 'dim' : (t3 === 4 && t5 === 8 ? 'aug' : '')));
      var sev = { maj11: 'maj7', maj10: '7', min10: 'm7', dim10: 'm7b5', dim9: 'dim7' }[tri + t7] || '';
      var acc = s - FBNAT[i], num = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i];
      var rnum = (acc < 0 ? '♭' : (acc > 0 ? '♯' : '')) + (tri === 'min' || tri === 'dim' ? num.toLowerCase() : num) + (tri === 'dim' ? '°' : (tri === 'aug' ? '+' : ''));
      var type = sev || (FBCH.some(function (x) { return x[0] === tri; }) ? tri : '');
      return { pc: (FB.root + s) % 12, rn: rnum, name: fbSpell(rn, set[i]) + (type ? fbRow(FBCH, type)[1] : (tri === 'aug' ? '+' : '')), type: type };
    });
  }
  function fbView() {
    var N = fbNotes(), isC = FB.mode === 'chord', row = isC ? fbRow(FBCH, FB.ch) : fbRow(FBSC, FB.sc), list = isC ? FBCH : FBSC, tun = fbTun();
    var title = isC ? N.rn + row[1] : N.rn + ' ' + row[1];
    var h = '<h2>지판</h2>' + SIGN.note('스케일 · 코드 · 운지') + seglearn('fb') +
      '<div class="seg" role="group" aria-label="보기"><button type="button" data-fb="mode" data-a="scale" aria-pressed="' + !isC + '">스케일</button><button type="button" data-fb="mode" data-a="chord" aria-pressed="' + isC + '">코드</button></div>' +
      '<div class="seg fb-roots" role="group" aria-label="으뜸음">' + FBNM.map(function (n, pc) { return '<button type="button" data-fb="root" data-a="' + pc + '" aria-pressed="' + (FB.root === pc) + '">' + esc(fbRootName(pc, N.set)) + '</button>'; }).join('') + '</div>' +
      '<div class="fb-pick"><div class="field"><label for="fbkind">' + (isC ? '코드' : '스케일') + '</label><select id="fbkind" data-fb="kind">' + list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === row[0] ? ' selected' : '') + '>' + esc(isC ? (x[1] || 'M') + ' · ' + x[2] : x[1]) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="fbtun">튜닝</label><select id="fbtun" data-fb="tun">' + FBTUN.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === FB.tun ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="card fb-card"><div class="fb-head"><b>' + esc(title) + '</b><span class="small mut">' + esc(isC ? row[2] : row[3]) + '</span></div>' +
      '<p class="chips fb-tones">' + N.set.map(function (t) { return '<button type="button" class="chip' + (t.s === 0 ? ' r' : '') + '" data-fb="tone" data-a="' + t.s + '" aria-label="' + esc(fbSpell(N.rn, t) + ' ' + t.l + ' 듣기') + '"><b>' + esc(fbSpell(N.rn, t)) + '</b>&nbsp;' + esc(t.l) + '</button>'; }).join('') + '</p>' +
      '<div class="row fb-ctl"><div class="seg" role="group" aria-label="표시"><button type="button" data-fb="lab" data-a="iv" aria-pressed="' + (FB.lab === 'iv') + '">음정</button><button type="button" data-fb="lab" data-a="nn" aria-pressed="' + (FB.lab === 'nn') + '">음 이름</button></div>' +
      '<button type="button" class="btn sm" data-fb="hear">' + ICON.play + (isC ? '코드 음 듣기' : '스케일 듣기') + '</button></div>' +
      '<div class="row fb-win-row" role="group" aria-label="구간"><button type="button" class="btn sm" data-fb="win" data-a="all" aria-pressed="' + (FB.win < 0) + '">전체</button><button type="button" class="btn sm" data-fb="win" data-a="-1" aria-label="구간 앞으로"' + (FB.win === 0 ? ' disabled' : '') + '>‹</button><span class="small fb-wl">' + (FB.win < 0 ? '0~15프렛' : FB.win + '~' + (FB.win + 4) + '프렛') + '</span><button type="button" class="btn sm" data-fb="win" data-a="1" aria-label="구간 뒤로"' + (FB.win >= 11 ? ' disabled' : '') + '>›</button></div>' +
      '<div class="fb-wrap">' + fbNeck(N) + '</div><p class="small fb-info" id="fbinfo" role="status">' + esc(FB.info || '음을 누르면 소리와 자리') + '</p>' +
      '<p class="small mut">' + esc(tun[1] + ' ' + tun[2].map(function (o) { return FBSTR[o % 12]; }).join(' ') + ' · ' + tun[3]) + '</p></div>' + SIGN.note('튜닝의 줄 이름: 낮은 줄부터 · 음 이름은 실제 소리 기준');
    if (isC) {
      var dias = [[FBSH.E, '6번 현 근음 (E 모양)'], [FBSH.A, '5번 현 근음 (A 모양)']].map(function (p) { var fr = fbShape(p[0]); return fr ? fbDiagram(fr, p[1]) : ''; }).join('');
      h += '<h3 class="sech">운지 예</h3><div class="fb-dias">' + (dias || '<p class="small mut">이 코드의 기본 모양 없음</p>') + '</div>' +
        SIGN.note('운지 예: 옮겨 쓰는 기본 모양 두 가지 · 숫자는 낮은 줄부터 프렛, × 치지 않음') + (FB.tun !== 'std' ? '<p class="small mut">튜닝에 맞춰 같은 음이 나는 자리로 옮김</p>' : '');
      var fit = FBFIT[FB.ch] || [];
      if (fit.length) h += '<h3 class="sech">이 코드 위에서 쓰는 스케일</h3><p class="chips">' + fit.map(function (f) { var pc = (FB.root + f[1]) % 12, s = fbRow(FBSC, f[0]), nm = fbRootName(pc, fbSet('scale', s[0])); return '<button type="button" class="chip" data-fb="go" data-a="scale:' + pc + ':' + s[0] + ':' + esc(nm) + '">' + esc(nm + ' ' + s[1]) + '</button>'; }).join('') + '</p>' + SIGN.note('이 코드 위에서 쓰는 스케일: 일반 화성 이론의 흔한 선택 · 곡마다 다름');
    } else {
      var dia = fbDiatonic(N.set, N.rn);
      if (dia.length) h += '<h3 class="sech">이 스케일로 만드는 코드</h3><p class="chips fb-dia-chips">' + dia.map(function (c) { return c.type ? '<button type="button" class="chip" data-fb="go" data-a="chord:' + c.pc + ':' + c.type + ':' + esc(c.name.replace(/(maj7|m7♭5|dim7|m7|7|m|dim)$/, '')) + '"><span class="mut">' + esc(c.rn) + '</span>&nbsp;' + esc(c.name) + '</button>' : '<span class="chip"><span class="mut">' + esc(c.rn) + '</span>&nbsp;' + esc(c.name) + '</span>'; }).join('') + '</p>' + SIGN.note('이 스케일로 만드는 코드: 스케일 음을 한 칸씩 건너 쌓은 7음 코드 · 누르면 그 코드의 지판과 운지');
      else h += SIGN.note('다섯·여섯 음 스케일: 코드보다 솔로 선율에 씀 · 같은 으뜸음의 ' + (fbMinorish(N.set) ? '마이너' : '메이저') + ' 스케일에서 몇 음을 뺀 것');
    }
    return h;
  }
  function fbRedraw() { var ae = document.activeElement, key = ae && ae.getAttribute ? [ae.getAttribute('data-fb') || ae.id, ae.getAttribute('data-a')] : null; redraw(); if (key && key[0]) { var t = [].filter.call(document.querySelectorAll('#view [data-fb]'), function (e) { return e.getAttribute('data-fb') === key[0] && e.getAttribute('data-a') === key[1]; })[0]; if (t && !t.disabled) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } } } }
  function fbCmd(c, a) {
    if (c !== 'strum' && c !== 'hear' && c !== 'tone') FB.info = '';
    if (c === 'mode') FB.mode = a;
    else if (c === 'root') { FB.root = Number(a); FB.sp = null; }
    else if (c === 'lab') FB.lab = a;
    else if (c === 'win') FB.win = a === 'all' ? (FB.win < 0 ? 0 : -1) : Math.max(0, Math.min(11, (FB.win < 0 ? 0 : FB.win) + Number(a)));
    else if (c === 'go') { var p = String(a).split(':'); FB.mode = p[0]; FB.root = Number(p[1]); if (p[0] === 'chord') FB.ch = p[2]; else FB.sc = p[2]; FB.sp = p[3] && fbPc(p[3]) === FB.root ? { name: p[3] } : null; }
    else if (c === 'tone') {
      var Nt = fbNotes(), cand = Nt.notes.filter(function (x) { return x.t.s === Number(a); }), pick = cand.filter(function (x) { return x.inw; })[0] || cand[0];
      if (!pick) return;
      fbPlay([pick.m], 0);
      FB.info = pick.n + fbOct(pick.m, pick.n) + ' · ' + pick.t.l + ' · ' + (6 - pick.i) + '번 현 ' + (pick.f === 0 ? '개방' : pick.f + '프렛');
      var el2 = document.getElementById('fbinfo'); if (el2) el2.textContent = FB.info;
      return;
    }
    else if (c === 'strum') { fbPlay(String(a).split(',').map(Number), 0.035); return; }
    else if (c === 'hear') {
      var N = fbNotes(), seen = {}, ms = N.notes.filter(function (x) { return x.inw; }).map(function (x) { return x.m; }).sort(function (p, q) { return p - q; }).filter(function (m) { if (seen[m]) return false; seen[m] = 1; return true; });
      var st = ms.findIndex(function (m) { return ((m - FB.root) % 12 + 12) % 12 === 0; });
      ms = ms.slice(Math.max(0, st), Math.max(0, st) + (FB.mode === 'chord' ? 8 : N.set.length * 2 + 1));
      fbPlay(ms, FB.mode === 'chord' ? 0.22 : 0.26);
      return;
    }
    fbSave(); fbRedraw();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-fb]');
    if (t && t.tagName !== 'SELECT') { if (t.disabled) return; e.preventDefault(); fbCmd(t.getAttribute('data-fb'), t.getAttribute('data-a')); return; }
    var g = e.target.closest && e.target.closest('[data-fbm]');
    if (!g) return;
    var m = Number(g.getAttribute('data-fbm')), i = Number(g.getAttribute('data-fbi')), f = Number(g.getAttribute('data-fbf')), N = fbNotes(), x = N.notes.filter(function (n) { return n.i === i && n.f === f; })[0];
    fbPlay([m], 0);
    if (x) { FB.info = x.n + fbOct(m, x.n) + ' · ' + x.t.l + ' · ' + (6 - i) + '번 현 ' + (f === 0 ? '개방' : f + '프렛'); var el = document.getElementById('fbinfo'); if (el) el.textContent = FB.info; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var c = t.getAttribute('data-fb');
    if (c === 'kind') { if (FB.mode === 'chord') FB.ch = t.value; else FB.sc = t.value; FB.info = ''; fbSave(); fbRedraw(); }
    else if (c === 'tun') { FB.tun = t.value; FB.info = ''; fbSave(); fbRedraw(); }
  });
  // ------------------------------------------------------- rhythm strokes (v0.15.1, #learn--rhythm)
  // Teaching patterns, not transcriptions of any song. One token per subdivision: D/U = strum down/up, d/u = the hand
  // moves without touching the strings, Dm/Um = muted strum (a "chk"), a trailing > = accent.
  var RHPAT = [
    ['du8', '8분 다운·업', 8, 'D U D U D U D U', '박에서 내리고 "앤"에서 올림: 모든 패턴의 바탕'],
    ['pop', '팝 스트로크', 8, 'D u D U d U D U', '"다운, 다운업, 업다운업": 2박 앞과 3박 앞은 손만 지나감'],
    ['rock8', '록 8분 다운피킹', 8, 'D D D D D D D D', '모두 다운: 올라올 때 줄을 치지 않아 소리가 고르고 단단함'],
    ['du16', '16분 다운·업', 16, 'D U D U D U D U D U D U D U D U', '손은 16분으로 계속 움직임: 박마다 다운'],
    ['funk1', '펑크: 2·4박 코드 + 16분 뮤트', 16, 'Dm Um Dm Um D> Um Dm Um Dm Um Dm Um D> Um Dm Um', '왼손을 살짝 띄워 뮤트하고 2·4박에서만 코드를 눌러 침'],
    ['funk2', '펑크: 싱코페이션', 16, 'D> u Dm U d U Dm u D u Dm U> d U Dm u', '"앤·아" 쪽 업스트로크가 리듬을 끌고 감: 헛손질도 같은 손 흐름'],
    ['ska', '스카·레게 오프비트', 8, 'd U> d U> d U> d U>', '박은 비우고 "앤"마다 짧게 업: 친 직후 왼손으로 끊음']
  ];
  var RHCH = [['Em', '40 47 52 55 59 64', 'Em (개방)'], ['Am', '45 52 57 60 64', 'Am (개방)'], ['D', '50 57 62 66', 'D (개방)'], ['E9', '52 56 62 66', 'E9 (펑크, 7프렛)']];
  var RH = { pat: 'pop', bpm: 80, click: true, strum: true, ch: 'Em', cur: -1 };
  (function () {
    try {
      var s = JSON.parse(localStorage.getItem('flexrig.rhythm') || 'null');
      if (!s) return;
      if (RHPAT.some(function (p) { return p[0] === s.pat; })) RH.pat = s.pat;
      if (s.bpm >= 40 && s.bpm <= 160) RH.bpm = Math.round(s.bpm);
      if (typeof s.click === 'boolean') RH.click = s.click;
      if (typeof s.strum === 'boolean') RH.strum = s.strum;
      if (RHCH.some(function (c) { return c[0] === s.ch; })) RH.ch = s.ch;
    } catch (e) { /* defaults */ }
  })();
  function rhSave() { try { localStorage.setItem('flexrig.rhythm', JSON.stringify({ pat: RH.pat, bpm: RH.bpm, click: RH.click, strum: RH.strum, ch: RH.ch })); } catch (e) { /* this viewer only */ } }
  function rhPat() { var p = RHPAT.filter(function (x) { return x[0] === RH.pat; })[0] || RHPAT[0]; return { id: p[0], t: p[1], n: p[2], toks: p[3].split(' '), d: p[4] }; }
  // a token: {dir: 'D'|'U', hit: strum|mute|ghost, acc}
  function rhTok(s) { return { dir: s.charAt(0).toUpperCase(), kind: s.charAt(0) === s.charAt(0).toLowerCase() ? 'ghost' : (s.indexOf('m') > 0 ? 'mute' : 'hit'), acc: s.indexOf('>') > 0 }; }
  function rhCount(n) {
    var out = [];
    for (var b = 1; b <= 4; b++) out = out.concat(n === 16 ? [String(b), 'e', '&', 'a'] : [String(b), '&']);
    return out;
  }
  // ---- the grid: counts on top, one arrow per subdivision; ghosts are outlines, mutes carry a cross
  function rhGrid(P) {
    var W = 320, cw = (W - 8) / P.n, cnt = rhCount(P.n), h = '';
    for (var b = 0; b < 4; b++) h += '<rect class="rh-beat" x="' + (4 + b * cw * P.n / 4).toFixed(1) + '" y="0" width="' + (cw * P.n / 4 - 2).toFixed(1) + '" height="96" rx="8"/>';
    P.toks.forEach(function (s, i) {
      var t = rhTok(s), cx = 4 + (i + 0.5) * cw, up = t.dir === 'U', y0 = up ? 72 : 36, y1 = up ? 36 : 72, hd = up ? -1 : 1;
      var cls = 'rh-a ' + t.kind + (t.acc ? ' strong' : '');
      h += '<g class="rh-c" data-rhi="' + i + '"><rect class="rh-cur" x="' + (cx - cw / 2 + 1).toFixed(1) + '" y="2" width="' + (cw - 2).toFixed(1) + '" height="92" rx="5"/>' +
        '<text class="rh-n' + (cnt[i].length === 1 && /\d/.test(cnt[i]) ? ' b' : '') + '" x="' + cx.toFixed(1) + '" y="20" text-anchor="middle">' + cnt[i] + '</text>' +
        '<path class="' + cls + '" d="M' + cx.toFixed(1) + ' ' + y0 + 'L' + cx.toFixed(1) + ' ' + y1 + 'M' + (cx - 6).toFixed(1) + ' ' + (y1 - hd * 8) + 'L' + cx.toFixed(1) + ' ' + y1 + 'L' + (cx + 6).toFixed(1) + ' ' + (y1 - hd * 8) + '"/>' +
        (t.kind === 'mute' ? '<text class="rh-x" x="' + cx.toFixed(1) + '" y="90" text-anchor="middle">×</text>' : '') +
        (t.acc ? '<text class="rh-ac" x="' + cx.toFixed(1) + '" y="90" text-anchor="middle">&gt;</text>' : '') + '</g>';
    });
    var say = P.toks.map(function (s, i) { var t = rhTok(s); return cnt[i] + ' ' + (t.dir === 'D' ? '다운' : '업') + (t.kind === 'ghost' ? ' 헛손질' : (t.kind === 'mute' ? ' 뮤트' : '')) + (t.acc ? ' 강세' : ''); }).join(', ');
    return '<svg class="rh-grid" id="rhgrid" viewBox="0 0 ' + W + ' 96" role="img" aria-label="' + esc(P.t + ': ' + say) + '">' + h + '</svg>';
  }
  // ---- sound: plucked strings strummed in order (down = low to high), a choked noise burst for a mute, a click per beat
  var RHA = { mute: null };
  function rhMuteBuf(ac) {
    if (RHA.mute && RHA.mute.sampleRate === ac.sampleRate) return RHA.mute;
    var sr = ac.sampleRate, n = Math.floor(sr * 0.05), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), lp = 0;
    for (var i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * Math.exp(-i / (sr * 0.012)) * 0.9; }
    RHA.mute = b;
    return b;
  }
  function rhHush(t) { if (RHA.last) { try { RHA.last.gain.setTargetAtTime(0.0001, t, 0.012); } catch (e) { /* gone */ } RHA.last = null; } }
  function rhStrum(ac, out, t, tok, notes, sub) {
    if (tok.kind === 'ghost') return; // the hand passes without touching the strings: the chord keeps ringing
    rhHush(t); // the next stroke stops the last chord
    var g = ac.createGain(), vol = tok.acc ? 1 : 0.62;
    g.connect(out);
    if (tok.kind === 'mute') {
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
      var s = ac.createBufferSource(); s.buffer = rhMuteBuf(ac); s.connect(bp); bp.connect(g); g.gain.value = vol * 0.9; s.start(t); FXD.src.push(s);
      return;
    }
    var list = tok.dir === 'D' ? notes : notes.slice().reverse();
    if (tok.dir === 'U' && list.length > 4) list = list.slice(0, 4); // upstrokes mostly catch the higher strings
    g.gain.value = vol;
    list.forEach(function (m, k) { var src = ac.createBufferSource(); src.buffer = fbBuf(ac, m); src.connect(g); src.start(t + k * Math.min(0.012, sub / 10)); FXD.src.push(src); });
    RHA.last = g;
  }
  function rhClick(ac, out, t, first) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = first ? 1760 : 1180; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(first ? 0.35 : 0.22, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.06); FXD.src.push(o);
  }
  function rhPlay() {
    fxStop();
    var ac = audioUnlock(true);
    if (!ac) { var m = document.getElementById('rhmsg'); if (m) m.textContent = '이 브라우저는 소리를 만들 수 없음 (Web Audio 없음)'; return; }
    var P = rhPat(), notes = (RHCH.filter(function (c) { return c[0] === RH.ch; })[0] || RHCH[0])[1].split(' ').map(Number);
    var master = ac.createGain(), lim = ac.createDynamicsCompressor();
    lim.threshold.value = -6; lim.ratio.value = 12; master.gain.value = 0.8; master.connect(lim); lim.connect(ac.destination);
    FXD.master = lim; FXD.mgain = master; FXD.src = []; FXD.key = 'rhythm'; FXD.hash = location.hash; tpWake(true);
    var t0 = ac.currentTime + 0.12, i = 0, gen = RH.gen = (RH.gen || 0) + 1;
    RH.t0 = t0; RH.ac = ac; RH.cur = -1;
    var sched = function () {
      var sub = 60 / RH.bpm * 4 / P.n, horizon = ac.currentTime + 0.15;
      while (RH.marks.length && RH.marks[0][0] < ac.currentTime - 0.5) RH.marks.shift();
      while (t0 < ac.currentTime - 0.01) { t0 += sub; i++; } // a throttled timer (background tab): skip, never play late steps at once
      while (t0 < horizon) {
        var k = i % P.n;
        if (RH.click && k % (P.n / 4) === 0) rhClick(ac, master, t0, k === 0);
        if (RH.strum) rhStrum(ac, master, t0, rhTok(P.toks[k]), notes, sub); else rhHush(t0);
        (RH.marks = RH.marks || []).push([t0, k]);
        t0 += sub; i++;
      }
      if (FXD.src.length > 400) FXD.src = FXD.src.slice(-200); // old sources have ended
    };
    RH.marks = [];
    sched(); FXD.tick = setInterval(sched, 40);
    var draw = function () {
      if (gen !== RH.gen) return;
      if (FXD.key !== 'rhythm') { rhMark(-1); return; }
      var now = ac.currentTime, k = -1;
      while (RH.marks.length && RH.marks[0][0] <= now) k = RH.marks.shift()[1];
      if (k >= 0) rhMark(k);
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    $$('[data-fx="play"]').forEach(function (b) { var me = b.getAttribute('data-k') === 'rhythm'; b.innerHTML = me ? ICON.pause + '멈춤' : ICON.play + '듣기'; b.setAttribute('aria-pressed', String(me)); });
  }
  function rhMark(k) {
    if (RH.cur === k) return;
    RH.cur = k;
    $$('#rhgrid .rh-c').forEach(function (g) { g.classList.toggle('on', Number(g.getAttribute('data-rhi')) === k); });
  }
  function rhView() {
    var P = rhPat(), on = FXD.key === 'rhythm';
    return '<h2>리듬 · 스트로크</h2>' + SIGN.note('다운 · 업 · 뮤트 · 헛손질') + SIGN.note('교육용 예시 패턴 · 특정 곡의 채보 아님 · 소리는 휴대폰에서 합성') + seglearn('rhythm') +
      '<div class="field"><label for="rhpat">패턴</label><select id="rhpat" data-rh="pat">' + RHPAT.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === P.id ? ' selected' : '') + '>' + esc(p[1]) + '</option>'; }).join('') + '</select></div>' +
      '<div class="card rh-card"><div class="fb-head"><b>' + esc(P.t) + '</b><span class="small mut">' + (P.n === 16 ? '16분' : '8분') + ' · 4/4 한 마디</span></div>' +
      '<p class="small">' + esc(P.d) + '</p>' +
      '<div class="rh-wrap">' + rhGrid(P) + '</div>' +
      '<p class="small mut rh-key">' + [['hit', '치기'], ['ghost', '손만 (헛손질)'], ['mute', '뮤트 ×'], ['hit strong', '강세 &gt;']].map(function (k) { return '<span class="rh-k"><svg viewBox="0 0 12 20" aria-hidden="true"><path class="rh-a ' + k[0] + '" d="M6 2L6 18M1.5 12.5L6 18L10.5 12.5"/></svg>' + k[1] + '</span>'; }).join('') + '</p>' +
      '<div class="fx-row"><button type="button" class="btn pri" id="rhplay" data-fx="play" data-k="rhythm" aria-pressed="' + on + '">' + (on ? ICON.pause + '멈춤' : ICON.play + '듣기') + '</button>' +
      '<button type="button" class="btn sm" data-rh="click" aria-pressed="' + RH.click + '">박자 소리</button><button type="button" class="btn sm" data-rh="strum" aria-pressed="' + RH.strum + '">기타 소리</button></div>' +
      '<div class="rh-bpm"><span class="grow">빠르기 <b id="rhbpm">' + RH.bpm + '</b> BPM</span><button type="button" class="btn sm" data-rh="step" data-a="-5" aria-label="5 BPM 느리게">−5</button><button type="button" class="btn sm" data-rh="step" data-a="5" aria-label="5 BPM 빠르게">+5</button>' +
      '<input type="range" min="40" max="160" step="1" value="' + RH.bpm + '" data-rh="bpm" aria-label="빠르기 (BPM)"></div>' +
      '<div class="seg" role="group" aria-label="코드">' + RHCH.map(function (c) { return '<button type="button" data-rh="ch" data-a="' + c[0] + '" aria-pressed="' + (RH.ch === c[0]) + '">' + esc(c[2]) + '</button>'; }).join('') + '</div>' +
      '<p class="small" id="rhmsg" role="status"></p></div>' +
      '<h3 class="sech">연습 순서</h3><ol class="rh-steps">' + [['줄 덮고 손만 흔들기', '왼손으로 줄을 덮어 모두 뮤트하고 화살표대로 손만 흔들기: 헛손질 칸에서도 손은 멈추지 않음'], ['박자 켜고 60 BPM 근처', '박자 소리를 켜고 느리게 (60 BPM 근처) 패턴 그대로 치기 · 기타 소리를 끄면 박자만 들림'],
        ['네 번 고르면 +5 BPM', '한 마디를 네 번 연속으로 고르게 치면 5 BPM씩 올리기'], ['펑크: 강세 &gt; 칸만 꽉', '펑크 패턴은 강세(&gt;) 칸만 코드를 꽉 누르고 나머지는 왼손 힘을 빼 뮤트']].map(function (x, i) { return '<li><details><summary>' + SIGN.step(i + 1) + '<span>' + x[0] + '</span></summary><p>' + x[1] + '</p></details></li>'; }).join('') + '</ol>' +
      '<ul class="list"><li><a href="#tab" aria-label="탭 연습 · 곡에서 쓸 때: 탭 연습 화면에서 같은 곡을 느리게 틀고 오른손 흐름만 맞춰 보기"><span class="gly">' + ICON.tab + '</span><span class="grow"><b>곡에서: 탭 연습</b></span><span class="chev" aria-hidden="true"></span></a></li></ul>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-rh]');
    if (!t || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
    e.preventDefault();
    var c = t.getAttribute('data-rh');
    if (c === 'click') RH.click = !RH.click;
    else if (c === 'strum') RH.strum = !RH.strum;
    else if (c === 'step') { rhBpm(RH.bpm + Number(t.getAttribute('data-a'))); $$('input[data-rh="bpm"]').forEach(function (x) { x.value = RH.bpm; }); return; }
    else if (c === 'ch') RH.ch = t.getAttribute('data-a');
    rhSave();
    var playing = FXD.key === 'rhythm';
    if (playing && c === 'ch') rhPlay();
    ['click', 'strum'].forEach(function (k) { $$('[data-rh="' + k + '"]').forEach(function (b) { b.setAttribute('aria-pressed', String(RH[k])); }); });
    $$('[data-rh="ch"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-a') === RH.ch)); });
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || t.getAttribute('data-rh') !== 'bpm') return;
    rhBpm(Number(t.value));
  });
  function rhBpm(v) { RH.bpm = Math.max(40, Math.min(160, v)); rhSave(); var b = document.getElementById('rhbpm'); if (b) b.textContent = RH.bpm; }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || t.getAttribute('data-rh') !== 'pat') return;
    RH.pat = t.value; rhSave();
    var playing = FXD.key === 'rhythm';
    redraw();
    if (playing) rhPlay();
  });
  // original gear card on a model page: its knobs as they lie on the pedal, the unit's name under each
  function origCard(n, kind) {
    var o = ORIG[n], chk, kn;
    if (!o) return '';
    chk = { page: ['출처 확인', 'b-ok'], snippet: ['검색 요약', 'b-warn'], none: ['일반 지식', 'b-unk'] }[o.check] || ['', 'b-unk']; kn = o.knobs || [];
    return '<section class="orig"><h3 class="sech">원본 장비</h3><p class="orig-g"><b>' + esc(o.gear || '') + '</b></p>' + (o.what ? '<p>' + lx(o.what) + '</p>' : '') +
      (kn.length ? '<details class="kped"><summary><span class="pks">' + kn.map(function (k) { var u = k[1] === '?' ? '키 미확인' : k[1]; return '<span class="kpk"><b>' + esc(k[0]) + '</b>' + knobSvg(null) + '<span class="pkn" aria-label="' + esc('Flex Prime 이름 ' + u) + '" role="img">' + (u === k[0] ? '=' : '→ ' + esc(u)) + '</span></span>'; }).join('') + '</span></summary><dl class="kv">' + kn.map(function (k) { return '<dt>' + esc(k[0]) + '</dt><dd>' + lx(k[2] || '') + (k[1] && k[1] !== '?' && k[1] !== k[0] ? ' <span class="ks">' + esc(k[1]) + '</span>' : '') + '</dd>'; }).join('') + '</dl></details>' : '') +
      '<dl class="kv">' + (o.start ? '<dt>시작값</dt><dd>' + lx(o.start) + '</dd>' : '') + (o.use ? '<dt>Flex Prime에서</dt><dd>' + lx(o.use) + '</dd>' : '') + '</dl>' +
      (o.note ? '<ul class="wrns"><li><span class="wr">' + WRN + '<span>' + lx(o.note) + '</span></span></li></ul>' : '') +
      '<details class="tut-src"><summary>' + (o.how ? '회로 · ' : '') + '출처</summary>' + (o.how ? '<p class="small">' + lx(o.how) + '</p>' : '') + '<p class="small mut">' + badge(chk[0], chk[1]) + ' ' + esc((o.refs || []).join(' · ')) + ' · 원본 설명은 우리 말 요약, 소리는 기기 확인</p></details></section>';
  }

  // 'Gain 25, Bass 40, Room, Mix 10': a number the block has a range for as that knob, turned to where it stands in the range; the rest in words
  function setKnobs(block, set) {
    var kn = [], w = [];
    String(set).split(/, (?![^(]*\))/).forEach(function (x) {
      var m = /^([A-Z][A-Za-z0-9 -]*?) (-?\d+(?:\.\d+)?)$/.exec(x.trim()), at = m ? parAt(blkPar(block, m[1]), Number(m[2])) : null;
      if (at !== null) kn.push('<span class="sk" data-key="' + esc(m[1]) + '">' + knobSvg(at, 'sm') + '<span>' + esc(m[1]) + ' <b>' + esc(m[2]) + '</b></span></span>'); else w.push(x);
    });
    return (kn.length ? '<span class="sks">' + kn.join('') + '</span>' : '') + (w.length ? '<span class="skw">' + lx(w.join(', ')) + '</span>' : '');
  }
  function toneChain(t) { return t.pre.map(function (x) { return x[0]; }).concat([t.amp[0], t.cab[0]], t.post.map(function (x) { return x[0]; })); }
  // ------------------------------------------------------- 기타 이론 (v0.35.0, #learn--theory): a course of twelve lessons
  // [TH] data/theory.json says what a lesson shows and in which order; it holds no note, fret, chord or roman number: they are
  // worked out here from a root and a degree (FBI, fbSpell, FBSH), for the picture, the text, the tab and the sound alike. A lesson
  // is five steps: 보기 (parts: thPart), 듣기 (two sounds: thEv), 쳐 보기 (a tab with a click: thTab), 맞혀 보기 (five questions made here:
  // thAsk), 내 곡에서 (found in the chords of the songs: thSong). What sounds is lit: thPlay() gives each sound the data-at keys of
  // its places. For other parts of the app: thNeck(), thCells(), thPlay().
  var THL = (D.theory || {}).lessons || [], THK = {}, THS = {}, THQ = null, THG = { on: true, bpm: {} };
  THL.forEach(function (l) { THK[l.id] = l; });
  var THSTR = [40, 45, 50, 55, 59, 64], THIV = { b2: '단2도', 2: '장2도', b3: '단3도', 3: '장3도', 4: '완전4도', s4: '증4도', b5: '감5도', 5: '완전5도', b6: '단6도', 6: '장6도', b7: '단7도', 7: '장7도', 8: '옥타브' };
  var THN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
  // a degree of data/theory.json: {k, s: semitones, d: steps of the letter, l: label}; '8' is the root an octave up
  function thT(k) { var x = k === '8' ? [12, 1, '8'] : FBI[k === '1' ? 'R' : k]; return { k: k, s: x[0], d: x[1], l: k === '1' ? '1' : x[2] }; }
  // a list of them: a scale or chord of 지판 by its id, or the degrees themselves
  function thSet(x) {
    if (Array.isArray(x)) return x.map(thT);
    var r = FBSC.filter(function (y) { return y[0] === x; })[0], c = r ? null : FBCH.filter(function (y) { return y[0] === x; })[0];
    return (r ? r[2] : c[3]).split(' ').map(function (k) { return thT(k === 'R' ? '1' : k); });
  }
  // the tones of a chord ('maj' and 'min' are scales too)
  function thTones(type) { return fbRow(FBCH, type)[3].split(' ').map(function (k) { return thT(k === 'R' ? '1' : k); }); }
  function thPc(root) { return fbPc(root); }
  function thNm(root, k) { return fbSpell(root, thT(k)); }
  // ♭ and ♯ stand a little apart in the phone's font
  function thFl(s) { return esc(s).replace(/[♭♯]/g, function (a) { return '<span class="flat">' + a + '</span>'; }); }
  // the lowest place of a root on a string (from fret 1 where it must leave room below: a shape)
  function thRoot(root, st, tun, low) { var f = ((thPc(root) - (tun || THSTR)[6 - st]) % 12 + 12) % 12; return f < (low || 0) ? f + 12 : f; }
  // the place of a tone s semitones above that root, near the hand: the fret next to the root's, the lower string of two
  function thPlace(f0, st, s, tun) {
    var T = tun || THSTR, m = T[6 - st] + f0 + s, best = null;
    T.forEach(function (o, i) { var f = m - o, far = Math.abs(f - f0); if (i < 6 - st || f < 0 || f > 22) return; if (!best || far < best.far) best = { st: 6 - i, f: f, m: m, far: far }; });
    return best;
  }
  // the chord of a roman number in a major key: I ii iii IV V vi vii°, with ♭ or ♯ before it and 7, maj7, m7♭5 behind it
  function thRoman(key, rn) {
    var m = /^([♭♯]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|ø|\+)?(maj7|7|sus4|sus2)?$/.exec(rn), lo = m[2] === m[2].toLowerCase(), d = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(m[2].toUpperCase());
    var t = { s: FBNAT[d] + (m[1] === '♭' ? -1 : m[1] === '♯' ? 1 : 0), d: d + 1 }, ty = m[3] === '°' ? (m[4] ? 'dim7' : 'dim') : m[3] === 'ø' ? 'm7b5' : lo ? (m[4] === '7' ? 'm7' : 'min') : m[4] || 'maj', n = fbSpell(key, t);
    return { root: n, type: ty, n: n + fbRow(FBCH, ty)[1], rn: rn };
  }
  // a chord by what the data calls it: a roman number in the key of C.root, or 'degree:type' from it ('1:maj7', '4:min')
  function thCh(x, C) {
    var m = /^([b#s\d]+):(\w+)$/.exec(x), n; if (!m) return thRoman(C.root, x);
    n = thNm(C.root, m[1]); return { root: n, type: m[2], n: n + fbRow(FBCH, m[2])[1], rn: '' };
  }
  // the roman number of a chord in a key: capitals with a major third, small ones with a minor one; ♭ or ♯ where its root is no step of the key
  function thNum(key, root, type) {
    var li = ('CDEFGAB'.indexOf(root.charAt(0)) - 'CDEFGAB'.indexOf(key.charAt(0)) + 7) % 7, s = ((fbPc(root) - fbPc(key)) % 12 + 12) % 12, a = (s - FBNAT[li] + 18) % 12 - 6, low = /^(min|m7|dim|m7b5|dim7)$/.test(type), n = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][li];
    return (a < 0 ? '♭' : a > 0 ? '♯' : '') + (low ? n.toLowerCase() : n) + ({ dim: '°', dim7: '°7', m7b5: 'ø7', 7: '7', m7: '7', maj7: 'maj7', sus4: 'sus4', sus2: 'sus2', add9: 'add9' }[type] || '');
  }
  // how a chord is held: the shape with its root on the sixth (E) or the fifth string (A), the one nearer to fret near; each place
  // with its degree: [{st, f, m, k, n}]
  function thHold(ch, sh, near) {
    var S = (sh ? [sh] : ['E', 'A']).filter(function (x) { return FBSH[x][ch.type]; }), best = null, set = thTones(ch.type);
    if (!S.length) S = ['E', 'A'].filter(function (x) { return FBSH[x][ch.type]; });
    S.forEach(function (x) { var r = thRoot(ch.root, x === 'E' ? 6 : 5, null, 1), d = Math.abs(r - (near || 4)); if (!best || d < best.d) best = { x: x, r: r, d: d }; });
    return FBSH[best.x][ch.type].map(function (o, i) { if (o === null) return null; var m = THSTR[i] + best.r + o, t = set.filter(function (z) { return (m - fbPc(ch.root) - z.s) % 12 === 0; })[0]; return { st: 6 - i, f: best.r + o, m: m, k: t.k, n: fbSpell(ch.root, t) }; }).filter(Boolean);
  }
  // a line of text: {3} the third of the root in use, {b3@E} of E, {c:IV} the chord of a roman number, {deg} the picked degree
  function thTx(x, C) {
    return esc(x).replace(/\{([^}]+)\}/g, function (a, k) {
      var p = k.split('@'), m = /^c:(.+)$/.exec(k);
      return '<b class="th-n">' + thFl(m ? thCh(m[1], C).n : thNm(p[1] || C.root, p[0])) + '</b>';
    });
  }
  // ---- the neck as a tab is read: the first string on top, low frets left. N: [{st, f, l: label, u: small word under it, k: degree,
  // n: name, c: 'r' root | 'h' the one looked at | '' | 'q' asked for, at: keys}], o: {lo, hi, st: strings, gap, name, tall}
  function thNeck(N, o) {
    var S = o.st || [1, 2, 3, 4, 5, 6], one = S.length === 1, lo = o.lo, hi = o.hi, nut = lo === 0, L = 18 + (nut ? 30 : 0), W = o.w || 340, n = hi - Math.max(1, lo) + 1, fw = (W - L - 4) / n, rh = o.tall ? 44 : one ? 34 : 22, top = o.gap ? 26 : 8, r = Math.min(one ? 11.5 : 10, fw / 2 - 1), h = '', T = o.tun || THSTR, sub = N.some(function (x) { return x.u; }), b = top + S.length * rh, k, y = function (st) { return top + (S.indexOf(st) + 0.5) * rh; };
    var x = function (f) { return f === 0 ? 30 : L + (f - Math.max(1, lo) + 0.5) * fw; };
    for (k = Math.max(1, lo); k <= hi; k++) { if ([3, 5, 7, 9, 12, 15, 17, 19].indexOf(k) >= 0) h += '<rect class="thn-in" x="' + (L + (k - Math.max(1, lo)) * fw).toFixed(1) + '" y="' + top + '" width="' + fw.toFixed(1) + '" height="' + (S.length * rh) + '"/>'; }
    for (k = 0; k <= n; k++) h += '<line class="' + (k === 0 && nut ? 'fb-nut' : 'fb-fr') + '" x1="' + (L + k * fw).toFixed(1) + '" x2="' + (L + k * fw).toFixed(1) + '" y1="' + top + '" y2="' + b + '"/>';
    S.forEach(function (st) { h += '<line class="fb-st" x1="' + (nut ? 18 : L) + '" x2="' + (W - 4) + '" y1="' + y(st) + '" y2="' + y(st) + '" style="stroke-width:' + (0.7 + st * 0.22).toFixed(2) + '"/><text class="thn-s" x="5" y="' + (y(st) + 4) + '">' + st + '</text>'; });
    for (k = Math.max(1, lo); k <= hi; k++) if (n < 8 || [3, 5, 7, 9, 12, 15, 17, 19].indexOf(k) >= 0) h += '<text class="thn-f" x="' + x(k).toFixed(1) + '" y="' + (b + (sub ? 27 : 14)) + '" text-anchor="middle">' + k + '</text>';
    if (o.gap) N.forEach(function (d, i) {
      var e = N[i + 1]; if (!e) return;
      var a = x(d.f), c = x(e.f), g = e.f - d.f, u = top + 4;
      h += '<path class="thn-g' + (g === 1 ? ' h' : '') + '" d="M' + a.toFixed(1) + ' ' + u + 'Q' + ((a + c) / 2).toFixed(1) + ' ' + (u - 20) + ' ' + c.toFixed(1) + ' ' + u + '"/><text class="thn-gn' + (g === 1 ? ' h' : '') + '" x="' + ((a + c) / 2).toFixed(1) + '" y="' + (u - 13) + '" text-anchor="middle">' + g + '</text>';
    });
    N.forEach(function (d) {
      h += '<g class="thd ' + (d.c || '') + '" data-thm="' + d.m + '" data-st="' + d.st + '" data-f="' + d.f + '" data-n="' + esc(d.n || '') + '" data-k="' + esc(d.k || '') + '" data-at="' + esc(d.at || '') + '"><circle cx="' + x(d.f).toFixed(1) + '" cy="' + y(d.st) + '" r="' + r.toFixed(1) + '"/><text x="' + x(d.f).toFixed(1) + '" y="' + (y(d.st) + 4) + '" text-anchor="middle">' + esc(d.l || '') + '</text>' + (d.u ? '<text class="thn-u" x="' + x(d.f).toFixed(1) + '" y="' + (b + 13) + '" text-anchor="middle">' + esc(d.u) + '</text>' : '') + '</g>';
    });
    return '<svg class="thn' + (one ? ' one' : '') + (o.w ? ' half' : '') + '" viewBox="0 0 ' + W + ' ' + (b + (sub ? 32 : 18)) + '" role="img" aria-label="' + esc(o.name || '지판') + '"' + (o.data || '') + '>' + h + '</svg>';
  }
  // ---- cells in a row: a name with a small word under it; a cell that sounds is a button. C: [{n, u, c: 'h', at, a: what it plays, say}]
  function thCells(C, o) {
    o = o || {};
    return '<div class="thr' + (o.small ? ' sm' : '') + '" style="--n:' + (C.length > 5 && !o.small ? Math.ceil(C.length / 2) : C.length) + '" role="group" aria-label="' + esc(o.name || '') + '">' + C.map(function (x) {
      var i = '<b>' + thFl(x.n) + '</b>' + (x.u !== undefined ? '<span>' + thFl(x.u) + '</span>' : ''), cl = 'thc' + (x.c ? ' ' + x.c : ''), d = ' data-at="' + esc(x.at || '') + '" data-n="' + esc(x.n) + '" data-u="' + esc(x.u || '') + '"';
      return x.a ? '<button type="button" class="' + cl + '"' + d + ' data-th="tap" data-a="' + esc(x.a) + '" aria-label="' + esc((x.say || x.n + (x.u ? ' ' + x.u : '')) + ' 듣기') + '">' + i + '</button>' : '<span class="' + cl + '"' + d + '>' + i + '</span>';
    }).join('') + '</div>';
  }
  // ---- the state of a lesson: what its pick buttons chose
  function thCtx(l) {
    var S = THS[l.id];
    if (!S) { S = THS[l.id] = { root: l.root }; l.see.forEach(function (p) { if (p.p === 'pick') S[p.v] = p.first || p.of[0]; }); }
    return S;
  }
  // the dots of a part: every place in the window (all), or the degrees near the hand from a root on string st
  function thDots(p, C) {
    var root = p.root || C.root, key = p.key || 'x', hot = p.hot ? (p.hot.charAt(0) === '$' ? C[p.hot.slice(1)] : p.hot) : null, out = [], set, lab = function (t) { return p.lab === 'n' ? fbSpell(root, t) : p.lab === 'd' ? t.l : ''; };
    function put(st, f, t, m, o2) { var n = fbSpell(root, t); out.push({ st: st, f: f, m: m, k: t.k, n: n, l: lab(t), u: p.sub === 'n' ? n : '', c: hot === t.k ? 'h' : t.d === 1 ? 'r' : hot ? 'f' : '', at: key + '-' + st + '.' + f + ' ' + key + '-d' + t.k + (o2 || '') }); }
    if (p.p === 'ruler') {
      // one string from fret fr[0] to fr[1]; 'nat': the seven names without a sign, each from C
      set = p.set === 'nat' ? thSet('maj') : thSet(p.set);
      var r0 = p.set === 'nat' ? 'C' : root, o0 = THSTR[6 - p.st], f, pc = thPc(r0);
      for (f = p.fr[0]; f <= p.fr[1]; f++) set.forEach(function (t) {
        if (((o0 + f - pc - t.s) % 12 + 12) % 12) return;
        if (t.k === '8' ? f === 0 : t.k === '1' && f === 12 && p.set !== 'nat') t = thT(t.k === '8' ? '1' : '8');
        if (out.length && out[out.length - 1].f === f) return;
        var n = fbSpell(r0, t); out.push({ st: p.st, f: f, m: o0 + f, k: p.set === 'nat' ? '' : t.k, n: n, l: p.lab === 'd' ? t.l : n, u: p.sub === 'n' ? n : '', c: p.set !== 'nat' && t.d === 1 ? 'r' : '', at: key + '-' + p.st + '.' + f + ' ' + key + '-d' + t.k });
      });
      return out;
    }
    if (p.all) {
      THSTR.forEach(function (o, i) { for (var g = p.fr[0]; g <= p.fr[1]; g++) thSet(p.deg).forEach(function (t) { if (((o + g - thPc(root) - t.s) % 12 + 12) % 12 === 0 && t.k !== '8') put(6 - i, g, t, o + g); }); });
      return out;
    }
    var f0 = thRoot(root, p.st, null, p.low || 1), q;
    set = thSet(p.deg);
    for (q = 0; q < (p.oct || 1); q++) set.forEach(function (t) { var z = thPlace(f0, p.st, t.s + 12 * q); if (z && (!q || z.f <= f0 + 3)) put(z.st, z.f, t, z.m, q ? ' ' + key + '-o' + t.k : ''); });
    if (p.oct > 1) { q = thPlace(f0, p.st, 12 * p.oct); if (q && q.f <= f0 + 3) put(q.st, q.f, thT('8'), q.m); }
    return out;
  }
  function thWin(N, min) { var f = N.map(function (x) { return x.f; }), lo = Math.max(0, Math.min.apply(null, f) - 1), hi = Math.max.apply(null, f) + 1; return { lo: lo, hi: Math.max(hi, lo + (min || 5)) }; }
  function thSay(N) { return N.map(function (x) { return x.st + '번 줄 ' + (x.f ? x.f + '프렛' : '개방') + ' ' + x.n + (x.k ? ' ' + thT(x.k).l : ''); }).join(', '); }
  function thPart(p, C, l) {
    var root = p.root || C.root, N, w;
    if (p.p === 't') return '<p class="th-t">' + thTx(p.x, C) + '</p>';
    if (p.p === 'pick') return '<div class="seg th-pick" role="group" aria-label="' + esc(p.say) + '">' + p.of.map(function (v) { return '<button type="button" data-th="pick" data-a="' + esc(p.v + ':' + v) + '" aria-pressed="' + (C[p.v] === v) + '">' + thFl(p.v === 'deg' ? thT(v).l : v) + '</button>'; }).join('') + '</div>';
    if (p.p === 'iv') { w = thT(C[p.v]); return '<p class="th-t th-iv"><b class="th-n">' + thFl(thNm(root, '1')) + '</b> → <b class="th-n">' + thFl(fbSpell(root, w)) + '</b> · ' + esc(THIV[w.k]) + ' · ' + w.s + '칸</p>'; }
    // chords: cells to touch, {of: what, hot: those the lesson looks at}; shapes: the same as held on the neck, two by two
    if (p.p === 'chords') return thCells(p.of.map(function (x) { var c = thCh(x, C); return { n: c.n, u: c.rn || (p.sub || [])[p.of.indexOf(x)] || '', c: (p.hot || []).indexOf(x) >= 0 ? 'h' : '', at: p.key + '-' + x, a: 'm:' + thHold(c).map(function (z) { return z.m; }).join(',') + ':' + p.key + '-' + x }; }), { name: p.say || '코드' });
    if (p.p === 'shapes') return '<div class="thsh">' + p.of.map(function (x) {
      var c = thCh(x, C), H0 = thHold(c, p.sh), w0 = thWin(H0, 5), at = p.key + '-' + x; if (w0.hi - w0.lo > 5) w0.lo = w0.hi - 5;
      return '<div><button type="button" class="btn sm" data-th="tap" data-a="' + esc('m:' + H0.map(function (z) { return z.m; }).join(',') + ':' + at) + '" aria-label="' + esc(c.n + ' 듣기') + '"><span class="i">' + ICON.play + '</span><span>' + thFl(c.n) + '</span></button>' +
        thNeck(H0.map(function (z) { return Object.assign(z, { l: thT(z.k).l, c: (p.hot || []).indexOf(z.k) >= 0 ? 'h' : z.k === '1' ? 'r' : '', at: at }); }), { lo: Math.max(1, w0.lo), hi: w0.hi, w: 170, name: c.n + ': ' + thSay(H0), data: ' data-root="' + esc(c.root) + '" data-p="shape" data-t="' + c.type + '"' }) + '</div>';
    }).join('') + '</div>';
    if (p.p === 'row') return thCells(thSet(p.deg).map(function (t) { return { n: fbSpell(root, t), u: t.l, c: (p.hot || []).indexOf(t.k) >= 0 ? 'h' : t.d === 1 && !p.hot ? 'r' : '', at: (p.key || 'x') + '-d' + t.k }; }), { small: true, name: root + ' ' + (fbRow(FBSC, p.deg)[1] || '') });
    N = thDots(p, C); w = p.fr ? { lo: p.fr[0], hi: p.fr[1] } : thWin(N);
    return thNeck(N, { lo: w.lo, hi: w.hi, st: p.p === 'ruler' ? [p.st] : null, gap: p.gap, name: thSay(N), data: ' data-root="' + esc(p.set === 'nat' ? 'C' : root) + '" data-p="' + p.p + '"' });
  }
  // ---- what sounds: [{b: beat, m: [midi], g: seconds between its strings, at: keys to light, d: beats it is lit}]
  function thEv(ev, C, l, on, up) {
    if (up) C = Object.assign({}, C, { root: FBNM[(fbPc(C.root) + up) % 12] }); // the same in the key so many frets up
    var p = l.see.filter(function (x) { return x.key === on && x.p === 'neck'; })[0] || { st: 6, deg: ['1'] }, x = ev.split(':'), st = p.st || 6, f0 = thRoot(C.root, st, null, p.low === undefined && p.all ? 0 : 1), m0 = THSTR[6 - st] + f0, o = [], k = function (t, a) { return on + '-d' + t; };
    function at(s) { var z = thPlace(f0, st, s); return on + '-' + z.st + '.' + z.f; }
    if (x[0] === 'oct') [0, 12, 24].forEach(function (s, i) { o.push({ b: i, m: [m0 + s], at: at(s), d: 1 }); });
    else if (x[0] === 'half') o = [{ b: 0, m: [m0], at: at(0), d: 1 }, { b: 1, m: [m0 + 1], at: '', d: 1 }, { b: 2, m: [m0, m0 + 1], at: at(0), d: 2 }];
    else if (x[0] === 'iv') { var t = thT(x[1]); o = [{ b: 0, m: [m0], at: k('1'), d: 1 }, { b: 1, m: [m0 + t.s], at: k(t.k), d: 1 }, { b: 2, m: [m0, m0 + t.s], at: k('1') + ' ' + k(t.k), d: 2 }]; }
    else if (x[0] === 'scale') thSet(x[1]).concat([thT('8')]).forEach(function (t2, i) { o.push({ b: i * 0.5, m: [m0 + t2.s], at: k(t2.k === '8' ? '1' : t2.k).concat(t2.k === '8' ? ' ' + at(12) : ''), d: 0.5 }); });
    else if (x[0] === 'ch') {
      // a chord, its strings one by one and then together
      var c = thCh(x.slice(1).join(':'), C), hd = thHold(c, (l.see.filter(function (y) { return y.p === 'shapes'; })[0] || {}).sh); c = on + '-' + x.slice(1).join(':');
      hd.forEach(function (z, i) { o.push({ b: i * 0.5, m: [z.m], at: c, d: 0.5 }); }); o.push({ b: hd.length * 0.5, m: hd.map(function (z) { return z.m; }), g: 0.03, at: c, d: 3 });
    } else if (x[0] === 'prog') {
      // chords one after the other, two strokes each, the one that sounds lit
      x.slice(1).join(':').split(' ').forEach(function (y, i) { var H1 = thHold(thCh(y, C)).map(function (z) { return z.m; }); o.push({ b: i * 2, m: H1, g: 0.03, at: on + '-' + y, d: 1 }, { b: i * 2 + 1, m: H1, g: 0.02, at: on + '-' + y, d: 1 }); });
      o[o.length - 1].d = 2;
    }
    return o;
  }
  // one player for the course: the events in time, a click where c is set (2: the first of a bar), what sounds lit. The tempo is read
  // as it runs. It stops by itself, on leaving and when the phone is put away (fxStop), and keeps the screen on meanwhile (tpWake)
  function thPlay(key, ev, o) {
    fxStop();
    var ac = audioUnlock(true), msg = $('#thmsg'); if (msg) msg.textContent = ac ? '' : '이 브라우저는 소리를 만들 수 없음 (Web Audio 없음)';
    if (!ac || !ev.length) return;
    var master = ac.createGain(), lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12; master.gain.value = 0.8; master.connect(lim); lim.connect(ac.destination);
    FXD.master = lim; FXD.mgain = master; FXD.src = []; FXD.key = 'th:' + key; FXD.hash = location.hash; tpWake(true);
    var i = 0, pb = 0, tb = ac.currentTime + 0.12, last = null, marks = [], end = ev[ev.length - 1].b + (ev[ev.length - 1].d || 1), spb = function () { return 60 / (o.bpm ? o.bpm() : 100); };
    FXD.end = function () { thLit(''); thBtns(); if (o.end) o.end(); };
    var sched = function () {
      for (; i < ev.length; i++) {
        var e = ev[i], t = tb + (e.b - pb) * spb();
        if (t > ac.currentTime + 0.15) return;
        tb = t; pb = e.b;
        if (t < ac.currentTime - 0.05) continue; // a throttled timer: never late sounds at once
        if (e.c) rhClick(ac, master, t, e.c > 1);
        if (e.m && e.m.length) {
          if (last) last.gain.setTargetAtTime(0.0001, t, 0.02); // the finger leaves the note before
          var g = last = ac.createGain(); g.gain.value = 1 / Math.sqrt(e.m.length); g.connect(master);
          e.m.forEach(function (m, j) { var s = ac.createBufferSource(); s.buffer = fbBuf(ac, m); s.connect(g); s.start(t + j * (e.g || 0)); FXD.src.push(s); });
        }
        if (e.at !== undefined) marks.push([t, e.at]);
      }
      if (ac.currentTime > tb + (end - pb) * spb()) fxStop();
    };
    sched(); FXD.tick = setInterval(sched, 40);
    var me = FXD.end, draw = function () {
      if (FXD.end !== me) return;
      var a = null; while (marks.length && marks[0][0] <= ac.currentTime) a = marks.shift()[1];
      if (a !== null) thLit(a);
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw); thBtns();
  }
  function thLit(at) {
    var K = at ? at.split(' ') : [];
    $$('#view .th [data-at]').forEach(function (e) { var l = e.getAttribute('data-at').split(' '); e.classList.toggle('on', K.some(function (k) { return l.indexOf(k) >= 0; })); });
  }
  function thBtns() { $$('#view [data-th="play"]').forEach(function (b) { var on = FXD.key === 'th:' + b.getAttribute('data-a'); b.setAttribute('aria-pressed', String(on)); $('.i', b).innerHTML = on ? ICON.pause : ICON.play; }); }
  function thBtn(a, txt, pri) { var on = FXD.key === 'th:' + a; return '<button type="button" class="btn' + (pri ? ' pri' : '') + '" data-th="play" data-a="' + esc(a) + '" aria-pressed="' + on + '"><span class="i">' + (on ? ICON.pause : ICON.play) + '</span><span>' + txt + '</span></button>'; }
  // ---- 쳐 보기: the exercise as a tab, a column a beat
  function thSeq(l, C) {
    var q = l.play.seq, root = q.root || C.root, N;
    if (q.ruler) return thDots({ p: 'ruler', st: q.ruler, set: q.set, fr: q.fr }, C).map(function (d) { return { d: [d], u: d.k ? thT(d.k).l : d.n, b: 1 }; });
    if (q.chords) return q.chords.map(function (x) { var c = thCh(x, C); return { d: thHold(c, q.sh), u: c.n, b: q.beats || 4 }; });
    var f0 = thRoot(root, q.st, null, 1);
    return q.deg.map(function (k) { var t = thT(k), z = thPlace(f0, q.st, t.s); return { d: [{ st: z.st, f: z.f, m: z.m, n: fbSpell(root, t), k: k }], u: t.l, b: 1 }; });
  }
  function thTab(Q) {
    var n = Q.length, W = 340, cw = (W - 20) / n, y = function (st) { return 14 + (st - 1) * 15; }, h = '', k;
    for (k = 1; k <= 6; k++) h += '<line class="tht-l" x1="14" x2="' + (W - 2) + '" y1="' + y(k) + '" y2="' + y(k) + '"/><text class="thn-s" x="3" y="' + (y(k) + 4) + '">' + k + '</text>';
    Q.forEach(function (c, i) {
      var x = (20 + (i + 0.5) * cw).toFixed(1);
      h += '<g class="tht-c" data-at="t' + i + '"><rect class="tht-b" x="' + (20 + i * cw + 2).toFixed(1) + '" y="4" width="' + (cw - 4).toFixed(1) + '" height="108" rx="6"/>' + c.d.map(function (d) { return '<g data-thm="' + d.m + '" data-st="' + d.st + '" data-f="' + d.f + '" data-n="' + esc(d.n) + '" data-k="' + esc(d.k || '') + '"><rect class="tht-h" x="' + (Number(x) - (d.f > 9 ? 9 : 6)) + '" y="' + (y(d.st) - 7) + '" width="' + (d.f > 9 ? 18 : 12) + '" height="14"/><text class="tht-n" x="' + x + '" y="' + (y(d.st) + 5) + '" text-anchor="middle">' + d.f + '</text></g>'; }).join('') +
        '<text class="tht-u" x="' + x + '" y="107" text-anchor="middle">' + esc(c.u) + '</text></g>';
    });
    return '<svg class="thn" viewBox="0 0 ' + W + ' 116" role="img" aria-label="' + esc('탭: ' + Q.map(function (c) { return (c.d.length > 1 ? c.u + ' ' : '') + thSay(c.d); }).join(' → ')) + '">' + h + '</svg>';
  }
  function thPlayRow(l) {
    var b = THG.bpm[l.id] || l.play.bpm, r = '';
    for (var i = 0; i < l.play.n; i++) r += '<i data-at="r' + i + '"></i>';
    return '<div class="row th-go">' + thBtn('play', '박자') + '<span class="grow"><b id="thbpm">' + b + '</b> BPM · ' + THN[l.play.n] + ' 번</span><span class="th-rn" aria-hidden="true">' + r + '</span></div>' +
      '<div class="row th-go"><button type="button" class="btn sm" data-th="bpm" data-a="-5" aria-label="5 BPM 느리게">−5</button><button type="button" class="btn sm" data-th="bpm" data-a="5" aria-label="5 BPM 빠르게">+5</button><button type="button" class="btn sm" data-th="guide" aria-pressed="' + THG.on + '">기타 소리</button></div>';
  }
  function thPractice(l) {
    var C = thCtx(l), Q = thSeq(l, C), ev = [], i, r, n = 0;
    for (i = 0; i < 4; i++) ev.push({ b: i, c: i ? 1 : 2, d: 1 });
    for (r = 0; r < l.play.n; r++) Q.forEach(function (c, j) { for (i = 0; i < c.b; i++, n++) ev.push({ b: 4 + n, c: n % 4 ? 1 : 2, at: 't' + j + ' r' + r, d: 1, g: c.d.length > 1 ? 0.02 : 0, get m() { return THG.on ? c.d.map(function (d) { return d.m; }) : []; } }); });
    thPlay('play', ev, { bpm: function () { return THG.bpm[l.id] || l.play.bpm; } });
  }
  // ---- 맞혀 보기: five questions, each made when it is asked. {ask, pic, ev: its sound, opts: [[value, label]], right, find, say}
  function thRnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function thMix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var THKEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B♭', 'E♭'], THNAT = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], THEAR = { 'scale:maj': '메이저', 'scale:min': '마이너', 'ch:1:maj': '메이저', 'ch:1:min': '마이너', 'ch:1:7': '7', 'ch:1:maj7': 'maj7', 'ch:1:m7': 'm7', 'ch:1:dim': '디미니시', 'ch:1:sus4': 'sus4' }, THDIA = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  function thAsk(s, was) {
    var q, root, st, f, n, t, N, i = 0;
    do {
      q = { q: s.q }; i++;
      if (s.q === 'name') {
        // a place on the neck: which of the seven names
        st = thRnd(s.st); N = thDots({ p: 'ruler', st: st, set: 'nat', fr: s.fr }, {}); t = thRnd(N.slice(1)); n = THNAT.indexOf(t.n);
        q.ask = '이 자리의 이름'; q.right = t.n; q.opts = thMix([0, 1, 6, 2 + Math.floor(Math.random() * 3)].map(function (z) { var v = THNAT[(n + z) % 7]; return [v, v]; }));
        q.pic = thNeck([{ st: st, f: t.f, m: t.m, l: '?', c: 'q', at: '' }], { lo: s.fr[0], hi: s.fr[1], st: [1, 2, 3, 4, 5, 6], name: st + '번 줄 ' + t.f + '프렛' });
        q.ans = [{ m: [t.m], b: 0, d: 2 }]; q.say = st + '번 줄 ' + t.f + '프렛 = ' + t.n; q.id = st + '.' + t.f;
      } else if (s.q === 'find') {
        // a name: where on this string (one of four frets side by side)
        st = thRnd(s.st); t = thRnd(thDots({ p: 'ruler', st: st, set: 'nat', fr: [1, 11] }, {})); f = Math.max(1, Math.min(8, t.f - Math.floor(Math.random() * 5)));
        q.ask = st + '번 줄에서 ' + t.n + ' 자리'; q.find = { st: st, lo: f }; q.right = String(t.f); q.opts = [0, 1, 2, 3, 4].map(function (z) { return [String(f + z), f + z + '프렛']; });
        q.ans = [{ m: [t.m], b: 0, d: 2 }]; q.say = st + '번 줄 ' + t.f + '프렛 = ' + t.n; q.id = st + '.' + t.f;
      } else if (s.q === 'iv' || s.q === 'spot') {
        // how far from the root: by ear, or on the neck
        root = thRnd(['G', 'A', 'B♭', 'C']); t = thT(thRnd(s.of)); f = thRoot(root, 6, null, 1); n = THSTR[0] + f; N = thPlace(f, 6, t.s);
        q.opts = s.of.map(function (k) { return [k, thT(k).l + '도']; }); q.right = t.k; q.id = s.q + t.k + root;
        q.ans = [{ b: 0, m: [n], d: 1 }, { b: 1, m: [n + t.s], d: 1 }, { b: 2, m: [n, n + t.s], d: 2 }];
        q.say = '근음에서 ' + t.s + '칸 = ' + thT(t.k).l + '도';
        if (s.q === 'iv') { q.ask = '근음 다음에 나온 음'; q.ev = q.ans; } else {
          q.ask = '흰 점이 근음일 때 이 자리'; i = thWin([{ f: f - 2 }, { f: f + 2 }]);
          q.pic = thNeck([{ st: 6, f: f, m: n, l: '1', c: 'r' }, { st: N.st, f: N.f, m: n + t.s, l: '?', c: 'q' }], { lo: i.lo, hi: i.hi, name: '근음 6번 줄 ' + f + '프렛, 물음 ' + N.st + '번 줄 ' + N.f + '프렛' });
        }
      } else if (s.q === 'deg') {
        // a degree of a scale: its name, rightly spelled; the others are names nearby that do not sound the same
        root = thRnd(THKEYS); t = thT(thRnd(s.of)); n = fbSpell(root, t); N = [n];
        thMix([[t.s - 1, t.d], [t.s + 1, t.d], [t.s - 2, t.d - 1 || 7], [t.s + 2, t.d % 7 + 1], [t.s - 1, t.d - 1 || 7]]).forEach(function (z) { var v = fbSpell(root, { s: (z[0] + 12) % 12, d: z[1] }); if (N.length < 4 && v.length < 3 && N.every(function (w) { return fbPc(w) !== fbPc(v); })) N.push(v); });
        THNAT.forEach(function (v) { if (N.length < 4 && N.every(function (w) { return fbPc(w) !== fbPc(v); })) N.push(v); });
        q.ask = root + ' ' + { maj: '메이저', min: '마이너' }[s.sc] + '의 ' + t.l + '도'; q.right = n; q.opts = thMix(N).map(function (v) { return [v, v]; }); q.id = root + t.k;
        f = THSTR[0] + thRoot(root, 6, null, 1); q.ans = thSet(s.sc).filter(function (z) { return z.s <= t.s; }).map(function (z, j) { return { b: j * 0.5, m: [f + z.s], d: z.s === t.s ? 2 : 0.5 }; });
        q.say = thSet(s.sc).map(function (z) { return fbSpell(root, z); }).join(' ');
      } else if (s.q === 'ear') {
        // two kinds of sound, which one was it
        root = thRnd(THKEYS); t = thRnd(s.of); q.ask = '들린 것'; q.opts = s.of.map(function (k) { return [k, THEAR[k]]; }); q.right = t; q.id = t + root;
        q.ev = q.ans = thEv(t, { root: root }, { see: [] }, 'q').map(function (e) { return { b: e.b, m: e.m, d: e.d }; }); q.say = THEAR[t];
      }
      else if (s.q === 'tone') {
        // a tone of a chord, 'type:degree'
        t = thRnd(s.of).split(':'); root = thRnd(THKEYS); n = fbSpell(root, thT(t[1])); N = [n];
        thMix(thTones(t[0]).filter(function (z) { return z.k !== t[1]; }).map(function (z) { return fbSpell(root, z); })).concat([fbSpell(root, { s: (thT(t[1]).s + 11) % 12, d: thT(t[1]).d }), fbSpell(root, { s: thT(t[1]).s + 1, d: thT(t[1]).d })], THNAT).forEach(function (v) { if (N.length < 4 && v.length < 3 && N.every(function (w) { return fbPc(w) !== fbPc(v); })) N.push(v); });
        q.ask = root + fbRow(FBCH, t[0])[1] + ' 코드의 ' + thT(t[1]).l + '도'; q.right = n; q.opts = thMix(N).map(function (v) { return [v, v]; }); q.id = root + t.join('');
        f = thHold({ root: root, type: t[0] }); q.ans = [{ b: 0, m: f.map(function (z) { return z.m; }), g: 0.03, d: 2 }]; q.say = thTones(t[0]).map(function (z) { return z.l + ' ' + fbSpell(root, z); }).join(' · ');
      } else if (s.q === 'roman' || s.q === 'number') {
        // the chord of a number in a key, or the number of a chord
        root = thRnd(THKEYS); t = thRnd(s.of); n = thRoman(root, t); N = thMix((s.of.length > 3 ? s.of : THDIA.slice(0, 6)).filter(function (z) { return z !== t; })).slice(0, 3).concat([t]);
        N = THDIA.filter(function (z) { return N.indexOf(z) >= 0; }).concat(N.filter(function (z) { return THDIA.indexOf(z) < 0; }));
        q.ask = s.q === 'roman' ? root + ' 키의 ' + t : root + ' 키에서 ' + n.n; q.opts = (s.q === 'roman' ? thMix(N) : N).map(function (z) { var v = s.q === 'roman' ? thRoman(root, z).n : z; return [v, v]; }); q.right = s.q === 'roman' ? n.n : t; q.id = s.q + root + t;
        q.ans = [thRoman(root, 'I'), n].map(function (c, j) { return { b: j * 2, m: thHold(c).map(function (z) { return z.m; }), g: 0.03, d: 2 }; }); q.say = THDIA.slice(0, 6).map(function (z) { return z + ' ' + thRoman(root, z).n; }).join(' · ');
      } else if (s.q === 'next') {
        // the first chord is I: which number came after it, by ear
        root = thRnd(THKEYS); t = thRnd(s.of); q.ask = 'I 다음에 나온 코드'; q.opts = s.of.map(function (z) { return [z, z]; }); q.right = t; q.id = 'n' + root + t; n = thRoman(root, t);
        q.ev = q.ans = [thRoman(root, 'I'), n, thRoman(root, 'I')].map(function (c, j) { return { b: j * 2, m: thHold(c).map(function (z) { return z.m; }), g: 0.03, d: 2 }; }); q.say = root + ' 키의 ' + t + ' = ' + n.n;
      }
    } while (was && was.id === q.id && i < 20);
    return q;
  }
  function thQuiz(l) {
    var Q = THQ && THQ.id === l.id ? THQ : null, r = REC.tut[l.id] || {}, q, o, i, h = '';
    if (!Q) return '<p class="th-t">귀와 지판으로 다섯 문제' + (r.q === undefined ? '' : ' · 지난번 ' + r.q + '/5') + '</p><div class="row"><button type="button" class="btn" data-th="quiz">시작</button></div>';
    for (i = 0; i < 5; i++) h += '<i class="' + (Q.res[i] === undefined ? (i === Q.i ? 'now' : '') : Q.res[i] ? 'y' : 'n') + '"></i>';
    h = '<div class="th-q" role="img" aria-label="' + (Q.i + 1) + '번째 문제, 맞힌 것 ' + Q.res.filter(Boolean).length + '">' + h + '</div>';
    if (Q.i > 4) return h + '<p class="th-ask"><b>다섯 가운데 ' + Q.res.filter(Boolean).length + '</b></p><div class="row"><button type="button" class="btn" data-th="quiz">다시</button></div>';
    q = Q.q; o = Q.pick;
    h += '<p class="th-ask" id="thask" tabindex="-1"><b>' + thFl(q.ask) + '</b></p>' + (!q.pic ? '' : o === undefined ? q.pic : q.pic.replace('>?</text>', '>' + esc(q.q === 'spot' ? thT(q.right).l : q.right) + '</text>').replace('"thd q"', '"thd q h"')) + (q.ev ? '<div class="row">' + thBtn('q', '듣기') + '</div>' : '');
    function b(x) { var c = o === undefined ? '' : x[0] === q.right ? ' y' : x[0] === o ? ' n' : ' off'; return '<button type="button" class="tho' + c + '" data-th="ans" data-a="' + esc(x[0]) + '"' + (o === undefined ? '' : ' aria-disabled="true"') + (q.find ? ' aria-label="' + esc(x[1]) + '"' : '') + '>' + '<span>' + (q.find ? x[0] : thFl(x[1])) + '</span>' + (c === ' y' ? SIGN.svg('M5 12.5l4.5 4.5L19 7.5') : c === ' n' ? SIGN.svg('M7 7l10 10M17 7 7 17') : '') + '</button>'; }
    h += '<div class="thos' + (q.find ? ' fret' : '') + '" role="group" aria-label="답">' + q.opts.map(b).join('') + '</div>';
    return h + '<p class="th-say" role="status">' + (o === undefined ? '' : (o === q.right ? '맞음 · ' : '아님 · ') + thFl(q.say)) + '</p>' + (o === undefined ? '' : '<div class="row"><button type="button" class="btn" data-th="next">' + (Q.i < 4 ? '다음 문제' : '끝') + '</button></div>');
  }
  function thQDraw(l, foc) { var e = $('#thquiz'); if (!e) return; e.innerHTML = thQuiz(l); e = foc && $(foc, e); if (e) { try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } } }
  // ---- 내 곡에서: the chords of the songs. One place of a song: {r: Rig, i: 구간, x: it, cs: its chords in order, each once in a row}
  function thTun(r) { var t = String(r.tuning || ''); return /가상/.test(t) ? 'std' : /반음 내림/.test(t) ? 'half' : /Drop D/.test(t) ? 'dropd' : /6번 현만 C/.test(t) ? 'c6' : 'std'; }
  function thChords(s) { var o = [], re = /([A-G])([#♯b♭]?)(maj7|m7♭5|m7b5|dim7|dim|m7|sus2|sus4|add9|m|7|6|ø)?(?:\/[A-G][#♯b♭]?)?/g, m; while ((m = re.exec(String(s || '').replace(/\([^)]*\)/g, ' ')))) o.push({ root: m[1] + (m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : m[2]), type: { '': 'maj', m: 'min', 6: 'maj', 'ø': 'm7b5', 'm7♭5': 'm7b5' }[m[3] || ''] || m[3], n: m[0].replace(/#/g, '♯').replace(/b(?![a-z])/g, '♭') }); return o; }
  function thSongs() {
    var h = homeRig(), L = [h].concat(D.rigs.filter(function (r) { return r !== h && r.kind === 'song'; })), o = [];
    L.forEach(function (r) {
      var pf = perfOf(r), k = /^([A-G][♭♯]?)(장조|단조)/.exec((pf.base || {}).key || '');
      pf.sections.forEach(function (x, i) { var cs = thChords(x.chords).filter(function (c, j, a) { return !j || a[j - 1].n !== c.n; }); if (cs.length > 1) o.push({ r: r, i: i, x: x, cs: cs, key: k && !/장조|단조|올림/.test((x.sub || '') + x.name) ? { root: k[1], maj: k[2] === '장조' } : null, sure: !/추론|잠정|청취 확인|중하/.test((x.src || '') + (pf.base.key || '')) }); });
    });
    return o;
  }
  function thOnce(cs) { var s = {}; return cs.filter(function (c) { if (s[c.n]) return false; s[c.n] = 1; return true; }); }
  function thUniq(cs) { var s = {}; return cs.filter(function (c) { if (s[c.root]) return false; s[c.root] = 1; return true; }); }
  function thSong(l, C) {
    var s = l.song, all = thSongs(), hit, cs, pl = false, h = '', N, tun, sev = { maj7: 1, 7: 1, m7: 1, m7b5: 1 }, tri = { maj: 1, min: 1 };
    hit = all.filter(function (x) {
      var u = thUniq(x.cs).length;
      return s.find === 'major' || s.find === 'roman' ? x.key && x.key.maj && u > 2 : s.find === 'tones' ? thOnce(x.cs).filter(function (c) { return tri[c.type]; }).length > 2 : s.find === 'kinds' ? thOnce(x.cs).filter(function (c) { return sev[c.type]; }).length > 1 : u > 2;
    })[0];
    if (!hit) { pl = true; cs = s.plain.map(function (rn) { var c = thRoman(C.root, rn); return { root: c.root, n: c.n, type: c.type }; }); hit = { key: { root: C.root, maj: true }, cs: cs, sure: true }; }
    tun = pl ? 'std' : thTun(hit.r);
    if (s.find === 'moves') {
      cs = hit.cs.slice(0, 5); h = '<div class="thmv" role="group" aria-label="코드 근음의 움직임">' + cs.map(function (c, i) {
        var p = cs[i - 1], d = p && ((fbPc(c.root) - fbPc(p.root)) % 12 + 12) % 12, t = p && ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'][d];
        return (p ? '<span class="mvd" data-k="' + t + '"><span>' + thFl(thT(t).l) + '</span><i>→</i></span>' : '') + '<span class="thc" data-n="' + esc(c.n) + '"><b>' + thFl(c.n) + '</b></span>'; }).join('') + '</div>';
    } else if (s.find === 'tones' || s.find === 'kinds') {
      // the chords of a 구간, each once, with the tones it is made of
      cs = thOnce(hit.cs).filter(function (c) { return (s.find === 'tones' ? tri : sev)[c.type]; }).slice(0, 4);
      h = '<div class="th-two">' + thCells(cs.map(function (c) { var g = thTones(c.type), k = 's-' + c.n.replace(/\//, '-'); return { n: c.n, u: g.map(function (t) { return s.find === 'tones' ? fbSpell(c.root, t) : t.l; }).join(' '), at: k, a: 'm:' + thHold(c).map(function (z) { return z.m; }).join(',') + ':' + k }; }), { name: '코드' }) + '</div>';
    } else if (s.find === 'roman') {
      cs = thOnce(hit.cs).slice(0, 6);
      h = thCells(cs.map(function (c) { var k = 's-' + c.n.replace(/\//, '-'); return { n: c.n, u: thNum(hit.key.root, c.root, c.type), at: k, a: 'm:' + thHold(c).map(function (z) { return z.m; }).join(',') + ':' + k }; }), { name: hit.key.root + ' 키의 코드' }) + '<p class="th-t"><b class="th-n">' + thFl(hit.key.root) + '</b> 키 (메이저)</p>';
    } else {
      cs = thUniq(hit.cs).slice(0, 6);
      var T = fbRow(FBTUN, tun)[2], set = s.find === 'major' ? thSet('maj') : null, kr = hit.key && hit.key.root, inn = 0;
      if (set) {
        h = thCells(set.map(function (t) { var n = fbSpell(kr, t), c = cs.some(function (z) { return fbPc(z.root) === fbPc(n); }); if (c) inn++; return { n: n, u: t.l, c: c ? 'h' : '', at: '' }; }), { small: true, name: kr + ' 메이저 스케일' });
        h += '<p class="th-t"><b class="th-n">' + thFl(kr) + '</b> 메이저 스케일. 코드의 근음 ' + cs.length + '개 가운데 ' + inn + '개가 이 안에' + '</p>';
      } else {
        N = []; cs.forEach(function (c) { [6, 5].forEach(function (st) { var f = ((fbPc(c.root) - T[6 - st]) % 12 + 12) % 12; N.push({ st: st, f: f, m: T[6 - st] + f, l: c.root, n: c.root, k: '', c: '', at: 's' + c.root }); }); });
        h = thCells(cs.map(function (c) { var f = ((fbPc(c.root) - T[0]) % 12 + 12) % 12; return { n: c.n, at: 's' + c.root, a: 'm:' + (T[0] + f) + ':s' + c.root, say: c.n + ' 근음' }; }), { name: '코드' }) +
          thNeck(N, { lo: 0, hi: 12, st: [5, 6], tun: T, name: thSay(N), data: ' data-tun="' + tun + '"' }) + (tun === 'std' ? '' : '<p class="th-t">' + esc(fbRow(FBTUN, tun)[1]) + ' 튜닝의 자리</p>');
      }
    }
    return '<p class="th-t">' + thTx(s.x, C) + '</p>' + h + (pl ? '' : '<p class="row"><a class="btn sm" href="' + H('rig', hit.r.id, 'cue') + '" data-hq="' + esc(hit.x.name) + '"><span>' + esc(hit.r.title + ' · ' + hit.x.name) + ' ›</span></a>' + (hit.sure ? '' : SIGN.get('guess', { n: '곡 자료의 코드나 키가 추론 · 확인 전' })) + '</p>');
  }
  // ---- the pages: the list and a lesson
  function thDone(l) { return (REC.tut[l.id] || {}).st === 'done'; }
  function thPic(l) {
    var p = l.pic; if (p.x) return '<span class="thp tx"><b>' + esc(p.x) + '</b></span>';
    var N = p.p === 'shape' ? thHold(thCh(p.of, l), p.sh).map(function (z) { return Object.assign(z, { c: z.k === '1' ? 'r' : '' }); }) : thDots(Object.assign({ key: 'z' }, p), { root: p.root || l.root }), w = p.fr ? { lo: p.fr[0], hi: p.fr[1] } : thWin(N, 5), n = w.hi - Math.max(1, w.lo) + 1, h = '', k;
    for (k = 0; k <= n; k++) h += '<path class="fb-fr" d="M' + (6 + k * 60 / n).toFixed(1) + ' 6v35"/>';
    for (k = 0; k < 6; k++) h += '<path class="fb-fr" d="M6 ' + (6 + k * 7) + 'h60"/>';
    N.forEach(function (d) { h += '<circle class="thd-' + (d.c || 't') + '" cx="' + (d.f ? 6 + (d.f - Math.max(1, w.lo) + 0.5) * 60 / n : 6).toFixed(1) + '" cy="' + (6 + (d.st - 1) * 7) + '" r="3.4"/>'; });
    return '<span class="thp"><svg viewBox="0 0 72 47" aria-hidden="true">' + h + '</svg></span>';
  }
  function thList() {
    var n = THL.filter(thDone).length;
    return '<p><a href="#learn">‹ 배우기</a></p><h2 class="th-h">기타 이론<span class="n" role="img" aria-label="' + n + '개 끝, 모두 ' + THL.length + '개">' + n + '/' + THL.length + '</span></h2><ul class="list thl">' + THL.map(function (l, i) {
      var d = thDone(l); return '<li><a href="' + H('learn', 'theory', l.id) + '" aria-label="' + esc((i + 1) + '. ' + l.t + ' · ' + l.s + (d ? ' · 끝' : '')) + '">' + thPic(l) + '<span class="grow"><b>' + (i + 1) + '. ' + esc(l.t) + '</b><span class="small mut">' + esc(l.s) + '</span></span><span class="thk' + (d ? ' y' : '') + '" aria-hidden="true">' + (d ? SIGN.svg('M6 12.5l4 4L18 8') : '') + '</span></a></li>';
    }).join('') + '</ul>';
  }
  function thSee(l) { var C = thCtx(l); return l.see.map(function (p) { return thPart(p, C, l); }).join(''); }
  function thLesson(id) {
    var l = THK[id]; if (!l) return '<p><a href="#learn--theory">‹ 기타 이론</a></p><p>레슨을 찾지 못했습니다.</p>';
    var C = thCtx(l), i = THL.indexOf(l), p = THL[i - 1], n = THL[i + 1], d = thDone(l), sec = function (k, t, h) { return '<section class="th-' + k + '"><h3 class="sech">' + t + '</h3>' + h + '</section>'; };
    if (THQ && THQ.id !== id) THQ = null;
    return '<p><a href="#learn--theory">‹ 기타 이론</a></p><h2 class="th-h">' + esc(l.t) + '<span class="n" role="img" aria-label="' + (i + 1) + '번째, 모두 ' + THL.length + '">' + (i + 1) + '/' + THL.length + '</span></h2><p class="fx-one">' + esc(l.s) + '</p><div class="th" data-id="' + id + '">' +
      sec('see', '보기', '<div id="thsee">' + thSee(l) + '</div>') +
      sec('hear', '듣기', '<div class="row th-ab">' + l.hear.map(function (x, k) { return thBtn('h' + k, thFl(x.l), !k && !d); }).join('') + '</div><p class="th-t">' + thTx(l.said, C) + '</p><p class="small" id="thmsg" role="status"></p>') +
      sec('play', '쳐 보기', '<p class="th-ask"><b>' + thTx(l.play.x, C) + '</b></p><div id="thtab">' + thTab(thSeq(l, C)) + '</div>' + thPlayRow(l)) +
      sec('quiz', '맞혀 보기', '<div id="thquiz">' + thQuiz(l) + '</div>') +
      sec('song', '내 곡에서', '<div id="thsong">' + thSong(l, C) + '</div>') +
      '<div class="tut-end"><div class="row"><button type="button" class="btn" data-tut="' + id + '" data-v="done" aria-pressed="' + d + '" aria-label="이 레슨 ' + (d ? '완료됨' : '완료') + '">' + (d ? '완료됨 ✓' : '완료') + '</button>' + (l.tool ? '<button type="button" class="btn ghost" data-th="tool">지판에서 보기 ›</button>' : '') + '</div></div>' +
      '<div class="row fx-nav">' + (p ? '<a class="btn ghost" href="' + H('learn', 'theory', p.id) + '" aria-label="' + esc('이전 ' + p.t) + '"><span>‹ 이전</span></a>' : '') + (n ? '<a class="btn ' + (d ? 'pri' : 'ghost') + '" href="' + H('learn', 'theory', n.id) + '" aria-label="' + esc('다음 ' + n.t) + '"><span>' + esc(n.t) + ' ›</span></a>' : '<a class="btn ' + (d ? 'pri' : 'ghost') + '" href="#learn--fb"><span>지판 ›</span></a>') + '</div></div>';
  }
  function thCmd(c, a) {
    var l = THK[(location.hash.split('--')[2])], C, p, x, Q;
    if (!l) return; C = thCtx(l);
    if (c === 'play') {
      if (FXD.key === 'th:' + a) { fxStop(); return; }
      if (a === 'play') thPractice(l);
      else if (a === 'q') { if (THQ && THQ.q.ev) thPlay('q', THQ.q.ev, {}); }
      else { x = l.hear[Number(a.slice(1))]; thPlay(a, thEv(x.ev, C, l, x.on, x.up), {}); }
    } else if (c === 'pick') {
      p = a.split(':'); C[p[0]] = p[1]; x = l.see.filter(function (y) { return y.p === 'pick' && y.v === p[0]; })[0];
      if (FXD.key) fxStop();
      $('#thsee').innerHTML = thSee(l);
      if (p[0] === 'root') { $('#thtab').innerHTML = thTab(thSeq(l, C)); if (thSong(l, C)) $('#thsong').innerHTML = thSong(l, C); }
      x = $$('#thsee [data-th="pick"]').filter(function (y) { return y.getAttribute('data-a') === a; })[0]; if (x) { try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); } }
      x = l.see.filter(function (y) { return y.p === 'pick' && y.v === p[0]; })[0];
      if (x.ev) thPlay('pick', thEv(x.ev + ':' + p[1], C, l, 'b'), {}); else thPlay('pick', [{ b: 0, m: [THSTR[0] + thRoot(C.root, 6, null, 1)], at: 'b-d1', d: 2 }], {});
    } else if (c === 'tap') { p = a.split(':'); thPlay('tap', [{ b: 0, m: p[1].split(',').map(Number), g: 0.03, at: p[2], d: 2 }], {}); }
    else if (c === 'bpm') { THG.bpm[l.id] = Math.max(40, Math.min(160, (THG.bpm[l.id] || l.play.bpm) + Number(a))); $('#thbpm').textContent = THG.bpm[l.id]; }
    else if (c === 'guide') { THG.on = !THG.on; $$('#view [data-th="guide"]').forEach(function (b) { b.setAttribute('aria-pressed', String(THG.on)); }); }
    else if (c === 'quiz') { THQ = { id: l.id, i: 0, res: [], q: thAsk(l.quiz[0]) }; thQDraw(l, '#thask'); if (THQ.q.ev) thPlay('q', THQ.q.ev, {}); }
    else if (c === 'ans' && THQ && THQ.pick === undefined) {
      Q = THQ; Q.pick = a; Q.res[Q.i] = a === Q.q.right; thQDraw(l, '[data-th="next"]');
      thPlay('ans', Q.q.ans, {});
    } else if (c === 'next' && THQ) {
      Q = THQ; if (FXD.key) fxStop(); Q.i++; Q.pick = undefined;
      if (Q.i > 4) { x = REC.tut[l.id] = Object.assign(REC.tut[l.id] || {}, { q: Q.res.filter(Boolean).length, t: stamp() }); saveRec(); thQDraw(l, '[data-th="quiz"]'); return; }
      Q.q = thAsk(l.quiz[Q.i], Q.q); thQDraw(l, '#thask'); if (Q.q.ev) thPlay('q', Q.q.ev, {});
    } else if (c === 'tool') { FB.mode = l.tool.mode; FB.root = fbPc(C.root); FB.sp = { name: C.root }; FB.tun = 'std'; FB.win = -1; FB.info = ''; if (l.tool.sc) FB.sc = l.tool.sc; if (l.tool.ch) FB.ch = l.tool.ch; fbSave(); nav('#learn--fb'); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-th]'), g;
    if (t) { e.preventDefault(); if (!t.disabled && t.getAttribute('aria-disabled') !== 'true') thCmd(t.getAttribute('data-th'), t.getAttribute('data-a')); return; }
    g = e.target.closest && e.target.closest('.thd[data-thm]');
    if (g && !g.classList.contains('q')) thPlay('dot', [{ b: 0, m: [Number(g.getAttribute('data-thm'))], at: g.getAttribute('data-at').split(' ')[0], d: 2 }], {});
  });
  // ------------------------------------------------------- tones
  function tonesView(sel) {
    var T = D.tones, gs = Object.keys(T.groups);
    if (gs.indexOf(sel) < 0) sel = '';
    var seg = '<div class="seg" role="group" aria-label="계열"><button type="button" data-go="#learn--tones" aria-pressed="' + !sel + '">전체 ' + T.tones.length + '</button>' + gs.map(function (g) {
      var n = T.tones.filter(function (t) { return t.group === g; }).length;
      return '<button type="button" data-go="' + H('learn', 'tones', g) + '" aria-pressed="' + (g === sel) + '">' + esc(T.groups[g].replace(/\s*계열$/, '')) + ' ' + n + '</button>';
    }).join('') + '</div>';
    return '<p><a href="#learn--tone">‹ 음색 설계</a></p><h2>음색 레시피</h2>' + seg + '<p class="small mut tn-st">' + badge('시작값 [실험값]', 'b-warn') + SIGN.proof('book', { n: '블록 이름은 공식 목록과 비교', w: '블록 이름' }) + badge('HARDWARE TEST REQUIRED', 'b-hw', '소리') + '</p>' +
      gs.filter(function (g) { return !sel || g === sel; }).map(function (g) {
        return '<h3 class="sech">' + esc(T.groups[g]) + '</h3><ul class="list tnl">' + T.tones.filter(function (t) { return t.group === g; }).map(function (t) {
          var hi = /^높음|중간~높음/.test(t.dsp);
          return '<li><a href="' + H('learn', 'tone', t.id) + '" aria-label="' + esc(t.id + ' ' + t.name + ' · ' + t.purpose + ' · ' + t.amp[0] + (hi ? ' · DSP ' + t.dsp : '')) + '"><span class="grow"><b><i>' + esc(t.id) + '</i> ' + esc(t.name) + '</b>' + SIGN.chain(toneChain(t).map(function (n) { return { n: n }; }), { mute: true }) + '</span>' + (hi ? badge('DSP ' + t.dsp.replace(/ \(.*\)$/, ''), 'b-warn') : '') + '</a></li>';
        }).join('') + '</ul>';
      }).join('') + '<details class="fold" style="margin-top:24px"><summary><b>모든 레시피 공통</b></summary><dl class="kv">' + [['input', 'Input'], ['gate', 'Gate'], ['output', 'Output·음량'], ['room', 'THR 보정'], ['thr', 'THR AUX'], ['realAmp', '일반 앰프'], ['verify', '검증'], ['scenes', 'Scene']].map(function (k) { return '<dt>' + k[1] + '</dt><dd>' + lx(T.common[k[0]]) + '</dd>'; }).join('') + '</dl></details>';
  }
  // the guitar a recipe wants: its two pickups (a single coil at the neck, a humbucker at the bridge; 중간 is both), the first choice
  // filled and the one after 또는 an outline, and its two knobs
  function guitarPic(t) {
    var p = t.pickup, c = p.split(/ 또는 /), v = /볼륨 (\d+)(?:~(\d+))?/.exec(t.guitar), n = /톤 (\d+)(?:~(\d+))?/.exec(t.guitar);
    function has(x, w) { return !!x && (x.indexOf(w) >= 0 || x.indexOf('중간') >= 0); }
    function st(w) { return has(c[0], w) ? 'fl' : has(c[1], w) ? 'ol' : 'tr'; }
    var k = function (l, m) { return m ? '<span class="sk">' + knobSvg(Number(m[2] || m[1]) / 10) + '<span>' + l + ' <b>' + esc(m[1] + (m[2] ? '~' + m[2] : '')) + '</b></span></span>' : ''; };
    return '<div class="gtr" role="group" aria-label="픽업 · 기타 노브"><span class="sk" data-sg="pickup"><svg class="pus" viewBox="0 0 90 48" aria-hidden="true"><path class="ln" d="M2 14h86M2 24h86M2 34h86"/><rect class="' + st('넥') + '" data-pu="neck" x="18" y="6" width="9" height="36" rx="4"/>' +
      '<rect class="' + st('브릿지') + '" data-pu="bridge" x="57" y="6" width="19" height="36" rx="5"/></svg><span>' + esc(p) + '</span></span>' + k('볼륨', v) + k('톤', n) +
      (/^볼륨 \d+(?:~\d+)?(?:, 톤 \d+(?:~\d+)?)?$/.test(t.guitar) ? '' : '<span class="gt">' + esc(t.guitar) + '</span>') + '</div>';
  }
  function toneView(id) {
    var t = D.tones.tones.filter(function (x) { return x.id === id; })[0];
    if (!t) return '<p>레시피를 찾지 못했습니다.</p>';
    function blk(n, set, lab) {
      var m = MODEL[n] || D.models.filter(function (x) { return x.n.toLowerCase() === n.toLowerCase(); })[0];
      return '<li><a href="' + (m ? H('learn', 'model', m.k) : '#learn--effects') + '"' + (lab ? ' aria-label="' + esc(lab + ' · ' + n + (m && m.i ? ' (' + m.i + ')' : '') + ' · ' + set) + '"' : '') + '>' + SIGN.plate(n, 'on', { mute: true }) + '<span class="grow"><b>' + esc(n) + '</b>' + (m && m.i ? '<span class="small mut">' + esc(m.i) + '</span>' : '') + setKnobs(n, set) + '</span><span class="chev" aria-hidden="true"></span></a></li>';
    }
    function row(k, v) { return '<dt>' + k + '</dt><dd>' + v + '</dd>'; }
    var std = t.tuning === '표준' && !t.virtual;
    return '<p><a href="' + H('learn', 'tones', t.group) + '">‹ ' + esc(D.tones.groups[t.group] || '레시피 목록') + '</a></p><h2>' + esc(t.name) + '</h2>' +
      '<div class="row tut-tags"><span class="tid">' + esc(t.id) + '</span>' + badge('시작값 [실험값]', 'b-warn') + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</div>' +
      '<p class="fx-one">' + esc(t.purpose) + '</p>' + SIGN.chain(toneChain(t).map(function (n) { return { n: n, t: n }; }), { name: '신호 체인 (입력 → 출력)' }) +
      '<h3 class="sech">기타</h3>' + guitarPic(t) +
      '<h3 class="sech">신호 체인</h3><ul class="list blkl">' + t.pre.map(function (x) { return blk(x[0], x[1]); }).join('') + blk(t.amp[0], t.amp[1], 'Amp') + blk(t.cab[0], 'Mic ' + t.cab[1] + ' · ' + t.cab[2], 'Cab') + t.post.map(function (x) { return blk(x[0], x[1]); }).join('') + '</ul>' +
      '<dl class="kv tn-kv">' + row('튜닝', esc(t.tuning) + (t.virtual ? '<br>가상: ' + esc(t.virtual) : '')) + (t.exp === '없음' ? '' : row('익스프레션', lx(t.exp))) + row('스테레오', esc(t.stereo)) + row('DSP 예상', esc(t.dsp) + ' ' + SIGN.get('guess', { cls: 'ct' })) + row('주의', lx(t.note)) + '</dl>' +
      (t.exp === '없음' ? SIGN.note('익스프레션 없음') : '') +
      '<p class="small"><a href="#learn--tones">모든 레시피 공통</a> <span class="mut">Input · Output · THR 보정 · 검증</span></p>';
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
  // v0.34.1: the dictionary opens with its kinds as plates; a kind (or a word in the field) is a list
  function mkind(m) { var c = mcat(m); return c === 'fx' ? SIGN.kind(m.n) : c; }
  function mkinds() {
    var n = {};
    D.models.forEach(function (m) { var k = mkind(m); n[k] = (n[k] || 0) + 1; });
    return [['amp', '앰프', 'amp'], ['cab', '캐비닛', 'cab'], ['mic', '마이크', 'mic'], ['ir', 'IR', 'ir']].concat(KD.k.map(function (x) { var p = x.split('|'); return [p[0], p[1], p[0]]; }).filter(function (x) { return x[0] !== 'amp' && x[0] !== 'cab'; }).concat([['etc', '그 밖', 'etc']])).filter(function (x) { return n[x[0]]; }).map(function (x) { return x.concat([n[x[0]]]); });
  }
  function mPlate(k, o) {
    o = o || {}; o.mute = true;
    return k === 'mic' || k === 'ir' ? '<span class="plt kc-cab' + (o.size ? ' ' + o.size : '') + '" aria-hidden="true">' + (k === 'mic' ? GICON.mic.replace('<svg ', '<svg class="gl" ') : SIGN.svg('M4 17V7M7.5 17V9.5M11 17v-5M14.5 17v-3M18 17v-1.5')) + '</span>' : SIGN.plate(k, 'on', o);
  }
  var cmpSel = [];
  function effectsView(cat) {
    var KL = mkinds(), kd = KL.filter(function (x) { return x[0] === cat; })[0], ql = (UI.mq || '').trim().toLowerCase(), one, key, lim, list, top, gk, g, only, kn = {};
    cat = kd || MCATS.some(function (c) { return c[0] === cat; }) ? cat : '';
    list = D.models.filter(function (m) {
      return !(kd ? mkind(m) !== cat : cat && cat !== 'all' && mcat(m) !== cat);
    });
    // v0.34.2: by every word, in Korean too (m1-10), its kind with it; a parameter (m2-7): what it is, and the models that have it
    if (ql) {
      gk = Object.keys(D.glossary).filter(function (k) { return k.replace('#', '').toLowerCase() === ql.replace('#', ''); })[0]; g = gk && D.glossary[gk];
      KL.forEach(function (x) { kn[x[0]] = x[1]; });
      var has = g ? list.filter(function (m) { return m.p.some(function (p) { return glossFor(p[0]) === g; }); }) : [];
      list = sPick(list, function (m) { return m.n + ' ' + m.i + ' ' + m.s + ' ' + kn[mkind(m)]; }, ql);
      // the model of that name first, then names that begin with it, names with it in them, the rest as they stood
      one = list.as; list = list.map(function (m, i) { var n = m.n.toLowerCase(), k = n.indexOf(ql); return [n === ql ? 0 : k === 0 ? 1 : k > 0 ? 2 : 3, i, m]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
      list.as = one;
      if (g) { only = !list.length || !!list.as; list = (list.as ? [] : list).concat(has.filter(function (m) { return list.as || list.indexOf(m) < 0; })); } // 'Fuzz' is a name and a value
    }
    top = '<p>' + (cat ? '<a href="#learn--effects">‹ 이펙터 사전</a>' : '<a href="#learn">‹ 레슨</a>') + '</p>' + (kd ? '<h2 class="wpl">' + mPlate(cat, { size: 'big' }) + '<span>' + dot(kd[1]) + '</span><span class="n">' + kd[3] + '</span></h2>' : '<h2>이펙터 사전</h2>');
    top += (cat ? '' : '<p class="small mut tn-st">' + SIGN.proof('book', { n: 'HeadRush 공식 모델 목록', w: '공식 모델 목록' }) + SIGN.proof('todo', { n: 'Flex Prime 지원 여부는 미확인', w: 'Flex Prime 지원 미확인' }) + '</p>') +
      '<input type="search" id="mq" aria-label="모델 검색" placeholder="모델명·원본 장비 (예: Klon, 4x12, fuzz)" value="' + esc(UI.mq || '') + '" data-cat="' + esc(cat) + '">' +
      (cmpSel.length ? '<p class="row"><span class="small">비교: ' + cmpSel.map(esc).join(' / ') + '</span><a class="btn sm" href="#learn--compare">비교 보기</a><button type="button" class="btn sm" data-cmpclear="1">비우기</button></p>' : '');
    if (!cat && !ql) return top + '<ul class="picks mk">' + KL.map(function (x) { return '<li><a href="' + H('learn', 'effects', x[0]) + '" aria-label="' + esc(x[1] + ' ' + x[3] + '개') + '">' + mPlate(x[2]) + '<span>' + dot(x[1]) + '</span><span class="n">' + x[3] + '</span></a></li>'; }).join('') + '</ul>' +
      '<ul class="list" style="margin-top:24px"><li><a class="fx-chainlink" href="#learn--fx" aria-label="이펙터 학습 · 종류별 원리 · 시연음 · 조합 · 순서 · 직렬과 병렬"><span class="gly">' + GICON.wave + '</span><span class="grow"><b>이펙터 학습</b></span><span class="chev" aria-hidden="true"></span></a></li>' +
      '<li><a href="#learn--effects--all"><span class="gly">' + SIGN.svg(KD.s.rig) + '</span><span class="grow"><b>전체 이름순</b></span><span class="n">' + D.models.length + '</span><span class="chev" aria-hidden="true"></span></a></li></ul>';
    one = !!kd; key = cat + '|' + ql; lim = UI.mcat === key ? UI.mlim : (UI.mcat = key, UI.mlim = 40);
    if (g) top += '<dl class="kv glo"><dt>파라미터</dt><dd><b>' + esc(gk.replace('#', '')) + '</b></dd><dt>뜻</dt><dd>' + esc(said(g.meaning)) + '</dd>' + (g.response && g.response !== '—' ? '<dt>반응</dt><dd>' + esc(said(g.response)) + '</dd>' : '') + (g.unit ? '<dt>단위</dt><dd>' + esc(said(g.unit)) + '</dd>' : '') + '</dl>';
    if (g && !list.length) return top + '<p class="small mut">모델 목록에 이 값이 적힌 블록 없음</p>';
    if (ql && !list.length) return top + sNone((cat && cat !== 'all' ? esc(kd ? kd[1] : '이 종류') + '에 ' : '') + '맞는 모델 없음', UI.mq);
    return top + sAs(list.as) + (one && !ql ? '' : '<p class="small mut">' + (only ? '이 값이 있는 모델 ' : '') + list.length + '개</p>') + '<ul class="list mdl">' + list.slice(0, lim).map(function (m) {
      return '<li><a href="' + H('learn', 'model', m.k) + '">' + (one ? '' : mPlate(mkind(m), { size: 'sm' })) + '<span class="grow"><b>' + esc(m.n) + '</b>' + (m.fw ? ' ' + badge('fw ' + m.fw) : '') + (m.vocal ? ' ' + badge('보컬 (Flex 없음)', 'b-hw') : '') +
        (m.i ? '<span class="small mut">' + esc(m.i.replace(/[®™]/g, '')) + '</span>' : '') + '</span>' + (m.u.length ? badge(m.u.length + ' Rig', 'b-ok') : '') + '</a></li>';
    }).join('') + '</ul>' + (list.length > lim ? '<p><button type="button" class="btn" data-mmore="1">더 보기 (남은 ' + (list.length - lim) + '개)</button></p>' : '');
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
    var m = MODELK[key], k, back, F, sl, rows, inCmp;
    if (!m) return '<p>모델을 찾지 못했습니다.</p>';
    sl = D.screenLabels[m.n] || {}; k = mkind(m); back = mkinds().filter(function (x) { return x[0] === k; })[0]; F = FXCAT[m.n];
    rows = m.p.map(function (p) {
      var g = glossFor(p[0]) || {}, opt = p[4] && p[4].length, num = p[2] !== null && p[2] !== undefined, nm = sl[p[0]] || p[0], lo = num ? Number(Math.min(p[2], p[3]).toFixed(2)) : 0, hi = num ? Number(Math.max(p[2], p[3]).toFixed(2)) : 0;
      var rng = opt ? '<span class="op">' + esc(p[4].slice(0, 8).join(' · ') + (p[4].length > 8 ? ' …(' + p[4].length + ')' : '')) + '</span>' : num ? scaleOf(lo, hi, '', '', nm + ' 범위 ' + lo + ' ~ ' + hi) : p[1] === 'boolean' ? '<span class="op">On/Off</span>' : '—';
      return '<li><details><summary><span class="pl-h"><b>' + esc(nm) + '</b><span class="pl-v">' + rng + '</span></span>' + (g.meaning && g.meaning !== '—' ? '<span class="pl-m">' + esc(said(g.meaning)) + '</span>' : '') + '</summary>' +
        (g.response && g.response !== '—' ? '<p class="pl-r">' + esc(said(g.response)) + '</p>' : '') + '<p class="pl-r">' + esc((sl[p[0]] ? '키 ' + p[0] + ' · ' : '') + said(g.unit || '단위 미확인')) + '</p></details></li>';
    }).join('');
    inCmp = cmpSel.indexOf(m.n) >= 0;
    return '<p><a href="' + H('learn', 'effects', k) + '" aria-label="' + esc('이펙터 사전' + (back ? ' ' + back[1] : '')) + '">‹ ' + esc(back ? back[1] : '이펙터 사전') + '</a></p><h2 class="wpl">' + mPlate(k, { size: 'big' }) + '<span>' + esc(m.n) + '</span></h2>' +
      (m.i ? '<p class="mi"><span class="small mut">Inspired by</span> ' + esc(m.i) + '</p>' : '') +
      '<div class="row tut-tags">' + SIGN.proof('book', { n: 'Prime 목록 있음 · 공식', w: 'Prime 목록', cls: 'badge' }) + (m.vocal ? badge('Flex Prime 없음', 'b-hw', 'FAQ: 보컬 FX 없음') : SIGN.proof('todo', { n: 'Flex Prime 지원 미확인 · 기기 목록에서 확인', w: 'Flex Prime 지원 미확인', cls: 'badge' })) + '</div>' +
      (m.vocal ? '<p class="small">Flex Prime 지원 없음 (FAQ: 보컬 FX 없음)</p>' : '') +
      '<dl class="kv">' + (m.fw ? '<dt>추가 펌웨어</dt><dd>' + esc(m.fw) + ' ' + fwBadge(m.fw) + (m.fwSrc ? ' <span class="small mut">' + esc(said('[공식 ' + m.fwSrc + ']')) + '</span>' : '') + '</dd>' : '') +
      (m.u.length ? '<dt>쓰는 Rig</dt><dd class="rgs">' + m.u.map(function (r) { return '<a href="' + H('rig', r) + '">' + esc(r) + '</a>'; }).join(' ') + '</dd>' : '') +
      (m.note ? '<dt>메모</dt><dd>' + lx(m.note) + ' ' + SIGN.get('guess', { cls: 'ct' }) + '</dd>' : '') + '<dt>분류</dt><dd class="small">' + esc(m.s.replace(/\s+/g, ' ')) + ' (' + esc(m.c) + ')</dd></dl>' +
      '<div class="row"><button type="button" class="btn sm ghost" data-cmp="' + esc(m.n) + '" aria-label="' + (inCmp ? '비교에서 빼기' : '비교에 추가 (2개까지)') + '">' + (inCmp ? '비교에서 빼기' : '비교에 추가') + '</button>' + (cmpSel.length > 1 ? '<a class="btn sm" href="#learn--compare" aria-label="' + esc('비교 보기 ' + cmpSel.join(' / ')) + '">비교 보기 ›</a>' : cmpSel.length ? '<a class="btn sm" href="#learn--effects">하나 더 고르기 ›</a>' : '') + (F ? '<a class="btn sm ghost" href="' + H('learn', 'fx', F) + '">' + esc(LES.cats[F].t) + ' 배우기 ›</a>' : '') + '</div>' + origCard(m.n, k) +
      (rows ? '<h3 class="sech">파라미터<span class="n">' + m.p.length + '</span>' + SIGN.get('guess', { n: '뜻·반응은 일반 원리 [추론]', cls: 'ct' }) + '</h3>' + SIGN.note('이름 = 화면 이름(확인된 것) 또는 커뮤니티 카탈로그 키 · 오른쪽 = 범위 · 뜻·반응은 일반 원리 [추론]') + '<ul class="plist prm">' + rows + '</ul>' : '<p class="mut">파라미터 카탈로그 없음 (기기 화면 확인)</p>');
  }
  function compareView() {
    var a, b, keys = [], dif = [], same = [];
    if (cmpSel.length < 2) return '<p><a href="#learn--effects">‹ 이펙터 사전</a></p><h2>모델 비교</h2><p>모델 두 개를 비교에 추가 · 지금 ' + cmpSel.length + '/2</p><p class="row"><a class="btn sm" href="#learn--effects">모델 고르기 ›</a></p>';
    a = MODEL[cmpSel[0]]; b = MODEL[cmpSel[1]];
    [a, b].forEach(function (m) { m.p.forEach(function (p) { if (keys.indexOf(p[0]) < 0) keys.push(p[0]); }); });
    function has(m, k) { var p = m.p.filter(function (x) { return x[0] === k; })[0]; return p ? (p[4] && p[4].length ? '옵션 ' + p[4].length : (p[2] !== null && p[2] !== undefined ? Math.min(p[2], p[3]) + '~' + Math.max(p[2], p[3]) : p[1])) : '—'; }
    keys.forEach(function (k) { (has(a, k) !== has(b, k) ? dif : same).push(k); });
    function head(m) { return '<th scope="col">' + mPlate(mkind(m), { size: 'sm' }) + ' ' + esc(m.n) + '</th>'; }
    return '<p><a href="#learn--effects">‹ 이펙터 사전</a></p><h2>모델 비교</h2>' + SIGN.note('공식 이름·원본 장비·카탈로그 파라미터 비교 (소리 비교 아님)') + '<div class="tblwrap"><table class="tbl"><thead><tr><th></th>' + head(a) + head(b) + '</tr></thead><tbody>' +
      '<tr><td>원본</td><td>' + esc(a.i) + '</td><td>' + esc(b.i) + '</td></tr><tr><td>분류</td><td>' + esc(a.s) + '</td><td>' + esc(b.s) + '</td></tr>' +
      '<tr><td>쓰는 Rig</td><td>' + esc(a.u.join(', ') || '—') + '</td><td>' + esc(b.u.join(', ') || '—') + '</td></tr>' +
      dif.map(function (k) { return '<tr class="diffon"><td>' + esc(k) + '</td><td>' + esc(has(a, k)) + '</td><td>' + esc(has(b, k)) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (same.length ? '<details class="fold"><summary><b>같은 파라미터 ' + same.length + '개</b></summary><table class="tbl"><tbody>' + same.map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + esc(has(a, k)) + '</td></tr>'; }).join('') + '</tbody></table></details>' : '');
  }

  // ------------------------------------------------------------ rig
  var RIGTABS = [['scene', 'Scene'], ['blocks', '블록'], ['cue', '구간'], ['pedal', '페달·음량'], ['check', '점검']];
  var RIGALIAS = { diff: ['scene', 'rg-diff'], train: ['check', 'rg-train'], level: ['pedal', 'rg-level'], compare: ['check', 'tc'] }; // v0.7 routes still open; compare: v0.24.0 #tone
  var UI = { scene: {}, bank: {}, diffA: {}, diffB: {}, mq: '', q: '', tq: '', docAnchor: '', exp: 'json', mlim: 40, mcat: '', chkOpen: {} };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mmore]');
    if (!b) return;
    var n0 = UI.mlim, y0 = window.scrollY || 0; UI.mlim += 80; redraw(); window.scrollTo(0, y0); // the button goes down by the new ones, the page does not go with it
    var a = document.querySelector('#view ul.list > li:nth-child(' + (n0 + 1) + ') a'); if (a) { try { a.focus({ preventScroll: true }); } catch (x) { a.focus(); } }
  });
  V.rig = function (p) {
    if (!p[0]) {
      function card(r) {
        // v0.31.0: artist and tempo (what a bracket or colon adds is on the Rig's own line); a mark only where the check warns
        var s = r.validation.summary || {};
        return '<li><a href="' + H('rig', r.id) + '"><span class="grow"><span class="rn">' + esc(r.title) + '</span><span class="who">' + esc(r.artist + ' · ' + brief(r.tempoText)) + '</span>' + rigChain(r, sceneByName(r, r.savedScene), { size: 'tiny', mute: true }) + '</span>' +
          (s.verdict === 'STATIC PASS' ? '' : badge(s.verdict === 'FAIL' ? 'FAIL' : 'WARN', 'b-warn', s.verdict)) + '<span class="chev" aria-hidden="true"></span></a></li>';
      }
      // v0.31.0: on a phone without records 범용 Rig first, the song Rigs in the fold at the end
      var songs = D.rigs.filter(function (r) { return r.kind === 'song'; }).map(card), gen = general();
      return '<h2>Rig</h2>' + (gen ? '<h3 class="sech">' : '<h3 class="sech">곡별 Rig</h3><ul class="setlist rigs">' + songs.join('') + '</ul><h3 class="sech">') + '범용 Rig</h3><ul class="setlist rigs">' +
        D.rigs.filter(function (r) { return r.kind !== 'song'; }).map(card).join('') + '</ul>' +
        '<h3 class="sech">AI 톤</h3><ul class="setlist"><li><a href="#ai"><span class="gly">' + TIC.ai + '</span><span class="grow"><span class="rn">새 AI 톤 만들기</span><span class="who">AI에게 설계 부탁 → 검사 → 기기용 .rig 저장</span></span><span class="chev" aria-hidden="true"></span></a></li>' +
        aiTones().map(aiCard).join('') + '</ul>' + (gen ? mineFold('rig', '곡 Rig ' + songs.length, '<ul class="setlist rigs">' + songs.join('') + '</ul>') : '');
    }
    var r = RIG[p[0]];
    if (!r) return '<p>Rig를 찾지 못했습니다.</p>';
    seenRig(r);
    var tab = p[1] || 'scene', jump = RIGALIAS[tab];
    if (jump) tab = jump[0];
    if (jump && !UI.still) { setTimeout(function () { var el = document.getElementById(jump[1]); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); }, 0); }
    var s = r.validation.summary || {};
    // v0.34.1: the Rig's picture is its chain in the Scene picked below; the three ways on stand on one row
    var head = '<p><a href="#rig">‹ Rig 목록</a></p><h2>' + esc(r.title) + ' <span class="mut small">' + esc(r.artist) + '</span></h2>' + rigChain(r, curScene(r)) +
      '<div class="rigact"><a class="btn pri" href="' + H('play', r.id) + '">' + ICON.play + '연주 시작</a><a class="btn" href="' + H('tab', r.id) + '">' + ICON.tab + '탭 연습</a><a class="btn" href="' + H('send', r.id) + '">입력표</a></div>' +
      // v0.31.0: what a bracket adds to the tempo ('Shazam, 청취 확인') is under 템포 in the fold; the mark 설계 took a line of its own at 320 px
      '<details class="riginfo"><summary><span class="ri"><span>' + esc(brief(r.tempoText)) + '</span> <span>시작 ' + esc(r.savedScene) + '</span> ' + (r.minFw && fwCmp(r.minFw, '4.0.0') > 0 ? '<span class="fwt" role="img" aria-label="펌웨어 ' + esc(r.minFw) + ' 이상">펌웨어 ' + esc(r.minFw) + '+</span>' : '') + '<span class="own1">' + mark('설계') + '</span></span></summary>' +
      '<div class="row" style="margin:6px 0 8px">' + badge(s.verdict || '—', s.verdict === 'STATIC PASS' ? 'b-ok' : 'b-warn') + badge('DEVICE SUPPORT UNKNOWN', 'b-unk') + badge('HARDWARE TEST REQUIRED', 'b-hw') + (r.minFw ? fwBadge(r.minFw) : '') + '</div><dl class="kv small"><dt>역할</dt><dd>' + esc(said(r.role, true)) + '</dd><dt>템포</dt><dd>' + esc(r.tempoText) + ' · Rig Tempo ' + esc((r.tempo || {}).mode) + ((r.tempo || {}).bpm ? ' ' + r.tempo.bpm + ' BPM' : '') + '</dd>' +
      '<dt>튜닝</dt><dd>' + esc(tuneLong(r)) + '</dd><dt>스위치</dt><dd>' + esc((r.footswitch || {}).function || '—') + ((r.footswitch || {}).fs2Hold ? ' · FS2 길게 ' + esc(r.footswitch.fs2Hold) : '') + ((r.footswitch || {}).fs3Hold ? ' · FS3 길게 ' + esc(r.footswitch.fs3Hold) : '') + '<br>Bank 전환: ' + esc(bankHow(r)) + '</dd>' +
      '<dt>저장 상태</dt><dd>' + esc(r.savedScene) + '</dd>' +
      '<dt>최소 펌웨어</dt><dd>' + (r.minFw ? esc(r.minFw) + ' 이상 (릴리스 노트 기준)<ul class="small">' + r.fwWhy.map(function (w) { return '<li>' + esc(said(w.replace(/^firmware [\d.]+ or later: /, ''))) + '</li>'; }).join('') + '</ul>' : '—') + '</dd>' +
      (r.variant ? '<dt>변형</dt><dd>' + esc(r.variant.of) + ' 기반 · ' + esc(r.variant.note || '') + '</dd>' : '') +
      '<dt>문서</dt><dd>' + r.docs.map(function (d) { return '<a ' + docHref(d.file) + '>' + esc((DOCF[d.file] ? DOCF[d.file].k + ' 문서 ' : d.file + ' ') + String(d.section || '').replace(/^(\d+)\.$/, '$1장')) + '</a>'; }).join(', ') + '</dd></dl></details>' +
      '<div class="seg rigseg" role="group" aria-label="Rig 화면">' + RIGTABS.map(function (t) { return '<button type="button" data-go="' + H('rig', r.id, t[0]) + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var body = {
      scene: function (x) { return rigScene(x) + '<h3 class="sech rg-diff" id="rg-diff">Scene 바꾸면 달라지는 것</h3>' + rigDiff(x); },
      blocks: rigBlocks, cue: rigCue,
      pedal: function (x) { return '<h3 class="sech">페달</h3>' + rigPedal(x) + '<h3 class="sech" id="rg-level">Scene별 음량</h3>' + rigLevel(x) + rigLevelMore(); },
      check: function (x) { return '<div id="rg-train">' + rigTrain(x) + '</div>' + tcCard(x) + rigCheck(x); }
    }[tab] || rigScene;
    return head + body(r);
  };

  function sceneByName(r, n) { return r.scenes.filter(function (s) { return s.name === n; })[0]; }
  function curScene(r) { return sceneByName(r, UI.scene[r.id]) || sceneByName(r, r.savedScene) || r.scenes[0]; }
  function stateOf(b, sc) {
    if (b.control === 'auto-engage') return { cls: 'auto', label: 'AUTO', tip: 'Scene에서 Off · Off Pos에서 Off Delay 뒤 바이패스 [공식 매뉴얼 4.6.3] · 페달 이동 시 켜짐 [추론]' };
    var st = sc ? sc.states[String(b.slot)] : null;
    if (st === 'O') return { cls: 'on', label: 'ON' };
    if (st === 'X') return { cls: 'off', label: 'OFF' };
    if (st === '-') return { cls: 'keep', label: '유지', tip: 'No Change (이전 상태 유지)' };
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
    if (b.preset) sub.push('프리셋 ' + presetLine(b));
    return { name: name, sub: sub.join(', '), view: v };
  }
  // review round 3 #6.2: the preset name with the values this block changes (YOU 8: 'LEAD+3 (변경: Gain 1)', not the
  // preset's Gain 3), in the words of the start values line (tools/build.py start_values)
  function blockVal(b, k) { var p = ((b.sides.A || {}).params || []).concat((b.sides.B || {}).params || []).filter(function (x) { return x.key === k; })[0]; return p ? p.value : null; }
  function presetLine(b) {
    var ch = (b.overrides || []).map(function (k) { return k + ' ' + fv(blockVal(b, k)); });
    return b.preset + (ch.length ? ' (변경: ' + ch.join(', ') + ')' : '');
  }
  // v0.34.1: what a block is for in a word or three: its role up to the first ' · ', ': ', ', ' or bracket, of the side that plays
  // ('A: 클린 (벌스) / B: …'); the whole role is in its sheet and in the name of its row
  function roleShort(b, side) {
    var t = said(String(b.role || ''), true).replace(/\*\*/g, '').replace(/\s*\[[^\]]*\]/g, ''), m = /^A: (.*?) \/ B: (.*?)(?: · .*)?$/.exec(t);
    if (m) t = m[side === 'B' ? 2 : 1];
    else if (b.doubling && t.indexOf(' / ') > 0) t = t.split(' / ')[side === 'B' ? 1 : 0];
    if (/ → /.test(t)) return '';
    return t.replace(/^[AB]\d(?:·[AB]\d)*: /, '').split(/ · |: | \(|, /)[0];
  }
  // a state of the design as a state of a plate ('same' 그대로; an Auto-Engage block is off until its pedal moves)
  function plState(st) { return { on: 'on', keep: 'same' }[st.cls] || 'off'; }
  function bankHow(r) { return r.footswitch && r.footswitch.function === 'On Press' ? 'MIDI만 (On Press: Hold 불가)' : 'FS2 길게 (On Release)'; }
  function scLed(s) { return LEDCOL[s.led] || RIGCOL[(s.pos + 3) % 8]; }
  function scTwo(name) { var m = /^([AB]\d) (.+)$/.exec(name); return m ? [m[1], m[2]] : [name, '']; }
  // one block as on the remote's 편집: its plate in the Scene picked, its name, what it is for, and its state in each Scene of the
  // bank; an amp or a cab with two sides shows the side. The spoken name holds the words on the row in their order
  function tile(r, b, sc, L) {
    var st = stateOf(b, sc), side = sideOf(b, sc), v = resolve(b, side).view;
    var name = v.model !== undefined ? (v.model || '모델 미설정') : v.cab !== undefined ? (v.cab || '캐비닛 미설정') : b.block;
    var sub = [v.mic !== undefined ? (v.mic || 'Mic 미설정') : '', b.preset ? b.preset + ((b.overrides || []).length ? ' ' + b.overrides.map(function (k) { return k + ' ' + fv(blockVal(b, k)); }).join(' ') : '') : '', v.cab !== undefined ? '' : roleShort(b, side)].filter(Boolean).join(' · ');
    var cell = L.map(function (s) { return s ? stateOf(b, s).cls : ''; }), ab = L.map(function (s, i) { return s && b.doubling && cell[i] === 'on' ? sideOf(b, s) : ''; });
    var words = [name, b.slot + (sub ? ' ' + sub : '')].concat(ab.filter(Boolean)).join(' ');
    return '<button type="button" class="tile ' + st.cls + '" data-block="' + b.slot + '" data-side="' + side + '" aria-label="' + esc('슬롯 ' + words + ' · ' + b.block + ' ' + { on: '켬', off: '끔', auto: 'AUTO 페달로 켬', keep: st.label === 'UNKNOWN' ? '미확인' : '유지' }[st.cls] + L.map(function (s, i) { return s && s !== sc && cell[i] !== 'auto' ? ' · ' + scTwo(s.name)[0] + ' ' + { on: '켬', off: '끔', keep: '유지' }[cell[i]] : ''; }).join('')) + '">' +
      SIGN.plate(b.block, plState(st), { mute: true }) + '<span class="tx"><span class="nm">' + esc(name) + '</span> <span class="sub"><i>' + b.slot + '</i>' + (sub ? ' ' + esc(sub) : '') + '</span></span>' +
      L.map(function (s, i) {
        return '<span class="sc' + (s === sc ? ' cur' : '') + '">' + (!s ? '' : ab[i] ? '<b>' + ab[i] + '</b>' : cell[i] === 'auto' ? SIGN.get('pedal', { bare: true, mute: true }) : SIGN.state({ on: 'on', off: 'off', keep: 'same' }[cell[i]]).replace(/ role="img"[^>]*/, ' aria-hidden="true"')) + '</span>';
      }).join('') + '</button>';
  }
  // the Scenes of the bank as the footswitches (the number of FS is that of the Scene), each with its place on the scale of the
  // level; below them the blocks from input to output with their state in all three
  function rigScene(r) {
    var sc = curScene(r);
    var bank = UI.bank[r.id] || sc.bank || 'A';
    var banks = ['A', 'B'].filter(function (k) { return r.scenes.some(function (s) { return s.bank === k; }); });
    var L = [1, 2, 3].map(function (pos) { return r.scenes.filter(function (x) { return x.bank === bank && x.pos === pos; })[0]; });
    var btns = L.map(function (s, i) {
      if (!s) return '<button type="button" disabled aria-label="FS' + (i + 1) + ' 빈 칸">—</button>';
      var t = scTwo(s.name);
      return '<button type="button" data-scene="' + esc(s.name) + '" aria-pressed="' + (s.name === sc.name) + '" style="--led:' + scLed(s) + '"><b>' + esc(t[0]) + '</b> <span class="nm">' + esc(t[1]) + '</span> ' +
        (s.target === null || s.target === undefined ? '' : SIGN.gauge(s.target, -6, 6, sdb(s.target))) + ' <span class="vh">FS' + (i + 1) + '</span></button>';
    }).join('');
    var n = { on: 0, off: 0, keep: 0, auto: 0 };
    r.blocks.forEach(function (b) { n[stateOf(b, sc).cls]++; });
    var cnt = [['on', n.on, '켜진 블록'], ['off', n.off, '꺼진 블록'], ['same', n.keep, '유지 블록']].filter(function (x) { return x[1]; }).map(function (x) { return '<span class="ct">' + SIGN.state(x[0]).replace(/aria-label="[^"]*"/, 'aria-label="' + x[2] + '"') + ' ' + x[1] + '</span>'; }).join('') +
      (n.auto ? '<span class="ct">' + SIGN.get('pedal', { n: '페달로 켜지는 블록 (Auto-Engage)' }) + ' ' + n.auto + '</span>' : '');
    return (banks.length > 1 ? '<div class="row bankrow"><div class="seg" role="group" aria-label="Bank">' + banks.map(function (k) { return '<button type="button" data-bank="' + k + '" aria-pressed="' + (k === bank) + '">' + k + '</button>'; }).join('') + '</div>' +
        '<span class="small mut">Bank 전환 ' + (/^FS2/.test(bankHow(r)) ? SIGN.fs('hold', 2) + '<span class="vh">' + esc(bankHow(r)) + '</span>' : esc(bankHow(r))) + '</span></div>' : '') +
      '<div class="scn pads">' + btns + '</div>' +
      '<p class="boardstat"><span class="grow">목표 음량 <b>' + sdb(sc.target) + '</b>' + (r.levelRef ? ' <span class="mut">' + esc(r.levelRef) + ' 대비' + '</span>' : '') + '</span></p>' +
      '<div class="rg-mx"><div class="mxh"><span class="lg">' + cnt + (sc.doubling ? '<span class="ct">Doubling <b>' + esc(sc.doubling) + '</b></span>' : '') + '</span>' + L.map(function (s) { return '<b' + (s === sc ? ' class="cur"' : '') + '>' + (s ? esc(scTwo(s.name)[0]) : '') + '</b>'; }).join('') + '</div>' +
      '<div class="chain">' + r.blocks.map(function (b) { return tile(r, b, sc, L); }).join('') + '</div></div>' +
      SIGN.note('Scene마다 켜질 블록 = 설계 목표') + SIGN.note('유지 블록은 이전 상태를 따름') + SIGN.note('입력 → 출력 슬롯 순서 · 음량은 설계 목표값');
  }
  function unsetLine(v) { return v && (v.unset || []).length ? '<p class="small unset">' + SIGN.get('warn', { mute: true }) + '<span>' + esc(v.side) + ' 미설정: ' + esc(v.unset.join(', ')) + ' · B 선택 시 시작값(모델 기본값 또는 A 복사) 미기재 (H-07)</span></p>' : ''; }
  function paramTable(v, b, full) {
    if (!v) return '<p class="mut">B 쪽 없음</p>';
    var unset = unsetLine(v);
    var head = '';
    if (v.model !== undefined) head += '<dt>Model ' + v.side + '</dt><dd>' + esc(v.model || '미설정') + (v.modelInsp ? ' <span class="small mut">' + esc(unitTxt(v.modelInsp)) + '</span>' : '') + '</dd>';
    if (v.cab !== undefined) head += '<dt>Cab ' + v.side + '</dt><dd>' + esc(v.cab || '미설정') + (v.cabInsp ? ' <span class="small mut">' + esc(unitTxt(v.cabInsp)) + '</span>' : '') + '</dd>';
    if (v.mic !== undefined) head += '<dt>Mic ' + v.side + '</dt><dd>' + esc(v.mic || '미설정') + '</dd>';
    var rows = v.params.map(function (p) {
      var g = glossFor(p.g) || {};
      var val = p.kind === 'default' ? '기본값 유지' : fv(p.value) + (p.unit && p.value !== null && p.value !== undefined && p.kind !== 'unknown' ? ' ' + p.unit : '');
      var kind = { normalized: '0~100 눈금', physical: '물리 단위', default: '기본값', unknown: '단위 미확인' }[p.kind] || p.kind;
      var name = p.label || p.key || '—';
      var extra = full ? [p.key && p.key !== name ? '키 ' + p.key : '', kind, p.range ? '범위 ' + p.range[0] + '~' + p.range[1] : '', p.nopt ? '옵션 ' + p.nopt + '개' : ''].filter(Boolean).join(' · ') : '';
      var ver = p.ver && p.ver !== 'UNVERIFIED' ? ' ' + verBadge(p) : (full ? ' ' + verBadge(p) : '');
      var rg = p.kind === 'normalized' ? [0, 100] : p.range;
      return '<li><div class="pl-h"><b>' + esc(name) + '</b><span class="pl-v">' + esc(val) + '</span></div>' + (rg && typeof p.value === 'number' && !/^(Hz|ms)/.test(p.unit || '') ? '<i class="vg" aria-hidden="true" style="' + vgAt(p.value, rg[0], rg[1]) + '"></i>' : '') +
        (g.meaning && g.meaning !== '—' ? '<p class="pl-m">' + esc(said(g.meaning)) + '</p>' : '') + (g.response && g.response !== '—' ? '<p class="pl-r">' + esc(said(g.response)) + '</p>' : '') +
        (extra || ver ? '<p class="pl-r">' + esc(extra) + ver + '</p>' : '') + (full && p.note ? '<p class="pl-r">메모: ' + linkify(p.note, true) + '</p>' : '') + '</li>';
    }).join('');
    return (head ? '<dl class="kv">' + head + '</dl>' : '') + unset +
      (rows ? '<ul class="plist">' + rows + '</ul>' : '<p class="mut small">입력 파라미터 없음 (기기 기본값)</p>');
  }
  // Green only with evidence: a HARDWARE VERIFIED claim without a record stays unverified (validator E-EVIDENCE).
  function verBadge(p) {
    if (p.ver === 'HARDWARE VERIFIED' && p.ev) return badge('HARDWARE VERIFIED', 'b-ok', (p.src || '') + ' / 증거: ' + p.ev);
    if (p.ver === 'HARDWARE VERIFIED') return badge('증거 없음 (미검증)', 'b-warn', p.src || '');
    return badge(p.ver || 'UNVERIFIED', 'b-unk', p.src || '');
  }
  function blockSheet(r, slot, side) {
    var b = r.blocks.filter(function (x) { return x.slot === slot; })[0];
    if (!b) return;
    var items = r.validation.items.filter(function (i) { return i.msg.indexOf('slot ' + slot + ' ') >= 0 || i.msg.indexOf('-> slot ' + slot + ' ') >= 0; });
    var sides = b.doubling ? ['A', 'B'] : ['A'];
    var html = '<p class="shp">' + SIGN.plate(b.block, 'on', { size: 'big', plain: true }) + '<span>' + blkName(b) + '</span></p><dl class="kv"><dt>역할</dt><dd>' + linkify(b.role || '—', true) + '</dd><dt>제어</dt><dd>' + esc(b.ctlLabel) + '</dd>' +
      (b.note ? '<dt>메모</dt><dd>' + linkify(b.note, true) + '</dd>' : '') +
      (b.insp ? '<dt>원본 장비</dt><dd>' + esc(b.insp) + '</dd>' : '') +
      (b.preset ? '<dt>블록 프리셋</dt><dd>' + esc(presetLine(b)) + '</dd>' : '') +
      (b.dep ? '<dt>외부 파일</dt><dd>' + esc(b.dep) + '</dd>' : '') + '<dt>시작값</dt><dd class="small">' + esc(said(b.start, true)) + '</dd></dl>' +
      (b.doubling ? '<div class="seg">' + sides.map(function (s) { return '<button type="button" data-sheetside="' + s + '" aria-pressed="' + (s === side) + '">' + s + (s === side ? ' (이 Scene)' : '') + '</button>'; }).join('') + '</div>' : '') +
      sides.map(function (s) { return '<div data-sidepane="' + s + '"' + (s !== side ? ' hidden' : '') + '>' + paramTable(b.sides[s], b, true) + '</div>'; }).join('') +
      (b.advanced.length ? '<p class="small">Advanced Block Edit: ' + b.advanced.map(function (a) { return esc(a.key === 'OutputGain_dB' ? 'Output Gain ' + sdb(a.value) : a.key + ' ' + fv(a.value)); }).join(', ') + '</p>' : '') +
      (items.length ? '<h4>검사 결과</h4><ul class="small">' + items.map(function (i) { return '<li>' + esc(i.level + ' ' + i.code + ': ' + said(i.msg)) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="small mut">키: 커뮤니티 카탈로그 내부 이름 (화면 라벨과 다를 수 있음) · 의미 [추론]</p>';
    openSheet('슬롯 ' + slot + ' · ' + b.block, html);
  }
  // v0.34.1: the values of one side as on the remote's block page: name, number, its place where it is a place on a scale (0~100,
  // dB). A unit that is only taken from the range reads 추정; the whole wording, meaning and range are in the block's sheet.
  // o.plain: as they are typed in (입력표), without units; was: the preset's own value where the block changes it
  function valGrid(b, v, o) {
    var pr = b.preset ? (D.presets || []).filter(function (x) { return x.name === b.preset; })[0] : null;
    o = o || {};
    function cell(name, txt, u, g, was) {
      return '<li><span class="k">' + esc(name) + '</span><b>' + (was !== undefined ? '<span class="was">' + esc(was) + ' →</span> ' : '') + esc(txt) + (u ? ' <small>' + esc(u) + '</small>' : '') + '</b>' + (g || '') + '</li>';
    }
    var h = (v.params || []).map(function (p) {
      var k = p.key || p.label, u = /^(dB|Hz|ms)\b/.exec(String(p.unit || '').replace(/로 추정/, ' ')), rg = p.kind === 'normalized' ? [0, 100] : p.range, lin = !u || u[1] === 'dB', unk = p.kind === 'unknown';
      var g = typeof p.value === 'number' && rg && lin ? '<i class="vg" aria-hidden="true" style="' + vgAt(p.value, rg[0], rg[1]) + '"></i>' : '';
      var was = (b.overrides || []).indexOf(k) >= 0 && pr && pr.params && pr.params[k] !== undefined ? fv(pr.params[k]) : undefined;
      return cell(p.label || p.key || '—', p.kind === 'default' ? '기본값' : fv(p.value), o.plain || p.kind === 'default' || typeof p.value !== 'number' || !u ? '' : u[1] + (unk && /추정/.test(p.unit) ? ' 추정' : ''), g, was);
    }).join('');
    if (o.adv) h += (b.advanced || []).map(function (a) { return cell(a.key === 'OutputGain_dB' ? 'Output Gain (Advanced)' : a.key, a.key === 'OutputGain_dB' ? sdb(a.value) : fv(a.value)); }).join('');
    return h ? '<ul class="rg-vals">' + h + '</ul>' : '<p class="small mut">' + (o.plain ? '기본값' : '입력 파라미터 없음 (기기 기본값)') + '</p>';
  }
  // the place of v on lo..hi for .vg and .rng: --a its start, --b its length (0 inside: from there), --p the mark
  function vgAt(v, lo, hi) {
    var p = Math.max(0, Math.min(100, (v - lo) / ((hi - lo) || 1) * 100)), z = lo < 0 && hi > 0 ? -lo / (hi - lo) * 100 : 0;
    return '--a:' + Math.min(p, z).toFixed(1) + '%;--b:' + Math.abs(p - z).toFixed(1) + '%;--p:' + p.toFixed(1) + '%';
  }
  // the name of a block in a list: its model, an amp or a cab with two sides one line a side
  function blkName(b) {
    function one(v) { return v ? (v.model !== undefined ? v.model || '모델 미설정' : v.cab !== undefined ? v.cab || '캐비닛 미설정' : '') : ''; }
    var A = one(b.sides.A), B = b.doubling ? one(b.sides.B) : '';
    return B ? '<b><i class="rg-ab">A</i>' + esc(A) + '</b><b><i class="rg-ab">B</i>' + esc(B) + '</b>' : '<b>' + esc(A || b.block) + '</b>';
  }
  function sideHead(b, k) {
    var v = b.sides[k] || {}, x = [v.model !== undefined ? 'Model ' + (v.model || '미설정') : '', v.modelInsp ? unitTxt(v.modelInsp) : '', v.cab !== undefined ? 'Cab ' + (v.cab || '미설정') : '', v.cabInsp ? unitTxt(v.cabInsp) : '', v.mic !== undefined ? 'Mic ' + (v.mic || '미설정') : ''].filter(Boolean).join(' ');
    return x || b.doubling ? '<p class="sd">' + (b.doubling ? '<i class="rg-ab">' + k + '</i>' : '') + esc(x) + '</p>' : '';
  }
  // v0.34.1: a row a block (plate, model, what it is for); its values, the whole role, the note and 상세 in the fold. Scene switches a
  // block unless the row says otherwise (수동, a pedal)
  function rigBlocks(r) {
    var sc = curScene(r);
    return '<h3 class="sech">시작값 ' + badge('UNVERIFIED', 'b-unk') + '</h3>' + SIGN.note('범위 · 키 · 메모는 블록마다 상세') + SIGN.note('표시 없는 블록: Scene이 켬 · 끔') +
      '<ul class="blks">' + r.blocks.map(function (b) {
      var un = ((b.sides.A || {}).unset || []).length || ((b.sides.B || {}).unset || []).length, sh = b.sides.A && b.sides.A.cab !== undefined ? '' : b.doubling ? '' : roleShort(b, 'A');
      var ctl = b.control === 'auto-engage' ? SIGN.get('pedal', { n: b.ctlLabel, v: (/EXP ([AB])/.exec(b.ctlLabel) || ['', ''])[1] }) : b.control === 'manual' ? '<span class="badge tag" role="img" aria-label="' + esc(b.ctlLabel) + '">수동</span>' : '';
      return '<li class="blk"><details class="blk-p"' + (un ? ' open' : '') + '><summary>' + SIGN.plate(b.block, plState(stateOf(b, sc))) + '<span class="grow">' + blkName(b) +
        '<span class="small mut"><i>' + b.slot + '</i> ' + esc([b.sides.A && (b.sides.A.model !== undefined || b.sides.A.cab !== undefined) ? b.block : '', b.preset ? presetLine(b) : '', sh].filter(Boolean).join(' · ')) + '</span></span>' + ctl + '</summary>' +
        '<div class="blk-b">' + (b.role ? '<p>' + linkify(b.role, true) + '</p>' : '') + (b.note ? '<p class="small mut">메모: ' + linkify(b.note, true) + '</p>' : '') +
        (b.doubling ? ['A', 'B'] : ['A']).map(function (k) { return sideHead(b, k) + unsetLine(b.sides[k]) + (b.sides[k] ? valGrid(b, b.sides[k]) : '<p class="mut">B 쪽 없음</p>'); }).join('') +
        '<button type="button" class="btn sm" data-block="' + b.slot + '" data-side="A" aria-label="' + esc(b.slot + ' ' + b.block + ' 상세') + '">상세</button></div></details></li>';
    }).join('') + '</ul>' + (r.io ? '<h3 class="sech">입력·출력</h3><dl class="kv">' + ['input', 'output'].map(function (k) {
      return (r.io[k] || []).map(function (s) { return '<dt>' + esc(s.label) + '</dt><dd><b>' + esc(fv(s.value) + ' ' + (s.unit || '')) + '</b>' + (s.note ? ' <span class="small mut">' + esc(s.note) + '</span>' : '') + '</dd>'; }).join('');
    }).join('') + '</dl>' : '');
  }
  // v0.34.1: only what another Scene changes, as plate before → plate after, two sides by their models, the level on its scale; what
  // stays is one line with its plates
  function rigDiff(r) {
    var a = sceneByName(r, UI.diffA[r.id]) || r.scenes[0], b = sceneByName(r, UI.diffB[r.id]) || r.scenes[1] || r.scenes[0];
    function sel(id, cur) { return '<select id="' + id + '" data-diff="' + id + '" aria-label="' + (id === 'dA' ? '이전 Scene' : '새 Scene') + '">' + r.scenes.map(function (s) { return '<option' + (s.name === cur.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>'; }
    var ch = [], keep = [];
    r.blocks.forEach(function (bl) {
      var x = stateOf(bl, a), y = stateOf(bl, b), sx = sideOf(bl, a), sy = sideOf(bl, b), two = bl.doubling && sx !== sy;
      var rx = resolve(bl, sx).view, ry = resolve(bl, sy).view;
      function nm(v) { return v.model !== undefined ? v.model || '모델 미설정' : v.cab !== undefined ? v.cab || '캐비닛 미설정' : bl.block; }
      if (x.label === y.label && !two) { keep.push({ n: bl.block, t: bl.slot + ' ' + bl.block, st: plState(x), w: x.cls === 'auto' ? 'AUTO' : '' }); return; }
      ch.push('<li>' + (x.label !== y.label ? SIGN.to(bl.block, plState(x), plState(y), { n: bl.slot + ' ' + bl.block }) : SIGN.plate(bl.block, plState(x), { size: 'sm', n: bl.slot + ' ' + bl.block })) + '<span class="grow">' +
        (two ? '<b>' + esc(nm(rx)) + '</b> <span class="rg-ar" role="img" aria-label="다음"></span> <b>' + esc(nm(ry)) + '</b>' + (rx.mic !== undefined ? '<span class="small mut">Mic ' + esc(rx.mic || '미설정') + ' → ' + esc(ry.mic || '미설정') + '</span>' : '')
          : '<b>' + esc(rx.model !== undefined || rx.cab !== undefined ? nm(rx) : bl.block) + '</b>') + '</span>' + (two ? '<span class="n">' + sx + ' → ' + sy + '</span>' : '') + '</li>');
    });
    var same = a.name === b.name, dl = a.target !== b.target && a.target !== null && b.target !== null && a.target !== undefined && b.target !== undefined;
    function pc(v) { return Math.max(0, Math.min(100, (Number(v) + 6) / 12 * 100)); }
    if (dl) ch.push('<li><span class="gly sm">' + TIC.lvl + '</span><span class="grow"><b>목표 음량</b></span><i class="mv" aria-hidden="true" style="--a:' + pc(a.target).toFixed(1) + '%;--b:' + pc(b.target).toFixed(1) + '%"></i><span class="n">' + sdb(a.target) + ' → <b>' + sdb(b.target) + '</b></span></li>');
    return SIGN.note('달라지는 것: 도착 Scene만으로 결정 · 시간·끊김 표시 없음') + SIGN.note('수동 블록은 Scene 영향 없음') + '<div class="dsel">' + sel('dA', a) + '<span class="rg-ar" aria-hidden="true"></span>' + sel('dB', b) + '</div>' +
      (same ? '<div class="banner">같은 Scene 재입력 결과 ' + badge('UNKNOWN', 'b-unk') + ' (H-06) · 공연 중 연속 입력 금지</div>' : '') +
      (ch.length ? '<ul class="rg-chg">' + ch.join('') + '</ul>' : '') +
      (keep.length ? '<div class="stay"><span>' + (ch.length ? '나머지 ' : '블록 ') + keep.length + '개 그대로' + (dl || same ? '' : ' · 음량 ' + sdb(b.target)) + '</span>' + SIGN.chain(keep, { name: '그대로', size: 'tiny' }) + '</div>' : '');
  }

  // ============================================================ virtual Flex Prime (v0.4.2)
  // One state (DV) drives the touchscreen, footswitches, pedal, Hardware Assign, Scenes, banks and
  // rigs, so a change made in one place shows everywhere at once. Every trace line says where the
  // behaviour comes from: 공식 = S01 user guide v5.2.0 (section), 설계 = this project's rig design,
  // 개념 = a picture of the idea (not the device's DSP or exact screen), 실기 확인 = needs the
  // hardware check named (data/checks.json), 미확인 = the manual does not say; the model keeps the state.
  // Working copies only: nothing here writes a .rig file or talks to the device.
  var EVK = { o: '공식', d: '설계', c: '개념', h: '실기 확인', u: '미확인' };
  function evTag(k, ref) {
    var href = ref && CHECK[ref] ? 'href="' + H('diag', 'item', ref) + '"' : (ref && /^S01/.test(ref) && DOCK['07'] ? docHref(DOCK['07'].file, s01Anchor(ref)) : '');
    // v0.34.1: a sign, its name says the source and the place in it ('공식 매뉴얼 4.6.2'); the legend and the first of a kind keep the word
    var n = EVK[k] + (ref ? said(' ' + ref).replace(/\s*\bR[1-7]$/, '') : ''), g = SIGN.get({ o: 'book', d: 'own', c: 'viz', h: 'todo', u: 'unk' }[k], { n: n, w: EVK[k], t: n, v: ref && CHECK[ref] ? ref : '', cls: 'ev ev-' + k });
    return href ? '<a class="ev ev-' + k + '" ' + href + '>' + g.replace(' ev ev-' + k, '') + '</a>' : g;
  }
  var PATHS = [
    { id: 'S', name: 'Straight', pre: 14, split: 0, post: 0 },
    { id: 'M343', name: 'Middle Split 3-4-3', pre: 3, split: 4, post: 3 },
    { id: 'M533', name: 'Middle Split 5-3-3', pre: 5, split: 3, post: 3 },
    { id: 'M723', name: 'Middle Split 7-2-3', pre: 7, split: 2, post: 3 },
    { id: 'I', name: 'Immediate Split', pre: 0, split: 5, post: 4 }
  ];
  var PATHK = {}; PATHS.forEach(function (p) { PATHK[p.id] = p; });
  function region(p, i) { if (i < p.pre) return 'pre'; if (i < p.pre + p.split) return 'top'; if (i < p.pre + 2 * p.split) return 'bot'; return 'post'; }
  // the colour of a block on the drawn unit and on a tile: the kind's own (KD.c, the remote's), under a darker layer in the CSS
  var KCOL = (function (c) { return { amp: c.amp, cab: c.cab, drive: c.drive, comp: c.comp, eq: c.eq, mod: c.mod, delay: c.delay, reverb: c.reverb, pitch: c.pitch, wah: c.wah, volume: c.vol, synth: c.voc, nam: c.amp, loop: c.vol, fx: c.etc }; })(KD.c);
  var KNAME = { amp: '앰프', cab: '캐비닛·IR', drive: '드라이브·퍼즈', comp: '다이내믹스', eq: 'EQ', mod: '모듈레이션', delay: '딜레이', reverb: '리버브', pitch: '피치', wah: '와우·필터', volume: '볼륨', synth: '신스', nam: 'NAM·클론', loop: 'FX 루프', fx: '기타 효과' };
  var SECK = { 'OVERDRIVE': 'drive', 'DISTORTION/FUZZ': 'drive', 'COMPRESSOR': 'comp', 'DYNAMICS/EQ': 'comp', 'EQ': 'eq', 'CHORUS': 'mod', 'PHASER/FLANGER': 'mod', 'VIB/TREM/ROTARY': 'mod', 'RHYTHMIC': 'mod', 'DELAY': 'delay', 'REVERB': 'reverb', 'PITCH': 'pitch', 'WAH/FILTER': 'wah', 'VOLUME/DYNAMICS': 'volume', 'SYNTH': 'synth', 'VOCAL FX': 'fx', 'UTILITY': 'fx' };
  // The model list spells many effects in capitals (TAPE ECHO, PARA EQ); rigs use the screen spelling.
  var MODELU = {}; D.models.forEach(function (m) { MODELU[m.n.toUpperCase()] = m; });
  function modelBy(name) { return name ? (MODEL[name] || MODELU[String(name).toUpperCase()] || null) : null; }
  function kindOf(name) {
    var m = modelBy(name);
    if (m) {
      if (/AMP/.test(m.s)) return 'amp';
      if (/CAB MODELS|CABS|CAB MICS|IMPULSE/.test(m.s)) return 'cab';
      if (/eq\b/i.test(name)) return 'eq';
      if (SECK[m.s]) return SECK[m.s];
    }
    if (/\bnam\b|clone/i.test(name)) return 'nam';
    if (/amp/i.test(name)) return 'amp';
    if (/cab|\bir\b/i.test(name)) return 'cab';
    if (/fx ?loop/i.test(name)) return 'loop';
    if (/eq\b/i.test(name)) return 'eq';
    if (/wham|pitch|octave|drop tune/i.test(name)) return 'pitch';
    if (/volume|swell/i.test(name)) return 'volume';
    if (/fuzz|drive|\bod\b|dist/i.test(name)) return 'drive';
    if (/reverb/i.test(name)) return 'reverb';
    if (/delay|echo/i.test(name)) return 'delay';
    if (/chorus|flang|phas|trem|vib|rotary/i.test(name)) return 'mod';
    if (/wah|filter/i.test(name)) return 'wah';
    if (/comp|gate/i.test(name)) return 'comp';
    if (/synth/i.test(name)) return 'synth';
    return 'fx';
  }
  var LABK = { amp: 'drive', drive: 'drive', comp: 'comp', eq: 'eq', mod: 'mod', delay: 'delay', reverb: 'reverb', pitch: 'pitch', wah: 'wah', volume: 'volume' };
  function mparam(m, key) { if (!m || !m.p) return null; for (var i = 0; i < m.p.length; i++) if (m.p[i][0] === key) return m.p[i]; return null; }
  function normParams(list, m) {
    return (list || []).map(function (p) {
      var mp = mparam(m, p.key || p.g);
      var r = p.range || (mp && mp[2] !== null && mp[3] !== null ? [mp[2], mp[3]] : null);
      // knob values the rig design gives on the 0-100 scale (kind normalized); the screen's own scale is a hardware check
      if (!r && typeof p.value === 'number' && (p.kind === 'normalized' || /0~100/.test(p.unit || ''))) r = [0, 100];
      return { k: p.key || p.g || p.label, l: p.label || p.key || p.g, v: p.value, u: p.unit || '', r: r, o: mp && mp[4] && mp[4].length ? mp[4] : null, b: typeof p.value === 'boolean', note: p.note || '' };
    });
  }
  // A block added from the model list: ranges come from the model database, the device's default values are not known.
  function dbParams(m) {
    return ((m && m.p) || []).map(function (q) {
      var b = q[1] === 'boolean', r = q[2] !== null && q[3] !== null ? [q[2], q[3]] : null, o = q[4] && q[4].length ? q[4] : null;
      return { k: q[0], l: q[0], v: b ? false : (o ? 0 : (r ? +(r[0] + (r[1] - r[0]) / 2).toFixed(2) : null)), u: '', r: o ? null : r, o: o, b: b, guess: true };
    });
  }
  // Advanced Block Edit values stored in the rig design ("advanced": [{key, value}]); keys this model does not draw are kept as extra.
  var ADVK = { InputGain_dB: 'ig', OutputGain_dB: 'og', Level_dB: 'lvl', BlockMix_pct: 'mix', Mix_pct: 'mix', PhaseInvert: 'inv', EQ_On: 'eq' };
  function advFrom(list) {
    var a = advDefault();
    a.extra = [];
    (list || []).forEach(function (x) { var k = ADVK[x.key]; if (k && x.value !== null && x.value !== undefined) a[k] = x.value; else a.extra.push({ key: String(x.key), value: x.value }); });
    return a;
  }
  function advDefault() { return { ig: 0, og: 0, eq: false, lvl: 0, lo: 'Shelf', hi: 'Shelf', bands: [{ f: 100, g: 0, q: 50 }, { f: 400, g: 0, q: 50 }, { f: 1600, g: 0, q: 50 }, { f: 6000, g: 0, q: 50 }], zoom: 12, mix: 100, inv: false }; }
  var RIGCOL = ['#e5483e', '#e07b2c', '#e9c43b', '#4fd45a', '#2fc6c0', '#2563eb', '#8a4fe0', '#e0559c'];
  // text on a colour block: dark on light colours, white on dark ones (the unit prints RHY dark on orange, LEAD white on blue)
  function inkOn(hex, k, base) { var h = String(hex || '').replace('#', ''), b = String(base || '#000000').replace('#', ''); if (h.length !== 6) return '#fff'; k = k || 1; var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255 * k + parseInt(b.substr(i, 2), 16) / 255 * (1 - k); return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.179 ? '#111214' : '#ffffff'; }
  var LEDCOL = { '빨강': '#e5483e', '주황': '#e07b2c', '노랑': '#e9c43b', '초록': '#4fd45a', '청록': '#2fc6c0', '파랑': '#2563eb', '보라': '#8a4fe0', '분홍': '#e0559c', '하양': '#e8eaed' };
  function none() { return { t: 'none', mode: 'Latch', label: '' }; }
  function tailsOf(ps) { var q = (ps || []).filter(function (x) { return (x.key || x.g) === 'Tails'; })[0]; return q ? q.value !== false : true; }
  function dvFromRig(r, n) {
    var slots = [], s;
    for (s = 0; s < 14; s++) slots.push(null);
    var sc = sceneByName(r, r.savedScene) || r.scenes[0];
    r.blocks.forEach(function (b) {
      var A = b.sides.A || {}, B = b.sides.B || null, st = sc ? sc.states[String(b.slot)] : 'O';
      slots[b.slot - 1] = {
        u: 'b' + b.slot, name: b.block, model: A.model || A.cab || null, modelB: B ? (B.model || B.cab || null) : null, mic: A.mic || null, micB: B ? (B.mic || null) : null, k: kindOf(b.block),
        ctl: b.control, x2: b.doubling ? 'switch' : null, side: (sc && sc.doubling) || 'A', on: b.control === 'auto-engage' ? false : st !== 'X',
        p: normParams(A.params, modelBy(A.model || b.block)), pB: B ? normParams(B.params, modelBy(B.model || b.block)) : null,
        preset: b.preset || 'Default', tails: tailsOf(A.params), adv: advFrom(b.advanced)
      };
    });
    var uid = function (k) { return 'b' + k; };
    var scenes = r.scenes.map(function (x) {
      var st = {};
      Object.keys(x.states).forEach(function (k) { st[uid(k)] = x.states[k]; });
      return { name: x.name, bank: x.bank, pos: x.pos, st: st, dbl: x.doubling || null, path: x.path || null, col: LEDCOL[x.led] || RIGCOL[(x.pos + (x.bank === 'B' ? 3 : 0)) % 8], two: null };
    });
    var fs = { A: [none(), none(), none()], B: [none(), none(), none()] };
    scenes.forEach(function (x) { if (fs[x.bank] && x.pos >= 1 && x.pos <= 3) fs[x.bank][x.pos - 1] = { t: 'scene', scene: x.name, mode: 'Scene', label: x.name }; });
    var e = r.expression;
    function side(k) {
      var p = e && e.pedals && e.pedals[k];
      return { off: (p && p.offPos) || 'Toe Up', delay: p && typeof p.offDelay === 'number' ? p.offDelay : 0,
        t: p ? p.targets.map(function (t) { return { u: uid(t.slot), param: t.param, heel: t.heel, toe: t.toe, r: t.range, unit: t.unit || '' }; }) : [] };
    }
    var io = { gain: 0, thr: -60, gate: 100, nf: -90, lock: false, vol: 0, width: 100 };
    var IOK = { 'Input Gain': 'gain', 'Gate Thrsh': 'thr', 'Gate': 'gate', 'Noise Filt': 'nf', 'Rig Vol': 'vol', 'Rig Width': 'width' };
    if (r.io) Object.keys(r.io).forEach(function (k) { (Array.isArray(r.io[k]) ? r.io[k] : []).forEach(function (x) { if (IOK[x.label] && typeof x.value === 'number') io[IOK[x.label]] = x.value; }); });
    return { id: r.id, name: r.title, col: RIGCOL[n % 8], path: PATHK[r.path] ? r.path : 'S', tail: false, prog: n + 1,
      tempo: { mode: (r.tempo && r.tempo.mode) || 'Current', bpm: (r.tempo && r.tempo.bpm) || 120 },
      slots: slots, scenes: scenes, fs: fs, io: io, mix: { xf: 0, la: 0, lb: 0, pa: 0, pb: 0, dly: 0 },
      exp: { mode: e ? e.mode : 'Classic', saved: e ? (e.savedPedal || 'A') : 'A', A: side('A'), B: side('B') },
      saved: sc ? sc.name : null, design: r.footswitch || {} };
  }
  function blankRig(id, name, n) {
    var x = { id: id, name: name, col: RIGCOL[n % 8], path: 'S', tail: false, prog: n + 1, tempo: { mode: 'Current', bpm: 120 }, slots: [], scenes: [],
      fs: { A: [none(), none(), none()], B: [none(), none(), none()] }, io: { gain: 0, thr: -60, gate: 100, nf: -90, lock: false, vol: 0, width: 100 },
      mix: { xf: 0, la: 0, lb: 0, pa: 0, pb: 0, dly: 0 }, exp: { mode: 'Classic', saved: 'A', A: { off: 'Toe Up', delay: 0, t: [] }, B: { off: 'Toe Up', delay: 0, t: [] } }, saved: null, design: {} };
    for (var i = 0; i < 14; i++) x.slots.push(null);
    return x;
  }

  // ------------------------------------------------ device state
  var F2 = { L: 'Looper', B: 'Bank A/B', D: 'Drum Machine', P: 'Practice Tool' }, F3 = { T: 'Tuner', B: 'Bank A/B', D: 'Drum Machine', P: 'Practice Tool' };
  function keyOf(map, v) { for (var k in map) if (map[k] === v) return k; return ''; }
  function dvLoadG() {
    // Global Settings (one set for the whole device). The project's rig designs assume On Release, FS2 hold = Bank A/B, FS3 hold = Tuner.
    var g = { fn: 'On Release', fs2: 'Bank A/B', fs3: 'Tuner', confirm: true, tuner0: false };
    var s = String(REC.ui.devg || '').split('|');
    if (s.length === 5) { g.fn = s[0] === 'P' ? 'On Press' : 'On Release'; g.fs2 = F2[s[1]] || g.fs2; g.fs3 = F3[s[2]] || g.fs3; g.confirm = s[3] !== '0'; g.tuner0 = s[4] === '1'; }
    return g;
  }
  function dvSaveG() { var g = DV.gWas || DV.g; REC.ui.devg = [g.fn === 'On Press' ? 'P' : 'R', keyOf(F2, g.fs2), keyOf(F3, g.fs3), g.confirm ? '1' : '0', g.tuner0 ? '1' : '0'].join('|'); saveRec(); }
  var DV = null;
  // Virtual rigs the person saved, created or deleted are kept in this browser (localStorage "flexrig.dev.v1"), not in the
  // synced record: one rig is 5-15 KB. Export/import moves one rig as JSON (schema flexrig-dev-rig/1). Turning a virtual rig
  // into a rigdesign.json for the validator, or into a device .rig, is not done here.
  var DKEY = 'flexrig.dev.v1';
  // v0.25.2 (GPT review v0.6.0 D1): the write's result was dropped, so a Save the browser refused (quota) took the * away
  // and said nothing. true: written, or no browser storage at all (the page already says records are not kept); false:
  // refused, said in the trace and the banner, which the next write that works clears (only this banner)
  function dvPersist() {
    var FULL = '가상 Rig를 이 브라우저에 저장 못 함 · 저장 공간 확인 · Rig 목록 > 내보내기';
    if (!STORE.local) return true;
    var keep = {}, o;
    DV.rigs.forEach(function (id) { if (DV.saved[id] !== DV.orig[id]) keep[id] = DV.saved[id]; });
    o = { v: 1, rigs: DV.rigs, saved: keep, seq: DV.seq, sets: DV.sets };
    if (DV.bad && Object.keys(DV.bad).length) o.bad = DV.bad; // v0.25.1 stored rigs set aside by dvRestore, written back as they were
    if (lsSet(DKEY, JSON.stringify(o))) {
      if (STORE.err === FULL) { STORE.err = ''; showStore(); }
      return true;
    }
    tr('가상 Rig를 이 브라우저에 저장 못 함 (저장 공간) · 새로 고치면 사라짐 · 공간을 비운 뒤 Save 다시 · Rig 목록 > 내보내기', 'c');
    STORE.err = FULL; showStore();
    return false;
  }
  // v0.25.1 (GPT review v0.5.0 DV01): tempo too (a stored rig without it passed and threw in dvLoad at x.tempo.mode)
  // v0.25.2 (GPT review v0.6.0 D2): the parts the screen reads too (scenes [null], exp {}, fs {}, a slot {} or 'X' threw
  // while drawing) and a Fixed tempo inside the device's 20~300 BPM; every rig the app writes has them
  function okRig(x) {
    if (!(isObj(x) && typeof x.name === 'string' && Array.isArray(x.slots) && x.slots.length === 14 && Array.isArray(x.scenes) && isObj(x.fs) && isObj(x.exp) && isObj(x.io) && !!PATHK[x.path] &&
      isObj(x.tempo) && (x.tempo.mode === 'Current' || x.tempo.mode === 'Fixed') && typeof x.tempo.bpm === 'number' && isFinite(x.tempo.bpm))) return false;
    if (x.tempo.mode === 'Fixed' && (x.tempo.bpm < 20 || x.tempo.bpm > 300)) return false;
    var txt = function (v) { return typeof v === 'string'; };
    return x.slots.every(function (b) { return b === null || (isObj(b) && txt(b.name) && txt(b.u) && Array.isArray(b.p)); }) &&
      x.scenes.every(function (s) { return isObj(s) && txt(s.name) && isObj(s.st); }) &&
      ['A', 'B'].every(function (k) {
        return Array.isArray(x.fs[k]) && x.fs[k].length === 3 && x.fs[k].every(function (a) { return isObj(a) && txt(a.t); }) && isObj(x.exp[k]) && Array.isArray(x.exp[k].t);
      });
  }
  function dvRestore() {
    var raw = STORE.local ? lsGet(DKEY) : null, o;
    DV.bad = {};
    if (!raw) return;
    try { o = JSON.parse(raw); } catch (e) { return; }
    if (!isObj(o) || o.v !== 1) return;
    // v0.25.1 (DV01): a stored rig that does not pass okRig, or is filed under another id, is not loaded and not dropped:
    // its stored text stays in DV.bad (written back under 'bad' by every save) and the built-in rig of that id is used
    if (isObj(o.bad)) Object.keys(o.bad).forEach(function (id) { DV.bad[id] = o.bad[id]; });
    var sv = isObj(o.saved) ? o.saved : {};
    Object.keys(sv).forEach(function (id) {
      var x = null;
      try { x = JSON.parse(sv[id]); } catch (e) { /* not JSON: kept below */ }
      if (okRig(x) && x.id === id) DV.saved[id] = sv[id]; else DV.bad[id] = sv[id];
    });
    if (Array.isArray(o.rigs)) {
      var order = o.rigs.filter(function (id) { return typeof id === 'string' && DV.saved[id]; });
      if (order.length) DV.rigs = order;
    }
    DV.seq = Math.max(DV.seq, Number(o.seq) || 0);
    if (Array.isArray(o.sets)) DV.sets = o.sets.filter(function (st) { return isObj(st) && typeof st.name === 'string' && Array.isArray(st.rigs); }).map(function (st) { return { name: st.name.slice(0, 40), rigs: st.rigs.filter(function (id) { return id === null || DV.saved[id]; }) }; });
    if (!DV.sets.length) DV.sets = [{ name: 'All', rigs: DV.rigs.slice() }];
  }
  function dvInit() {
    DV = { g: dvLoadG(), rigs: [], saved: {}, cur: null, idx: 0, seq: 0, star: false, changed: false, scene: null, sst: 1, bank: 'A',
      mode: 'stomp', rbank: 0, list: -1, setShown: 0, pathSide: 'A', expSide: 'A', expPos: 0, auto: {}, timer: null, mom: {},
      down: {}, used: {}, holdT: {}, tempo: 120, taps: [], main: 6, lock: false, tailEv: null,
      tuner: { on: false, mute: false, ref: 440, range: 'GUITAR', cents: 0, str: 6 },
      looper: { open: false, st: 'ready', layers: 0, page: 1, len: 1, peel: 0 },
      ui: { scr: 'main', sel: null, tap: null, pop: null, dlg: null, blk: null, mode: 0, info: '', hf: false, hwBank: 'A', expEdit: 'A', pick: null, scene: null,
        lt: 'all', q: '', sort: 'list', set: null, focus: 'rig', move: null, addAt: null, addSec: null, band: 0, port: 'ph', sst2: false, snap: null, replace: false, nodrag: false, drag: false, ny: null, lp: false },
      trace: [], task: null, tstep: 0, flags: {}, lab: {}, conn: { gv: 10, cable: true, aux: true, thr: 5 }, pathSw: false, done: null, tuning: 'E', lastArg: null,
      fsev: [], fsc: {}, trn: 0, diff: null, bankAt: 0, midi: [] };
    D.rigs.forEach(function (r, i) { var x = dvFromRig(r, i); DV.rigs.push(x.id); DV.saved[x.id] = JSON.stringify(x); });
    DV.orig = JSON.parse(JSON.stringify(DV.saved));
    var sl = (D.setlist || []).map(function (x) { return x.rig; }).filter(function (id) { return DV.saved[id]; });
    DV.sets = [{ name: '합주 세트리스트', rigs: sl }, { name: '빈 칸 연습 (가상)', rigs: ['HYSTERIA', null, 'MASTER-D'].filter(function (id) { return id === null || DV.saved[id]; }) }];
    dvRestore();
    var last = [REC.ui.dvrig, REC.ui.rig].filter(function (id) { return id && DV.saved[id] && DV.rigs.indexOf(id) >= 0; })[0];
    dvLoad(last || (coreOn() && DV.saved['MASTER-D'] ? 'MASTER-D' : DV.rigs[0]), true);
    var nmod = DV.rigs.filter(function (id) { return DV.saved[id] !== DV.orig[id]; }).length;
    if (nmod) tr('이 브라우저에 저장해 둔 가상 Rig ' + nmod + '개를 불러옴 (Rig 목록 > 내보내기·되돌리기)', 'c');
    // v0.25.1 (DV01): one line for each stored rig set aside, while no good stored copy of that id is in use
    Object.keys(DV.bad).forEach(function (id) {
      var nm = '저장된 가상 Rig ' + id.slice(0, 24) + ': 형식이 맞지 않아 ';
      if (DV.orig[id] && DV.saved[id] === DV.orig[id]) tr(nm + '내장 Rig로 시작 · 저장 자료는 그대로 둠', 'c');
      else if (!DV.saved[id]) tr(nm + '열지 않음 · 저장 자료는 그대로 둠', 'c');
    });
    tr('가상 기기 시작: ' + DV.cur.name + ' · 저장된 상태(설계 시작 Scene ' + (DV.cur.saved || '없음') + ')로 불러옴', 'd', 'R5');
  }
  function tr(msg, k, ref) {
    var d = new Date(), t = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
    DV.trn = (DV.trn || 0) + 1;
    DV.trace.unshift({ t: t, m: msg, k: k || 'o', ref: ref || '' });
    if (DV.trace.length > 60) DV.trace.length = 60;
  }
  function pathOf(x) { return PATHK[(x || DV.cur).path] || PATHS[0]; }
  function slotAt(i) { return DV.cur.slots[i]; }
  function idxOf(u) { for (var i = 0; i < 14; i++) if (DV.cur.slots[i] && DV.cur.slots[i].u === u) return i; return -1; }
  function byU(u) { var i = idxOf(u); return i < 0 ? null : DV.cur.slots[i]; }
  function sceneOf(name) { var s = DV.cur.scenes; for (var i = 0; i < s.length; i++) if (s[i].name === name) return s[i]; return null; }
  function bname(b, side) { if (!b) return ''; var m = (side || b.side) === 'B' && b.x2 === 'switch' ? b.modelB : b.model; return m ? m.replace(/^\d+\s+/, '') : b.name; }
  function star(msg, ref) { DV.star = true; DV.changed = true; tr(msg + ' → 이름 옆 * 표시', 'o', ref || 'S01 4.3.4'); }
  function hasKind(x, k) { return x.slots.some(function (b) { return b && b.k === k; }); }
  function isStereo(x) {
    // S01 4.3.3. st: true = Stereo, false = Mono, null = not decidable (a stereo-named block that is switched off).
    // Which blocks are stereo is not in the model list: a block counts when its name says so (개념) and it is on.
    x = x || DV.cur;
    if (x.io.width === 0) return { st: false, why: 'Rig Width 0 %' };
    var why = [], nm = function (b) { return b && /stereo|ping ?pong|wide/i.test(b.name + ' ' + (b.model || '')); };
    if (pathOf(x).split) why.push('분할 경로');
    if (x.slots.some(function (b) { return b && b.x2; })) why.push('X2 (더블링)');
    if (x.slots.some(function (b) { return nm(b) && b.on; })) why.push('켜진 스테레오 블록 (이름으로 판단)');
    if (why.length) return { st: true, why: why.join(', ') };
    if (x.slots.some(function (b) { return nm(b) && !b.on; })) return { st: null, why: '스테레오 블록이 꺼져 있음 · 꺼진 블록도 신호를 스테레오로 만드는지 매뉴얼 미기재' };
    return { st: false, why: '직렬 경로·단일 앰프/캐비닛·켜진 스테레오 블록 없음' };
  }
  function stLabel(st) { return st.st === true ? 'STEREO' : (st.st === false ? 'MONO' : 'STEREO?'); }


  // ------------------------------------------------ rigs: load, save, unsaved changes
  function activeList() { return DV.list < 0 ? DV.rigs.slice() : DV.sets[DV.list].rigs.slice(); }
  function rigName(id) { if (!id || !DV.saved[id]) return '[Empty]'; return JSON.parse(DV.saved[id]).name; }
  function rigCol(id) { return id && DV.saved[id] ? JSON.parse(DV.saved[id]).col : '#3a3f47'; }
  function clearAuto() { if (DV.timer) { clearTimeout(DV.timer); DV.timer = null; } DV.auto = {}; }
  function dvLoad(id, quiet, how) {
    var prev = DV.cur, x = JSON.parse(DV.saved[id]);
    clearAuto();
    DV.cur = x; DV.idx = DV.rigs.indexOf(id); DV.star = false; DV.changed = false;
    var sc = x.saved ? sceneOf(x.saved) : null;
    DV.scene = sc ? sc.name : null; DV.sst = 1; DV.bank = 'A'; DV.pathSide = 'A'; DV.mom = {};
    DV.expSide = x.exp.saved || 'A'; DV.ui.expEdit = DV.expSide; DV.ui.hwBank = 'A';
    if (x.tempo.mode === 'Fixed') DV.tempo = x.tempo.bpm;
    DV.ui.sel = null; DV.ui.move = null; DV.ui.scr = 'main'; DV.ui.pop = null; DV.ui.blk = null; DV.pathSw = false;
    var rt = RIG[id] ? String(RIG[id].tuning || '') : ''; DV.tuning = /drop ?d/i.test(rt) ? 'D' : (/E♭|Eb|반음/.test(rt) ? 'Eb' : 'E');
    if (how && /Rig 모드/.test(how)) DV.flags.rigload = true;
    if (DV.saved[id] && REC.ui.dvrig !== id) { REC.ui.dvrig = id; saveRec(); } // v0.25.2 (D1): a rig the person made too
    if (quiet) return;
    tr((how ? how + ' → ' : '') + 'Rig 로드: ' + x.name + ' · 저장된 블록 On/Off 상태로 시작, 이름 옆 * 없음', 'o', 'S01 4.1.2');
    if (sc) tr('저장 상태 = Scene ' + sc.name + ' 상태 (이 프로젝트의 저장 규칙)', 'd', 'R5');
    tr('Rig를 부른 뒤 Bank는 A로 표시 · 기기가 마지막 Bank를 기억하는지는 매뉴얼 미기재', 'u');
    if (x.tempo.mode === 'Fixed') tr('이 Rig 템포 Fixed ' + x.tempo.bpm + ' BPM', 'o', 'S01 4.6');
    if (prev) rigTails(prev, x);
  }
  function rigTails(a, b) {
    var ring = a.slots.filter(function (s) { return s && s.on && (s.k === 'delay' || s.k === 'reverb'); });
    if (!ring.length) return;
    var names = ring.map(function (s) { return s.name; }).join('·');
    if (hasKind(a, 'nam') || hasKind(b, 'nam')) { DV.tailEv = { at: Date.now(), on: false }; tr('NAM 블록이 있어 Rig 전환 잔향 없음 (' + names + ')', 'o', 'S01 4.4.2'); return; }
    if (hasKind(a, 'loop')) { DV.tailEv = { at: Date.now(), on: false }; tr('FX 루프 사용 중 → 잔향 이어짐 기능 동작 안 함', 'o', 'S01 4.1.3'); return; }
    DV.tailEv = { at: Date.now(), on: !!a.tail };
    tr(a.tail ? '이전 Rig TAIL 켜짐 → ' + names + ' 잔향이 다음 Rig에서도 이어짐' : '이전 Rig TAIL 꺼짐 → ' + names + ' 잔향이 끊김', 'o', 'S01 4.1.3');
  }
  function dvReqLoad(id, how) {
    if (id === null) { DV.flags.empty = true; tr('빈 칸([Empty]) · Rig·Hybrid 모드에서 이 풋스위치는 쓰지 않음', 'o', 'S01 4.9'); return; }
    if (!id || !DV.saved[id]) { tr('불러올 Rig 없음', 'u'); return; }
    if (id === DV.cur.id) { tr(rigName(id) + ' 은(는) 이미 불러온 Rig · 다시 누름 동작은 매뉴얼 미기재', 'u'); return; }
    if (DV.star && DV.g.confirm) { DV.ui.dlg = { t: 'unsaved', to: id, how: how }; tr('* 가 있는 채 다른 Rig 요청 → Cancel / Save New Rig / Save / Discard', 'o', 'S01 4.3.4'); return; }
    if (DV.star) tr('Confirm Unsaved = Off → 묻지 않고 다른 Rig로 감, 편집은 버려지는 것으로 표시', 'h', 'H-29');
    else if (DV.changed) tr('* 없는 변경(블록 On/Off·노브·페달)은 저장하지 않으면 다른 Rig를 부를 때 사라짐', 'o', 'S01 4.3.4');
    dvLoad(id, false, how);
  }
  function stepRig(d) {
    var L = activeList(), i = L.indexOf(DV.cur.id), j = i;
    do { j += d; } while (j >= 0 && j < L.length && L[j] === null);
    if (j < 0 || j >= L.length) { tr((d < 0 ? '처음' : '마지막') + ' Rig · 끝에서 반대쪽으로 넘어가는지는 매뉴얼 미기재 (모형은 멈춤)', 'u'); return undefined; }
    return L[j];
  }
  function dvSave(asNew, name) {
    var x = DV.cur;
    if (DV.scene) x.saved = DV.scene;
    x.exp.saved = DV.expSide;
    tr('저장할 때 지금 선택된 페달(' + DV.expSide + ')을 저장 · Rig를 다시 부르면 그 페달로 시작', 'o', 'S01 4.6.3');
    tr('지금 Scene(' + (DV.scene || '—') + ')도 블록 On/Off와 함께 저장 상태로 둠 · 기기가 마지막 Scene을 기억하는지는 매뉴얼 미기재 (모형 규칙)', 'u');
    if (asNew) {
      x = JSON.parse(JSON.stringify(x)); x.id = 'U' + (++DV.seq); x.name = (name || x.name + ' 2').slice(0, 24);
      DV.rigs.splice(DV.idx + 1, 0, x.id); DV.saved[x.id] = JSON.stringify(x); DV.cur = x; DV.idx = DV.idx + 1;
      tr('Save New Rig → 새 Rig "' + x.name + '" (가상 목록에만)', 'o', 'S01 4.3.4');
    } else { DV.saved[x.id] = JSON.stringify(x); tr('Save → ' + x.name + ' 덮어씀 (가상 기기 안에서만, 프로젝트 파일은 그대로)', 'o', 'S01 4.3.4'); }
    // v0.25.2 (GPT review v0.6.0 D1): a write the browser refused keeps the * and the change mark (Save again retries);
    // a new copy kept is the rig the device opens next time (it was set on screen without dvLoad, so MOTP came back)
    var kept = dvPersist();
    DV.star = !kept; DV.changed = !kept;
    if (asNew && kept && REC.ui.dvrig !== x.id) { REC.ui.dvrig = x.id; saveRec(); }
  }
  function dvDiscard() { dvLoad(DV.cur.id, true); tr('변경 버리고 저장 상태로 되돌림', 'o', 'S01 4.3.4'); }

  // ------------------------------------------------ blocks, scenes, tails
  function tailBypass(b) {
    if (b.k !== 'delay' && b.k !== 'reverb') return;
    var rig = DV.cur.tail, fx = b.tails !== false;
    DV.tailEv = { at: Date.now(), on: rig && fx };
    if (rig && fx) tr(b.name + ' Off → 잔향이 자연스럽게 사라짐 (TAIL·블록 Tails 모두 On)', 'o', 'S01 4.1.3');
    else if (!rig && !fx) tr(b.name + ' Off → 잔향 끊김 (TAIL·블록 Tails 모두 Off)', 'o', 'S01 4.1.3');
    else tr(b.name + ' Off: Rig TAIL ' + (rig ? 'On' : 'Off') + ' + 블록 Tails ' + (fx ? 'On' : 'Off') + ' 조합의 결과는 실기로 확인', 'h', 'H-38');
  }
  function setOn(i, on, how) {
    var b = slotAt(i);
    if (!b || b.on === on) return;
    b.on = on; DV.changed = true;
    tr((how ? how + ' → ' : '') + b.name + ' ' + (on ? 'On' : 'Off') + ' (On/Off는 * 를 띄우지 않음)', 'o', 'S01 4.3.4');
    if (!on) tailBypass(b);
  }
  function applyScene(name, how) {
    var sc = sceneOf(name);
    if (!sc) return;
    if (DV.scene === name) {
      if (!sc.two) { tr('켜져 있는 Scene ' + name + ' 다시 누름: 매뉴얼은 "누를 때마다 Scene On/Off"로만 적음 → 결과 미확인, 모형은 그대로 둠', 'h', 'H-06'); return; }
      DV.sst = DV.sst === 1 ? 2 : 1;
      tr(how + ' 다시 → ' + name + ' 상태 ' + DV.sst + ' (2-State Scene, LED 색이 바뀜)', 'o', 'S01 4.6.2');
    } else DV.sst = 1;
    var use = DV.sst === 2 && sc.two ? sc.two : sc;
    var autoOn = Object.keys(DV.auto).filter(function (k) { return DV.auto[k]; });
    var ch = [], dif = { at: Date.now(), on: [], off: [], side: [] };
    DV.cur.slots.forEach(function (b) {
      if (!b) return;
      var s = use.st[b.u];
      if (s === 'O' && !b.on) { b.on = true; ch.push(b.name + ' On'); dif.on.push(b.u); }
      else if (s === 'X' && b.on) { b.on = false; ch.push(b.name + ' Off'); dif.off.push(b.u); if (b.k === 'delay' || b.k === 'reverb') tailBypass(b); }
      if (b.x2 === 'switch' && use.dbl && b.side !== use.dbl) { b.side = use.dbl; ch.push(b.name + ' → ' + use.dbl + ' (' + bname(b) + ')'); dif.side.push(b.u); }
    });
    DV.diff = dif;
    if (use.path && pathOf().split && (DV.pathSide !== use.path || !DV.pathSw)) { DV.pathSide = use.path; DV.pathSw = true; ch.push('Path ' + use.path); }
    if (autoOn.length) { tr('Auto-Engage 블록이 켜진 채 Scene 전환: 어느 쪽이 이기는지 매뉴얼 미기재 · 모형은 Scene 값 적용', 'h', 'H-09'); clearAuto(); }
    DV.scene = name; DV.changed = true;
    tr(how + ' → Scene ' + name + (DV.sst === 2 ? ' (상태 2)' : '') + ': ' + (ch.length ? ch.join(', ') : '바뀐 블록 없음') + ' · Rig 이름 그대로, * 없음', 'o', 'S01 4.6.2');
    var nc = DV.cur.slots.filter(function (b) { return b && (use.st[b.u] === '-' || use.st[b.u] === undefined); });
    if (nc.length) tr('No Change ' + nc.length + '개 블록은 직전 상태 유지', 'd', 'R1');
  }

  // ------------------------------------------------ footswitches (S01 4.5, 4.6.1, 4.19.1)
  function overlay() {
    if (DV.ui.dlg) return 'dlg';
    if (DV.ui.mode) return 'mode';
    if (DV.tuner.on) return 'tuner';
    if (DV.looper.open) return 'looper';
    if (DV.ui.hf) return 'hf';
    if (DV.ui.info) return 'info';
    return '';
  }
  function assignOf(n) { return DV.cur.fs[DV.bank][n - 1]; }
  function isMomnt(n) {
    if (overlay() || DV.mode === 'rig' || DV.mode === 'setlist' || (DV.mode === 'hybrid' && n > 1)) return false;
    var a = assignOf(n); return !!(a && a.t === 'block' && a.mode === 'Momnt');
  }
  function fsDown(n) {
    if (DV.down[n]) return;
    DV.down[n] = Date.now(); DV.used[n] = false;
    var ev = fsEvent(n);
    var other = n === 2 ? (DV.down[1] ? 1 : (DV.down[3] ? 3 : 0)) : (DV.down[2] ? 2 : 0);
    if (other) {
      DV.used[n] = DV.used[other] = true; clearTimeout(DV.holdT[other]); fsCombo(Math.min(n, other) === 1 ? '12' : '23');
      ev.res = 'FS' + Math.min(n, other) + '+FS' + Math.max(n, other) + ' 동시 → ' + resFrom(ev.t0); ev.done = true;
      if (DV.fsc[other] && DV.fsc[other] !== ev) { DV.fsc[other].res = ev.res; DV.fsc[other].done = true; }
      return;
    }
    if (isMomnt(n)) { DV.used[n] = true; var a = assignOf(n), i = idxOf(a.u); if (i >= 0) { setOn(i, true, 'FS' + n + ' Momnt 누르는 동안'); DV.mom[n] = a.u; DV.flags.momnt = true; } ev.res = 'Momnt · 누르는 동안 On'; ev.done = true; return; }
    if (DV.g.fn === 'On Press') { DV.used[n] = true; fsPress(n); ev.res = 'On Press · 누르는 순간 → ' + resFrom(ev.t0); ev.done = true; return; }
    DV.holdT[n] = setTimeout(function () {
      if (DV.down[n] && !DV.used[n]) { DV.used[n] = true; var t0 = DV.trn || 0; fsHold(n); ev.hold = true; ev.done = true; ev.res = '1초 넘김 → 길게, 떼기 전에 실행: ' + resFrom(t0); dvRender(); }
    }, HOLD_MS);
  }
  function fsUp(n) {
    if (!DV.down[n]) return;
    clearTimeout(DV.holdT[n]);
    var used = DV.used[n], ev = DV.fsc[n];
    if (ev) ev.u = Date.now();
    delete DV.down[n]; delete DV.used[n];
    if (DV.mom[n]) { var i = idxOf(DV.mom[n]); delete DV.mom[n]; if (i >= 0) setOn(i, false, 'FS' + n + ' Momnt 뗌'); if (ev) ev.res = 'Momnt · 누르는 동안 On, 떼면 Off'; return; }
    if (!used) { var t0 = DV.trn || 0; fsPress(n); if (ev) { ev.res = '짧게 ' + ((ev.u - ev.d) / 1000).toFixed(2) + ' s · 뗄 때 실행 → ' + resFrom(t0); ev.done = true; } }
  }
  function fsCombo(c) {
    var lab = c === '12' ? 'FS1+FS2' : 'FS2+FS3', d = c === '12' ? -1 : 1, o = overlay();
    if (DV.g.fn === 'On Press') tr('On Press: 먼저 누른 스위치가 누르는 순간 실행될 수 있음 · 동시 누르기 결과는 실기로 확인', 'h', 'H-23');
    if (o) { tr(lab + ' 동시: 이 화면(' + o + ')에서의 동작은 매뉴얼 미기재', 'u'); return; }
    if (DV.mode === 'stomp') { var id = stepRig(d); tr(lab + ' 동시 → ' + (d < 0 ? '이전' : '다음') + ' Rig', 'o', 'S01 4.5.1'); if (id !== undefined) dvReqLoad(id, lab); return; }
    if (DV.mode === 'rig') {
      var nb = Math.max(1, Math.ceil(activeList().length / 3)), to = DV.rbank + d;
      if (to < 0 || to >= nb) { tr('더 이상 Rig 묶음 없음 · 끝에서 넘어가는지는 미기재 (모형은 멈춤)', 'u'); return; }
      DV.rbank = to; tr(lab + ' 동시 → ' + (d < 0 ? '이전' : '다음') + ' Rig 3개 묶음 표시 (' + (to * 3 + 1) + '~' + (to * 3 + 3) + '번)', 'o', 'S01 4.5.2'); return;
    }
    tr(lab + ' 동시: ' + (DV.mode === 'hybrid' ? 'Hybrid' : 'Setlist') + ' 모드 동작은 매뉴얼 미기재', 'u');
  }
  function fsPress(n) {
    var o = overlay();
    if (o === 'dlg') return dlgFs(n);
    if (o === 'mode') return modeFs(n, false);
    if (o === 'tuner') {
      if (n === 1) { DV.tuner.mute = !DV.tuner.mute; DV.flags.mute = true; tr('튜너 FS1 → 원음 ' + (DV.tuner.mute ? 'Mute' : 'Mute 해제'), 'o', 'S01 4.13'); }
      else if (n === 2) tapTempo('튜너 FS2 (Tempo)');
      else { DV.tuner.on = false; tr('튜너 FS3 → 나가기', 'o', 'S01 4.13'); }
      return;
    }
    if (o === 'looper') return loopFs(n, false);
    if (o === 'hf') { tr('Hands-Free 화면 조작은 모형에 없음 · 나가려면 FS3 길게', 'c', 'S01 4.7'); return; }
    if (o === 'info') { tr(DV.ui.info + ' 화면 (열기·나가기만 · 나가기 FS3 길게)', 'c'); return; }
    if (DV.lock) tr('Lock Screen 중에도 풋스위치는 동작 (화면만 잠김)', 'o', 'S01 4.16');
    if (DV.mode === 'rig') {
      var L = activeList(), id = L[DV.rbank * 3 + n - 1];
      if (id === undefined) { tr('Rig 모드 FS' + n + ': 이 묶음에 Rig 없음', 'o', 'S01 4.5.2'); return; }
      return dvReqLoad(id, 'Rig 모드 FS' + n);
    }
    if (DV.mode === 'setlist') {
      var ns = DV.sets.length;
      if (n === 1) {
        DV.list = DV.setShown; DV.rbank = 0; DV.mode = 'rig';
        tr('Setlist 모드 FS1 → 셋리스트 "' + DV.sets[DV.list].name + '" 진입, 첫 Rig 로드', 'o', 'S01 4.5.4');
        tr('진입 뒤 풋스위치 모드를 Rig 모드로 표시 · 실제로 어떤 모드가 되는지는 실기 확인', 'h', 'H-36');
        return dvReqLoad(DV.sets[DV.list].rigs.filter(Boolean)[0], '셋리스트 진입');
      }
      DV.setShown = (DV.setShown + (n === 2 ? -1 : 1) + ns) % ns;
      tr('Setlist 모드 FS' + n + ' → ' + (n === 2 ? '이전' : '다음') + ' 셋리스트 표시: ' + DV.sets[DV.setShown].name, 'o', 'S01 4.5.4');
      return;
    }
    if (DV.mode === 'hybrid' && n > 1) { var id2 = stepRig(n === 2 ? -1 : 1); tr('Hybrid 모드 FS' + n + ' → ' + (n === 2 ? '이전' : '다음') + ' Rig', 'o', 'S01 4.5.3'); if (id2 !== undefined) dvReqLoad(id2, 'Hybrid FS' + n); return; }
    var a = assignOf(n), how = 'FS' + n + ' (Bank ' + DV.bank + ')';
    if (!a || a.t === 'none') { tr(how + ': 할당 없음 (Hardware Assign)', 'o', 'S01 4.6.1'); return; }
    if (a.t === 'scene') return applyScene(a.scene, how);
    if (a.t === 'block') { var i = idxOf(a.u); if (i < 0) { tr(how + ': 할당된 블록이 지워짐', 'u'); return; } return setOn(i, !slotAt(i).on, how + ' Latch'); }
    if (a.t === 'tempo') return tapTempo(how);
    if (a.t === 'dbl') {
      var sw = DV.cur.slots.filter(function (b) { return b && b.x2 === 'switch'; });
      if (!sw.length) { tr(how + ': Switch-Doubling 블록 없음', 'o', 'S01 4.1.4'); return; }
      sw.forEach(function (b) { b.side = b.side === 'A' ? 'B' : 'A'; });
      DV.changed = true; tr(how + ' → Doubling: A <Switch> B, ' + sw.map(function (b) { return b.name + ' ' + b.side + ' (' + bname(b) + ')'; }).join(', '), 'o', 'S01 4.1.4'); return;
    }
    if (a.t === 'path') {
      if (!pathOf().split) { tr(how + ': Path Mix는 분할 경로 Rig에서만', 'o', 'S01 4.3.2'); return; }
      DV.pathSide = DV.pathSide === 'A' ? 'B' : 'A'; DV.changed = true; DV.pathSw = true;
      tr(how + ' → Path Mix: ' + (DV.pathSide === 'A' ? '위 줄 경로만 켜짐, 아래 줄 무음' : '아래 줄 경로만 켜짐, 위 줄 무음'), 'o', 'S01 4.3.2'); return;
    }
    if (a.t === 'prev' || a.t === 'next') { var id3 = stepRig(a.t === 'prev' ? -1 : 1); if (id3 !== undefined) dvReqLoad(id3, how + ' ' + (a.t === 'prev' ? 'Prev Rig' : 'Next Rig')); }
  }
  function fsHold(n) {
    var o = overlay(), how = 'FS' + n + ' 길게 (1초 넘게)';
    if (o === 'mode') return modeFs(n, true);
    if (o === 'looper') return loopFs(n, true);
    if (o === 'tuner') { tr(how + ': 튜너 화면의 길게 누르기는 매뉴얼 미기재', 'u'); return; }
    if (o === 'hf' || o === 'info') { if (n === 3) { DV.ui.hf = false; DV.ui.info = ''; tr(how + ' → 나가기', 'o', o === 'hf' ? 'S01 4.7' : 'S01 4.10'); } return; }
    if (o === 'dlg') return;
    if (n === 1) {
      if (DV.mode === 'setlist') { DV.list = -1; DV.rbank = 0; DV.mode = 'rig'; tr(how + ' → All Rigs 셋리스트로 (Rig 모드로 표시)', 'o', 'S01 4.5.4'); return; }
      DV.ui.mode = 1; tr(how + ' → 풋스위치 모드 선택 (첫 번째 조작 묶음)', 'o', 'S01 4.5'); return;
    }
    holdFeature(n === 2 ? DV.g.fs2 : DV.g.fs3, n);
  }
  function holdFeature(f, n) {
    var how = 'FS' + n + ' 길게';
    if (f === 'Bank A/B') { DV.bank = DV.bank === 'A' ? 'B' : 'A'; DV.bankAt = Date.now(); tr(how + ' → Bank ' + DV.bank + ' (Global Settings: FS' + n + ' 길게 = Bank A/B)', 'o', 'S01 4.19.1'); return; }
    if (f === 'Looper') { DV.looper.open = true; DV.looper.page = 1; tr(how + ' → Looper', 'o', 'S01 4.11'); return; }
    if (f === 'Tuner') return openTuner(how);
    DV.ui.info = f; tr(how + ' → ' + f + ' (가상 기기는 화면 이름만 표시)', 'o', 'S01 4.19.1');
  }
  function openTuner(how) { DV.tuner.on = true; tr(how + ' → Tuner (원음 Mute 기본 상태는 실기 확인)', 'o', 'S01 4.13'); tr('튜너에 들어간 직후 원음이 뮤트되는지', 'h', 'H-19'); }
  function modeFs(n, hold) {
    var pg = DV.ui.mode;
    function setMode(m, ref) {
      DV.mode = m; DV.ui.mode = 0;
      if (m === 'rig') { var i = activeList().indexOf(DV.cur.id); DV.rbank = i < 0 ? 0 : Math.floor(i / 3); }
      tr('풋스위치 모드 → ' + { stomp: 'Stomp', rig: 'Rig', hybrid: 'Hybrid', setlist: 'Setlist' }[m], 'o', ref);
    }
    if (pg === 1) {
      if (n === 1 && !hold) return setMode('stomp', 'S01 4.5.1');
      if (n === 1) { DV.ui.mode = 0; DV.ui.hf = true; tr('FS1 길게 (HANDS-FREE) → Hands-Free 모드', 'o', 'S01 4.7'); return; }
      if (n === 2 && !hold) return setMode('rig', 'S01 4.5.2');
      if (n === 2) return setMode('setlist', 'S01 4.5.4');
      if (!hold) { DV.ui.mode = 2; tr('FS3 → 두 번째 조작 묶음 (HYBRID · (UN)LOCK · DRUMS · PRACTICE)', 'o', 'S01 4.5'); return; }
      tr('모드 화면 FS3 길게 · 매뉴얼 미기재', 'u'); return;
    }
    if (n === 1 && !hold) return setMode('hybrid', 'S01 4.5.3');
    if (n === 1) { DV.ui.mode = 0; DV.lock = !DV.lock; tr('FS1 길게 ((UN)LOCK) → Lock Screen ' + (DV.lock ? '켜짐: 화면 터치 막힘' : '꺼짐'), 'o', 'S01 4.16'); return; }
    if (n === 2) { DV.ui.mode = 0; DV.ui.info = hold ? 'Practice Tool' : 'Drum Machine'; tr('FS2 ' + (hold ? '길게 (PRACTICE)' : '(DRUMS)') + ' → ' + DV.ui.info, 'o', hold ? 'S01 4.14' : 'S01 4.10'); return; }
    if (!hold) { DV.ui.mode = 1; tr('FS3 → 첫 번째 묶음으로 돌아감 (모형) · 매뉴얼 미기재', 'u'); return; }
    tr('모드 화면 FS3 길게 · 매뉴얼 미기재', 'u');
  }
  function dlgFs(n) {
    var d = DV.ui.dlg;
    if (d.t === 'delete') { if (n === 3) return dlgDo('del'); if (n === 2) return dlgDo('cancel'); }
    tr('이 확인 창의 풋스위치 조작은 매뉴얼에 없음 · 화면 단추를 누르세요', 'u');
  }
  function dlgDo(c) {
    var d = DV.ui.dlg; if (!d) return;
    DV.ui.dlg = null;
    if (d.t === 'unsaved') {
      if (c === 'cancel') { tr('Cancel → 현재 Rig에 남음 (저장도 로드도 안 함)' + (d.task ? ' · 실습 ' + d.task + ' 시작 안 함' : ''), 'o', 'S01 4.3.4'); return; }
      if (c === 'save') dvSave(false);
      if (c === 'new') dvSave(true, DV.cur.name + ' 2');
      if (c === 'discard') tr('Discard → 변경 버림', 'o', 'S01 4.3.4');
      DV.star = false; dvLoad(d.to, false, d.how);
      if (d.task) taskStart(d.task);
      return;
    }
    if (d.t === 'delete' && c === 'del') {
      var id = d.id, i = DV.rigs.indexOf(id);
      if (i >= 0 && DV.rigs.length > 1) {
        DV.rigs.splice(i, 1); DV.sets.forEach(function (s) { s.rigs = s.rigs.filter(function (x) { return x !== id; }); });
        tr('Rig 삭제: ' + rigName(id) + ' (가상 목록에서만, FS3 = Delete)', 'o', 'S01 4.3.6');
        delete DV.saved[id];
        if (DV.cur.id === id) dvLoad(DV.rigs[Math.min(i, DV.rigs.length - 1)], false, '삭제 뒤');
        dvPersist();
      }
      return;
    }
    if (d.t === 'delete') tr('삭제 취소 (FS2 = Cancel)', 'o', 'S01 4.3.6');
  }
  function loopFs(n, hold) {
    var L = DV.looper;
    if (n === 3) {
      if (hold) { L.open = false; tr('Looper FS3 길게 → 나가기' + (L.st === 'play' || L.st === 'dub' ? ' (재생은 계속됨)' : ''), 'o', 'S01 4.11'); return; }
      L.page = L.page === 1 ? 2 : 1; tr('Looper FS3 → ' + (L.page === 2 ? 'More… (X2 Length · Peel)' : '첫 화면'), 'o', 'S01 4.11'); return;
    }
    if (L.page === 2) {
      if (!L.layers) { tr('루프가 없어 More… 기능을 쓸 수 없음 (모형)', 'c'); L.page = 1; return; }
      if (n === 1 && !hold) { L.len *= 2; tr('X2 Length → 루프 길이 2배', 'o', 'S01 4.11'); }
      else if (n === 1) { L.len = Math.max(0.25, L.len / 2); tr('1/2 Length (길게) → 길이 절반, 원본은 보존', 'o', 'S01 4.11'); }
      else if (!hold) { if (L.layers > 1) { L.layers--; L.peel++; tr('Peel → 마지막 레이어 지움 (남은 ' + L.layers + ')', 'o', 'S01 4.11'); } else tr('Peel: 첫 레이어만 남음 (모형은 지우지 않음)', 'c'); }
      else if (L.peel) { L.peel--; L.layers++; tr('Unpeel (길게) → 지운 레이어 복원', 'o', 'S01 4.11'); }
      L.page = 1; tr('More… 동작 뒤 첫 화면으로 돌아감 (모형) · 매뉴얼 미기재', 'u'); return;
    }
    if (n === 2 && !hold) {
      var nx = { ready: 'rec', rec: 'play', play: 'dub', dub: 'play', stop: 'dub' }[L.st];
      if (L.st === 'rec') L.layers = 1; if (L.st === 'dub') L.layers = Math.min(50, L.layers + 1);
      L.st = nx;
      tr({ rec: 'RECORD → 녹음 시작 (LED 빨강)', play: '녹음/오버덥 끝 → 재생, 스위치 이름이 Overdub (LED 노랑)', dub: 'OVERDUB → 레이어 추가 녹음 (LED 빨강)' }[nx], 'o', 'S01 4.11'); return;
    }
    if (n === 1 && !hold) {
      if (!L.layers) { tr('START: 녹음된 루프 없음', 'c'); return; }
      L.st = L.st === 'stop' ? 'play' : 'stop'; tr('START/STOP → ' + (L.st === 'stop' ? '정지' : '재생'), 'c', 'S01 4.11'); return;
    }
    tr('Looper 첫 화면 FS' + n + ' 길게 · 매뉴얼 미기재', 'u');
  }
  function tapTempo(how) {
    var t = Date.now(); DV.flags.tapped = true;
    DV.taps = DV.taps.filter(function (x) { return t - x < 2500; }).concat([t]).slice(-8);
    if (DV.taps.length >= 3) {
      var d = (DV.taps[DV.taps.length - 1] - DV.taps[0]) / (DV.taps.length - 1);
      DV.tempo = Math.max(20, Math.min(300, Math.round(60000 / d)));
      tr(how + ' 탭 ' + DV.taps.length + '번 → 템포 ' + DV.tempo + ' BPM (3~8번 두드림)', 'o', 'S01 4.6');
      if (DV.cur.tempo.mode === 'Fixed') tr('이 Rig는 Tempo Fixed · 탭한 템포를 Rig가 따르는지는 실기 확인', 'h', 'H-13');
    } else tr(how + ' 탭 ' + DV.taps.length + '번 · 3번부터 템포가 정해짐', 'o', 'S01 4.6');
  }

  // ------------------------------------------------ expression pedal (S01 4.6.3)
  var EXPN = { Classic: 1, Advanced: 4, 'Auto-Engage': 2 };
  function expT(side) { var e = DV.cur.exp; return e[side || DV.expSide].t.slice(0, EXPN[e.mode] || 1); }
  function tval(t, pos) {
    var pct = t.heel + (t.toe - t.heel) * pos / 100;
    var r = t.r || [0, 100];
    return { pct: pct, v: r[0] + (r[1] - r[0]) * pct / 100 };
  }
  function tparam(t) {
    var b = byU(t.u); if (!b) return null;
    var ps = b.x2 === 'switch' && b.side === 'B' && b.pB ? b.pB : b.p;
    for (var i = 0; i < ps.length; i++) if (ps[i].k === t.param && typeof ps[i].v !== 'boolean' && !ps[i].o) return ps[i];
    return null;
  }
  function driveTargets(ts, pos) { ts.forEach(function (t) { var q = tparam(t); if (q) q.v = Math.round(tval(t, pos).v * 100) / 100; }); }
  function expMove(pos) {
    DV.expPos = pos;
    var e = DV.cur.exp, ts = expT();
    driveTargets(ts, pos);
    if (e.mode === 'Auto-Engage' && ts.length) autoEngage(pos, ts);
    if (pos === 0 && DV.g.tuner0 && ts.some(function (t) { var b = byU(t.u); return b && b.k === 'volume'; })) {
      if (!DV.tuner.on) openTuner('볼륨 페달 0 % (Engage Tuner when Vol. is at 0% = On)');
    }
  }
  function autoEngage(pos, ts) {
    var c = DV.cur.exp[DV.expSide], off = c.off === 'Toe Down' ? 100 : 0, atOff = c.off === 'Stop' ? false : pos === off;
    var us = ts.map(function (t) { return t.u; });
    if (DV.timer) { clearTimeout(DV.timer); DV.timer = null; }
    function later(msg) {
      DV.timer = setTimeout(function () {
        DV.timer = null; DV.flags.autooff = true;
        us.forEach(function (u) { DV.auto[u] = false; var b = byU(u); if (b) b.on = false; });
        tr(msg, 'o', 'S01 4.6.3'); dvRender();
      }, c.delay || 0);
    }
    if (!atOff) {
      if (!us.every(function (u) { return DV.auto[u]; })) tr('페달 ' + DV.expSide + ' 움직임 → ' + us.map(function (u) { var b = byU(u); return b ? b.name : u; }).join(', ') + ' 켜짐 (Auto-Engage) · 매뉴얼은 바이패스 조건만 적음', 'h', 'X-02');
      us.forEach(function (u) { DV.auto[u] = true; var b = byU(u); if (b) b.on = true; });
      if (c.off === 'Stop') later('페달 멈춤 ' + c.delay + ' ms → 바이패스 (Off Pos = Stop)');
    } else if (us.some(function (u) { return DV.auto[u]; })) later('Off Pos ' + c.off + ' (' + off + ' %) 도달, ' + c.delay + ' ms 뒤 바이패스');
  }
  function toeSwitch(force) {
    var e = DV.cur.exp;
    if (!force && DV.expPos < 100) { tr('토 스위치: 페달을 끝(100 %)까지 밟은 상태에서 더 눌러야 함 · 지금 ' + DV.expPos + ' %, 전환 안 됨', 'o', 'S01 4.6.3'); return; }
    var prev = DV.expSide, nx = prev === 'A' ? 'B' : 'A', pt = expT(prev);
    DV.expSide = nx;
    if (e.mode === 'Advanced') { driveTargets(pt, 100); DV.held = pt.map(function (t) { var b = byU(t.u); return { u: t.u, param: t.param, side: prev, v: tval(t, 100).v, unit: t.unit, name: b ? b.name : '?' }; }); tr('토 스위치 → 페달 ' + nx + ', 페달 ' + prev + ' 파라미터는 켜진 채 최대값에 남음 (' + DV.held.map(function (h) { return h.name + ' ' + h.param + ' ' + fmtv(h.v, unitOf(h.unit)); }).join(', ') + ')', 'o', 'S01 4.6.3'); }
    else {
      pt.forEach(function (t) { var i = idxOf(t.u); if (i >= 0) setOn(i, false, '토 스위치'); });
      clearAuto();
      tr('토 스위치 → 페달 ' + nx + (e.mode === 'Classic' ? ' 선택, 페달 ' + prev + ' 블록 바이패스' : ', 페달 ' + prev + ' 쪽 Auto-Engage 블록 바이패스'), 'o', 'S01 4.6.3');
      DV.held = [];
      if (e.mode === 'Classic') { var on2 = []; expT(nx).forEach(function (t) { var b2 = byU(t.u); if (b2 && !b2.on) { b2.on = true; on2.push(b2.name); } }); if (on2.length) tr('Classic: 페달 ' + nx + ' 쪽(' + on2.join(', ') + ')이 동작하고 다른 쪽은 바이패스 · 한 번에 한쪽만 (예: 와우 ↔ 볼륨)', 'o', 'S01 4.6.3'); }
    }
    if (!force) tr('토 스위치 누를 때의 오작동 빈도는 실기 확인', 'h', 'X-03');
  }
  // ------------------------------------------------ render: the touchscreen
  var SVGI = {
    menu: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><rect x="2" y="2" width="4.4" height="4.4" rx=".8"/><rect x="7.8" y="2" width="4.4" height="4.4" rx=".8"/><rect x="13.6" y="2" width="4.4" height="4.4" rx=".8"/><rect x="2" y="7.8" width="4.4" height="4.4" rx=".8"/><rect x="7.8" y="7.8" width="4.4" height="4.4" rx=".8"/><rect x="13.6" y="7.8" width="4.4" height="4.4" rx=".8"/><rect x="2" y="13.6" width="4.4" height="4.4" rx=".8"/><rect x="7.8" y="13.6" width="4.4" height="4.4" rx=".8"/><rect x="13.6" y="13.6" width="4.4" height="4.4" rx=".8"/></svg>',
    fs: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><ellipse cx="10" cy="4.8" rx="3.6" ry="1.6"/><path d="M6.4 4.8v4.4c0 .9 1.6 1.6 3.6 1.6s3.6-.7 3.6-1.6V4.8"/><path d="M4 13.2c0-1.3 2.7-2.3 6-2.3s6 1 6 2.3v2.3c0 1.3-2.7 2.3-6 2.3s-6-1-6-2.3z"/></svg>',
    save: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 3h10l3 3v11H4z"/><path d="M7 3v4h6V3M7 17v-5h7v5"/></svg>',
    plus: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2.8" y="2.8" width="14.4" height="14.4" rx="1.2"/><path d="M10 6.2v7.6M6.2 10h7.6"/></svg>',
    bt: '<svg viewBox="0 0 12 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5l7 6-3.5 3V2.5l3.5 3-7 6"/></svg>',
    wifi: '<svg viewBox="0 0 16 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M1.5 5a9.5 9.5 0 0 1 13 0M3.8 7.6a6.2 6.2 0 0 1 8.4 0M6.1 10.2a3 3 0 0 1 3.8 0"/><circle cx="8" cy="12.4" r=".9" fill="currentColor" stroke="none"/></svg>',
    rings: '<svg viewBox="0 0 24 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="7" r="5.6"/><circle cx="16" cy="7" r="5.6"/></svg>',
    path: '<svg viewBox="0 0 26 20" aria-hidden="true" fill="currentColor"><circle cx="3" cy="10" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="10" cy="15" r="2"/><circle cx="17" cy="5" r="2"/><circle cx="17" cy="15" r="2"/><circle cx="23" cy="10" r="2"/></svg>',
    lock: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
    back: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4 6.5 10l6 6"/></svg>',
    sliders: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 3v14M10 3v14M15 3v14"/><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="10" cy="7" r="1.8" fill="currentColor"/><circle cx="15" cy="13" r="1.8" fill="currentColor"/></svg>',
    undo: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5 3.5 8.5 7 12"/><path d="M4 8.5h7.5a4.5 4.5 0 0 1 0 9H8"/></svg>',
    trash: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11"/></svg>'
  };
  function sb(cmd, label, opt) {
    opt = opt || {};
    return '<button type="button" class="' + (opt.cls || 'sbt') + (opt.on ? ' on' : '') + '" data-dv="' + cmd + '"' + (opt.a !== undefined ? ' data-a="' + esc(opt.a) + '"' : '') + (opt.b !== undefined ? ' data-b="' + esc(opt.b) + '"' : '') +
      (opt.on !== undefined ? ' aria-pressed="' + !!opt.on + '"' : '') + (opt.dis ? ' disabled' : '') + (opt.lab ? ' aria-label="' + esc(opt.lab) + '"' : '') + (opt.st ? ' style="' + opt.st + '"' : '') + '>' + label + '</button>';
  }
  function sseg(cmd, a, opts, cur) { return '<span class="sseg">' + opts.map(function (o) { return sb(cmd, esc(o), { a: a, b: o, on: o === cur }); }).join('') + '</span>'; }
  function shead(title, extra) { return '<div class="s-hd">' + sb('back', SVGI.back, { cls: 's-ic', lab: '뒤로 (왼쪽 위 ←)' }) + '<b class="s-ttl">' + title + '</b>' + (extra || '') + '</div>'; }
  function fsInfo(n) {
    var o = overlay(), x = DV.cur;
    if (o === 'mode') {
      var M = DV.ui.mode === 1 ? [['STOMP', 'HANDS-FREE', 'stomp'], ['RIG', 'SETLIST', 'rig'], ['(1/2)', '', '']] : [['HYBRID', '(UN)LOCK', 'hybrid'], ['DRUMS', 'PRACTICE', ''], ['(2/2)', '', '']];
      var m = M[n - 1]; return { l: m[0], h: m[1], col: '#eef0f2', lit: DV.mode === m[2] };
    }
    if (o === 'tuner') return [{ l: 'MUTE', col: '#ff5f57', lit: DV.tuner.mute }, { l: 'TEMPO', col: '#eef0f2', lit: false }, { l: 'EXIT', col: '#3fd6c8', lit: true }][n - 1];
    if (o === 'looper') {
      var L = DV.looper;
      if (L.page === 2) return [{ l: 'X2 LENGTH', h: '1/2 LENGTH', col: '#3fd6c8', lit: true }, { l: 'PEEL', h: 'UNPEEL', col: '#3fd6c8', lit: true }, { l: '(2/2)', h: 'EXIT', col: '#3fd6c8', lit: true }][n - 1];
      var rec = L.st === 'rec' || L.st === 'dub';
      return [{ l: L.st === 'play' || L.st === 'dub' ? 'STOP' : 'START', col: '#5ccf86', lit: L.st === 'play' }, { l: L.layers ? 'OVERDUB' : 'RECORD', col: rec ? '#ff5f57' : (L.layers ? '#ffe14d' : '#ff5f57'), lit: rec || L.layers > 0 }, { l: '(1/2)', h: 'EXIT', col: '#3fd6c8', lit: true }][n - 1];
    }
    if (o === 'dlg') return DV.ui.dlg.t === 'delete' ? [{ l: '', col: '#3a3f47' }, { l: 'CANCEL', col: '#eef0f2', lit: true }, { l: 'DELETE', col: '#ff5f57', lit: true }][n - 1] : { l: '', col: '#3a3f47' };
    if (o === 'hf' || o === 'info') return n === 3 ? { l: 'EXIT', h: 'EXIT', col: '#3fd6c8', lit: true } : { l: '', col: '#3a3f47' };
    if (DV.mode === 'rig') {
      var id = activeList()[DV.rbank * 3 + n - 1];
      if (id === undefined) return { l: '—', col: '#3a3f47' };
      return { l: id === null ? '[Empty]' : rigName(id), col: id ? rigCol(id) : '#3a3f47', lit: id === x.id, sub: 'RIG ' + (DV.rbank * 3 + n) };
    }
    if (DV.mode === 'setlist') return [{ l: 'ENTER', col: '#eef0f2', lit: true, sub: DV.sets[DV.setShown].name }, { l: '◀ PREV', col: '#eef0f2' }, { l: 'NEXT ▶', col: '#eef0f2' }][n - 1];
    if (DV.mode === 'hybrid' && n > 1) return { l: n === 2 ? '◀ PREV RIG' : 'NEXT RIG ▶', col: '#eef0f2', lit: false };
    var a = assignOf(n);
    if (!a || a.t === 'none') return { l: '—', col: '#3a3f47', lit: false };
    if (a.t === 'scene') { var sc = sceneOf(a.scene), two = DV.scene === a.scene && DV.sst === 2 && sc && sc.two; return { l: a.label || a.scene, col: two ? sc.two.col : (sc ? sc.col : '#eef0f2'), lit: DV.scene === a.scene, sub: 'SCENE' }; }
    if (a.t === 'block') { var b = byU(a.u); return { l: a.label || (b ? b.name : '?'), col: b ? KCOL[b.k] : '#3a3f47', lit: !!(b && b.on), sub: a.mode.toUpperCase() }; }
    var T = { tempo: 'TAP ' + DV.tempo, dbl: 'A<SWITCH>B', path: 'PATH ' + DV.pathSide, prev: 'PREV RIG', next: 'NEXT RIG' };
    return { l: a.label || T[a.t] || a.t, col: '#eef0f2', lit: a.t === 'tempo' };
  }
  function fsStrip() {
    return '<div class="s-fs">' + [1, 2, 3].map(function (n) {
      var f = fsInfo(n) || { l: '' };
      var col = f.col || '#3a3d42';
      return '<div class="s-fsb' + (f.lit ? ' lit' : '') + (Date.now() - (DV.bankAt || 0) < 1500 && !overlay() ? ' chg' : '') + '" style="--fc:' + col + ';--fi:' + inkOn(col) + ';--fiu:' + inkOn(col, 0.7) + '"><span class="s-fsn">' + (f.sub ? esc(f.sub) : 'FS' + n) + '</span><b>' + esc(f.l || '') + '</b>' + (f.h ? '<span class="s-fsh">길게 ' + esc(f.h) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  }
  var ABBR = { 'Chord Wham': 'WHAM', 'Octaves': 'OCT', 'Octaves Up': 'OCT+', 'Graphic EQ': 'GEQ', 'Para EQ': 'PEQ', 'Stereo Doubler': 'DBL', 'Tape Echo': 'TAPE', 'BBD Delay': 'BBD', 'Eleven Reverb': 'ELVN', 'AIR Reverb': 'AIR', 'Drop Tune': 'DROP',
    'Gray Comp': 'COMP', 'Hybrid Synth': 'SYN', 'Autoswell': 'SWEL', 'K Drive': 'KDRV', 'Tri Fuzz': 'FUZZ', 'Round Fuzz': 'RFUZ', 'Volume': 'VOL', 'Palace OD': 'PAL', 'Jimmy OD': 'JIM', 'C2 Chorus': 'C2', 'Kill Seq': 'KILL', 'Black Wah': 'WAH', 'Vibrato': 'VIB', 'Flanger': 'FLNG', 'Wham': 'WHAM' };
  function abbr(b) {
    if (b.k === 'amp') return 'AMP'; if (b.k === 'cab') return /\bir\b/i.test(b.name) ? 'IR' : 'CAB';
    if (ABBR[b.name]) return ABBR[b.name];
    var w = b.name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
    return ((w.length > 1 && w[0].length <= 2 ? w[0] + w[1] : w[0]) || '?').slice(0, 4).toUpperCase();
  }
  // generic pedal shapes (no product artwork): stompbox = two knobs + LED + footswitch; amp head = three knobs over
  // a grille; cabinet = grille and speaker; volume and wah = rocker treadle; EQ = sliders
  function pedalArt(k) {
    if (k === 'cab') return '<i class="pg" aria-hidden="true"></i>';
    if (k === 'volume' || k === 'wah') return '<i class="tr" aria-hidden="true"></i>';
    if (k === 'amp') return '<i class="kn k3" aria-hidden="true"><i></i><i></i><i></i></i><i class="lt" aria-hidden="true"></i>';
    if (k === 'eq') return '<i class="eqs" aria-hidden="true"><i></i><i></i><i></i><i></i></i><i class="lt" aria-hidden="true" style="top:30px"></i><i class="ft" aria-hidden="true"></i>';
    return '<i class="kn" aria-hidden="true"><i></i><i></i></i><i class="lt" aria-hidden="true"></i><i class="ft" aria-hidden="true"></i>';
  }
  function slotBtn(i, pos, row) {
    var b = slotAt(i), sel = DV.ui.sel === i, mv = DV.ui.move !== null, p = pathOf(), cls = 'sl r-' + row + (sel ? ' sel' : '') + (DV.ui.move === i ? ' lift' : ''), df = diffNow();
    if (b && df && Date.now() - df.at < 1500 && (df.on.indexOf(b.u) >= 0 || df.off.indexOf(b.u) >= 0 || df.side.indexOf(b.u) >= 0)) cls += ' chg';
    var muted = DV.pathSw && p.split && ((region(p, i) === 'top' && DV.pathSide === 'B') || (region(p, i) === 'bot' && DV.pathSide === 'A'));
    if (!b) return '<button type="button" class="' + cls + ' empty" style="' + pos + '" data-dslot="' + i + '" aria-label="' + (i + 1) + '번 빈 칸' + (mv ? ' · 여기로 옮기기' : ' · 블록 추가') + '"><span aria-hidden="true">+</span></button>';
    var xt = b.x2 ? (b.x2 === 'switch' ? b.side : 'X2') : '', x2 = xt ? '<span class="x2">' + xt + '</span>' : '';
    // the spoken name starts with the words on the pedal (label in name), then the block, slot and state
    var said = [abbr(b), bname(b), xt].filter(Boolean).join(' ') + (b.name !== bname(b) ? ' · ' + b.name : '') + ' · ' + (i + 1) + '번 · ' + (b.on ? '켜짐' : '꺼짐') + (sel ? ' · 선택됨' : '');
    return '<button type="button" class="' + cls + ' k-' + b.k + (b.on ? ' on' : ' off') + (muted ? ' mut' : '') + (b.ctl === 'auto-engage' ? ' ae' : '') + '" style="' + pos + ';--kc:' + KCOL[b.k] + '" data-dslot="' + i + '" aria-label="' + esc(said) + '">' +
      pedalArt(b.k) + '<b class="ab">' + esc(abbr(b)) + '</b> <span class="nm">' + esc(bname(b)) + '</span>' + (x2 ? ' ' + x2 : '') + '</button>';
  }
  function pathGrid() {
    var p = pathOf(), h = '', c = 1, i, t = [];
    function cb(col, row, x) { return '<i class="cb' + (x || '') + '" style="grid-column:' + col + ';grid-row:' + row + '" aria-hidden="true"></i>'; }
    if (!p.split) {
      h = cb('1/-1', '1', ' c0') + '<i class="cb-ret" style="grid-column:1/-1;grid-row:1/span 2" aria-hidden="true"></i>' + cb('1/-1', '2', ' ce');
      for (i = 0; i < 14; i++) h += slotBtn(i, 'grid-column:' + (i % 7 + 1) + ';grid-row:' + (i < 7 ? 1 : 2), i < 7 ? 'a' : 'b');
      return '<div class="s-path ps" id="dvpath">' + h + '</div>';
    }
    var fc = p.pre + 1, mc = p.pre + p.split + 2;
    h = cb('1/' + (fc + 1), '1/span 2', ' c0') + cb(fc + '/' + mc, '1') + cb(fc + '/' + mc, '2') + cb(mc + '/-1', '1/span 2', ' ce');
    for (i = 0; i < p.pre; i++) { h += slotBtn(i, 'grid-column:' + c + ';grid-row:1/span 2', 'm'); t.push('minmax(44px,1fr)'); c++; }
    h += '<span class="fork" style="grid-column:' + c + ';grid-row:1/span 2" aria-hidden="true"></span>'; t.push('12px'); c++;
    for (i = 0; i < p.split; i++) { h += slotBtn(p.pre + i, 'grid-column:' + (c + i) + ';grid-row:1', 't') + slotBtn(p.pre + p.split + i, 'grid-column:' + (c + i) + ';grid-row:2', 'u'); t.push('minmax(44px,1fr)'); }
    c += p.split;
    h += '<button type="button" class="mix" data-dv="mixnode" style="grid-column:' + c + ';grid-row:1/span 2" aria-label="MIX: 두 번 탭하면 Mix 설정">MIX</button>'; t.push('minmax(52px,auto)'); c++;
    for (i = 0; i < p.post; i++) { h += slotBtn(p.pre + 2 * p.split + i, 'grid-column:' + c + ';grid-row:1/span 2', 'm'); t.push('minmax(44px,1fr)'); c++; }
    return '<div class="s-path pz" id="dvpath" style="grid-template-columns:' + t.join(' ') + '">' + h + '</div>';
  }
  function selBar() {
    var i = DV.ui.sel, b = i === null ? null : slotAt(i);
    if (DV.ui.move !== null) return '<span class="s-hint">옮길 칸을 탭</span>' + sb('movecancel', '취소');
    if (!b) return '';
    var amp = b.k === 'amp' || b.k === 'cab';
    return (amp ? sb('x2menu', 'X2', { on: !!b.x2, lab: 'X2 더블링' }) : '') + sb('move', '이동', { lab: '블록 이동 (기기: 끌어 놓기)' }) + sb('onoff', b.on ? 'ON' : 'OFF', { on: b.on, cls: 's-on', lab: b.name + ' 켜기/끄기' });
  }
  function outLevel() {
    // 개념: where the signal stops. Returns 0..100 for the OUT meter and the reason when it is silent.
    var x = DV.cur, v = 70, why = '';
    var vb = x.slots.filter(function (b) { return b && b.k === 'volume' && b.on; });
    var et = expT().filter(function (t) { var b = byU(t.u); return b && b.k === 'volume'; });
    if (et.length && vb.length) { var pv = tval(et[0], DV.expPos).pct; v = v * pv / 100; if (pv <= 0) why = '볼륨 블록이 페달 0 %'; }
    if (x.io.vol <= -60) { v = 0; why = why || 'Rig Vol −60 dB'; }
    if (DV.tuner.on && DV.tuner.mute) { v = 0; why = why || '튜너 Mute'; }
    if (!x.slots.some(function (b) { return b; })) v = Math.min(v, 70);
    var c = DV.conn || {}, ear = v * (DV.main / 10), ewhy = '';
    if (DV.main <= 0) { ear = 0; ewhy = 'MAIN 노브 0'; }
    else if (c.aux === false) { ear = 0; ewhy = 'Phones → AUX 케이블'; }
    else if (c.thr <= 0) { ear = 0; ewhy = 'THR AUDIO 0'; }
    else if (c.gv <= 0 || c.cable === false) { ear = 0; ewhy = c.gv <= 0 ? '기타 볼륨 0' : '기타 케이블'; }
    return { v: Math.round(v), why: why, ear: Math.round(ear), earWhy: why || ewhy };
  }
  function tailChip() {
    var e = DV.tailEv;
    if (!e || Date.now() - e.at > 4000) return '';
    return '<span class="s-tailev ' + (e.on ? 'spill' : 'cut') + '" title="개념 그림">' + (e.on ? '잔향 이어짐' : '잔향 끊김') + '</span>';
  }
  function popMenu() {
    var p = DV.ui.pop;
    if (p === 'hw') return '<div class="s-pop r">' + sb('hw', 'Hardware Assign') + '<p class="s-note">풋스위치 아이콘 → Hardware Assign ' + evTag('o', 'S01 4.6') + '</p></div>';
    if (p === 'save') return '<div class="s-pop r">' + sb('save', 'Save') + sb('savenew', 'Save New Rig') + sb('popclose', 'Cancel') + '</div>';
    if (p === 'plus') return '<div class="s-pop r">' + sb('newrig', 'New Rig') + sb('popclose', 'Cancel') + '<p class="s-note">+ → New Rig ' + evTag('o', 'S01 4.3.1') + '</p></div>';
    if (p === 'path') return '<div class="s-pop r">' + PATHS.map(function (q) { return sb('setpath', esc(q.name), { a: q.id, on: q.id === DV.cur.path }); }).join('') + '</div>';
    if (p === 'x2') {
      var b = slotAt(DV.ui.sel); if (!b) return '';
      return '<div class="s-pop">' + sb('setx2', 'Single', { a: '', on: !b.x2 }) + sb('setx2', 'Stereo-Doubling', { a: 'stereo', on: b.x2 === 'stereo' }) + sb('setx2', 'Switch-Doubling', { a: 'switch', on: b.x2 === 'switch' }) + '<p class="s-note">' + evTag('o', 'S01 4.1.4') + '</p></div>';
    }
    return '';
  }
  function scrMain() {
    var x = DV.cur, st = isStereo(), ol = outLevel();
    var setl = DV.mode === 'setlist' ? '<div class="s-setl"><span>SETLIST</span><b>' + esc(DV.sets[DV.setShown].name) + '</b><span>' + DV.sets[DV.setShown].rigs.length + ' Rig · FS1 진입 · FS2/FS3 이동 · FS1 길게 All Rigs</span></div>' : '';
    return '<div class="s-tb">' + sb('menu', SVGI.menu, { cls: 's-ic', lab: '메뉴 (왼쪽 위)' }) +
      '<span class="s-wl" aria-hidden="true">' + SVGI.bt + SVGI.wifi + '</span>' +
      '<span class="s-rig' + (DV.ui.focus === 'rig' ? ' foc' : '') + '" style="--rc:' + x.col + '">' + sb('prev', '◀', { cls: 's-ic sm', lab: '이전 Rig' }) +
      '<button type="button" class="s-name" data-dv="rigname" aria-label="Rig ' + esc(x.name) + (DV.star ? ' 저장 안 됨' : '') + ' · 탭 선택, 두 번 탭 이름 바꾸기, 아래로 끌기 Rig 목록"><b>' + esc(x.name) + '</b>' + (DV.star ? '<span class="star" aria-hidden="true">*</span>' : '') + '</button>' +
      sb('next', '▶', { cls: 's-ic sm', lab: '다음 Rig' }) + '</span>' +
      sb('plus', SVGI.plus, { cls: 's-ic', lab: '+ (새 Rig)', on: DV.ui.pop === 'plus' }) + sb('hwmenu', SVGI.fs, { cls: 's-ic', lab: '풋스위치 아이콘 (Hardware Assign)', on: DV.ui.pop === 'hw' }) + sb('savemenu', SVGI.save, { cls: 's-ic', lab: '저장', on: DV.ui.pop === 'save' }) + '</div>' +
      '<div class="s-board" data-dv="desel"><span class="s-drag" aria-hidden="true"></span>' +
      '<div class="s-r2' + (DV.ui.sel !== null && DV.ui.move === null && slotAt(DV.ui.sel) ? ' has-sel' : '') + '" id="dvr2"><span class="s-selbar" id="dvselbar">' + selBar() + '</span>' +
      sb('tail', 'TAIL', { cls: 's-tail', on: !!x.tail, lab: 'TAIL (Rig 잔향 이어짐)' }) + sb('pathmenu', SVGI.path, { cls: 's-ic', lab: '신호 경로 (지금 ' + pathOf().name + ')', on: DV.ui.pop === 'path' }) + '</div>' +
      '<div class="s-mid' + (pathOf().split ? '' : ' st') + '"><button type="button" class="s-io in" data-dv="in" aria-label="IN · 두 번 탭: Input Settings"><b>IN</b><span class="lk' + (x.io.lock ? ' on' : '') + '">' + SVGI.lock + '</span></button>' +
      '<div class="s-pathwrap">' + pathGrid() + '</div></div>' +
      '<div class="s-r3">' + tailChip() + '<span class="grow"></span>' +
      '<button type="button" class="s-io out" data-dv="out" aria-label="OUT · 두 번 탭: Output Settings"><b>OUT</b>' + SVGI.rings + '<span class="om" aria-hidden="true"><i style="width:' + ol.v + '%"></i></span></button></div>' +
      setl + popMenu() + '</div>';
  }
  function fader(cmd, a, label, v, min, max, step, unit, extra) {
    var id = 'dvf-' + cmd + '-' + a;
    return '<div class="fd"><label for="' + id + '">' + esc(label) + '</label><input id="' + id + '" type="range" data-dvr="' + cmd + '" data-a="' + esc(a) + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + v + '"><output data-out="' + cmd + '-' + esc(a) + '">' + esc(fmtv(v, unit)) + '</output>' + (extra || '') + '</div>';
  }
  function fmtv(v, unit) {
    if (typeof v !== 'number') return String(v);
    var s = Math.abs(v) >= 100 || v === Math.round(v) ? String(Math.round(v * 10) / 10) : v.toFixed(Math.abs(v) < 1 ? 2 : 1);
    return s.replace('-', MINUS) + (unit ? ' ' + unit : '');
  }
  function scrBlock() {
    var i = DV.ui.blk, b = slotAt(i);
    if (!b) { DV.ui.scr = 'main'; return scrMain(); }
    var side = b.x2 === 'switch' ? b.side : 'A', ps = side === 'B' && b.pB ? b.pB : b.p, m = modelBy((side === 'B' ? b.modelB : b.model) || b.name);
    var em = {};
    ['A', 'B'].forEach(function (sd) { DV.cur.exp[sd].t.slice(0, EXPN[DV.cur.exp.mode] || 1).forEach(function (t) { if (t.u === b.u) em[t.param] = DV.cur.exp.mode === 'Classic' ? 'lock' : 'pedal'; }); });
    var rows = ps.map(function (p, j) {
      var lbl = p.l + (p.guess ? ' *' : '');
      if (em[p.k] === 'lock') return '<div class="fd lk"><span class="fl">' + SVGI.lock + ' ' + esc(lbl) + '</span><b class="fo">' + esc(typeof p.v === 'number' ? fmtv(p.v, '') : fv(p.v)) + '</b><span class="s-note">Classic 페달에 할당 (다른 화면에서 잠김) ' + evTag('o', 'S01 4.6.3') + '</span></div>';
      if (em[p.k] === 'pedal') lbl = '⏷ ' + lbl;
      if (p.b) return '<div class="fd"><span class="fl">' + esc(lbl) + '</span>' + sb('pbool', p.v ? 'On' : 'Off', { a: j, on: !!p.v }) + '</div>';
      if (p.o) { var oi = typeof p.v === 'number' ? p.v : Math.max(0, p.o.indexOf(p.v)); return '<div class="fd op"><span class="fl">' + esc(lbl) + '</span>' + sb('popt', '◀', { a: j, b: -1, cls: 'sbt sq', lab: lbl + ' 이전 값' }) + '<b class="fo">' + esc(p.o[oi] !== undefined ? p.o[oi] : p.v) + '</b>' + sb('popt', '▶', { a: j, b: 1, cls: 'sbt sq', lab: lbl + ' 다음 값' }) + '</div>'; }
      if (typeof p.v === 'number' && p.r) return fader('p', j, lbl, p.v, p.r[0], p.r[1], (p.r[1] - p.r[0]) > 20 ? 1 : 0.1, '');
      return '<div class="fd"><span class="fl">' + esc(lbl) + '</span><b class="fo">' + esc(fv(p.v)) + '</b><span class="s-note">범위 미확인</span></div>';
    });
    var more = rows.length > 12;
    rows = (more && !DV.ui.allp ? rows.slice(0, 12) : rows).join('');
    var tails = b.k === 'delay' || b.k === 'reverb' ? '<div class="fd"><span class="fl">Tails</span>' + sb('btails', b.tails ? 'On' : 'Off', { on: b.tails }) + '<span class="s-note">블록별, Rig TAIL과 별개 ' + evTag('o', 'S01 4.1.3') + '</span></div>' : '';
    return shead(esc(bname(b)) + (b.x2 === 'switch' ? ' <small>(' + side + ')</small>' : ''),
      sb('hwq', SVGI.fs, { cls: 's-ic', lab: '이 블록 Hardware Assign' }) + sb('bdisc', SVGI.undo, { cls: 's-ic', lab: '연 뒤 바꾼 값 되돌리기' }) + sb('bpreset', esc(b.preset || 'Default') + ' ▾', { cls: 'sbt pre', lab: '블록 프리셋' }) + sb('adv', SVGI.sliders, { cls: 's-ic', lab: 'Advanced Block Edit' })) +
      '<div class="s-body">' + '<p class="s-sub">' + sb('modelpick', esc(b.name) + (m ? ' · ' + esc(m.s.toLowerCase()) : '') + ' · 모델 변경', { cls: 'sbt ln' }) + '</p>' +
      (b.x2 === 'switch' ? '<p class="s-sub">' + sseg('bside', '', ['A', 'B'], side) + ' Switch-Doubling 쪽 보기 ' + evTag('o', 'S01 4.1.4') + '</p>' : '') +
      '<div class="fds">' + (rows || '<p class="s-note">파라미터 정보 없음 (모델 DB 미수록)</p>') + tails + '</div>' + (more ? sb('allp', DV.ui.allp ? '접기' : '파라미터 모두 보기 (' + ps.length + ')', { cls: 'sbt' }) : '') +
      (Object.keys(em).length ? '<p class="s-note">⏷ 페달 할당 파라미터 ' + evTag('o', 'S01 4.6.3') + '</p>' : '') +
      (ps.some(function (p) { return p.guess; }) ? '<p class="s-note">* 개념값: 기기 기본값 모름, 범위 가운데 ' + evTag('c') + '</p>' : '') +
      '<div class="s-foot">' + sb('onoff', b.on ? 'ON' : 'OFF', { on: b.on, cls: 's-on' }) + sb('bdel', SVGI.trash + ' Delete', { cls: 'sbt warn' }) + '<span class="sw">' + RIGCOL.map(function (c) { return '<button type="button" class="swc" data-dv="bcol" data-a="' + c + '" style="background:' + c + '" aria-label="블록 색 ' + c + '"></button>'; }).join('') + '</span></div>' +
      (DV.ui.pop === 'preset' ? '<div class="s-pop r">' + sb('psave', 'Save') + sb('psavenew', 'Save New Preset') + sb('popclose', 'Cancel') + '<p class="s-note">블록 프리셋 저장은 Rig 저장과 별개 ' + evTag('o', 'S01 4.4.3') + ' ' + evTag('h', 'H-35') + '</p></div>' : '') + '</div>';
  }
  function eqSvg(a, live) {
    // 개념: RBJ biquad magnitude of the four bands plus the low/high band type (Shelf or Cut), 48 kHz.
    var W = 320, Hh = 150, z = a.zoom, pts = [], i;
    for (i = 0; i <= 96; i++) { var f = 20 * Math.pow(1000, i / 96); pts.push([i / 96 * W, Hh / 2 - eqDb(a, f) / z * (Hh / 2 - 8)]); }
    var grid = [100, 1000, 10000].map(function (f) { var xx = Math.log(f / 20) / Math.log(1000) * W; return '<line x1="' + xx + '" x2="' + xx + '" y1="0" y2="' + Hh + '" class="g"/><text x="' + (xx + 3) + '" y="' + (Hh - 4) + '">' + (f >= 1000 ? f / 1000 + 'k' : f) + '</text>'; }).join('');
    var strs = (STRF[DV.tuning || 'E'] || STRF.E).map(function (f, k) { var xx = Math.log(f / 20) / Math.log(1000) * W; return '<line x1="' + xx + '" x2="' + xx + '" y1="' + (Hh / 2 - 6) + '" y2="' + (Hh / 2 + 6) + '" class="str"/>' + (k === 0 ? '<text x="' + (xx + 2) + '" y="12" class="str">6번 줄 ' + f.toFixed(1) + ' Hz</text>' : ''); }).join('');
    var dots = a.bands.map(function (bd, k) { var xx = Math.log(bd.f / 20) / Math.log(1000) * W, yy = Hh / 2 - bd.g / z * (Hh / 2 - 8); return '<circle cx="' + xx.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="' + (DV.ui.band === k ? 9 : 7) + '" class="bd b' + k + (DV.ui.band === k ? ' cur' : '') + '" data-band="' + k + '"/>'; }).join('');
    return '<svg class="eqg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="EQ 응답 곡선 (개념)"' + (live ? ' data-eqsvg="1"' : '') + '>' + grid + '<line x1="0" x2="' + W + '" y1="' + Hh / 2 + '" y2="' + Hh / 2 + '" class="z"/>' + strs +
      '<path d="M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L') + '" class="cv"/>' + (a.eq ? dots : '') + '</svg>';
  }
  var STRF = { E: [82.41, 110, 146.83, 196, 246.94, 329.63], D: [73.42, 110, 146.83, 196, 246.94, 329.63], Eb: [77.78, 103.83, 138.59, 185, 233.08, 311.13] };
  function biq(type, f0, g, q) {
    var fs = 48000, A = Math.pow(10, g / 40), w = 2 * Math.PI * f0 / fs, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * q), b0, b1, b2, a0, a1, a2, sa = 2 * Math.sqrt(A) * al;
    if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; }
    else if (type === 'ls') { b0 = A * ((A + 1) - (A - 1) * cw + sa); b1 = 2 * A * ((A - 1) - (A + 1) * cw); b2 = A * ((A + 1) - (A - 1) * cw - sa); a0 = (A + 1) + (A - 1) * cw + sa; a1 = -2 * ((A - 1) + (A + 1) * cw); a2 = (A + 1) + (A - 1) * cw - sa; }
    else if (type === 'hs') { b0 = A * ((A + 1) + (A - 1) * cw + sa); b1 = -2 * A * ((A - 1) + (A + 1) * cw); b2 = A * ((A + 1) + (A - 1) * cw - sa); a0 = (A + 1) - (A - 1) * cw + sa; a1 = 2 * ((A - 1) - (A + 1) * cw); a2 = (A + 1) - (A - 1) * cw - sa; }
    else if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  function bqDb(c, f) {
    var w = 2 * Math.PI * f / 48000, cr = Math.cos(w), ci = -Math.sin(w), c2r = Math.cos(2 * w), c2i = -Math.sin(2 * w);
    var nr = c[0] + c[1] * cr + c[2] * c2r, ni = c[1] * ci + c[2] * c2i, dr = 1 + c[3] * cr + c[4] * c2r, di = c[3] * ci + c[4] * c2i;
    return 10 * Math.log(Math.max(1e-12, (nr * nr + ni * ni) / (dr * dr + di * di))) / Math.LN10;
  }
  // Quality 0..100: the manual says a higher Quality is a wider band (H-05 checks the direction); width 0.3..3 octaves.
  function qOf(qp) { var bw = 0.3 + 2.7 * qp / 100, t = Math.pow(2, bw); return Math.sqrt(t) / (t - 1); }
  function eqDb(a, f) {
    if (!a.eq) return 0;
    var s = a.lvl || 0;
    a.bands.forEach(function (bd, k) {
      var type = 'peak';
      if (k === 0) type = a.lo === 'Cut' ? 'hp' : 'ls';
      if (k === 3) type = a.hi === 'Cut' ? 'lp' : 'hs';
      s += bqDb(biq(type, bd.f, type === 'hp' || type === 'lp' ? 0 : bd.g, type === 'peak' ? qOf(bd.q) : 0.707), f);
    });
    return Math.max(-30, Math.min(30, s));
  }
  function scrAdv() {
    var b = slotAt(DV.ui.blk);
    if (!b) { DV.ui.scr = 'main'; return scrMain(); }
    var a = b.adv, k = DV.ui.band, bd = a.bands[k], BN = ['Low', 'Low Mid', 'High Mid', 'High'];
    return shead('Advanced · ' + esc(bname(b))) + '<div class="s-body">' +
      '<div class="fds two">' + fader('ig', 0, 'Input Gain', a.ig, -12, 12, 0.5, 'dB') + fader('og', 0, 'Output Gain', a.og, -12, 12, 0.5, 'dB') + '</div>' +
      '<div class="s-eqh">' + sb('eqon', 'EQ ' + (a.eq ? 'On' : 'Off'), { on: a.eq }) + '<span class="fl">Low</span>' + sseg('lohi', 'lo', ['Shelf', 'Cut'], a.lo) + '<span class="fl">High</span>' + sseg('lohi', 'hi', ['Shelf', 'Cut'], a.hi) + sseg('zoom', '', ['12', '24'], String(a.zoom)) + '</div>' +
      '<div class="eqbox" id="dveq">' + eqSvg(a, true) + '</div>' +
      '<p class="s-note">점 끌기 또는 값 입력 · 표준 바이쿼드 곡선 ' + evTag('c') + ' · Quality 높을수록 넓게 ' + evTag('h', 'H-05') + '</p>' +
      '<div class="s-eqh">' + BN.map(function (n, j) { return sb('band', n, { a: j, on: j === k, cls: 'sbt bandb b' + j }); }).join('') + '</div>' +
      '<div class="fds">' + fader('bf', k, 'Frequency', bd.f, 20, 20000, 1, 'Hz') + fader('bg', k, 'Gain', bd.g, -a.zoom, a.zoom, 0.5, 'dB') + fader('bq', k, 'Quality', bd.q, 0, 100, 1, '') +
      fader('lvl', 0, 'Level', a.lvl, -12, 12, 0.5, 'dB') + fader('bmix', 0, 'Block Mix', a.mix, 0, 100, 1, '%') + '<div class="fd"><span class="fl">Phase Invert</span>' + sb('inv', a.inv ? 'On' : 'Off', { on: a.inv }) + '</div></div>' +
      (a.extra && a.extra.length ? '<p class="s-note">모형 밖 설계값 (보관): ' + esc(a.extra.map(function (x) { return x.key + ' ' + fv(x.value); }).join(', ')) + '</p>' : '') +
      '<p class="s-note">Input/Output Gain ±12 dB · Block Mix · Phase Invert · 4밴드 EQ · Zoom 12/24 dB ' + evTag('o', 'S01 4.4.1') + '</p></div>';
  }
  function scrHW() {
    var x = DV.cur, bk = DV.ui.hwBank, e = x.exp, es = DV.ui.expEdit, n = EXPN[e.mode] || 1;
    var bankable = DV.g.fs2 === 'Bank A/B' || DV.g.fs3 === 'Bank A/B';
    var boxes = [0, 1, 2].map(function (j) {
      var a = x.fs[bk][j], b = a.t === 'block' ? byU(a.u) : null;
      var what = a.t === 'none' ? '빈 칸' : (a.t === 'scene' ? 'Scene' : (b ? b.name : ({ tempo: 'Tempo', dbl: 'Doubling: A <Switch> B', path: 'Path Mix: A <Switch> B', prev: 'Prev Rig', next: 'Next Rig' }[a.t] || a.t)));
      return '<div class="hwb">' + sb('fsbox', '<span class="s-fsn">FS' + (j + 1) + '</span><b>' + esc(what) + '</b>' + (a.label ? '<span>' + esc(a.label) + '</span>' : ''), { a: j, cls: 'hwbox' + (DV.ui.pick && DV.ui.pick.fs === j ? ' on' : ''), lab: 'FS' + (j + 1) + ' 할당: ' + what }) +
        sb('fsmode', a.t === 'scene' ? 'Scene' : a.mode, { a: j, dis: a.t === 'none', lab: 'FS' + (j + 1) + ' Latch/Momnt/Scene' }) + (a.t === 'scene' ? sb('scedit', 'Edit', { a: j }) : '') + '</div>';
    }).join('');
    var eb = [0, 1, 2, 3].map(function (j) {
      var t = e[es].t[j], b = t ? byU(t.u) : null, act = j < n;
      return '<div class="hwe' + (act ? '' : ' dim') + '">' + sb('expbox', t ? esc((b ? b.name : '?') + ' · ' + t.param) : (act ? '+ ASSIGN' : '—'), { a: j, dis: !act, cls: 'hwbox', lab: '페달 ' + es + ' 칸 ' + (j + 1) + (act ? '' : ' (이 모드에서 안 씀)') }) +
        (t && act && DV.ui.rng ? sb('rngsel', 'Heel ' + t.heel + '%', { a: j, b: 'heel', on: !!(DV.ui.rsel && DV.ui.rsel.i === j && DV.ui.rsel.end === 'heel') }) + sb('rngsel', 'Toe ' + t.toe + '%', { a: j, b: 'toe', on: !!(DV.ui.rsel && DV.ui.rsel.i === j && DV.ui.rsel.end === 'toe') }) : '') +
        (t && act && !DV.ui.rng ? '<span class="hw-rng">' + t.heel + '→' + t.toe + ' %</span>' + sb('expdel', '×', { a: j, cls: 'sbt sq', lab: '할당 지우기' }) : '') +
        (t && act ? '<span class="rngbar' + (t.heel > t.toe ? ' rev' : '') + '" aria-hidden="true"><b style="left:' + Math.min(t.heel, t.toe) + '%;width:' + Math.max(2, Math.abs(t.toe - t.heel)) + '%"></b>' + (es === DV.expSide ? '<i style="left:' + Math.round(tval(t, DV.expPos).pct) + '%"></i>' : '') + '</span>' : '') + '</div>';
    }).join('');
    var auto = e.mode === 'Auto-Engage' ? '<div class="fd"><span class="fl">Off Pos</span><span class="fdr">' + sseg('offpos', es, ['Toe Up', 'Toe Down', 'Stop'], e[es].off) + '</span></div>' + fader('offdly', es, 'Off Delay', e[es].delay, 0, 5000, 50, 'ms') : '';
    return shead('Hardware Assign', '') + '<div class="s-body hw">' +
      '<div class="hwl"><div class="sw">' + RIGCOL.map(function (c) { return '<button type="button" class="swc' + (x.col === c ? ' on' : '') + '" data-dv="rigcol" data-a="' + c + '" style="background:' + c + '" aria-label="Rig 색 ' + c + '"></button>'; }).join('') + '</div>' +
      '<div class="fd"><span class="fl">Tempo</span><span class="fdr">' + sseg('tmode', '', ['Current', 'Fixed'], x.tempo.mode) + (x.tempo.mode === 'Fixed' ? '<span class="stp">' + sb('bpm', '−', { a: -1, cls: 'sbt sq', lab: 'BPM 내리기' }) + '<b class="fo">' + x.tempo.bpm + '</b>' + sb('bpm', '+', { a: 1, cls: 'sbt sq', lab: 'BPM 올리기' }) + '</span>' : '<span class="s-note">마지막 템포 또는 탭 3~8번</span>') + '</span></div>' +
      '<div class="fd"><span class="fl">MIDI PROG</span><b class="fo">' + x.prog + '</b></div>' +
      '<div class="s-eqh">' + sb('hwbank', 'Bank A', { a: 'A', on: bk === 'A' }) + sb('hwbank', 'Bank B', { a: 'B', on: bk === 'B', dis: !bankable }) + '</div>' +
      (bankable ? '' : '<p class="s-note">Bank B: FS2·FS3 길게 = Bank A/B일 때만 ' + evTag('o', 'S01 4.19.1') + '</p>') +
      '<div class="hwfs">' + boxes + '</div>' +
      (x.fs[bk].some(function (a) { return a.t === 'block' && a.mode === 'Momnt'; }) ? '<p class="s-note">Momnt 스위치: 기본 Hold 기능 꺼짐 (예: FS2 Looper) ' + evTag('o', 'S01 4.6.1') + '</p>' : '') + '</div>' +
      '<div class="hwr"><div class="s-eqh"><span class="fl">EXP</span>' + sb('expedit', 'A', { a: 'A', on: es === 'A', lab: '페달 A 편집' }) + sb('expedit', 'B', { a: 'B', on: es === 'B', lab: '페달 B 편집' }) + sb('expmode', 'MODE: ' + e.mode, { lab: 'MODE (Classic/Advanced/Auto-Engage)' }) + sb('exprng', 'RANGE', { on: !!DV.ui.rng, lab: 'RANGE 켜기/끄기' }) + '</div>' +
      (DV.ui.rng ? '<p class="s-note">RANGE: Heel·Toe 값 탭 → 엔코더 (전체 범위의 %) ' + evTag('o', 'S01 4.6.3') + (DV.ui.rsel ? ' ' + sb('rngadj', '−5', { a: -5, cls: 'sbt sq', lab: '5 % 내리기' }) + sb('rngadj', '+5', { a: 5, cls: 'sbt sq', lab: '5 % 올리기' }) : '') + '</p>' : '') +
      '<p class="s-note">편집 페달 ' + es + ' · 사용 페달 ' + DV.expSide + ' (토 스위치) · ' + e.mode + ' 한 쪽 ' + n + '개 · 막대 Heel→Toe' + (es === DV.expSide ? ' · 점 현재 ' + DV.expPos + ' %' : '') + ' ' + evTag('o', 'S01 4.6.3') + '</p>' +
      '<div class="hwexp">' + eb + '</div>' + auto + '</div>' + pickPanel() + '</div>';
  }
  function pickPanel() {
    var p = DV.ui.pick;
    if (!p) return '';
    var x = DV.cur, rows = '';
    if (p.fs !== undefined) {
      if (!p.u) {
        rows = x.slots.map(function (b) { return b ? sb('pickb', esc(b.name + (b.model ? ' · ' + bname(b) : '')), { a: b.u, cls: 'sbt ln' }) : ''; }).join('') +
          '<span class="s-cat">Signal Chain</span>' + sb('pickf', 'Doubling: A &lt;Switch&gt; B', { a: 'dbl', cls: 'sbt ln' }) + (pathOf().split ? sb('pickf', 'Path Mix: A &lt;Switch&gt; B', { a: 'path', cls: 'sbt ln' }) : '') +
          '<span class="s-cat">기타</span>' + sb('pickf', 'Tempo', { a: 'tempo', cls: 'sbt ln' }) + sb('pickf', 'Prev Rig', { a: 'prev', cls: 'sbt ln' }) + sb('pickf', 'Next Rig', { a: 'next', cls: 'sbt ln' }) + sb('pickf', 'Scene (새 Scene)', { a: 'scene', cls: 'sbt ln' }) + sb('pickf', 'Unassigned', { a: 'none', cls: 'sbt ln warn' });
      } else rows = sb('pickp', 'On (켜기/끄기)', { a: 'On', cls: 'sbt ln' });
      return '<div class="s-pick"><b>FS' + (p.fs + 1) + ' ' + (p.u ? '파라미터' : '블록 또는 기능') + '</b>' + rows + sb('pickx', '닫기', { cls: 'sbt' }) + '</div>';
    }
    if (!p.u) rows = x.slots.map(function (b) { return b ? sb('pickb', esc(b.name), { a: b.u, cls: 'sbt ln' }) : ''; }).join('');
    else { var b = byU(p.u); rows = (b ? b.p : []).filter(function (q) { return typeof q.v === 'number' || q.r; }).map(function (q) { return sb('pickp', esc(q.l), { a: q.k, cls: 'sbt ln' }); }).join('') + (b && b.k === 'volume' ? '' : '') + sb('pickp', 'Mix > A &lt;Crossfade&gt; B', { a: 'Crossfade', cls: 'sbt ln', dis: !pathOf().split }); }
    return '<div class="s-pick"><b>페달 ' + DV.ui.expEdit + ' 칸 ' + (p.exp + 1) + ' ' + (p.u ? '파라미터' : '블록') + '</b>' + (rows || '<span class="s-note">할당할 파라미터 없음</span>') + sb('pickx', '닫기', { cls: 'sbt' }) + '</div>';
  }
  function scrScene() {
    var sc = sceneOf(DV.ui.scene);
    if (!sc) { DV.ui.scr = 'hw'; return scrHW(); }
    var two = DV.ui.sst2 && sc.two, use = two ? sc.two : sc, SN = { O: 'On', X: 'Off', '-': 'No Change' };
    var rows = DV.cur.slots.map(function (b) {
      if (!b) return '';
      var s = use.st[b.u] || '-';
      return '<div class="scr-row"><span class="kd" style="--kc:' + KCOL[b.k] + '"></span><span class="grow">' + esc(b.name) + '</span>' + sb('scst', SN[s], { a: b.u, cls: 'sbt st-' + (s === '-' ? 'n' : s), lab: b.name + ' ' + SN[s] }) + '</div>';
    }).join('');
    return shead('Scene Editor · ' + esc(sc.name), sb('sctwo', sc.two ? (two ? '상태 2' : '상태 1') + ' ⇄' : '+ 상태 2', { on: !!two, lab: 'Switch State 2' })) + '<div class="s-body">' +
      '<p class="s-sub">' + (sc.two ? 'Switch State ' + (two ? 2 : 1) + ' 편집 중 · 같은 스위치를 다시 누르면 두 상태를 오감 ' : 'Switch State 1 · + 로 상태 2 추가 ') + evTag('o', 'S01 4.6.2') + '</p>' +
      '<div class="scr-list">' + rows + '</div>' +
      '<div class="fd"><span class="fl">Doubling Switch</span>' + sseg('scdbl', '', ['A', 'B', 'No Change'], use.dbl || 'No Change') + '</div>' +
      '<div class="fd"><span class="fl">Path Switch</span>' + sseg('scpath', '', ['A', 'B', 'No Change'], use.path || 'No Change') + (pathOf().split ? '' : '<span class="s-note">분할 경로에서만 의미</span>') + '</div>' +
      '<div class="sw">' + RIGCOL.map(function (c) { return '<button type="button" class="swc' + (use.col === c ? ' on' : '') + '" data-dv="sccol" data-a="' + c + '" style="background:' + c + '" aria-label="Scene LED 색 ' + c + '"></button>'; }).join('') + '</div>' +
      '<p class="s-note">블록 Preset·MIDI Out 생략 · Preset 바꾸는 Scene의 * 표시 ' + evTag('h', 'H-28') + '</p></div>';
  }
  function scrIO(kind) {
    var x = DV.cur, io = x.io, m = x.mix;
    if (kind === 'in') return shead('Input Settings', sb('inlock', SVGI.lock + (io.lock ? ' 전역' : ' Rig별'), { on: io.lock, lab: '입력 설정 잠금 (전역 입력)' })) + '<div class="s-body"><div class="fds">' +
      fader('io', 'gain', 'Input Gain', io.gain, -60, 12, 0.5, 'dB') + fader('io', 'thr', 'Gate Thrsh', io.thr, -120, 0, 1, 'dB') + fader('io', 'gate', 'Gate', io.gate, 1, 3000, 1, 'ms') + fader('io', 'nf', 'Noise Filt', io.nf, -120, -60, 1, 'dB') + '</div>' +
      '<p class="s-note">입력 미터: 조절 전 신호 · 흰 선 Gate Thrsh · 잠금(빨강) = 모든 Rig 공통 ' + evTag('o', 'S01 4.4.2') + '</p></div>';
    if (kind === 'out') return shead('Output Settings') + '<div class="s-body"><div class="fds">' + fader('io', 'vol', 'Rig Vol', io.vol, -60, 36, 0.5, 'dB') + fader('io', 'width', 'Rig Width', io.width, 0, 100, 1, '%') + '</div>' +
      '<p class="s-note">Rig Width 0 % = 모노 ' + evTag('o', 'S01 4.3.3') + ' · 지금: ' + stLabel(isStereo()) + ' (' + esc(isStereo().why) + ')</p></div>';
    return shead('Mix Settings') + '<div class="s-body"><div class="fds">' + fader('mx', 'xf', 'Crossfade A/B', m.xf, -100, 100, 1, '') + fader('mx', 'la', 'Level A', m.la, -60, 12, 0.5, 'dB') + fader('mx', 'lb', 'Level B', m.lb, -60, 12, 0.5, 'dB') +
      fader('mx', 'pa', 'Pan A', m.pa, -100, 100, 1, '%') + fader('mx', 'pb', 'Pan B', m.pb, -100, 100, 1, '%') + fader('mx', 'dly', 'Delay', m.dly, -30000, 30000, 10, 'μs') + '</div>' +
      '<div id="dvmixviz">' + mixViz() + '</div><p class="s-note">Delay 음수 = A 지연 ' + evTag('o', 'S01 4.4.2') + '</p></div>';
  }
  function mixViz() {
    var m = DV.cur.mix, d = Math.abs(m.dly) / 1e6;
    var notch = d > 0 ? 1 / (2 * d) : 0;
    return '<p class="s-sub">A ' + fmtv(m.la, 'dB') + ' · B ' + fmtv(m.lb, 'dB') + ' · ' + (m.dly === 0 ? '두 경로 시간차 없음' : (m.dly < 0 ? 'A' : 'B') + '가 ' + Math.abs(m.dly) + ' μs 늦음 → 두 경로를 섞으면 ' + Math.round(notch) + ' Hz부터 홀수 배수에서 소리가 패임 (콤 필터) ') + evTag('c') + '</p>';
  }
  function scrMenu() {
    var it = [['global', 'Global Settings', 'S01 4.19'], ['tuner', 'Tuner', 'S01 4.13'], ['looper', 'Looper', 'S01 4.11'], ['list', 'Rig·Setlist 목록', 'S01 4.9'], ['drums', 'Drum Machine', 'S01 4.10'], ['practice', 'Practice Tool', 'S01 4.14'], ['hf', 'Hands-Free', 'S01 4.7'], ['lockscr', 'Lock Screen', 'S01 4.16']];
    return shead('Menu') + '<div class="s-body"><div class="s-grid">' + it.map(function (t) { return sb('menugo', esc(t[1]), { a: t[0], cls: 'mt' }); }).join('') + '</div>' +
      '<p class="s-note">Drum Machine·Practice Tool·Hands-Free: 열기·나가기만 ' + evTag('c') + '</p></div>';
  }
  function scrGlobal() {
    var g = DV.g, conf = D.rigs.filter(function (r) { var f = r.footswitch || {}; return (f.function && f.function !== g.fn) || (f.fs2Hold && f.fs2Hold !== g.fs2) || (f.fs3Hold && f.fs3Hold !== g.fs3); });
    return shead('Global Settings') + '<div class="s-body"><p class="s-sub">기기 전체 설정 (모든 Rig 공통) ' + evTag('o', 'S01 4.19.1') + '</p>' +
      '<div class="fd"><span class="fl">Footswitch Function</span>' + sseg('gset', 'fn', ['On Release', 'On Press'], g.fn) + '</div>' +
      (g.fn === 'On Press' ? '<p class="s-note">On Press: Hold 기능 불가 ' + evTag('o', 'S01 4.19.1') + ' · 범위 ' + evTag('h', 'H-23') + '</p>' : '') +
      '<div class="fd"><span class="fl">Assign Looper Footswitch (FS2 길게)</span>' + sseg('gset', 'fs2', ['Looper', 'Bank A/B', 'Drum Machine', 'Practice Tool'], g.fs2) + '</div>' +
      '<div class="fd"><span class="fl">Assign Tuner Footswitch (FS3 길게)</span>' + sseg('gset', 'fs3', ['Tuner', 'Bank A/B', 'Drum Machine', 'Practice Tool'], g.fs3) + '</div>' +
      '<div class="fd"><span class="fl">Confirm Unsaved</span>' + sseg('gset', 'confirm', ['On', 'Off'], g.confirm ? 'On' : 'Off') + '</div>' +
      '<div class="fd"><span class="fl">Expression · Engage Tuner when Vol. is at 0%</span>' + sseg('gset', 'tuner0', ['Off', 'On'], g.tuner0 ? 'On' : 'Off') + '</div>' +
      (conf.length ? '<div class="s-warn"><b>설계와 다른 Rig ' + conf.length + '개</b> · 전역 설정 차이로 같은 셋리스트 사용 불가: ' + conf.map(function (r) { var f = r.footswitch || {}; return esc(r.title) + ' (' + esc([f.function, f.fs2Hold && 'FS2 ' + f.fs2Hold, f.fs3Hold && 'FS3 ' + f.fs3Hold].filter(Boolean).join(', ')) + ')'; }).join(', ') + ' ' + evTag('d') + '</div>' : '<p class="s-note">모든 Rig 설계 = 현재 전역 설정 ' + evTag('d') + '</p>') + '</div>';
  }
  function scrList() {
    var lt = DV.ui.lt, q = DV.ui.q.toLowerCase(), body = '';
    if (lt === 'sets' && DV.ui.set !== null) {
      var S = DV.sets[DV.ui.set];
      body = '<p class="s-sub">' + esc(S.name) + ' · ' + S.rigs.length + '칸 (중복 포함) · 셋리스트에서 빼기 (Rig 유지) ' + evTag('o', 'S01 4.9') + '</p>' +
        S.rigs.map(function (id, j) { return '<div class="lr">' + (id === null ? '<span class="sbt ln dim">[Empty] · Rig·Hybrid 모드에서 스위치 꺼짐</span>' : sb('lload', '<i class="dot" style="background:' + rigCol(id) + '"></i>' + esc(rigName(id)), { a: id, cls: 'sbt ln' + (id === DV.cur.id ? ' on' : '') })) + sb('setrm', '×', { a: j, cls: 'sbt sq', lab: '셋리스트에서 빼기' }) + '</div>'; }).join('') + sb('setback', '← 셋리스트들', { cls: 'sbt' });
    } else if (lt === 'sets') {
      body = DV.sets.map(function (S, j) { return sb('setopen', esc(S.name) + ' <span>' + S.rigs.length + '</span>', { a: j, cls: 'sbt ln' + (DV.list === j ? ' on' : '') }); }).join('') + '<p class="s-note">셋리스트 탭 = 첫 Rig 로드 · 개수는 중복 포함 ' + evTag('o', 'S01 4.9') + '</p>';
    } else {
      var ids = q ? sPick(DV.rigs, function (id) { return id + ' ' + rigName(id) + ' ' + (RIG[id] ? RIG[id].title + ' ' + RIG[id].artist : ''); }, q) : DV.rigs.slice();
      if (DV.ui.sort === 'az') ids.sort(function (a, b) { return rigName(a).localeCompare(rigName(b)); });
      if (DV.ui.sort === 'za') ids.sort(function (a, b) { return rigName(b).localeCompare(rigName(a)); });
      if (DV.ui.sort === 'col') ids.sort(function (a, b) { return RIGCOL.indexOf(rigCol(a)) - RIGCOL.indexOf(rigCol(b)); });
      body = '<div class="lsrch"><input type="search" id="dvq" value="' + esc(DV.ui.q) + '" placeholder="Rig 검색" aria-label="Rig 검색">' + sseg('lsort', '', ['목록순', 'A–Z', 'Z–A', 'Color'], { list: '목록순', az: 'A–Z', za: 'Z–A', col: 'Color' }[DV.ui.sort]) + '</div>' +
        '<details class="s-xio"><summary>가상 Rig 내보내기 · 가져오기 · 되돌리기</summary><p class="s-note">지금 Rig(' + esc(DV.cur.name) + ') 가상 기기 상태 JSON (기기 .rig 파일 아님)</p>' +
        '<textarea id="dvxio" aria-label="가상 Rig JSON">' + esc(JSON.stringify({ app: 'flexrig-dev', schema: 'flexrig-dev-rig/1', rig: DV.cur })) + '</textarea><div class="s-eqh">' + sb('dvimp', '붙여 넣은 Rig 가져오기') + sb('devwipe', DV.ui.wipeArm ? '한 번 더: 모두 설계값으로' : '가상 Rig 모두 설계값으로', { cls: 'sbt warn' }) + '</div></details>' +
        (ids.length ? '' : '<p class="s-note">맞는 Rig 없음</p>') + ids.map(function (id) { var f = RIG[id] && RIG[id].footswitch, warn = f && f.function && f.function !== DV.g.fn ? ' <span class="s-warnt">설계: ' + esc(f.function) + '</span>' : ''; return '<div class="lr">' + sb('lload', '<i class="dot" style="background:' + rigCol(id) + '"></i>' + esc(rigName(id)) + warn, { a: id, cls: 'sbt ln' + (id === DV.cur.id ? ' on' : '') }) + sb('ldel', SVGI.trash, { a: id, cls: 's-ic', lab: rigName(id) + ' 삭제' }) + '</div>'; }).join('');
    }
    return shead('Rigs', '') + '<div class="s-body"><div class="s-eqh">' + sb('ltab', 'All Rigs', { a: 'all', on: lt === 'all' }) + sb('ltab', 'Setlists', { a: 'sets', on: lt === 'sets' }) + '</div>' + body + '</div>';
  }
  function scrAdd() {
    var sec = DV.ui.addSec;
    var SEC = {}; D.models.forEach(function (m) { var s = m.s.split('(')[0].trim(); (SEC[s] = SEC[s] || []).push(m); });
    if (!sec) return shead('블록 추가 · ' + (DV.ui.addAt + 1) + '번 칸') + '<div class="s-body"><p class="s-sub">① 종류 → ② 모델 → ③ 프리셋(Default) ' + evTag('o', 'S01 4.1.2') + '</p><div class="s-grid">' +
      Object.keys(SEC).map(function (s) { return sb('addsec', esc(s.toLowerCase()) + ' <span>' + SEC[s].length + '</span>', { a: s, cls: 'mt' }); }).join('') + '</div></div>';
    return shead(esc(sec.toLowerCase())) + '<div class="s-body">' + (SEC[sec] || []).slice(0, 80).map(function (m) { return sb('addmodel', esc(m.n) + (m.i ? ' <span>' + esc(m.i) + '</span>' : ''), { a: m.n, cls: 'sbt ln' }); }).join('') + '</div>';
  }
  function tunerViz() {
    var t = DV.tuner, c = t.cents, flat = c < -2, sharp = c > 2, f = (STRF.E[6 - t.str] || 82.41) * Math.pow(2, c / 1200) * t.ref / 440, NOTE = ['E', 'A', 'D', 'G', 'B', 'E'][6 - t.str];
    return '<div class="s-tunn"><i class="ar r' + (flat ? ' on' : '') + '" aria-hidden="true">▶</i><b>' + NOTE + '</b><i class="ar l' + (sharp ? ' on' : '') + '" aria-hidden="true">◀</i></div>' +
      '<div class="s-tunm"><span style="left:' + (50 + c) + '%"></span></div><p class="s-tunc">' + (c > 0 ? '+' : '') + c + ' cent · ' + f.toFixed(2) + ' Hz ' + (flat ? '(낮음 · 오른쪽 화살표)' : sharp ? '(높음 · 왼쪽 화살표)' : '(맞음 · 두 화살표)') + '</p>';
  }
  function scrTuner() {
    var t = DV.tuner;
    return '<div class="s-tun"><div class="s-tunr"><span>Reference ' + t.ref + ' Hz</span><span>Range ' + t.range + '</span><span>Tempo ' + DV.tempo + '</span><span class="' + (t.mute ? 'm on' : 'm') + '">' + (t.mute ? 'MUTE' : 'DRY') + '</span></div>' +
      '<div id="dvtunv">' + tunerViz() + '</div>' +
      '<div class="s-eqh">' + [6, 5, 4, 3, 2, 1].map(function (s) { return sb('tstr', s + '번', { a: s, on: t.str === s }); }).join('') + '</div>' +
      '<div class="fds">' + fader('tc', 0, '연주한 음의 어긋남 (모형 입력)', t.cents, -50, 50, 1, 'cent') + '</div>' + sb('tunexit', 'Exit', { cls: 'sbt' }) + ' <span class="s-note">FS1 Mute · FS2 Tempo · FS3 Exit · 엔코더 = Reference ' + evTag('o', 'S01 4.13') + '</span></div>';
  }
  function scrLooper() {
    var L = DV.looper, ST = { ready: 'READY', rec: 'RECORDING', play: 'PLAYING', dub: 'OVERDUBBING', stop: 'STOPPED' };
    return '<div class="s-loop"><div class="s-loopn"><span>NEW LOOP.WAV</span><span>' + esc(DV.cur.name) + '</span></div><div class="s-loopbar' + (L.st === 'play' || L.st === 'dub' || L.st === 'rec' ? ' run' : '') + '"><i></i></div>' +
      '<div class="s-loopst"><span>00:00.0</span><b class="' + L.st + '">' + ST[L.st] + '</b><span>' + (L.layers ? 'x' + L.len : '—') + '</span></div>' +
      '<div class="s-loopg"><span>Layers <b>' + L.layers + '</b></span><span>Speed <b>x1</b></span><span>Length <b>x' + L.len + '</b></span><span>Playback <b>Normal</b></span><span>Mix <b>50%</b></span><span>Source <b>Post</b></span></div>' +
      '<p class="s-note">루프 5분 · 오버덥 합계 20분 · 레이어 50개 · FS3 More… · FS3 길게 나가기(재생 계속) ' + evTag('o', 'S01 4.11') + '</p>' + sb('loopexit', 'Exit (길게 누른 것으로)', { cls: 'sbt' }) + '</div>';
  }
  function scrOverlay() {
    var o = overlay();
    if (o === 'mode') {
      var p = DV.ui.mode;
      return '<div class="s-ovl"><b>풋스위치 모드' + (p === 2 ? ' (2/2)' : ' (1/2)') + '</b><p>' + (p === 1 ? 'FS1 Stomp (길게 HANDS-FREE) · FS2 Rig (길게 SETLIST) · FS3 다음 묶음' : 'FS1 Hybrid (길게 (UN)LOCK) · FS2 DRUMS (길게 PRACTICE) · FS3 첫 묶음') + '</p><p class="s-note">지금 모드: ' + DV.mode + ' ' + evTag('o', 'S01 4.5') + '</p>' + sb('modeexit', '닫기', { cls: 'sbt' }) + '</div>';
    }
    if (o === 'hf') return '<div class="s-ovl"><b>Hands-Free</b><p>풋스위치로 화면 조작 · 들어가기·나가기만 표시 · 나가기 FS3 길게 ' + evTag('o', 'S01 4.7') + '</p>' + sb('hfexit', 'Exit', { cls: 'sbt' }) + '</div>';
    if (o === 'info') return '<div class="s-ovl"><b>' + esc(DV.ui.info) + '</b><p>화면 생략 ' + evTag('c') + ' · 나가기 FS3 길게 ' + evTag('o', DV.ui.info === 'Practice Tool' ? 'S01 4.14' : 'S01 4.10') + '</p>' + sb('infoexit', 'Exit', { cls: 'sbt' }) + '</div>';
    if (o === 'dlg') {
      var d = DV.ui.dlg;
      if (d.t === 'unsaved') return '<div class="s-ovl dlg" role="alertdialog" aria-label="저장 안 된 변경"><b>' + esc(DV.cur.name) + ' 에 저장 안 된 변경(*)</b><p>' + esc(rigName(d.to)) + ' 로드 전 선택 ' + evTag('o', 'S01 4.3.4') + '</p><div class="s-eqh">' + sb('dlg', 'Cancel', { a: 'cancel' }) + sb('dlg', 'Save New Rig', { a: 'new' }) + sb('dlg', 'Save', { a: 'save' }) + sb('dlg', 'Discard', { a: 'discard', cls: 'sbt warn' }) + '</div></div>';
      if (d.t === 'delete') return '<div class="s-ovl dlg" role="alertdialog" aria-label="Rig 삭제"><b>' + esc(rigName(d.id)) + ' 삭제?</b><p>FS3 = Delete · FS2 = Cancel ' + evTag('o', 'S01 4.3.6') + '</p><div class="s-eqh">' + sb('dlg', 'Cancel', { a: 'cancel' }) + sb('dlg', 'Delete', { a: 'del', cls: 'sbt warn' }) + '</div></div>';
      if (d.t === 'rename') return '<div class="s-ovl dlg"><b>이름 바꾸기</b><input id="dvren" value="' + esc(DV.cur.name) + '" maxlength="24" aria-label="새 Rig 이름"><div class="s-eqh">' + sb('dlg', 'Cancel', { a: 'cancel' }) + sb('renok', 'Rename') + '</div></div>';
    }
    return '';
  }
  function scrHtml() {
    if (DV.lock && !overlay()) return '<div class="s-lock"><b>' + esc(DV.cur.name) + '</b><span>' + (DV.scene ? 'Scene ' + esc(DV.scene) : '') + '</span><p>Lock Screen · 터치 막힘 · 풀기 FS1 길게 → FS3 → FS1 길게 ' + evTag('o', 'S01 4.16') + '</p></div>' + fsStrip();
    var o = overlay(), s = DV.ui.scr, body;
    if (o === 'tuner') body = scrTuner();
    else if (o === 'looper') body = scrLooper();
    else if (s === 'block') body = scrBlock();
    else if (s === 'adv') body = scrAdv();
    else if (s === 'hw') body = scrHW();
    else if (s === 'scene') body = scrScene();
    else if (s === 'in' || s === 'out' || s === 'mix') body = scrIO(s);
    else if (s === 'menu') body = scrMenu();
    else if (s === 'global') body = scrGlobal();
    else if (s === 'list') body = scrList();
    else if (s === 'add') body = scrAdd();
    else body = scrMain();
    return '<div class="s-main">' + body + '</div>' + (o && o !== 'tuner' && o !== 'looper' ? scrOverlay() : '') + fsStrip();
  }
  // ------------------------------------------------ three views of one state (GPT review D05)
  // 기기 전체 = where things are on the unit; 화면 확대 = the touchscreen large, controls in one flat row;
  // 신호 흐름 = the main screen replaced by a readable graph of the chain (other screens and overlays still
  // show as the touchscreen, so dialogs, menus and the tuner stay operable). REC.ui.dvview keeps the choice.
  var VIEWS = [['dev', '기기 전체'], ['scr', '화면 확대'], ['sig', '신호 흐름']];
  function dvView() { var v = REC.ui.dvview; return v === 'scr' || v === 'sig' ? v : 'dev'; }
  function viewSwitch() {
    return '<div class="vsw" role="group" aria-label="가상 기기 보기">' + VIEWS.map(function (v) { return '<button type="button" data-dv="view" data-a="' + v[0] + '" aria-pressed="' + (dvView() === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>';
  }
  function sigShown() { return dvView() === 'sig' && !overlay() && DV.ui.scr === 'main' && !DV.lock; }
  function scrOrSig() { return sigShown() ? sigHtml() : scrHtml(); }

  // ------------------------------------------------ signal view (D04, 5.3 Signal routing)
  // The chain top to bottom: split and merge, bypassed blocks hollow (the signal passes them), the muted side
  // of a Path Mix grey, what the footswitches and the pedal point at, the blocks the last Scene changed and the
  // ones it left alone (No Change, dotted). Where the sound turns stereo is drawn from the S01 4.3.3 list
  // (개념): the manual gives the rule for the whole rig, not the point inside the chain.
  function sceneUse() { var sc = DV.scene && sceneOf(DV.scene); return sc ? (DV.sst === 2 && sc.two ? sc.two : sc) : null; }
  function stMark(b) {
    if (b.x2) return 'S';
    return /stereo|ping ?pong|wide/i.test(b.name + ' ' + (b.model || '')) ? (b.on ? 'S' : '?') : '';
  }
  function diffNow() { return DV.diff && Date.now() - DV.diff.at < 2600 ? DV.diff : null; }
  function sigNode(i, stTag) {
    var b = slotAt(i), use = sceneUse(), d = diffNow(), tags = [];
    ['A', 'B'].forEach(function (bk) { DV.cur.fs[bk].forEach(function (a, j) { if (a.t === 'block' && a.u === b.u) tags.push('FS' + (j + 1) + (bk === 'B' ? ' Bank B' : '') + ' ' + a.mode); }); });
    expT().forEach(function (t) { if (t.u === b.u) tags.push('페달 ' + DV.expSide + ' → ' + t.param); });
    (DV.held || []).forEach(function (h) { if (h.u === b.u) tags.push('페달 ' + h.side + ' 최대값 유지'); });
    var nc = !!(use && (use.st[b.u] === '-' || use.st[b.u] === undefined));
    var cg = d ? (d.on.indexOf(b.u) >= 0 ? '방금 On' : (d.off.indexOf(b.u) >= 0 ? '방금 Off' : (d.side.indexOf(b.u) >= 0 ? '방금 ' + b.side + ' 쪽' : ''))) : '';
    var sel = DV.ui.sel === i, sub = KNAME[b.k] + (b.model ? ' · ' + bname(b) : '') + (b.x2 ? ' · ' + (b.x2 === 'switch' ? 'A|B ' + b.side : 'X2') : '');
    return '<li class="sg-n ' + (b.on ? 'on' : 'off') + (sel ? ' sel' : '') + (cg ? ' chg' : '') + (nc ? ' nc' : '') + '" style="--kc:' + KCOL[b.k] + '">' +
      '<button type="button" data-dv="signode" data-a="' + i + '" aria-pressed="' + sel + '" aria-label="' + (i + 1) + '번 ' + esc(b.name) + ' ' + (b.on ? '켜짐' : '꺼짐 (신호 통과)') + (cg ? ', ' + cg : '') + (nc ? ', 이 Scene은 No Change' : '') + '">' +
      '<span class="no">' + (i + 1) + '</span><span class="tx"><b>' + esc(b.name) + '</b><span>' + esc(sub) + '</span>' + (tags.length ? '<em>' + esc(tags.join(' · ')) + '</em>' : '') + '</span>' +
      '<span class="st">' + (cg ? '<i class="cg">' + esc(cg) + '</i>' : '') + (nc ? '<i class="ncx">No Change</i>' : '') + '<i class="oo">' + (b.on ? 'ON' : 'OFF') + '</i></span></button>' +
      (stTag ? '<span class="sg-stt">' + stTag + '</span>' : '') + '</li>';
  }
  function sigHtml() {
    var x = DV.cur, p = pathOf(), ol = outLevel(), st = isStereo(), io = x.io, cur = 'M', h = '';
    var nOn = x.slots.filter(function (b) { return b && b.on; }).length, nAll = x.slots.filter(Boolean).length;
    function run(from, to, side) {
      var li = '', i, b, m, tag;
      for (i = from; i < to; i++) {
        b = slotAt(i); if (!b) continue;
        m = stMark(b); tag = '';
        if (m === 'S' && cur !== 'S') { tag = '여기부터 STEREO'; cur = 'S'; } else if (m === '?' && cur === 'M') { tag = 'STEREO?'; cur = '?'; }
        li += sigNode(i, tag);
      }
      var muted = !!(side && DV.pathSw && ((side === 'a' && DV.pathSide === 'B') || (side === 'b' && DV.pathSide === 'A')));
      return '<ol class="sg-run' + (side ? ' ' + side : '') + (muted ? ' mut' : '') + '"' + (side ? ' aria-label="' + (side === 'a' ? '위 줄 경로 A' : '아래 줄 경로 B') + (muted ? ' · Path Mix로 무음' : '') + '"' : '') + '>' +
        (side ? '<li class="sg-lb">' + (side === 'a' ? 'A 위 줄' : 'B 아래 줄') + (muted ? ' · 무음' : '') + '</li>' : '') + (li || '<li class="sg-e">빈 칸 (신호 통과)</li>') + '</ol>';
    }
    h += '<div class="sg-io in"><b>IN</b><span>Guitar Input · Input Gain ' + esc(fmtv(io.gain, 'dB')) + ' · Gate ' + esc(fmtv(io.thr, 'dB')) + '</span></div>';
    if (!p.split) h += run(0, 14);
    else {
      if (p.pre) h += run(0, p.pre);
      var c0 = cur, ha = run(p.pre, p.pre + p.split, 'a'); cur = c0;
      var hb = run(p.pre + p.split, p.pre + 2 * p.split, 'b');
      h += '<div class="sg-fork">' + ha + hb + '</div>';
      h += '<div class="sg-io mix"><b>MIX</b><span>A ' + esc(fmtv(x.mix.la, 'dB')) + ' · B ' + esc(fmtv(x.mix.lb, 'dB')) + (DV.pathSw ? ' · Path ' + DV.pathSide + '만' : '') + '</span>' + (cur !== 'S' ? '<span class="sg-stt">여기부터 STEREO</span>' : '') + '</div>';
      cur = 'S';
      if (p.post) h += run(p.pre + 2 * p.split, 14);
    }
    h += '<div class="sg-io out"><b>OUT</b><span>' + stLabel(st) + ' · Rig Vol ' + esc(fmtv(io.vol, 'dB')) + ' · Rig 출력 ' + ol.v + '% · 듣는 소리 ' + (ol.ear > 0 ? ol.ear + '%' : '<b>무음</b>') + (ol.why || ol.earWhy ? ': ' + esc(ol.why || ol.earWhy) : '') + '</span></div>';
    var i = DV.ui.sel, b = i !== null && i !== undefined ? slotAt(i) : null, det = '';
    if (b) {
      var SN = { O: '●', X: '○', '-': '⋯' };
      det = '<div class="sg-sel"><b>' + (i + 1) + '번 ' + esc(b.name) + '</b><span class="mut"> ' + esc(KNAME[b.k]) + (b.model ? ' · ' + esc(bname(b)) : '') + '</span>' +
        (x.scenes.length ? '<p>Scene별 ' + scOrder(x).map(function (s) { return esc(s.bank + s.pos) + ' ' + SN[s.st[b.u] || '-']; }).join(' · ') + ' <span class="mut">(● On ○ Off ⋯ No Change)</span></p>' : '') +
        '<div class="row">' + sb('onoff', b.on ? 'Off로' : 'On으로', { cls: 'btn sm', lab: b.name + (b.on ? ' 끄기' : ' 켜기') }) + sb('sigopen', '블록 설정 열기', { cls: 'btn sm' }) + '</div></div>';
    }
    return '<div class="sg"><div class="sg-hd"><b>' + esc(p.name) + '</b><span>켜진 블록 ' + nOn + '/' + nAll + (DV.scene ? ' · Scene ' + esc(DV.scene) + (DV.sst === 2 ? ' 상태 2' : '') : '') + '</span></div>' +
      '<div class="sg-g">' + h + '</div>' + det +
      '<p class="sg-lg">● 켜짐 · ○ 꺼짐(신호는 지나감) · 점선 = 이 Scene에서 No Change · 흐르는 선은 방향 표시일 뿐 실제 오디오가 아님 · 블록 탭 = 선택, 두 번 탭 = 설정 ' + evTag('c', 'S01 4.3.3') + '</p>' +
      sceneMatrix() + '</div>' + fsStrip();
  }
  function scOrder(x) { return x.scenes.slice().sort(function (a, c) { var ka = (a.bank || 'Z') + a.pos, kc = (c.bank || 'Z') + c.pos; return ka < kc ? -1 : (ka > kc ? 1 : 0); }); }
  function sceneMatrix() {
    var x = DV.cur, scs = scOrder(x), rows = [], SN = { O: ['●', 'On'], X: ['○', 'Off'], '-': ['⋯', 'No Change'] };
    if (!scs.length) return '';
    x.slots.forEach(function (b) { if (b) rows.push(b); });
    var two = scs.filter(function (s) { return s.two; }).map(function (s) { return s.name; });
    return '<details class="sg-mx"' + (DV.ui.mxOpen ? ' open' : '') + '><summary>Scene 전환표 (블록 × Scene)</summary><div class="tblwrap"><table class="tbl mx"><thead><tr><th>블록</th>' +
      scs.map(function (s) { return '<th class="' + (s.name === DV.scene ? 'cur' : '') + '" title="' + esc(s.name) + '">' + esc(s.bank + s.pos) + (s.name === x.saved ? '<small>저장</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (b) { return '<tr><th>' + esc(b.name) + '</th>' + scs.map(function (s) { var v = s.st[b.u] || '-'; return '<td class="v' + (v === '-' ? 'n' : v) + (s.name === DV.scene ? ' cur' : '') + '" aria-label="' + esc(s.name + ' ' + b.name + ' ' + SN[v][1]) + '">' + SN[v][0] + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="small mut">● On · ○ Off · ⋯ No Change (직전 상태 유지)' + (two.length ? ' · 상태 2가 있는 Scene: ' + esc(two.join(', ')) : '') + ' ' + evTag('o', 'S01 4.6.2') + '</p></details>';
  }

  // ------------------------------------------------ footswitch timeline (D04: press, release, hold on one time axis)
  function resFrom(t0) {
    var k = Math.max(0, Math.min(DV.trace.length, (DV.trn || 0) - t0)), list = DV.trace.slice(0, k).reverse();
    var m = list.filter(function (l) { return l.k === 'o' || l.k === 'd'; })[0] || list[0];
    if (!m) return '';
    var s = m.m, j = s.indexOf('→ ');
    return (j >= 0 && j < 40 ? s.slice(j + 2) : s).slice(0, 80);
  }
  function fsTimeline() {
    var ev = (DV.fsev || []).slice(0, 4), S = 1.6;
    if (!ev.length) return '<ol class="fstl"><li><span class="k">FS</span><span class="tr" aria-hidden="true"><i class="hm" style="left:62.5%"></i></span><span class="r">1초 이상 = 길게(Hold) ' + evTag('o', 'S01 4.19.1') + '</span></li></ol>' + SIGN.note('풋스위치 기록: 누른 시간과 결과 표시 · On Press는 누르는 순간 실행');
    return '<ol class="fstl">' + ev.map(function (e) {
      var dur = ((e.u || Date.now()) - e.d) / 1000, w = Math.min(100, dur / S * 100), live = !e.u && !e.done;
      return '<li class="' + (live ? 'live' : '') + (e.hold ? ' hold' : '') + '"><span class="k">FS' + e.n + '</span><span class="tr" aria-hidden="true"><i class="hm" style="left:' + (HOLD_MS / 1000 / S * 100).toFixed(1) + '%"></i><b style="width:' + w.toFixed(1) + '%;--rem:' + Math.max(0.05, S - dur).toFixed(2) + '"></b></span>' +
        '<span class="r">' + (live ? '누르는 중…' : esc(e.res || '')) + '</span></li>';
    }).join('') + '</ol>' + SIGN.note('풋스위치 기록: 세로선 1초(길게 기준) · 막대 누른 시간 · On Press는 누르는 순간 실행');
  }
  function fsEvent(n) {
    var e = { n: n, d: Date.now(), u: null, t0: DV.trn || 0, res: '', hold: false, done: false };
    DV.fsev = [e].concat(DV.fsev || []).slice(0, 6); DV.fsc[n] = e;
    return e;
  }
  // ------------------------------------------------ render: the hardware, state strip, trace
  function fsw(n, hl) { return '<button type="button" class="fsw" data-dfs="' + n + '" aria-label="풋스위치 ' + n + ' (길게: ' + hl + ')"><span class="fsn" aria-hidden="true">' + n + '</span><span class="cap" aria-hidden="true"></span><span class="hlab">' + hl + '</span></button>'; }
  function leds() { return [1, 2, 3].map(function (n) { var f = fsInfo(n) || {}; return '<i class="led' + (f.lit ? ' lit' : '') + '" style="--fc:' + (f.col || '#3a3f47') + '"></i>'; }).join(''); }
  function hwPanel() {
    var vw = dvView();
    return '<section class="fp v-' + vw + '" id="dvfp" aria-label="가상 기기 · ' + { dev: '기기 전체', scr: '화면 확대', sig: '신호 흐름' }[vw] + '">' +
      '<div class="fp-ctl"><div class="fp-knob"><span class="kc" id="dvknob" style="--a:' + (DV.main * 27 - 135) + 'deg" aria-hidden="true"></span><input type="range" id="dvmain" data-dvmain="1" min="0" max="10" step="1" value="' + DV.main + '" aria-label="MAIN 노브 · Main·Phones 출력 음량"><b>MAIN <output id="dvmainv">' + DV.main + '</output></b></div>' +
      '<div class="fp-enc">' + sb('enc', '‹', { a: -1, cls: 'ek', lab: '엔코더 왼쪽으로 돌리기' }) + sb('encp', 'Enter', { cls: 'ep', lab: '엔코더 누르기 (Enter)' }) + sb('enc', '›', { a: 1, cls: 'ek', lab: '엔코더 오른쪽으로 돌리기' }) + '<b>ENCODER</b></div></div>' +
      '<div class="fp-scr"><div class="scr' + (sigShown() ? ' is-sig' : '') + '" id="dvscr">' + scrOrSig() + '</div></div>' +
      '<div class="fp-exp"><div class="pedal" id="dvpedal" style="--p:' + DV.expPos + '"><span class="pd" aria-hidden="true"><i></i></span><input type="range" id="dvexp" data-dvexp="1" min="0" max="100" step="1" value="' + DV.expPos + '" aria-label="익스프레션 페달 · 힐 0 %, 토 100 %"></div>' +
      sb('toe', 'TOE', { cls: 'toe', lab: 'TOE 토 스위치 (끝까지 밟고 더 누르기)' }) + '<output id="dvexpv">EXP ' + DV.expSide + ' · ' + DV.expPos + '%</output></div>' +
      '<div class="fp-leds" id="dvleds">' + leds() + '</div>' +
      '<div class="fp-fs">' + fsw(1, 'STOMP/RIG') + '<button type="button" class="combo" data-dcombo="12" aria-label="FS1+FS2 동시 누르기 (이전)">▽</button>' + fsw(2, 'LOOPER') +
      '<button type="button" class="combo" data-dcombo="23" aria-label="FS2+FS3 동시 누르기 (다음)">△</button>' + fsw(3, 'TUNER') + '</div></section>';
  }
  function unitOf(u) { u = String(u || ''); var m = u.match(/dB|ms|Hz|%/); return m ? m[0] : ''; }
  function expReadout() {
    var ts = expT(), out = ts.map(function (t) {
      var b = byU(t.u), v = tval(t, DV.expPos), u = unitOf(t.unit), scale = !u && /0~100|눈금/.test(t.unit || '');
      return (b ? b.name : '대상 미확인') + ' · ' + (t.param || '페달 위치') + ' ' + fmtv(v.v, u) + (scale ? ' (0~100 눈금)' : '') + (tparam(t) || !t.param ? '' : ' (페달 위치 파라미터)');
    });
    (DV.held || []).forEach(function (h) { out.push(h.name + ' · ' + h.param + ' ' + fmtv(h.v, unitOf(h.unit)) + ' · 페달 ' + h.side + ' 최대값 유지'); });
    return out.length ? out.join(' / ') : '할당 없음';
  }
  // v0.34.1: the state as the unit shows it: the Rig and the Scene as names, what is a place on a scale (pedal, output) as a gauge,
  // what is on or off as ● ○, the rest beside its sign; the word of each line is its name for a screen reader (.vh)
  function stateStrip() {
    var x = DV.cur, ol = outLevel(), st = isStereo(), MN = { stomp: 'Stomp', rig: 'Rig', hybrid: 'Hybrid', setlist: 'Setlist' }, sc = DV.scene ? sceneOf(DV.scene) : null;
    function ln(w, sg, body, cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + (sg || '') + '<span class="' + (sg ? 'vh' : 'w') + '">' + w + '</span></dt><dd>' + body + '</dd></div>'; }
    function hold(n, t) { return '<span class="hd">' + SIGN.fs('hold', n).replace(/<b class="v">[^<]*<\/b>/, '') + '<b>' + esc(t) + '</b></span>'; }
    function ico(d) { return SIGN.svg(d); }
    return '<dl class="dvst">' +
      ln('Rig', ico(KD.s.rig), '<b class="big">' + esc(x.name) + '</b>' + (DV.star ? ' <em>*</em>' : '') + (DV.changed && !DV.star ? ' <span class="mut">(변경)</span>' : ''), 'rg') +
      ln('Bank', '', ['A', 'B'].map(function (b) { return b === DV.bank ? '<b class="on">' + b + '</b>' : '<span class="no" aria-hidden="true">' + b + '</span>'; }).join(''), 'bk') +
      ln('Scene', '<i class="scl" style="--fc:' + esc((sc && sc.col) || 'var(--line2)') + '"></i>', DV.scene ? '<b>' + esc(DV.scene) + '</b>' + (DV.sst === 2 ? ' · 상태 2' : '') : '—', 'sc') +
      ln('풋스위치 모드', ico(SVGI.fs), '<b>' + MN[DV.mode] + '</b>' + (DV.list >= 0 ? ' · ' + esc(DV.sets[DV.list].name) : ' · All Rigs')) +
      ln('전역 · FS2 길게 · FS3 길게', ico(ICGEAR), '<span>' + esc(DV.g.fn) + '</span>' + hold(2, DV.g.fs2) + hold(3, DV.g.fs3), 'all') +
      ln('페달 · 쓰는 쪽', ico(SIGN.def.pedal[4]), SIGN.gauge(DV.expPos, 0, 100, DV.expPos + '%') + '<b class="on">' + DV.expSide + '</b><span class="mut">' + esc(x.exp.mode) + '</span><span class="rd">' + esc(expReadout()) + '</span>', 'all') +
      ln('템포', '<span class="nt" aria-hidden="true">♩</span>', '<b>' + DV.tempo + '</b> BPM <span class="mut">= ' + fmtv(60000 / DV.tempo, 'ms') + '</span>') +
      ln('TAIL', '', SIGN.state(x.tail ? 'on' : 'off'), 'tl') +
      ln('경로', ico(SVGI.path), esc(pathOf().name) + (DV.pathSw ? ' · Path ' + DV.pathSide : '')) +
      ln('출력', ico(SVGI.rings), '<b>' + esc(stLabel(st)) + '</b>') +
      ln('Rig 출력(MAIN 앞)', ico(SIGN.def.lvl[4]), SIGN.gauge(ol.v, 0, 100, ol.v + '%') + (ol.why ? '<b class="why">' + esc(ol.why) + '</b>' : '')) +
      ln('듣는 소리 [개념]', ico('M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10'), SIGN.gauge(ol.ear, 0, 100, ol.ear > 0 ? ol.ear + '%' : '무음') + (ol.earWhy && !ol.why ? '<b class="why">' + esc(ol.earWhy) + '</b>' : '')) + '</dl>';
  }
  var ICGEAR = 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4M9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4';
  function traceHtml() {
    return DV.trace.slice(0, 14).map(function (l, i) { return '<li' + (i === 0 ? ' class="new"' : '') + '><time>' + l.t + '</time><span>' + esc(l.m) + '</span>' + evTag(l.k, l.ref) + '</li>'; }).join('') || '<li><span>조작 기록 없음</span></li>';
  }
  // [the thing, what a hand does there and what follows, source, its sign (main: a number on GD.main)]
  var HELP = {
    main: [['블록', '탭 → 선택, 오른쪽 위 ON·X2 · 두 번 탭 → 블록 설정 화면 · 끌기 → 순서 변경 (가상 기기: 선택 → 이동 → 칸 탭)', 'S01 4.1.2'], ['Rig 이름', '탭 → ◀▶·엔코더로 Rig 변경 · 두 번 탭 이름 변경 · 아래로 끌기 Rig 목록', 'S01 4.1.2'],
      ['IN · OUT · MIX', '두 번 탭 → Input · Output · Mix 설정', 'S01 4.4.2'], ['TAIL', 'Rig 잔향 이어짐 On/Off', 'S01 4.1.3'], ['경로 아이콘', '5가지 신호 경로', 'S01 4.3.2'], ['풋스위치 아이콘', '→ Hardware Assign', 'S01 4.6'], ['저장 아이콘', 'Save · Save New Rig · Cancel', 'S01 4.3.4']],
    hw: [['FS 칸', '탭 → 블록·기능 → 파라미터(주로 On)', 'S01 4.6.1', 'tap'], ['Latch/Momnt/Scene', '누를 때마다 바꿈 · Momnt는 그 스위치 Hold 기능 없앰', 'S01 4.6.1', 'hold'], ['Scene Edit', 'On/Off/No Change, Doubling·Path Switch, 색, 상태 2', 'S01 4.6.2', 'M4 5h16v14H4zM9.3 5v14M14.7 5v14'], ['EXP', 'MODE Classic 1 · Advanced 4 · Auto-Engage 2, ASSIGN · RANGE', 'S01 4.6.3', 'pedal'], ['Rig 색 · Tempo · MIDI PROG', 'Rig마다 저장 (바꾸면 *)', 'S01 4.6', 'rig']],
    sig: [['블록 탭', '선택 → 아래에 On/Off · 블록 설정', 'S01 4.1.2', 'touch'], ['블록 두 번 탭', '블록 설정 화면 (기기와 같음)', 'S01 4.1.2', 'dbl'], ['점선 블록', 'No Change (직전 상태 유지)', 'S01 4.6.2', 'todo'], ['STEREO 표시', '스테레오 시작 지점 (자리는 개념 그림)', 'S01 4.3.3', 'M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 1 1 0-9M8.5 7.5a4.5 4.5 0 1 0 0 9M15.5 7.5a4.5 4.5 0 1 1 0 9'], ['FS · 페달 표시', '그 블록을 움직이는 풋스위치·페달', 'S01 4.6', 'pedal']],
    block: [['노브', '변경해도 * 없음', 'S01 4.3.4', 'knob'], ['↺', '이 화면을 연 뒤 바꾼 값 되돌리기', 'S01 4.4.1', 'undo'], ['프리셋', 'Save · Save New Preset (Rig 저장과 별개)', 'S01 4.4.3', 'M5 4.5h11l3.5 3.5v11.5h-14.5zM8.5 4.5v5h7v-5M8.5 19.5v-6h7v6'], ['슬라이더 아이콘', 'Advanced Block Edit', 'S01 4.4.1', 'eq'], ['모델 이름', '탭 → 같은 종류의 다른 모델', 'S01 4.4.1', 'amp']]
  };
  function ctxHtml() {
    var s = overlay() || DV.ui.scr, b = DV.ui.sel !== null && s === 'main' ? slotAt(DV.ui.sel) : (s === 'block' || s === 'adv' ? slotAt(DV.ui.blk) : null);
    if (b) {
      var lk = LABK[b.k] || (b.k === 'amp' ? 'drive' : null);
      var mn = b.x2 === 'switch' && b.side === 'B' ? b.modelB : b.model, m = modelBy(mn || b.name) || modelBy(b.name);
      return '<h3>' + esc(b.name) + ' <span class="mut">' + esc(KNAME[b.k]) + '</span></h3>' +
        '<p class="small">' + (b.model ? '모델 ' + esc(bname(b)) + (b.x2 === 'switch' ? ' (Switch-Doubling ' + b.side + ' 쪽, 반대쪽 ' + esc(b.side === 'A' ? (b.modelB || '미설정') : b.model) + ')' : '') + ' · ' : '') + '제어: ' + esc({ scene: 'Scene', manual: '수동', 'auto-engage': 'Auto-Engage (페달)' }[b.ctl] || '사용자 추가') +
        (m ? ' · <a href="' + modelHref(m.n) + '">모델 정보</a>' : '') + '</p>' +
        (lk ? '<div class="lab" data-labk="' + lk + '"><div class="labviz" id="dvlabviz">' + labViz(lk, labFromBlock(lk, b)) + '</div></div>' : '<p class="small mut">원리 그림 없음</p>');
    }
    var h = HELP[sigShown() ? 'sig' : s] || HELP.main;
    var pic = h === HELP.main ? GD.main('화면에서 누를 곳: ' + h.map(function (x) { return x[0]; }).join(', ')) : '';
    return '<h3>화면 조작</h3><div class="card gd">' + pic + gdCaps(h.map(function (x, i) { return [pic ? String(i + 1) : x[3], esc(x[0]), esc(x[1]) + ' ' + evTag('o', x[2])]; })) + '</div>';
  }

  // ------------------------------------------------ principle labs (개념: pictures of the idea, not the device's DSP)
  var NOTES = [['1/4', 1], ['1/8.', 0.75], ['1/8', 0.5], ['1/8T', 1 / 3], ['1/16', 0.25]];
  var LABDEF = {
    eq: { t: 'EQ: 주파수 응답', v: 'V36', c: [['g0', 'Low', -12, 12, 0.5, 'dB'], ['g1', 'Low Mid', -12, 12, 0.5, 'dB'], ['g2', 'High Mid', -12, 12, 0.5, 'dB'], ['g3', 'High', -12, 12, 0.5, 'dB'], ['q', 'Quality', 0, 100, 1, '']], def: { g0: 0, g1: -3, g2: 2, g3: 0, q: 50 } },
    delay: { t: '딜레이: 반복과 템포', v: 'V38', c: [['bpm', 'BPM', 40, 240, 1, ''], ['note', '음표 (1/4 · 1/8. · 1/8 · 1/8T · 1/16)', 0, 4, 1, ''], ['fb', 'Feedback', 0, 95, 1, '%'], ['mix', 'Mix', 0, 100, 1, '%']], def: { bpm: 120, note: 1, fb: 35, mix: 35, ms: null } },
    reverb: { t: '리버브: 잔향 꼬리', v: 'V16', c: [['decay', 'Decay', 0.2, 10, 0.1, 's'], ['pre', 'Pre-Delay', 0, 200, 1, 'ms'], ['mix', 'Mix', 0, 100, 1, '%'], ['tails', '블록 Off 뒤 Tails (0 Off · 1 On)', 0, 1, 1, '']], def: { decay: 2.4, pre: 20, mix: 30, tails: 1 } },
    mod: { t: '모듈레이션: Rate와 Depth', v: 'V39', c: [['rate', 'Rate', 0.1, 10, 0.1, 'Hz'], ['depth', 'Depth', 0, 100, 1, '%']], def: { rate: 1.2, depth: 50 } },
    pitch: { t: '피치·Wham: 반음과 비율', v: 'V34', c: [['iv', '최대 음정 (반음: −24 = −2옥타브)', -24, 24, 1, 'st'], ['pos', '페달 위치', 0, 100, 1, '%'], ['par', '경로 (0 직렬 · 1 분할 한쪽)', 0, 1, 1, '']], def: { iv: 12, pos: 50, par: 0 } },
    wah: { t: '와우: 필터 위치', v: 'V35', c: [['pos', '페달 위치', 0, 100, 1, '%'], ['q', 'Q (공진)', 1, 10, 0.5, '']], def: { pos: 40, q: 4 } },
    comp: { t: '컴프레서: 압축 곡선', v: 'V37', c: [['thr', 'Threshold', -60, 0, 1, 'dB'], ['ratio', 'Ratio', 1, 20, 0.5, ':1'], ['in', '연주 세기 (입력)', -60, 0, 1, 'dB']], def: { thr: -24, ratio: 4, in: -12 } },
    drive: { t: '드라이브·앰프 게인: 찌그러짐', v: 'V37', c: [['gain', 'Gain', 0, 100, 1, ''], ['in', '피킹 세기', 10, 100, 1, '%']], def: { gain: 45, in: 70 } },
    gain: { t: '게인 스테이징: 단계별 레벨', v: 'V37', c: [['gv', '기타 볼륨', 0, 10, 0.5, ''], ['ig', 'Input Gain', -60, 12, 0.5, 'dB'], ['bo', '블록 Output Gain 합', -24, 24, 0.5, 'dB'], ['rv', 'Rig Vol', -60, 36, 0.5, 'dB'], ['main', 'MAIN 노브', 0, 10, 1, ''], ['thr', 'THR AUDIO', 0, 10, 0.5, '']], def: { gv: 10, ig: 0, bo: 0, rv: 0, main: 6, thr: 5 } },
    tempo: { t: '템포: BPM과 음표 길이', v: 'V38', c: [['bpm', 'BPM', 40, 240, 1, '']], def: { bpm: 120 } },
    tail: { t: 'TAIL: 잔향 4조합', v: 'V16', c: [['ev', '사건 (0 블록 Off · 1 Rig 전환)', 0, 1, 1, ''], ['rig', 'Rig TAIL (0 Off · 1 On)', 0, 1, 1, ''], ['fx', '블록 Tails (0 Off · 1 On)', 0, 1, 1, ''], ['nam', 'NAM 블록 (0 없음 · 1 있음)', 0, 1, 1, ''], ['loop', 'FX Loop·USB Audio 사용 (0 · 1)', 0, 1, 1, '']], def: { ev: 0, rig: 1, fx: 1, nam: 0, loop: 0 } },
    volume: { t: '볼륨 페달: 0 % 무음', v: 'V03', c: [['pos', '페달 위치', 0, 100, 1, '%']], def: { pos: 60 } },
    midi: { t: 'MIDI: 외부 제어', v: 'V42', c: [], def: {} }
  };
  var LABORDER = ['eq', 'delay', 'reverb', 'mod', 'pitch', 'wah', 'comp', 'drive', 'gain', 'tempo', 'tail', 'volume', 'midi'];
  function pnum(b, re) { var ps = b.x2 === 'switch' && b.side === 'B' && b.pB ? b.pB : b.p; for (var i = 0; i < ps.length; i++) if (re.test(ps[i].k + ' ' + ps[i].l) && typeof ps[i].v === 'number') return ps[i]; return null; }
  function labFromBlock(k, b) {
    var L = JSON.parse(JSON.stringify(LABDEF[k].def)), hit = [];
    function take(key, re, ok) { var p = pnum(b, re); if (p && (!ok || ok(p))) { L[key] = p.v; hit.push(p.l + ' ' + fmtv(p.v, unitOf(p.u)) + (unitOf(p.u) ? '' : (p.r && p.r[1] === 100 ? ' (0~100)' : ''))); } }
    if (k === 'delay') { take('ms', /time|delay/i, function (p) { return p.r && p.r[1] > 100; }); take('fb', /feedback|repeat|regen/i, function (p) { return !p.r || p.r[1] <= 100; }); take('mix', /mix|wet|level/i, function (p) { return !p.r || p.r[1] <= 100; }); }
    if (k === 'reverb') { take('mix', /mix|wet|level/i, function (p) { return !p.r || p.r[1] <= 100; }); L.tails = b.tails ? 1 : 0; hit.push('Tails'); }
    if (k === 'mod') { take('rate', /rate|speed/i, function (p) { return p.r && p.r[1] <= 20; }); take('depth', /depth|intensity/i); }
    if (k === 'drive') { take('gain', /gain|drive|sustain|dist/i); }
    if (k === 'comp') { take('thr', /thresh/i, function (p) { return p.r && p.r[0] < 0; }); take('ratio', /ratio/i); }
    if (k === 'pitch') { var mo = b.p.filter(function (p) { return /mode|interval|shift|pitch/i.test(p.k + ' ' + p.l) && typeof p.v === 'string'; })[0]; if (mo) { var st = semis(mo.v); if (st !== null) { L.iv = st; hit.push(mo.l); } } L.pos = DV.expPos; }
    if (k === 'wah' || k === 'volume') L.pos = DV.expPos;
    if (k === 'eq') { var g = b.p.filter(function (p) { return /gain/i.test(p.k) && typeof p.v === 'number'; }).slice(0, 4); g.forEach(function (p, j) { L['g' + j] = p.v; hit.push(p.l); }); }
    L._hit = hit; L._blk = b.name + (b.x2 === 'switch' ? ' (' + b.side + '쪽)' : '');
    return L;
  }
  function semis(s) {
    s = String(s).replace(/\s+/g, '').toLowerCase();
    var m = s.match(/^([+-])(\d)oct/); if (m) return (m[1] === '-' ? -12 : 12) * Number(m[2]);
    m = s.match(/^([+-])(\d+)(st|semi)/); if (m) return (m[1] === '-' ? -1 : 1) * Number(m[2]);
    var IV = { '2nd': 2, 'm3rd': 3, '3rd': 4, '4th': 5, '5th': 7, '6th': 9, 'oct': 12 };
    m = s.match(/^([+-])(m?\d(?:st|nd|rd|th)|oct)/); if (m && IV[m[2]] !== undefined) return (m[1] === '-' ? -1 : 1) * IV[m[2]];
    return null;
  }
  function svgWrap(inner, label, h) { return '<svg class="lsv" viewBox="0 0 320 ' + (h || 140) + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg>'; }
  function pl(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'); }
  function labViz(k, L) {
    var src = L._hit && L._blk ? '<p class="small mut">블록 ' + esc(L._blk) + ' · ' + (L._hit.length ? '읽은 값 ' + esc(L._hit.join(', ')) + ' · 나머지 예시값' : '예시값') + ' · 0~100 눈금 그대로 ' + evTag('c') + '</p>' : '<p class="small mut">개념 그림 (기기 DSP 곡선 아님) ' + evTag('c') + '</p>';
    var out = '', i, pts = [];
    if (k === 'eq') {
      var a = advDefault(); a.eq = true; a.bands.forEach(function (bd, j) { bd.g = L['g' + j]; bd.q = L.q; });
      out = eqSvg(a, false) + '<p class="small">82.4 Hz(6번 줄)·배음 165·247 Hz 감쇠 = 붕붕거림 감소 · 1~3 kHz 증가 = 앞으로 나옴 · Quality 높을수록 넓게 ' + evTag('h', 'H-05') + '</p>';
    } else if (k === 'delay') {
      var ms = L.ms || 60000 / L.bpm * NOTES[L.note][1], fb = L.fb / 100, mix = L.mix / 100, lv = mix, t = 0, bars = '<rect x="10" y="20" width="4" height="100" class="dry"/>';
      for (i = 1; i < 30 && lv > 0.001 && (t = i * ms) < 3000; i++) { var hh = 100 * lv; bars += '<rect x="' + (10 + t / 3000 * 300).toFixed(1) + '" y="' + (120 - hh).toFixed(1) + '" width="4" height="' + hh.toFixed(1) + '" class="wet"/>'; lv *= fb; }
      out = svgWrap(bars + '<line x1="0" x2="320" y1="120" y2="120" class="g"/><text x="12" y="134">0</text><text x="292" y="134">3 s</text>', '딜레이 반복 그림') +
        '<p class="small"><b>' + fmtv(ms, 'ms') + '</b>' + (L.ms ? ' (블록 Time 값)' : ' = ' + L.bpm + ' BPM의 ' + NOTES[L.note][0]) + ' · 반복이 −60 dB까지 약 ' + (fb > 0 ? Math.ceil(Math.log(0.001 / Math.max(mix, 0.001)) / Math.log(Math.max(fb, 0.01))) : 1) + '번</p>' +
        '<table class="tbl"><tr>' + NOTES.map(function (n) { return '<th>' + n[0] + '</th>'; }).join('') + '</tr><tr>' + NOTES.map(function (n) { return '<td data-note="' + n[0] + '">' + fmtv(60000 / L.bpm * n[1], 'ms') + '</td>'; }).join('') + '</tr></table>';
    } else if (k === 'reverb') {
      var dec = L.decay, pre = L.pre / 1000, off = 1.0, T = 4;
      for (i = 0; i <= 160; i++) { var tt = i / 160 * T, e = tt < pre ? 0 : Math.pow(10, -3 * (tt - pre) / dec); if (tt > off && !L.tails) e = 0; pts.push([10 + tt / T * 300, 120 - 100 * e * (0.3 + 0.7 * L.mix / 100)]); }
      out = svgWrap('<path d="' + pl(pts) + '" class="cv"/><line x1="' + (10 + off / T * 300) + '" x2="' + (10 + off / T * 300) + '" y1="10" y2="124" class="mark"/><text x="' + (14 + off / T * 300) + '" y="20">블록 Off</text><text x="292" y="134">4 s</text>', '리버브 잔향 그림') +
        '<p class="small">Decay ' + dec + ' s = −60 dB까지 시간 · 블록 끔 → ' + (L.tails ? '잔향 자연 감쇠 (Tails On)' : '잔향 즉시 끊김 (Tails Off)') + ' ' + evTag('o', 'S01 4.1.3') + '</p>';
    } else if (k === 'mod') {
      var cp = [], tp = [];
      for (i = 0; i <= 160; i++) { var x = i / 160 * 2, lfo = Math.sin(2 * Math.PI * L.rate * x); cp.push([10 + x / 2 * 300, 40 - 22 * lfo * L.depth / 100]); tp.push([10 + x / 2 * 300, 105 - 22 * (1 - L.depth / 100 * (0.5 + 0.5 * lfo))]); }
      var dt = 0.005 * L.depth / 100, dev = 1200 * Math.log(1 + 2 * Math.PI * L.rate * dt) / Math.LN2;
      out = svgWrap('<text x="12" y="14">Chorus: 지연시간 → 음정이 흔들림</text><path d="' + pl(cp) + '" class="cv"/><text x="12" y="76">Tremolo: 음량이 흔들림</text><path d="' + pl(tp) + '" class="cv2"/><text x="292" y="134">2 s</text>', '모듈레이션 파형') +
        '<p class="small">' + L.rate + ' Hz = 1초에 ' + L.rate + '번 흔들림. Chorus 모형(±' + (dt * 1000).toFixed(1) + ' ms)이면 음정이 약 ±' + dev.toFixed(1) + ' cent, Tremolo는 음량이 최대 ' + (L.depth >= 100 ? '완전 무음' : fmtv(20 * Math.log(1 - L.depth / 100) / Math.LN10, 'dB')) + '까지</p>';
    } else if (k === 'pitch') {
      var st = L.iv * L.pos / 100, ratio = Math.pow(2, st / 12), hz = 82.41 * ratio, ang = st / 24 * 120;
      out = svgWrap('<path d="M60 120 A100 100 0 0 1 260 120" class="g"/><line x1="160" y1="120" x2="' + (160 + 95 * Math.sin(ang * Math.PI / 180)).toFixed(1) + '" y2="' + (120 - 95 * Math.cos(ang * Math.PI / 180)).toFixed(1) + '" class="needle"/><text x="52" y="136">−24</text><text x="152" y="16">0</text><text x="252" y="136">+24</text>', '피치 바늘 그림') +
        '<p class="small" id="dvpitch">페달 ' + L.pos + ' % → <b>' + (st > 0 ? '+' : '') + fmtv(st, '반음') + '</b> · 주파수 ×' + ratio.toFixed(3) + ' (6번 줄 E 82.41 → ' + hz.toFixed(1) + ' Hz)</p>' +
        '<p class="small">' + (L.par ? '분할 경로 한쪽: 원음과 섞여 화음 (전체 음정 유지)' : '직렬: 전체 음정 변화') + ' ' + evTag('c') + ' · 페달-음정 직선 가정 ' + evTag('h', 'X-05') + '</p>';
    } else if (k === 'wah') {
      var fc = 350 * Math.pow(2200 / 350, L.pos / 100), c = biq('peak', fc, 14, L.q);
      for (i = 0; i <= 96; i++) { var f = 20 * Math.pow(1000, i / 96); pts.push([i / 96 * 320, 80 - bqDb(c, f) * 4]); }
      out = svgWrap('<path d="' + pl(pts) + '" class="cv"/><line x1="0" x2="320" y1="80" y2="80" class="g"/>', '와우 필터 그림') + '<p class="small">페달 ' + L.pos + ' % → 강조 주파수 약 <b>' + Math.round(fc) + ' Hz</b> (힐 어둡게 · 토 밝게) · 위치 파라미터 이름 ' + evTag('h', 'X-04') + '</p>';
    } else if (k === 'comp') {
      for (i = 0; i <= 60; i++) { var xin = -60 + i, yo = xin > L.thr ? L.thr + (xin - L.thr) / L.ratio : xin; pts.push([10 + i / 60 * 300, 10 + (-yo) / 60 * 110]); }
      var go = L.in > L.thr ? L.thr + (L.in - L.thr) / L.ratio : L.in, gr = L.in - go;
      out = svgWrap('<path d="M10 120 L310 10" class="g"/><path d="' + pl(pts) + '" class="cv"/><circle cx="' + (10 + (L.in + 60) / 60 * 300) + '" cy="' + (10 + (-go) / 60 * 110) + '" r="5" class="dot"/>', '컴프레서 곡선') + '<p class="small">입력 ' + fmtv(L.in, 'dB') + ' → 출력 ' + fmtv(go, 'dB') + ' · 줄어든 양(GR) <b>' + fmtv(gr, 'dB') + '</b></p>';
    } else if (k === 'drive') {
      var gg = 1 + L.gain / 8, amp = L.in / 100, wave = [], hs = [], N = 64;
      for (i = 0; i <= 80; i++) { var xx = -1 + i / 40; pts.push([10 + i / 80 * 140, 70 - 55 * Math.tanh(gg * xx) / Math.tanh(gg)]); }
      var smp = []; for (i = 0; i < N; i++) smp.push(Math.tanh(gg * amp * Math.sin(2 * Math.PI * i / N)) / Math.tanh(gg));
      for (i = 0; i <= 80; i++) wave.push([170 + i / 80 * 140, 70 - 55 * smp[Math.floor(i / 80 * (N - 1))]]);
      for (var hn = 1; hn <= 7; hn++) { var re = 0, im = 0; for (i = 0; i < N; i++) { re += smp[i] * Math.cos(2 * Math.PI * hn * i / N); im += smp[i] * Math.sin(2 * Math.PI * hn * i / N); } hs.push(Math.sqrt(re * re + im * im) * 2 / N); }
      var h1 = hs[0] || 1e-9;
      out = svgWrap('<path d="' + pl(pts) + '" class="cv"/><text x="12" y="14">입력→출력 곡선</text><path d="' + pl(wave) + '" class="cv2"/><text x="172" y="14">한 주기 모양</text>' +
        hs.map(function (v, j) { var hh = Math.max(1, 30 * v / h1); return '<rect x="' + (14 + j * 20) + '" y="' + (134 - hh).toFixed(1) + '" width="12" height="' + hh.toFixed(1) + '" class="' + (j === 0 ? 'dry' : 'wet') + '"/>'; }).join('') + '<text x="160" y="134">배음 1~7</text>', '드라이브 곡선', 140) +
        '<p class="small">Gain 증가 = 곡선이 일찍 눕고 홀수 배음(3·5·7) 증가 · 3배음 ' + Math.round(100 * hs[2] / h1) + ' % ' + evTag('c') + '</p>';
    } else if (k === 'gain') {
      var st2 = [['기타 볼륨', L.gv <= 0 ? -Infinity : 20 * Math.log(L.gv / 10) / Math.LN10], ['Input Gain', L.ig], ['블록 출력', L.bo], ['Rig Vol', L.rv], ['MAIN', L.main <= 0 ? -Infinity : -40 * (1 - L.main / 10)], ['THR AUDIO', L.thr <= 0 ? -Infinity : -40 * (1 - L.thr / 10)]];
      var acc = -18, rows = '', dead = '';
      st2.forEach(function (s, j) {
        acc = acc + s[1];
        var w = acc === -Infinity ? 0 : Math.max(0, Math.min(100, (acc + 60) / 66 * 100)), clip = acc > 0 && j < 4;
        if (acc === -Infinity && !dead) dead = s[0];
        rows += '<div class="gs"><span>' + s[0] + '</span><i><b style="width:' + w.toFixed(0) + '%" class="' + (clip ? 'clip' : '') + '"></b></i><em>' + (acc === -Infinity ? '무음' : fmtv(acc, 'dB')) + (clip ? ' 넘침' : '') + '</em></div>';
      });
      out = '<div class="gsw">' + rows + '</div><p class="small">' + (dead ? '<b>' + dead + '</b>에서 끊김 (앞 단계 정상)' : '디지털 구간(Input~Rig Vol) 0 dBFS 초과 = 찌그러짐') + ' · 기타 −18 dBFS 시작·노브 곡선 가정 ' + evTag('c') + '</p>';
    } else if (k === 'tempo') {
      out = '<table class="tbl"><tr><th>음표</th><th>길이</th></tr>' + NOTES.map(function (n) { return '<tr><td>' + n[0] + '</td><td data-note="' + n[0] + '">' + fmtv(60000 / L.bpm * n[1], 'ms') + '</td></tr>'; }).join('') + '</table><p class="small">♩ = 60000 ÷ BPM · 점8분 = ♩ × 0.75 · 8분 셋잇단 = ♩ ÷ 3 · 탭 템포 3~8번 ' + evTag('o', 'S01 4.6') + '</p>';
    } else if (k === 'tail') {
      var blocked = [L.nam ? 'NAM 블록이 있으면 Rig 전환 잔향 없음' + (L.ev ? '' : ' · 블록 Off에 대해서는 매뉴얼에 없음') + ' ' + evTag('o', 'S01 4.4.2') : '', L.loop ? 'FX Loop·USB Audio를 쓰면 잔향 이어짐이 동작하지 않음 ' + evTag('o', 'S01 4.1.3') : ''].filter(Boolean).join(' · ');
      var both = L.rig && L.fx, none2 = !L.rig && !L.fx;
      out = '<div class="tblwrap"><table class="tbl"><tr><th></th><th>블록 Tails On</th><th>블록 Tails Off</th></tr><tr><th>Rig TAIL On</th><td class="' + (L.rig && L.fx ? 'cur' : '') + '">블록 Off·Rig 전환 모두 이어짐</td><td class="' + (L.rig && !L.fx ? 'cur' : '') + '">' + evTag('h', 'H-38') + '</td></tr><tr><th>Rig TAIL Off</th><td class="' + (!L.rig && L.fx ? 'cur' : '') + '">' + evTag('h', 'H-38') + '</td><td class="' + (!L.rig && !L.fx ? 'cur' : '') + '">끊김</td></tr></table></div>' +
        tailTl(L) +
        '<p class="small">' + (blocked ? blocked : (both ? '지금 조합: 잔향이 이어짐 ' + evTag('o', 'S01 4.1.3') : none2 ? '지금 조합: 끊김 ' + evTag('o', 'S01 4.1.3') : '지금 조합: 상호 영향 미기재 → 실기 확인 ' + evTag('h', 'H-38'))) + '</p>';
    } else if (k === 'volume') {
      var g2 = L.pos <= 0 ? -Infinity : 40 * Math.log(L.pos / 100) / Math.LN10;
      for (i = 0; i <= 100; i += 2) pts.push([10 + i * 3, 120 - (i <= 0 ? 0 : Math.max(0, 100 + 2.5 * 40 * Math.log(i / 100) / Math.LN10))]);
      out = svgWrap('<path d="' + pl(pts) + '" class="cv"/><circle cx="' + (10 + L.pos * 3) + '" cy="' + (120 - (L.pos <= 0 ? 0 : Math.max(0, 100 + 2.5 * g2))) + '" r="5" class="dot"/>', '볼륨 곡선') +
        '<p class="small">페달 ' + L.pos + ' % → ' + (L.pos <= 0 ? '<b>무음</b> (블록 뒤 신호 없음) · 원인 구분: 연결 탭 신호 추적' : fmtv(g2, 'dB')) + ' · "Engage Tuner when Vol. is at 0%" 켜면 0 %에서 튜너 ' + evTag('o', 'S01 4.19.9') + '</p>';
    }
    return src + out;
  }
  // TAIL on a time axis (D04, 5.3 TAIL): the guitar keeps sounding, the previous effect's tail after the event
  // decays, is cut, or is a hardware check. 개념: the envelope shape and lengths are not the device's.
  function tailTl(L) {
    var rigEv = !!L.ev, res = L.loop || (rigEv && L.nam) ? 'cut' : (L.rig && L.fx ? 'spill' : (!L.rig && !L.fx ? 'cut' : 'unk'));
    var T = 4, ev = 1.2, X = function (t) { return 48 + t / T * 262; }, pts = [], i, t, a;
    for (i = 0; i <= 120; i++) { t = i / 120 * T; a = t <= ev ? Math.min(1, t / 0.35) : (res === 'cut' ? 0 : Math.pow(10, -1.6 * (t - ev) / 1.4)); pts.push([X(t), 118 - 44 * a]); }
    var cutAt = X(ev), lab = rigEv ? 'Rig 전환' : '블록 Off';
    var wet = res === 'cut' ? '<path d="' + pl(pts.filter(function (p) { return p[0] <= cutAt + 0.5; })) + ' L' + cutAt.toFixed(1) + ' 118" class="cv"/>' : '<path d="' + pl(pts) + '" class="' + (res === 'unk' ? 'cv unk' : 'cv') + '"/>';
    return svgWrap('<text x="4" y="40">원음</text><rect x="' + X(0) + '" y="30" width="' + (X(ev) - X(0)).toFixed(1) + '" height="12" class="dry"/><rect x="' + X(ev) + '" y="30" width="' + (X(T) - X(ev)).toFixed(1) + '" height="12" class="dry2"/>' +
      '<text x="4" y="104">이전 잔향</text><line x1="48" x2="310" y1="118" y2="118" class="g"/>' + wet +
      '<line x1="' + cutAt.toFixed(1) + '" x2="' + cutAt.toFixed(1) + '" y1="18" y2="124" class="mark"/><text x="' + (cutAt + 4).toFixed(1) + '" y="16">' + lab + '</text>' +
      '<text x="' + (X(ev) + 8).toFixed(1) + '" y="56">' + (rigEv ? '다음 Rig 소리' : 'Off 뒤에도 연주는 계속') + '</text>' +
      (res === 'unk' ? '<text x="' + (cutAt + 40).toFixed(1) + '" y="92" class="q">? 실기</text>' : '') + '<text x="288" y="134">' + T + ' s</text>', 'TAIL 시간축: ' + lab + ' 뒤 잔향 ' + { cut: '끊김', spill: '이어짐', unk: '실기 확인' }[res], 140);
  }
  function labFmt(c, v) { if (c[0] === 'note') return NOTES[v] ? NOTES[v][0] : String(v); if (c[0] === 'ev') return v ? 'Rig 전환' : '블록 Off'; if (c[0] === 'nam' || c[0] === 'loop') return v ? '있음' : '없음'; if (c[2] === 0 && c[3] === 1) return v ? 'On' : 'Off'; return fmtv(v, c[5]); }
  function labCtl(k, c, L) {
    if (c[2] === 0 && c[3] === 1 && c[4] === 1) {
      var m = /\(0 ([^·)]+) · 1 ([^)]+)\)/.exec(c[1]), names = m ? [m[1].trim(), m[2].trim()] : [labFmt(c, 0), labFmt(c, 1)], id = 'lab-' + k + '-' + c[0];
      return '<div class="fd"><span class="fl" id="' + id + '">' + esc(c[1].replace(/\s*\(0[^)]*\)\s*$/, '')) + '</span><span class="tgs" role="group" aria-labelledby="' + id + '">' +
        [0, 1].map(function (v) { return '<button type="button" class="tg" data-lab="' + k + '" data-k="' + c[0] + '" data-v="' + v + '" aria-pressed="' + (L[c[0]] === v) + '">' + esc(names[v]) + '</button>'; }).join('') + '</span></div>';
    }
    return '<div class="fd"><label for="lab-' + k + '-' + c[0] + '">' + esc(c[1]) + '</label><input id="lab-' + k + '-' + c[0] + '" type="range" data-lab="' + k + '" data-k="' + c[0] + '" min="' + c[2] + '" max="' + c[3] + '" step="' + c[4] + '" value="' + L[c[0]] + '"><output data-lout="' + k + '-' + c[0] + '">' + esc(labFmt(c, L[c[0]])) + '</output></div>';
  }
  function labPage(k) {
    var d = LABDEF[k], L = DV.lab[k] || (DV.lab[k] = JSON.parse(JSON.stringify(d.def)));
    return '<div class="card lab" data-labk="' + k + '"><h3>' + esc(d.t.split(': ')[0]) + ' <span class="mut">' + esc(d.t.split(': ')[1] || '') + '</span></h3>' +
      '<div class="fds">' + d.c.map(function (c) { return labCtl(k, c, L); }).join('') + '</div>' +
      (k === 'tempo' ? '<button type="button" class="btn" data-dv="labtap">탭 (3번 이상)</button>' : '') +
      '<div class="labviz" id="labviz-' + k + '">' + labViz(k, L) + '</div></div>';
  }

  // ------------------------------------------------ MIDI lab (V42): incoming CC drives the same virtual device
  // S01 4.21 table (data/midi_cc.json) — the CCs whose action the device model already has; the rest are listed.
  var MIDIG = [
    ['Scene · Bank', [[21, 'Scene 1'], [22, 'Scene 2'], [23, 'Scene 3'], [24, 'Scene 4'], [25, 'Scene 5'], [26, 'Scene 6'], [20, 'Footswitch Bank (A/B)']]],
    ['Rig', [[16, 'Rig Up (Previous Rig)'], [17, 'Rig Down (Next Rig)'], [18, 'Bank Up (Previous Bank)'], [19, 'Bank Down (Next Bank)']]],
    ['페달 · 템포', [[14, 'Internal Pedal Switch (A/B)'], [64, 'Tap Tempo']]],
    ['화면', [[92, 'Tuner - Open/Close'], [91, 'Looper - Open/Close'], [93, 'Lock Screen - Open/Close'], [90, 'Hands-Free - Open/Close']]],
    ['풋스위치 모드', [[94, 'Enter Stomp FS Mode'], [97, 'Enter Rig FS Mode'], [95, 'Enter Hybrid FS Mode'], [96, 'Enter Setlist FS Mode']]]
  ];
  function setFsMode(m) {
    DV.mode = m; DV.ui.mode = 0;
    if (m === 'rig') { var i = activeList().indexOf(DV.cur.id); DV.rbank = i < 0 ? 0 : Math.floor(i / 3); }
  }
  function midiIn(cc, v) {
    var e = { t: Date.now(), m: cc === 'pc' ? 'Program Change ' + v : 'CC#' + cc + ' · ' + v, t0: DV.trn || 0, res: '' }, how = cc === 'pc' ? 'MIDI PC ' + v : 'MIDI CC#' + cc, i;
    DV.midi = [e].concat(DV.midi || []).slice(0, 6); DV.flags.midi = true;
    if (cc === 'pc') {
      var hit = DV.rigs.filter(function (id) { return JSON.parse(DV.saved[id]).prog === v; })[0];
      tr(how + ' → ' + (hit ? 'MIDI PROG ' + v + '인 Rig ' + rigName(hit) : 'MIDI PROG ' + v + '인 Rig 없음'), 'o', 'S01 4.6');
      tr('Program Change를 받을지·보낼지는 Global Settings > MIDI > Prog Change 설정', 'o', 'S01 4.19.8');
      if (hit) dvReqLoad(hit, how);
    } else if (cc === 1) {
      var pos = Math.round(v / 127 * 100);
      tr(how + ' → 내장 페달 위치 ' + pos + ' % (0~127 값을 그대로 위치로)', 'o', 'S01 4.21');
      expMove(pos);
    } else if (cc === 14) { tr(how + ' → 내장 페달 A/B 전환 · 토 스위치와 같은 결과인지(Advanced 최대값 유지 등)는 매뉴얼 미기재', 'u'); toeSwitch(true); }
    else if (cc === 16 || cc === 17) { tr(how + ' → ' + (cc === 16 ? '이전' : '다음') + ' Rig', 'o', 'S01 4.21'); var id = stepRig(cc === 16 ? -1 : 1); if (id !== undefined) dvReqLoad(id, how); }
    else if (cc === 18 || cc === 19) {
      if (DV.mode !== 'rig') tr(how + ': 어느 Bank인지 표에 설명 없음 · Rig 모드가 아닐 때 동작은 미기재', 'u');
      else { var nb = Math.max(1, Math.ceil(activeList().length / 3)), to = DV.rbank + (cc === 18 ? -1 : 1); if (to >= 0 && to < nb) DV.rbank = to; tr(how + ' → Rig 모드 3개 묶음 ' + (DV.rbank * 3 + 1) + '~' + (DV.rbank * 3 + 3) + '번으로 (모형 해석 · 표에는 "Bank Up/Down"만)', 'u'); }
    } else if (cc === 20) {
      DV.bank = DV.bank === 'A' ? 'B' : 'A'; DV.bankAt = Date.now();
      tr(how + ' → 풋스위치 Bank ' + DV.bank, 'o', 'S01 4.21');
      if (DV.g.fs2 !== 'Bank A/B' && DV.g.fs3 !== 'Bank A/B') tr('FS2·FS3 길게가 Bank A/B가 아니어도 CC#20으로 Bank B가 되는지는 매뉴얼 미기재', 'u');
    } else if (cc >= 21 && cc <= 26) {
      var bk = cc <= 23 ? 'A' : 'B', ps = (cc - 21) % 3 + 1, a = DV.cur.fs[bk][ps - 1];
      tr(how + ' (Scene ' + (cc - 20) + ') → Bank ' + bk + ' FS' + ps + ' 자리의 Scene으로 연결 · Scene 번호와 A1~B3 대응은 실기 확인', 'h', 'H-11');
      if (a && a.t === 'scene') applyScene(a.scene, how); else tr('Bank ' + bk + ' FS' + ps + '에 Scene이 할당되지 않음', 'o', 'S01 4.6.2');
    } else if (cc >= 49 && cc <= 51) {
      var n = cc - 48;
      if (v > 0) { tr(how + ' 127 → FS' + n + ' 누름 (뗌 0을 안 보내면 그 스위치의 길게 기능)', 'o', 'S01 4.21'); tr('127만 보냈을 때 길게 기능이 1초 뒤인지 즉시인지는 매뉴얼 미기재 · 모형은 1초', 'u'); fsDown(n); }
      else { tr(how + ' 0 → FS' + n + ' 뗌', 'o', 'S01 4.21'); fsUp(n); }
    } else if (cc === 64) tapTempo(how + ' (여러 번 보내야 함)');
    else if (cc === 92) { if (DV.tuner.on) { DV.tuner.on = false; tr(how + ' → Tuner 닫기', 'o', 'S01 4.21'); } else openTuner(how); }
    else if (cc === 91) { DV.looper.open = !DV.looper.open; DV.looper.page = 1; tr(how + ' → Looper ' + (DV.looper.open ? '열기' : '닫기'), 'o', 'S01 4.21'); }
    else if (cc === 93) { DV.lock = !DV.lock; tr(how + ' → Lock Screen ' + (DV.lock ? '켜짐' : '꺼짐'), 'o', 'S01 4.21'); }
    else if (cc === 90) { DV.ui.hf = !DV.ui.hf; tr(how + ' → Hands-Free ' + (DV.ui.hf ? '열기' : '닫기'), 'o', 'S01 4.21'); }
    else if (cc >= 94 && cc <= 97) { var M = { 94: 'stomp', 95: 'hybrid', 96: 'setlist', 97: 'rig' }[cc]; setFsMode(M); tr(how + ' → 풋스위치 모드 ' + { stomp: 'Stomp', rig: 'Rig', hybrid: 'Hybrid', setlist: 'Setlist' }[M], 'o', 'S01 4.21'); }
    else if (cc >= 75 && cc <= 88) {
      i = cc - 75;
      if (pathOf().split) tr('분할 경로에서 Block 번호가 어느 칸인지는 매뉴얼 미기재 · 모형은 화면 칸 번호', 'u');
      if (slotAt(i)) setOn(i, !slotAt(i).on, how + ' (Block ' + (i + 1) + ' Toggle)'); else tr(how + ' → ' + (i + 1) + '번 칸이 비어 있음', 'o', 'S01 4.21');
    } else tr(how + ': 이 가상 기기에는 그 기능의 모형이 없음 (매뉴얼 4.21 표에는 있음)', 'c');
    e.res = resFrom(e.t0);
  }
  function dvBrief() {
    var o = overlay(), MN = { stomp: 'Stomp', rig: 'Rig', hybrid: 'Hybrid', setlist: 'Setlist' };
    var scr = o ? ({ tuner: 'Tuner', looper: 'Looper', mode: '모드 선택', dlg: '확인 창', hf: 'Hands-Free', info: DV.ui.info }[o] || o) : (DV.lock ? 'Lock Screen' : 'Main');
    return '지금: Rig <b>' + esc(DV.cur.name) + (DV.star ? ' *' : '') + '</b> · Scene <b>' + esc(DV.scene || '—') + '</b> · Bank <b>' + DV.bank + '</b> · ' + MN[DV.mode] + ' 모드 · 페달 ' + DV.expSide + ' ' + DV.expPos + ' % · ♩ ' + DV.tempo + ' · 화면 ' + esc(scr);
  }
  function midiPage() {
    var x = DV.cur, ev = DV.midi || [], CC = {};
    (D.midi && D.midi.controlChanges || []).forEach(function (c) { CC[c.cc] = c.action; });
    function btn(cc, label, val) { return '<button type="button" class="btn" data-dv="midi" data-a="' + cc + '" data-b="' + (val === undefined ? 127 : val) + '"><b>CC#' + cc + '</b><span>' + esc(label) + '</span></button>'; }
    var groups = MIDIG.map(function (g) { return '<div class="mg"><h4>' + esc(g[0]) + '</h4><div class="mgrid">' + g[1].map(function (c) { return btn(c[0], CC[c[0]] || c[1]); }).join('') + '</div></div>'; }).join('');
    function fsb(cc, v) { return '<button type="button" class="btn sm" data-dv="midi" data-a="' + cc + '" data-b="' + v + '">' + (v ? '127 누름' : '0 뗌') + '</button>'; }
    var fs = '<div class="mg"><h4>내장 풋스위치 (127 누름 · 0 뗌) ' + evTag('o', 'S01 4.21') + '</h4><div class="mfs">' + [1, 2, 3].map(function (n) { return '<div><b>FS' + n + ' · CC#' + (48 + n) + '</b><div class="row">' + fsb(48 + n, 127) + fsb(48 + n, 0) + '</div></div>'; }).join('') + '</div>' +
      '<p class="small mut">127만 보내면 길게 기능 실행 (예: FS3 Tuner)</p></div>';
    var blocks = '<div class="mg"><h4>블록 On/Off · CC#75~88</h4><div class="mblk">' + x.slots.map(function (b, i) { return '<button type="button" class="btn sm' + (b && b.on ? ' on' : '') + '" data-dv="midi" data-a="' + (75 + i) + '" data-b="127"' + (b ? '' : ' disabled') + ' aria-label="CC#' + (75 + i) + ' Block ' + (i + 1) + ' Toggle' + (b ? ': ' + esc(b.name) + (b.on ? ' 켜짐' : ' 꺼짐') : ' · 빈 칸') + '"><b>' + (75 + i) + '</b>' + (b ? esc(abbr(b)) : '—') + '</button>'; }).join('') + '</div></div>';
    var pedal = '<div class="mg"><h4>CC#1 내장 페달 위치 (0~127)</h4><div class="fd"><label for="dvmidi1">CC#1 값</label><input id="dvmidi1" type="range" min="0" max="127" step="1" value="' + Math.round(DV.expPos * 1.27) + '" data-midi1="1"><output id="dvmidi1v">' + Math.round(DV.expPos * 1.27) + '</output></div></div>';
    var pc = '<div class="mg"><h4>Program Change · Rig 호출 ' + evTag('o', 'S01 4.6') + '</h4><div class="mgrid">' + DV.rigs.slice(0, 6).map(function (id) { var r = JSON.parse(DV.saved[id]); return '<button type="button" class="btn' + (id === x.id ? ' on' : '') + '" data-dv="midi" data-a="pc" data-b="' + r.prog + '"><b>PC ' + r.prog + '</b><span>' + esc(r.name) + '</span></button>'; }).join('') + '</div></div>';
    var flow = '<ol class="mflow" aria-live="polite">' + (ev.length ? ev.map(function (e, j) { return '<li' + (j === 0 && Date.now() - e.t < 1500 ? ' class="new"' : '') + '><span class="msg">' + esc(e.m) + '</span><i aria-hidden="true"></i><span class="res">' + esc(e.res || '—') + '</span></li>'; }).join('') : '<li class="idle"><span class="msg">아직 받은 메시지 없음</span><i aria-hidden="true"></i><span class="res">위 단추를 누르면 외부 MIDI 기기가 보낸 것처럼 가상 기기로 들어감</span></li>') + '</ol>';
    var out = '<div class="card"><h3>Flex Prime 송신 MIDI (MIDI Out) ' + evTag('o', 'S01 4.6.4') + '</h3>' +
      '<ol class="mout"><li><b>Rig 로드</b><span>Hardware Assign의 MIDI SEND</span></li><li><b>Scene 켜짐</b><span>Scene Edit의 MIDI OUT</span></li><li><b>풋스위치</b><span>할당 칸 → MIDI OUT → New/Edit…</span></li></ol>' +
      '<p class="small">최대 5개: PC · CC · Note On/Off → 3.5 mm MIDI Out (Type A) · TEST로 즉시 송신 · 프리셋 저장 · PC 송신은 Global Settings > MIDI > Prog Change ' + evTag('o', 'S01 4.19.8') + '</p>' +
      '<p class="small mut">MIDI Clock 수신만 · MIDI Out 설정 화면 생략 (흐름 그림) ' + evTag('c') + ' · 17 문서</p></div>';
    return '<div class="card lab" data-labk="midi"><h3>MIDI 외부 제어</h3>' +
      '<p class="small">외부 기기 → 3.5 mm MIDI In (Type A) 또는 USB-MIDI → Flex Prime · 대부분 값 무관 실행 · CC#1·2 값 = 위치 · CC#49~51 127·0 짝 · CC#64 반복 탭 ' + evTag('o', 'S01 4.21') + '</p>' +
      '<div class="mlane"><span>외부 MIDI 기기</span><i aria-hidden="true"></i><span>MIDI In</span><i aria-hidden="true"></i><span>가상 기기</span></div>' + flow +
      fs + groups + pedal + pc + blocks +
      '<p class="small mut">생략: Drum Machine·Looper 세부·Practice Tool·External Expression (전체 표 17 문서) · 반응 이상 시 컨트롤러 CC Toggle/Momentary 전환 (매뉴얼 권고)</p></div>' + out;
  }
  // ------------------------------------------------ connection lab: ports and where the sound stops (V01-V04)
  var PORTS = [
    ['in', 'Guitar Input', '뒤', '입력', '1/4" TS 기타 케이블', '기타를 여기에. EXP 단자와 헷갈리기 쉬움'],
    ['exp', 'Expression Pedal Input', '뒤', '입력', '1/4" TRS', '보조 익스프레션 페달 (본체 페달과 별개)'],
    ['send', 'FX Send', '뒤', '출력', '1/4" TRS (스테레오는 Global Settings > Audio)', '외부 이펙터·앰프 리턴으로. FX Loop를 쓰면 잔향 이어짐이 안 됨'],
    ['ret', 'FX Return', '뒤', '입력', '1/4" TRS', '외부 이펙터 출력·앰프 센드에서'],
    ['out', 'Outputs L/Mono · R', '뒤', '출력', '1/4" TRS ×2', 'L/Mono만 연결 = 모노 · 앰프/라인 레벨 (Global Settings > Audio)'],
    ['ph', 'Phones', '뒤', '출력', '3.5 mm TRS 스테레오', '이 프로젝트 방식 A: Phones → THR-II AUX (F01). MAIN 노브가 음량'],
    ['aux', 'Aux Input', '뒤', '입력', '3.5 mm TRS', '휴대폰 음악 → 출력으로 직행: 모델링·이펙트·루퍼·MAIN 노브의 영향을 받지 않음'],
    ['mi', 'MIDI In', '뒤', '입력', '3.5 mm TRS → MIDI DIN (Type A 어댑터)', '오디오 기기·헤드폰을 꽂으면 안 됨'],
    ['mo', 'MIDI Out/Thru', '뒤', '출력', '3.5 mm TRS → MIDI DIN (Type A)', '오디오 기기·헤드폰을 꽂으면 안 됨'],
    ['usb', 'USB-B', '뒤', '입출력', 'USB-B 케이블 (컴퓨터·아이폰 USB-C)', '오디오 인터페이스 + Rig·프리셋·셋리스트·루프 가져오기/내보내기. USB Audio를 쓰면 잔향 이어짐이 안 됨'],
    ['pw', 'Power', '뒤', '입력', '전용 어댑터', '뒤 통풍구를 막지 말 것']
  ];
  // v0.34.1: the back of the unit, its sockets by the size of their plug (this is also the cable); an arrow into or out of the
  // hole is the direction. The one picked has its cable drawn: plug, way of the signal, what stands at the other end
  var PORTG = [['1/4"', ['in', 'exp', 'send', 'ret', 'out']], ['3.5 mm', ['ph', 'aux', 'mi', 'mo']], ['', ['usb', 'pw']]];
  var PORTTO = { 'in': '기타', exp: '보조 페달', send: '외부 이펙터', ret: '외부 이펙터', out: '앰프 · 라인', ph: 'THR-II AUX', aux: '휴대폰', mi: 'MIDI DIN', mo: 'MIDI DIN', usb: '컴퓨터 · 아이폰', pw: '전용 어댑터' };
  function jackSvg(id, dir, big) {
    var r = big ? 13 : 9, h = id === 'usb' ? '<rect class="nu" x="9" y="9" width="26" height="26" rx="4"/><rect class="ho" x="15" y="14" width="14" height="16" rx="2"/>' : id === 'pw' ? '<circle class="nu" cx="22" cy="22" r="13"/><circle class="ho" cx="22" cy="22" r="8.5"/><circle class="pi" cx="22" cy="22" r="2.5"/>' :
      '<path class="nu" d="' + (big ? 'M14 7h16l8 15-8 15H14L6 22z' : 'M22 9a13 13 0 1 0 0 26 13 13 0 1 0 0-26') + '"/><circle class="ho" cx="22" cy="22" r="' + (big ? 9 : 5.5) + '"/>';
    return '<svg class="jk" viewBox="0 0 60 44" aria-hidden="true">' + h + '<path class="ar" d="' + (dir === '출력' ? 'M42 22h13M50.5 17.5 55 22l-4.5 4.5' : dir === '입력' ? 'M55 22H42M46.5 17.5 42 22l4.5 4.5' : 'M42 22h14M52.5 18l3.5 4-3.5 4M45.5 18 42 22l3.5 4') + '"/></svg>';
  }
  function cableSvg(P, to) {
    var trs = !/TS 기타/.test(P[4]), d = P[3], plug = P[0] === 'usb' ? '<rect class="pg" x="0" y="17" width="34" height="22" rx="4"/><rect class="pm" x="34" y="20" width="0" height="0"/>' :
      '<path class="pm" d="M0 28l6-5h30v10H6z"/>' + (trs ? '<path class="rn" d="M14 23v10"/>' : '') + '<path class="rn" d="M9 23v10"/><rect class="pg" x="36" y="19" width="30" height="18" rx="5"/>';
    return '<svg class="cbl" viewBox="0 0 358 56" role="img" aria-label="' + esc((d === '입력' ? to + ' → ' + P[1] : d === '출력' ? P[1] + ' → ' + to : P[1] + ' ↔ ' + to)) + '">' + plug + '<path class="cl" d="' + (P[0] === 'usb' ? 'M34 28c40 0 56 14 96 14s40-14 94-14' : 'M66 28c40 0 40 14 80 14s40-14 78-14') + '"/><path class="ar" d="' + (d === '입력' ? 'M152 35l-8 7 8 7' : d === '출력' ? 'M140 35l8 7-8 7' : 'M148 35l8 7-8 7M140 35l-8 7 8 7') + '"/><rect class="tb" x="224.5" y="8.5" width="133" height="39" rx="12"/><text x="291" y="32">' + esc(to) + '</text></svg>';
  }
  // [the port map, the signal trace]. v0.31.0: a phone without records reads neither this project's connection (방식 A) nor the
  // two THR-II parts of the trace
  function connPage() {
    var gen = general(), p = DV.ui.port || 'ph', P = PORTS.filter(function (x) { return x[0] === p; })[0], c = DV.conn;
    var cur = DV.cur, ol = outLevel();
    var nodes = [
      ['기타 볼륨', c.gv > 0, '기타 볼륨 노브 0', 'gv'],
      ['케이블 → Guitar Input', c.cable, '케이블 빠짐 또는 EXP 단자 연결 · Guitar Input(1/4" TS) 확인', 'cable'],
      ['Input Gain·Gate', cur.io.gain > -60 && !(cur.io.thr > -10), cur.io.gain <= -60 ? 'Input Gain −60 dB' : 'Gate Thrsh가 너무 높아 연주가 문턱을 못 넘음 (' + cur.io.thr + ' dB)', ''],
      ['Rig 블록 (볼륨·튜너)', ol.v > 0 || !ol.why || /Rig Vol/.test(ol.why), ol.why || '', ''],
      ['Rig Vol', cur.io.vol > -60, 'Rig Vol −60 dB (Output Settings)', ''],
      ['MAIN 노브', DV.main > 0, 'MAIN 노브 0 (Main·Phones 무음)', ''],
      ['Phones → THR AUX 케이블', c.aux, '3.5 mm 케이블 확인 (한쪽만 들리면 TRS인지)', 'aux'],
      ['THR-II AUDIO 노브', c.thr > 0, 'THR AUDIO 노브 0 (AUX 음량 = AUDIO 노브)', 'thr']
    ];
    if (gen) nodes = nodes.slice(0, 6);
    var stop = -1;
    nodes.forEach(function (n, i) { if (stop < 0 && !n[1]) stop = i; });
    var to = gen && p === 'ph' ? '헤드폰' : PORTTO[p];
    return ['<section class="pmap"><h3>포트 지도 ' + evTag('o', 'S01 3.2') + '</h3><div class="ports">' + PORTG.map(function (g) {
      return '<div class="pr" role="group" aria-label="' + esc(g[0] || 'USB · 전원') + '">' + (g[0] ? '<span class="sz" aria-hidden="true">' + esc(g[0]) + '</span>' : '') + g[1].map(function (id) {
        var x = PORTS.filter(function (y) { return y[0] === id; })[0];
        return '<button type="button" class="port' + (id === p ? ' on' : '') + '" data-dv="port" data-a="' + id + '" aria-pressed="' + (id === p) + '" title="' + esc(x[3]) + '">' + jackSvg(id, x[3], g[0] === '1/4"') + '<span>' + esc(x[1]) + '</span></button>';
      }).join('') + '</div>';
    }).join('') + '</div>' +
      '<dl class="kv prt"><dt class="vh">방향</dt><dd class="wd">' + cableSvg(P, to) + '<span class="vh">' + esc(P[3]) + ' (' + esc(P[2]) + '판)</span></dd><dt class="vh">케이블</dt><dd class="wd"><b>' + esc(P[4]) + '</b></dd><dt>' + SIGN.get('warn', { n: '주의' }) + '</dt><dd>' + esc(gen && p === 'ph' ? 'MAIN 노브가 음량' : P[5]) + '</dd></dl></section>',
      '<section class="trc"><h3>신호 끊김 추적 ' + evTag('c') + '</h3>' + SIGN.note('기타 → 스피커 순서 · 첫 빨간 칸 = 점검 지점 · Rig 값은 위 가상 기기 상태 사용') +
      '<ol class="chainx">' + nodes.map(function (n, i) {
        var st = stop < 0 || i < stop ? 'ok' : (i === stop ? 'stop' : 'after');
        var ctl = n[3] === 'gv' ? '<input type="range" min="0" max="10" step="0.5" value="' + c.gv + '" data-conn="gv" aria-label="기타 볼륨">' : (n[3] === 'thr' ? '<input type="range" min="0" max="10" step="0.5" value="' + c.thr + '" data-conn="thr" aria-label="THR AUDIO">' : (n[3] ? sb('conntog', c[n[3]] ? '연결됨' : '빠짐', { a: n[3], on: c[n[3]] }) : ''));
        return '<li class="' + st + '"><b>' + esc(n[0]) + '</b>' + ctl + (i === stop ? '<span class="why">' + esc(n[2]) + '</span>' : '') + '</li>';
      }).join('') + '</ol>' + (stop < 0 ? '<p class="small">신호 정상 · 그래도 무음이면 ' + (gen ? '<a href="' + H('diag', 'troubles') + '">증상별</a>' : 'THR 전원·AUX 모드 → 04 문서 E01~') + '</p>' : '') + '</section>'];
  }

  // ------------------------------------------------ guided practice (실습): each step checks the device state
  // Each step: [what to do, done when, where to look (spotlight; the last visible match wins), look-only step].
  // A step counts only after an action taken while it is the current step, unless it is look-only (GPT review C19).
  var HWGO = '[data-dv="hwmenu"],[data-dv="hw"]', GLOB = '[data-dv="menu"],[data-dv="menugo"][data-a="global"]';
  var TASKS = [
    { id: 'P01', t: 'Hardware Assign 위치', rig: null, ref: 'S01 4.6', s: [
      ['오른쪽 위 풋스위치 아이콘 탭', function () { return DV.ui.pop === 'hw' || DV.ui.scr === 'hw'; }, '[data-dv="hwmenu"]'],
      ['메뉴 → Hardware Assign', function () { return DV.ui.scr === 'hw'; }, '[data-dv="hw"]'],
      ['왼쪽 위 ← → 메인 화면', function () { return DV.ui.scr === 'main' && !DV.ui.pop; }, '[data-dv="back"]']] },
    { id: 'P02', t: '한 번 탭 · 두 번 탭', rig: 'HYSTERIA', ref: 'S01 4.1.2', s: [
      ['블록 한 번 탭 → 오른쪽 위 ON 단추', function () { return DV.ui.sel !== null; }, '#dvpath .sl:not(.empty)'],
      ['ON 단추로 끄고 켜기 (* 없음)', function () { return DV.flags.onoff && !DV.star; }, '#dvselbar [data-dv="onoff"]'],
      ['같은 블록 두 번 탭 → 블록 설정', function () { return DV.ui.scr === 'block'; }, '#dvpath .sl.sel'],
      ['← → 메인', function () { return DV.ui.scr === 'main'; }, '[data-dv="back"]']] },
    { id: 'P03', t: '블록 추가·이동·저장', rig: null, ref: 'S01 4.3.4', s: [
      ['+ → New Rig (빈 Rig)', function () { return /^U/.test(DV.cur.id) && DV.flags.newrig; }, '[data-dv="plus"],[data-dv="newrig"]'],
      ['빈 칸 탭 → 종류 → 모델', function () { return DV.cur.slots.some(function (b) { return b; }); }, '#dvpath .sl.empty,[data-dv="addsec"],[data-dv="addmodel"]'],
      ['이름 옆 * 확인 (블록 추가 = * 조건)', function () { return DV.star; }, '.s-name .star', true],
      ['블록 선택 → 이동 → 다른 칸 탭', function () { return DV.flags.moved; }, function () { return DV.ui.move !== null ? '#dvpath .sl.empty' : DV.ui.sel !== null ? '[data-dv="move"]' : '#dvpath .sl:not(.empty)'; }],
      ['저장 아이콘 → Save', function () { return DV.flags.saved && !DV.star; }, '[data-dv="savemenu"],[data-dv="save"]']] },
    { id: 'P04', t: 'TAIL과 신호 경로', rig: null, ref: 'S01 4.3.2', s: [
      ['TAIL 켜기', function () { return DV.cur.tail; }, '[data-dv="tail"]'],
      ['경로 아이콘 → Middle Split 3-4-3', function () { return DV.cur.path === 'M343'; }, '[data-dv="pathmenu"],[data-dv="setpath"][data-a="M343"]'],
      ['MIX 두 번 탭 → Mix 설정', function () { return DV.ui.scr === 'mix'; }, '[data-dv="mixnode"]'],
      ['← → 메인', function () { return DV.ui.scr === 'main'; }, '[data-dv="back"]']] },
    { id: 'P05', t: '풋스위치 모드 Stomp·Rig', rig: 'YOU', ref: 'S01 4.5', s: [
      ['FS1 길게 (1초 넘게)', function () { return DV.ui.mode === 1; }, '[data-dfs="1"]'],
      ['FS2 → Rig 모드', function () { return DV.mode === 'rig'; }, '[data-dfs="2"]'],
      ['FS2+FS3 동시 → 다음 Rig 3개', function () { return DV.rbank > 0; }, '[data-dcombo="23"]'],
      ['FS1 → 그 묶음 첫 Rig 로드', function () { return DV.flags.rigload; }, '[data-dfs="1"]'],
      ['FS1 길게 → FS1 → Stomp 모드', function () { return DV.mode === 'stomp'; }, '[data-dfs="1"]']] },
    { id: 'P06', t: 'Scene과 Rig 구분', rig: 'LEMON', ref: 'S01 4.6.2', s: [
      ['FS2 → 다른 Scene (Rig 이름 그대로, * 없음)', function () { return DV.cur.id === 'LEMON' && DV.scene && DV.scene !== DV.cur.saved && !DV.star; }, '[data-dfs="2"]'],
      ['FS2+FS3 동시 → 다음 Rig', function () { return DV.cur.id !== 'LEMON'; }, '[data-dcombo="23"]'],
      ['FS1+FS2 동시 → LEMON (저장 상태 복귀)', function () { return DV.cur.id === 'LEMON' && DV.scene === DV.cur.saved; }, '[data-dcombo="12"]']] },
    { id: 'P07', t: 'Bank B와 Switch-Doubling', rig: 'HYSTERIA', ref: 'S01 4.19.1', s: [
      ['FS2 길게 → Bank B', function () { return DV.bank === 'B'; }, '[data-dfs="2"]'],
      ['FS1 → B1 BASS RIFF', function () { return DV.scene === 'B1 BASS RIFF'; }, '[data-dfs="1"]'],
      ['앰프·캐비닛 B 표시 확인', function () { return DV.cur.slots.some(function (b) { return b && b.x2 === 'switch' && b.side === 'B'; }); }, '#dvpath .sl .x2', true],
      ['FS2 길게 → Bank A', function () { return DV.bank === 'A'; }, '[data-dfs="2"]']] },
    { id: 'P08', t: 'Wham 페달 할당 (Auto-Engage)', rig: 'HYSTERIA', ref: 'S01 4.6.3', s: [
      ['풋스위치 아이콘 → Hardware Assign → EXP 확인 (Auto-Engage, 페달 A = Chord Wham · Pitch)', function () { return DV.ui.scr === 'hw' && DV.ui.expEdit === 'A'; }, HWGO + ',[data-dv="expedit"][data-a="A"]'],
      ['← 메인 · 페달 이동 → Chord Wham 켜짐', function () { return Object.keys(DV.auto).some(function (k) { return DV.auto[k]; }); }, '[data-dv="back"],.pedal'],
      ['페달 0 %(Toe Up) → 300 ms 뒤 꺼짐', function () { return DV.flags.autooff; }, '.pedal']] },
    { id: 'P09', t: '볼륨 0 무음 원인', rig: 'LEMON', ref: 'S01 4.19.9', s: [
      ['페달 0 % → 힐 40 %라 소리 남음 (무음은 기기 볼륨 또는 튜너)', function () { return DV.cur.id === 'LEMON' && DV.expPos === 0 && outLevel().v > 0; }, '.pedal'],
      ['Menu → Global Settings → Engage Tuner when Vol. is at 0% = On', function () { return DV.g.tuner0; }, GLOB + ',[data-dv="gset"][data-a="tuner0"][data-b="On"]'],
      ['페달을 올렸다가 0 % → 튜너가 열림', function () { return DV.tuner.on; }, '[data-dv="back"],.pedal'],
      ['FS3 → 튜너 나가기', function () { return !DV.tuner.on; }, '[data-dfs="3"]']] },
    { id: 'P10', t: '저장 확인 창', rig: 'YOU', ref: 'S01 4.3.4', s: [
      ['블록 하나 삭제 (두 번 탭 → Delete) → *', function () { return DV.star; }, '#dvpath .sl:not(.empty),[data-dv="bdel"]'],
      ['FS1+FS2 동시 → 확인 창', function () { return DV.ui.dlg && DV.ui.dlg.t === 'unsaved'; }, '[data-dcombo="12"]'],
      ['Discard → 새 Rig, 원래 Rig는 저장 상태 그대로', function () { return DV.flags.discard; }, '[data-dv="dlg"][data-a="discard"]']] },
    { id: 'P11', t: '튜너와 루퍼', rig: null, ref: 'S01 4.11', s: [
      ['FS3 길게 → 튜너', function () { return DV.tuner.on; }, '[data-dfs="3"]'],
      ['FS1 → Mute 바꾸기', function () { return DV.flags.mute; }, '[data-dfs="1"]'],
      ['FS3 → 나가기', function () { return !DV.tuner.on; }, '[data-dfs="3"]'],
      ['Menu → Global Settings → FS2 길게 = Looper', function () { return DV.g.fs2 === 'Looper'; }, GLOB + ',[data-dv="gset"][data-a="fs2"][data-b="Looper"]'],
      ['FS2 길게 → 루퍼, FS2 녹음 → FS2 재생', function () { return DV.looper.layers >= 1; }, '[data-dv="back"],[data-dfs="2"]'],
      ['FS3 길게 → 나가기', function () { return !DV.looper.open; }, '[data-dfs="3"]']] },
    { id: 'P12', t: '토 스위치 조작', rig: 'LEMON', ref: 'S01 4.6.3', s: [
      ['페달 50 %에서 TOE → 바뀌지 않음', function () { return DV.flags.toefail; }, '.pedal,[data-dv="toe"]'],
      ['페달 100 %에서 TOE → 페달 B', function () { return DV.expSide === 'B'; }, '.pedal,[data-dv="toe"]']] },
    { id: 'P13', t: 'Setlist와 빈 칸', rig: null, ref: 'S01 4.9', s: [
      ['FS1 길게 → FS2 길게 → Setlist 모드', function () { return DV.mode === 'setlist'; }, '[data-dfs="1"],[data-dfs="2"]'],
      ['FS3 → 다음 셋리스트 (빈 칸 연습)', function () { return DV.setShown === 1; }, '[data-dfs="3"]'],
      ['FS1 → 진입 (첫 Rig 로드)', function () { return DV.list === 1; }, '[data-dfs="1"]'],
      ['FS2 → [Empty] 칸은 꺼짐', function () { return DV.flags.empty; }, '[data-dfs="2"]']] },
    { id: 'P14', t: 'Momnt와 Hold', rig: null, ref: 'S01 4.6.1', s: [
      ['Hardware Assign → FS2 칸 → 블록 하나 → On', function () { return DV.cur.fs.A[1].t === 'block'; }, HWGO + ',[data-dv="fsbox"][data-a="1"],[data-dv="pickb"],[data-dv="pickp"]'],
      ['FS2 Latch → Momnt', function () { return DV.cur.fs.A[1].mode === 'Momnt'; }, '[data-dv="fsmode"][data-a="1"]'],
      ['← 메인 · FS2 누르고 있기 → 누르는 동안만 On (Hold 없음)', function () { return DV.flags.momnt; }, '[data-dv="back"],[data-dfs="2"]']] },
    { id: 'P15', t: '탭 템포', rig: null, ref: 'S01 4.6', s: [
      ['Hardware Assign → FS3 칸 → Tempo', function () { return DV.cur.fs.A[2].t === 'tempo'; }, HWGO + ',[data-dv="fsbox"][data-a="2"],[data-dv="pickf"][data-a="tempo"]'],
      ['← 메인 · FS3 박자 맞춰 3번 이상', function () { return DV.taps.length >= 3 && DV.flags.tapped; }, '[data-dv="back"],[data-dfs="3"]']] }
  ];
  var TASKK = {}; TASKS.forEach(function (t) { TASKK[t.id] = t; });
  // v0.34.2 (m2-3): every practice starts from one state of the device, whatever was done before it: its Rig as it is stored (the
  // one that is on, where it names none), Stomp mode, Bank A, the Global Settings the steps are written for. Those of the person
  // come back when the practice ends or is stopped (taskEnd) and are the ones that are kept meanwhile (dvSaveG)
  var TASKG = { fn: 'On Release', fs2: 'Bank A/B', fs3: 'Tuner', confirm: true, tuner0: false };
  function taskStart(id) {
    var t = TASKK[id], to, how = '실습 ' + id, dif; if (!t) return;
    taskEnd();
    DV.task = null; DV.done = null; DV.tmiss = null;
    if (t.rig && DV.rigs.indexOf(t.rig) < 0) { DV.tmiss = id; tr(how + ' · ' + t.rig + ' Rig이 가상 기기 목록에 없음', 'c'); return; }
    to = t.rig || DV.cur.id;
    if (DV.star && DV.g.confirm) { DV.ui.dlg = { t: 'unsaved', to: to, how: how, task: id }; tr(how + '은(는) ' + rigName(to) + '로 전환 · 저장 안 된 변경(*) 확인', 'o', 'S01 4.3.4'); return; }
    if (DV.cur.id !== to) dvReqLoad(to, how);
    else dvLoad(to, false, how); // the same Rig too: its Scene, its pedal (P12 leaves B on) and what was switched
    dif = Object.keys(TASKG).filter(function (k) { return DV.g[k] !== TASKG[k]; });
    if (dif.length) { DV.gWas = DV.g; DV.g = {}; Object.keys(TASKG).forEach(function (k) { DV.g[k] = TASKG[k]; }); tr(how + ' 동안 Global Settings: FS2 길게 Bank A/B · FS3 길게 Tuner · On Release', 'c'); }
    else { DV.gWas = {}; Object.keys(DV.g).forEach(function (k) { DV.gWas[k] = DV.g[k]; }); }
    DV.ui.scr = 'main'; DV.ui.pop = null; DV.ui.sel = null; DV.ui.move = null; DV.ui.mode = 0; DV.ui.hf = false; DV.ui.info = ''; DV.ui.dlg = null; DV.tuner.on = false; DV.looper.open = false;
    DV.mode = 'stomp'; DV.list = -1; DV.rbank = 0; DV.setShown = 0; DV.bank = 'A'; DV.lock = false; DV.taps = [];
    DV.flags = {}; DV.task = id; DV.tstep = 0; DV.tact = DV.act || 0;
    tr('실습 ' + id + ' 시작: ' + t.t, 'c');
  }
  function taskEnd() {
    var was = DV.gWas; if (!was) return;
    DV.gWas = null;
    if (Object.keys(was).some(function (k) { return was[k] !== DV.g[k]; })) { DV.g = was; tr('Global Settings를 실습 전으로 되돌림', 'c'); }
  }
  function taskCheck() {
    var t = DV.task && TASKK[DV.task];
    if (!t) return;
    while (DV.tstep < t.s.length) {
      var st = t.s[DV.tstep];
      if (!st[1]() || (!st[3] && (DV.act || 0) <= (DV.tact || 0))) break;
      DV.tstep++; DV.tact = DV.act || 0;
    }
    if (DV.tstep >= t.s.length) {
      if (!(REC.prac[t.id] && REC.prac[t.id].st === 'done')) { REC.prac[t.id] = { t: stamp(), st: 'done' }; saveRec(); }
      tr('실습 ' + t.id + ' 완료', 'c');
      DV.done = t.id; DV.task = null; taskEnd();
    }
  }
  function spot() {
    $$('.spot').forEach(function (el) { el.classList.remove('spot'); });
    var t = DV && DV.task && TASKK[DV.task], st = t && t.s[DV.tstep];
    if (!t && DV) DV.spotAt = null;
    if (!st || !st[2]) return;
    var cand = null, at = '', c = $('#dvcoach'), r, top, end;
    (typeof st[2] === 'function' ? st[2]() : st[2]).split(',').forEach(function (sel) { var el = $$(sel.trim()).filter(function (x) { return x.getClientRects().length; })[0]; if (el) { cand = el; at = sel; } });
    if (!cand) return;
    cand.classList.add('spot');
    // v0.34.2 (m2-10): a new place to press that is not on the screen comes onto it (the switches are 900 px below the top)
    at = DV.task + DV.tstep + at;
    if (DV.spotAt === at) return;
    DV.spotAt = at;
    // seen between the words (they stick at the top edge, but not in low landscape) and the tab bar; else in the middle of that
    r = cand.getBoundingClientRect(); end = $('nav.tabs').getBoundingClientRect().top; top = Math.max(c ? c.getBoundingClientRect().bottom : 0, $('.hdr').getBoundingClientRect().bottom, 0);
    if (r.top >= top && r.bottom <= end) return;
    cand.scrollIntoView({ block: 'nearest', inline: 'nearest' }); r = cand.getBoundingClientRect();
    top = c && getComputedStyle(c).position === 'sticky' ? c.offsetHeight : 0;
    window.scrollBy(0, r.top - top - Math.max(0, (end - top - r.height) / 2));
  }
  function coachHtml() {
    if (DV.done && !DV.task) { var d = TASKK[DV.done]; return '<div class="coach done"><b>' + esc(d.id + ' ' + d.t) + ' 완료</b><span>기록 저장 ' + evTag('o', d.ref) + '</span>' + sb('coachx', '닫기', { cls: 'btn sm' }) + '</div>'; }
    if (DV.tmiss) return '<div class="coach done"><b>' + esc(DV.tmiss + ' ' + TASKK[DV.tmiss].t) + '</b><span>이 실습의 Rig ' + esc(TASKK[DV.tmiss].rig) + '이(가) 가상 기기 목록에 없음 · Rig 목록 › 되돌리기</span>' + sb('coachx', '닫기', { cls: 'btn sm' }) + '</div>';
    var t = DV.task && TASKK[DV.task];
    if (!t) return '';
    var cs = t.s[DV.tstep];
    return '<div class="coach" aria-live="polite"><div class="ch"><span class="k">실습 ' + esc(t.id) + ' ' + esc(t.t) + ' · ' + Math.min(DV.tstep + 1, t.s.length) + '/' + t.s.length + '</span>' + sb('coachstop', '중지', { cls: 'btn sm' }) + '</div>' +
      (cs ? '<p class="now">' + esc(cs[0]) + '</p>' + (cs[2] ? (dvView() === 'sig' ? '<p class="where">터치스크린 단계 ' + sb('view', '화면 확대', { a: 'scr', cls: 'btn sm' }) + '</p>' : '<p class="where">흰 테두리 = 누를 곳</p>') : '') : '') +
      '<ol>' + t.s.map(function (s, i) { return '<li class="' + (i < DV.tstep ? 'ok' : (i === DV.tstep ? 'cur' : '')) + '">' + esc(s[0]) + '</li>'; }).join('') + '</ol></div>';
  }
  function tasksPage() {
    return '<h3 class="sech">실습 목록</h3>' + SIGN.note('단계별 가상 기기 상태 확인 · 완료 시 기록 저장') + '<ul class="list tasks">' +
      TASKS.map(function (t) { var dn = REC.prac[t.id] && REC.prac[t.id].st === 'done'; return '<li><button type="button" data-dv="task" data-a="' + t.id + '"><span class="tno' + (dn ? ' dn' : '') + '">' + (dn ? '✓' : t.id.slice(1)) + '</span><span class="grow"><b>' + esc(t.t) + '</b><span class="small mut">' + t.s.length + '단계' + (t.rig ? ' · ' + esc(rigName(t.rig)) : '') + '</span></span><span class="chev"></span></button></li>'; }).join('') + '</ul>';
  }
  function labsPage(k) {
    var seg = '<div class="seg" role="group" aria-label="원리 실험">' + LABORDER.map(function (x) { return '<button type="button" data-go="' + H('dev', 'lab', x) + '" aria-pressed="' + (x === k) + '">' + esc(LABDEF[x].t.split(': ')[0]) + '</button>'; }).join('') + '</div>';
    if (k === 'midi') return seg + midiPage().replace('<div class="mlane">', '<p class="mbrief" id="dvbrief">' + dvBrief() + '</p><div class="mlane">') +
      '<div class="devwrap mini">' + viewSwitch() + hwPanel() + '</div><div class="card"><h3>풋스위치 기록</h3><div id="dvfstl">' + fsTimeline() + '</div></div>';
    return seg + labPage(k);
  }
  var DEVTABS = [['', '조작'], ['tasks', '실습'], ['labs', '원리'], ['conn', '연결']];
  V.dev = function (p) {
    if (!DV) dvInit();
    var a = p[0] || '', sub = '';
    var arg = p.join('--'), fresh = arg !== DV.lastArg;
    DV.lastArg = arg;
    if (a === 'task' && TASKK[p[1]]) { if (fresh) taskStart(p[1]); a = ''; }
    else if (a === 'lab') { sub = LABDEF[p[1]] ? p[1] : 'eq'; a = 'labs'; }
    else if (DV.saved[a] && RIG[a]) { if (fresh && DV.cur.id !== a) dvReqLoad(a, 'Rig 화면에서'); a = ''; }
    var tab = a === 'tasks' || a === 'labs' || a === 'conn' ? a : '';
    var head = '<h2>가상 기기' + mark('가상') + '<span class="mut">공식 매뉴얼 v5.2.0 동작 모형</span></h2>' +
      '<div class="seg" role="group" aria-label="가상 기기 화면"><a class="btn devexit" href="#home">홈</a>' + DEVTABS.map(function (t) { return '<button type="button" data-go="' + (t[0] ? H('dev', t[0]) : '#dev') + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'tasks') return head + tasksPage();
    if (tab === 'labs') return head + labsPage(sub || 'eq');
    if (tab === 'conn') {
      connSeen();
      // v0.31.0: 배우기 of a phone without records leads here for the connectors (nextCue), so the port map comes before the unit
      var gen = general(), unit = '<div class="devwrap mini"' + (gen ? ' style="margin-top:10px"' : '') + '>' + viewSwitch() + hwPanel() + '</div>', C = connPage();
      return head + (gen ? C[0] + unit + C[1] : unit + C[0] + C[1]);
    }
    return head + '<div id="dvcoach">' + coachHtml() + '</div><div class="devwrap"><div class="dvmain">' + viewSwitch() + hwPanel() + '</div><div class="dvside"><div id="dvstate">' + stateStrip() + '</div>' +
      '<div class="card" id="dvctx">' + ctxHtml() + '</div>' +
      '<section><h3>풋스위치 기록</h3><div id="dvfstl">' + fsTimeline() + '</div></section>' +
      '<details class="fold dvtr"><summary><span class="grow">동작 기록 <span class="small mut" id="dvtrn">' + esc(DV.trace.length ? DV.trace[0].m.slice(0, 48) : '') + '</span></span></summary><ol class="trace" id="dvtrace" aria-live="polite">' + traceHtml() + '</ol><p class="small mut legend">' + ['o', 'd', 'c', 'h', 'u'].map(function (k) { return evTag(k); }).join(' ') + '</p></details>' +
      '<div class="row">' + sb('reset', '처음 상태로', { cls: 'btn sm' }) + '<a class="btn sm" href="' + H('rig', DV.cur.id) + '"' + (RIG[DV.cur.id] ? '' : ' hidden') + '>이 Rig 설계 보기</a></div></div></div>';
  };
  // ------------------------------------------------ editing: path, blocks, assignments
  function setPath(id) {
    var old = pathOf();
    if (!PATHK[id] || DV.cur.path === id) return;
    DV.cur.path = id; DV.changed = true; DV.pathSw = false; DV.pathSide = 'A';
    var p = PATHK[id];
    tr('신호 경로 ' + old.name + ' → ' + p.name + (p.split ? ' (분할 전 ' + p.pre + '칸 · 위아래 ' + p.split + '칸씩 · 합친 뒤 ' + p.post + '칸 = 14칸)' : ' (14칸 직렬)'), 'o', 'S01 4.3.2');
    tr('경로를 바꿀 때 기존 블록이 어느 칸으로 가는지·* 가 뜨는지는 매뉴얼 미기재 · 모형은 칸 번호 순서 유지', 'h', 'H-37');
  }
  function dropRefs(u) {
    var x = DV.cur;
    x.scenes.forEach(function (s) { delete s.st[u]; if (s.two) delete s.two.st[u]; });
    ['A', 'B'].forEach(function (k) { x.fs[k] = x.fs[k].map(function (a) { return a.t === 'block' && a.u === u ? none() : a; }); x.exp[k].t = x.exp[k].t.filter(function (t) { return t.u !== u; }); });
  }
  function moveBlock(from, to) {
    DV.ui.move = null;
    if (from === to || !slotAt(from)) return;
    var s = DV.cur.slots, b = s.splice(from, 1)[0];
    s.splice(to, 0, b);
    DV.ui.sel = to; DV.flags.moved = true;
    star(b.name + ' 이동 ' + (from + 1) + ' → ' + (to + 1) + '번 칸 (사이 블록은 한 칸씩 밀림)');
  }
  function addBlock(name) {
    var i = DV.ui.addAt, m = modelBy(name), old = slotAt(i), k = kindOf(name);
    if (DV.ui.replace && old) {
      old.name = name; old.model = k === 'amp' || k === 'cab' ? name : null; old.modelB = null; old.mic = null; old.micB = null; old.side = 'A'; old.k = k; old.p = dbParams(m); old.pB = null; old.x2 = null; old.preset = 'Default'; old.tails = tailsOf(null); old.adv = advDefault();
      var dropped = [];
      ['A', 'B'].forEach(function (sd) { DV.cur.exp[sd].t = DV.cur.exp[sd].t.filter(function (t) { var keep = t.u !== old.u || old.p.some(function (q) { return q.k === t.param; }); if (!keep) dropped.push('페달 ' + sd + ' ' + t.param); return keep; }); });
      if (dropped.length) tr('모델을 바꿔 없어진 파라미터의 페달 할당을 지움: ' + dropped.join(', ') + ' (풋스위치 On 할당·Scene 상태는 그대로)', 'c');
      star('모델 바꾸기: ' + name + ' (블록 프리셋이 바뀜)'); DV.ui.scr = 'block'; DV.ui.blk = i;
    } else {
      DV.cur.slots[i] = { u: 'n' + (++DV.seq), name: name, model: k === 'amp' || k === 'cab' ? name : null, modelB: null, k: k, ctl: 'user', x2: null, side: 'A', on: true, p: dbParams(m), pB: null, preset: 'Default', tails: true, adv: advDefault() };
      star('블록 할당: ' + (i + 1) + '번 칸 ' + name + ' (프리셋 Default)'); DV.ui.scr = 'main'; DV.ui.sel = i;
    }
    if (k === 'nam') tr('NAM 블록이 있으면 Rig 전환 잔향 없음', 'o', 'S01 4.4.2');
    if (k === 'loop') tr('FX Loop를 쓰면 잔향 이어짐 기능이 동작하지 않음', 'o', 'S01 4.1.3');
    DV.ui.addSec = null; DV.ui.replace = false;
  }
  function openBlock(i) {
    DV.ui.blk = i; DV.ui.sel = i; DV.ui.scr = 'block'; DV.ui.pop = null; DV.ui.snap = JSON.stringify(slotAt(i));
    tr((i + 1) + '번 블록 두 번 탭 → 블록 설정 화면', 'o', 'S01 4.1.2');
  }
  function curBlockIdx() { return DV.ui.scr === 'block' || DV.ui.scr === 'adv' ? DV.ui.blk : DV.ui.sel; }
  var BACK = { adv: 'block', block: 'main', hw: 'main', scene: 'hw', 'in': 'main', out: 'main', mix: 'main', menu: 'main', global: 'menu', list: 'main', add: 'main' };
  function dtap(key) { var t = Date.now(), p = DV.ui.tap; if (p && p.k === key && t - p.t < 400) { DV.ui.tap = null; return true; } DV.ui.tap = { k: key, t: t }; return false; }
  function newScene(bank, pos) {
    var n = DV.cur.scenes.length + 1, name = 'SCENE ' + bank + pos;
    while (sceneOf(name)) name += '′';
    var sc = { name: name, bank: bank, pos: pos, st: {}, dbl: null, path: null, col: RIGCOL[(n + 2) % 8], two: null };
    DV.cur.slots.forEach(function (b) { if (b) sc.st[b.u] = '-'; });
    DV.cur.scenes.push(sc);
    return sc;
  }
  function dvCmd(c, a, b) {
    var x = DV.cur, s = DV.ui.scr, i, bl, sc, e = x.exp;
    if (c !== 'rigname' && c !== 'in' && c !== 'out' && c !== 'mixnode' && c !== 'signode') DV.ui.tap = null; // a double tap is two taps on the same thing
    switch (c) {
      case 'desel': // tap on the empty board: the manual does not say; the model clears the selection so TAIL and the path icon come back
        if ((DV.ui.sel === null && !DV.ui.pop) || DV.ui.move !== null) return false;
        DV.ui.sel = null; DV.ui.pop = null; tr('빈 곳 탭 → 선택 해제', 'u'); break;
      case 'menu': DV.ui.scr = 'menu'; DV.ui.pop = null; DV.ui.sel = null; tr('메뉴 아이콘 → Menu', 'o', 'S01 4.2'); break;
      case 'back':
        if (s === 'add' && DV.ui.addSec) DV.ui.addSec = null;
        else if (s === 'list' && DV.ui.set !== null) DV.ui.set = null;
        else if (s === 'add' && DV.ui.replace) { DV.ui.scr = 'block'; DV.ui.replace = false; }
        else DV.ui.scr = BACK[s] || 'main';
        DV.ui.pop = null; DV.ui.pick = null; break;
      case 'prev': case 'next':
        DV.ui.focus = 'rig'; i = stepRig(c === 'prev' ? -1 : 1);
        if (i !== undefined) dvReqLoad(i, '화면 ' + (c === 'prev' ? '◀' : '▶'));
        break;
      case 'rigname':
        if (DV.ui.nodrag) { DV.ui.nodrag = false; break; }
        if (dtap('name')) { DV.ui.dlg = { t: 'rename' }; tr('Rig 이름 두 번 탭 → 이름 바꾸기', 'o', 'S01 4.3.5'); }
        else { DV.ui.focus = 'rig'; tr('Rig 이름 탭 → ◀▶ 또는 엔코더로 다른 Rig (아래로 끌면 Rig 목록)', 'o', 'S01 4.1.2'); }
        break;
      case 'renok':
        var nm = (($('#dvren') || {}).value || '').trim().slice(0, 24);
        if (nm) { x.name = nm; var sv = JSON.parse(DV.saved[x.id]); sv.name = nm; DV.saved[x.id] = JSON.stringify(sv); tr('이름 바꿈: ' + nm, 'o', 'S01 4.3.5'); dvPersist(); }
        DV.ui.dlg = null; break;
      case 'plus': DV.ui.pop = DV.ui.pop === 'plus' ? null : 'plus'; break;
      case 'newrig':
        DV.ui.pop = null; var nid = 'U' + (++DV.seq), blank = blankRig(nid, 'New Rig ' + DV.seq, DV.rigs.length);
        DV.saved[nid] = JSON.stringify(blank); DV.rigs.push(nid); DV.flags.newrig = true; dvPersist();
        tr('+ → New Rig: 빈 Rig "' + blank.name + '" (가상 목록 끝)', 'o', 'S01 4.3.1'); dvReqLoad(nid, 'New Rig'); break;
      case 'hwmenu': DV.ui.pop = DV.ui.pop === 'hw' ? null : 'hw'; break;
      case 'hw': case 'hwq': DV.ui.scr = 'hw'; DV.ui.pop = null; DV.ui.pick = null; tr('Hardware Assign 화면', 'o', 'S01 4.6'); break;
      case 'savemenu': DV.ui.pop = DV.ui.pop === 'save' ? null : 'save'; break;
      case 'save': DV.ui.pop = null; dvSave(false); DV.flags.saved = true; break;
      case 'savenew': DV.ui.pop = null; dvSave(true); DV.flags.saved = true; break;
      case 'popclose': DV.ui.pop = null; break;
      case 'in': case 'out': case 'mixnode':
        if (dtap(c)) { DV.ui.scr = c === 'mixnode' ? 'mix' : c; DV.ui.pop = null; tr((c === 'mixnode' ? 'MIX' : c.toUpperCase()) + ' 두 번 탭 → ' + { 'in': 'Input', out: 'Output', mixnode: 'Mix' }[c] + ' Settings', 'o', 'S01 4.4.2'); }
        else tr((c === 'mixnode' ? 'MIX' : c.toUpperCase()) + ': 두 번 탭하면 설정 화면', 'o', 'S01 4.1.2');
        break;
      case 'tail': x.tail = !x.tail; DV.changed = true; tr('TAIL ' + (x.tail ? 'On: 이 Rig의 딜레이·리버브 잔향이 블록 Off·Rig 전환 뒤에도 이어짐' : 'Off'), 'o', 'S01 4.1.3'); tr('TAIL을 바꾸면 * 가 뜨는지는 매뉴얼 미기재', 'u'); break;
      case 'pathmenu': DV.ui.pop = DV.ui.pop === 'path' ? null : 'path'; break;
      case 'setpath': DV.ui.pop = null; setPath(a); break;
      case 'onoff': i = curBlockIdx(); bl = slotAt(i); if (bl) { setOn(i, !bl.on, '화면 On/Off'); DV.flags.onoff = true; } break;
      case 'x2menu': DV.ui.pop = DV.ui.pop === 'x2' ? null : 'x2'; break;
      case 'setx2':
        bl = slotAt(DV.ui.sel); DV.ui.pop = null;
        if (bl) { bl.x2 = a || null; if (!bl.x2) bl.side = 'A'; if (bl.x2 === 'switch' && !bl.modelB) bl.modelB = bl.model; DV.changed = true;
          tr('X2 → ' + (a === 'stereo' ? 'Stereo-Doubling: 두 모델이 좌우에서 항상 켜짐' : a === 'switch' ? 'Switch-Doubling: 위/아래 중 하나 · 풋스위치(Doubling: A <Switch> B)나 Scene으로 전환' : 'Single'), 'o', 'S01 4.1.4');
          tr('X2 변경이 * 를 띄우는지 매뉴얼 미기재', 'u'); }
        break;
      case 'move': DV.ui.move = DV.ui.sel; tr('이동: 옮길 칸을 탭 (기기에서는 블록을 끌어 놓음)', 'c', 'S01 4.1.2'); break;
      case 'movecancel': DV.ui.move = null; break;
      case 'enc':
        var d = Number(a);
        if (overlay() === 'tuner') { DV.tuner.ref = Math.max(425, Math.min(455, DV.tuner.ref + d)); tr('엔코더 → 튜너 Reference ' + DV.tuner.ref + ' Hz', 'o', 'S01 4.13'); break; }
        if (s === 'hw' && DV.ui.rng && DV.ui.rsel) { return dvCmd('rngadj', String(d)); }
        if (s === 'hw' && x.tempo.mode === 'Fixed') { x.tempo.bpm = Math.max(20, Math.min(300, x.tempo.bpm + d)); DV.tempo = x.tempo.bpm; star('엔코더 → Rig 템포 ' + x.tempo.bpm + ' BPM', 'S01 4.6'); break; }
        if (s === 'main' && DV.ui.focus === 'rig') { i = stepRig(d); if (i !== undefined) dvReqLoad(i, '엔코더'); break; }
        tr('엔코더: 이 화면에서 선택한 칸 없음 · 기기에서는 선택한 값을 돌려서 바꿈', 'o', 'S01 3.1'); break;
      case 'encp': DV.ui.pop = null; tr('엔코더 누르기 = 선택 확인', 'o', 'S01 3.1'); break;
      case 'toe': if (DV.expPos < 100) DV.flags.toefail = true; toeSwitch(); break;
      case 'menugo':
        if (a === 'global') DV.ui.scr = 'global';
        else if (a === 'list') { DV.ui.scr = 'list'; DV.ui.lt = 'all'; DV.ui.set = null; }
        else if (a === 'tuner') openTuner('Menu → Tuner');
        else if (a === 'looper') { DV.looper.open = true; DV.looper.page = 1; tr('Menu → Looper', 'o', 'S01 4.11'); }
        else if (a === 'hf') { DV.ui.hf = true; tr('Menu → Hands-Free', 'o', 'S01 4.7'); }
        else if (a === 'lockscr') { DV.lock = true; DV.ui.scr = 'main'; tr('Lock Screen 켜짐 · 화면 터치 막힘, 풋스위치는 동작', 'o', 'S01 4.16'); }
        else { DV.ui.info = a === 'drums' ? 'Drum Machine' : 'Practice Tool'; tr('Menu → ' + DV.ui.info, 'o', a === 'drums' ? 'S01 4.10' : 'S01 4.14'); }
        break;
      case 'gset':
        var G = DV.g;
        if (a === 'fn') G.fn = b; else if (a === 'fs2') G.fs2 = b; else if (a === 'fs3') G.fs3 = b; else if (a === 'confirm') G.confirm = b === 'On'; else if (a === 'tuner0') G.tuner0 = b === 'On';
        dvSaveG(); tr('Global Settings: ' + { fn: 'Footswitch Function', fs2: 'FS2 길게', fs3: 'FS3 길게', confirm: 'Confirm Unsaved', tuner0: 'Engage Tuner when Vol. is at 0%' }[a] + ' = ' + b + ' (모든 Rig에 적용)', 'o', a === 'tuner0' ? 'S01 4.19.9' : 'S01 4.19.1');
        break;
      case 'ltab': DV.ui.lt = a; DV.ui.set = null; break;
      case 'dvimp':
        var raw = (($('#dvxio') || {}).value || '').trim(), got;
        try { got = JSON.parse(raw); got = got && got.rig ? got.rig : got; } catch (er) { got = null; }
        if (!okRig(got)) { tr('가져오기 실패: flexrig-dev-rig/1 형식이 아님 (14칸 slots·scenes·fs·exp·io 필요)', 'c'); break; }
        got.id = 'U' + (++DV.seq); got.name = String(got.name).slice(0, 20) + ' (가져옴)';
        DV.saved[got.id] = JSON.stringify(got); DV.rigs.push(got.id);
        // v0.25.2 (D1): the line said 이 브라우저에 저장 when the write failed (dvPersist says that) or there is no storage
        tr('가상 Rig 가져옴: ' + got.name + (dvPersist() && STORE.local ? ' · 이 브라우저에 저장' : ''), 'c'); dvReqLoad(got.id, '가져오기'); break;
      case 'devwipe':
        if (!DV.ui.wipeArm) { DV.ui.wipeArm = true; break; }
        DV.ui.wipeArm = false; try { window.localStorage.removeItem(DKEY); } catch (er) { /* ignore */ }
        var g1 = DV.gWas || DV.g; dvInit(); DV.g = g1; tr('가상 Rig를 모두 프로젝트 설계값으로 되돌림', 'c'); redraw(); return false;
      case 'lsort': DV.ui.sort = { '목록순': 'list', 'A–Z': 'az', 'Z–A': 'za', Color: 'col' }[b] || 'list'; tr('Rig 목록 정렬: ' + b, 'o', 'S01 4.1.2'); break;
      case 'lload': dvReqLoad(a, 'Rig 목록'); break;
      case 'ldel': DV.ui.dlg = { t: 'delete', id: a }; tr('삭제는 All Rigs 목록에서만 (셋리스트에서는 빼기)', 'o', 'S01 4.3.6'); break;
      case 'setopen': DV.ui.set = Number(a); DV.list = Number(a); DV.rbank = 0; tr('셋리스트 ' + DV.sets[DV.list].name + ' → 첫 Rig 로드', 'o', 'S01 4.9'); dvReqLoad(DV.sets[DV.list].rigs.filter(Boolean)[0], '셋리스트'); DV.ui.scr = DV.ui.dlg ? DV.ui.scr : 'list'; break;
      case 'setback': DV.ui.set = null; break;
      case 'setrm': var S = DV.sets[DV.ui.set]; if (S) { var rm = S.rigs.splice(Number(a), 1)[0]; tr('셋리스트에서 ' + rigName(rm) + ' 빼기 · Rig 자체는 남음', 'o', 'S01 4.9'); dvPersist(); } break;
      case 'dlg': if (a === 'discard') DV.flags.discard = true; if (a === 'cancel' && DV.ui.dlg && DV.ui.dlg.t === 'rename') { DV.ui.dlg = null; break; } dlgDo(a); break;
      case 'bdel':
        i = DV.ui.blk; bl = slotAt(i);
        if (bl) { DV.cur.slots[i] = null; dropRefs(bl.u); DV.ui.scr = 'main'; DV.ui.sel = null; star('블록 삭제: ' + bl.name); }
        break;
      case 'bcol': bl = slotAt(DV.ui.blk); if (bl) { bl.col = a; DV.changed = true; tr('블록 색 바꿈', 'o', 'S01 4.4.1'); } break;
      case 'bdisc': if (DV.ui.snap) { DV.cur.slots[DV.ui.blk] = JSON.parse(DV.ui.snap); tr('이 화면을 연 뒤 바꾼 값을 되돌림', 'o', 'S01 4.4.1'); } break;
      case 'bpreset': DV.ui.pop = DV.ui.pop === 'preset' ? null : 'preset'; break;
      case 'psave': DV.ui.pop = null; tr('블록 프리셋 Save · Rig 저장과 별개', 'o', 'S01 4.4.3'); break;
      case 'psavenew': DV.ui.pop = null; bl = slotAt(DV.ui.blk); if (bl) { bl.preset = bl.name + ' 2'; star('Save New Preset → 블록이 새 프리셋 "' + bl.preset + '"을 씀 (블록 프리셋 바뀜)'); } break;
      case 'allp': DV.ui.allp = !DV.ui.allp; break;
      case 'adv': DV.ui.scr = 'adv'; tr('슬라이더 아이콘 → Advanced Block Edit', 'o', 'S01 4.4.1'); break;
      case 'modelpick': DV.ui.addAt = DV.ui.blk; DV.ui.replace = true; DV.ui.scr = 'add'; bl = slotAt(DV.ui.blk); var mm = bl && modelBy(bl.model || bl.name); DV.ui.addSec = mm ? mm.s.split('(')[0].trim() : null; break;
      case 'addsec': DV.ui.addSec = a; break;
      case 'addmodel': addBlock(a); break;
      case 'pbool': case 'popt':
        bl = slotAt(DV.ui.blk); var ps = bl && (bl.x2 === 'switch' && bl.side === 'B' && bl.pB ? bl.pB : bl.p), pp = ps && ps[Number(a)];
        if (pp) {
          if (c === 'pbool') { pp.v = !pp.v; if (pp.k === 'Tails') bl.tails = !!pp.v; } else { var oi = typeof pp.v === 'number' ? pp.v : Math.max(0, pp.o.indexOf(pp.v)); pp.v = (oi + Number(b) + pp.o.length) % pp.o.length; }
          DV.changed = true; tr(pp.l + ' → ' + (c === 'pbool' ? (pp.v ? 'On' : 'Off') : pp.o[pp.v]) + ' (노브 변경은 * 없음)', 'o', 'S01 4.3.4');
        }
        break;
      case 'btails': bl = slotAt(DV.ui.blk); if (bl) { bl.tails = !bl.tails; bl.p.forEach(function (q) { if (q.k === 'Tails') q.v = bl.tails; }); DV.changed = true; tr(bl.name + ' Tails ' + (bl.tails ? 'On' : 'Off') + ' (Rig TAIL과 별개)', 'o', 'S01 4.1.3'); } break;
      case 'bside': bl = slotAt(DV.ui.blk); if (bl) { bl.side = b; DV.changed = true; tr('블록 화면에서 ' + b + ' 쪽 보기 · 화면에서 전환하는 방법은 매뉴얼 미기재 (모형은 즉시 전환)', 'u'); } break;
      case 'eqon': bl = slotAt(DV.ui.blk); if (bl) { bl.adv.eq = !bl.adv.eq; DV.changed = true; } break;
      case 'lohi': bl = slotAt(DV.ui.blk); if (bl) { bl.adv[a] = b; DV.changed = true; } break;
      case 'zoom': bl = slotAt(DV.ui.blk); if (bl) bl.adv.zoom = Number(b); break;
      case 'band': DV.ui.band = Number(a); break;
      case 'inv': bl = slotAt(DV.ui.blk); if (bl) { bl.adv.inv = !bl.adv.inv; DV.changed = true; tr('Phase Invert ' + (bl.adv.inv ? 'On · 분할 경로에서 다른 쪽과 섞이면 상쇄될 수 있음' : 'Off'), 'c'); } break;
      case 'hwbank': DV.ui.hwBank = a; break;
      case 'fsbox': DV.ui.pick = { fs: Number(a) }; break;
      case 'expbox': DV.ui.pick = { exp: Number(a) }; break;
      case 'pickx': DV.ui.pick = null; break;
      case 'pickb': DV.ui.pick.u = a; break;
      case 'pickp':
        var pk = DV.ui.pick, tb = byU(pk.u);
        if (pk.fs !== undefined) { x.fs[DV.ui.hwBank][pk.fs] = { t: 'block', u: pk.u, mode: 'Latch', label: tb ? tb.name : '' }; star('Hardware Assign: Bank ' + DV.ui.hwBank + ' FS' + (pk.fs + 1) + ' = ' + (tb ? tb.name : '') + ' On (Latch)', 'S01 4.6.1'); }
        else {
          var prm = tb && tb.p.filter(function (q) { return q.k === a; })[0];
          e[DV.ui.expEdit].t[pk.exp] = { u: pk.u, param: a, heel: 0, toe: 100, r: prm && prm.r ? prm.r : [0, 100], unit: prm ? prm.u : '' };
          star('Hardware Assign: 페달 ' + DV.ui.expEdit + ' 칸 ' + (pk.exp + 1) + ' = ' + (tb ? tb.name : '') + ' · ' + a, 'S01 4.6.3');
          if (a === 'Crossfade') tr('Mix > A <Crossfade> B: 페달로 두 경로를 섞음', 'o', 'S01 4.3.2');
        }
        DV.ui.pick = null; break;
      case 'pickf':
        var pf = DV.ui.pick.fs, bk = DV.ui.hwBank;
        if (a === 'none') { x.fs[bk][pf] = none(); star('FS' + (pf + 1) + ' Unassigned', 'S01 4.6.1'); }
        else if (a === 'scene') { var ns = newScene(bk, pf + 1); x.fs[bk][pf] = { t: 'scene', scene: ns.name, mode: 'Scene', label: ns.name }; star('FS' + (pf + 1) + ' = 새 Scene ' + ns.name + ' (모든 블록 No Change로 시작)', 'S01 4.6.2'); }
        else { x.fs[bk][pf] = { t: a, mode: 'Latch', label: '' }; star('FS' + (pf + 1) + ' = ' + { dbl: 'Doubling: A <Switch> B', path: 'Path Mix: A <Switch> B', tempo: 'Tempo', prev: 'Prev Rig', next: 'Next Rig' }[a], a === 'dbl' ? 'S01 4.1.4' : (a === 'path' ? 'S01 4.3.2' : 'S01 4.6.1')); }
        DV.ui.pick = null; break;
      case 'fsmode':
        var fa = x.fs[DV.ui.hwBank][Number(a)];
        if (fa.t === 'block') { var nx = { Latch: 'Momnt', Momnt: 'Scene' }[fa.mode]; if (nx === 'Scene') { var ns2 = newScene(DV.ui.hwBank, Number(a) + 1); x.fs[DV.ui.hwBank][Number(a)] = { t: 'scene', scene: ns2.name, mode: 'Scene', label: ns2.name }; } else fa.mode = nx; }
        else if (fa.t === 'scene') x.fs[DV.ui.hwBank][Number(a)] = none();
        else fa.mode = fa.mode === 'Latch' ? 'Momnt' : 'Latch';
        star('FS' + (Number(a) + 1) + ' Latch/Momnt/Scene → ' + (x.fs[DV.ui.hwBank][Number(a)].t === 'scene' ? 'Scene' : x.fs[DV.ui.hwBank][Number(a)].mode), 'S01 4.6.1');
        if (x.fs[DV.ui.hwBank][Number(a)].mode === 'Momnt') tr('Momnt: 누르는 동안만 켜짐, 이 스위치의 기본 Hold 기능이 꺼짐' + (Number(a) === 0 ? ' · FS1이면 모드 메뉴로 가는 길도 막히는지 실기 확인' : ''), Number(a) === 0 ? 'h' : 'o', Number(a) === 0 ? 'H-39' : 'S01 4.6.1');
        break;
      case 'scedit': DV.ui.scene = x.fs[DV.ui.hwBank][Number(a)].scene; DV.ui.scr = 'scene'; DV.ui.sst2 = false; tr('Scene Edit → Scene Editor', 'o', 'S01 4.6.2'); break;
      case 'scst':
        sc = sceneOf(DV.ui.scene); var use = DV.ui.sst2 && sc.two ? sc.two : sc, cur = use.st[a] || '-';
        use.st[a] = { O: 'X', X: '-', '-': 'O' }[cur]; star('Scene ' + sc.name + ': ' + (byU(a) || {}).name + ' → ' + { O: 'On', X: 'Off', '-': 'No Change' }[use.st[a]], 'S01 4.6.2'); break;
      case 'sctwo':
        sc = sceneOf(DV.ui.scene);
        if (!sc.two) { sc.two = { st: JSON.parse(JSON.stringify(sc.st)), dbl: sc.dbl, path: sc.path, col: RIGCOL[(RIGCOL.indexOf(sc.col) + 4) % 8] }; DV.ui.sst2 = true; star('Switch State 2 추가 · 같은 스위치로 두 상태를 오감', 'S01 4.6.2'); }
        else DV.ui.sst2 = !DV.ui.sst2;
        break;
      case 'scdbl': case 'scpath': case 'sccol':
        sc = sceneOf(DV.ui.scene); var us = DV.ui.sst2 && sc.two ? sc.two : sc;
        if (c === 'sccol') us.col = a; else us[c === 'scdbl' ? 'dbl' : 'path'] = b === 'No Change' ? null : b;
        star('Scene ' + sc.name + ' ' + { scdbl: 'Doubling Switch', scpath: 'Path Switch', sccol: 'LED 색' }[c] + ' → ' + (c === 'sccol' ? a : b), 'S01 4.6.2'); break;
      case 'expedit': DV.ui.expEdit = a; break;
      case 'expmode':
        var MO = ['Classic', 'Advanced', 'Auto-Engage']; e.mode = MO[(MO.indexOf(e.mode) + 1) % 3]; clearAuto();
        star('EXP MODE → ' + e.mode + ' (한 쪽에 ' + EXPN[e.mode] + '개' + (e.mode === 'Classic' ? ', 할당 파라미터는 잠김' : '') + ')', 'S01 4.6.3'); break;
      case 'exprng': DV.ui.rng = !DV.ui.rng; DV.ui.rsel = null; break;
      case 'rngsel': DV.ui.rsel = { i: Number(a), end: b }; break;
      case 'rngadj':
        var rt = DV.ui.rsel && e[DV.ui.expEdit].t[DV.ui.rsel.i];
        if (rt) { rt[DV.ui.rsel.end] = Math.max(0, Math.min(100, rt[DV.ui.rsel.end] + Number(a))); star('RANGE ' + (DV.ui.rsel.end === 'heel' ? 'Heel' : 'Toe') + ' → ' + rt[DV.ui.rsel.end] + ' % (파라미터 전체 범위의 %)', 'S01 4.6.3'); if (rt.heel > rt.toe) tr('Heel이 Toe보다 큼(역방향) · 기기에서 되는지', 'h', 'X-01'); }
        break;
      case 'expdel': e[DV.ui.expEdit].t.splice(Number(a), 1); star('페달 할당 지움', 'S01 4.6.3'); break;
      case 'offpos': e[a].off = b; star('Off Pos → ' + b, 'S01 4.6.3'); break;
      case 'rigcol': x.col = a; star('Rig 색 바꿈 (Rig 목록·Rig 모드 LED 색)', 'S01 4.6'); break;
      case 'tmode': x.tempo.mode = b; if (b === 'Fixed') DV.tempo = x.tempo.bpm; star('Tempo → ' + b + (b === 'Current' ? ' (마지막 템포 또는 탭 템포)' : ' ' + x.tempo.bpm + ' BPM'), 'S01 4.6'); break;
      case 'bpm': x.tempo.bpm = Math.max(20, Math.min(300, x.tempo.bpm + Number(a))); DV.tempo = x.tempo.bpm; star('Rig 템포 ' + x.tempo.bpm + ' BPM', 'S01 4.6'); break;
      case 'inlock': x.io.lock = !x.io.lock; DV.changed = true; tr('입력 잠금 ' + (x.io.lock ? 'On(빨강): 모든 Rig가 같은 전역 입력 설정' : 'Off: Rig마다 입력 설정'), 'o', 'S01 4.4.2'); break;
      case 'tstr': DV.tuner.str = Number(a); break;
      case 'tunexit': DV.tuner.on = false; tr('튜너 Exit', 'o', 'S01 4.13'); break;
      case 'loopexit': loopFs(3, true); break;
      case 'modeexit': DV.ui.mode = 0; tr('모드 선택 닫기 (모형) · 기기 화면의 닫는 방법은 매뉴얼 미기재', 'u'); break;
      case 'hfexit': DV.ui.hf = false; tr('Hands-Free 나가기', 'o', 'S01 4.7'); break;
      case 'infoexit': DV.ui.info = ''; break;
      case 'task': nav(H('dev', 'task', a)); return false;
      case 'coachstop': DV.task = null; tr('실습 그만', 'c'); taskEnd(); break;
      case 'coachx': DV.done = null; DV.tmiss = null; break;
      case 'reset': var g0 = DV.gWas || DV.g; dvInit(); DV.g = g0; redraw(); return false;
      case 'port': DV.ui.port = a; redraw(); return false;
      case 'conntog': DV.conn[a] = !DV.conn[a]; redraw(); return false;
      case 'view': REC.ui.dvview = a; saveRec(); redraw(); return false;
      case 'signode': i = Number(a); if (!slotAt(i)) break; if (dtap('g' + i)) { openBlock(i); break; } DV.ui.sel = i; DV.ui.pop = null; tr((i + 1) + '번 ' + slotAt(i).name + ' 선택 · 신호 흐름 보기 (기기에서는 화면의 블록 탭)', 'c'); break;
      case 'sigopen': if (DV.ui.sel !== null && slotAt(DV.ui.sel)) openBlock(DV.ui.sel); break;
      case 'midi': midiIn(a === 'pc' ? 'pc' : Number(a), Number(b)); redraw(); return false;
      case 'labtap':
        var t0 = Date.now(); DV.labTaps = (DV.labTaps || []).filter(function (q) { return t0 - q < 2500; }).concat([t0]).slice(-8);
        if (DV.labTaps.length >= 3) { DV.lab.tempo = DV.lab.tempo || JSON.parse(JSON.stringify(LABDEF.tempo.def)); DV.lab.tempo.bpm = Math.round(60000 / ((DV.labTaps[DV.labTaps.length - 1] - DV.labTaps[0]) / (DV.labTaps.length - 1))); redraw(); }
        return false;
      default: return false;
    }
    return true;
  }

  // ------------------------------------------------ redraw and input
  function dvLive() {
    if (!DV || !$('#dvfp')) return;
    taskCheck();
    var el;
    if ((el = $('#dvleds'))) el.innerHTML = leds();
    if ((el = $('#dvstate'))) el.innerHTML = stateStrip();
    if ((el = $('#dvtrace'))) el.innerHTML = traceHtml();
    if ((el = $('#dvctx'))) { var cx = ctxHtml(); if (el.dvh !== cx) { el.innerHTML = cx; el.dvh = cx; } } // the same help stays as it is: a caption opened stays open
    if ((el = $('#dvcoach'))) el.innerHTML = coachHtml();
    if ((el = $('#dvfstl'))) el.innerHTML = fsTimeline();
    if ((el = $('#dvbrief'))) el.innerHTML = dvBrief();
    if ((el = $('#dvtrn'))) el.textContent = DV.trace.length ? DV.trace[0].m.slice(0, 48) : '';
    if ((el = $('#dvexpv'))) el.textContent = 'EXP ' + DV.expSide + ' · ' + DV.expPos + '%';
    if ((el = $('#dvpedal'))) el.style.setProperty('--p', DV.expPos);
    if ((el = $('#dvexp')) && Number(el.value) !== DV.expPos && document.activeElement !== el) el.value = DV.expPos;
    $$('.fsw').forEach(function (f) { f.classList.toggle('down', !!DV.down[Number(f.getAttribute('data-dfs'))]); });
    spot();
  }
  function dvRender() {
    if (!DV || !$('#dvfp')) return;
    var s = $('#dvscr');
    if (s) {
      var sx = $('#dvpath') ? $('#dvpath').parentNode.scrollLeft : 0, gy = $('.sg-g') ? $('.sg-g').scrollTop : 0;
      s.classList.toggle('is-sig', sigShown());
      s.innerHTML = scrOrSig();
      var g = $('.sg-g', s);
      if (g) {
        g.scrollTop = gy;
        var c = $('.sg-n.chg', g);
        if (c && diffNow() && Date.now() - DV.diff.at < 400) { var gr = g.getBoundingClientRect(), cr = c.getBoundingClientRect(); if (cr.top < gr.top || cr.bottom > gr.bottom) g.scrollTop += cr.top - gr.top - g.clientHeight / 3; }
      }
      var pw = $('.s-pathwrap'); if (pw && sx) pw.scrollLeft = sx;
    }
    dvLive();
  }
  function selUpdate() {
    $$('#dvpath [data-dslot]').forEach(function (el) { var on = Number(el.getAttribute('data-dslot')) === DV.ui.sel; el.classList.toggle('sel', on); });
    var bx = $('#dvselbar'); if (bx) bx.innerHTML = selBar();
    var r2 = $('#dvr2'); if (r2) r2.classList.toggle('has-sel', DV.ui.sel !== null && DV.ui.move === null && !!slotAt(DV.ui.sel));
    dvLive();
  }
  function dvBind() {
    var v = $('#view'), lp = null;
    v.addEventListener('click', function (e) {
      if (!DV || !e.target.closest('#view')) return;
      var lt = e.target.closest('[data-lab][data-v]');
      if (lt) {
        var lk = lt.getAttribute('data-lab'), lkey = lt.getAttribute('data-k'), LL = DV.lab[lk];
        if (!LL) return;
        LL[lkey] = Number(lt.getAttribute('data-v'));
        $$('[data-lab="' + lk + '"][data-k="' + lkey + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(Number(x.getAttribute('data-v')) === LL[lkey])); });
        var lz = $('#labviz-' + lk); if (lz) lz.innerHTML = labViz(lk, LL);
        return;
      }
      var dvt = e.target.closest('[data-dv]');
      if (e.target.closest('[data-dslot],[data-dcombo]') || (dvt && dvt.getAttribute('data-dv') !== 'view' && dvt.getAttribute('data-dv') !== 'desel')) DV.act = (DV.act || 0) + 1; // switching the view or tapping the empty board is not a device action
      var sl = e.target.closest('[data-dslot]');
      if (sl && $('#dvfp')) {
        if (DV.ui.lp) { DV.ui.lp = false; return; }
        if (DV.lock) { tr('Lock Screen · 화면 터치 막힘', 'o', 'S01 4.16'); dvLive(); return; }
        var i = Number(sl.getAttribute('data-dslot')), hadPop = !!DV.ui.pop;
        if (DV.ui.move !== null) { moveBlock(DV.ui.move, i); dvRender(); return; }
        if (!slotAt(i)) { DV.ui.sel = null; DV.ui.addAt = i; DV.ui.addSec = null; DV.ui.replace = false; DV.ui.scr = 'add'; DV.ui.pop = null; tr((i + 1) + '번 빈 칸 탭 → 블록 추가 (종류 → 모델)', 'o', 'S01 4.1.2'); dvRender(); return; }
        if (dtap('s' + i)) { openBlock(i); dvRender(); return; }
        DV.ui.sel = i; DV.ui.pop = null;
        tr((i + 1) + '번 ' + slotAt(i).name + ' 탭 → 선택 (On/Off' + (slotAt(i).k === 'amp' || slotAt(i).k === 'cab' ? '·X2' : '') + ' 단추가 오른쪽 위에)', 'o', 'S01 4.1.2');
        if (hadPop) dvRender(); else selUpdate();
        return;
      }
      var cb = e.target.closest('[data-dcombo]');
      if (cb) { fsCombo(cb.getAttribute('data-dcombo')); dvRender(); return; }
      var t = e.target.closest('[data-dv]');
      if (!t || t.disabled) return;
      if (DV.lock && t.closest('#dvscr')) { tr('Lock Screen · 화면 터치 막힘', 'o', 'S01 4.16'); dvLive(); return; }
      if (dvCmd(t.getAttribute('data-dv'), t.getAttribute('data-a'), t.getAttribute('data-b')) !== false) dvRender();
    });
    v.addEventListener('pointerdown', function (e) {
      if (!DV) return;
      var f = e.target.closest('[data-dfs]');
      if (f) {
        e.preventDefault();
        try { f.setPointerCapture(e.pointerId); } catch (er) { /* synthetic events */ }
        var n = Number(f.getAttribute('data-dfs'));
        DV.ptr = DV.ptr || {}; DV.ptr[e.pointerId] = n; DV.act = (DV.act || 0) + 1;
        fsDown(n); dvRender(); return;
      }
      var sl = e.target.closest('[data-dslot]');
      if (sl && slotAt(Number(sl.getAttribute('data-dslot'))) && DV.ui.move === null) {
        var i = Number(sl.getAttribute('data-dslot'));
        clearTimeout(lp); lp = setTimeout(function () { DV.ui.lp = true; DV.ui.sel = i; DV.ui.move = i; tr('길게 눌러 끌기 시작 → 옮길 칸을 탭', 'c', 'S01 4.1.2'); dvRender(); }, 550);
      }
      if (e.target.closest('[data-dv="rigname"]')) DV.ui.ny = e.clientY;
    });
    function up(e, cancel) {
      clearTimeout(lp);
      if (!DV) return;
      if (DV.ptr && DV.ptr[e.pointerId]) {
        var n = DV.ptr[e.pointerId]; delete DV.ptr[e.pointerId];
        if (cancel) { clearTimeout(DV.holdT[n]); if (DV.fsc[n] && !DV.fsc[n].u) { DV.fsc[n].u = Date.now(); DV.fsc[n].res = DV.fsc[n].res || '취소됨 · 손가락이 스위치를 벗어남'; } delete DV.down[n]; delete DV.used[n]; if (DV.mom[n]) { var mi = idxOf(DV.mom[n]); delete DV.mom[n]; if (mi >= 0) setOn(mi, false, 'FS' + n + ' Momnt · 손가락이 벗어남'); } }
        else fsUp(n);
        dvRender(); return;
      }
      if (DV.ui.ny !== undefined && DV.ui.ny !== null) {
        var dy = e.clientY - DV.ui.ny; DV.ui.ny = null;
        if (!cancel && dy > 28) { DV.ui.nodrag = true; DV.ui.scr = 'list'; DV.ui.lt = 'all'; DV.ui.set = null; tr('Rig 이름을 아래로 끌기 → Rig 목록', 'o', 'S01 4.1.2'); dvRender(); }
      }
    }
    v.addEventListener('toggle', function (e) { if (DV && e.target.classList && e.target.classList.contains('sg-mx')) DV.ui.mxOpen = e.target.open; }, true);
    v.addEventListener('pointerup', function (e) { up(e, false); });
    v.addEventListener('pointercancel', function (e) { up(e, true); });
    v.addEventListener('keydown', function (e) {
      if (!DV) return;
      var f = e.target.closest('[data-dfs]');
      if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) { DV.act = (DV.act || 0) + 1; fsDown(Number(f.getAttribute('data-dfs'))); dvRender(); } return; }
      if (e.target.closest('[data-dv="rigname"]') && e.key === 'ArrowDown') { e.preventDefault(); DV.ui.scr = 'list'; DV.ui.lt = 'all'; tr('Rig 목록 (아래로 끌기와 같음)', 'o', 'S01 4.1.2'); dvRender(); }
    });
    v.addEventListener('keyup', function (e) {
      var f = e.target.closest('[data-dfs]');
      if (DV && f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fsUp(Number(f.getAttribute('data-dfs'))); dvRender(); }
    });
    v.addEventListener('input', function (e) {
      if (!DV) return;
      var t = e.target, val = Number(t.value), x = DV.cur, bl;
      if (t.id === 'dvexp') { DV.act = (DV.act || 0) + 1; expMove(val); dvLive(); return; }
      if (t.id === 'dvmidi1') { DV.act = (DV.act || 0) + 1; expMove(Math.round(val / 127 * 100)); var mo = $('#dvmidi1v'); if (mo) mo.textContent = val; dvLive(); return; }
      if (t.id === 'dvmain') { DV.main = val; var k = $('#dvknob'); if (k) k.style.setProperty('--a', (val * 27 - 135) + 'deg'); $('#dvmainv').textContent = val; dvLive(); return; }
      if (t.id === 'dvq') { DV.ui.q = t.value; dvRender(); var q = $('#dvq'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } return; }
      if (t.hasAttribute('data-lab')) {
        var lk = t.getAttribute('data-lab'), key = t.getAttribute('data-k'), L = DV.lab[lk];
        L[key] = val;
        var c = LABDEF[lk].c.filter(function (q) { return q[0] === key; })[0], o = $('[data-lout="' + lk + '-' + key + '"]');
        if (o) o.textContent = labFmt(c, val);
        var z = $('#labviz-' + lk); if (z) z.innerHTML = labViz(lk, L);
        return;
      }
      if (t.hasAttribute('data-conn')) { DV.conn[t.getAttribute('data-conn')] = val; return; }
      var cmd = t.getAttribute('data-dvr');
      if (!cmd) return;
      var a = t.getAttribute('data-a'), out = $('[data-out="' + cmd + '-' + a + '"]'), unit = '';
      bl = slotAt(DV.ui.blk);
      if (cmd === 'p' && bl) { var ps = bl.x2 === 'switch' && bl.side === 'B' && bl.pB ? bl.pB : bl.p; ps[Number(a)].v = val; }
      else if ((cmd === 'ig' || cmd === 'og' || cmd === 'lvl' || cmd === 'bmix') && bl) { bl.adv[{ ig: 'ig', og: 'og', lvl: 'lvl', bmix: 'mix' }[cmd]] = val; unit = cmd === 'bmix' ? '%' : 'dB'; }
      else if ((cmd === 'bf' || cmd === 'bg' || cmd === 'bq') && bl) { bl.adv.bands[Number(a)][{ bf: 'f', bg: 'g', bq: 'q' }[cmd]] = val; unit = { bf: 'Hz', bg: 'dB', bq: '' }[cmd]; }
      else if (cmd === 'io') { x.io[a] = val; unit = { gain: 'dB', thr: 'dB', gate: 'ms', nf: 'dB', vol: 'dB', width: '%' }[a]; }
      else if (cmd === 'mx') { x.mix[a] = val; unit = a === 'dly' ? 'μs' : (a[0] === 'l' ? 'dB' : (a[0] === 'p' ? '%' : '')); var mv = $('#dvmixviz'); if (mv) mv.innerHTML = mixViz(); }
      else if (cmd === 'offdly') { x.exp[a].delay = val; unit = 'ms'; }
      else if (cmd === 'tc') { DV.tuner.cents = val; unit = 'cent'; var tv = $('#dvtunv'); if (tv) tv.innerHTML = tunerViz(); }
      if (out) out.textContent = fmtv(val, unit);
      if (bl && (cmd === 'ig' || cmd === 'og' || cmd === 'lvl' || cmd === 'bf' || cmd === 'bg' || cmd === 'bq')) { var eqb = $('#dveq'); if (eqb) eqb.innerHTML = eqSvg(bl.adv, true); }
      DV.changed = true;
      dvLive();
    });
    v.addEventListener('change', function (e) {
      if (!DV) return;
      var t = e.target, cmd = t.getAttribute('data-dvr');
      if (t.hasAttribute('data-conn')) { redraw(); return; }
      if (t.hasAttribute('data-midi1')) { midiIn(1, Number(t.value)); redraw(); var m1 = $('#dvmidi1'); if (m1) m1.focus(); return; }
      if (!cmd) return;
      var lab = (t.closest('.fd') && t.closest('.fd').querySelector('label')) ? t.closest('.fd').querySelector('label').textContent : cmd;
      if (cmd === 'offdly') star('Off Delay → ' + t.value + ' ms', 'S01 4.6.3');
      else if (cmd === 'tc') { /* tuner input is a stand-in for playing a string */ }
      else tr(lab + ' → ' + t.value + ' (노브·설정 변경은 * 없음, 저장은 직접)', 'o', 'S01 4.3.4');
      dvRender();
    });
    // EQ dots: drag a band on the graph (pointer); the readouts follow, the screen redraws once on release.
    v.addEventListener('pointerdown', function (e) {
      var dot = e.target.closest('[data-band]');
      if (!dot || !DV) return;
      e.preventDefault();
      DV.ui.band = Number(dot.getAttribute('data-band')); DV.ui.drag = true;
      try { dot.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    });
    v.addEventListener('pointermove', function (e) {
      if (!DV || !DV.ui.drag) return;
      var svg = $('[data-eqsvg]'), bl = slotAt(DV.ui.blk);
      if (!svg || !bl) return;
      var r = svg.getBoundingClientRect(), fx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), fy = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      var bd = bl.adv.bands[DV.ui.band];
      bd.f = Math.round(20 * Math.pow(1000, fx)); bd.g = Math.round(((0.5 - fy) * 2 * bl.adv.zoom * 1.06) * 2) / 2; bd.g = Math.max(-bl.adv.zoom, Math.min(bl.adv.zoom, bd.g));
      $('#dveq').innerHTML = eqSvg(bl.adv, true); DV.changed = true;
    });
    v.addEventListener('pointerup', function () { if (DV && DV.ui.drag) { DV.ui.drag = false; tr('EQ 밴드 끌기 → 주파수·게인 바뀜 (노브와 같아 * 없음)', 'o', 'S01 4.4.1'); dvRender(); } });
  }

  // ------------------------------------------------- pedal / level / cue
  // The rig's practice tab opens the virtual Flex Prime with this rig loaded (v0.4.0 replaces the v0.3 trainer).
  // v0.34.1: the pretend unit with this Rig as one object: its drawing with the Rig's own blocks, then the tasks made for it
  function rigTrain(r) {
    var f = r.footswitch || {}, own = TASKS.filter(function (t) { return t.rig === r.id; }), sc = curScene(r);
    var g = dvLoadG(), diff = [f.function && f.function !== g.fn ? 'Footswitch Function ' + f.function : '', f.fs2Hold && f.fs2Hold !== g.fs2 ? 'FS2 길게 ' + f.fs2Hold : '', f.fs3Hold && f.fs3Hold !== g.fs3 ? 'FS3 길게 ' + f.fs3Hold : ''].filter(Boolean);
    return '<a class="devdoor" href="' + H('dev', r.id) + '">' + SIGN.device({}, { big: true, kinds: r.blocks.filter(function (b) { return plState(stateOf(b, sc)) !== 'off'; }).map(function (b) { return SIGN.kind(b.block); }), name: r.title + ' 가상 기기 열기' }) +
        '<span class="cap"><h3>가상 기기 연습' + SIGN.unit('pretend') + '</h3><span class="chev" aria-hidden="true"></span></span></a>' + SIGN.note('가상 기기: 화면 · 풋스위치 · 페달 · Scene · 저장(*) 한 상태로 연동') +
      (diff.length ? '<div class="banner">전역 설정 차이: 이 Rig 설계는 ' + esc(diff.join(', ')) + ' 가정 · 가상 기기 Global Settings와 다름</div>' : '') +
      (own.length ? '<h4 class="sech">이 Rig 실습</h4><ul class="list">' + own.map(function (t) { var dn = REC.prac[t.id] && REC.prac[t.id].st === 'done'; return '<li><a href="' + H('dev', 'task', t.id) + '"><span class="grow"><b>' + esc(t.id + ' ' + t.t) + '</b></span><span class="n">' + t.s.length + '단계</span>' + (dn ? SIGN.res('done', { n: '완료' }) : '') + '<span class="chev" aria-hidden="true"></span></a></li>'; }).join('') + '</ul>' : '');
  }
  // what follows a value (a unit, the gear a model is based on): in brackets, unless it has its own ('0~100 눈금 (단위 미확인)')
  function unitTxt(u) { u = u || '단위 미확인'; return u.indexOf('(') >= 0 ? '· ' + u : '(' + u + ')'; }
  // v0.34.1: the pedal as a drawing that moves with the slider under it; each thing it moves is a track from its heel to its toe value,
  // the knob where the pedal is. The words of a track are its name (pedSay), the same line the drawing had before
  function pedSay(h, to, pct, r0, r1, unit) {
    var phys = r0 !== '' && r0 !== null && r0 !== undefined ? Number(r0) + (Number(r1) - Number(r0)) * pct / 100 : null;
    return { say: '힐 ' + h + '% → 토 ' + to + '% · 지금 ' + pct.toFixed(1) + '%' + (phys !== null ? ' ≈ ' + phys.toFixed(2) + ' ' + unitTxt(unit) : ''), now: String(Math.round(pct * 10) / 10) + '%' + (phys !== null && (Number(r0) !== 0 || Number(r1) !== 100) ? ' ≈ ' + phys.toFixed(2) : '') };
  }
  function pedArt(pos) {
    return '<svg class="pedart" viewBox="0 0 320 116" aria-hidden="true"><path class="fl" d="M34 104h252"/><path class="fo" d="M132 100l10-26h36l10 26z"/><g id="pedarm" transform="rotate(' + (-13 + 26 * pos / 100).toFixed(1) + ' 160 72)"><rect class="tr" x="48" y="56" width="224" height="18" rx="7"/><path class="rb" d="M70 62h26M70 68h26M224 62h26M224 68h26"/></g></svg>';
  }
  // a line of a design's note that is a setting of the unit ('Global Settings > … = Off') is drawn as its path
  function noteParts(t) {
    var p = [], n = [];
    said(t, true).split(' · ').forEach(function (x) { var m = / > /.test(x) ? /^(.*) = (.*)$/.exec(x) : null; if (m) p.push(m); else n.push(x); });
    return { path: p.map(function (m) { return '<p class="setl">' + SIGN.path(m[1]) + ' <b class="is">' + esc(m[2]) + '</b></p>'; }).join(''), text: n.join(' · ') };
  }
  function rigPedal(r) {
    var e = r.expression;
    if (!e) return '<p class="mut">익스프레션 할당 없음</p>';
    var pos = UI.pedalPos || 50, np = noteParts(e.note || '');
    var mode = { Classic: '페달당 1개 · 페달 전환 시 블록 바이패스 · 할당 파라미터 잠김', Advanced: '페달당 최대 4개 · 페달 전환 시 이전 값 최대 유지', 'Auto-Engage': '페달당 최대 2개 · Off Pos에서 Off Delay 뒤 바이패스' }[e.mode] || '';
    var html = '<div class="pedbox">' + pedArt(pos) + '<div class="pedrow"><span>힐 <b>0%</b></span><label for="pedpos" class="vh">페달 위치</label><input id="pedpos" type="range" min="0" max="100" value="' + pos + '" data-pedpos="1"><span>토 <b>100%</b></span></div><b id="pedval">' + pos + '%</b></div>' +
      SIGN.note('힐·토 = 전체 범위의 % (Heel·Toe) [공식] · 중간값 직선 가정 (X-01, H-10)');
    Object.keys(e.pedals).forEach(function (p) {
      var cfg = e.pedals[p];
      html += '<section class="rg-ped"><h4>페달 ' + p + (p === e.savedPedal ? ' <span class="badge tag" role="img" aria-label="저장 페달 ' + esc(p) + '">저장</span>' : '') + '</h4>' +
        (cfg.offPos ? '<p class="offp small">' + (/Toe/.test(cfg.offPos) ? SIGN.pedal(/Down/.test(cfg.offPos) ? 'toe' : 'heel').replace(/aria-label="[^"]*"/, 'aria-label="꺼지는 자리"') : '') + 'Off Pos ' + esc(cfg.offPos) + '<span>Off Delay ' + esc(cfg.offDelay) + ' ms</span></p>' : '') + '<ul>' + cfg.targets.map(function (t) {
        var pct = t.heel + (t.toe - t.heel) * pos / 100, u = t.unit || '', w = pedSay(t.heel, t.toe, pct, t.range ? t.range[0] : '', t.range ? t.range[1] : '', u);
        return '<li>' + SIGN.plate(t.block, 'on', { size: 'sm', plain: true }) + '<span class="grow"><b>' + esc(t.block) + '</b><span class="small mut"><i>' + t.slot + '</i> ' + esc(t.param || '파라미터 미확인') + '</span></span><b class="pv">' + esc(w.now) + '</b>' +
          '<div class="rg-rng" role="img" data-pctxt="' + p + t.slot + '" data-heel="' + t.heel + '" data-toe="' + t.toe + '" data-r0="' + (t.range ? t.range[0] : '') + '" data-r1="' + (t.range ? t.range[1] : '') + '" data-unit="' + esc(u) + '" aria-label="' + esc(w.say) + '"><small>힐 ' + t.heel + '</small><i style="--a:0%;--b:100%;--p:' + pos + '%"></i><small>토 ' + t.toe + '</small></div>' +
          (t.note ? '<p class="small mut">' + esc(said(t.note, true)) + '</p>' : '') + '</li>';
      }).join('') + '</ul></section>';
    });
    return html + np.path + '<details class="fold pedm"><summary><span class="grow"><b>' + esc(e.mode) + '</b><span class="small">' + esc(mode.split(' · ')[0]) + '</span></span></summary><p class="small">' + esc(mode) + ' [공식 매뉴얼 4.6.3]</p>' + (np.text ? '<p class="small">' + linkify(np.text, true) + '</p>' : '') + '</details>';
  }
  // v0.30.0 음량 맞추기: a number typed draws only the 차이 and the result lines (lvlDraw); a redraw of the
  // screen took the focus from the box tapped next, and its number was lost
  // v0.34.2 (m2-1): what the meter of the unit shows is typed as it stands; the 차이 is its distance to the reference Scene's own
  // number less the target. REC.lvl[..].u 'm': such a number. A record of before has none and is a difference to the reference
  // already: it is read as it was meant (also beside a reference typed since), with an old reference of its own as before
  function lvlHas(m) { return !!m && m.m !== '' && m.m !== null && m.m !== undefined; }
  function lvlBase(r, m) {
    var q = REC.lvl[r.id + '|' + r.levelRef];
    return m.u === 'm' ? (lvlHas(q) && q.u === 'm' ? Number(q.m) : null) : lvlHas(q) && q.u !== 'm' ? Number(q.m) : 0;
  }
  function lvlDiff(r, s) {
    var m = REC.lvl[r.id + '|' + s.name], b = lvlHas(m) ? lvlBase(r, m) : null, q = sceneByName(r, r.levelRef);
    if (b === null || s.target === null || s.target === undefined) return null;
    return s.name === r.levelRef ? 0 : Math.round((Number(m.m) - b - (s.target - ((q && q.target) || 0))) * 10) / 10;
  }
  function lvlCell(d) {
    return d === null ? '—' : '<span style="color:' + (Math.abs(d) <= 1 ? 'var(--ok)' : 'var(--red)') + '">' + (d > 0 ? '+' : (d < 0 ? MINUS : '')) + Math.abs(d).toFixed(1) + ' dB</span>';
  }
  // the level of a block in the design: an EQ's Gain, else Level, Volume, OutGain or PostGain; null for the Volume block (the
  // pedal moves it), an amp or a cab (every Scene plays through them)
  function lvlAmp(b) { return /(^|\s)(amp|cab)(\s|\d|$)|^ir\b|clone|\bnam\b|^neural/i.test(b.block); }
  function lvlKey(b) {
    if (lvlAmp(b) || /^volume(\s|$)/i.test(b.block)) return null;
    var ps = b.sides.A.params, ks = /EQ$/.test(b.block) ? ['Gain'] : ['Level', 'Volume', 'OutGain', 'PostGain'], i, k;
    for (i = 0; i < ks.length; i++) { k = ps.filter(function (x) { return x.key === ks[i]; })[0]; if (k) return k; }
    return null;
  }
  // the block to turn for Scene s: on in s and off in every other Scene (유지 may leave it on), so no other Scene moves.
  // after: the first behind the last amp or cab, the one the remote's Scene 음량 steps (flexrig.user.js gainPick; a level
  // before the amp changes the drive too). first: the block the design's own note takes down first ('크면 이 Volume부터',
  // YOU 3 Palace OD) when the Scene is too loud, else after, else one before the amp
  function lvlPick(r, s, loud) {
    var end = 0, after = null, before = null, note = null;
    r.blocks.forEach(function (b) { if (lvlAmp(b)) end = Math.max(end, b.slot); });
    r.blocks.forEach(function (b) {
      var k = lvlKey(b), c;
      if (!k || s.states[b.slot] !== 'O' || r.scenes.some(function (x) { return x !== s && x.states[b.slot] !== 'X'; })) return;
      c = { slot: b.slot, block: b.block, key: k.key, pre: b.slot < end };
      if (/크면 이 \S+부터/.test(k.note || '')) note = note || c;
      if (c.pre) before = before || c; else after = after || c;
    });
    return { first: (loud && note) || after || before, after: after };
  }
  // the result line of a Scene more than 허용 ±1 dB off: how far, what to turn, where in the remote ('' within it)
  function lvlRes(r, s) {
    var d = lvlDiff(r, s), p, f, go;
    // the reference itself: asked for as soon as another Scene has its number (a 0 kept from before is the agreed zero, no number of the meter)
    p = REC.lvl[r.id + '|' + r.levelRef];
    if (s.name === r.levelRef) return !(lvlHas(p) && p.u === 'm') && r.scenes.some(function (x) { var m = REC.lvl[r.id + '|' + x.name]; return lvlHas(m) && m.u === 'm'; }) ? '<p><b>기준 ' + esc(s.name) + '도 적기</b> · 나머지는 그 값과 비교</p>' : '';
    if (d === null || Math.abs(d) <= 1) return '';
    // no Scene is that far off: one of the two numbers is not what the meter showed (a difference, a slip of the finger)
    if (Math.abs(d) > 15) return '<p><b>' + esc(s.name) + ' <span class="nowrap">' + String(Math.abs(d)) + ' dB ' + (d > 0 ? '큼' : '작음') + '</span></b> · ' + esc(s.name + '와 ' + r.levelRef) + ' 미터 값 다시 읽기</p>';
    p = lvlPick(r, s, d > 0); f = p.first;
    go = f && f.pre ? '리모컨 › 편집 › ' + f.slot + ' ' + f.block : '리모컨 › Scene 음량';
    return '<p><b>' + esc(s.name) + ' <span class="nowrap">' + String(Math.abs(d)) + ' dB ' + (d > 0 ? '큼' : '작음') + '</span></b> · ' +
      esc(f ? f.slot + ' ' + f.block + ' ' + f.key + '부터 ' + (d > 0 ? '내림' : '올림') + ' · 시작값' : '이 Scene에서만 켜진 음량 블록 없음 · Scene 음량용 블록 넣기') + '</p>' +
      '<p class="small mut">' + esc(go) + ' · TST 복사본에서</p>' +
      (f && f.pre && p.after ? '<p class="small mut">' + esc('차이가 남으면 리모컨 › Scene 음량 · ' + p.after.slot + ' ' + p.after.block + ' ' + p.after.key) + '</p>' : '');
  }
  function lvlDraw(t) {
    var k = t.getAttribute('data-lvl').split('|'), r = RIG[k[0]], s = r && sceneByName(r, k.slice(1).join('|')), box = $('#lvlres'), li, h;
    if (!s || !box) return;
    // every 차이 hangs on the reference: all rows, their boxes left alone
    $$('.lvlt [data-lvl]').forEach(function (i) {
      var x = sceneByName(r, i.getAttribute('data-lvl').split('|').slice(1).join('|')), tr = i.closest('tr');
      if (!x) return;
      tr.lastElementChild.innerHTML = lvlCell(lvlDiff(r, x));
      $('.lvm', tr).setAttribute('style', lvlMark(r, x));
      li = $$('[data-lvlres]', box).filter(function (y) { return y.getAttribute('data-lvlres') === x.name; })[0];
      h = lvlRes(r, x); if (li.innerHTML !== h) li.innerHTML = h; li.hidden = !h;
    });
    box.firstElementChild.hidden = !$('[data-lvlres]:not([hidden])', box);
  }
  // no inputmode on the boxes: a Scene quieter than the reference needs a minus, which the iPhone's decimal pad does not have.
  // v0.34.1: under a Scene's name its target (white) and where my number puts it (ring) on one scale, −6 to +12 dB
  function lvlAt(v) { return Math.max(0, Math.min(100, (Number(v) + 6) / 18 * 100)).toFixed(1) + '%'; }
  function lvlMark(r, s) { var d = lvlDiff(r, s), q = sceneByName(r, r.levelRef), b = (q && q.target) || 0; return '--a:' + lvlAt(0) + ';--t:' + lvlAt((s.target || 0) - b) + ';--m:' + lvlAt(d === null ? 0 : (s.target || 0) - b + d) + ';--o:' + (d === null ? 0 : 1); }
  function rigLevel(r) {
    if (!r.scenes.some(function (s) { return s.target !== null && s.target !== undefined; })) return '<p class="mut">음량 목표 없음</p>';
    var res = r.scenes.map(function (s) { return [s.name, lvlRes(r, s)]; });
    return '<p class="lvlh small">기준 ' + esc(r.levelRef) + ' 대비 · 허용 ±1 dB</p>' +
      '<div class="tblwrap"><table class="tbl lvlt"><thead><tr><th>Scene</th><th>목표' + SIGN.proof('own', { n: '목표값 (측정값 아님)', bare: true }) + '</th><th>내 기록 (미터 dB)</th><th>차이</th></tr></thead><tbody>' + r.scenes.map(function (s) {
        var k = r.id + '|' + s.name, m = REC.lvl[k];
        return '<tr><td>' + esc(s.name) + '<i class="lvm" aria-hidden="true" style="' + lvlMark(r, s) + '"></i></td><td>' + sdb(s.target) + '</td><td><input type="number" step="0.5" aria-label="' + esc(s.name + ' 내 기록') + '" data-lvl="' + esc(k) + '" value="' + (m ? esc(m.m) : '') + '"></td><td>' + lvlCell(lvlDiff(r, s)) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div id="lvlres" role="status"><div class="card lvlres"' + (res.some(function (x) { return x[1]; }) ? '' : ' hidden') + '>' + res.map(function (x) {
        return '<div data-lvlres="' + esc(x[0]) + '"' + (x[1] ? '' : ' hidden') + '>' + x[1] + '</div>';
      }).join('') + '</div></div>' +
      '<p class="measure small">' + SIGN.touch('out') + '<span>측정: Out 화면 출력 미터 최대값 (' + linkify('10 문서') + ')</span></p>';
  }
  // v0.30.0: what goes with the volume page: the two troubles, the check of these numbers, and the way to the remote (opens only)
  function rigLevelMore() {
    return '<h3 class="sech">함께 볼 것</h3><ul class="list">' + [[H('diag', 'trouble', 'P-05'), TROUBLE['P-05'], 0], [H('diag', 'trouble', 'P-06'), TROUBLE['P-06'], 0], [H('diag', 'item', 'H-42'), CHECK['H-42'], 1]].map(function (x) {
        return !x[1] ? '' : '<li><a href="' + x[0] + '">' + (x[2] ? '<span class="gly" role="img" aria-label="기기 확인">' + SIGN.svg(SIGN.def.todo[4]) + '</span>' : tSign(x[1].it.id)) + '<span class="grow">' + esc(x[2] ? chkT(x[1].it) : x[1].it.cells[0]) + '</span><span class="chev" aria-hidden="true"></span></a></li>';
      }).join('') + '</ul>' + remoteHead() + remoteRow(true);
  }
  // v0.34.1: the cues with what they are about as a sign (a foot, a pickup, the pedal), the first part in sight
  function cueSign(t) {
    var m = /FS([23]) 길게/.exec(t);
    return /토 쪽/.test(t) ? SIGN.get('toe', { mute: true }) : m ? SIGN.fs('hold', m[1], { mute: true }) : /페달|EXP/.test(t) ? SIGN.get('pedal', { mute: true }) : /픽업/.test(t) ? SIGN.pickup('neck', { mute: true }) : /CPU/.test(t) ? SIGN.get('warn', { mute: true }) : /FS\d/.test(t) ? SIGN.fs('tap', /FS(\d)/.exec(t)[1], { mute: true }) : '<span class="sgn si-dot" aria-hidden="true"><i></i></span>';
  }
  // the lengths of notes as notes: [the name in words, quarters, note head filled, stem, flags, dot, 3 for a triplet]
  var BEATS = [['1/2', '2분음표', 2, 0, 0], ['1/4', '4분음표', 1, 1, 0], ['3/16', '점8분음표', 0.75, 1, 1, 1], ['1/8', '8분음표', 0.5, 1, 1], ['1/8T', '8분 셋잇단', 1 / 3, 1, 1, 0, 3], ['1/16', '16분음표', 0.25, 1, 2]];
  function noteSvg(x) {
    return '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><ellipse' + (x[3] ? ' class="f"' : '') + ' cx="9" cy="18" rx="3.6" ry="2.7" transform="rotate(-20 9 18)"/><path d="M12.4 17V4' + (x[4] ? 'c.4 3 4.4 3.4 4 7.4' : '') + (x[4] > 1 ? 'M12.4 8.6c.4 3 4.4 3.4 4 7.4' : '') + '"/>' + (x[5] ? '<circle class="f" cx="16" cy="18.4" r=".9"/>' : '') + (x[6] ? '<text class="t3" x="19" y="8">3</text>' : '') + '</svg>';
  }
  function rigCue(r) {
    var bpm = REC.bpm[r.id] || (r.tempo && r.tempo.bpm) || 120;
    return secCard(r) + '<h3 class="sech">큐</h3><ul class="cues">' + r.cues.map(function (c) { return '<li>' + cueSign(c.slice(0, 44)) + cueText(c) + '</li>'; }).join('') + '</ul>' +
      '<h3 class="sech">딜레이 계산</h3><div class="row bpmr"><label for="bpm">BPM <span class="small mut">이 Rig만</span></label><input id="bpm" type="number" min="20" max="300" inputmode="numeric" value="' + bpm + '" data-bpm="' + esc(r.id) + '"></div>' +
      '<ul class="beats" id="bpmtbl">' + BEATS.map(function (x) { return '<li><span class="nt" role="img" aria-label="' + x[1] + '">' + noteSvg(x) + '</span><span class="k">' + x[0] + '</span><b data-beat="' + x[2] + '">' + (60000 / bpm * x[2]).toFixed(0) + ' ms</b></li>'; }).join('') + '</ul>' +
      SIGN.note('딜레이 계산: 60000 ÷ BPM × 박자 · Tape Echo Delay 20~2400 (ms 추정) · 원곡 채보 아님');
  }
  function cueText(c) {
    var i = c.indexOf(' · '), j = c.search(/: | → /), k = i > 9 ? i : -1;
    if (j > 9 && (k < 0 || j < k)) k = j;
    if (c.length < 44 || k < 0) return '<p>' + linkify(c, true) + '</p>';
    // the part that says what not to do, or what is lost, is no reason to look up: it stands under the first line with its sign
    var rest = c.slice(k).replace(/^ · |^: /, ''), W = /않음|금지|말 것|지워|사라짐/, warn = [];
    rest = rest.split(' · ').map(function (s) { // the sentence of the warning leaves the fold, what led to it stays
      var j = s.lastIndexOf(' → '), w = j > 0 && W.test(s.slice(j)) ? s.slice(j + 3) : W.test(s) ? s : '';
      if (w) warn.push(w);
      return w ? (w === s ? '' : s.slice(0, j)) : s;
    }).filter(Boolean).join(' · ');
    return '<div class="rg-cb">' + (rest ? '<details class="more"><summary><span>' + linkify(c.slice(0, k), true) + '</span></summary><p>' + linkify(rest, true) + '</p></details>' : '<p>' + linkify(c.slice(0, k), true) + '</p>') +
      warn.map(function (w) { return '<p class="rg-cw">' + SIGN.get('warn', { mute: true }) + '<span>' + linkify(w, true) + '</span></p>'; }).join('') + '</div>';
  }
  function rigCheck(r) {
    var s = r.validation.summary || {};
    var stat = '<details class="fold rgst"><summary><span class="grow"><b>정적 검사</b></span>' + badge(s.verdict || '—', s.verdict === 'STATIC PASS' ? 'b-ok' : 'b-warn') + '</summary><dl class="kv"><dt>SCHEMA</dt><dd>' + esc(s.SCHEMA) + '</dd><dt>CATALOG</dt><dd>' + esc(s.CATALOG) + '</dd><dt>RULES</dt><dd>' + esc(s.RULES) + '</dd><dt>DEVICE SUPPORT</dt><dd>UNKNOWN</dd><dt>HARDWARE</dt><dd>TEST REQUIRED</dd></dl>' +
      '<ul class="small">' + r.validation.items.map(function (i) { return '<li><b>' + esc(i.level + ' ' + i.code) + '</b> ' + esc(said(i.msg)) + '</li>'; }).join('') + r.validation.info.map(function (i) { return '<li class="mut">' + esc('INFO ' + i.code + ' ' + said(i.msg)) + '</li>'; }).join('') + '</ul>' +
      '<p class="small mut">대상: 이름·자료형·범위·Scene 규칙 · 소리·CPU·메뉴 판정 불가</p></details>';
    var st = {}, rows = D.checks.reduce(function (a, g) { return a.concat(g.items.filter(function (it) { return it.perRig === 'all' || (Array.isArray(it.perRig) && it.perRig.indexOf(r.id) >= 0); })); }, []).map(function (it) {
        var rec = REC.chk[it.id + '@' + r.id], k = rec ? rec.st : 'todo';
        st[k] = 1;
        return '<li><a href="' + H('diag', 'item', it.id, r.id) + '">' + SIGN.res(k, { n: ST[k], bare: true }) + '<span class="grow"><b>' + esc(chkT(it)) + '</b></span><span class="chev" aria-hidden="true"></span></a></li>';
      }).join('');
    // what the signs of the rows are stands once, in their head
    return '<h3 class="sech">기기에서 확인할 것 ' + Object.keys(st).map(function (k) { return SIGN.res(k, { n: ST[k], w: ST[k], say: true }); }).join(' ') + '</h3><ul class="list">' + rows + '</ul>' + stat;
  }

  // ------------------------------------------------------------ tone compare (v0.19.0) → tone analyzer (v0.21.0, Rig › 점검)
  // Reference (the original guitar from StemSplitter, or the song's stored target for a scene) against a recording of this
  // Rig. v0.19.0: long-term spectrum in 1/3-octave bands, both levelled on the median of 250 Hz~2 kHz, difference =
  // reference − mine (3-band smoothing), end EQ start values. v0.21.0: a chosen part of each file; the recording lined up
  // with the original by its note starts; bands below 250 Hz from a 16384-point FFT (2.7 Hz at 44.1 kHz), the rest 4096;
  // L/R/Mid/Side; brightness, harmonic density, attack, decay, tail, pick punch; parameter candidates for the blocks that
  // are on in the chosen scene, scaled by a strength, as a rigpatch/0.1 JSON and a TST- .rig (22 doc 3.4).
  // Start values only: the stem carries the record's mix and bleed, a phone microphone adds the room, and how far a knob
  // moves a measure is not measured yet (the steps below are guesses until the tone fingerprints exist).
  var TCB = [80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000];
  // ok: the user pressed '같은 구간 (귀로 확인)' for this pair of files; busy: a picked file still decoding
  var TC = { rig: '', a: null, b: null, res: null, msg: '', sc: '', seq: { a: 0, b: 0 }, ref: 'file', st: 0.5, win: { a: [0, 30], b: [0, 30] }, f: { a: null, b: null }, ok: false, busy: { a: false, b: false } };
  function tcFft(re, im) {
    var n = re.length, i, j = 0, bit, len, h, k, ang, wr, wi, ur, ui, t, a, b, xr, xi;
    for (i = 1; i < n; i++) {
      bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (len = 2; len <= n; len <<= 1) {
      h = len >> 1; ang = -2 * Math.PI / len; wr = Math.cos(ang); wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        ur = 1; ui = 0;
        for (k = 0; k < h; k++) {
          a = i + k; b = a + h;
          xr = re[b] * ur - im[b] * ui; xi = re[b] * ui + im[b] * ur;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          t = ur * wr - ui * wi; ui = ur * wi + ui * wr; ur = t;
        }
      }
    }
  }
  function tcMed(v) { v = v.filter(function (x) { return x != null && isFinite(x); }).sort(function (x, y) { return x - y; }); var m = v.length >> 1; return !v.length ? null : v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
  // average power spectrum (Hann, size N, hop N/2) of the frames within 30 dB of the loudest, scaled by N·Σw² so two
  // FFT sizes give the same band level; with sr also the median spectral flatness (200 Hz~8 kHz) of those frames
  function tcAvg(x, N, sr) {
    var H = N >> 1, win = new Float64Array(N), re = new Float64Array(N), im = new Float64Array(N), P = new Float64Array(N / 2), fr = [], top = 0, i, f, s, kept = 0, w2 = 0, fl = [];
    for (i = 0; i < N; i++) { win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)); w2 += win[i] * win[i]; }
    for (f = 0; f + N <= x.length; f += H) { s = 0; for (i = 0; i < N; i += 2) s += x[f + i] * x[f + i]; s = Math.sqrt(s / (N / 2)); fr.push([f, s]); if (s > top) top = s; }
    var k0 = sr ? Math.ceil(200 * N / sr) : 0, k1 = sr ? Math.min(N / 2, Math.floor(8000 * N / sr)) : 0;
    fr.forEach(function (q) {
      if (!top || q[1] < top * 0.0316) return;
      kept++;
      for (i = 0; i < N; i++) { re[i] = x[q[0] + i] * win[i]; im[i] = 0; }
      tcFft(re, im);
      var lg = 0, ar = 0, p;
      for (i = 0; i < N / 2; i++) { p = re[i] * re[i] + im[i] * im[i]; P[i] += p; if (i >= k0 && i < k1) { lg += Math.log(p + 1e-20); ar += p; } }
      if (k1 > k0 && ar > 0) fl.push(10 * Math.log10(Math.exp(lg / (k1 - k0)) / (ar / (k1 - k0))));
    });
    for (i = 0; i < N / 2; i++) P[i] /= (kept || 1) * N * w2;
    return { P: P, kept: kept, frames: fr, top: top, H: H, flat: tcMed(fl) };
  }
  // one channel set (mono [x] or [L, R]) → band levels, crest, features and the 100 Hz note-start curve for lining up
  // external review A03: mono loss = the level of each side (mean) over the level of the mid, dB (0 = the
  // same on both sides, about 3 = unrelated sides); from 10 dB (the sides cancel, L = −R) the louder side is analysed
  // instead of the mid, so a take is not lost as silence (one: 'L'/'R')
  function tcSpec(chs, sr) {
    if (!Array.isArray(chs)) chs = [chs];
    var n = chs[0].length, x = new Float32Array(n), i, c, mono = null, one = null;
    for (c = 0; c < chs.length; c++) for (i = 0; i < n; i++) x[i] += chs[c][i] / chs.length;
    if (chs.length > 1) {
      var e0 = 0, e1 = 0, eM = 0;
      for (i = 0; i < n; i++) { e0 += chs[0][i] * chs[0][i]; e1 += chs[1][i] * chs[1][i]; eM += x[i] * x[i]; }
      if (e0 + e1 > 0) mono = eM > 0 ? Math.min(60, 10 * Math.log10((e0 + e1) / 2 / eM)) : 60;
      if (mono != null && mono >= 10) { one = e0 >= e1 ? 'L' : 'R'; x = chs[one === 'L' ? 0 : 1]; }
    }
    var M = tcAvg(x, 4096, sr), Lo = tcAvg(x, 16384, 0);
    if (!M.kept) return null;
    var db = TCB.map(function (fc) {
      var S = fc < 250 && Lo.kept ? Lo : M, N = fc < 250 && Lo.kept ? 16384 : 4096;
      var a = Math.max(1, Math.ceil(fc / Math.pow(2, 1 / 6) * N / sr)), b = Math.min(N / 2, Math.ceil(fc * Math.pow(2, 1 / 6) * N / sr)), e = 0, k;
      for (k = a; k < b; k++) e += S.P[k];
      return 10 * Math.log10(e + 1e-20);
    });
    // brightness: centroid and 85 % roll-off of the 4096 spectrum, 80 Hz~16 kHz
    var k0 = Math.ceil(80 * 4096 / sr), k1 = Math.min(2048, Math.floor(16000 * 4096 / sr)), tot = 0, mom = 0, k, cum = 0, roll = null;
    for (k = k0; k < k1; k++) { tot += M.P[k]; mom += M.P[k] * k * sr / 4096; }
    for (k = k0; k < k1; k++) { cum += M.P[k]; if (cum >= 0.85 * tot) { roll = k * sr / 4096; break; } }
    // crest of the kept frames, stereo width and L/R correlation on the same frames
    var sq = 0, pk = 0, es = 0, em = 0, lr = 0, ll = 0, rr = 0, st = chs.length > 1;
    M.frames.forEach(function (q) {
      if (!M.top || q[1] < M.top * 0.0316) return;
      for (i = q[0]; i < q[0] + M.H; i++) {
        var v = x[i]; sq += v * v; if (Math.abs(v) > pk) pk = Math.abs(v);
        if (st) { var l = chs[0][i], r = chs[1][i]; em += (l + r) * (l + r) / 4; es += (l - r) * (l - r) / 4; lr += l * r; ll += l * l; rr += r * r; }
      }
    });
    var nk = M.kept * M.H, rms = Math.sqrt(sq / nk) || 1e-9;
    var F = { centroid: tot ? mom / tot : null, rolloff: roll, flat: M.flat, rms: 20 * Math.log10(rms),
      width: st && em > 0 ? Math.min(60, 10 * Math.log10((es + 1e-20) / em)) : st && es > 0 ? 60 : null, corr: st && ll > 0 && rr > 0 ? lr / Math.sqrt(ll * rr) : null, mono: mono };
    var ev = tcNotes(x, sr);
    F.attack = ev.attack; F.decay = ev.decay; F.tail = ev.tail; F.punch = ev.punch; F.even = ev.even; F.notes = ev.n; F.weak = ev.weak;
    return { db: db, sec: nk / sr, crest: 20 * Math.log10(pk / rms), f: F, os: ev.os, ch: chs.length, one: one };
  }
  // note starts by spectral flux (1024-point frames, hop 256, log magnitudes; a peak above 1.5 × the running median of
  // ±0.5 s, at least 30 % of the highest peak within ±1 s and 15 % of the 95th percentile, so beating between ringing
  // notes is not a start; 60 ms apart, within 35 dB of the loudest frame) so let-ring arpeggios count; per note on a 512-point RMS
  // curve (hop 128): the 10→90 % attack, the decay slope 20~200 ms after the peak, the tail slope 200~700 ms when the
  // next note is 0.6 s away or more, the punch (peak of the first 30 ms over the RMS of the first 250 ms); medians, and
  // only with 8 notes or more. Evenness: spread (dB) of a 50 ms level curve over the frames with sound, for any part.
  function tcNotes(x, sr) {
    var N = 512, H = 128, e = [], d = [], i, f, s, top = -200;
    for (f = 0; f + N <= x.length; f += H) { s = 0; for (i = 0; i < N; i++) s += x[f + i] * x[f + i]; s = Math.sqrt(s / N); e.push(s); d.push(20 * Math.log10(s + 1e-9)); }
    d.forEach(function (v) { if (v > top) top = v; });
    var FN = 1024, FH = 256, win = new Float64Array(FN), re = new Float64Array(FN), im = new Float64Array(FN), prev = null, flux = [], lev = [], k;
    for (i = 0; i < FN; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FN - 1));
    for (f = 0; f + FN <= x.length; f += FH) {
      s = 0;
      for (i = 0; i < FN; i++) { re[i] = x[f + i] * win[i]; im[i] = 0; s += x[f + i] * x[f + i]; }
      tcFft(re, im);
      var cur = new Float64Array(FN / 2), fl = 0;
      for (k = 1; k < FN / 2; k++) { cur[k] = Math.log(1 + 100 * Math.sqrt(re[k] * re[k] + im[k] * im[k])); if (prev) fl += Math.max(0, cur[k] - prev[k]); }
      flux.push(fl); lev.push(10 * Math.log10(s / FN + 1e-18)); prev = cur;
    }
    var ltop = -200; lev.forEach(function (v) { if (v > ltop) ltop = v; });
    // v0.25.2 (GPT review v0.6.0 A1): a start whose level (median of lev over about 25 ms after it, against the same before
    // it) rises less than 1.5 dB is weak: a steady tone or tremolo makes such starts, a soft attack (70 ms) does too, so
    // none is dropped; they are counted (weak) and the compare says so. A deep fast tremolo (6~8 dB at 6 Hz) rises with
    // each swell and is not caught.
    var W = Math.round(0.5 * sr / FH), gap = Math.round(0.06 * sr / FH), last = -1e9, on = [], j, weak = 0, nb = Math.max(1, Math.round(0.025 * sr / FH)),
      srt = flux.slice().sort(function (p, q) { return p - q; }), floor = 0.15 * (srt[Math.floor(0.95 * (srt.length - 1))] || 0);
    for (i = 1; i < flux.length - 1; i++) {
      if (lev[i] < ltop - 35 || flux[i] < flux[i - 1] || flux[i] < flux[i + 1] || i - last < gap) continue;
      var w0 = Math.max(0, i - W), w1 = Math.min(flux.length, i + W + 1), loc = Array.prototype.slice.call(flux, w0, w1).sort(function (p, q) { return p - q; }), med = loc[loc.length >> 1];
      var mx = 0; for (j = Math.max(0, i - 2 * W); j < Math.min(flux.length, i + 2 * W + 1); j++) if (flux[j] > mx) mx = flux[j];
      if (flux[i] > 1.5 * med + 1e-6 && flux[i] > floor && flux[i] >= 0.3 * mx) {
        on.push(Math.round(i * FH / H)); last = i;
        if (tcMed(lev.slice(i + 1, i + 1 + nb)) - tcMed(lev.slice(Math.max(0, i - nb), i)) < 1.5) weak++;
      }
    }
    var fs = sr / H, A = [], Dc = [], T = [], P = [];
    function slope(a, b) { var n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, q; for (q = a; q <= b; q++) { var t = q / fs; n++; sx += t; sy += d[q]; sxx += t * t; sxy += t * d[q]; } var den = n * sxx - sx * sx; return n > 2 && den ? (n * sxy - sx * sy) / den : null; }
    on.forEach(function (o, q) {
      if (o >= d.length) return;
      var nx = q + 1 < on.length ? Math.min(on[q + 1], d.length) : d.length, p = o;
      for (j = o; j < Math.min(nx, d.length, o + Math.round(0.08 * fs)); j++) if (e[j] > e[p]) p = j;
      var t10 = -1, t90 = -1, b0 = Math.max(0, o - 3), lo = e[b0];
      for (j = b0; j <= p; j++) { var v = (e[j] - lo) / ((e[p] - lo) || 1e-9); if (t10 < 0 && v >= 0.1) t10 = j; if (t10 >= 0 && v >= 0.9) { t90 = j; break; } }
      if (t10 >= 0 && t90 >= 0 && e[p] > lo * 1.12) A.push((t90 - t10) / fs * 1000);
      var a = p + Math.round(0.02 * fs), b = Math.min(p + Math.round(0.2 * fs), nx - Math.round(0.01 * fs));
      if (b - a >= Math.round(0.08 * fs)) { var sl = slope(a, b); if (sl != null) Dc.push(-sl); }
      if ((nx - p) / fs >= 0.6) { a = p + Math.round(0.2 * fs); b = Math.min(p + Math.round(0.7 * fs), nx - Math.round(0.02 * fs)); if (b - a >= Math.round(0.2 * fs)) { sl = slope(a, b); if (sl != null) T.push(-sl); } }
      var s0 = o * H, pk = 0, sq = 0, m = Math.min(x.length, s0 + Math.round(0.25 * sr));
      for (j = s0; j < Math.min(x.length, s0 + Math.round(0.03 * sr)); j++) if (Math.abs(x[j]) > pk) pk = Math.abs(x[j]);
      for (j = s0; j < m; j++) sq += x[j] * x[j];
      if (m > s0 && sq > 0) P.push(20 * Math.log10(pk / Math.sqrt(sq / (m - s0))));
    });
    // evenness: 50 ms RMS frames (hop 25 ms) within 30 dB of the loudest, spread = standard deviation in dB
    var h3 = Math.round(0.025 * sr), L3 = [], t3 = -200;
    for (f = 0; f + 2 * h3 <= x.length; f += h3) { s = 0; for (i = f; i < f + 2 * h3; i++) s += x[i] * x[i]; var lv3 = 10 * Math.log10(s / (2 * h3) + 1e-18); L3.push(lv3); if (lv3 > t3) t3 = lv3; }
    L3 = L3.filter(function (v) { return v >= t3 - 30; });
    var mu = L3.reduce(function (p, v) { return p + v; }, 0) / (L3.length || 1), even = L3.length >= 20 ? Math.sqrt(L3.reduce(function (p, v) { return p + (v - mu) * (v - mu); }, 0) / L3.length) : null;
    // 100 Hz note-start curve for lining up two files: positive log-energy steps on 20 ms frames, hop 10 ms; energy
    // floored 40 dB under the loudest frame and steps capped at 13 dB, so silence before a take is not one huge step
    var h2 = Math.round(sr / 100), en = [], os = [], emax = 0;
    for (f = 0; f + 2 * h2 <= x.length; f += h2) { s = 0; for (i = f; i < f + 2 * h2; i++) s += x[i] * x[i]; en.push(s); if (s > emax) emax = s; }
    en.forEach(function (v, q) { var lv = Math.log(Math.max(v, emax * 1e-4) + 1e-30), lp = q ? Math.log(Math.max(en[q - 1], emax * 1e-4) + 1e-30) : lv; os.push(Math.min(3, Math.max(0, lv - lp))); });
    var enough = on.length >= 8;
    return { n: on.length, weak: weak, attack: enough && A.length >= 5 ? tcMed(A) : null, decay: enough && Dc.length >= 5 ? tcMed(Dc) : null, tail: T.length >= 3 ? tcMed(T) : null,
      punch: enough && P.length >= 5 ? tcMed(P) : null, even: even, os: os };
  }
  // the recording against the original: lag (s) that best lines up their note-start curves, within ±8 s, and the
  // correlation at that lag (external review A01: Pearson's r, −1~1, from the mean and spread of the overlapping part
  // only, so a short overlap or a silence elsewhere does not raise it). The overlap is at least 3 s and 60 % of the
  // shorter curve. Lags are tried from 0 outward, a tie (a steady beat) goes to the smaller shift; no lag with enough
  // overlap and movement → score null.
  // External review round 2 #1: both curves are first smoothed by a ±50 ms triangle (weights 1…6…1), so a note played
  // 10~20 ms early or late still meets its partner; lined up from 0.5 (tcLined). Measured on 12 s riffs on a 120 BPM
  // eighth grid, eight seeds (W37 R2-1 keeps one): the same notes with 15 ms spread 0.80~0.88 at the right lag (before
  // the smoothing 0.33~0.46, one at a wrong lag), 1 % slower 0.52~0.62 (one of eight at a wrong lag), 2 % slower
  // 0.27~0.43 at wrong lags; a different riff at the same tempo 0.63~0.75, even eighths of other notes 0.65~0.75.
  // The same notes from a 10 dB/s original against a 40 dB/s take (another tone, 15 ms spread) 0.50~0.59 (before the
  // smoothing 0.17~0.30); a 3~6 dB/s original falls to 0.24~0.54, mostly under 0.5: whole files, said so (tcLock).
  // So the score finds the lag; it never proves the passage (tcLock asks the user). v0.25.1 (GPT review v0.5.0 A03): a
  // strictly repeating rhythm scores as high one beat away, so ambiguous = another lag at least 0.2 s from the chosen one
  // scores within 0.02 of it (the chosen lag and score stay), said on the alignment line (tcAlignLine)
  function tcSmooth(v) {
    var n = v.length, o = new Float64Array(n), i, j, q, s, w;
    for (i = 0; i < n; i++) {
      s = w = 0;
      for (j = -5; j <= 5; j++) { q = i + j; if (q >= 0 && q < n) { s += v[q] * (6 - Math.abs(j)); w += 6 - Math.abs(j); } }
      o[i] = s / w;
    }
    return o;
  }
  function tcAlign(A, B) {
    var a = tcSmooth(A.os), b = tcSmooth(B.os), best = null, bl = 0, L = 800, min = Math.max(300, Math.ceil(0.6 * Math.min(a.length, b.length))), k, lag, i, n, sa, sb, saa, sbb, sab, p, q, va, vb, r, all = [], amb = false;
    for (k = 0; k <= 2 * L; k++) {
      lag = k % 2 ? (k + 1) / 2 : -k / 2;
      sa = sb = saa = sbb = sab = 0; n = 0;
      for (i = Math.max(0, -lag); i < b.length && i + lag < a.length; i++) { p = a[i + lag]; q = b[i]; sa += p; sb += q; saa += p * p; sbb += q * q; sab += p * q; n++; }
      if (n < min) continue;
      va = saa - sa * sa / n; vb = sbb - sb * sb / n;
      if (va <= 1e-9 * n || vb <= 1e-9 * n) continue;
      r = (sab - sa * sb / n) / Math.sqrt(va * vb);
      all.push([lag, r]);
      if (best == null || r > best + 1e-9) { best = r; bl = lag; }
    }
    for (k = 0; best != null && k < all.length; k++) if (Math.abs(all[k][0] - bl) >= 20 && all[k][1] >= best - 0.02) amb = true;
    return { lag: bl / 100, score: best, ambiguous: amb };
  }
  // compare two analyses (or a stored target, whose bands are already levelled): v0.19.0 EQ moves plus feature deltas
  function tcCompare(A, B) {
    // level on the median of 250 Hz~2 kHz: a boost inside that range does not pull the rest down
    function lvl(S) { var v = S.db.filter(function (x, i) { return TCB[i] >= 250 && TCB[i] <= 2000; }).sort(function (x, y) { return x - y; }), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
    var la = lvl(A), lb = lvl(B), raw = TCB.map(function (fc, i) { return (A.db[i] - la) - (B.db[i] - lb); });
    var d = raw.map(function (v, i) { return (raw[Math.max(0, i - 1)] + 2 * v + raw[Math.min(raw.length - 1, i + 1)]) / 4; });
    function avg(lo, hi) { var t = 0, n = 0; TCB.forEach(function (fc, i) { if (fc >= lo && fc <= hi) { t += d[i]; n++; } }); return t / n; }
    // a broad high difference (2.5~5 kHz since v0.21.0: above 5 kHz a stem carries cymbal and voice bleed and a guitar
    // cab rolls off; 3 dB or more) goes to band 4 as a shelf; up to two peak moves (bands 3 and 4 take 200 Hz and up;
    // one when band 4 is the shelf, then up to 2 kHz), an octave apart, at least 3 dB
    var cand = [];
    var high = avg(2500, 5000), shelf = Math.abs(high) >= 3 ? { f: 2500, g: Math.max(-6, Math.min(6, Math.round(high * 2) / 2)) } : null;
    TCB.forEach(function (fc, i) {
      if (fc < 200 || fc > (shelf ? 2000 : 5000) || Math.abs(d[i]) < 3) return;
      if (Math.abs(d[i]) >= Math.abs(d[i - 1] || 0) && Math.abs(d[i]) >= Math.abs(d[i + 1] || 0)) cand.push(i);
    });
    cand.sort(function (x, y) { return Math.abs(d[y]) - Math.abs(d[x]); });
    var pick = [];
    cand.forEach(function (i) { if (pick.length < (shelf ? 1 : 2) && pick.every(function (j) { return Math.abs(i - j) >= 3; })) pick.push(i); });
    pick.sort(function (x, y) { return x - y; });
    return { raw: raw, d: d, low: avg(80, 200), high: high, shelf: shelf, crest: B.crest != null && A.crest != null ? B.crest - A.crest : null, sa: A.sec, sb: B.sec,
      peaks: pick.map(function (i) { return { f: TCB[i], g: Math.max(-6, Math.min(6, Math.round(d[i] * 2) / 2)) }; }), fa: A.f || {}, fb: B.f || {}, use: A.use || null };
  }
  function tcDb(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' dB'; }
  function tcHz(f) { return f >= 1000 ? (f / 1000) + ' kHz' : f + ' Hz'; }
  // the Rig's own EQ blocks: the first Para EQ (PRE-LOW, before the amp) and the last one (ROOM-THR, last slot)
  function tcEqs(r) {
    var eq = (r.blocks || []).filter(function (b) { return b.block === 'Para EQ'; });
    return { pre: eq[0] && /^PRE-LOW/.test(eq[0].preset || '') ? eq[0] : null, end: eq.length && !/^PRE-LOW/.test(eq[eq.length - 1].preset || '') ? eq[eq.length - 1] : null };
  }
  function tcUses(k) { var u = TC.res && TC.res.use; return !u || u.indexOf(k) >= 0; }
  // v0.21.1: band 4 of the end EQ set as a pass filter (6dB/12dB/24dB, e.g. ANNIE's 4.5 kHz cut) stays a filter: its corner
  // moves instead of turning it into a shelf or a peak
  function tcLp(b) { return !!b && /^(6dB|12dB|24dB)$/.test(String(tcVal(b, 'Type4'))) && typeof tcVal(b, 'Freq4') === 'number'; }
  function tcLpTo(b, high, k) { var f = tcVal(b, 'Freq4'); return Math.max(1000, Math.min(12000, Math.round(f * Math.pow(2, Math.max(-6, Math.min(6, high)) / 6 * k) / 100) * 100)); }
  function tcLines(r) {
    var R = TC.res, q = tcEqs(tcDesign(r) || r), L = [], end = q.end ? q.end.slot + '번 Para EQ' + (q.end.preset ? ' (' + q.end.preset + ')' : '') : 'EQ 블록';
    function say(v, more, less) { return Math.abs(v) < 2 ? '비슷함' : (v > 0 ? more : less) + ' ' + tcDb(Math.abs(v)); }
    var bands = tcUses('bands'), cancel = tcCancels();
    if (cancel.length) L.push({ k: '좌우 상쇄', v: cancel.map(function (x) { return x[0] + ' (' + x[1] + ')'; }).join(' · ') + ' → 한쪽 채널로 분석 · 모노 출력에서 소리가 줄어듦' });
    if (bands) {
      L.push({ k: '저역', v: say(R.low, '원곡이 많음', '내 소리가 많음') + ' (80~200 Hz)' });
      L.push({ k: '고역', v: say(R.high, '원곡이 밝음', '내 소리가 밝음') + ' (2.5~5 kHz)' });
    }
    if (R.crest != null) L.push({ k: '눌림', v: Math.abs(R.crest) < 3 ? '비슷함' : (R.crest > 0 ? '원곡이 더 눌림: 드라이브·컴프를 조금 올려 보기 [추론]' : '원곡이 더 살아 있음: 드라이브·컴프를 조금 내려 보기 [추론]') });
    var lp = tcLp(q.end), mv = !bands ? [] : R.peaks.filter(function (p, i) { return !(lp && i === 1); }).map(function (p, i) {
      var n = i + 3;
      return end + ' 밴드 ' + n + (n === 4 ? ' (Type4 Peak)' : '') + ': Freq' + n + ' ' + p.f + ' Hz, Gain' + n + ' ' + tcDb(p.g) + ', Q' + n + ' 1.0';
    });
    if (bands && R.shelf && lp) mv.push(end + ' 밴드 4는 고역 차단(Type4 ' + tcVal(q.end, 'Type4') + '): Freq4 ' + tcVal(q.end, 'Freq4') + ' → ' + tcLpTo(q.end, R.high, 1) + ' Hz (' + (R.high > 0 ? '원곡이 밝음' : '내 소리가 밝음') + ')');
    else if (bands && R.shelf) mv.push(end + ' 밴드 4 (Type4 Shelf): Freq4 ' + R.shelf.f + ' Hz, Gain4 ' + tcDb(R.shelf.g) + ' [추론: 4번 밴드 Shelf = 고역 셸프]');
    if (bands && R.low >= 3 && q.pre) mv.push('저역이 모자람: ' + q.pre.slot + '번 Para EQ (' + q.pre.preset + ') Gain2를 0 쪽으로 (6번 줄 붕붕거림이 다시 생기는지 확인)');
    if (bands && R.low <= -3) mv.push('저역이 남음: ' + end + ' 밴드 3·4 중 빈 것으로 150 Hz 근처 감쇠');
    if (bands && R.high >= 3) mv.push('고역 대안: EQ 대신 앰프 Treble·Presence 올리기');
    if (bands && R.high <= -3) mv.push('고역 대안: EQ 대신 앰프 Treble·Presence 내리기, 캐비닛 마이크 Off Axis');
    return { L: L, mv: mv };
  }
  // ---- feature table: what each measure is, its unit, and when the difference counts
  var TCF = [
    { k: 'centroid', s: '밝기', use: 'bright', t: '밝기 (중심 주파수)', u: 'Hz', f0: 0, rel: 0.15 },
    { k: 'rolloff', s: '고역 끝', use: 'bright', t: '고역 끝 (85 %)', u: 'Hz', f0: 0, rel: 0.2 },
    { k: 'flat', s: '배음 밀도', use: 'dens', t: '배음 밀도 (평탄도)', u: 'dB', f0: 1, abs: 2 },
    { k: 'attack', s: '어택', use: 'attack', t: '어택 (10→90 %)', u: 'ms', f0: 0, rel: 0.8, min: 8 },
    { k: 'decay', s: '감쇠', use: 'decay', t: '감쇠 (첫 0.2초)', u: 'dB/s', f0: 0, rel: 0.4, min: 3 },
    { k: 'tail', s: '잔향 끝', use: 'tail', t: '잔향 끝 감쇠', u: 'dB/s', f0: 0, rel: 0.5, min: 2 },
    { k: 'punch', s: '첫 타격', use: 'punch', t: '첫 타격 (크레스트)', u: 'dB', f0: 1, abs: 2 },
    { k: 'even', s: '음량 흔들림', use: 'even', t: '음량 흔들림', u: 'dB', f0: 1, abs: 1.5 },
    { k: 'width', s: '좌우 폭', use: 'stereo', t: '좌우 폭 (Side/Mid)', u: 'dB', f0: 1, abs: 3 },
    { k: 'corr', s: '좌우 상관', use: 'stereo', t: '좌우 상관', u: '', f0: 2, abs: 0.25 },
    { k: 'mono', s: '모노 손실', use: 'stereo', t: '모노 손실 (좌우를 합칠 때 줄어드는 양)', u: 'dB', f0: 1, abs: 3 }
  ];
  // a take whose sides cancel (mono loss 10 dB or more, tcSpec): [side, mono loss] for each such side
  function tcCancel(f) { return !!f && f.mono != null && f.mono >= 10; }
  function tcCancels() {
    var R = TC.res;
    return [['원곡', R.fa], ['내 녹음', R.fb]].filter(function (x) { return tcCancel(x[1]); }).map(function (x) { return [x[0], '모노 손실 ' + (x[1].mono >= 60 ? '60 dB 이상' : tcNum(x[1].mono, 1) + ' dB')]; });
  }
  // difference of one feature: sign (+ = the reference has more), whether it counts, and a short verdict.
  // External review round 2 #3: when a side cancels, its width is the 60 dB cap and its correlation about −1, a fault
  // of polarity or wiring, not a stereo width: neither is compared (the mono loss row and a note say it instead)
  function tcFd(x) {
    var R = TC.res, a = R.fa[x.k], b = R.fb[x.k];
    if (a == null || b == null || !tcUses(x.use)) return null;
    if ((x.k === 'width' || x.k === 'corr') && (tcCancel(R.fa) || tcCancel(R.fb))) return null;
    var dv = a - b, big = x.abs != null ? Math.abs(dv) >= x.abs : Math.abs(dv) >= Math.max(x.min || 0, x.rel * Math.max(Math.abs(a), Math.abs(b)));
    return { a: a, b: b, d: dv, big: big };
  }
  function tcNum(v, f0) { return v == null ? '—' : (Math.round(v * Math.pow(10, f0)) / Math.pow(10, f0)).toFixed(f0).replace(/^-(?=.*[1-9])/, '−').replace(/^-/, ''); }
  function tcSide(x, z) {
    if (!z) return '—';
    if (!z.big) return '비슷함';
    var more = z.d > 0;
    return ({ centroid: more ? '원곡이 밝음' : '내 소리가 밝음', rolloff: more ? '원곡 고역이 더 뻗음' : '내 고역이 더 뻗음', flat: more ? '원곡이 더 거침 (배음 많음)' : '내 소리가 더 거침',
      attack: more ? '원곡 어택이 느림' : '원곡 어택이 빠름', decay: more ? '원곡이 빨리 줄어듦' : '내 소리가 빨리 줄어듦', tail: more ? '원곡 잔향이 짧음' : '원곡 잔향이 김',
      punch: more ? '원곡 첫 타격이 셈' : '내 첫 타격이 셈', even: more ? '원곡 음량이 더 출렁임' : '내 음량이 더 출렁임', width: more ? '원곡이 넓음' : '내 소리가 넓음', corr: more ? '원곡이 더 모노' : '원곡이 더 퍼짐',
      mono: more ? '원곡이 모노에서 더 줄어듦' : '내 소리가 모노에서 더 줄어듦' })[x.k];
  }
  // ---- parameter candidates for the chosen scene, scaled by the strength; steps at 100 % are guesses (22 doc 3.4)
  function tcDesign(r) { return RF.designs[r.id] || null; }
  function tcVal(b, k) {
    if (b.params && b.params[k] != null) return b.params[k];
    var p = (D.presets || []).filter(function (x) { return x.name === b.preset; })[0];
    return p && p.params && p.params[k] != null ? p.params[k] : null;
  }
  function tcRange(b, k) { var cb = rfBlock(b.block || ''), p = cb && cb.spec.p.filter(function (x) { return x[0] === k; })[0]; return p && p[2] != null && p[3] != null ? [Math.min(p[2], p[3]), Math.max(p[2], p[3])] : null; }
  // external review A04: '-' (No Change) keeps the previous scene's state, so it is neither on nor off: a block kept in
  // the chosen scene gets no candidate (named in a note), a scene that keeps it is listed as uncertain. Round 2 #7: the
  // note names a kept block only when it costs a candidate, found by a second pass that counts the kept blocks as on.
  // Round 3 A06: a kept Stereo Doubler is never offered on (only an explicit X is); tcCand1 says so in its own note
  function tcCands(r) {
    var d = tcDesign(r), R = TC.res, sc = TC.sc;
    if (!d || !R || !d.scenes || !d.scenes[sc]) return { c: [], tips: [] };
    var k = tcCand1(d, R, sc, false), have = k.c.map(function (c) { return c.slot; }),
      kept = (d.blocks || []).filter(function (b) { var v = d.scenes[sc][String(b.slot)]; return v !== 'O' && v !== 'X'; });
    if (kept.length) {
      var all = tcCand1(d, R, sc, true).c, lost = kept.filter(function (b) { return have.indexOf(b.slot) < 0 && all.some(function (c) { return c.slot === b.slot; }); });
      if (lost.length) k.tips.push('유지(-)라 이 Scene에서 켜짐 불확실, 후보에서 뺌: ' + lost.map(function (b) { return b.slot + ' ' + b.block; }).join(', '));
    }
    return k;
  }
  function tcCand1(d, R, sc, keepOn) {
    var out = [], tips = [], s = TC.st, names = Object.keys(d.scenes);
    function kept(b, n) { var v = d.scenes[n][String(b.slot)]; return v !== 'O' && v !== 'X'; }
    function on(b) { return d.scenes[sc][String(b.slot)] === 'O' || (keepOn && kept(b, sc)); }
    function live(b) { return on(b); }
    // a Switch-doubled block (amp/cab A/B) plays the side the scene picks: values, and the scenes they touch, are that side's
    function sideIn(b, n) { return b.doubling ? (d.scenes[n].doubling === 'B' ? 'B' : 'A') : null; }
    function others(b) { var o = names.filter(function (n) { return n !== sc && d.scenes[n][String(b.slot)] === 'O' && sideIn(b, n) === sideIn(b, sc); }); return o.length === names.length - 1 && o.length ? ['모든 Scene'] : o; }
    function maybe(b) { return names.filter(function (n) { return n !== sc && kept(b, n) && sideIn(b, n) === sideIn(b, sc); }); }
    function blk(re, any) { return (d.blocks || []).filter(function (b) { return re.test(b.block) && (any || live(b)); }); }
    function add(b, k, from, step, why, unit) {
      if (typeof from !== 'number') return;
      var rg = tcRange(b, k), to = from + Math.round(step * s * 2) / 2;
      if (unit !== 'dB') to = from + Math.round(step * s);
      if (rg) to = Math.max(rg[0], Math.min(rg[1], to));
      if (to === from) return;
      out.push({ kind: 'param', slot: b.slot, block: b.block, side: sideIn(b, sc), param: k, from: from, to: to, unit: unit || '', why: why, also: others(b), maybe: maybe(b) });
    }
    function fix(b, k, v, why) {
      var cur = tcVal(b, k);
      if (cur === v) return;
      out.push({ kind: 'param', slot: b.slot, block: b.block, param: k, from: cur == null ? null : cur, to: v, unit: /^Freq/.test(k) ? 'Hz' : '', why: why, also: others(b), maybe: maybe(b) });
    }
    function setting(b, k) { return (b.settings || []).filter(function (x) { return x.key === k && typeof x.value === 'number' && (!b.doubling || (x.side || 'A') === sideIn(b, sc)); })[0]; }
    var z = {}; TCF.forEach(function (x) { z[x.k] = tcFd(x); });
    // spectrum: the end EQ bands at the strength (the v0.19.0 lines above stay at the full difference)
    var q = tcEqs(d);
    if (tcUses('bands') && q.end && live(q.end)) {
      var lp = tcLp(q.end);
      R.peaks.forEach(function (p, i) {
        var n = i + 3, before = out.length;
        if (lp && n === 4) return;
        add(q.end, 'Gain' + n, tcVal(q.end, 'Gain' + n) || 0, p.g, '주파수 차이 ' + tcHz(p.f) + ' ' + tcDb(p.g), 'dB');
        if (out.length === before) return;
        if (n === 4) fix(q.end, 'Type4', 'Peak', '밴드 4를 Peak로');
        fix(q.end, 'Freq' + n, p.f, '밴드 ' + n + ' 위치'); fix(q.end, 'Q' + n, 1, '밴드 ' + n + ' 폭');
      });
      if (R.shelf && lp) fix(q.end, 'Freq4', tcLpTo(q.end, R.high, s), '고역 차단 위치: 고역 2.5~5 kHz ' + tcDb(R.high));
      else if (R.shelf) { var b4 = out.length; add(q.end, 'Gain4', tcVal(q.end, 'Gain4') || 0, R.shelf.g, '고역 2.5~5 kHz ' + tcDb(R.high), 'dB'); if (out.length > b4) { fix(q.end, 'Type4', 'Shelf', '밴드 4를 Shelf로 [추론: 4번 밴드 Shelf = 고역 셸프]'); fix(q.end, 'Freq4', 2500, '셸프 시작'); } }
    }
    if (tcUses('bands') && R.low >= 3 && q.pre && live(q.pre)) add(q.pre, 'Gain2', tcVal(q.pre, 'Gain2') || 0, Math.min(3, -(tcVal(q.pre, 'Gain2') || 0)), '저역 80~200 Hz 원곡이 ' + tcDb(R.low) + ' 많음', 'dB');
    // brightness → amp Treble (when the amp is on and its Treble is written)
    var amp = blk(/^(Amp|ReValver Amp)/)[0], br = z.centroid && z.centroid.big ? z.centroid : (tcUses('bands') && Math.abs(R.high) >= 3 ? { d: R.high } : null);
    if (amp && br && setting(amp, 'Treble')) add(amp, 'Treble', setting(amp, 'Treble').value, br.d > 0 ? 10 : -10, br.d > 0 ? '원곡이 밝음' : '내 소리가 밝음');
    // harmonic density → the drive that is on (Drive/Gain/Dist key), else a hint
    if (z.flat && z.flat.big) {
      var dr = blk(/Drive|OD|Dist|Fuzz|Boost|Screamer|Muff|Klon|Rat|Tube/).filter(function (b) { return !/Amp|Reverb|Delay|Echo/.test(b.block); })[0], dk = dr && ['Drive', 'Gain', 'Distortion', 'Dist', 'Fuzz'].filter(function (k) { return typeof tcVal(dr, k) === 'number'; })[0];
      if (dr && dk) add(dr, dk, tcVal(dr, dk), z.flat.d > 0 ? 10 : -10, z.flat.d > 0 ? '원곡 배음이 많음 (' + tcDb(z.flat.d) + ')' : '내 배음이 많음 (' + tcDb(-z.flat.d) + ')');
      else tips.push(z.flat.d > 0 ? '원곡이 더 거침: 이 Scene에 켜진 드라이브가 없음 → 앰프 Gain을 기기에서 조금 올리거나 드라이브 블록을 켜 보기 [추론]' : '내 소리가 더 거침: 앰프 Gain을 기기에서 조금 내려 보기 [추론]');
    }
    // dynamics → compressor Sustain: my note jumps out more (punch) or dies sooner (decay) → more; the other way → less
    var cp = blk(/Comp|Squeeze|Gray|Dyna/)[0], ck = cp && ['Sustain', 'Compression', 'Comp', 'Ratio'].filter(function (k) { return typeof tcVal(cp, k) === 'number'; })[0];
    var up = (z.punch && z.punch.big && z.punch.d < 0) || (z.decay && z.decay.big && z.decay.d < 0) || (z.even && z.even.big && z.even.d < 0),
      dn = (z.punch && z.punch.big && z.punch.d > 0) || (z.decay && z.decay.big && z.decay.d > 0) || (z.even && z.even.big && z.even.d > 0);
    if (cp && ck && up !== dn) add(cp, ck, tcVal(cp, ck), up ? 10 : -10, up ? '내 소리가 더 출렁이거나 빨리 줄어듦: 더 누르기' : '원곡이 더 출렁이거나 빨리 줄어듦: 덜 누르기');
    // tail → the last reverb that is on (Mix), else the delay
    if (z.tail && z.tail.big) {
      var rv = blk(/Reverb|Verb|Hall|Room|Spring|Plate|Echo|Delay/).filter(function (b) { return typeof tcVal(b, 'Mix') === 'number'; }).pop();
      if (rv) add(rv, 'Mix', tcVal(rv, 'Mix'), z.tail.d < 0 ? 5 : -5, z.tail.d < 0 ? '원곡 잔향이 김' : '원곡 잔향이 짧음');
    }
    // stereo → Stereo Doubler: X in this scene → on; O → Width. Review round 3 A06: kept (-) in this scene it may be on
    // or off, so a wider original gives no candidate in either pass, only a note (tcCands adds no second one)
    if (z.width && z.width.big) {
      var sd = blk(/Stereo Doubler|Doubler/, true)[0];
      if (sd && kept(sd, sc) && z.width.d > 0) tips.push('유지(-)라 이 Scene에서 켜짐을 모름: ' + sd.slot + ' ' + sd.block + ' · 원곡이 ' + tcDb(z.width.d) + ' 넓음 → 기기에서 꺼져 있으면 켜기, 켜져 있으면 Width 올리기');
      else if (sd && !on(sd) && z.width.d > 0) out.push({ kind: 'scene', slot: sd.slot, block: sd.block, scene: sc, from: 'X', to: 'O', why: '원곡이 ' + tcDb(z.width.d) + ' 넓음: 이 Scene에서 켜기', also: [] });
      else if (sd && on(sd)) add(sd, 'Width', tcVal(sd, 'Width'), z.width.d > 0 ? 10 : -10, z.width.d > 0 ? '원곡이 넓음' : '내 소리가 넓음');
      // v0.25.0 (GPT review v0.4.0 A07): the note follows the direction (original 0, mine 7 read '원곡이 넓음'); a kept (-)
      // doubler with mine wider gets no word here either way (tcCands names it when the second pass finds a candidate)
      else if (!sd && z.width.d > 0) tips.push('원곡이 넓음: 이 Rig에는 Stereo Doubler가 없음');
      else if (z.width.d < 0 && (!sd || !kept(sd, sc))) tips.push('내 소리가 넓음: ' + (sd ? sd.slot + ' ' + sd.block + '는 이 Scene에서 꺼짐' : '이 Rig에는 Stereo Doubler가 없음') + ' · 리버브·딜레이 Mix나 Out 화면 Rig Width를 조금 내려 보기 [추론]');
    }
    if (R.fb.width == null && R.fa.width != null && tcUses('stereo')) tips.push('내 녹음이 모노: 좌우 폭은 비교하지 않음 (기기 출력을 스테레오로 녹음)');
    // round 2 #3: sides that cancel give no width move (tcFd leaves width out); the mono loss is said instead
    if (tcUses('stereo') && tcCancels().length) tips.push(tcCancels().map(function (x) { return x[0] + ' 좌우 상쇄 (' + x[1] + ')'; }).join(' · ') + ': 좌우 폭 후보 없음 · 좌우 극성·연결 확인');
    if (z.attack && z.attack.big && z.attack.d > 0) tips.push('원곡 어택이 느림: 피킹을 부드럽게, 긴 음은 EXP A로 스웰 [추론]');
    return { c: out, tips: tips };
  }
  function tcCandLine(c) {
    var also = (c.also && c.also.length ? ' · 다른 Scene에도 걸림: ' + c.also.join(', ') : '') + (c.maybe && c.maybe.length ? ' · 유지(-)라 불확실: ' + c.maybe.join(', ') : '');
    if (c.kind === 'scene') return c.slot + ' ' + c.block + ': ' + c.scene + '에서 ' + (c.from === '-' ? '유지(-)' : c.from) + ' → ' + c.to + ' · ' + c.why;
    return c.slot + ' ' + c.block + (c.side ? ' ' + c.side + '쪽' : '') + ' ' + c.param + ' ' + (c.from == null ? '(기본값)' : c.from + (c.unit ? ' ' + c.unit : '')) + ' → ' + c.to + (c.unit ? ' ' + c.unit : '') + ' · ' + c.why + also;
  }
  // rigpatch/0.1: only what changes, with where it came from (22 doc 3.4); read by the remote later, a TST- .rig now
  function tcPatch(r) {
    var R = TC.res, k = tcCands(r), d = tcDesign(r) || {};
    function src(x) { return x ? { name: x.name, start_s: x.t0, length_s: Math.round(x.dur * 10) / 10, channels: x.sp.ch } : null; }
    return { schema: 'rigpatch/0.1', rig: r.id, rigdesignVersion: d.version || null, scene: TC.sc, strength: TC.st,
      created: new Date().toISOString(), app: (D.meta && D.meta.version) || null,
      // round 2 #1/#2: whole = why the whole files were compared; confirmed = 'user' (a file pair is exported only then)
      basis: { reference: TC.ref === 'target' ? { target: TC.sc, src: ((d.toneTargets || {})[TC.sc] || {}).src || null } : src(TC.a), recording: src(TC.b),
        align: R.align ? { lag: R.align.lag, score: R.align.score, used: R.align.used, whole: R.align.used == null ? tcWhy(R.align) : null, confirmed: TC.ok ? 'user' : null } : null,
        features: TCF.reduce(function (o, x) { var z = tcFd(x); if (z) o[x.k] = { reference: +z.a.toFixed(3), mine: +z.b.toFixed(3) }; return o; }, {}) },
      changes: k.c.map(function (c) { var o = { slot: c.slot, block: c.block }; if (c.kind === 'scene') { o.scene = c.scene; o.state = { from: c.from, to: c.to }; } else { if (c.side) o.side = c.side; o.param = c.param; o.from = c.from; o.to = c.to; if (c.unit) o.unit = c.unit; } o.reason = c.why; o.affectsScenes = c.also; if (c.maybe && c.maybe.length) o.affectsScenesUncertain = c.maybe; o.verification = 'UNVERIFIED'; return o; }),
      notes: k.tips, status: 'HARDWARE TEST REQUIRED' };
  }
  // a copy of the design with the patch applied, named TST-<rig>, for the .rig writer (the song rig stays as it is)
  function tcTst(r, P) {
    var d = JSON.parse(JSON.stringify(tcDesign(r) || {}));
    d.rig = ('TST-' + r.id).slice(0, 24);
    delete d.toneTargets;
    P.changes.forEach(function (c) {
      var b = (d.blocks || []).filter(function (x) { return x.slot === c.slot; })[0];
      if (!b) return;
      if (c.state) { d.scenes[c.scene][String(c.slot)] = c.state.to; return; }
      var st = (b.settings || []).filter(function (x) { return x.key === c.param && (!c.side || (x.side || 'A') === c.side); })[0];
      if (st) { st.value = c.to; return; }
      b.params = b.params || {}; b.params[c.param] = c.to;
    });
    return d;
  }
  function tcChart() {
    var R = TC.res, W = 320, Hh = 150, x0 = 28, x1 = 312, y0 = 12, y1 = 128, lf0 = Math.log(80), lf1 = Math.log(10000);
    function X(f) { return x0 + (Math.log(f) - lf0) / (lf1 - lf0) * (x1 - x0); }
    function Y(v) { return y0 + (12 - Math.max(-12, Math.min(12, v))) / 24 * (y1 - y0); }
    var g = [0, 6, -6].map(function (v) { return '<path class="g" d="M' + x0 + ' ' + Y(v).toFixed(1) + ' H' + x1 + '"/><text x="2" y="' + (Y(v) + 3).toFixed(1) + '">' + (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '</text>'; }).join('') +
      [100, 1000, 10000].map(function (f) { return '<path class="g" d="M' + X(f).toFixed(1) + ' ' + y0 + ' V' + y1 + '"/><text x="' + (X(f) - (f === 10000 ? 18 : 8)).toFixed(1) + '" y="' + (y1 + 14) + '">' + (f >= 1000 ? f / 1000 + 'k' : f) + '</text>'; }).join('');
    var cv = '<path class="cv" d="' + pl(TCB.map(function (f, i) { return [X(f), Y(R.d[i])]; })) + '"/>';
    var pk = R.peaks.concat(R.shelf ? [R.shelf] : []).map(function (p) { return '<circle class="dot" cx="' + X(p.f).toFixed(1) + '" cy="' + Y(p.g).toFixed(1) + '" r="4"/>'; }).join('');
    return svgWrap(g + cv + pk + '<text x="' + (x0 + 4) + '" y="' + (y0 + 9) + '">원곡이 큼</text><text x="' + (x0 + 4) + '" y="' + (y1 - 4) + '">내 소리가 큼</text>', '주파수별 차이: 원곡 기타 − 내 녹음', Hh);
  }
  // the candidates' "from" values and the TST file come from the repository design, not from the device (review A05)
  function tcBase(r) { var d = tcDesign(r) || {}; return '바꾸기 전 값·TST 파일: 저장소 설계' + (d.version ? ' v' + d.version : '') + ' 기준 · 기기에서 바꾼 값은 들어가지 않음'; }
  function tcRefName(r) {
    if (TC.ref === 'target') { var t = ((tcDesign(r) || {}).toneTargets || {})[TC.sc] || {}; return '곡 목표값 ' + TC.sc + (t.section ? ' (' + t.section + ')' : ''); }
    return TC.a.name + ' (' + (TC.res.sa || 0).toFixed(0) + '초)';
  }
  // scores are written with tcNum, so a score below zero gets the app's minus (round 2 #6)
  function tcAlignLine() {
    var g = TC.res.align;
    if (!g) return '';
    if (g.score == null) return '정렬: 맞는 지점 없음 (겹친 부분이 짧거나 음 시작이 없음) · 두 파일 전체로 비교';
    if (!tcLined(g)) return '정렬: 맞는 지점이 뚜렷하지 않음 (점수 ' + tcNum(g.score, 2) + ', 0.5 미만) · 두 파일 전체로 비교';
    return '정렬: ' + (g.lag >= 0 ? '원곡 파일 ' + g.lag.toFixed(2) + '초 지점이 내 녹음 시작과 맞음' : '내 녹음 ' + (-g.lag).toFixed(2) + '초 지점이 원곡 파일 시작과 맞음') +
      (g.used != null ? ' → 겹친 ' + g.used.toFixed(0) + '초로 비교' : ' → ' + (TC.res.whole || '겹친 부분 분석 못 함') + ', 두 파일 전체로 비교') + ' (점수 ' + tcNum(g.score, 2) + ')' +
      (g.ambiguous ? ' · 반복 리듬이라 맞는 자리가 여럿일 수 있음 · 구간을 귀로 확인' : '');
  }
  // why the whole files were compared (align.used null)
  function tcWhy(g) { return (TC.res && TC.res.whole) || (g.score == null ? '맞는 지점 없음' : '정렬 점수 ' + tcNum(g.score, 2) + ', 0.5 미만'); }
  // External review A02 and round 2 #1/#2: the note-start score finds the lag but does not prove the same passage (a
  // different riff at the same tempo scores as high as the same notes, tcAlign), so a file comparison gives no rigpatch
  // and no TST file until the user presses '같은 구간 (귀로 확인)' (TC.ok, basis.align.confirmed = 'user'); a pressed
  // pair is never blocked. A whole-file comparison says it mixes parts that only one file has
  function tcLock() {
    var g = TC.res && TC.res.align;
    if (TC.ref !== 'file' || !g || TC.ok) return '';
    return '보정안·TST 파일 없음: 같은 구간인지 귀로 확인 전 · ' + (g.used != null ? '정렬 점수는 음 시작만 맞춘 값 (빠르기가 같은 다른 구간도 높음)' : tcWhy(g) + ', 두 파일 전체로 비교 (한쪽에만 있는 부분도 섞임) · 시작·길이로 같은 부분 고르기');
  }
  // round 2 #4: while locked, the start values and the candidates are reference only, in the card and in the text
  function tcText(r) {
    var R = TC.res, o = tcLines(r), k = tcCands(r), lock = tcLock(), ref = lock ? ' (참고용)' : '';
    return ['원곡 비교 · ' + r.id + (TC.sc ? ' · ' + TC.sc : ''), '원곡: ' + tcRefName(r) + ' · 내 녹음: ' + TC.b.name + ' (' + R.sb.toFixed(0) + '초)']
      .concat(TC.res.align ? [tcAlignLine()] : [], o.L.map(function (x) { return x.k + ': ' + x.v; }),
        TCF.map(function (x) { var z = tcFd(x); return z ? x.t + ': 원곡 ' + tcNum(z.a, x.f0) + ' · 내 녹음 ' + tcNum(z.b, x.f0) + (x.u ? ' ' + x.u : '') + ' → ' + tcSide(x, z) : null; }).filter(Boolean),
        o.mv.length ? ['조정 시작값' + ref + ':'].concat(o.mv.map(function (m) { return '- ' + m; })) : (tcUses('bands') ? ['조정 시작값' + ref + ': 3 dB 넘는 차이 없음'] : []),
        ['파라미터 후보 (' + (lock ? '참고용 · ' : '') + (TC.sc || '—') + ' · 강도 ' + Math.round(TC.st * 100) + ' %):'].concat(k.c.length ? k.c.map(function (c) { return '- ' + tcCandLine(c); }) : ['- 바꿀 것 없음']),
        [lock || tcBase(r)], TC.ref === 'file' && TC.ok ? ['같은 구간: 귀로 확인함 (보정안에 기록)'] : [], k.tips.map(function (t) { return '참고: ' + t; }),
        tcUses('bands') ? ['주파수별 차이 (원곡 − 내 녹음, dB): ' + TCB.map(function (f, i) { return tcHz(f) + ' ' + R.d[i].toFixed(1); }).join(', ')] : []).join('\n');
  }
  // the file inputs stay put (a pick made while the other file decodes must not land on a replaced input):
  // a repaint changes only the file names and the result
  function tcName(x) { return x ? x.name + ' · ' + (x.t0 ? x.t0 + '초부터 ' : '') + x.dur.toFixed(0) + '초' + (x.sp.ch > 1 ? ' · 스테레오' + (x.sp.one ? ' (좌우 상쇄: ' + (x.sp.one === 'L' ? '왼쪽' : '오른쪽') + ' 채널로 분석)' : '') : ' · 모노') : '없음'; }
  // one side's name: the decoded file, or the picked file while it decodes (round 2 #5: the old file is gone by then)
  function tcFname(k) { return TC[k] ? tcName(TC[k]) : TC.busy[k] && TC.f[k] ? TC.f[k].name + ' · 읽는 중' : '없음'; }
  function tcRes(r) {
    if (!TC.res) return '<details class="more tc-how"><summary><span>파일 준비</span></summary><ul class="pts"><li>원곡 기타 파일(StemSplitter 결과) 또는 곡 목표값과, 이 Rig로 같은 구간을 연주한 녹음 (5~30초)</li><li>녹음: 기기 출력을 직접 받은 파일이 가장 정확함</li><li>휴대폰 마이크로 스피커 소리를 받으면 방 울림이 섞임</li><li>같은 구간을 연주하면 시작이 달라도 맞춰서 비교함</li></ul></details>';
    var o = tcLines(r), k = tcCands(r), lock = tcLock(), ref = lock ? ' · 참고용' : '', rows = TCF.map(function (x) { var z = tcFd(x), u = x.u ? ' ' + x.u : ''; return z ? '<tr' + (z.big ? ' class="tc-big"' : '') + '><th scope="row" title="' + esc(x.t) + '">' + esc(x.s) + '</th><td>' + tcNum(z.a, x.f0) + u + '</td><td>' + tcNum(z.b, x.f0) + u + '</td><td>' + esc(tcSide(x, z)) + '</td></tr>' : ''; }).join('');
    return (tcUses('bands') ? tcChart() : '') + (TC.res.align ? '<p class="small" id="tcalign">' + esc(tcAlignLine()) + '</p>' : '') +
      '<dl class="kv tc-kv">' + o.L.map(function (x) { return '<dt>' + esc(x.k) + '</dt><dd>' + esc(x.v) + '</dd>'; }).join('') + '</dl>' +
      (rows ? '<div class="tblwrap"><table class="tbl" id="tcfeat"><thead><tr><th>항목</th><th>원곡</th><th>내 녹음</th><th>판단</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '') +
      [['원곡', TC.res.fa], ['내 녹음', TC.res.fb]].map(function (x) { var f = x[1] || {}; return f.notes >= 8 && f.weak * 2 >= f.notes ? '<p class="small mut" data-tcweak>' + esc(x[0] + ': 음 시작 ' + f.notes + '곳 가운데 ' + f.weak + '곳은 음량이 오르지 않음 (지속음·떨림일 수 있음) · 어택·감쇠·첫 타격은 참고만') + '</p>' : ''; }).join('') +
      (tcUses('bands') ? '<h4>조정 시작값' + ref + '</h4>' + (o.mv.length ? '<ul class="small">' + o.mv.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '<p class="small">3 dB 넘는 차이 없음</p>') : '') +
      '<h4>파라미터 후보' + ref + ' · ' + esc(TC.sc || '—') + ' · 강도 ' + Math.round(TC.st * 100) + ' %</h4>' +
      (k.c.length ? '<ul class="small" id="tccand">' + k.c.map(function (c) { return '<li>' + esc(tcCandLine(c)) + '</li>'; }).join('') + '</ul>' : '<p class="small" id="tccand">바꿀 것 없음</p>') +
      (k.tips.length ? '<ul class="small mut">' + k.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="small mut">원곡 파일에는 믹스 EQ와 다른 악기 소리가 섞임: 시작값으로 넣고 귀로 확인 (S-09) · 끝 EQ는 모든 Scene에 걸림 · 보폭은 추정값이라 강도 30~50 %로 넣고 다시 녹음해 비교</p>' +
      '<textarea id="tcout" class="mono" rows="4" readonly aria-label="비교 결과 글">' + esc(tcText(r)) + '</textarea>' +
      (lock ? '<p class="small" id="tclock">' + esc(lock) + '</p>' : '') +
      '<div class="row"><button type="button" class="btn sm" data-tccopy>결과 복사</button>' +
      (TC.ref === 'file' ? '<button type="button" class="btn sm" data-tcsame aria-pressed="' + !!TC.ok + '">' + (TC.ok ? '같은 구간 확인함 ✓' : '같은 구간 (귀로 확인)') + '</button>' : '') +
      (lock ? '' : '<button type="button" class="btn sm" data-tcpatch>보정안 JSON 복사</button>' +
      '<button type="button" class="btn sm" data-tcrig' + (k.c.length ? '' : ' disabled') + '>TST-' + esc(r.id) + '.rig 저장</button>') + '<span class="small mut" id="tccopymsg" role="status"></span></div>' +
      (lock ? '' : '<p class="small mut" id="tcbase">' + esc(tcBase(r)) + '</p>' +
      '<textarea id="tcpatch" class="mono" rows="3" readonly aria-label="보정안 JSON">' + esc(JSON.stringify(tcPatch(r), null, 1)) + '</textarea>');
  }
  function tcCard(r) {
    if (TC.rig !== r.id) { TC.rig = r.id; TC.a = TC.b = TC.res = null; TC.msg = ''; TC.f = { a: null, b: null }; TC.busy = { a: false, b: false }; TC.ok = false; TC.sc = ((r.scenes || [])[0] || {}).name || ''; TC.ref = 'file'; }
    var sc = (r.scenes || []).map(function (x) { return x.name; }), tg = (tcDesign(r) || {}).toneTargets || {}, hasT = Object.keys(tg).length > 0;
    function pick(id, lab, x, k) {
      return '<div class="tc-f"><label class="btn sm tp-pick">' + TIC[k === 'a' ? 'wav' : 'mic'] + lab + '<input type="file" id="' + id + '" accept="audio/*,.wav,.mp3,.m4a,.flac,.aac"></label>' +
        '<span class="small' + (x ? '' : ' mut') + '" id="' + id + 'n">' + esc(tcFname(k)) + '</span>' +
        '<span class="tc-t"><label class="small tc-w">시작 <input type="number" id="' + id + '0" min="0" step="1" value="' + TC.win[k][0] + '" inputmode="numeric">초</label>' +
        '<label class="small tc-w">길이 <input type="number" id="' + id + 'l" min="5" max="30" step="1" value="' + TC.win[k][1] + '" inputmode="numeric">초</label></span></div>';
    }
    return '<div class="card" id="tc"><h3>원곡과 비교</h3><p class="small mut" data-src="1">분석 · 이 폰에서 내 파일로</p>' +
      (hasT ? '<label class="small tc-sc">기준 <select id="tcref"><option value="file"' + (TC.ref === 'file' ? ' selected' : '') + '>원곡 기타 파일</option><option value="target"' + (TC.ref === 'target' ? ' selected' : '') + '>곡 목표값 (원곡에서 잰 값)</option></select></label>' : '') +
      (TC.ref === 'file' ? pick('tca', '원곡 기타', TC.a, 'a') : '') + pick('tcb', '내 녹음', TC.b, 'b') +
      '<div class="tc-o">' + (sc.length ? '<label class="small tc-sc">Scene <select id="tcsc">' + sc.map(function (n) { return '<option' + (n === TC.sc ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>' : '') +
      '<label class="small tc-sc">강도 <select id="tcst">' + [0.3, 0.5, 1].map(function (v) { return '<option value="' + v + '"' + (v === TC.st ? ' selected' : '') + '>' + Math.round(v * 100) + ' %</option>'; }).join('') + '</select></label></div>' +
      '<p class="small" id="tcmsg" role="status">' + esc(TC.msg) + '</p><div id="tcres">' + tcRes(r) + '</div></div>';
  }
  function tcPaint() {
    var r = RIG[TC.rig], el = document.getElementById('tcres');
    if (!r || !el) return;
    ['a', 'b'].forEach(function (k) { var n = document.getElementById('tc' + k + 'n'); if (n) { n.textContent = tcFname(k); n.classList.toggle('mut', !TC[k]); } });
    var m = document.getElementById('tcmsg'); if (m) m.textContent = TC.msg;
    el.innerHTML = tcRes(r);
  }
  function tcSay(m) { TC.msg = m; var el = document.getElementById('tcmsg'); if (el) el.textContent = m; }
  // the reference for the chosen scene's stored target: bands already levelled, features as measured (v0.21.0)
  function tcTarget(r) {
    var t = ((tcDesign(r) || {}).toneTargets || {})[TC.sc];
    if (!t || !Array.isArray(t.bands) || t.bands.length !== TCB.length) return null;
    return { db: t.bands, sec: t.length_s || null, crest: null, f: t.features || {}, use: t.use || null };
  }
  // lined up: the lag can be used to cut both files to their overlap (smoothed score 0.5 or more, tcAlign). It says
  // nothing about the passage being the same: that is the user's call (tcLock)
  function tcLined(g) { return !!g && g.score != null && g.score >= 0.5; }
  // both sides ready → compare; two files are lined up first and cut to their overlap when they line up (tcLined).
  // External review A02: both sides are analysed on the same overlap whenever it differs from either file (also at
  // lag 0 with two lengths); used = that overlap (s), null when the whole files were compared (res.whole says why)
  function tcRun() {
    var r = RIG[TC.rig];
    TC.res = null;
    if (!TC.b || !r) return '';
    if (TC.ref === 'target') {
      var T = tcTarget(r);
      if (!T) return TC.sc + ' Scene에는 곡 목표값이 없음: Scene을 바꾸거나 원곡 기타 파일로 비교';
      TC.res = tcCompare(T, TC.b.sp);
      return '';
    }
    if (!TC.a) return '';
    var A = TC.a.sp, B = TC.b.sp, g = tcAlign(A, B), sr = TC.a.sr, used = null, why = '', la = TC.a.chs[0].length, lb = TC.b.chs[0].length;
    if (tcLined(g) && TC.a.sr !== TC.b.sr) why = '샘플레이트가 다름';
    else if (tcLined(g)) {
      var sa = Math.max(0, Math.round(g.lag * sr)), sb = Math.max(0, Math.round(-g.lag * sr)), n = Math.min(la - sa, lb - sb);
      if (n < 5 * sr) why = '겹친 부분 5초 미만';
      else if (!sa && !sb && n === la && n === lb) used = n / sr;
      else {
        var A2 = tcSpec(TC.a.chs.map(function (c) { return c.subarray(sa, sa + n); }), sr), B2 = tcSpec(TC.b.chs.map(function (c) { return c.subarray(sb, sb + n); }), sr);
        if (A2 && B2 && A2.sec >= 3 && B2.sec >= 3) { A = A2; B = B2; used = n / sr; } else why = '겹친 부분에 소리 3초 미만';
      }
    }
    TC.res = tcCompare(A, B);
    TC.res.align = { lag: g.lag, score: g.score, used: used, ambiguous: !!g.ambiguous };
    TC.res.whole = why;
    return '';
  }
  // the chosen part (start, up to 30 s) of a file, channels kept apart; a WAV is cut before decoding (tlWavCut),
  // other formats up to 20 MB. A failed file clears its side and the old result (v0.21.0: no stale result)
  function tcFile(f, k) {
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext, seq = ++TC.seq[k], rig = TC.rig, w = TC.win[k], t0 = Math.max(0, +w[0] || 0), len = Math.max(5, Math.min(30, +w[1] || 30)), o = k === 'a' ? 'b' : 'a';
    // the old comparison and this side's old file go at once (review A02, round 2 #5): while this file decodes the
    // other side is not compared with the old file, nothing of it is exported, and the new pair needs a new confirmation
    TC.f[k] = f; TC[k] = null; TC.res = null; TC.ok = false; TC.busy[k] = !!C;
    tcPaint();
    if (!C) return tcSay('이 브라우저는 파일 소리를 읽지 못함');
    tcSay('파일 읽는 중: ' + f.name);
    function fail(m) {
      if (seq !== TC.seq[k] || rig !== TC.rig) return;
      TC[k] = null; TC.busy[k] = false; TC.res = null; TC.msg = m + ': ' + f.name; tcPaint();
    }
    function decode(buf, cut) {
      var oc = null;
      try { oc = new C(1, 1, 44100); } catch (e) { return fail('파일 소리를 읽지 못함'); }
      function ok(ab) {
        if (seq !== TC.seq[k] || rig !== TC.rig) return;
        var s0 = cut ? 0 : Math.min(ab.length, Math.floor(t0 * ab.sampleRate)), n = Math.min(ab.length - s0, Math.floor(len * ab.sampleRate)), chs = [], c;
        if (n <= 0) return fail('시작 시각이 파일 길이를 넘음');
        for (c = 0; c < Math.min(2, ab.numberOfChannels); c++) chs.push(new Float32Array(ab.getChannelData(c).subarray(s0, s0 + n)));
        if (chs.length === 2) { var same = true; for (var i = 0; i < n; i += 97) if (chs[0][i] !== chs[1][i]) { same = false; break; } if (same) chs.pop(); }
        var sp = tcSpec(chs, ab.sampleRate);
        if (!sp || sp.sec < 3) return fail('소리 있는 부분이 3초보다 짧음');
        TC[k] = { name: f.name, dur: n / ab.sampleRate, sp: sp, chs: chs, sr: ab.sampleRate, t0: t0 }; TC.busy[k] = false;
        var why = tcRun();
        TC.msg = TC.res ? '' : why || (TC.ref === 'file' && TC.busy[o] && TC.f[o] ? '파일 읽는 중: ' + TC.f[o].name : k === 'a' ? '내 녹음을 넣으면 비교함' : '원곡 기타 파일을 넣으면 비교함');
        tcPaint();
      }
      try { var pr = oc.decodeAudioData(buf, ok, function () { fail('소리 파일로 읽지 못함'); }); if (pr && pr.then) pr.then(null, function () { /* the error callback said it */ }); } catch (e) { fail('소리 파일로 읽지 못함'); }
    }
    tlWavCut(f, len, function (wav, why) {
      if (seq !== TC.seq[k]) return;
      if (wav) return decode(wav, true);
      if (why) return fail(why);
      if (f.size > 20 * 1024 * 1024) return fail('WAV가 아닌 파일은 20 MB까지: 30초 정도로 잘라서 넣기');
      var fr = new FileReader();
      fr.onload = function () { if (seq === TC.seq[k]) decode(fr.result, false); };
      fr.onerror = function () { fail('파일을 읽지 못함'); };
      fr.readAsArrayBuffer(f);
    }, t0);
  }
  function tcRefresh() { if (!RIG[TC.rig]) return; var why = tcRun(); TC.msg = TC.res ? '' : why; tcPaint(); }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t) return;
    if ((t.id === 'tca' || t.id === 'tcb') && t.files && t.files[0]) tcFile(t.files[0], t.id === 'tca' ? 'a' : 'b');
    else if (t.id === 'tcsc') { TC.sc = t.value; if (TC.ref === 'target' || TC.res) tcRefresh(); }
    else if (t.id === 'tcst') { TC.st = +t.value || 0.5; if (TC.res) tcPaint(); }
    else if (t.id === 'tcref') { TC.ref = t.value === 'target' ? 'target' : 'file'; TC.res = null; TC.ok = false; TC.msg = ''; var r = RIG[TC.rig], c = document.getElementById('tc'); if (r && c) c.outerHTML = tcCard(r); if (TC.b) tcRefresh(); }
    else if (/^tc[ab][0l]$/.test(t.id)) {
      var k = t.id.charAt(2), i = t.id.charAt(3) === '0' ? 0 : 1, v = +t.value;
      TC.win[k][i] = i ? Math.max(5, Math.min(30, v || 30)) : Math.max(0, v || 0);
      if (TC.f[k]) tcFile(TC.f[k], k);
    }
  });
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-tcpatch],[data-tcrig],[data-tcsame]') : null, r = RIG[TC.rig];
    if (!t || !r || !TC.res) return;
    var say = function (m) { var x = document.getElementById('tccopymsg'); if (x) x.textContent = m; };
    // round 2 #1: the user's '같은 구간 (귀로 확인)' opens (or closes again) the export for this pair of files
    if (t.hasAttribute('data-tcsame')) {
      if (TC.ref !== 'file') return;
      TC.ok = !TC.ok; tcPaint();
      var nb = document.querySelector('[data-tcsame]'); if (nb) nb.focus();
      return;
    }
    if (tcLock()) { say(tcLock()); return; }
    if (t.hasAttribute('data-tcpatch')) { var box = document.getElementById('tcpatch'); box.value = JSON.stringify(tcPatch(r), null, 1); copyText(box, say); return; }
    var P = rigPlan(tcTst(r, tcPatch(r)), true);
    if (!P.file) { say('파일로 못 만듦: ' + (P.errors[0] || '')); return; }
    saveFile(P.fileName, P.file, 'application/octet-stream', say);
  });

  // ------------------------------------------------------------ diag
  V.diag = function (p) {
    if (p[0] === 'item') return itemView(p[1] || '', p[2] || null);
    if (p[0] === 'trouble') return troubleView(p[1] || '');
    var parts = { string6: diagString6, checks: diagChecks, troubles: diagTroubles, records: diagRecords };
    var home = !parts.hasOwnProperty(p[0]), sub = home ? 'string6' : p[0]; // #diag, #diag--env
    var seg = '<div class="seg" role="group" aria-label="문제 해결 화면">' + [['string6', '6번 현'], ['checks', '기기 확인'], ['troubles', '증상별'], ['records', '기록']].map(function (x) {
      return '<button type="button" data-go="' + H('diag', x[0]) + '" aria-pressed="' + (x[0] === sub) + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    // v0.24.0: 검증 표시 (was on home) folded at the end of the first screen
    // v0.28.0 (design-v0280 4, plan ruling 5): the first screen is the 기기 tab: the remote, the remote's help, 장비 상태 (moved
    // from home), then 문제 해결; its other parts keep their screen
    // v0.31.0: the first screen is #diag and #diag--env; #diag--string6 is a screen of 문제 해결 like the other three
    if (!home) return '<h2>문제 해결</h2>' + seg + parts[sub]();
    function row(x) { return '<li><a href="' + x[2] + '"' + (x[4] ? ' aria-label="' + esc(x[0] + (x[1] ? ' ' + x[1] : '') + ' · ' + x[4]) + '"' : '') + '><span class="gly">' + SIGN.svg(x[3]) + '</span><span class="grow"><span class="rn">' + esc(x[0]) + '</span></span>' + (x[1] ? '<span class="n">' + esc(x[1]) + '</span>' : '') + '<span class="chev" aria-hidden="true"></span></a></li>'; }
    var pend = chkPend(), h = hwItems();
    // v0.34.1: 처음 설정 a line of its own; a count at the right end says what a row holds
    return '<h2>기기</h2>' + SIGN.note('조작은 리모컨에서 · 여기는 연결 도움과 점검') + safetyBanner() + remoteHead() + remoteRow() +
      '<ul class="setlist">' + row(['리모컨 안내', '', '#remote', KD.s.dev, '매일 쓰기 · 연결 안 됨 · 새 버전 받기 · 안전']) + row(['처음 설정', '', '#remote--setup', 'M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15']) + '</ul>' + envCard(p[0] === 'env') + '<h3 class="sech">문제 해결</h3>' +
      // v0.31.0: a phone without records: three rows; the question about one guitar's 6번 현 and its 16 cards are in the fold
      (general() ? '<ul class="setlist">' + [['기기 확인', h.n + '/' + h.m, H('diag', 'checks'), KD.s.sel, pend ? '먼저 확인할 것 ' + pend : ''],
        ['증상별', D.troubles.reduce(function (n, g) { return n + g.items.length; }, 0) + '가지', H('diag', 'troubles'), KD.s.warn], ['기록', '', H('diag', 'records'), 'M8 4v15M4.5 15.5 8 19l3.5-3.5M16 20V5M12.5 8.5 16 5l3.5 3.5', '내보내기 · 가져오기']].map(row).join('') + '</ul>' +
        mineFold('diag', '6번 현 진단', '<ul class="list"><li><a href="' + H('diag', 'string6') + '"><span class="grow">6번 현 진단</span><span class="chev" aria-hidden="true"></span></a></li></ul>')
        : seg + diagString6()) + verifyCard();
  };
  // ---- v0.34.1: which part of the chain a check or a symptom is about, as a sign: the chain guitar → Flex → THR → room with the
  // parts in it lit, or the one part before a row
  var PART = { gtr: ['기타', 'M14.500 9.500 20 4M18 3.500l2.500 2.500M13 8.500c-1.500-.800-3.300-.500-4 .900-.500 1.100-1.300 1.400-2.500 1.700-2.700.700-4 3.400-2.900 6.100s4.400 4.200 7 2.900c2-1 2-2.700 2.700-3.900.500-.900 1.300-1.200 1.900-2 .900-1.200.900-2.900 0-4.200M9 15h.01'],
    flex: ['Flex', 'dev'], thr: ['THR', 'amp'], room: ['방', 'M3.500 20V9L12 4l8.500 5v11zM9.500 20v-6h5v6'] };
  // a sign of this screen only (its name is its word; not one of the set behind '?')
  function ico(k, n) { return '<span class="ico" role="img" aria-label="' + esc(n) + '">' + SIGN.svg(gic(k)) + '</span>'; }
  function partChain(on) {
    return '<span class="pch" role="img" aria-label="' + esc('소리 길: ' + on.map(function (k) { return PART[k][0]; }).join(' → ')) + '">' + Object.keys(PART).map(function (k) { return '<span class="' + (on.indexOf(k) < 0 ? 'no' : 'lit') + '">' + SIGN.svg(gic(PART[k][1])) + '<i>' + PART[k][0] + '</i></span>'; }).join('') + '</span>';
  }
  // the sign before a symptom: a plate where a kind of block is at fault, else the part of the unit or of its surroundings
  var TPART = (function () {
    var o = {}, W = 'M3 9.500a13 13 0 0 1 18 0M6.300 13a8.300 8.300 0 0 1 11.400 0M9.600 16.500a3.500 3.500 0 0 1 4.800 0M12 19.500h.01', U = 'M12 3v13M8.500 6.500 12 3l3.500 3.500M8 11v2.500l4 2.500 4-4V9.500M12 16v2M12 18a1.500 1.500 0 1 0 0 3 1.500 1.500 0 1 0 0-3', SC = 'M4 5h16v14H4zM9.300 5v14M14.700 5v14', FL = 'M6 3.500h8l4 4v13H6zM14 3.500v4h4';
    [['풋스위치', 'fs', 'P-10 P-27'], ['페달', SIGN.def.pedal[4], 'P-06 P-11 P-12 P-13 P-28 P-29'], ['Scene', SC, 'P-08 P-09'], ['음량', SIGN.def.lvl[4], 'P-05'], ['무음', 'M4 9.500v5h3.500L12 18V6L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5', 'P-01'], ['기타', PART.gtr[1], 'P-03'], ['THR', 'amp', 'P-02 P-04 P-24'],
      ['템포', 'M9 17.500a2.500 2 0 1 0 0 .01M11.500 17.500V5l6 2.500', 'P-14'], ['기기', 'dev', 'P-15 P-31'], ['저장', 'M5 4.500h11l3.500 3.500v11.500h-14.500zM8.500 4.500v5h7v-5', 'P-32'], ['Wi-Fi', W, 'P-19 P-33 P-34'], ['아이폰', 'phone', 'P-20'], ['USB', U, 'P-21 P-23 P-35'], ['파일', FL, 'P-22'], ['MIDI', 'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M8 12h.01M9.200 9.200h.01M12 8h.01M14.800 9.200h.01M16 12h.01', 'P-25'], ['Bluetooth', 'M7 8l10 8-5 4V4l5 4L7 16', 'P-26'],
      ['delay', '', 'P-07'], ['reverb', '', 'P-16'], ['voc', '', 'P-17'], ['amp', '', 'P-18 P-30']].forEach(function (x) { x[2].split(' ').forEach(function (id) { o[id] = x; }); });
    return o;
  })();
  // title: with the word of the sign in it the sign is silent (review use11: 'THR, THR이 연습 중 꺼짐')
  function tSign(id, title) {
    var x = TPART[id] || ['기기', 'dev'], w = x[1] ? x[0] : SIGN.kindName(x[0]), q = String(title || '').indexOf(w) >= 0;
    return x[1] ? '<span class="gly"' + (q ? ' aria-hidden="true"' : ' role="img" aria-label="' + esc(w) + '"') + '>' + (x[1] === 'fs' ? SVGI.fs : SIGN.svg(gic(x[1]))) + '</span>' : SIGN.plate(x[0], 'on', { plain: true, mute: q });
  }
  // ① ② ③ in a text are a list; [공식 …] at the end the book, any other source its words
  function steps3(t) { var l = String(t).split(/\s*[①②③④⑤]\s*/).filter(Boolean); return /①/.test(t) ? '<ol>' + l.map(function (x) { return '<li>' + lx(x) + '</li>'; }).join('') + '</ol>' : '<span>' + lx(t) + '</span>'; }
  // v0.34.2 (j-3): where the cure is done: the level page of the recent Rig, the guide of the remote, the guided test
  function tGo(id) {
    var V = ['음량 맞추기', H('rig', homeRig().id, 'level')], P = ['페달 · 범위', H('rig', homeRig().id, 'pedal')], R = ['리모컨 · 매일 쓰기', '#remote--daily'],
      l = { 'P-03': [['6번 현 진단', '#diag--string6']], 'P-05': [V, R], 'P-07': [P, R], 'P-08': [R], 'P-19': [['리모컨 · 연결 안 됨', '#remote--help']], 'P-20': [R] }[id];
    return l ? '<div class="row tgo">' + l.map(function (x) { return '<a class="btn sm" href="' + x[1] + '">' + x[0] + '</a>'; }).join('') + '</div>' : '';
  }
  function tBody(g, it) {
    var c = it.cells;
    return '<dl class="tb"><dt>' + ico('mag', g.columns[1]) + '</dt><dd>' + steps3(c[1]) + '</dd><dt>' + ico('M14.500 6.500a4 4 0 0 1 5-3.800l-2.500 2.500.500 2 2 .500 2.300-2.300a4 4 0 0 1-5.300 4.600L8.500 18a2 2 0 1 1-2.800-2.800l8-8z', g.columns[2]) + '</dt><dd>' + steps3(c[2]) + '</dd>' +
      '<dt class="vh">' + esc(g.columns[3]) + '</dt><dd class="src"><span class="no">' + esc(it.id) + '</span>' + lx(c[3]) + '</dd></dl>' + tGo(it.id);
  }
  var TREE = [
    { q: '① 앰프 없는 생음에서도 6번 현만 튐·울렁임', yes: ['기타 자체 → E01·E14·E15', ['E01', 'E14', 'E15']], no: 2 },
    { q: '② THR INPUT 직결(AMP FLAT·CLEAN, EQ 12시)에서도 과다', yes: 3, no: ['Flex 설정 → E06·E09·E10', ['E06', 'E09', 'E10']] },
    { q: '③ Flex AUX 음악 재생에서도 저역 붕붕거림', yes: ['THR 위치·방 → E12·E13 (헤드폰 E11 다음)', ['E12', 'E13', 'E11']], no: ['기타·픽업 → E02·E04·E05·E03', ['E02', 'E04', 'E05', 'E03']] }
  ];
  var TREEON = [['gtr'], ['gtr', 'thr', 'room'], ['flex', 'thr', 'room']], EPART = [['gtr', ['E01', 'E02', 'E03', 'E04', 'E05', 'E14', 'E15', 'E16']], ['flex', ['E06', 'E09', 'E10']], ['thr', ['E07', 'E08', 'E11', 'E13']], ['room', ['E12']]];
  function diagString6() {
    var path = UI.tree || [], E = D.checks.filter(function (g) { return g.id === 'E'; })[0];
    var html = SIGN.note('6번 현: 검사하기 쉬운 순서 (원인 확률 순 아님)');
    var node = 1, i = 0, result = null;
    while (node && typeof node === 'number' && i < 5) {
      var t = TREE[node - 1], ans = path[i];
      html += '<div class="tree">' + partChain(TREEON[node - 1]) + '<p>' + SIGN.step(node, ans ? 'done' : '') + '<span>' + esc(t.q.replace(/^[①②③] /, '')) + '</span></p><div class="row"><button type="button" class="btn sm" data-tree="' + i + '" data-v="yes" aria-pressed="' + (ans === 'yes') + '">예</button><button type="button" class="btn sm" data-tree="' + i + '" data-v="no" aria-pressed="' + (ans === 'no') + '">아니오</button></div></div>';
      if (!ans) { node = null; break; }
      var nx = t[ans];
      if (typeof nx === 'number') node = nx; else { result = nx; node = null; }
      i++;
    }
    if (result) html += '<p class="tres"><b>' + esc(result[0]) + '</b></p><div class="row">' + result[1].map(function (id) { return '<a class="btn sm" href="' + H('diag', 'item', id) + '" aria-label="' + esc(id + ' ' + CHECK[id].it.cells[0]) + '">' + id + '</a>'; }).join('') + '</div><p class="small mut">E04 현별 출력 · E16 피킹: 항상 기록 권장</p>';
    html += '<button type="button" class="btn sm ghost" data-treereset="1"' + (path.length ? '' : ' hidden') + '>처음부터</button><h3>진단 카드 E01~E16</h3>';
    // by the part of the chain they test; what a card is for is its name here and the first line of its screen
    return html + EPART.map(function (g) {
      return '<h4 class="sech">' + SIGN.svg(gic(PART[g[0]][1])) + PART[g[0]][0] + '</h4><ul class="list ecl">' + E.items.filter(function (it) { return g[1].indexOf(it.id) >= 0; }).map(function (it) {
        var rec = REC.chk[it.id], n = (REC.diag[it.id] || []).length;
        return '<li><a href="' + H('diag', 'item', it.id) + '" aria-label="' + esc(it.id + ' ' + it.cells[0] + ' · ' + it.cells[1]) + '"><b>' + it.id + '</b><span class="grow">' + esc(it.cells[0]) + '</span>' +
          (it.status === 'BLOCKED' ? badge('보류', 'b-warn') : '') + (n ? badge('기록 ' + n, 'b-doc') : '') + (rec ? badge(ST[rec.st], rec.st === 'pass' ? 'b-ok' : 'b-warn') : '') + '<span class="chev" aria-hidden="true"></span></a></li>';
      }).join('') + '</ul>';
    }).join('');
  }
  function recFields(key, isE) {
    var r = REC.chk[key] || {};
    var envSel = isE ? '' : '';
    return '<div class="card recf"><h3>결과 기록</h3><div class="field"><label for="st-' + esc(key) + '">상태</label><select id="st-' + esc(key) + '" data-rec="' + esc(key) + '" data-f="st">' +
      Object.keys(ST).filter(function (k) { return k !== 'done1' || r.st === 'done1'; }).map(function (k) { return '<option value="' + k + '"' + ((r.st || 'todo') === k ? ' selected' : '') + '>' + ST[k] + '</option>'; }).join('') + '</select></div>' +
      [['meas', '측정값·관찰'], ['env', '환경 (펌웨어·연결·위치)'], ['ev', '증거 (사진·영상 파일명)'], ['note', '메모']].map(function (f) {
        return '<div class="field"><label for="' + f[0] + '-' + esc(key) + '">' + f[1] + '</label><textarea id="' + f[0] + '-' + esc(key) + '" data-rec="' + esc(key) + '" data-f="' + f[0] + '">' + esc(r[f[0]] || '') + '</textarea></div>';
      }).join('') + envSel + '<p class="small mut">' + (r.t ? '마지막 저장 ' + esc(r.t) : '기록 없음') + ' · 통과 = 기기에서 직접 확인한 경우만</p></div>';
  }
  // v0.30.0: a check with steps (data/checks.json, one action a line with what to see or write down) is a numbered card, the
  // form right under it; the text the steps were written from is folded. The others stay a table
  function stepCard(steps) {
    function nb(x) { return esc(x).replace(/\+ /g, '+&nbsp;').replace(/(\d) dB/g, '$1&nbsp;dB'); } // '+ 여기에 넣기' and '1 dB' stay on one line
    return '<section class="stc" aria-label="순서"><ol class="snd-ol">' + steps.map(function (x) {
      var m = x.match(/^(.*) · ((?:통과|적을 것): .*)$/) || [x, x, ''];
      var w = /^(통과|적을 것): /.exec(m[2]);
      return '<li>' + nb(m[1]) + '<span class="stp">' + (w ? ico(w[1] === '통과' ? SIGN.def.chk[4] : 'note', w[1] + ':') : '') + '<span>' + nb(w ? m[2].slice(w[0].length) : m[2]) + '</span></span></li>';
    }).join('') + '</ol></section>';
  }
  function itemView(id, rigId) {
    var c = CHECK[id];
    if (!c) return '<p>항목을 찾지 못했습니다.</p>';
    var g = c.g, it = c.it;
    var key = rigId ? id + '@' + rigId : id;
    var cols = '<dl class="kv">' + g.columns.map(function (col, i) { return '<dt>' + esc(col) + '</dt><dd>' + linkify(it.cells[i]) + '</dd>'; }).join('') + '</dl>';
    var src = '<p class="small mut srcl">' + SIGN.get('book', { n: '원문', bare: true }) + ' <a ' + docHref(g.doc) + '>' + esc(g.doc) + ' ' + esc(g.section) + '</a></p>';
    var per = '';
    if (it.perRig) {
      var rigs = it.perRig === 'all' ? D.rigs.map(function (r) { return r.id; }) : it.perRig;
      per = '<div class="card flat"><b>Rig별 기록</b> (체크 1개 ≠ 전 Rig 완료)<div class="seg" style="margin-top:6px">' + rigs.map(function (rid) {
        var rr = REC.chk[id + '@' + rid];
        return '<button type="button" data-go="' + H('diag', 'item', id, rid) + '" aria-pressed="' + (rid === rigId) + '">' + esc(rid) + (rr ? ' · ' + ST[rr.st] : '') + '</button>';
      }).join('') + '</div></div>';
    }
    var html = '<p><a href="' + (g.id === 'E' ? H('diag', 'string6') + '">‹ ' + esc(grpT(g)) : H('diag', 'checks') + '">‹ 기기 확인') + '</a></p><h2><span class="eyebrow">' + esc(id) + (rigId ? ' · ' + esc(rigId) : '') + '</span>' + esc(chkT(it)) + '</h2>';
    if (it.steps) return html + stepCard(it.steps) + recFields(key, false) + '<details class="card"><summary><b>자세한 기록</b></summary>' + src + cols + '</details>';
    html += src + (it.status === 'BLOCKED' ? '<div class="banner">보류 항목 · 사유: 아래 조작 칸</div>' : '') +
      '<div class="card">' + cols + '</div>' + per + ((it.perRig && !rigId) ? '' : recFields(key, g.id === 'E'));
    if (g.id === 'E') html += diagMeasure(id);
    return html;
  }
  function diagMeasure(id) {
    var list = REC.diag[id] || [];
    var strings = id === 'E04' || id === 'E03';
    var form = '<div class="card"><h3>측정 기록 (전후 비교)</h3>' +
      (strings ? '<div class="row">' + [6, 5, 4, 3, 2, 1].map(function (n) { return '<div class="field" style="width:30%"><label for="m-s' + n + '">' + n + '현 피크 (Gate Thrsh 눈금, dB)</label><input id="m-s' + n + '" type="number" step="0.5" inputmode="decimal" data-m="s' + n + '"></div>'; }).join('') + '</div>' : '<div class="field"><label for="m-val">측정값·관찰</label><input id="m-val" data-m="val"></div>') +
      '<div class="field"><label for="m-pick">픽업 위치</label><select id="m-pick" data-m="pick"><option>미기록</option><option>넥</option><option>중간</option><option>브릿지</option></select></div>' +
      '<div class="field"><label for="m-path">연결 경로</label><select id="m-path" data-m="path"><option>미기록</option><option>방식 A (Flex PHONES → THR AUX)</option><option>방식 C (Flex 1/4" → THR INPUT)</option><option>기타 → THR 직결</option><option>헤드폰</option></select></div>' +
      '<div class="field"><label for="m-thr">THR 위치·Extended Stereo</label><input id="m-thr" data-m="thr" placeholder="예: 책상 위, 벽에서 30 cm, ES On"></div>' +
      '<div class="field"><label for="m-stage">전/후</label><select id="m-stage" data-m="stage"><option>조정 전</option><option>조정 후</option><option>반복 측정</option></select></div>' +
      '<div class="field"><label for="m-note">메모 (3회 평균, 현 상태 등)</label><input id="m-note" data-m="note"></div>' +
      '<button type="button" class="btn pri" data-maddr="' + id + '">기록 추가</button> <span id="mmsg" class="small" role="status"></span></div>';
    var keep = UI.meas || {};
    form = form.replace('id="m-thr" data-m="thr"', 'id="m-thr" data-m="thr" value="' + esc(keep.thr || '') + '"');
    ['pick', 'path'].forEach(function (f) { if (keep[f]) form = form.replace('<option>' + keep[f] + '</option>', '<option selected>' + keep[f] + '</option>'); });
    var hist = list.length ? '<div class="card"><h3>기록 ' + list.length + '건</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>시각</th><th>값</th><th>조건</th><th></th></tr></thead><tbody>' + list.map(function (m, i) {
      var v = strings ? [6, 5, 4, 3, 2, 1].map(function (n) { return n + '현 ' + (m['s' + n] === '' || m['s' + n] === undefined ? '—' : m['s' + n]); }).join(' · ') : (m.val || '—');
      return '<tr><td>' + esc(m.t) + '<br>' + esc(m.stage || '') + '</td><td>' + esc(v) + '</td><td class="small">' + esc([m.pick, m.path, m.thr, m.note].filter(function (x) { return x && x !== '미기록'; }).join(' · ')) + '</td><td><button type="button" class="btn sm warn" data-mdel="' + id + '" data-i="' + i + '" aria-label="기록 삭제">삭제</button></td></tr>';
    }).join('') + '</tbody></table></div>' + (strings && list.length >= 2 ? diffStrings(list) : '') + '</div>' : '';
    return form + hist;
  }
  // Before/after of the 6th-string peaks (GPT review 2.2 + C05): ordered by time, and only between measurements taken
  // under the same conditions (pickup, connection, THR placement) — a neck-pickup direct reading and a bridge-pickup AUX
  // reading say nothing about a setup change.
  function condKey(m) { return [m.pick || '미기록', m.path || '미기록', (m.thr || '').trim() || '위치 미기록'].join(' · '); }
  function diffStrings(list) {
    var ord = list.map(function (m, i) { return { m: m, i: i }; }).sort(function (x, y) { return (x.m.t || '') < (y.m.t || '') ? -1 : ((x.m.t || '') > (y.m.t || '') ? 1 : y.i - x.i); }).map(function (x) { return x.m; });
    var post = ord.filter(function (m) { return m.stage === '조정 후'; }), b = post.length ? post[post.length - 1] : ord[ord.length - 1];
    var same = ord.filter(function (m) { return m !== b && condKey(m) === condKey(b) && (m.t || '') <= (b.t || ''); });
    var pre = same.filter(function (m) { return m.stage === '조정 전'; }), a = pre.length ? pre[pre.length - 1] : same[0];
    if (!a) return '<p class="small" data-diff="0">비교하지 않음 · 같은 조건(' + esc(condKey(b)) + ')의 조정 전 기록 없음</p>';
    return '<p class="small" data-diff="1">' + esc((a.t || '?') + ' ' + (a.stage || '') + ' → ' + (b.t || '?') + ' ' + (b.stage || '')) + ' · 같은 조건 ' + esc(condKey(b)) + ': ' + [6, 5, 4, 3, 2, 1].map(function (n) {
      var x = parseFloat(a['s' + n]), y = parseFloat(b['s' + n]);
      return n + '현 ' + (isNaN(x) || isNaN(y) ? '—' : ((y - x) > 0 ? '+' : (y - x < 0 ? MINUS : '')) + Math.abs(y - x).toFixed(1));
    }).join(' · ') + ' (나중 − 먼저 · 상대 피크, 측정기 dB 아님)</p>';
  }
  // v0.30.0: the list was one wall of 73 rows, each with its id, its documents and 미실시. It opens on the checks to do first
  // (chkFirst); the rest is folded by group; a row is the title and, once something is recorded, its state
  function diagChecks() {
    var h = hwItems(), first = chkFirst().filter(function (g) { return g.items.length; }), top = [];
    function rows(items) {
      return '<ul class="list">' + items.map(function (it) {
        var rec = REC.chk[it.id], perN = it.perRig ? Object.keys(REC.chk).filter(function (k) { return k.indexOf(it.id + '@') === 0; }).length : 0;
        return '<li><a href="' + H('diag', 'item', it.id) + '">' + (perN || (rec && rec.st && rec.st !== 'todo') ? '' : SIGN.proof('todo', { bare: true })) + '<span class="grow">' + esc(chkT(it)) + '</span>' +
          (perN ? badge('Rig별 ' + perN, 'b-doc') : (rec && rec.st && rec.st !== 'todo' ? badge(ST[rec.st], rec.st === 'pass' ? 'b-ok' : 'b-warn') : '')) + '<span class="chev" aria-hidden="true"></span></a></li>';
      }).join('') + '</ul>';
    }
    function cnt(n) { return '<span class="small mut">' + n + '</span>'; }
    first.forEach(function (g) { top = top.concat(g.items); });
    function foldRows(id, name, items) { return '<details class="fold" data-chkg="' + esc(id) + '"' + (UI.chkOpen[id] ? ' open' : '') + '><summary><span class="gly">' + SIGN.svg(gic({ mine: PART.gtr[1], H: 'dev', S: 'play', X: SIGN.def.pedal[4], N: 'amp', M: 'edit' }[id] || 'sel')) + '</span><b>' + esc(name) + '</b>' + cnt(items.length) + '</summary>' + rows(items) + '</details>'; }
    return '<p class="chkc"><span>기기 확인 ' + h.n + '/' + h.m + '</span>' + SIGN.gauge(h.n, 0, h.m, '') + '</p>' + SIGN.note('통과 = 기기에서 직접 확인한 경우만') + '<h3 class="sech">먼저 확인할 것' + (chkPend() ? '' : ' 없음') + '</h3>' + first.map(function (g) {
      if (g.fold) return foldRows('mine', '내 장비 · 예시', g.items.map(function (id) { return CHECK[id].it; }));
      return '<section class="chkp"><h3><span class="gly">' + SIGN.svg(gic(g.t === '리모컨' ? 'dev' : PART.gtr[1])) + '</span>' + esc(g.t) + ' ' + cnt(g.items.length) + '</h3>' + rows(g.items.map(function (id) { return CHECK[id].it; })) + '</section>';
    }).join('') + '<h3 class="sech">나머지</h3>' + D.checks.filter(function (g) { return g.id !== 'E'; }).map(function (g) {
      var l = g.items.filter(function (it) { return top.indexOf(it.id) < 0; });
      return foldRows(g.id, grpT(g), l);
    }).join('');
  }
  // a fold opened stays open when the person comes back from one of its checks
  document.addEventListener('toggle', function (e) { var g = e.target && e.target.getAttribute && e.target.getAttribute('data-chkg'); if (g) UI.chkOpen[g] = e.target.open; }, true);
  // how a misspelt query was read, and what stands where nothing was found: the other search with the same words
  function sAs(as) { return as ? '<p class="small mut">‘' + esc(as) + '’로 찾음</p>' : ''; }
  function sNone(t, q) { return '<p class="none">' + t + ' · <a href="#find" data-fq="' + esc(q) + '">찾기에서 검색</a></p>'; }
  function diagTroubles() {
    var q = (UI.tq || '').trim(), all = [], hit, as;
    D.troubles.forEach(function (g) { all = all.concat(g.items); });
    hit = q ? sPick(all, function (it) { return it.cells.join(' ') + ' ' + (TPART[it.id] || [''])[0] + ' ' + (TWORD[it.id] || ''); }, q) : all; as = hit.as; // the word of its sign too: 무음, Wi-Fi
    return '<input type="search" id="tq" aria-label="증상 검색" placeholder="증상 검색 (끊김, 무음, CPU)" value="' + esc(UI.tq || '') + '">' + sAs(as) + (hit.length ? '' : sNone('맞는 증상 없음', q)) + D.troubles.map(function (g) {
      var items = g.items.filter(function (it) { return hit.indexOf(it) >= 0; });
      if (!items.length) return '';
      return '<section class="trg"><h3 class="sech">' + esc(g.title) + '</h3>' + items.map(function (it) {
        return '<details' + (q ? ' open' : '') + ' id="tr-' + it.id + '" class="trow"><summary>' + tSign(it.id, it.cells[0]) + '<span class="grow">' + esc(it.cells[0]) + '</span></summary>' + tBody(g, it) + '</details>';
      }).join('') + '</section>';
    }).join('');
  }
  function troubleView(id) {
    var t = TROUBLE[id];
    if (!t) return '<p>항목을 찾지 못했습니다.</p>';
    return '<p><a href="#diag--troubles">‹ 문제 해결</a></p><h2>' + esc(id) + ' ' + esc(t.it.cells[0]) + '</h2><div class="trow1">' + tSign(id, t.it.cells[0]) + tBody(t.g, t.it) + '</div>';
  }
  function diagRecords() {
    var c = hwCount(), h = hwItems();
    var nchk = Object.keys(REC.chk).length, nd = Object.keys(REC.diag).reduce(function (a, k) { return a + (REC.diag[k] || []).length; }, 0);
    var kinds = [['json', 'JSON (복원용)'], ['csv', 'CSV (표)'], ['md', 'Markdown (보고서)']];
    function num(n, t, more) { return '<div><dd><b>' + n + '</b>건' + (more || '') + '</dd><dt>' + t + '</dt></div>'; }
    return '<section class="rcs"><h3>기록 요약</h3><p class="chkc"><span>기기 확인 ' + h.n + '/' + h.m + '</span>' + SIGN.gauge(h.n, 0, h.m, '') + '</p>' +
      '<dl class="nums">' + num(nchk, '체크 기록') + num(nd, '측정 기록') + num(Object.keys(REC.tut).length, '튜토리얼') + num(Object.keys(REC.lvl).length, '음량 실측') + '</dl>' +
      '<p class="small mut">모든 통과 ' + c.n + ' · 증거 ' + c.ev + '</p><p class="small">' + ico('M4 7c0-1.700 3.600-3 8-3s8 1.300 8 3v10c0 1.700-3.600 3-8 3s-8-1.300-8-3zM4 7c0 1.700 3.600 3 8 3s8-1.300 8-3', '저장 위치') + ' ' + (STORE.state === 'memory' ? '<b style="color:var(--red)">' + esc(storeWhere()) + '</b>' : esc(storeWhere())) + '</p>' +
      SIGN.note('Claude 앱: 계정 저장소 (폰·PC 사이 공유) · 파일·브라우저: 그 브라우저에만 저장') + '</section>' +
      '<div class="card"><h3>내보내기</h3><div class="seg" role="group" aria-label="형식">' + kinds.map(function (k) { return '<button type="button" data-export="' + k[0] + '" aria-pressed="' + (UI.exp === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      expScope(UI.exp in EXPSCOPE ? UI.exp : 'json') +
      '<details class="expx"><summary class="small">모든 형식에서 빠짐</summary><p class="small mut">가상 기기 Rig(가상 기기 > Rig 목록에서 하나씩 내보내기), 탭 연습 채보·음원·검토 결정, Tone Lab 체인·DI 파일 · 다른 폰·PC에서는 그 파일을 다시 넣기</p></details>' +
      '<div class="row"><button type="button" class="btn pri" data-copy="1">복사</button><button type="button" class="btn" id="savefile" data-savefile="1"' + (canSaveFile() ? '' : ' hidden') + '>파일로 저장</button><span id="copymsg" class="small" role="status"></span></div>' +
      '<details style="margin-top:8px"><summary class="small">내용 보기 (복사가 안 되면 칸을 길게 눌러 전체 선택)</summary><textarea id="exportbox" aria-label="내보내기 내용" style="width:100%;min-height:140px" readonly>' + esc(exportData(UI.exp)) + '</textarea></details></div>' +
      '<div class="card"><h3>가져오기</h3><input type="file" id="importfile" accept="application/json,.json" aria-label="JSON 기록 파일 선택">' +
      '<div class="field"><label for="importbox">또는 JSON 붙여넣기</label><textarea id="importbox" placeholder="{&quot;app&quot;:&quot;flexrig&quot;, ...}"></textarea></div><button type="button" class="btn" data-importtxt="1">붙여넣은 기록 가져오기</button>' +
      '<p class="small mut">같은 항목은 최근 기록 우선 · 형식 오류 항목은 건너뜀</p><p id="importmsg" class="small" role="status"></p>' +
      (lsGet('flexrig.v1') ? '<p class="small">v0.2 기록(flexrig.v1) 남아 있음 · 빈 항목만 채움</p><button type="button" class="btn" data-v1import="1">v0.2 체크 다시 가져오기</button>' : '') + '</div>' +
      '<div class="card"><h3>초기화</h3><p class="small mut">지움: 위 기록 요약의 항목 · 남음: 화면 설정, 가상 기기 Rig, 탭 연습 파일, Tone Lab</p><button type="button" class="btn warn" data-reset="1">' + (UI.resetArm ? '한 번 더 누르면 기록 삭제' : '모든 기록 지우기') + '</button></div>';
  }
  // what each format carries (the same fields exportData writes); only JSON can be read back by 가져오기
  // v0.34.1: the six kinds of records as ● in the file, ○ not in it; the sentence behind it is the list's name
  var EXPIN = { json: [1, 1, 1, 1, 1, 1], csv: [1, 0, 0, 0, 0, 0], md: [1, 1, 0, 1, 0, 0] };
  function expScope(k) {
    return '<div id="expscope"><p class="small">' + { json: '복원용 (가져오기로 되돌림)', csv: '표 계산용 · 체크 기록만 (상태·측정값·환경·증거·메모·시각) · 복원은 JSON으로', md: '읽기용 보고서 · 장비도 · 복원은 JSON으로' }[k] + '</p><ul class="exps" aria-label="' + esc(EXPSCOPE[k]) + '">' +
      ['체크', '측정', '튜토리얼', '음량', '구간 고침', '연습 설정'].map(function (t, i) { var on = EXPIN[k][i]; return '<li class="' + (on ? 'on' : 'off') + '"><i class="stm ' + (on ? 'on' : 'off') + '" aria-hidden="true"><i></i></i>' + t + '<span class="vh">' + (on ? ' 포함' : ' 빠짐') + '</span></li>'; }).join('') + '</ul></div>';
  }
  var EXPSCOPE = {
    json: '복원용: 체크·측정·튜토리얼·음량·구간 고침·연습 설정 모두 (가져오기로 되돌림)',
    csv: '표 계산용: 체크 기록만 (상태·측정값·환경·증거·메모·시각) · 측정 기록·튜토리얼·음량·구간 고침·연습 설정은 빠짐 · 복원은 JSON으로',
    md: '읽기용 보고서: 체크 표·측정 기록·음량 실측·장비 · 튜토리얼·구간 고침·연습 설정은 빠짐 · 복원은 JSON으로'
  };
  function exportData(kind) {
    var stamp = now();
    if (kind === 'json') return JSON.stringify({ app: 'flexrig', schema: 'flexrig-records/3', manual: D.meta.version, exported: stamp, data: REC }, null, 1);
    var rows = [['id', 'group', 'rig', 'status', 'measured', 'env', 'evidence', 'note', 'time', 'item']];
    Object.keys(REC.chk).sort().forEach(function (k) {
      var parts = k.split('@'), c = CHECK[parts[0]], r = REC.chk[k];
      rows.push([parts[0], c ? c.g.id : '', parts[1] || '', ST[r.st] || r.st, r.meas || '', r.env || '', r.ev || '', r.note || '', r.t || '', c ? c.it.cells[0] : '']);
    });
    if (kind === 'csv') return rows.map(function (r) { return r.map(function (x) { x = String(x); if (/^[=+\-@\t\r]/.test(x) && !/^-?\d+(\.\d+)?$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var md = ['# Flex Rig 기록 보고서', '', '- 내보낸 시각: ' + stamp + ' · 매뉴얼 v' + D.meta.version, '- 장비: ' + Object.keys(REC.env).map(function (k) { return k + '=' + REC.env[k]; }).join(', '), '', '| ID | Rig | 상태 | 측정값 | 환경 | 증거 | 메모 | 시각 |', '|---|---|---|---|---|---|---|---|'];
    rows.slice(1).forEach(function (r) { md.push('| ' + [r[0], r[2], r[3], r[4], r[5], r[6], r[7], r[8]].map(function (x) { return String(x).replace(/\|/g, '/').replace(/\n/g, ' '); }).join(' | ') + ' |'); });
    md.push('', '## 측정 기록');
    Object.keys(REC.diag).forEach(function (k) { (REC.diag[k] || []).forEach(function (m) { md.push('- ' + k + ' ' + m.t + ' ' + (m.stage || '') + ': ' + JSON.stringify(m)); }); });
    md.push('', '## 음량 실측');
    Object.keys(REC.lvl).forEach(function (k) { md.push('- ' + k + ': ' + REC.lvl[k].m + ' dB' + (REC.lvl[k].u === 'm' ? ' 미터' : '') + ' (' + REC.lvl[k].t + ')'); });
    return md.join('\n');
  }
  // Save a file: the Claude app's "downloads" capability when granted, a plain download link when the
  // page is opened as a file (no Claude frame). Inside the artifact frame <a download> is refused.
  function saveFile(name, text, type, done) {
    if (DL) {
      Promise.resolve(DL.save({ filename: name, data: text })).then(function () { done('저장했습니다: ' + name); }, function (e) {
        var c = e && e.code;
        if (c === 'declined') { done('저장을 취소했습니다'); return; }
        if (c === 'rate_limited') { done('저장 창 열림 또는 요청 과다 · 잠시 뒤 재시도'); return; }
        if (['unavailable', 'host_unavailable', 'not_granted', 'capability_disabled', 'capability_removed'].indexOf(c) >= 0 || !c) { DL = null; var b = $('#savefile'); if (b) b.hidden = true; }
        done('파일로 저장할 수 없습니다' + (c ? ' (' + c + ')' : '') + ' · 복사 사용');
      });
      return;
    }
    if (window.claude) { done('파일 저장 불가 · 복사 사용'); return; }
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      done('파일 저장: ' + name);
    } catch (e) { done('파일 저장 실패 · 복사 사용'); }
  }
  function copyText(box, done) {
    var txt = box.value;
    function fallback() {
      try { box.removeAttribute('readonly'); box.focus(); box.select(); box.setSelectionRange(0, txt.length); var ok = document.execCommand('copy'); box.setAttribute('readonly', ''); done(ok ? '복사했습니다 (' + txt.length + '자)' : '자동 복사 실패 · 칸 길게 눌러 복사'); }
      catch (e) { done('자동 복사 실패 · 칸 길게 눌러 복사'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done('복사했습니다 (' + txt.length + '자)'); }, fallback);
    else fallback();
  }
  function importJSON(text) {
    var o = JSON.parse(text);
    if (!isObj(o) || o.app !== 'flexrig' || !isObj(o.data)) throw new Error('flexrig 기록 파일(schema flexrig-records/3)이 아닙니다');
    var c = cleanRec(o.data), old = olderThanReset(c.rec);
    var n = mergeRec(c.rec);
    saveRec();
    return { n: n, bad: c.bad, old: old };
  }

  // ------------------------------------------------------------ find / docs
  var SIDX = null;
  // the app's own tools, so "Tone Lab" or "지판" opens the tool, not the changelog line that mentions it
  // v0.25.1 (GPT review v0.5.0 UX): 리모컨 is a task too ('리모컨 안됨', '404' and '리모컨 연결' found no way to the setup)
  // v0.25.2 (GPT review v0.6.0 U1): '화면 404' (the page the device shows without the remote) is the remote's too
  var STOOLS = [['Tone Lab', '#learn--fx--lab', '톤랩 블록 조합 순서 직렬 병렬 DI 파일 음량 맞춤 주파수'], ['탭 연습', '#tab', '채보 tab 악보 음원 구간 반복 속도 연습'],
    ['지판', '#learn--fb', '지판 fretboard 코드 스케일 음정 이론 키'], ['리듬', '#learn--rhythm', '리듬 스트로크 strum 다운 업 뮤트 패턴'],
    ['이펙터 학습', '#learn--fx', '이펙터 원리 순서 직렬 병렬 시연음'], ['이펙터 사전', '#learn--effects', '모델 사전 앰프 이펙터 목록'],
    ['가상 기기', '#dev', 'Flex Prime 화면 풋스위치 노브 연습 가상 기기'], ['매뉴얼 지도', '#learn--map', '매뉴얼 지도 user guide 메뉴'],
    ['기기 확인', '#diag--checks', '기기 확인 실기 체크 점검 항목'], ['증상별 문제 해결', '#diag--troubles', '문제 해결 증상 증상별 고장'],
    ['리모컨', '#remote', '리모컨 연결 설정 Userscripts Safari 404 화면 안 열림 기기 Rig 편집 Wi-Fi 주소', '404 Userscripts'], ['리모컨 미리보기', 'remote-demo.html', '미리보기 눌러 보기', '미리보기'], ['톤 만들기', '#tone', '톤 만들기 설계 리모컨 반영 원곡 비교 음량 입력표 rig'], ['기록 내보내기', '#diag--records', '기록 내보내기 가져오기 백업 복원 JSON CSV'],
    ['6번 현 저역', '#diag--string6', '6번 현 저역 붕붕 진단'],
    // v0.34.2 (m2-9): what the tabs name, found by that name (the 5th item, also as it is begun; a general word in it, '파일' or
    // '목록', does not put them in front)
    ['AI 톤 만들기', '#ai', 'AI에게 설계 부탁 · 검사 · .rig 저장', '', ['ai 톤 만들기', 'ai', 'ai tone']], ['입력표 · .rig', '#send', '블록 값 · 기기용 rig', '', ['입력표', '.rig']], ['곡 Rig 목록', '#rig', '곡 설계', '', ['곡 rig 목록', 'rig 목록', '곡 목록']],
    ['레시피', '#learn--tones', '음색 설계 · 톤 시작값', '', ['레시피', '톤 레시피', '음색 설계']], ['처음 사용', '#learn--first', '레슨 · 튜토리얼', '', ['처음 사용', '튜토리얼']], ['기능별 튜토리얼', '#learn--feature', '레슨', '', ['기능별 튜토리얼']],
    ['고급 · 파일 · 펌웨어', '#learn--advanced', '레슨', '', ['고급 파일 펌웨어', '고급']], ['소리 · 파일', '#learn--sound', 'Practice Tool · NAM · Clone · IR · USB · 백킹트랙', '', ['소리 파일', '백킹트랙', '백킹 트랙', '반주', 'practice tool', '프랙티스 툴']],
    ['실습', '#dev--tasks', '가상 기기 · 단계별', '', ['실습', '실습 목록', '가상 기기 실습']], ['포트 지도', '#dev--conn', '단자 · 케이블 · 신호 끊김 추적', '', ['포트 지도', '포트', '단자', '신호 끊김 추적']], ['MIDI 시험', '#dev--lab--midi', '가상 기기 · CC · 외부 제어', '', ['midi 시험', 'midi 외부 제어']],
    ['원리 실험', '#dev--labs', '가상 기기 · 그림', '', ['원리 실험', '원리']], ['모델 비교', '#learn--compare', '이펙터 사전 · 두 모델', '', ['모델 비교']], ['검증 표시', '#diag', '기기 확인 · 문서 비교', '', ['검증 표시']]];
  // v0.30.0 (master plan P5): how this project was made (sources, screen and file design, checks, history), not how to use the unit
  var SDEV = /^(?:00|01|21|22|25|26)_|^(?:README|PRODUCT)\.md$/;
  function buildIndex() {
    // a tool's key words (lw, the 4th item), each whole: such a word counts as much as its name, so '404' opens the remote
    // task, not 4047 SV. v0.25.1 review: only these, not every word in its list ('음량' put Tone Lab above the doc on 음량)
    var idx = STOOLS.map(function (x) { return { t: 'tool', title: x[0], text: x[2], go: x[1], lw: x[3] ? ' ' + x[3].toLowerCase().split(/\s+/).join(' ') + ' ' : '', full: x[4] }; });
    var tmp = document.createElement('div');
    D.docs.forEach(function (d) {
      if (!d.html) { idx.push({ t: 'doc', title: d.title, text: d.title, go: H('doc', d.k) }); return; }
      tmp.innerHTML = d.html;
      var cur = { id: '', title: d.title, text: '' };
      // v0.25.1 the changelog is history (변경 이력), listed after other results of the same score
      // v0.30.0: dev, the project's own records (SDEV), folded under every other result
      var push = function () { if (cur.text || cur.id) idx.push({ t: d.file === '26_CHANGELOG.md' ? 'log' : 'doc', dev: SDEV.test(d.file), title: d.file.replace(/\.md$/, '') + ' › ' + cur.title, text: cur.text, go: H('doc', d.k), a: cur.id }); };
      Array.prototype.forEach.call(tmp.children, function (el) {
        if (/^H[1-4]$/.test(el.tagName)) { push(); cur = { id: el.id, title: el.textContent, text: '' }; }
        else cur.text += ' ' + el.textContent;
      });
      push();
    });
    // v0.30.0: the gear a model is based on is its name too (lw): 'Klon' is K Drive
    D.models.forEach(function (m) { idx.push({ t: 'model', title: m.n, text: m.i + ' ' + m.s + ' ' + (m.fw ? 'fw ' + m.fw + ' ' : '') + m.p.map(function (p) { return p[0]; }).join(' '), go: H('learn', 'model', m.k),
      lw: ' ' + String(m.i || '').toLowerCase().replace(/[^a-z0-9가-힣]+/g, ' ') + ' ' }); });
    D.checks.forEach(function (g) { g.items.forEach(function (it) { idx.push({ t: 'check', title: it.id + ' ' + chkT(it), text: (it.t || '') + ' ' + it.cells.join(' '), go: H('diag', 'item', it.id) }); }); });
    D.troubles.forEach(function (g) { g.items.forEach(function (it) { idx.push({ t: 'trouble', title: it.id + ' ' + it.cells[0], text: it.cells.join(' ') + (TWORD[it.id] ? ' · ' + TWORD[it.id] : ''), go: H('diag', 'trouble', it.id) }); }); });
    D.tutorials.tutorials.forEach(function (t) { idx.push({ t: 'tut', title: t.id + ' ' + t.title, text: [t.what, t.why, t.menu].concat(t.steps.map(function (s) { return s.do + ' ' + s.ok + ' ' + s.fail; })).join(' '), go: H('learn', 'tut', t.id) }); });
    D.tones.tones.forEach(function (t) { idx.push({ t: 'tone', title: t.id + ' ' + t.name, text: [t.purpose, t.pickup, t.amp[0], t.cab[0], t.note].concat(t.pre.map(function (x) { return x[0]; }), t.post.map(function (x) { return x[0]; })).join(' '), go: H('learn', 'tone', t.id) }); });
    D.rigs.forEach(function (r) { idx.push({ t: 'rig', title: r.id + ': ' + r.title, text: [r.artist, r.role, r.tuning, r.minFw ? 'fw ' + r.minFw : ''].concat(r.blocks.map(function (b) { return b.title + ' ' + b.role; }), r.scenes.map(function (s) { return s.name; })).join(' '), go: H('rig', r.id) }); });
    Object.keys(D.glossary).forEach(function (k) { var g = D.glossary[k]; idx.push({ t: 'param', title: k, text: g.meaning + ' ' + g.response + ' ' + g.unit, go: H('learn', 'effects', 'all'), q: k.replace('#', '') }); });
    (D.midi.controlChanges || []).forEach(function (c) { idx.push({ t: 'midi', title: 'CC#' + c.cc + ' ' + c.action, text: 'midi cc ' + c.cc + ' ' + c.action, go: DOCK['17'] ? H('doc', '17') : '#find' }); });
    idx.forEach(sLow);
    return idx;
  }
  function sLow(x) { x.lt = x.title.toLowerCase(); x.lx = (x.title + ' ' + x.text).toLowerCase(); if (x.t !== 'doc' && x.t !== 'log') x.lz = x.lx.replace(/\s+/g, ''); return x; }
  // v0.34.2 (m2-9): rows of this phone as it is now, not in the index: the recent song's level and comparison, the AI tones kept
  function sLive() {
    var r = homeRig(), o = r.kind === 'song' ? r : exRig();
    return [{ t: 'tool', title: '음량 맞추기 · ' + homeName(r), text: '목표 · 내 기록 · 매뉴얼의 설계값', go: H('rig', r.id, 'level'), full: ['음량 맞추기', '음량맞추기'] },
      { t: 'tool', title: '원곡과 비교 · ' + homeName(o), text: '내 녹음과 비교', go: H('rig', o.id, 'compare'), full: ['원곡과 비교', '원곡 비교'] }].concat(aiTones().map(function (t) {
      return { t: 'ai', title: String(t.name), text: '저장한 AI 톤 · ' + (t.d.blocks || []).map(function (b) { return b.name || b.block || ''; }).join(' '), go: H('ai', t.id) };
    })).map(sLow);
  }
  var TLABEL = { tool: '작업', tone: '레시피', doc: '문서', log: '변경 이력', model: '모델', check: '체크', trouble: '문제', tut: '튜토리얼', rig: 'Rig', param: '파라미터', midi: 'MIDI', ai: 'AI 톤' };
  // the same thing said another way: Korean everyday words, Korean and English model names
  // v0.25.2 (GPT review v0.6.0 U1): '씬 볼륨' found nothing; 무음 also finds P-01 '소리가 안 남'
  // v0.34.2 (m2-8, m2-9, m1-10): 찾기, 증상별, 이펙터 사전 and the Rig list of 가상 기기 read a query by this one list (sWords, sPick): a word
  // stands in one group, rarely in two (sAlts takes them all). Korean and English names of blocks and makers, the spellings people type
  var SSYN = [['무음', '출력 없', 'no sound', '소리가 안 남'], ['와미', 'wham', 'whammy'], ['오토스웰', 'autoswell', 'auto swell', '볼륨 스웰', 'volume swell'], ['톤랩', 'tone lab', '톤 랩'],
    ['튜너', 'tuner'], ['딜레이', 'delay', '딜래이', '디레이'], ['리버브', 'reverb', '리버버', '리벌브'], ['코러스', 'chorus'], ['컴프', 'compressor', '컴프레서', '컴프레셔', '콤프', '콤프레서', '콤프레셔', 'compresser'], ['노이즈 게이트', 'noise gate', '게이트'],
    ['드라이브', 'drive', 'overdrive', '오버드라이브', '오드'], ['디스토션', 'distortion', '디스토숀', '디스트'], ['퍼즈', 'fuzz'], ['이큐', 'eq', '이퀄라이저', 'equalizer', '이퀄'], ['페이저', 'phaser', '페이져'], ['플랜저', 'flanger', '플랜져'],
    ['트레몰로', 'tremolo'], ['비브라토', 'vibrato'], ['바이브', 'vibe', '유니바이브', 'univibe'], ['로터리', 'rotary', '레슬리', 'leslie'], ['와우', 'wah', '와와'], ['옥타브', 'octave', '옥타버'], ['피치', 'pitch'], ['하모나이저', 'harmonizer', '하모니', 'harmony'],
    ['에코', 'echo'], ['신스', 'synth', '신디', '신디사이저'], ['보컬', 'vocal'], ['모듈레이션', 'modulation'], ['루퍼', 'looper'],
    ['마샬', 'marshall', '마셜'], ['펜더', 'fender', '팬더'], ['복스', 'vox'], ['메사', 'mesa', '메사부기', 'boogie'], ['오렌지', 'orange'], ['앰펙', 'ampeg'], ['솔다노', 'soldano'], ['보그너', 'bogner'], ['하이와트', 'hiwatt'], ['프리드먼', 'friedman'], ['매치리스', 'matchless'],
    ['튜브스크리머', 'tube screamer', '튜브 스크리머'], ['클론', 'clone'], ['클론', 'klon', '켄타우로스', '센타우르'], ['빅머프', 'big muff', '빅 머프'], ['크라이베이비', 'cry baby', '크라이 베이비'], ['보스', 'boss'], ['이바네즈', 'ibanez', '아이바네즈'],
    ['페달', 'expression'], ['익스프레션', '엑스프레션', 'expression'], ['캐비닛', 'cabinet', '캐비넷', '캐비냇'], ['잡음', '노이즈', 'noise', '지지직', '치직'], ['찌그러', '깨짐', '깨져', '클리핑', 'clipping'], ['하울링', '피드백', 'feedback', 'howling'],
    ['끊김', '끊겨', '끊어'], ['뱅크', 'bank'], ['리모컨', '리모콘', 'remote'], ['블루투스', 'bluetooth'], ['펌웨어', 'firmware'], ['튜닝', 'tuning', '조율'], ['드롭 d', 'drop d', '드롭디', '드랍디'],
    ['6번 현', '6번 줄', '6번줄', '6번현'], ['저역', '저음'], ['부풂', '부밍', '붕붕', '웅웅', '벙벙'], ['안 들림', '묻힘', '묻혀', '안들림'], ['백킹트랙', '백킹 트랙', '반주', 'backing track'], ['메트로놈', 'metronome', '박자기'],
    ['scene', '씬', '장면'], ['음량', '볼륨', 'volume'],
    // v0.27.1 (GPT review v0.7.0 U4): '페달 볼륨 급격', 'A1 A3 교환', '헤드러시 연결', '리모컨이 안 열려요' found nothing or a
    // changelog line (each word in one group only: sAlts takes the first group that holds it)
    ['급격', '갑자기', '튐', '튀'], ['교환', '맞바꾸', '자리 바꾸기', 'swap'], ['헤드러시', 'headrush'], ['열림', '열려', '열리'], ['와이파이', 'wi-fi', 'wifi'],
    // v0.27.1 (GPT review v0.8.0 S): a song by its Korean name ('레몬' found two changelog rows), a block copied ('이펙터 복제'
    // found nothing)
    ['lemon', '레몬'], ['hysteria', '히스테리아'], ['assassin', '어쌔신'], ['annie', '애니'], ['복제', '하나 더', 'duplicate']];
  // what a symptom is also called, beside its text (j-9)
  var TWORD = { 'P-03': '부밍 웅웅 저음 6번 현', 'P-05': '리드 작음 안 들림 묻힘', 'P-04': '깨짐 클리핑' };
  function sNorm(q, plain) {
    q = String(q || ''); if (q.normalize) q = q.normalize('NFC');
    q = q.toLowerCase().replace(/[‐-―]/g, '-');
    if (plain) return q;
    // phrase first: "소리가 안 나요", "소리는 안 들려요", "소리 없음", "소리가 나지 않아요" = 무음
    // ("소리가 안 끊겨요" is not: 안 has to go with 나다·들리다, or end the query while typing)
    q = q.replace(/소리\s*(?:가|이|는|도|만)?\s*(?:(?:안|않)\s*(?:(?:나|남|들)\S*|$)|없\S*|나지\s*않\S*|들리지\s*않\S*)/g, '무음');
    // v0.25.2 (GPT review v0.6.0 U1): "소리가 너무 커요", "소리가 작아요", "소리 크기" = 음량 ("리드 소리가 너무 커요" found nothing)
    // v0.30.0: '큼', '큰' too ('리드가 너무 큼' found only notes)
    q = q.replace(/소리\s*(?:가|이|는|도)?\s*(?:(?:너무|좀|많이)\s*)?(?:커|크|큼|큰|작)\S*/g, '음량');
    // v0.30.0: such a word with nothing else too ('너무 큼', '너무 커요' found only notes quoting them)
    q = q.replace(/^\s*(?:(?:너무|좀|많이|갑자기)\s*)*(?:커요|커져요|커짐|커졌\S*|크다|크네요|큼|작음|작아요|작아졌\S*|작다|작네요)[\s.?!]*$/, '음량');
    // v0.27.1 (GPT review v0.7.0 U4): a scene word glued to a volume word ('씬음량' = 씬 음량); a sound that is too loud or
    // too quiet is its 음량 ('드라이브 너무 커요' = 드라이브 음량, '페달이 갑자기 커져요' = 페달 음량). Only forms of 크다·작다
    // ('페달 작동', '드라이브 크런치' are not)
    q = q.replace(/(씬|신|장면|scene)\s*(음량|볼륨|volume)/g, '$1 $2');
    // v0.27.1 (GPT review v0.8.0 S): an arrow between two scene names is a space ('A1→A3 교환', 'A1->A3 교환' found nothing)
    q = q.replace(/([ab][1-3])\s*(?:→|↔|->|<->|=>)\s*([ab][1-3])/g, '$1 $2');
    q = q.replace(/(드라이브|리드|솔로|클린|게인|페달)\s*(?:가|이|는|도)?\s*(?:(?:너무|좀|많이|갑자기)\s*)?(?:커(?=$|[\s요서짐져졌지?!.])|크(?=[다고게면네])|큼|큰(?=$|[\s데])|작(?=[아다고게음네]))\S*/g, '$1 음량');
    return q;
  }
  // multi-word names ("auto swell", "볼륨 스웰", "no sound") are taken out whole before the query is split into words
  var SPHR = [].concat.apply([], SSYN).filter(function (w) { return w.indexOf(' ') > 0; }).sort(function (a, b) { return b.length - a.length; });
  function sTerms(nq) {
    var ts = [];
    // from the start of a word only: "piano sound" is not "no sound"
    SPHR.forEach(function (w) { nq = nq.replace(new RegExp('(^|\\s)' + w.replace(/ /g, '\\s+') + '\\S*', 'g'), function () { ts.push(w); return ' '; }); });
    return ts.concat(nq.split(/\s+/).filter(Boolean));
  }
  function sAlts(t) { var o = []; var z = t.replace(/ /g, ''); SSYN.forEach(function (x) { if (x.some(function (w) { return w.replace(/ /g, '') === z; })) x.forEach(function (w) { if (o.indexOf(w) < 0) o.push(w); }); }); return o.length ? o : [t]; }
  // Korean particles and filler words that a search box should not need
  // v0.25.2 (GPT review v0.6.0 U1): '안돼요', '안되요', '안되는', '너무' too ('리모컨이 안돼요' found only a changelog line)
  // v0.27.1 (GPT review v0.7.0 U4): '커요', '커져요', '작아요' too ('씬 음량이 너무 커요', '볼륨이 너무 커요' found only notes quoting them)
  var SFILL = ['안', '안됨', '안돼', '안되', '안돼요', '안되요', '안되는', '너무', '좀', '왜', '나요', '돼요', '해요', '되요', '어떻게', '방법', '하는', '법', '때', '커요', '커져요', '작아요', '큼'];
  // the words of a query, each with what it is also called; filler words aside
  function sBare(q) { var ts = sTerms(sNorm(q)), a = ts.filter(function (t) { return SFILL.indexOf(t) < 0; }); return a.length ? a : ts; }
  function sForms(t) { var a = sAlts(t), s = sStrip(t); return s && s !== t ? a.concat(sAlts(s).filter(function (w) { return a.indexOf(w) < 0; })) : a; }
  // one of them is in the text (x in small letters, z the same without its spaces: '볼륨페달' is 볼륨 페달)
  function sHas(al, x, z) { return al.some(function (w) { return x.indexOf(w) >= 0 || (w.length > 2 && z.indexOf(w.replace(/ /g, '')) >= 0); }); }
  // the rows of a list whose text holds every word; with none, the query once more with its misspelt words read as the nearest
  // word known here (as: how it was read)
  function sPick(list, text, q) {
    var ts = sBare(q), r, n;
    function run(ws) { var W = ws.map(sForms); return list.filter(function (x) { var t = String(text(x)).toLowerCase(), z = t.replace(/\s+/g, ''); return W.every(function (al) { return sHas(al, t, z); }); }); }
    r = run(ts);
    if (!r.length && (n = sNear(ts))) { r = run(n); if (r.length) r.as = n.join(' '); }
    return r;
  }
  // a letter wrong, missing, too many or two changed about: '디스토션' for '디스토셩', 'delay' for 'delya'
  var SVOC = null;
  function sNear(ts) {
    var hit = false, out;
    if (!SVOC) {
      SVOC = [].concat.apply([], SSYN).concat(STOOLS.map(function (x) { return x[0].toLowerCase(); }));
      D.models.forEach(function (m) { SVOC = SVOC.concat(m.n.toLowerCase().split(/[^a-z]+/)); });
      SVOC = SVOC.filter(function (w, i) { return w.length > 2 && !/ /.test(w) && SVOC.indexOf(w) === i; });
    }
    out = ts.map(function (t) {
      var han = /[가-힣]/.test(t), lim = t.length > (han ? 5 : 7) ? 2 : 1, best = null, d;
      if (t.length < (han ? 3 : 4) || SVOC.indexOf(t) >= 0) return t;
      SVOC.forEach(function (w) { if (w.charAt(0) !== t.charAt(0) || Math.abs(w.length - t.length) > lim) return; d = sDist(t, w); if (d <= lim && (!best || d < best[0])) best = [d, w]; });
      if (best) hit = true;
      return best ? best[1] : t;
    });
    return hit ? out : null;
  }
  function sDist(a, b) {
    var p = [], c, i, j, o = null;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i];
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        if (o && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) c[j] = Math.min(c[j], o[j - 2] + 1);
      }
      o = p; p = c;
    }
    return p[b.length];
  }
  function sStrip(t) { return t.length > 2 ? t.replace(/(이|가|은|는|을|를|에서|에|로|으로|와|과|도|만|요)$/, '') : t; }
  // v0.27.1 (GPT review v0.7.0 U4): a symptom opens what to do about it first (the review: 증상 → 최근 곡 페달 / 연결 /
  // Scene 동작으로 직행). w: kinds of words; ab: a scene name A1~B3, ab2: two of them. A row holds when every kind of one
  // of its lists is in the query (one word alone never is); it puts in front [title, text, page of the recent song],
  // [title, text, go] or the go of a row already in the index (the 리모컨 task, a 문제), each once
  var SINT = {
    w: { scn: ['scene', '씬', '신', '장면'], vol: ['음량', '볼륨', 'volume'], snd: ['드라이브', '리드', '솔로', '클린', '게인'], ped: ['페달'],
      jmp: ['급격', '갑자기', '튐', '튀'], dev: ['헤드러시', 'headrush', '기기', '리모컨', '리모콘', 'remote'],
      con: ['연결', '열림', '열려', '열리', '와이파이', 'wi-fi', 'wifi', '접속'], swp: ['교환', '맞바꾸', '자리 바꾸기', 'swap'],
      // v0.27.1 final review: a cable, USB, Bluetooth, amp, MIDI or speaker question is not the remote ('!hw' below)
      hw: ['usb', '블루투스', 'bluetooth', '앰프', 'amp', '케이블', 'cable', 'midi', 'frfr', '스피커', '이어폰', '헤드폰', 'thr'],
      // v0.27.1 (GPT review v0.8.0 S): installing the remote ('리모컨 설치' opened a section of 22 first), a block copied
      // ('이펙터 복제' found nothing, '블록 하나 더' a check item)
      rem: ['리모컨', '리모콘', 'remote'], ins: ['설치', 'install', '깔기', '깔아'], blk: ['이펙터', '이펙트', '블록', 'effect', 'block'],
      // v0.27.2 (GPT review v0.9.0 S9): '블록 복사' too (here only: the ordinary search does not read 복사 as 복제)
      dup: ['복제', '복사', '하나 더', 'duplicate'],
      // v0.27.2 final review: 복사본 is the remote's TST copy of a rig, and a rig or TST copy is not 같은 블록 하나 더 ('!cpy')
      cpy: ['복사본', 'rig', 'tst'],
      // v0.28.0 (GPT review v0.9.0 U9): a new remote version and the remote's safety rules have their own #remote screen
      upd: ['새 판', '새 버전', '업데이트', 'update'], saf: ['안전', '보호'],
      // v0.28.0 final review: the blocks that left home are found by name (장비 상태 on 기기, the setlist on 연습)
      eqp: ['장비'], sta: ['상태'], eqs: ['장비상태'], day: ['매일'], usr: ['userscripts', '유저스크립트'], stl: ['세트리스트', '셋리스트', 'setlist'],
      // v0.30.0 (master plan P5): 합주 with 음량 or 준비 is the song's level page, Scene with 복사 the remote's copy screen, the text
      // size and page zoom are controls at the end of home
      reh: ['합주'], pre: ['준비'], cop: ['복사'], siz: ['글자 크기', '글자크기', '글자 크게', '글자 작게', '글씨 크기', '글씨 크게', '큰 글자', '큰 글씨', '확대'],
      // v0.32.0: the manual without the network ('web', set in sNeed: only where sw.js serves this page)
      ofl: ['오프라인', '인터넷 없이'],
      // v0.30.0 final review: words of the remote's own screen open its guide (매일 쓰기 explains them)
      scr: ['시험 기능', '확인 전 기능', '끌어 놓기', '끌어놓기', '손잡이', '드래그', '여러 개 고르기', '모델 고르기', '종류로 고르기', 'scene 배정', '씬 배정', '다시 부르기', '지금 scene에서만', '지금 씬에서만'] },
    // v0.30.0: a kind written '=k' is the whole query, filler words aside: '업데이트' alone, not '펌웨어 업데이트'
    // (or the line as typed: '연결 안 됨' is the name of a screen, its filler words with it)
    one: { ini: ['처음 설정', '처음설정', '초기 설정'], noc: ['연결 안 됨', '연결 안됨', '연결안됨', '연결안돼요', '연결이 안 됨', '연결이 안 돼요', '연결 끊김', '멈춤', '리모컨 멈춤', 'pin', 'pin 인증', '핀', '핀 번호', 'remote 꺼짐', 'headrush remote', '리모컨 못 읽음'], upd: ['새 버전', '새버전', '버전 업데이트', '업데이트', 'update'], reh: ['합주'],
      // v0.31.0: the names of v0.30.0 (폰 리모컨, 표식, 기기 입력표) open what they name now
      gde: ['리모컨 안내', '폰 리모컨', '리모컨 매뉴얼'], lft: ['끝나지 않은 작업', '끝나지 않은 작업 지우기', '표식', '표식 지우기', '이전 접속 표식'], ent: ['입력표', '기기 입력표', '한 화면 입력표'], les: ['레슨', '빠른 설정'], mns: ['내 장비', '예시', '내 장비 예시'] },
    // v0.28.0 (GPT review v0.9.0 U9): each remote row opens its #remote screen (install, connection, swap, 하나 더 opened
    // the top of one long page); P-19 stays second on a connection
    rows: [
      [[['scn', 'vol'], ['ab', 'vol'], ['snd', 'vol'], ['reh', 'vol'], ['reh', 'pre'], ['=reh']], ['음량 맞추기 · 최근 곡 ', 'Scene별 음량 목표 · 내 기록 · 매뉴얼의 설계값', 'level'], '#diag--trouble--P-05'],
      [[['ped', 'vol'], ['ped', 'jmp'], ['reh', 'pre'], ['=reh']], ['페달·음량 · 최근 곡 ', '페달 배정과 범위 · 매뉴얼의 설계값', 'pedal']],
      [[['dev', 'con', '!hw'], ['=noc']], ['리모컨 · 연결 안 됨', '공식 편집기 · Userscripts 허용 · 이름 주소', '#remote--help'], '#diag--trouble--P-19'],
      [[['ab2', 'swp'], ['scn', 'swp']], ['리모컨 · Scene 자리 바꾸기', 'TST 복사본의 Scene 창 · 자리 바꾸기', '#remote--swap']],
      [[['ab', 'cop', '!cpy'], ['scn', 'cop', '!cpy']], ['리모컨 · Scene 켬·끔 복사', 'TST 복사본의 Scene 창 · 다른 Scene 하나나 모든 Scene에', '#remote--swap']],
      // final review: 'THR Remote 설치' is the amp's app ('thr' is a hardware word)
      [[['rem', 'ins', '!hw'], ['usr', 'ins'], ['=ini']], ['리모컨 · 처음 설정', 'Userscripts 설치 · 허용 · 설치 링크', '#remote--setup']],
      [[['blk', 'dup', '!cpy']], ['리모컨 · 같은 블록 하나 더', 'TST 복사본의 블록 화면 · 처음 한 번은 물음', '#remote--dup']],
      [[['=gde']], ['리모컨 안내', '처음 설정 · 매일 쓰기 · 연결 안 됨 · 새 버전 받기 · 안전', '#remote']],
      [[['=ent']], ['입력표', '블록 · Scene · 값', '#send']],
      [[['=les']], ['배우기', '레슨 · 빠른 설정', '#learn']],
      [[['rem', 'day', '!hw'], ['scr'], ['=lft']], ['리모컨 · 매일 쓰기', '열기 · 리모컨 네 탭 · Scene · 저장', '#remote--daily']],
      [[['rem', 'upd', '!hw'], ['=upd']], ['리모컨 · 새 버전 받기', 'Userscripts 업데이트 확인', '#remote--update']],
      [[['rem', 'saf', '!hw']], ['리모컨 · 안전', 'TST 복사본 · 쓰는 것 · 한계', '#remote--safety']],
      [[['eqp', 'sta'], ['eqs'], ['=mns']], ['기기 · 장비 상태', '펌웨어 · 스위치 설정 · THR-II · 연결 방식', '#diag--env']],
      [[['stl'], ['=reh'], ['=mns']], ['연습 · 합주 세트리스트', '곡 순서 · 연주 시작', '#tab--set']],
      [[['siz']], ['홈 · 글자 크기', '글자 기본 ~ 최대 · 두 손가락 확대 허용', '#home--text']],
      [[['ofl', 'web']], ['오프라인', '한 번 연 뒤 인터넷 없이 열림', '#home']]
    ]
  };
  // every name the guide of the remote has in bold or beside a number, and how else it is asked for → its screen
  var REMN = null;
  function remNames() {
    if (REMN) return REMN;
    REMN = {};
    var tmp = document.createElement('div'), L = [['swap', ['자리 바꾸기', 'scene 자리 바꾸기', '켬·끔 복사', 'scene 복사', 'scene 켬·끔 복사']], ['dup', ['같은 블록 하나 더', '하나 더']],
      ['daily', ['복사본', 'tst', 'tst 복사본', '리모컨 저장', '모델 바꾸기', '앰프 바꾸기', '블록 바꾸기', '블록 순서', '순서 바꾸기', '순서 변경', '블록 순서 바꾸기', '따라가기', '블록 넣기', '블록 빼기', 'rig 불러오기', '값 바꾸기', 'scene 부르기']], ['safety', []]];
    function put(t, k0) {
      var k = sNorm(t, true).replace(/[.,!?()[\]：:·\/／，|]/g, ' ').replace(/\s+/g, ' ').trim();
      if (k.length < 2 || /headrush|^http|^[a-z]$/.test(k)) return;
      [k, k.split(' ').map(sStrip).join(' ')].forEach(function (y) { if (!REMN.hasOwnProperty(y)) REMN[y] = H('remote', k0); });
    }
    L.forEach(function (x) { x[1].forEach(function (t) { put(t, x[0]); }); });
    ['daily', 'swap', 'dup', 'safety'].forEach(function (k0) {
      tmp.innerHTML = REMBODY[k0](D.remote || {});
      $$('.gdc b, .gdc .w, .gdc .h, h3, summary b', tmp).forEach(function (e) { if (!/^(?:리모컨|scene|rig|url|기기)$/i.test(e.textContent.trim())) put(e.textContent, k0); });
    });
    return REMN;
  }
  function sNeed(terms, nq) {
    var has = {}, ab = {}, r = homeRig(), out = [], ws = [], songs = [];
    // v0.27.2 (GPT review v0.9.0 S9): these rows read the query once more: a colon, slash, middle dot or comma is a space
    // ('LEMON: A3 음량', 'LEMON/A3 음량', 'A1:A3 교환'), a pedal word glued to a volume word is two words ('볼륨페달',
    // '페달볼륨'). The ordinary rows and the '…으로 찾음' line keep the words as typed (terms, nq)
    var q2 = nq.replace(/[：:·\/／,，]/g, ' ').replace(/(볼륨|음량)페달/g, '$1 페달').replace(/페달(볼륨|음량)/g, '페달 $1');
    var ts = q2 === nq ? terms : sTerms(q2);
    ts.forEach(function (t) {
      var s = sStrip(t), u = t.replace(/[.,!?()[\]]/g, '');
      if (/^[ab][1-3]$/.test(s)) ab[s] = 1;
      // a scene word whole ('신호' is not 신); the others also as the start of a word ('열리지', '급격히', '맞바꾸기')
      Object.keys(SINT.w).forEach(function (k) {
        if (SINT.w[k].some(function (w) { return t === w || s === w || (k !== 'scn' && t.indexOf(' ') < 0 && t.indexOf(w) === 0); })) has[k] = 1;
      });
      // v0.27.1 (GPT review v0.8.0 S): what a word can name a song by: the word whole, without its particle or a stop
      // ('LEMON에서', 'annie.'), and their synonyms ('레몬'); v0.27.2 (S9): also without 의 · 이랑 · 랑 ('레몬의', '레몬이랑')
      ws = ws.concat(sAlts(t), sAlts(s), sAlts(u), sAlts(sStrip(u)), sAlts(u.replace(/(의|이랑|랑)$/, '')));
    });
    var n = Object.keys(ab).length;
    if (n) has.ab = 1;
    if (n > 1) has.ab2 = 1;
    if (D.meta.offline && offWeb()) has.web = 1;
    // songs named, in D.rigs order: an id or a one-word title among those words ('lemon-dt' names LEMON-DT, not LEMON), a
    // title of several words ('Master Rig D') as whole words of the query
    var line = ' ' + q2.replace(/[.,!?()[\]]/g, ' ').replace(/\s+/g, ' ') + ' ';
    // v0.28.0: a kind's word of two words the ordinary search splits ('새 판'), read in the query's line
    Object.keys(SINT.w).forEach(function (k) {
      if (SINT.w[k].some(function (w) { return w.indexOf(' ') > 0 && line.indexOf(' ' + w) >= 0; })) has[k] = 1;
    });
    // v0.30.0: a query that is one of these words and nothing else
    var bare = line.trim().split(' ').filter(function (w) { return w && SFILL.indexOf(w) < 0 && !/^받[는기]$/.test(w); }).map(sStrip).join(' ');
    Object.keys(SINT.one).forEach(function (k) { if (SINT.one[k].indexOf(bare) >= 0 || SINT.one[k].indexOf(line.trim()) >= 0) has['=' + k] = 1; });
    // v0.27.2 (S9): such a title may be followed by a particle ('Map of the Problematique에서', '…의'); a title is read with
    // the query's separators as spaces too, so a title that holds one still meets its own spelling
    function titleIn(ti) {
      var i = line.indexOf(' ' + ti), end;
      while (i >= 0) {
        end = i + ti.length + 1;
        if (/^(의|이랑|랑|에서|은|는|을|를|에|와|과|도|만)? /.test(line.slice(end))) return true;
        i = line.indexOf(' ' + ti, i + 1);
      }
      return false;
    }
    D.rigs.forEach(function (x) {
      var id = sNorm(x.id, true), ti = sNorm(x.title, true).replace(/[.,!?()[\]：:·\/／，]/g, ' ').replace(/\s+/g, ' ').trim();
      if (ws.indexOf(id) >= 0 || (ti && (ti.indexOf(' ') < 0 ? ws.indexOf(ti) >= 0 : titleIn(ti)))) songs.push(x);
    });
    SINT.rows.forEach(function (x) {
      // a kind written '!k' must not be in the query
      if (!x[0].some(function (ks) { return ks.every(function (k) { return k.charAt(0) === '!' ? !has[k.slice(1)] : has[k]; }); })) return;
      x.slice(1).forEach(function (y) {
        // a row to a song's page opens each song named instead of the recent song, one row each ('음량 맞추기 · Lemon')
        if (songs.length && typeof y !== 'string' && y[2].charAt(0) !== '#') {
          songs.forEach(function (g) {
            var go = H('rig', g.id, y[2]);
            if (!out.some(function (z) { return z.go === go; })) out.push({ t: 'tool', title: y[0].replace('최근 곡 ', '') + g.title, text: y[1], go: go });
          });
          return;
        }
        var row = typeof y === 'string' ? SIDX.filter(function (z) { return z.go === y; })[0]
          : (y[2].charAt(0) === '#' ? { t: 'tool', title: y[0], text: y[1], go: y[2] }
          // v0.30.0: without a song opened it is home's 예시 Rig, not a recent song; v0.31.0: 범용 합주 (coreOn)
          : { t: 'tool', title: (coreOn() ? y[0].replace('최근 곡 ', '') : songSeen() ? y[0] : y[0].replace('최근 곡 ', '예시 ')) + homeName(r), text: y[1], go: H('rig', r.id, y[2]) });
        if (row && !out.some(function (z) { return z.go === row.go; })) out.push(row);
      });
    });
    // v0.34.2 (j-10): the whole query is the name of a button or a part of the remote's guide: that screen, first; a name this
    // manual has for a screen of its own ('Rig 목록') or a word of one or two letters ('저장') comes after what is there (late)
    var rn = remNames()[bare] || remNames()[line.trim().replace(/\s+/g, ' ')], own = STOOLS.some(function (t) { return t[0].toLowerCase().indexOf(bare) >= 0; });
    if (rn && !out.some(function (z) { return z.go === rn; })) {
      var rs = REMSEC.filter(function (x) { return H('remote', x[0]) === rn; })[0], rr = { t: 'tool', title: '리모컨 · ' + rs[1], text: rs[2], go: rn };
      if (bare.length > 2 && !own) out.push(rr); else out.late = rr;
    }
    // v0.27.2 (S9): a pedal word and a volume word ('A3 볼륨페달') put the 페달·음량 rows first, the others in their order
    if (has.ped && has.vol) {
      var pedal = function (z) { return /--pedal$/.test(z.go); }, lt = out.late;
      out = out.filter(pedal).concat(out.filter(function (z) { return !pedal(z); })); out.late = lt;
    }
    return out;
  }
  // v0.30.0 (master plan P5): the place of a result, by what it is before how often it holds the words: what the query names in
  // full (an id, a model), a screen named, a song, 문제 and 튜토리얼 named, a screen that lists the word, a model named, the other named
  // rows, a 문제 or 튜토리얼 that only mentions it ('복원' opened P-31 before 기록 내보내기, '리버브' P-15 before the reverbs), a document
  // with the word in a heading; then the other rows that only mention it (380 models list 'Mix'), then documents that do; the
  // project's records last.
  // named: a word of the query is in the title (or the row's own key words). sym: a symptom puts 문제 before a song
  var SRANK = { tool: 1, ai: 2, rig: 3, trouble: 4, tut: 5, model: 6, param: 7, tone: 8, midi: 9, check: 10, doc: 11 };
  // a screen asked for by its name, whole or begun ('음량 맞'), with or without its spaces
  function sFull(x, q) { var y = q.replace(/ /g, ''); return x.full.some(function (f) { var z = f.replace(/ /g, ''); return z === y || (y.length > 3 && z.indexOf(y) === 0); }); }
  function sRank(x, named, q, sym) {
    if (x.dev) return x.t === 'log' ? 31 : 30;
    var w = x.lt.split(' ')[0].replace(/:$/, '');
    if (x.lt === q || (w === q && /\d/.test(w))) return 0;
    if (x.t === 'trouble' && sym) return 2;
    if (x.full) return sFull(x, q) ? 1 : 5.6;
    if (named) return SRANK[x.t];
    return x.t === 'tool' ? 5.5 : (x.t === 'trouble' ? 10.5 : (x.t === 'tut' ? 10.6 : SRANK[x.t] + 11));
  }
  function search(q) {
    if (!SIDX) SIDX = buildIndex();
    var nq = sNorm(q), terms = sTerms(nq), live = sLive(), near;
    if (!terms.length) return [];
    // v0.25.2 (GPT review v0.6.0 U1): a symptom is being described (filler words dropped, or the query read another way):
    // rows of the same score put 문제 first ('저장이 안돼요' → P-32, '소리 안남' → P-01)
    var t0 = terms.filter(function (t) { return SFILL.indexOf(t) < 0; }), rw = nq !== sNorm(q, true), sym = rw || (t0.length > 0 && t0.length < terms.length);
    function run(ts) {
      var res = [];
      // v0.25.2 (GPT review v0.6.0 U1): a word also matches without its particle ('리모컨이' finds 리모컨); the word as
      // typed still wins a tie (by)
      var als = ts.map(sForms);
      // the recent song's own pages only by their names: '음량' alone is P-05 and what else has it in its name
      SIDX.concat(live.filter(function (x) { return !x.full || sFull(x, ts.join(' ')); })).forEach(function (x) {
        var score = 0, own = 0;
        for (var i = 0; i < ts.length; i++) {
          var al = als[i], hit = 0, by = 0;
          for (var j = 0; j < al.length; j++) {
            if (x.lx.indexOf(al[j]) < 0) { if (!hit && x.lz && al[j].length > 2 && x.lz.indexOf(al[j].replace(/ /g, '')) >= 0) hit = 1; continue; }
            // v0.30.0: a model by the gear it is based on (lw) comes after one of that name ('코러스': C2 Chorus before J-120H)
            var h = x.lt.indexOf(al[j]) >= 0 ? 5 : (x.lw && x.lw.indexOf(' ' + al[j] + ' ') >= 0 ? (x.t === 'model' ? 4 : 5) : 1);
            if (h > hit) { hit = h; by = 0; }
            if (h === hit && al[j] === ts[i]) by = 1;
          }
          if (!hit) return;
          score += hit; own += by;
        }
        res.push([score, x, own, sRank(x, score > ts.length, ts.join(' '), sym)]);
      });
      // v0.25.2 (GPT review v0.6.0 U1): the changelog after every other row, whatever its score (history, not an answer:
      // '화면 404' opened a changelog section first); then the score, the word as typed before a synonym ('리모컨' before
      // THR Remote). v0.30.0: the kind of row first (sRank)
      res.sort(function (a, b) { return a[3] - b[3] || b[0] - a[0] || b[2] - a[2]; });
      return cap(res.map(function (r) { return r[1]; }));
    }
    // v0.30.0: 60 rows, and 60 of the project's records after them (more: [the rows, the records] were cut)
    function cap(rows) {
      var a = rows.filter(function (x) { return !x.dev; }), b = rows.filter(function (x) { return x.dev; }), c = a.slice(0, 60).concat(b.slice(0, 60));
      c.more = [a.length >= 60, b.length > 60];
      return c;
    }
    // v0.25.1 review: filler words (SFILL) need not match: with them the first pass found only notes quoting '… 안됨'
    var out = run(t0.length ? t0 : terms);
    if (t0.length && t0.length < terms.length && out.length) out.loose = t0.join(' ');
    if (rw) out.norm = nq; // "소리가 안 나요" was read as 무음, "소리가 너무 커요" as 음량: said above the results
    if (!out.length) {
      // nothing with every word: drop filler words and particles, then try again
      var t2 = terms.filter(function (t) { return SFILL.indexOf(t) < 0; }).map(sStrip).filter(Boolean);
      if (t2.length && t2.join(' ') !== terms.join(' ')) { out = run(t2); out.loose = t2.join(' '); }
    }
    var top = sNeed(terms, nq);
    // v0.34.2: a misspelt word is read as the nearest one known here, before the page would be empty
    if (!out.length && !top.length && (near = sNear(t0.length ? t0 : terms))) { out = run(near); out.loose = near.join(' '); out.norm = ''; top = sNeed(near, near.join(' ')); }
    // v0.27.1 (GPT review v0.7.0 U4): what a described need opens goes in front, a row listed once, 60 at most
    if (top.late && !out.some(function (x) { return x.go === top.late.go; })) { var k9 = out.slice(0, 1).concat([top.late], out.slice(1)), nd = k9.filter(function (x) { return !x.dev; }); if (nd.length > 60) k9 = k9.filter(function (x) { return x !== nd[60]; }); k9.more = out.more; k9.loose = out.loose; k9.norm = out.norm; out = k9; }
    if (top.length) {
      var all = cap(top.concat(out.filter(function (x) { return !top.some(function (y) { return y.go === x.go; }); })));
      all.more[1] = all.more[1] || !!(out.more && out.more[1]);
      all.loose = out.loose; all.norm = out.norm;
      out = all;
    }
    return out;
  }
  function snippet(x, q) {
    var t = q.toLowerCase().split(/\s+/)[0], s = x.text, ti = x.title.replace(/^[A-Z]-?\d+ /, ''), i;
    if (s.indexOf(ti) === 0 && s.length > ti.length) s = s.slice(ti.length).trim(); // the title is in the row already
    i = s.toLowerCase().indexOf(t);
    if (i < 0) return esc(s.slice(0, 90)) + (s.length > 90 ? '…' : '');
    var a = Math.max(0, i - 40);
    return (a ? '…' : '') + esc(s.slice(a, i)) + '<mark class="hl">' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length, i + 80)) + (s.length > i + 80 ? '…' : '');
  }
  V.find = function (p, query) {
    // v0.28.0 (plan v0.28.0 ruling 9): the query of this tab comes back after the manual was left and reloaded (search →
    // #remote → 리모컨 열기 → back, back drew an empty #find); read once, refused storage (a private tab) is no query
    if (!UI.q && !UI.qRead) {
      UI.qRead = true;
      try { UI.q = sessionStorage.getItem('flexrig.find') || ''; } catch (e) { UI.q = ''; }
    }
    // v0.30.0: the two groups 개발 기록 and 문서 stay open for a person who comes back from one of their rows (also after a
    // reload, as the query does)
    if (!UI.fo) {
      try { UI.fo = JSON.parse(sessionStorage.getItem('flexrig.find.open')); } catch (e) { /* refused: closed */ }
      if (!isObj(UI.fo)) UI.fo = {};
    }
    var q = UI.q || '';
    var res = q ? search(q) : [];
    var docs = D.docs.map(function (d) { var m = String(d.title).match(/^(\d+)_[A-Z0-9_]+: (.*)$/), t = m ? m[2].replace(/\s*\(v[\d.]+\)$/, '') : d.title; return '<li><a href="' + H('doc', d.k) + '"><span class="dno">' + esc(m ? m[1] : '') + '</span><span class="grow">' + esc(t) + '<br><span class="small mut">' + esc(d.file) + '</span></span><span class="chev"></span></a></li>'; }).join('');
    return '<h2>찾기</h2><input type="search" id="q" aria-label="통합 검색" placeholder="모델 · 장비 · 증상 · 메뉴 · 곡" value="' + esc(q) + '" autocomplete="off">' +
      '<div id="results" tabindex="-1">' + resultsHtml(res, q) + '</div>' + findFold('fdocs', '문서', D.docs.length, '', docs, UI.fo.docs);
  };
  // v0.30.0: a closed list with its count (the documents, the project's records), one row until it is opened
  function findFold(cls, name, n, more, rows, open) {
    return '<details class="ffold ' + cls + '"' + (open ? ' open' : '') + '><summary>' + name + ' <span class="mut">' + n + more + '</span></summary><ul class="list">' + rows + '</ul></details>';
  }
  document.addEventListener('toggle', function (e) {
    var t = e.target, k = t && t.classList && t.classList.contains('ffold') ? (t.classList.contains('fdocs') ? 'docs' : 'dev') : '';
    if (!k || !UI.fo) return;
    UI.fo[k] = t.open ? (k === 'dev' ? UI.q || '' : 1) : 0;
    try { sessionStorage.setItem('flexrig.find.open', JSON.stringify(UI.fo)); } catch (x) { /* refused: kept for this page only */ }
  }, true);
  // v0.30.0: what a person can ask, in their words, one of each kind (symptom, remote, Scene, pedal, gear); a tap searches it
  var SEX = ['리드가 너무 큼', '소리가 안 나요', '리모컨 연결', 'Scene 복사', '볼륨 페달', 'Klon'];
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fq]'), q = $('#q');
    if (!b || !q) return;
    q.value = b.getAttribute('data-fq');
    q.dispatchEvent(new Event('input', { bubbles: true }));
    $('#results').focus({ preventScroll: true });
  });
  function resultsHtml(res, q) {
    if (UI.fo && UI.fo.dev !== q) UI.fo.dev = 0; // another search starts with 개발 기록 closed
    if (!q) return '<p class="small mut">검색 예</p><p class="chips">' + SEX.map(function (x) { return '<button type="button" class="chip" data-fq="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</p>';
    if (!res.length) return '<p>결과 없음</p><p class="small mut">증상은 짧게 (예: 무음, 끊김, 잡음) · 모델은 영문 이름도 (예: Wham, Klon) · <a href="#diag--troubles">문제 해결 목록</a></p>';
    function li(x) {
      return '<li><a href="' + x.go + '"' + (x.a ? ' data-a="' + esc(x.a) + '"' : '') + (x.q ? ' data-q="' + esc(x.q) + '"' : '') + '><span class="grow">' + badge(TLABEL[x.t]) + ' <b>' + esc(x.title) + '</b><br><span class="small mut">' + snippet(x, q) + '</span></span></a></li>';
    }
    var main = res.filter(function (x) { return !x.dev; }), dev = res.filter(function (x) { return x.dev; }), more = res.more || [];
    return '<p class="small mut">' + (main.length ? main.length + '건' + (more[0] ? ' 이상' : '') : '개발 기록에만 있음') + (res.loose ? ' · ‘' + esc(res.loose) + '’로 찾음' : (res.norm ? ' · ‘' + esc(res.norm) + '’으로 찾음' : '')) + '</p>' +
      (main.length ? '<ul class="list">' + main.map(li).join('') + '</ul>' : '') +
      (dev.length ? findFold('fdev', '개발 기록', dev.length, more[1] ? ' 이상' : '', dev.map(li).join(''), !main.length || (UI.fo && UI.fo.dev === q)) : '');
  }
  V.doc = function (p) {
    var d = DOCK[p[0] || ''];
    if (!d) return '<p>문서를 찾지 못했습니다.</p>';
    if (!d.html) return '<p><a href="#find">‹ 찾기</a></p><h2>' + esc(d.title) + '</h2><p class="mut">이펙터 사전과 같은 데이터로 생성</p><a class="btn pri" href="' + H('learn', 'effects', d.generatedView === 'amps' ? 'amp' : 'fx') + '">이펙터 사전 열기</a>';
    var toc = d.anchors.filter(function (a) { return a[2] <= 3; }).map(function (a) { return '<a href="' + H('doc', d.k) + '" data-a="' + esc(a[0]) + '" style="padding-left:' + ((a[2] - 1) * 12) + 'px">' + esc(a[1]) + '</a>'; }).join('');
    return '<p><a href="#find">‹ 찾기</a> · <span class="small mut">' + esc(d.file) + '</span></p><details class="card toc"><summary>목차</summary>' + toc + '</details><article class="doc">' + d.html + '</article>';
  };
  V.file = function (p) {
    var f = FILEK[p[0] || ''];
    if (!f) return '<p><a href="#find">‹ 찾기</a></p><p>파일을 찾지 못했습니다.</p>';
    return '<p><a href="#find">‹ 찾기</a></p><h2>' + esc(f.path) + '</h2>' + (f.text ? '<pre class="filetext">' + esc(f.text) + '</pre>' : '<p class="mut">내용 미수록 파일 (' + f.size + ' bytes) · 저장소에서 열기</p>');
  };


  // ------------------------------------------------------------ song sections (songs.json perform)
  // Default order comes from data/songs.json (the same table as the docs); an edit on this phone is kept in
  // REC.perf[rig] and wins until "처음 순서로". The switch to press is recomputed from the rig's footswitch settings.
  function scenePos(n) { var m = /^([AB])([1-3]) /.exec(n || ''); return m ? { bank: m[1], pos: Number(m[2]) } : { bank: null, pos: null }; }
  // v0.23.2 (U01): the switch settings the cues follow are the ones the person confirmed on the unit (home 장비 상태,
  // REC.env.fsFn / fs2 / fs3; 미확인 or an unknown value = not confirmed), field by field, else the rig design.
  // The virtual device's own Global Settings (REC.ui.devg) are for the virtual device only. src: 'user' when any field is confirmed.
  function actualFs(r) {
    var f = r.footswitch || {}, e = REC.env || {};
    var fn = e.fsFn === 'On Release' || e.fsFn === 'On Press' ? e.fsFn : '', f2 = keyOf(F2, e.fs2) ? e.fs2 : '', f3 = keyOf(F3, e.fs3) ? e.fs3 : '';
    var n = (fn ? 1 : 0) + (f2 ? 1 : 0) + (f3 ? 1 : 0);
    return { function: fn || f.function, fs2Hold: f2 || f.fs2Hold, fs3Hold: f3 || f.fs3Hold, src: n ? 'user' : 'design', n: n, fnUser: !!fn };
  }
  function fsDiffers(r) { var f = r.footswitch || {}, g = actualFs(r); return g.src === 'user' && (f.function !== g.function || f.fs2Hold !== g.fs2Hold || f.fs3Hold !== g.fs3Hold); }
  // Someone who had changed the virtual device's Global Settings saw the cues follow them before v0.23.2: the first stage
  // after the change says once (REC.ui.fsnote) that the cues follow the design until the unit's settings are picked.
  function fsNoteDue(r) {
    if (PLAY.fsn) return true;
    if (REC.ui.fsnote || !REC.ui.devg || actualFs(r).src !== 'design') return false;
    var f = r.footswitch || {}, g = dvLoadG();
    if (g.fn === f.function && g.fs2 === f.fs2Hold && g.fs3 === f.fs3Hold) return false;
    REC.ui.fsnote = '1'; saveRec(); PLAY.fsn = true;
    return true;
  }
  function switchAct(r, prev, scene) {
    var a = scenePos(prev), b = scenePos(scene), fs = actualFs(r);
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
  // v0.31.0: the source more than half of the rows give, when it says more than one grade word ([추론]): it is said once, in 출처
  function secSrc(list) {
    var c = {}, top = '';
    list.forEach(function (x) { var t = x.src ? said(x.src, true) : ''; if (t) { c[t] = (c[t] || 0) + 1; if (!top || c[t] > c[top]) top = t; } });
    return top && c[top] * 2 > list.length && !/^\[?[^\s\[\]]+\]?$/.test(top) ? top : '';
  }
  // v0.31.0: the 고치기 of the rows show behind one switch in the head row (UI.secEd: off at start and after leaving, route())
  // v0.34.1: the song as one bar: each section as long as its bars (the range its line gives, else all alike) in the LED colour of its
  // Scene, over it the footswitch to press where it starts
  function secBars(x) { var m = /(\d+)\s*[–~-]\s*(\d+)/.exec(String(x.sub || '').split(' · ')[0]); return m && Number(m[2]) >= Number(m[1]) ? Number(m[2]) - Number(m[1]) + 1 : 0; }
  // what an act of switchAct asks of the foot: {hold: 2, bank: 'B', fs: 1}; still: nothing
  function actParts(act) {
    var m = /^FS(\d) 길게 → Bank ([AB]), FS(\d)$/.exec(act || ''), f = /^FS(\d)$/.exec(act || '');
    return { hold: m ? m[1] : '', bank: m ? m[2] : '', fs: m ? m[3] : f ? f[1] : '', still: /^(유지|Rig 불러온)/.test(act || '') };
  }
  function actSay(x) { return x.act + (actParts(x.act).still ? ' · ' : ' → ') + x.scene; }
  function songBar(r, S) {
    var n = S.map(secBars), all = n.every(Boolean);
    return '<div class="songbar" role="img" aria-label="' + esc('곡 순서 ' + S.length + '구간: ' + S.map(function (x, i) { return (i + 1) + ' ' + x.name + ' ' + actSay(x); }).join(', ')) + '">' + S.map(function (x, i) {
      var s = sceneByName(r, x.scene) || {}, f = actParts(x.act);
      return '<span' + (f.bank ? ' class="bnk"' : '') + ' style="flex-grow:' + (all ? n[i] : 1) + ';--led:' + scLed(s) + '">' + (f.hold ? '<b class="hd">' + f.hold + '</b>' : '') + '<span class="ft">' + (f.bank ? '<em class="bn1">' + f.bank + '</em>' : '') + (f.fs ? '<b class="fs1">' + f.fs + '</b>' : '') + '</span><i></i><small>' + (i + 1) + '</small></span>';
    }).join('') + '</div>';
  }
  // what to press at a section as signs; the words are its name ('FS2 → A2 DRIVE', '유지 · A2 DRIVE')
  function actSign(r, x) {
    var s = sceneByName(r, x.scene) || {}, f = actParts(x.act);
    return '<span class="act" role="img" aria-label="' + esc(actSay(x)) + '">' + (f.hold ? SIGN.fs('hold', f.hold, { mute: true }) + '<span class="rg-bk">' + f.bank + '</span>' : '') + (f.fs ? SIGN.fs('tap', f.fs, { mute: true }) : f.still ? SIGN.get('same', { mute: true, cls: 'fsg' }) : SIGN.get('warn', { mute: true })) +
      '<i class="rg-led" style="--led:' + scLed(s) + '"></i><b>' + esc(x.scene) + '</b></span>';
  }
  // a text of several parts ('a · b · c'): the first in sight, the rest behind it
  function more(t, cls, after, extra) {
    var s = esc(said(t, true)), i = s.indexOf(' · '), j = s.indexOf(': '), k = i < 0 ? (j > 9 ? j : -1) : i;
    after = after || ''; extra = extra || '';
    if (k < 0 || (s.length < 40 && !after)) return extra ? '<details class="' + cls + ' more"><summary><span>' + s + after + '</span></summary>' + extra + '</details>' : '<p class="' + cls + '">' + s + after + '</p>';
    return '<details class="' + cls + ' more"><summary><span>' + s.slice(0, k) + '</span></summary><p>' + s.slice(k + (k === i ? 3 : 2)) + after + '</p>' + extra + '</details>';
  }
  // v0.31.0: the 고치기 of the rows show behind one switch in the head row (UI.secEd: off at start and after leaving, route())
  function secCard(r) {
    var pf = perfOf(r), p = pf.base || {}, src = secSrc(pf.sections), ed = !!UI.secEd;
    var meta = [p.key, p.bpm ? '♩ = ' + p.bpm : '', p.meter].filter(Boolean).join(' · ');
    return '<section class="song"><div class="row sec-h"><h3>구간·연주</h3>' + (pf.edited ? badge('이 휴대폰에서 고침', 'b-warn') : '') + '<button type="button" class="btn sm" data-seced="1" aria-pressed="' + ed + '">고치기</button></div>' +
      '<p class="small mut">' + (pf.generic ? '범용 Rig · Scene 순서' : esc(meta || '키·템포 미확인')) + '</p>' + songBar(r, pf.sections) +
      (function () {
        var f = r.footswitch || {}, g = actualFs(r), d = [f.function, f.fs2Hold && 'FS2 길게 ' + f.fs2Hold, f.fs3Hold && 'FS3 길게 ' + f.fs3Hold].filter(Boolean).join(', ');
        return fsDiffers(r) ? '<div class="banner">스위치 안내 기준: 내가 확인한 설정 (' + esc([g.function, g.fs2Hold && 'FS2 길게 ' + g.fs2Hold, g.fs3Hold && 'FS3 길게 ' + g.fs3Hold].filter(Boolean).join(', ')) + ')' +
          (d ? ' · Rig 설계 가정 ' + esc(d) : '') + (g.n < 3 ? ' · 미확인 칸은 설계값' : '') + '</div>' : '';
      })() +
      (p.note ? '<p class="small">' + esc(said(p.note, true)) + '</p>' : '') +
      '<ol class="secs' + (ed ? ' on' : '') + '">' + pf.sections.map(function (x, i) {
        var own = x.src ? said(x.src, true) : '', cite = own && own !== src ? ' <span class="cite">' + esc(own) + '</span>' : '', pk = /^(넥|중간|브릿지)/.exec(x.pickup || '');
        return '<li><span class="i">' + (i + 1) + '</span><div class="sb"><p class="nmr"><b class="nm">' + esc(x.name) + '</b>' + (x.sub ? ' <span class="mut small">' + esc(x.sub) + '</span>' : '') + '</p>' +
          '<p class="ar1">' + actSign(r, x) + (x.bad ? ' ' + badge('Bank 전환 불가', 'b-hw', '현재 전역 설정으로 Bank 전환 불가 · FS2·FS3 길게 = Bank A/B(On Release) 또는 MIDI CC#20') : '') +
          (x.pickup ? '<span class="rg-pk">' + (pk ? SIGN.pickup({ '넥': 'neck', '중간': 'mid', '브릿지': 'bridge' }[pk[1]]) : '<span class="mut">픽업</span>') + esc(x.pickup) + '</span>' : '') + '</p>' +
          (x.chords ? '<p class="ch">' + chordHtml(x.chords) + '</p>' : '') +
          (x.pedal ? '<p class="pd">' + SIGN.get('pedal') + '<span>' + esc(said(x.pedal, true)) + '</span></p>' : '') +
          (x.play || x.roman ? more(x.play || '화음 기호', 'pl', cite, x.roman ? '<p class="rom">' + chordHtml(x.roman) + '</p>' : '') : cite ? '<p class="pl">' + cite + '</p>' : '') + '</div>' +
          (ed ? '<button type="button" class="btn sm ed" data-secedit="' + i + '" aria-label="' + esc((i + 1) + '번 ' + x.name + ' 고치기') + '">고치기</button>' : '') + '</li>';
      }).join('') + '</ol>' +
      (p.end ? '<p class="small mut">' + esc(p.end) + '</p>' : '') +
      '<div class="row secgo"><button type="button" class="btn" data-secadd="1">구간 추가</button></div>' +
      (pf.edited ? '<div class="row secgo"><button type="button" class="btn warn" data-secreset="1">' + (UI.secResetArm ? '한 번 더 누르면 처음 순서로' : '처음 순서로') + '</button></div>' : '') +
      (ed || pf.edited ? '<p class="small mut">고친 순서 저장: ' + esc(storeWhere()) + '</p>' : '') +
      (p.src || src ? '<details class="src"><summary>' + SIGN.proof('book', { mute: true }) + '출처</summary>' + (src ? '<p class="small mut">구간별 ' + esc(src) + '</p>' : '') + (p.src ? '<p class="small mut">' + esc(said(p.src, true)) + '</p>' : '') + '</details>' : '') + '</section>';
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
      (i >= 0 ? '<button type="button" class="btn" data-secmove="' + i + ':-1"' + (i === 0 ? ' disabled' : '') + '>위로</button><button type="button" class="btn" data-secmove="' + i + ':1"' + (i === pf.sections.length - 1 ? ' disabled' : '') + '>아래로</button><button type="button" class="btn warn" data-secdel="' + i + '"' + (pf.sections.length < 2 ? ' disabled' : '') + '>삭제</button>' : '') + '</div>';
    UI.secDel = null;
    openSheet(i >= 0 ? (i + 1) + '번 구간 고치기' : '구간 추가', html);
  }
  // an edited order keeps each section's bar range (sub, read by the tab's Scene line) and Roman numerals (T09)
  // v0.34.2 (m2-6): the page is drawn again in place; open: the sheet stays, at that section
  function secWrite(r, fn, open) {
    var list = perfOf(r).sections.map(function (x) { var y = { name: x.name, scene: x.scene }; ['chords', 'pickup', 'play', 'pedal', 'src', 'sub', 'roman'].forEach(function (f) { if (x[f]) y[f] = x[f]; }); return y; });
    fn(list);
    REC.perf[r.id] = { t: stamp(), s: list };
    UI.secResetArm = false;
    saveRec();
    if (open === undefined) { closeSheet(); redraw(); return; }
    redraw(); secSheet(r, open);
    if (SHEETRET) SHEETRET = { el: null, k: [['data-secedit', String(open)]] };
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
    var idle = act === '유지' || act === 'Rig 불러온 상태 그대로', bad = !!x.bad;
    var g = actualFs(r), fs = g.function; // the same settings switchAct used for the action
    var bk = scenePos(x.scene).bank || 'A';
    var dots = [1, 2, 3].map(function (n) {
      var q = r.scenes.filter(function (z) { return z.bank === bk && z.pos === n; })[0], col = q ? (LEDCOL[q.led] || RIGCOL[(n + 3) % 8]) : '#2a2a2e';
      return '<i class="' + (n === go && !bad ? (idle ? 'cur' : 'go') : '') + (hold && n === hold ? ' hold' : '') + '" style="--fc:' + col + ';--fi:' + inkOn(col) + ';--fim:' + inkOn(col, 0.58, '#151412') + '"><b>FS' + n + '</b><small>' + esc(q ? q.name : '—') + '</small></i>';
    }).join('');
    // bad: a bank change these switch settings cannot make (switchAct gave null): no switch is lit as the one to press
    var how = bad ? 'Bank ' + bk + '로 못 감 · FS2·FS3 길게 = Bank A/B (On Release) 필요 · 구간이나 설정 고치기' : idle ? '누르지 않음' : (fs === 'On Release' ? '뗄 때 전환 · 박자 앞에서 미리' : (fs === 'On Press' ? '밟는 순간 바뀜' : ''));
    // 6.4: which settings the advice follows sits with the advice, not in the one-line header
    // the press timing is the confirmed one only when Footswitch Function itself was picked (else the design's)
    if (fsDiffers(r) && !idle) how += ' · ' + (g.fnUser ? '내가 확인한 설정' : '설계값') + ' (' + fs + ') 기준';
    return '<div class="press' + (bad ? ' bad' : '') + '"><span class="fsr" aria-hidden="true">' + dots + '</span><span class="what"><b>' + esc(idle || bad ? act : act + ' → ' + x.scene) + '</b><span>' +
      esc((idle ? x.scene + ' · ' : (bad ? x.scene + ' · ' : 'Bank ' + scenePos(x.scene).bank + ' · ')) + how) + '</span></span></div>';
  }
  V.play = function (p) {
    var r = RIG[p[0]];
    if (!r) return '<p><a href="#rig">‹ Rig 목록</a></p><p>Rig를 찾지 못했습니다.</p>';
    if (PLAY.id !== r.id) { PLAY.id = r.id; PLAY.i = 0; PLAY.locked = false; }
    seenRig(r);
    var pf = perfOf(r), S = pf.sections, n = S.length, base = pf.base || {};
    PLAY.i = Math.max(0, Math.min(PLAY.i, n - 1));
    // opened by a link (route() sets ROUTEH after this): a song that stood at its last section starts anew, a break in the
    // middle goes on; 닫기 leads back to the part of the same Rig the stage was opened from
    if (ROUTEH !== location.hash) { if (PLAY.i === n - 1) PLAY.i = 0; PLAY.from = (ROUTEH + '--').indexOf(H('rig', r.id) + '--') === 0 ? ROUTEH : ''; }
    var x = S[PLAY.i], nx = S[PLAY.i + 1], ns = nx ? null : nextSong(r);
    var bpm = REC.bpm[r.id] || base.bpm || (r.tempo && r.tempo.bpm) || null;
    var head = [bpm ? '♩ ' + bpm : '', base.key].filter(Boolean).join(' · ');
    var pk = /^(넥|중간|브릿지)/.exec(x.pickup || '');
    var meta = [x.pickup ? (pk ? SIGN.pickup({ '넥': 'neck', '중간': 'mid', '브릿지': 'bridge' }[pk[1]], { mute: true }) : '') + '<b>픽업</b> ' + esc(x.pickup) : '', x.pedal ? SIGN.get('pedal', { mute: true }) + '<b>페달</b> ' + esc(x.pedal) : ''].filter(Boolean).join(' · ');
    var next = nx ? '<div class="w"><span>다음</span><b>' + esc(nx.name) + ' · ' + esc(nx.act === '유지' ? '유지' : nx.act) + '</b></div>'
      : (ns ? '<div class="w"><span>다음 곡 · 튜닝 ' + esc(said(ns.tuning || ns.r.tuning, true).replace(/\*\*/g, '')) + '</span><b>' + esc(ns.r.title) + '</b></div>' + (PLAY.locked ? '<button type="button" class="sbtn" aria-disabled="true">다음 곡</button>' : '<a class="sbtn" href="' + H('play', ns.r.id) + '">다음 곡</a>')
        : '<div class="w"><span>끝</span><b>' + (pf.generic ? 'Scene 끝' : '곡 끝') + '</b></div>');
    return '<div class="stage' + (PLAY.locked ? ' locked' : '') + '" id="stage" role="region" aria-label="연주 화면">' +
      '<div class="top">' + (PLAY.locked ? '<button type="button" class="sbtn" aria-disabled="true" aria-label="연주 화면 닫기">닫기</button>' : '<a class="sbtn" href="' + playBack() + '" aria-label="연주 화면 닫기">닫기</a>') +
      '<div class="t"><b>' + esc(r.title) + '</b><span>' + esc(head || r.tempoText) + (bpm ? '<i class="beat" id="beat" aria-hidden="true"></i>' : '') + '</span></div>' +
      (bpm ? '<button type="button" class="sbtn" data-pbeat="1" aria-pressed="' + (PLAY.beat && !RM.matches) + '"' + (RM.matches ? ' disabled title="동작 줄이기 설정에서는 끔"' : PLAY.locked ? ' aria-disabled="true"' : '') + '>박자</button>' : '') +
      '<button type="button" class="sbtn" data-plock="1" aria-pressed="' + PLAY.locked + '">' + (PLAY.locked ? '잠김' : '잠금') + '</button></div>' +
      '<div class="prog" aria-hidden="true">' + S.map(function (_, i) { return '<i class="' + (i < PLAY.i ? 'done' : (i === PLAY.i ? 'cur' : '')) + '"></i>'; }).join('') + '</div>' +
      '<div class="pos"><span class="ptx">' + (PLAY.i + 1) + ' / ' + n + ' · 튜닝 ' + esc(brief(said(r.tuning, true))) + ' · <span id="wake">화면 켜짐 확인 중</span></span>' + mark('설계') + '</div>' +
      '<div class="stbody"><div class="now" data-pnow="1"><div class="lbl">지금' + (x.sub ? ' · ' + esc(x.sub) : '') + '</div><h2 class="sec" aria-live="polite">' + esc(x.name) + '</h2>' + pressRow(r, x) +
      (fsNoteDue(r) ? '<div class="meta fsn">스위치 설정: 설계값 기준 · 기기 > 장비 상태에서 내 기기 설정 고르기</div>' : '') +
      (x.play ? '<div class="play">' + esc(said(x.play, true)) + '</div>' : '') + (meta ? '<div class="meta">' + meta + '</div>' : '') +
'</div>' +
      '<div class="ctl"><div class="nxt">' + next + '</div>' +
      '<div class="nav"><button type="button" class="sbtn" data-pprev="1"' + (PLAY.i === 0 || PLAY.locked ? ' disabled' : '') + '>이전</button><button type="button" class="sbtn go" data-pnext="1"' + (!nx || PLAY.locked ? ' disabled' : '') + '>다음</button></div>' +
      '<div class="lockmsg" id="lockmsg">' + (PLAY.locked ? '잠김 · 화면 탭 무시 (페달·방향키 동작) · 잠김 단추 길게 눌러 해제' : '오른쪽 탭 다음 · 왼쪽 탭 이전 · 페이지 페달 사용 가능') + '</div></div></div></div>';
  };
  function playBack() { return PLAY.from || H('rig', PLAY.id, 'cue'); }
  function playStep(d) {
    var r = RIG[PLAY.id]; if (!r) return;
    var n = perfOf(r).sections.length, j = PLAY.i + d;
    if (j < 0 || j >= n) return;
    PLAY.i = j; route();
  }
  function wakeNote(on) { var w = $('#wake'); if (w) { w.textContent = on ? '화면 켜짐 유지' : '자동 잠금 주의'; w.title = on ? '' : '화면 켜짐 유지 불가 · 설정 > 디스플레이 > 자동 잠금 연장'; } }
  function startPlay() {
    beatRun(); // every redraw: a new song or tempo restarts the beat, the same one keeps its phase
    if (PLAY.wl) { wakeNote(true); return; }
    if (PLAY.wlp) return; // a request is on its way
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        var tok = PLAY.wlt = (PLAY.wlt || 0) + 1; PLAY.wlp = true;
        navigator.wakeLock.request('screen').then(function (lock) {
          // an older answer neither clears the newer request's wait nor keeps its lock
          if (tok === PLAY.wlt) PLAY.wlp = false;
          if (tok !== PLAY.wlt || !document.body.classList.contains('playing')) { try { lock.release(); } catch (e) { /* gone */ } return; }
          PLAY.wl = lock; wakeNote(true);
          if (lock.addEventListener) lock.addEventListener('release', function () { if (PLAY.wl === lock) { PLAY.wl = null; wakeNote(false); } });
        }, function () { if (tok === PLAY.wlt) { PLAY.wlp = false; wakeNote(false); } });
      } else wakeNote(false);
    } catch (e) { PLAY.wlp = false; wakeNote(false); }
  }
  function stopPlay() {
    PLAY.fsn = false; // the one-time switch-settings note (fsNoteDue) ends with this stage visit
    PLAY.wlt = (PLAY.wlt || 0) + 1; PLAY.wlp = false;
    if (PLAY.wl) { var l = PLAY.wl; PLAY.wl = null; try { l.release(); } catch (e) { /* gone */ } }
    clearInterval(PLAY.bt); PLAY.bt = null; PLAY.bk = '';
  }
  // force: the 박자 button. Otherwise only a different song or tempo restarts the interval.
  function beatRun(force) {
    var r = RIG[PLAY.id], bpm = r && PLAY.beat && !RM.matches ? (REC.bpm[r.id] || (r.perform || {}).bpm || (r.tempo && r.tempo.bpm)) : 0, k = bpm ? r.id + ':' + bpm : '';
    if (!force && k === (PLAY.bk || '') && (PLAY.bt || !k)) return;
    clearInterval(PLAY.bt); PLAY.bt = null; PLAY.bk = k;
    if (!k) return;
    PLAY.bt = setInterval(function () { var b = $('#beat'); if (!b) return; b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 90); }, 60000 / bpm);
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && document.body.classList.contains('playing') && !PLAY.wl) startPlay(); });
  document.addEventListener('keydown', function (e) {
    if (!document.body.classList.contains('playing') || $('#sheet').classList.contains('open')) return;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button,a,input,select,textarea')) return;
    if (e.target.closest && e.target.closest('input,select,textarea,[contenteditable]')) return; // the field gets its keys
    // a held pedal or key repeats: one step per press (a quick second press still steps again)
    if (e.repeat && ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'ArrowLeft', 'ArrowUp', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); return; }
    // page-turner pedals send keys: AirTurn/PEDpro default Up/Down arrows, Coda Left/Right, presentation mode PageUp/PageDown
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); playStep(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); playStep(-1); }
    else if (e.key === 'Escape' && PLAY.id) nav(playBack());
  });

  // ------------------------------------------------------------ tab practice (#tab, #tab--ID) — v0.6.0
  // The player's own files: a transcription (zip or JSON, format of the user's transcriptions:
  // tracks.<Lead|Rhythm>[].events[{duration_eighths, notes[{string, fret}], palm_mute, bend, tie, harmonic…}],
  // tempo_bpm, time_signature, original_audio_review.grid_origin_seconds_approx) and a song or backing-track file.
  // Both stay in this browser (IndexedDB); nothing goes to the repository or the internet. The cursor follows the
  // audio clock, or an internal clock (with a click and a plucked tab sound) when there is no audio.
  var TP = { rig: null, st: 'idle', data: null, file: '', aname: '', aurl: '', track: '', speed: 1, loop: null, off: 0, on: false, t: 0, s0: 0, raf: 0, bar: -1, beat: -1, ev: -1, click: true, pluck: false, follow: true, count: true, std: false, pre: 0, q: [], wl: null, msg: '', mem: {}, xml: '', at: null, atReady: false };
  var TPPREF = ['click', 'pluck', 'follow', 'count', 'std', 'plain'];
  try { var tpp = JSON.parse(localStorage.getItem('flexrig.tp') || '{}'); TPPREF.forEach(function (k) { if (typeof tpp[k] === 'boolean') TP[k] = tpp[k]; }); } catch (e) { /* defaults */ }
  function tpSavePref() { try { var o = {}; TPPREF.forEach(function (k) { o[k] = TP[k]; }); localStorage.setItem('flexrig.tp', JSON.stringify(o)); } catch (e) { /* this viewer only */ } }
  var TPOPEN = [64, 59, 55, 50, 45, 40];
  // the transcription's own tuning_high_to_low_midi (six or more open strings, MIDI 20-90), else null
  function tpFileTuning() {
    var t = TP.data && TP.data.tuning_high_to_low_midi;
    return Array.isArray(t) && t.length >= 6 && t.every(function (x) { return x >= 20 && x <= 90; }) ? t.map(Number) : null;
  }
  // open strings high to low (MIDI): transcription field, else the rig's tuning text
  function tpTuning() {
    var t = tpFileTuning();
    if (t) return t;
    var r = RIG[TP.rig] || {}, s2 = String(r.tuning || ''), o = TPOPEN.slice();
    if (/6번 현만 C/.test(s2)) o[5] = 36;
    else if (/drop\s*c/i.test(s2)) o = [62, 57, 53, 48, 43, 36];
    else if (/drop\s*d/i.test(s2)) o[5] = 38;
    if (/반음 내림|half/i.test(s2)) o = o.map(function (x) { return x - 1; });
    else if (/한 음 내림|whole step/i.test(s2)) o = o.map(function (x) { return x - 2; });
    return o;
  }
  function fdb(cb) {
    if (fdb.db !== undefined) return cb(fdb.db);
    var rq = null;
    try { rq = window.indexedDB ? indexedDB.open('flexrig-files', 1) : null; } catch (e) { rq = null; }
    if (!rq) { fdb.db = null; return cb(null); }
    rq.onupgradeneeded = function () { rq.result.createObjectStore('f'); };
    rq.onsuccess = function () { fdb.db = rq.result; cb(fdb.db); };
    rq.onerror = function () { fdb.db = null; cb(null); };
  }
  function fdbGet(k, cb) {
    if (TP.mem.hasOwnProperty(k)) return cb(TP.mem[k]);
    fdb(function (db) {
      if (!db) return cb(null);
      try { var q = db.transaction('f').objectStore('f').get(k); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; } catch (e) { cb(null); }
    });
  }
  // kv: { key: value | null } written in one transaction, so a pair (a zip's JSON and MusicXML) is stored together or not at all
  function fdbPut(kv, cb) {
    var ks = Object.keys(kv);
    ks.forEach(function (k) { TP.mem[k] = kv[k]; });
    fdb(function (db) {
      var tx = null, said = false;
      function fin(ok) { if (!said) { said = true; if (ok && ks.some(function (k) { return kv[k] && tabFile(k); })) ownTab(); if (cb) cb(ok); } }
      if (!db) return fin(false);
      try {
        tx = db.transaction('f', 'readwrite');
        var s = tx.objectStore('f');
        tx.oncomplete = function () { fin(true); }; tx.onerror = function () { fin(false); }; tx.onabort = function () { fin(false); };
        ks.forEach(function (k) { if (kv[k] === null) s['delete'](k); else s.put(kv[k], k); });
      } catch (e) {
        // a value the store refuses (DataCloneError, quota) throws here: drop the keys queued before it as well
        if (tx) { try { tx.abort(); } catch (x) { /* already over */ } }
        fin(false);
      }
    });
  }
  // v0.31.0: a song's transcription, score or sound file stored here is a record of this phone (ownRec)
  function tabFile(k) { var m = /^(.+):(json|audio|xml)$/.exec(k); return !!m && RIG.hasOwnProperty(m[1]); }
  function ownTab() { TABKEPT = true; if (general()) saveRec(); }
  // files stored before v0.31.0: read once, on a phone just taken for one without records
  function tabKept() {
    fdb(function (db) {
      if (!db) return;
      try {
        var q = db.transaction('f').objectStore('f').getAllKeys();
        q.onsuccess = function () {
          if (!q.result.some(function (k) { return tabFile(String(k)); }) || !general()) return;
          TABKEPT = true; REC.ui.gen = '0'; saveRec(); redraw(); // '0' before it saves: made by v0.30.0, whose example song stays (genRule)
        };
      } catch (e) { /* no list of keys: a first record tells later */ }
    });
  }
  function fdbSet(k, v, cb) { var o = {}; o[k] = v; fdbPut(o, cb); }
  function tpKv(id, o) { var r = {}; Object.keys(o).forEach(function (k) { r[id + ':' + k] = o[k]; }); return r; }
  // save and tell the user when this browser could not keep it (it still works until the page is closed)
  function fdbSave(k, v, fail) { var o = {}; o[k] = v; fdbSaveAll(o, fail); }
  var TP_NOSTORE = '이 브라우저에 저장하지 못함: 이번 화면에서만 사용 (개인정보 보호 모드·저장 공간 확인)';
  function fdbSaveAll(kv, fail) {
    var ks = Object.keys(kv).join();
    fdbPut(kv, function (ok) {
      if (ok && TP.saveFailK === ks) { TP.saveFail = ''; TP.saveFailK = ''; TP.keepMsg = ''; } // the same data stored on a later try
      if (ok || Object.keys(kv).every(function (k) { return kv[k] === null; })) return;
      var msg = TP_NOSTORE;
      if (fail) return fail(msg);
      var id = Object.keys(kv)[0].split(':')[0];
      TP.saveFail = id; TP.saveFailK = ks; // the next tpLoad of that song says it again (it may run right after this and clear TP.msg)
      if (TP.rig !== id) return; // another song is open: told when this one is opened again
      TP.msg = msg; TP.keepMsg = msg;
      var m = document.getElementById('tpmsg'); if (m) m.textContent = TP.msg;
    });
  }
  // the JSON inside a transcription zip (stored or deflated entries; deflate needs DecompressionStream)
  // The file list is read only inside the file: every record and name within the central directory, at most 2000
  // entries; a broken list throws a message (tpFile shows it and keeps the loaded tab), not a RangeError.
  function zipEntries(buf) {
    var v = new DataView(buf), n = buf.byteLength, end = -1, i, p, q, cnt, ce, out = [], dec = new TextDecoder(), bad = 'zip이 손상됨 (파일 목록)';
    for (i = n - 22; i >= Math.max(0, n - 65558); i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break; }
    if (end < 0) return null;
    cnt = v.getUint16(end + 10, true); p = v.getUint32(end + 16, true); ce = p + v.getUint32(end + 12, true);
    if (cnt > 2000) throw new Error('zip 안 파일이 너무 많음: ' + cnt + '개 (최대 2000개)');
    if (ce > end) throw new Error(bad);
    for (i = 0; i < cnt; i++) {
      if (p + 46 > ce || v.getUint32(p, true) !== 0x02014b50) throw new Error(bad);
      var nl = v.getUint16(p + 28, true);
      q = p + 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
      if (q > ce) throw new Error(bad);
      out.push({ path: dec.decode(new Uint8Array(buf, p + 46, nl)), fl: v.getUint16(p + 8, true), meth: v.getUint16(p + 10, true), csz: v.getUint32(p + 20, true), usz: v.getUint32(p + 24, true), lo: v.getUint32(p + 42, true) });
      p = q;
    }
    out.forEach(function (e) { e.name = e.path.split('/').pop(); });
    return out;
  }
  // One entry as text: its local header and data inside the file, not encrypted, stored or deflated, at most 20 MB
  // unpacked (the size it declares, then the bytes as they come out, so a small entry that unpacks huge stops there).
  // what: the entry's kind in the advice ('JSON' for the transcription, 'MusicXML' for the score next to it).
  function zipRead(buf, e, cb, what) {
    var v = new DataView(buf), n = buf.byteLength, lo = e.lo, MAX = 20 * 1048576, a, raw, rd, parts = [], got = 0, said = false;
    var big = 'zip 안 파일이 너무 큼: ' + e.name + ' (풀면 20 MB 넘음)', bad = 'zip이 손상됨 (' + e.name + ')', alone = ': 안의 ' + (what || 'JSON') + '만 넣기';
    function fin(t, err) { if (!said) { said = true; cb(t, err); } }
    if (lo + 30 > n || v.getUint32(lo, true) !== 0x04034b50) return cb(null, bad);
    a = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    if (a + e.csz > n) return cb(null, bad);
    if (e.fl & 1) return cb(null, '암호가 걸린 zip' + alone);
    if (e.meth !== 0 && e.meth !== 8) return cb(null, '지원하지 않는 zip 압축 방식 (' + e.meth + ')' + alone);
    if (e.usz > MAX || (e.meth === 0 && e.csz > MAX)) return cb(null, big);
    raw = new Uint8Array(buf, a, e.csz);
    if (e.meth === 0) return cb(new TextDecoder().decode(raw), null);
    if (typeof DecompressionStream === 'undefined') return cb(null, '이 브라우저는 zip을 풀지 못함' + alone);
    rd = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    function step(r) {
      if (r.done) {
        var all = new Uint8Array(got), o = 0;
        parts.forEach(function (c) { all.set(c, o); o += c.length; });
        return fin(new TextDecoder().decode(all), null);
      }
      got += r.value.length;
      if (got > MAX) { try { rd.cancel().then(null, function () { /* stopped */ }); } catch (x) { /* stopped */ } return fin(null, big); }
      parts.push(r.value);
      return rd.read().then(step);
    }
    rd.read().then(step).then(null, function () { fin(null, 'zip 풀기 실패' + alone); });
  }
  // the biggest transcription JSON (not review/evidence files) and the biggest MusicXML (the full score holds both parts)
  function zipPick(list, re, skip) { return list.filter(function (e) { return re.test(e.path) && !(skip && skip.test(e.path)); }).sort(function (a, b) { return b.csz - a.csz; })[0] || null; }
  // A file that breaks the checker itself is reported like any other format error (no exception, old tab kept).
  function tpCheck(d) { try { return tpCheck0(d); } catch (e) { return { err: '형식을 읽지 못함 (' + (e && e.message || e) + ')' }; } }
  // Limits for a phone tab viewer, checked before anything is drawn or stored: tracks, bars a track, events a bar,
  // notes an event, events in all, note length and chord offset in eighths, beats a bar. Numbers may come as text
  // ("2"), never as Infinity, NaN, a boolean, a list or an object. Tempo 20-400 (text becomes a number, with a note);
  // meter: whole beats 1-32 over 1, 2, 4, 8 or 16; tuning, when given: six or seven whole MIDI notes 20-90. Strings:
  // the six lines the simple tab draws, a seventh only with its open string in tuning_high_to_low_midi.
  function tpCheck0(d) {
    var L = { trk: 16, bar: 3000, ev: 256, note: 12, all: 200000, du: 64, beat: 32 };
    function num(v, lo, hi) { return (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && isFinite(Number(v)) && Number(v) >= lo && Number(v) <= hi; }
    function whole(v, lo, hi) { return num(v, lo, hi) && Math.floor(Number(v)) === Number(v); }
    function show(v) { var s = JSON.stringify(v); s = s === undefined ? String(v) : s; return s.length > 24 ? s.slice(0, 24) + '…' : s; }
    function blank(v) { return v === undefined || v === null; }
    var err = '', warn = [], ks = tpTracks(d), ts = d && d.time_signature, all = 0;
    if (!ks.length) return { err: '마디(tracks)가 없는 JSON' };
    if (ks.length > L.trk) return { err: '트랙이 너무 많음: ' + ks.length + '개 (최대 ' + L.trk + '개)' };
    if (d.tempo_bpm !== undefined) {
      if (!num(d.tempo_bpm, 20, 400)) return { err: 'tempo_bpm은 20~400 숫자: ' + show(d.tempo_bpm) };
      if (typeof d.tempo_bpm === 'string') { d.tempo_bpm = Number(d.tempo_bpm); warn.push('tempo_bpm 글자 → 숫자'); }
    }
    if (ts !== undefined && !(Array.isArray(ts) && ts.length === 2 && whole(ts[0], 1, L.beat) && whole(ts[1], 1, 16) && [1, 2, 4, 8, 16].indexOf(Number(ts[1])) >= 0)) return { err: 'time_signature 형식 오류: ' + show(ts) };
    var oa = d.original_audio_review, org = oa && typeof oa === 'object' ? oa.grid_origin_seconds_approx : undefined;
    if (!blank(org) && org !== '' && !num(org, -3600, 3600)) return { err: '음원 시작 위치(grid_origin_seconds_approx) 오류: ' + show(org) };
    var tu = d.tuning_high_to_low_midi;
    if (!blank(tu) && !(Array.isArray(tu) && (tu.length === 6 || tu.length === 7) && tu.every(function (x) { return whole(x, 20, 90); }))) return { err: 'tuning_high_to_low_midi는 6 또는 7개 정수(20~90): ' + show(tu) };
    var ns = Array.isArray(tu) && tu.length === 7 ? 7 : 6;
    var e8 = ts ? ts[0] * 8 / ts[1] : 8, n0 = d.tracks[ks[0]].length, odd = [];
    // v0.24.1: a grid origin that puts the whole song before 0 s cannot be played (the song ends before the audio starts)
    var bs = 60 / (Number(d.tempo_bpm) || 120) * (ts ? ts[0] * 4 / ts[1] : 4), len = n0 * bs;
    var orgBad = !blank(org) && org !== '' && Number(org) < 0 && Number(org) + len <= 0;
    ks.forEach(function (k) {
      if (err) return;
      if (d.tracks[k].length > L.bar) { err = k + ' 마디가 너무 많음: ' + d.tracks[k].length + '개 (최대 ' + L.bar + '개)'; return; }
      if (d.tracks[k].length !== n0) warn.push(k + ' 마디 수 ' + d.tracks[k].length + ' (첫 트랙 ' + n0 + ')');
      d.tracks[k].forEach(function (m, i) {
        if (err) return;
        if (!m || typeof m !== 'object' || !Array.isArray(m.events)) { err = k + ' ' + (i + 1) + '번째 마디에 events 없음'; return; }
        // bar number: a whole number or a short label of letters and digits ("12a"), shown as text
        var mn = m.measure, no = blank(mn) || mn === '' ? i + 1 : mn, at0 = k + ' ' + (i + 1) + '번째 마디';
        if (!(no === i + 1 || (typeof mn === 'number' && mn >= 0 && mn <= 9999 && Math.floor(mn) === mn) || (typeof mn === 'string' && /^[0-9A-Za-z]{1,6}$/.test(mn)))) { err = at0 + ': 마디 번호(measure) ' + show(mn); return; }
        if (m.events.length > L.ev) { err = at0 + ': 이벤트가 너무 많음 (' + m.events.length + '개, 최대 ' + L.ev + '개)'; return; }
        all += m.events.length;
        if (all > L.all) { err = '이벤트가 너무 많음 (전체 ' + L.all + '개 넘음)'; return; }
        if (!blank(m.section) && !((typeof m.section === 'string' || typeof m.section === 'number') && String(m.section).length <= 200)) { err = at0 + ': 구간 이름(section) ' + show(m.section); return; }
        if (!blank(m.chords)) {
          if (!Array.isArray(m.chords)) { err = at0 + ': chords가 목록 [ ]이 아님'; return; }
          if (m.chords.length > L.ev) { err = at0 + ': 코드(chords)가 너무 많음 (' + m.chords.length + '개, 최대 ' + L.ev + '개)'; return; }
          m.chords.forEach(function (c) {
            if (err) return;
            var okc = c && typeof c === 'object' && !Array.isArray(c) && (blank(c.label) || ((typeof c.label === 'string' || typeof c.label === 'number') && String(c.label).length <= 40)) && (blank(c.offset_eighths) || num(c.offset_eighths, 0, L.du));
            if (!okc) err = at0 + ': 코드(chords) ' + show(c);
          });
          if (err) return;
        }
        var sum = 0;
        m.events.forEach(function (e, j) {
          if (err) return;
          var at = k + ' ' + no + '마디 ' + (j + 1) + '번째';
          if (!e || typeof e !== 'object' || Array.isArray(e)) { err = at + ': 이벤트가 { } 형식이 아님'; return; }
          var du = Number(e.duration_eighths);
          if (!num(e.duration_eighths, 0, L.du) || !(du > 0)) { err = at + ': 음 길이(duration_eighths) ' + show(e.duration_eighths) + ' (0 초과 ' + L.du + ' 이하)'; return; }
          sum += du;
          if (e.notes !== undefined && e.notes !== null && !Array.isArray(e.notes)) { err = at + ': notes가 목록 [ ]이 아님'; return; }
          if ((e.notes || []).length > L.note) { err = at + ': 음이 너무 많음 (' + e.notes.length + '개, 최대 ' + L.note + '개)'; return; }
          (e.notes || []).forEach(function (n) {
            if (err) return;
            if (!n || typeof n !== 'object') { err = at + ': notes 안의 음이 { } 형식이 아님'; return; }
            if (!(typeof n.string === 'number' && n.string >= 1 && n.string <= ns && Math.floor(n.string) === n.string)) { err = at + ': 줄 번호(string) ' + show(n.string) + (n.string === 7 ? ' (7줄 튜닝 tuning_high_to_low_midi 7개 없음)' : ''); return; }
            var fr = n.fret, okf = typeof fr === 'number' ? fr >= 0 && fr <= 30 && Math.floor(fr) === fr : (typeof fr === 'string' && (/^[xX]$/.test(fr) || (/^\d{1,2}$/.test(fr) && Number(fr) <= 30)));
            if (!okf) err = at + ': 프렛(fret) ' + show(fr);
          });
        });
        if (!err && Math.abs(sum - e8) > 0.01 && odd.indexOf(no) < 0) odd.push(no);
      });
    });
    if (odd.length) warn.push('박자 합이 맞지 않는 마디 ' + odd.length + '개 (예: ' + odd.slice(0, 4).join(', ') + ')');
    // bar start times (measure_start_seconds, else start_sec on the first track's bars), when every bar has one: a first
    // bar before -10 s, a bar outside 0.2-30 s (going back included) or a last bar ending by 0 s (the player starts at 0 s)
    // is not used: tpTL plays on the tempo grid, one note here, the file still loads (rubato and a pickup bar stay inside)
    var ms = Array.isArray(d.measure_start_seconds) ? d.measure_start_seconds : null, tl = [], tw = '', ti;
    if (!err) d.tracks[ks[0]].forEach(function (m, i) { var x = ms ? ms[i] : m && m.start_sec; tl.push(num(x, -Infinity, Infinity) ? Number(x) : NaN); });
    // v0.25.0 (GPT review v0.4.0 T14): times for some bars only ([0, null], or a list shorter than the bars) fell back to
    // the tempo grid without a word; T13: a first bar after an hour (700000 s, the grid origin's own limit) was used
    var tn = tl.filter(isFinite).length;
    if (tl.length > 1 && tn && tn < tl.length) warn.push('마디별 시각을 쓰지 않음 (' + tl.length + '마디 가운데 ' + (tl.length - tn) + '마디 시각 없음) · 고정 템포로 재생');
    // v0.25.1 (GPT review v0.5.0 X05, X06): a list with no time in it ([null, null]) fell back to the tempo grid without a
    // word, and times past the last bar were dropped without one; a file without the list says neither
    if (!err && ms && !tn) warn.push('마디별 시각이 모두 비어 있음 · 고정 템포로 재생');
    if (!err && ms && ms.length > tl.length) warn.push('measure_start_seconds ' + ms.length + '개 · 마디 ' + tl.length + '개보다 많아 앞 ' + tl.length + '개만 씀');
    if (tl.length > 1 && tl.every(isFinite)) {
      if (tl[0] < -10) tw = '첫 마디 시작 ' + Math.round(tl[0] * 100) / 100 + '초, -10초보다 앞';
      else if (tl[0] > 3600) tw = '첫 마디 시작 ' + Math.round(tl[0] * 100) / 100 + '초, 3600초(1시간)보다 뒤';
      // the first bar may be a short pickup (one 16th at 120 BPM is 0.125 s): over 0.01 s
      for (ti = 1; !tw && ti < tl.length; ti++) if (!(tl[ti] - tl[ti - 1] >= (ti === 1 ? 0.01 : 0.2) && tl[ti] - tl[ti - 1] <= 30)) tw = ti + '번째 마디 길이 ' + Math.round((tl[ti] - tl[ti - 1]) * 100) / 100 + '초, ' + (ti === 1 ? '0.01' : '0.2') + '~30초 밖';
      ti = tl.length - 1;
      if (!tw && !(2 * tl[ti] - tl[ti - 1] > 0)) tw = '마지막 마디가 ' + Math.round((2 * tl[ti] - tl[ti - 1]) * 100) / 100 + '초에 끝남, 0초보다 앞';
      if (tw) warn.push('마디별 시각을 쓰지 않음 (' + tw + ') · 고정 템포로 재생');
    }
    // the grid origin is read only on the tempo grid: a usable bar timeline makes it unused
    if (!err && orgBad && !(tl.length > 1 && tl.every(isFinite) && !tw)) return { err: '음원 시작 위치가 곡 끝보다 앞: ' + show(org) + '초 (곡 ' + Math.round(len) + '초)' };
    return { err: err, warn: warn };
  }
  // MusicXML belongs to this JSON? part count, bar count of the first part, version in the file names, then the notes
  // in each bar of the part matched to each track (tpPartOf's rule, below): a score whose bars mostly hold another
  // number of notes is another song or arrangement. Bars of the same count with other notes are named once the
  // score is drawn (tpAtColor). <measure-numbering>, <measure-style>, <note-size> are not bars or notes. Counted like the
  // JSON's notes: each chord note (<chord/>) once, rests aside, and one staff only (staff 1, or notes without <staff>),
  // since a notation + TAB part (<staves>2</staves>) writes every note once on each staff; tpAtColor reads the TAB staff
  // (tpAtStaff), which holds the same notes.
  // v0.25.1 (GPT review v0.5.0 X01-X03): one matching for the bar check and the notes check. Declared ids that repeat are
  // refused; tracks take parts one to one (the same name, then a name holding the track's, then the part in the same
  // place, then the first one left), so one part named 'lead rhythm' no longer stands for both tracks; a <part> without
  // an id is placed by its place (a timewise file: its place in the bar) and its bars are counted like the others
  function tpXmlFits(xml, d, jname, xname) {
    var ks = tpTracks(d), parts = (xml.match(/<score-part\b/g) || []).length, a = xml.search(/<part[\s>]/), b = xml.indexOf('</part>', a);
    var bars = a >= 0 ? (xml.slice(a, b > 0 ? b : undefined).match(/<measure[\s>]/g) || []).length : 0, n = d.tracks[ks[0]].length;
    var vj = /v?(\d+\.\d+\.\d+)/.exec(jname || ''), vx = /v?(\d+\.\d+\.\d+)/.exec(xname || '');
    if (vj && vx && vj[1] !== vx[1]) return '파일 버전이 다름 (JSON ' + vj[1] + ', 악보 ' + vx[1] + ')';
    if (bars && bars !== n) return '마디 수가 다름 (JSON ' + n + ', 악보 ' + bars + ')';
    if (parts < ks.length) return '악보에 파트가 모자람 (JSON ' + ks.length + ', 악보 ' + parts + ')';
    var idOf = function (t) { return (/\bid\s*=\s*["']([^"']*)["']/.exec(t) || [])[1]; }, list = [], mm, dif = 0, tot = 0, own = {}, nb = 0;
    // the list: each <score-part>'s id and name, in order
    xml.split(/<score-part\b/).slice(1).forEach(function (t) {
      var nm = /<part-name[^>]*>([^<]*)<\/part-name>/.exec(t.split(/<\/score-part>/)[0]);
      list.push({ id: idOf(t.slice(0, t.indexOf('>'))), name: nm ? nm[1].toLowerCase() : '' });
    });
    var twice = list.map(function (p) { return p.id; }).filter(function (x, xi, A) { return x !== undefined && A.indexOf(x) !== xi && A.indexOf(x, A.indexOf(x) + 1) === xi; });
    if (twice.length) return '악보 파트 ID가 겹침 (' + twice.slice(0, 3).join(', ') + ')';
    // T07: a part named in <part-list> needs a body of its own: a <part> with bars or notes (by id: a score-timewise file
    // writes one <part> a part in every bar)
    // v0.25.2 (GPT review v0.6.0 X1): a score-partwise file gives each part one body (two bodies of one id had their bars
    // added up and passed); a timewise file gives each part one <part> in every bar, so there only the same id twice in
    // one bar is refused
    var tw = /<score-timewise\b/.test(xml), pbar = [], pbody = [], extra = [], pr = /<part(?=[\s>])([^>]*)>([\s\S]*?)<\/part>/g, bi = 0, dup = [];
    (tw ? xml.split(/<measure[\s>]/).slice(1) : [xml]).forEach(function (chunk) {
      var j = 0, q, seen = {};
      pr.lastIndex = 0;
      while ((q = pr.exec(chunk))) {
        var pid = idOf(q[1]), pk = 'p' + (pid === undefined ? '#' + bi : pid), li = -1, x;
        bi++;
        if (pid !== undefined) { if (seen[pk] && dup.indexOf(pid) < 0) dup.push(pid); seen[pk] = 1; }
        if (/<(measure|note)[\s>]/.test(q[2]) && !own[pk]) { own[pk] = 1; nb++; }
        if (pid === undefined) li = j < list.length ? j : -1;
        else for (x = 0; x < list.length; x++) if (list[x].id === pid) { li = x; break; }
        j++;
        if (li < 0) { x = pid === undefined ? '(ID 없음)' : pid; if (extra.indexOf(x) < 0) extra.push(x); continue; }
        pbar[li] = (pbar[li] || 0) + (tw ? 1 : (q[2].match(/<measure[\s>]/g) || []).length);
        if (!tw) pbody[li] = (pbody[li] || '') + q[2];
      }
    });
    if (dup.length) return '악보 파트 본문이 겹침 (' + dup.slice(0, 3).join(', ') + ')';
    if (nb < ks.length) return '악보에 파트 본문이 모자람 (JSON ' + ks.length + ', 악보 ' + nb + ')';
    // tracks to parts, one to one (tpPartOf keeps the same rule for the drawn score)
    var tk = ks.map(function () { return -1; }), took = [];
    [function (nm, kl) { return nm === kl; }, function (nm, kl) { return !!kl && nm.indexOf(kl) >= 0; }, function (nm, kl, i, ki) { return i === ki; }, function () { return true; }].forEach(function (test) {
      ks.forEach(function (k, ki) {
        for (var i = 0; tk[ki] < 0 && i < list.length; i++) if (took.indexOf(i) < 0 && test(list[i].name, k.toLowerCase(), i, ki)) { tk[ki] = i; took.push(i); }
      });
    });
    // v0.25.0 (GPT review v0.4.0 T11): each part matched to a track has a body of its own (a body 'notRhythm' for the
    // declared 'rhythm' passed); only the parts matched to a track need one (a declared third part no track uses drew in
    // v0.24.1). T12: and at least the track's bars, not only the first part (a part may hold more bars than its track);
    // a partwise body holds its bars, a timewise file writes one <part> a bar
    var nobody = tk.filter(function (i) { return pbar[i] === undefined; }).map(function (i) { return list[i].id !== undefined ? list[i].id : (i + 1) + '번째 파트'; });
    if (nobody.length) return '악보 파트 ID가 맞지 않음 (목록 ' + nobody.slice(0, 3).join(', ') + '에 본문 없음' + (extra.length ? ' · 본문 ' + extra.slice(0, 3).join(', ') : '') + ')';
    for (var ki = 0; ki < ks.length; ki++) if (pbar[tk[ki]] < d.tracks[ks[ki]].length) return '마디 수가 다름 (' + ks[ki] + ': JSON ' + d.tracks[ks[ki]].length + ', 악보 ' + pbar[tk[ki]] + ')';
    ks.forEach(function (k, ki) {
      var body = pbody[tk[ki]];
      if (!body) return;
      body.split(/<measure[\s>]/).slice(1).forEach(function (bx, mi) {
        var m = d.tracks[k][mi], nj = 0, nx = (bx.match(/<note[\s>][\s\S]*?<\/note>/g) || []).filter(function (x) { var sf = /<staff>\s*(\d+)\s*<\/staff>/.exec(x); return !/<rest[\s>\/]/.test(x) && (!sf || Number(sf[1]) === 1); }).length;
        if (!m) return;
        (m.events || []).forEach(function (e) { nj += ((e && e.notes) || []).length; });
        if (nx || nj) { tot++; if (nx !== nj) dif++; }
      });
    });
    if (dif * 2 > tot) return '마디별 음 수가 다름 (' + dif + '/' + tot + '마디)';
    return '';
  }
  // the parts (names from <part-name>, or alphaTab's track names, in list order) the tracks take, one to one: the same
  // name, then a name holding the track's, then the part in the same place, then the first one left; tpXmlFits keeps
  // the same rule inside (the review harnesses copy it alone). v0.25.1 (GPT review v0.5.0 X02)
  function tpPartOf(names, ks) {
    var tk = ks.map(function () { return -1; }), took = [];
    [function (nm, kl) { return nm === kl; }, function (nm, kl) { return !!kl && nm.indexOf(kl) >= 0; }, function (nm, kl, i, ki) { return i === ki; }, function () { return true; }].forEach(function (test) {
      ks.forEach(function (k, ki) {
        for (var i = 0; tk[ki] < 0 && i < names.length; i++) if (took.indexOf(i) < 0 && test(names[i], String(k).toLowerCase(), i, ki)) { tk[ki] = i; took.push(i); }
      });
    });
    return tk;
  }
  // a chord line: flats and sharps in the text face (the condensed face has none), bar lines light
  function chordHtml(c) {
    var L = esc(c).split(/\s*\|\s*/);
    return L.map(function (x, i) { x = x.replace(/[♭♯]/g, function (a) { return '<span class="flat">' + a + '</span>'; }); return L.length < 2 ? x : '<span class="cb1">' + x + (i < L.length - 1 ? ' <span class="cbar">|</span>' : '') + '</span>'; }).join(' ');
  }
  function tpHeld(e, n) {
    if (e.continuation) return true;
    if (Array.isArray(e.tie_in_strings) && n && e.tie_in_strings.indexOf(n.string) >= 0) return true;
    return !!e.tie && e.tie !== 'start' && !Array.isArray(e.tie_in_strings);
  }
  function tpTracks(d) { return Object.keys((d && d.tracks) || {}).filter(function (k) { return Array.isArray(d.tracks[k]) && d.tracks[k].length; }); }
  function tpInfo() {
    var d = TP.data, ts = d.time_signature || [4, 4], bpm = Number(d.tempo_bpm) || 120;
    return { bpm: bpm, ts: ts, e8: ts[0] * 8 / ts[1], bar: 60 / bpm * ts[0] * 4 / ts[1], org: Number((d.original_audio_review || {}).grid_origin_seconds_approx || 0) };
  }
  // the bar timeline (measure_start_seconds, else start_sec on the first track's bars) when every bar has a time, the
  // first from -10 s, each bar 0.2-30 s long and the last ending after 0 s of the song file, offset included (a song
  // wholly before 0 s cannot be reached: the player starts at 0 s); else the tempo grid (tpCheck0 notes a timeline out
  // of these bounds, why the ones that depend on the song file)
  function tpTL() {
    var d = TP.data, info = tpInfo(), T = d.tracks[tpTracks(d)[0]] || [], n = T.length, st = [], i, arr = Array.isArray(d.measure_start_seconds) ? d.measure_start_seconds : null, ok = n > 1;
    // v0.25.0 (GPT review v0.4.0 T13): the song file's length, once known (TP.adur), is part of the choice, and so is the
    // offset (음원 맞춤, TP.off) that places the first bar in the song file (v0.25.0 review: moving it kept the old choice)
    var ad = TP.adur || 0, off = Number(TP.off) || 0, why = '';
    if (TP.tl && TP.tl.d === d && TP.tl.ad === ad && TP.tl.off === off) return TP.tl;
    for (i = 0; i < n; i++) {
      var x = arr ? arr[i] : T[i] && T[i].start_sec, v = typeof x === 'number' || (typeof x === 'string' && x.trim() !== '') ? Number(x) : NaN;
      // T13: a first bar after an hour (the grid origin's limit in tpCheck0) is not used either
      if (!isFinite(v) || (i ? !(v - st[i - 1] >= (i === 1 ? 0.01 : 0.2) && v - st[i - 1] <= 30) : v < -10 || v > 3600)) ok = false;
      st.push(v);
    }
    if (ok) st.push(st[n - 1] + (st[n - 1] - st[n - 2]));
    if (ok && !(st[n] > 0)) ok = false;
    // v0.25.1 (GPT review v0.5.0 X04): the offset may put the whole song before 0 s of the song file (bars 0~4 s, 음원
    // 맞춤 -5 s): the player starts at 0 s, so the tempo grid, with the reason
    else if (ok && !(st[n] + off > 0)) { ok = false; why = '마디별 시각을 쓰지 않음 (음원 맞춤 ' + off.toFixed(2) + '초로 끝 마디가 0초보다 앞) · 고정 템포로 재생'; }
    // a timeline that starts where the song file has already ended does not overlap it: the tempo grid, with the reason
    if (ok && ad > 0 && st[0] + off >= ad) { ok = false; why = '마디별 시각을 쓰지 않음 (첫 마디 ' + Math.round(st[0] * 10) / 10 + '초, 음원 길이 ' + Math.round(ad * 10) / 10 + '초보다 뒤) · 고정 템포로 재생'; }
    TP.tl = ok ? { d: d, ad: ad, off: off, st: st, n: n, src: 'timeline' } : { d: d, ad: ad, off: off, n: n, src: 'grid', org: info.org, bar: info.bar, why: why };
    return TP.tl;
  }
  function tpBarAt(t) {
    var L = tpTL();
    if (L.src === 'grid') return (t - L.org) / L.bar;
    var st = L.st, lo = 0, hi = L.n;
    if (t < st[0]) return (t - st[0]) / (st[1] - st[0]);
    if (t >= st[L.n]) return L.n + (t - st[L.n]) / (st[L.n] - st[L.n - 1]);
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (st[mid] <= t) lo = mid; else hi = mid; }
    return lo + (t - st[lo]) / (st[lo + 1] - st[lo]);
  }
  function tpTimeAt(b) {
    var L = tpTL();
    if (L.src === 'grid') return L.org + b * L.bar;
    var i = Math.max(0, Math.min(L.n - 1, Math.floor(b)));
    return L.st[i] + (b - i) * (L.st[i + 1] - L.st[i]);
  }
  function tpBarLen(b) { var i = Math.floor(b); return tpTimeAt(i + 1) - tpTimeAt(i); }
  // ---- the rig's song sections on the tab timeline (v0.11.0): which Scene, what to press next
  // kept while the transcription, the rig and the song's sections (name, Scene, bar range, what to press) stay the same:
  // an order edited on the rig page, or another switch setting, makes a new one. tpSceneLine works out the press from
  // the two Scenes, so P.secs needs only name and Scene
  function tpPerf() {
    var r = RIG[TP.rig];
    if (!r || !TP.data) return null;
    var secs = perfOf(r).sections, key = secs.map(function (x) { return [x.name, x.scene, x.sub || '', x.act].join('\u0001'); }).join('\u0002');
    if (TP.pf && TP.pf.d === TP.data && TP.pf.r === r && TP.pf.key === key) return TP.pf;
    var T = TP.data.tracks[tpTracks(TP.data)[0]], n = T.length, map = null, i;
    // 1) bar ranges written in the section notes ("1–8마디 · 0:01", or "m1~5 · 0:00" as LEMON's are), 2) the same number
    // of sections in order
    function ranges(L) { return L.map(function (x) { var m = /^[mM]?(\d+)\s*[–~-]\s*(\d+)/.exec(x.sub || ''); return m ? [Number(m[1]), Number(m[2])] : null; }); }
    var rng = ranges(secs);
    // v0.25.0 review: the score runs in the song's own order, so without a range on every section (MOTP, ASSASSIN,
    // HYSTERIA) the bars are matched to the rig's own sections (data/songs.json, else its Scenes), not to the order
    // edited on the rig page (리프 moved below 벌스 put 벌스 on MOTP's bars 3-4); the edited order stays the stage's
    if (!(secs.length && rng.every(Boolean))) {
      secs = (r.perform ? r.perform.sections : r.scenes.map(function (x) { return { name: x.name, scene: x.name }; })) || [];
      rng = ranges(secs);
    }
    if (secs.length && rng.every(Boolean)) {
      map = [];
      for (i = 0; i < n; i++) { var me = Number(T[i].measure) || i + 1, k = -1; rng.forEach(function (q, j) { if (me >= q[0] && me <= q[1]) k = j; }); map.push(k); }
    } else {
      var ts = tpSecs(T);
      if (secs.length && ts.length === secs.length) { map = []; ts.forEach(function (sx, k) { for (i = sx.a; i < sx.b; i++) map[i] = k; }); }
    }
    TP.pf = { d: TP.data, r: r, key: key, secs: secs, map: map };
    return TP.pf;
  }
  function tpSceneLine(mi) {
    var P = tpPerf();
    if (!P || !P.map) return '';
    var k = P.map[mi];
    if (k === undefined || k < 0) return '';
    var x = P.secs[k], j, nx = null, left = 0;
    for (j = mi + 1; j < P.map.length; j++) if (P.map[j] !== k && P.map[j] >= 0) { nx = P.secs[P.map[j]]; left = j - mi; break; }
    // v0.25.0 (GPT review v0.4.0 T15): the tab runs in score order, so what to press is worked out from this bar's Scene
    // to the next bar's, not taken from the play order (nx.act follows the order edited on the rig page, which may put
    // other Scenes next to each other: YOU with 프리코러스 and 후렴 1 swapped read 유지 at 8→9 and FS2 at 16→17)
    var act = nx ? switchAct(RIG[TP.rig], x.scene, nx.scene) : null, cue = act === null ? 'Bank 전환 불가' : act;
    if (nx && cue !== '유지' && cue.indexOf('→') < 0) cue += ' → ' + nx.scene;
    return '<span class="sc"><b>' + esc(x.scene) + '</b> <span class="mut">' + esc(x.name) + '</span></span>' +
      (nx ? '<span class="nx">' + left + '마디 뒤 ' + esc(nx.name) + ' · ' + esc(cue) + '</span>' : '<span class="nx">마지막 구간</span>');
  }
  // ---- timeline strip: waveform of the song file (decoded once, kept), or the bars alone
  function tpWaveLoad() {
    var id = TP.rig;
    TP.wave = null;
    if (!TP.aurl || !id) return;
    fdbGet(id + ':audio', function (a) {
      if (!a || !a.blob || TP.rig !== id) return;
      var sz = a.blob.size;
      fdbGet(id + ':wave', function (w) {
        if (TP.rig !== id) return;
        if (w && w.name === TP.aname && w.size === sz && w.peaks) { TP.wave = w; tpWaveDraw(); return; }
        var C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!C) return;
        var fr = new FileReader();
        fr.onload = function () {
          var oc = null;
          try { oc = new C(1, 1, 8000); } catch (e) { try { oc = new C(1, 1, 22050); } catch (e2) { return; } }
          function done(buf) {
            var d = buf.getChannelData(0), N = 600, step = Math.max(1, Math.floor(d.length / N)), pk = [], i, j, m;
            for (i = 0; i < N; i++) { m = 0; for (j = i * step; j < Math.min(d.length, (i + 1) * step); j += 4) m = Math.max(m, Math.abs(d[j])); pk.push(Math.round(m * 100) / 100); }
            var mx = Math.max.apply(null, pk) || 1, w2 = { name: TP.aname, size: sz, dur: buf.duration, peaks: pk.map(function (v) { return Math.round(v / mx * 100) / 100; }) };
            fdbSet(id + ':wave', w2);
            if (TP.rig === id) { TP.wave = w2; tpWaveDraw(); }
          }
          try { var pr = oc.decodeAudioData(fr.result, done, function () { /* not decodable: bars only */ }); if (pr && pr.then) pr.then(null, function () { /* same */ }); } catch (e) { /* bars only */ }
        };
        fr.readAsArrayBuffer(a.blob);
      });
    });
  }
  function tpWaveDur() { var T = TP.data.tracks[TP.track]; return TP.wave ? TP.wave.dur : tpTimeAt(T.length) + TP.off; }
  function tpWaveDraw() {
    var el = document.getElementById('tpwave');
    if (!el || !TP.data) return;
    var W = 600, Hh = 40, D = tpWaveDur(), T = TP.data.tracks[TP.track], h = '', off = TP.wave ? TP.off : 0;
    function X(t) { return Math.max(0, Math.min(W, (t + off) / D * W)).toFixed(1); }
    if (TP.wave) { h += '<path class="wv" d="' + TP.wave.peaks.map(function (p, i) { var a = Math.max(0.6, p * 17); return 'M' + i + ' ' + (20 - a).toFixed(1) + 'V' + (20 + a).toFixed(1); }).join('') + '"/>'; }
    else h += '<line class="wl" x1="0" x2="' + W + '" y1="20" y2="20"/>';
    tpSecs(T).forEach(function (sx) { h += '<line class="ws" x1="' + X(tpTimeAt(sx.a)) + '" x2="' + X(tpTimeAt(sx.a)) + '" y1="2" y2="38"/>'; });
    T.forEach(function (m, i) { if (m.review_required) h += '<rect class="wr" x="' + X(tpTimeAt(i)) + '" y="34" width="' + Math.max(2, X(tpTimeAt(i + 1)) - X(tpTimeAt(i))).toFixed(1) + '" height="5"/>'; });
    tpChecks().rows.forEach(function (r) {
      if (r.k !== TP.track || !(r.st === 'alt' || r.st === 'doubt' || (TP.rv || {})[r.key])) return;
      h += '<rect x="' + X(tpTimeAt(r.mi)) + '" y="0" width="' + Math.max(2, X(tpTimeAt(r.mi + 1)) - X(tpTimeAt(r.mi))).toFixed(1) + '" height="5" style="fill:' + tpCkColor(r.key, r.st) + '"/>';
    });
    if (TP.loop) h += '<rect class="wlp" x="' + X(tpTimeAt(TP.loop[0])) + '" y="0" width="' + Math.max(2, X(tpTimeAt(TP.loop[1])) - X(tpTimeAt(TP.loop[0]))).toFixed(1) + '" height="' + Hh + '"/>';
    h += '<line class="wp" id="tpwpos" x1="0" x2="0" y1="0" y2="' + Hh + '"/>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" aria-hidden="true">' + h + '</svg>';
    el.setAttribute('aria-label', TP.wave ? '음원 파형: 눌러서 그 자리로' : '마디 타임라인: 눌러서 그 자리로');
    tpWavePos(tpNow());
  }
  function tpWavePos(t) {
    var p = document.getElementById('tpwpos');
    if (!p || !TP.data) return;
    var x = Math.max(0, Math.min(600, (t + (TP.wave ? TP.off : 0)) / tpWaveDur() * 600)).toFixed(1);
    p.setAttribute('x1', x); p.setAttribute('x2', x);
  }
  // ---- transcription review (v0.13.0): StemSplitter tab_check marks each checked note with audio_check
  var CKST = { alt: ['대체 음 제안', '#ff8a3d'], doubt: ['의심', '#f3b23b'], weak: ['약함', '#b9a98a'], skip: ['제외', '#6d675e'], ok: ['확인', ''] };
  var RVD = { keep: ['채보 맞음', '#6fbf73'], fix: ['고칠 것', '#ff6b5e'], hold: ['보류', '#9aa7b8'] };
  var NN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  function mname(m) { return isFinite(m) ? NN[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1) : '?'; }
  function tpNum(v) { return v === null || v === undefined || v === '' ? NaN : Number(v); }
  function tpMno(m, mi) { return m.measure != null && m.measure !== '' ? m.measure : mi + 1; }
  function tpMidi(open, n) { var o = open[n.string - 1]; return o === undefined ? NaN : o + Number(n.fret); }
  function tpGap(v) { return isFinite(v) ? (v > 0 ? '+' : '') + v : '?'; }
  function tpChecks() {
    var d = TP.data;
    if (!d) return { rows: [], any: false };
    if (TP.ck && TP.ck.d === d) return TP.ck;
    var rows = [], open = tpTuning(), tool = '';
    tpTracks(d).forEach(function (k) {
      d.tracks[k].forEach(function (m, mi) {
        (m.events || []).forEach(function (e, ei) {
          (e.notes || []).forEach(function (n, ni) {
            var c = n.audio_check;
            if (!c) return;
            tool = tool || c.tool || '';
            rows.push({ k: k, mi: mi, m: tpMno(m, mi), ei: ei, ni: ni, s: n.string, f: n.fret, midi: tpMidi(open, n), st: c.status, alt: tpNum(c.alt_midi), gm: tpNum(c.gap_m_db), gs: tpNum(c.gap_s_db), src: c.source, tr: c.section_trust, sec: m.section, key: tpCkKey(k, mi, ei, ni) });
          });
        });
      });
    });
    TP.ck = { d: d, rows: rows, any: rows.length > 0, tool: tool };
    return TP.ck;
  }
  // a note's place: track, bar index (unique, unlike measure numbers), event, note
  function tpCkKey(k, mi, ei, ni) { return k + '|' + mi + '|' + ei + '|' + ni; }
  // decisions belong to a note: when the transcription changes (another string or fret there) they are dropped
  function tpRvPrune(id) {
    var d = TP.data, keep = {}, gone = 0;
    Object.keys(TP.rv || {}).forEach(function (key) {
      var p = key.split('|'), ni = Number(p.pop()), ei = Number(p.pop()), mi = Number(p.pop()), T = d.tracks[p.join('|')], v = TP.rv[key];
      var e = T && T[mi] && (T[mi].events || [])[ei], n = e && (e.notes || [])[ni];
      if (n && n.audio_check && v && v.s === n.string && String(v.f) === String(n.fret)) keep[key] = v; else gone++;
    });
    TP.rv = keep;
    if (gone) fdbSet(id + ':review', Object.keys(keep).length ? { d: keep } : null);
    return gone;
  }
  // colour of a note: the user's decision first, then the checker's status (ok / no check = none)
  function tpCkColor(key, st) { var d = (TP.rv || {})[key]; if (d && RVD[d.d]) return RVD[d.d][1]; return st && CKST[st] ? CKST[st][1] : ''; }
  function tpAltPos(midi, s0, f0) {
    var open = tpTuning(), out = [];
    open.forEach(function (o, i) { var f = midi - o; if (f >= 0 && f <= 22) out.push([i + 1, f]); });
    out.sort(function (a, b) { return (a[0] === s0 ? -1 : 0) - (b[0] === s0 ? -1 : 0) || Math.abs(a[1] - f0) - Math.abs(b[1] - f0); });
    return out.slice(0, 3);
  }
  function tpSecs(T) {
    var out = [];
    T.forEach(function (m, i) { var s = m.section || ''; if (!out.length || out[out.length - 1].name !== s) out.push({ name: s, a: i, b: i + 1 }); else out[out.length - 1].b = i + 1; });
    return out;
  }
  var TPKO = { 'Intro': '인트로', 'Verse': '벌스', 'Pre-Chorus': '프리코러스', 'Chorus': '후렴', 'Interlude': '간주', 'Solo': '솔로', 'Hook': '훅', 'Bridge': '브리지', 'Outro': '아웃트로' };
  function tpSecChips() {
    var ck = tpChecks(), all = ck.rows.filter(function (r) { return r.k === TP.track && (r.st === 'alt' || r.st === 'doubt'); }), nf = all.filter(function (r) { return !(TP.rv || {})[r.key]; }).length;
    return (ck.any ? '<button type="button" class="sbtn tp-rvchip" data-tp="review" aria-label="채보 검토: 결정 안 한 의심·제안 ' + nf + '개, 전체 ' + all.length + '개">검토 ' + nf + '</button>' : '') + tpSecs(TP.data.tracks[TP.track]).map(function (s, i) { return '<button type="button" class="sbtn" data-tp="sec" data-a="' + i + '" data-from="' + s.a + '" data-to="' + s.b + '">' + esc(tpSecName(s.name)) + '</button>'; }).join('');
  }
  function tpSecName(s) { var m = String(s || '').match(/^(.*?)(\s+\d+)?$/); return (TPKO[m[1]] || m[1] || '—') + (m[2] || ''); }
  // one bar as SVG at the size of a phone tab viewer: six lines (seven for a 7-string tuning, info.ns), fret numbers on
  // their beat, a capsule cursor. The bar label is the file's text (escaped), or the bar's place when it has none.
  // String letters (first bar): info.sn, the open strings' note names from the file's tuning, else E B G D A E (B).
  // Chords that are not a list, and null chords, are skipped: tpCheck refuses them on import and on opening a stored
  // file, so this is a fallback only.
  function tpSvg(m, i, sec, info) {
    var ns = info.ns === 7 ? 7 : 6, W = 360, top = 38, g = 22, yb = top + (ns - 1) * g, H = yb + 46, lead = i === 0, x0 = lead ? 36 : 14, x1 = W - 10, sp = (x1 - x0) / info.e8, cum = 0, h = '', ev = [], xs = [], s;
    var sn = info.sn || ['E', 'B', 'G', 'D', 'A', 'E', 'B'];
    var mn = esc(m.measure !== undefined && m.measure !== null && m.measure !== '' ? m.measure : i + 1);
    h += '<text class="mn" x="2" y="12">' + mn + '</text>' + (sec ? '<text class="sc" x="' + (lead ? 36 : 24) + '" y="12">' + esc(tpSecName(sec)) + '</text>' : '');
    (Array.isArray(m.chords) ? m.chords : []).forEach(function (c) { h += '<text class="ch" x="' + (x0 + (Number(c && c.offset_eighths) || 0) * sp + 2).toFixed(1) + '" y="27">' + esc(c && c.label) + '</text>'; });
    for (s = 0; s < ns; s++) h += '<line x1="' + (lead ? 30 : 0) + '" x2="' + W + '" y1="' + (top + s * g) + '" y2="' + (top + s * g) + '"/>' + (lead ? '<text class="sn" x="13" y="' + (top + s * g + 4) + '">' + esc(sn[s] || '') + '</text>' : '');
    h += '<line class="bl" x1="' + (W - 0.5) + '" x2="' + (W - 0.5) + '" y1="' + top + '" y2="' + yb + '"/>';
    (m.events || []).forEach(function (e, ei) {
      var d = Number(e.duration_eighths) || 1, cx = x0 + (cum + Math.min(d, 1) / 2) * sp;
      xs.push(cum.toFixed(2) + ',' + d + ',' + cx.toFixed(1));
      (e.notes || []).forEach(function (n, ni) {
        var ckc = n.audio_check ? tpCkColor(tpCkKey(TP.track, i, ei, ni), n.audio_check.status) : '';
        var tie = tpHeld(e, n), y = top + (n.string - 1) * g, t = e.harmonic ? '<' + n.fret + '>' : String(n.fret), w = 8 + t.length * 8.4 + (tie ? 9 : 0);
        h += '<rect class="nb" x="' + (cx - w / 2).toFixed(1) + '" y="' + (y - 9) + '" width="' + w.toFixed(1) + '" height="18" rx="4"' + (ckc ? ' style="stroke:' + ckc + ';stroke-width:2"' : '') + '/>' +
          '<text class="fn' + (tie ? ' tie' : '') + '" x="' + cx.toFixed(1) + '" y="' + (y + 6) + '"' + (ckc ? ' style="fill:' + ckc + '"' : '') + '>' + esc(tie ? '(' + t + ')' : t) + '</text>' +
          ((e.bend ? '↗' : '') + (e.vibrato ? '~' : '') + (e.slide ? '/' : '') + (e.pull_off ? 'p' : '') ? '<text class="bd" x="' + (cx + w / 2 + 1).toFixed(1) + '" y="' + (y - 3) + '">' + (e.bend ? '↗' : '') + (e.vibrato ? '~' : '') + (e.slide ? '/' : '') + (e.pull_off ? 'p' : '') + '</text>' : '') +
          (e.staccato ? '<circle class="stc" cx="' + cx.toFixed(1) + '" cy="' + (y + 13) + '" r="1.8"/>' : '');
      });
      if ((e.notes || []).length) ev.push({ x: cx, pm: !!e.palm_mute, lr: !!e.let_ring, sk: e.stroke });
      cum += d;
    });
    // pick direction under the strings; palm mute and let ring as a label with a dashed line over the events they cover
    ev.forEach(function (q) { if (q.sk) h += '<text class="sk" x="' + q.x.toFixed(1) + '" y="' + (yb + 25) + '" text-anchor="middle">' + (q.sk === 'up' ? '↑' : '↓') + '</text>'; });
    [['pm', 'P.M.'], ['lr', 'let ring']].forEach(function (kd) {
      for (var a = 0; a < ev.length; a++) {
        if (!ev[a][kd[0]]) continue;
        var b = a; while (b + 1 < ev.length && ev[b + 1][kd[0]]) b++;
        var lw = kd[1].length * 6.2;
        h += '<text class="pm" x="' + (ev[a].x - 8).toFixed(1) + '" y="' + (yb + 40) + '">' + kd[1] + '</text>' + (ev[b].x + 6 > ev[a].x - 8 + lw + 4 ? '<line class="pml" x1="' + (ev[a].x - 8 + lw + 3).toFixed(1) + '" x2="' + (ev[b].x + 6).toFixed(1) + '" y1="' + (yb + 37) + '" y2="' + (yb + 37) + '"/>' : '');
        a = b;
      }
    });
    return '<button type="button" class="tp-mb" data-tp="seek" data-a="' + i + '" aria-label="' + mn + '마디부터"><svg class="tp-m" data-x="' + xs.join(';') + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + h +
      '<rect class="cur" x="0" y="' + (top - 13) + '" width="26" height="' + (yb - top + 26) + '" rx="13" visibility="hidden"/></svg></button>';
  }
  function tpLoad(id, note) {
    tpPause();
    tpAtDestroy();
    TP.rig = id; TP.st = 'loading'; TP.data = null; TP.file = ''; TP.aname = ''; TP.loop = null; TP.t = 0; TP.bar = -1; TP.msg = ''; TP.keepMsg = ''; TP.xml = ''; TP.xname = ''; TP.adur = 0;
    if (TP.aurl) { URL.revokeObjectURL(TP.aurl); TP.aurl = ''; }
    fdbGet(id + ':json', function (j) {
      fdbGet(id + ':audio', function (a) { fdbGet(id + ':xml', function (x) { fdbGet(id + ':review', function (rv) {
        if (TP.rig !== id) return;
        TP.rv = (rv && rv.d) || {}; TP.ck = null;
        if (x && x.text) { TP.xml = x.text; TP.xname = x.name || 'MusicXML'; }
        TP.msg = note || '';
        if (TP.saveFail === id) { TP.msg = (TP.msg ? TP.msg + ' · ' : '') + TP_NOSTORE; TP.keepMsg = TP_NOSTORE; TP.saveFail = ''; TP.saveFailK = ''; }
        if (TP.pend && TP.pend[id]) { TP.msg = (TP.msg ? TP.msg + ' · ' : '') + TP.pend[id]; delete TP.pend[id]; } // a file read while another song was open
        // a transcription stored by an older version passed looser checks: the same check as an import, else the
        // loader with the reason (the stored file stays until another is put in)
        var ck = j && j.data ? tpCheck(j.data) : null, old = ck ? ck.err : '';
        // v0.24.1 review: the timeline note shows again when a stored transcription opens (not only on import)
        if (ck && !old && ck.warn) ck.warn.forEach(function (w) { if (/^마디별 시각/.test(w) && TP.msg.indexOf(w) < 0) TP.msg = (TP.msg ? TP.msg + ' · ' : '') + w; });
        if (old) { j = null; TP.xml = ''; TP.msg = (TP.msg ? TP.msg + ' · ' : '') + '저장된 채보를 쓸 수 없음: ' + old + ' · 채보 다시 넣기'; }
        if (TP.xml && j && j.data) {
          var bad = tpXmlFits(TP.xml, j.data, j.name, TP.xname);
          if (bad) { TP.xml = ''; TP.msg = (TP.msg ? TP.msg + ' · ' : '') + '악보(MusicXML)는 이 채보와 맞지 않아 간단 탭으로 표시: ' + bad + ', 같은 zip을 다시 넣기'; }
        }
        if (j && j.data) { TP.data = j.data; TP.file = j.name || ''; TP.off = Number(j.off) || 0; TP.track = tpTracks(j.data).indexOf(TP.track) >= 0 ? TP.track : tpTracks(j.data)[0]; }
        var gone = TP.data ? tpRvPrune(id) : 0;
        if (gone) TP.msg = (TP.msg ? TP.msg + ' · ' : '') + '검토 결정 ' + gone + '개는 이 채보의 음과 달라 지움';
        if (a && a.blob) { TP.aname = a.name || '음원'; TP.aurl = URL.createObjectURL(a.blob); }
        var ae = tpAudio();
        if (TP.aurl) ae.src = TP.aurl; else { ae.removeAttribute('src'); try { ae.load(); } catch (e) { /* empty */ } }
        tpWaveLoad();
        TP.st = 'ready';
        if (/^#tab--/.test(location.hash)) redraw();
      }); }); });
    });
  }
  // alphaTab 1.9.0 (MPL-2.0, web/vendor/alphatab): the library is fetched only here; its "alphaTab.net" mark stays visible
  function tpAtLib(cb) {
    if (window.alphaTab && window.alphaTab.AlphaTabApi) return cb(true);
    if (tpAtLib.st === 'fail' && Date.now() - (tpAtLib.failAt || 0) < 5000) return cb(false);
    if (tpAtLib.st === 'fail') { tpAtLib.st = ''; $$('script[data-at]').forEach(function (x) { x.parentNode.removeChild(x); }); }
    (tpAtLib.q = tpAtLib.q || []).push(cb);
    if (tpAtLib.st === 'loading') return;
    tpAtLib.st = 'loading';
    function fin(ok) { tpAtLib.st = ok ? 'ok' : 'fail'; if (!ok) tpAtLib.failAt = Date.now(); var q = tpAtLib.q; tpAtLib.q = []; q.forEach(function (f) { f(ok); }); }
    var sc = document.createElement('script'); sc.setAttribute('data-at', '1');
    sc.src = 'vendor/alphatab/alphaTab.min.js';
    sc.onload = function () { fin(!!(window.alphaTab && window.alphaTab.AlphaTabApi)); };
    sc.onerror = function () { fin(false); };
    document.head.appendChild(sc);
  }
  function tpAtDestroy() { if (TP.at) { try { TP.at.destroy(); } catch (e) { /* gone */ } } TP.at = null; TP.atReady = false; }
  // the part drawn for the chosen track: the names as tpXmlFits lists them (one per <score-part>, in order, '' when it
  // has no <part-name> or a self-closing one; tpXmlFits keeps the same rule inside, the review harnesses copy it alone),
  // so alphaTab's track index is the place in the part list. v0.25.2 (GPT review v0.6.0 X1): the names of the whole
  // file skipped a part without a name, and lead and rhythm both drew the first part
  function tpAtTrack() {
    var names = TP.xml.split(/<score-part\b/).slice(1).map(function (t) {
      var nm = /<part-name[^>]*>([^<]*)<\/part-name>/.exec(t.split(/<\/score-part>/)[0]);
      return nm ? nm[1].toLowerCase() : '';
    });
    var ks = tpTracks(TP.data), i = tpPartOf(names, ks)[ks.indexOf(TP.track)];
    return i >= 0 ? i : Math.max(0, ks.indexOf(TP.track));
  }
  // the staff drawn as TAB: a notation + TAB part (<staves>2</staves>) comes in as one track of two staves, the
  // notation one without strings (no tuning, no string or fret on its notes); a one-staff part is its staff 0
  function tpAtStaff(tr) {
    var s = tr.staves.filter(function (st) { return st.tuning && st.tuning.length; })[0];
    return s || tr.staves[0];
  }
  // JSON note by note onto the score (alphaTab): review colours, the playing marks a MusicXML export often leaves out
  // (palm mute, let ring, staccato, vibrato, pick direction), and the bars where the two files hold different notes
  function tpAtColor(score) {
    var M = window.alphaTab && window.alphaTab.model, ck = tpChecks(), diff = [];
    if (!M) return;
    var names = score.tracks.map(function (t) { return String(t.name || '').toLowerCase(); }), open = tpTuning(), tk = tpPartOf(names, tpTracks(TP.data));
    tpTracks(TP.data).forEach(function (k, ki) {
      var tr = score.tracks[tk[ki]];
      if (!tr) return;
      var st0 = tpAtStaff(tr), nS = (st0.tuning && st0.tuning.length) || open.length;
      TP.data.tracks[k].forEach(function (m, mi) {
        var bar = st0.bars[mi], pool = [], miss = 0;
        if (!bar) return;
        bar.voices.forEach(function (v) { v.beats.forEach(function (b) { b.notes.forEach(function (n) { n.style = undefined; pool.push(n); }); }); });
        var cum = 0;
        (m.events || []).forEach(function (e, ei) {
          var at = cum * 480; // this event's start in alphaTab ticks (960 a quarter)
          cum += Number(e.duration_eighths) || 1;
          (e.notes || []).forEach(function (n, ni) {
            var midi = tpMidi(open, n), as = nS + 1 - n.string, dead = !isFinite(Number(n.fret));
            var j = dead ? pool.findIndex(function (x) { return x.string === as && (x.isDead || x.fret === 0) && x.beat && Math.abs(x.beat.playbackStart - at) < 2; }) : pool.findIndex(function (x) { return x.realValue === midi && x.string === as; });
            if (j < 0 && dead) j = pool.findIndex(function (x) { return x.string === as && x.isDead; });
            if (j < 0 && !dead) j = pool.findIndex(function (x) { return x.realValue === midi; });
            if (j < 0 && !dead) j = pool.findIndex(function (x) { return x.string === as && x.fret === Number(n.fret); });
            if (j < 0) { miss++; return; }
            var an = pool.splice(j, 1)[0], col = ck.any && n.audio_check ? tpCkColor(tpCkKey(k, mi, ei, ni), n.audio_check.status) : '';
            if (dead && !an.isDead) { try { an.isDead = true; } catch (x) { /* older build */ } } // a muted (x) note the MusicXML wrote as an open string
            tpAtTech(M, an, e);
            if (!col || !M.NoteStyle) return;
            try { an.style = new M.NoteStyle(); an.style.colors.set(M.NoteSubElement.GuitarTabFretNumber, M.Color.fromJson(col)); an.style.colors.set(M.NoteSubElement.StandardNotationNoteHead, M.Color.fromJson(col)); } catch (x) { /* older build */ }
          });
        });
        if (miss || pool.length) diff.push([k, tpMno(m, mi)]);
      });
    });
    TP.atDiff = diff;
  }
  function tpAtTech(M, an, e) {
    try {
      if (e.palm_mute) an.isPalmMute = true;
      if (e.let_ring) an.isLetRing = true;
      if (e.staccato) an.isStaccato = true;
      if (e.vibrato && !an.vibrato) an.vibrato = M.VibratoType ? M.VibratoType.Slight : 1;
      if (e.stroke && an.beat && !an.beat.pickStroke) an.beat.pickStroke = e.stroke === 'up' ? (M.PickStroke ? M.PickStroke.Up : 1) : (M.PickStroke ? M.PickStroke.Down : 2);
    } catch (x) { /* an older build without the field */ }
  }
  // what the JSON marks and where the score disagrees, for the settings sheet and the message line
  function tpMarks() {
    var c = { pm: 0, lr: 0, st: 0, vb: 0, sk: 0 };
    tpTracks(TP.data).forEach(function (k) { TP.data.tracks[k].forEach(function (m) { (m.events || []).forEach(function (e) { if ((e.notes || []).length) { if (e.palm_mute) c.pm++; if (e.let_ring) c.lr++; if (e.staccato) c.st++; if (e.vibrato) c.vb++; if (e.stroke) c.sk++; } }); }); });
    return c;
  }
  function tpDiffText() {
    var by = {};
    (TP.atDiff || []).forEach(function (d) { (by[d[0]] = by[d[0]] || []).push(d[1]); });
    return Object.keys(by).map(function (k) { return ({ Lead: '리드', Rhythm: '리듬' }[k] || k) + ' ' + by[k].join(', '); }).join(' · ');
  }
  // standard notation on the TAB staff only: a notation + TAB part would otherwise draw its notes twice (the notation
  // staff, then the TAB staff's own notation, which carries the review colours and the JSON's marks)
  function tpAtStaves(score) {
    score.tracks.forEach(function (t) {
      var strung = function (st) { return !!(st.tuning && st.tuning.length); }, any = t.staves.some(strung);
      t.staves.forEach(function (st) { st.showTablature = true; st.showStandardNotation = !!TP.std && (!any || strung(st)); });
    });
  }
  function tpAtMount() {
    if (!TP.xml || !TP.data || TP.plain || !document.getElementById('tpbody')) return;
    tpAtLib(function (ok) {
      var body = document.getElementById('tpbody');
      if (!ok || !body || !TP.xml || document.getElementById('tpat')) return;
      tpAtDestroy();
      body.classList.add('tp-at');
      body.innerHTML = '<div class="tp-atw" id="tpatw"><div id="tpat"></div><div class="tp-cur" id="tpcur" hidden></div></div>';
      var host = document.getElementById('tpat'), w = body.clientWidth, AT = window.alphaTab, api;
      try {
        api = new AT.AlphaTabApi(host, {
          core: { useWorkers: false, smuflFontSources: { woff2: 'vendor/alphatab/Bravura.woff2' }, logLevel: 'none' },
          display: { layoutMode: 'Page', scale: (w < 600 ? 1.15 : 1.25) * uizNow(), resources: { staffLineColor: '#57524b', barSeparatorColor: '#7a746b', barNumberColor: '#918b80', mainGlyphColor: '#f4f1ea', secondaryGlyphColor: '#aca69b', scoreInfoColor: '#aca69b' } },
          player: { playerMode: 0 }
        });
        [['ScoreTitle'], ['ScoreSubTitle'], ['ScoreArtist'], ['ScoreAlbum'], ['ScoreWords'], ['ScoreMusic'], ['ScoreWordsAndMusic'], ['ScoreCopyright'], ['GuitarTuning'], ['TrackNames']].forEach(function (k) { if (AT.NotationElement[k[0]] !== undefined) api.settings.notation.elements.set(AT.NotationElement[k[0]], false); });
        api.updateSettings();
      } catch (e) { tpAtFail(); return; }
      TP.at = api; TP.atReady = false;
      api.scoreLoaded.on(function (score) {
        tpAtStaves(score); tpAtColor(score);
        if ((TP.atDiff || []).length && TP.atSaid !== TP.file) { TP.atSaid = TP.file; TP.msg = (TP.msg ? TP.msg + ' · ' : '') + '악보(MusicXML)와 JSON의 음이 다른 마디: ' + tpDiffText() + ' · 설정의 간단 탭(JSON 그대로)으로 비교'; tpChrome(); }
      });
      api.renderStarted.on(function () { TP.atReady = false; });
      api.postRenderFinished.on(function () { if (TP.at !== api) return; TP.atReady = true; TP.bar = -1; tpFrame(true); });
      api.error.on(function () { if (TP.at === api) tpAtFail(); });
      host.addEventListener('click', function (e) {
        var bl = api.renderer && api.renderer.boundsLookup, r = host.getBoundingClientRect();
        var b = bl && bl.getBeatAtPos(e.clientX - r.left, e.clientY - r.top);
        if (b) tpCmd('seek', String(b.voice.bar.index));
      });
      try { api.load(new TextEncoder().encode(TP.xml), [tpAtTrack()]); } catch (e) { tpAtFail(); }
    });
  }
  function tpAtFail() {
    tpAtDestroy();
    var body = document.getElementById('tpbody');
    if (body) { body.classList.remove('tp-at'); body.innerHTML = tpBars(); }
    TP.msg = '악보를 그리지 못해 간단 탭으로 표시'; tpChrome(); TP.bar = -1; tpFrame(true);
  }
  function tpAtDraw(mi, pos) {
    var api = TP.at, cur = document.getElementById('tpcur'), body = document.getElementById('tpbody');
    var bl = api && api.renderer && api.renderer.boundsLookup, tr = api && api.tracks && api.tracks[0], st = tr && tpAtStaff(tr);
    var bar = st && st.bars[mi];
    if (!cur || !bl || !bar) return;
    var beats = bar.voices[0].beats, ticks = pos * 480, hit = null;
    beats.forEach(function (b) { if (b.playbackStart <= ticks + 1) hit = b; });
    var bb = hit && bl.findBeat(hit), mb = bb && bb.barBounds.masterBarBounds.realBounds;
    if (pos < 0 || !bb) { cur.hidden = true; TP.curEv = -1; return; }
    var vb = bb.visualBounds, x = vb.x + vb.w / 2, nb = beats[beats.indexOf(hit) + 1], nx = mb.x + mb.w - 6;
    if (!nb) { var nbar = st.bars[mi + 1], nfirst = nbar && nbar.voices[0].beats[0], nbb = nfirst && bl.findBeat(nfirst); if (nbb && Math.abs(nbb.barBounds.masterBarBounds.realBounds.y - mb.y) < 1) nx = nbb.visualBounds.x + nbb.visualBounds.w / 2; }
    else { var nbb2 = bl.findBeat(nb); if (nbb2) nx = nbb2.visualBounds.x + nbb2.visualBounds.w / 2; }
    var fr = Math.max(0, Math.min(1, (ticks - hit.playbackStart) / (hit.playbackDuration || 1)));
    if (nx > x) x += (nx - x) * fr;
    cur.hidden = false;
    cur.style.left = (x - 13) + 'px'; cur.style.top = (mb.y - 4) + 'px'; cur.style.height = (mb.h + 8) + 'px';
    TP.curEv = beats.indexOf(hit); TP.atHit = hit;
    if (TP.bar !== mi) {
      TP.bar = mi;
      if (TP.follow && body) body.scrollTo({ top: Math.max(0, mb.y - body.clientHeight * 0.2), behavior: RM.matches || !TP.on ? 'auto' : 'smooth' });
      var lb = document.getElementById('tppos'), T = TP.data.tracks[TP.track];
      if (lb && T[mi]) lb.textContent = tpMno(T[mi], mi) + '/' + T.length + '마디 · ' + tpSecName(T[mi].section);
      $$('#tabp .tp-secs button').forEach(function (x2) { x2.classList.toggle('now', mi >= Number(x2.getAttribute('data-from')) && mi < Number(x2.getAttribute('data-to'))); });
      var scn2 = document.getElementById('tpscene'); if (scn2) scn2.innerHTML = tpSceneLine(mi);
    }
  }
  function tpAudio() {
    var a = document.getElementById('tpaudio');
    if (!a) {
      a = document.createElement('audio'); a.id = 'tpaudio'; a.preload = 'auto'; a.hidden = true; a.setAttribute('playsinline', '');
      a.addEventListener('ended', function () {
        if (TP.on && TP.loop) {
          var st = tpTimeAt(TP.loop[0]);
          if (st + TP.off < a.duration - 0.05) { TP.msg = '음원이 반복 구간(' + TP.loop[2] + ') 끝보다 짧음: 음원 끝에서 처음으로'; tpSeek(st); tpPlayMedia(a); tpChrome(); return; }
          TP.msg = '반복 시작이 음원 끝 뒤: 반복 끔 (오프셋·구간 확인)'; TP.loop = null;
        }
        tpPause(); tpChrome();
      });
      a.addEventListener('loadedmetadata', function () {
        if (TP.seekTo !== null && TP.seekTo !== undefined) { try { a.currentTime = Math.max(0, TP.seekTo + TP.off); } catch (e) { /* later */ } TP.seekTo = null; }
        // v0.25.0 T13: the bar timeline checked against the song file's length, the reason in the message line
        TP.adur = TP.aurl && isFinite(a.duration) ? a.duration : 0;
        var L = TP.data && TP.aurl ? tpTL() : null, m = document.getElementById('tpmsg');
        if (L && L.why && (TP.msg || '').indexOf(L.why) < 0) { TP.msg = (TP.msg ? TP.msg + ' · ' : '') + L.why; if (m) m.textContent = TP.msg; }
      });
      // paused by the system (call, Control Center, headphones out): show it as paused
      a.addEventListener('pause', function () { if (TP.on && !TP.selfPause && !a.ended) { tpPause(); tpChrome(); } });
      a.addEventListener('error', function () { if (TP.aurl && a.getAttribute('src')) { TP.msg = '음원을 읽지 못함: 형식(MP3·M4A·WAV) 확인 또는 음원 바꾸기'; tpPause(); tpChrome(); } });
      document.body.appendChild(a);
    }
    return a;
  }
  function tpHasAudio() { var a = tpAudio(); return !!TP.aurl && a.readyState >= 1 && !isNaN(a.duration) && (TP.seekTo === null || TP.seekTo === undefined); }
  function tpMediaSeek(t) {
    var a = tpAudio();
    TP.seekTo = t;
    if (a.readyState >= 1) { try { a.currentTime = Math.max(0, t + TP.off); TP.seekTo = null; } catch (e) { /* applied on loadedmetadata */ } }
  }
  function tpNow() { return tpHasAudio() ? tpAudio().currentTime - TP.off : TP.t + (TP.on ? (performance.now() - TP.s0) / 1000 * TP.speed : 0); }
  function tpSeek(t) {
    t = Math.max(0, t);
    if (TP.aurl) tpMediaSeek(t);
    TP.t = t; TP.s0 = performance.now(); TP.beat = -1; TP.ev = -1; TP.preUntil = null;
    tpFrame(true);
  }
  // called from a tap (button, Space, pedal key): iOS only allows starting sound here
  function tpPlayMedia(a) {
    a.playbackRate = TP.speed; a.preservesPitch = true; a.webkitPreservesPitch = true;
    TP.selfPause = false;
    var pr = a.play();
    if (pr && pr.then) pr.then(null, function (e) { if (e && e.name === 'AbortError') return; TP.msg = '음원을 재생하지 못함: 다시 누르거나 음원 바꾸기'; tpPause(); tpChrome(); });
  }
  // one bar of clicks once the audio clock really runs (iOS starts it late); then start(); never hangs
  function tpCountIn(ac, start) {
    var info = tpInfo(), bl = tpBarLen(Math.max(0, tpBarAt(TP.t))) / info.ts[0] / TP.speed, done = false, gen = TP.gen = (TP.gen || 0) + 1;
    function go() {
      if (done || gen !== TP.gen) return; done = true;
      var t0 = ac.currentTime + 0.1, k;
      for (k = 0; k < info.ts[0]; k++) tpBeep(k === 0, t0 + k * bl);
      TP.pre = setTimeout(function () { TP.pre = 0; start(); tpChrome(); }, (0.1 + info.ts[0] * bl) * 1000);
    }
    if (!ac) { TP.pre = setTimeout(function () { TP.pre = 0; start(); tpChrome(); }, 50); return; }
    if (ac.state === 'running') go();
    else {
      var p = ac.resume(); if (p && p.then) p.then(go, go);
      TP.pre = setTimeout(function () { if (!done && gen === TP.gen) { done = true; TP.pre = 0; TP.msg = '소리 장치가 아직 멈춰 있음: 박자 없이 시작'; start(); tpChrome(); } }, 1500);
    }
    tpChrome();
  }
  // called from a tap (button, Space, pedal key): iOS only allows starting sound here
  function tpPlay(count) {
    if (!TP.data) return; // still loading (a slow store keeps the old buttons up for a moment): nothing to play yet
    var a = tpAudio(), info = tpInfo(), ac = audioUnlock(!TP.aurl), bT = tpBarAt(TP.t), beat = tpBarLen(Math.max(0, bT - 1)) / info.ts[0];
    tpWake(true);
    TP.beat = -1; TP.ev = -1; TP.preUntil = null; TP.msg = TP.keepMsg || ''; // the not-kept warning stays until another song or file
    var pre = count && TP.count ? info.ts[0] * beat : 0;
    if (TP.aurl) {
      if (pre && TP.t - pre >= 0) {
        // count-in = one bar of the music itself before the target, with clicks over it, started in this tap
        TP.preUntil = TP.t; tpMediaSeek(TP.t - pre); TP.t -= pre;
        TP.on = true; TP.s0 = performance.now(); tpPlayMedia(a);
      } else if (pre) {
        // at the very top: unlock the element now (play + pause in the tap), start it after the clicks
        TP.selfPause = true; try { var u = a.play(); if (u && u.then) u.then(null, function () { /* AbortError from the pause */ }); a.pause(); } catch (e) { /* unlock only */ }
        tpMediaSeek(TP.t);
        tpCountIn(ac, function () { tpMediaSeek(TP.t); TP.on = true; TP.s0 = performance.now(); TP.beat = -1; tpPlayMedia(a); if (!TP.raf) TP.raf = requestAnimationFrame(tpFrame); });
        return;
      } else { TP.on = true; TP.s0 = performance.now(); tpPlayMedia(a); }
      if (!TP.raf) TP.raf = requestAnimationFrame(tpFrame);
      return;
    }
    if (pre) { tpCountIn(ac, function () { TP.on = true; TP.s0 = performance.now(); TP.beat = -1; if (!TP.raf) TP.raf = requestAnimationFrame(tpFrame); }); return; }
    TP.on = true; TP.s0 = performance.now();
    if (!TP.raf) TP.raf = requestAnimationFrame(tpFrame);
  }
  function tpPause() {
    if (TP.on) TP.t = TP.preUntil !== null && TP.preUntil !== undefined ? TP.preUntil : tpNow();
    TP.on = false; TP.selfPause = true; TP.gen = (TP.gen || 0) + 1;
    if (TP.pre) { clearTimeout(TP.pre); TP.pre = 0; }
    TP.q.slice().forEach(function (o) { try { o.stop(0); } catch (e) { /* already ended */ } }); TP.q = [];
    var a = document.getElementById('tpaudio'); if (a && !a.paused) a.pause();
    if (TP.raf) { cancelAnimationFrame(TP.raf); TP.raf = 0; }
    TP.preUntil = null;
    if (TP.aurl && TP.t !== undefined) tpMediaSeek(TP.t);
    if (!FXD.key) audioIdle();
  }
  // iPhone audio rules (v0.10.1): a context may only start inside a tap; Web Audio follows the ringer switch unless
  // the audio session is "playback" (iOS 17+) or a media element is playing; WebKit parks contexts in a non-standard
  // "interrupted" state after app switches or the lock screen, and sometimes never leaves it.
  var AU = { el: null };
  function audioUnlock(keeper) {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { /* not there */ }
    var C = window.AudioContext || window.webkitAudioContext, now = performance.now();
    // a context that is still not running on a later tap, 1.5 s after we asked it to resume, is replaced
    if (TP.ac && (TP.ac.state === 'closed' || (TP.ac.state !== 'running' && TP.acTry && now - TP.acTry > 1500))) { try { TP.ac.close(); } catch (e) { /* gone */ } TP.ac = null; TP.acTry = 0; }
    if (!TP.ac && C) { try { TP.ac = new C(); TP.ac.onstatechange = function () { if (this.state === 'running') TP.acTry = 0; }; } catch (e) { TP.ac = null; } }
    var ac = TP.ac;
    if (ac) {
      if (ac.state !== 'running') {
        if (!TP.acTry) TP.acTry = now;
        try { var pr = ac.resume(); if (pr && pr.then) pr.then(null, function () { /* retried on the next tap */ }); } catch (e) { /* retried */ }
      }
      try { var sb = ac.createBufferSource(); sb.buffer = ac.createBuffer(1, 1, ac.sampleRate); sb.connect(ac.destination); sb.start(0); } catch (e) { /* unlock only */ }
    }
    if (keeper === false || navigator.audioSession) return ac; // iOS 17+: the session type is enough
    if (!AU.el) {
      // half a second of silence (16-bit PCM WAV) looping while Web Audio plays: keeps iOS in its media category
      var n = 11025, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      AU.el = document.createElement('audio'); AU.el.loop = true; AU.el.hidden = true; AU.el.setAttribute('playsinline', '');
      AU.el.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
      document.body.appendChild(AU.el);
    }
    if (AU.el.paused) { try { var q = AU.el.play(); if (q && q.then) q.then(null, function () { /* fine without it */ }); } catch (e) { /* fine */ } }
    return ac;
  }
  function audioIdle() { if (AU.el && !AU.el.paused) AU.el.pause(); }
  // existing context only (never created outside a tap)
  function tpAC() {
    var ac = TP.ac || null;
    if (ac && ac.state !== 'running' && ac.state !== 'closed') { try { var pr = ac.resume(); if (pr && pr.then) pr.then(null, function () { /* next tap */ }); } catch (e) { /* next tap */ } }
    return ac && ac.state !== 'closed' ? ac : null;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      if (FXD.key) fxStop();
      if (TP.data && !TP.aurl && (TP.on || TP.pre)) { tpPause(); tpChrome(); } // no song file: its clock would run on unheard
      return;
    }
    // back in front: ask once; if WebKit keeps it "interrupted", the next tap replaces it (audioUnlock)
    tpAC();
  });
  function tpBeep(acc, when) {
    var ac = tpAC(); if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain(), t = Math.max(when || 0, ac.currentTime);
    o.frequency.value = acc ? 1500 : 1000; g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.setValueAtTime(acc ? 0.22 : 0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.06);
    TP.q.push(o); o.onended = function () { var i = TP.q.indexOf(o); if (i >= 0) TP.q.splice(i, 1); };
  }
  // clicks for the next 150 ms, each at its own audio-clock time (not at the next screen frame). The first frame comes some
  // ms after the start (TP.t): the beat it started on is still due for a quarter of a beat, else the accent of bar 1 was missing
  function tpClicks(info, t) {
    var ac = tpAC(); if (!ac) return;
    var nb = info.ts[0], at = tpBarAt(t) * nb, k = Math.max(TP.beat + 1, Math.ceil(at - 1e-3), 0), lim = t + 0.15 * TP.speed, bt;
    if (TP.beat < 0) k = Math.max(0, Math.min(k, Math.max(Math.ceil(tpBarAt(TP.t) * nb - 1e-3), Math.ceil(at - 0.25))));
    if (TP.loop) lim = Math.min(lim, tpTimeAt(TP.loop[1]) - 1e-3);
    for (; (bt = tpTimeAt(k / nb)) < lim; k++) { tpBeep(k % nb === 0, ac.currentTime + Math.max(0, (bt - t) / TP.speed)); TP.beat = k; }
  }
  function tpWake(on) {
    if (!on) { TP.wlt = (TP.wlt || 0) + 1; TP.wlp = false; if (TP.wl) { try { TP.wl.release(); } catch (e) { /* gone */ } } TP.wl = null; return; }
    if (TP.wl || TP.wlp || !navigator.wakeLock || !navigator.wakeLock.request) return;
    var tok = TP.wlt = (TP.wlt || 0) + 1; TP.wlp = true;
    try {
      navigator.wakeLock.request('screen').then(function (l) {
        // left the tab screen, stopped the demonstration (or asked again) while the request was on its way: let the screen sleep again
        if (tok === TP.wlt) TP.wlp = false;
        if (tok !== TP.wlt || !(document.getElementById('tabp') || FXD.key)) { try { l.release(); } catch (e) { /* gone */ } return; }
        TP.wl = l; if (l.addEventListener) l.addEventListener('release', function () { if (TP.wl === l) TP.wl = null; });
      }, function () { if (tok === TP.wlt) TP.wlp = false; });
    } catch (e) { TP.wlp = false; }
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && document.getElementById('tabp') && TP.data) tpWake(true); });
  // notes: [{string, fret}] from the JSON (tuned by tpTuning) or MIDI numbers from alphaTab
  function tpPluck(notes, fl) {
    var ac = tpAC(); if (!ac || !notes.length) return;
    var open = tpTuning(), pm = fl && fl.palm_mute, len = pm ? 0.16 : (fl && fl.staccato ? 0.22 : (fl && fl.let_ring ? 2.2 : 0.9));
    notes.forEach(function (n) {
      var midi = typeof n === 'number' ? n : (open[n.string - 1] || TPOPEN[n.string - 1]) + Number(n.fret);
      if (!isFinite(midi)) return; // muted note (x)
      var f = 440 * Math.pow(2, (midi - 69) / 12), t = ac.currentTime, o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(f * (pm ? 2.5 : 7), 9000), t); lp.frequency.exponentialRampToValueAtTime(f * 1.3, t + Math.min(0.35, len));
      g.gain.setValueAtTime(0.11 / Math.sqrt(notes.length), t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
      o.connect(lp); lp.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + 0.05);
      TP.q.push(o); o.onended = function () { var i = TP.q.indexOf(o); if (i >= 0) TP.q.splice(i, 1); };
    });
  }
  // one frame: where the music is → loop, click, pluck, cursor, scroll
  function tpFrame(still) {
    if (still !== true) TP.raf = 0;
    if (!TP.data || !document.getElementById('tpbody')) return;
    var info = tpInfo(), T = TP.data.tracks[TP.track], t = tpNow(), b = tpBarAt(t);
    var inPre = TP.preUntil !== null && TP.preUntil !== undefined && t < TP.preUntil - 0.01;
    if (!inPre && TP.preUntil !== null && TP.preUntil !== undefined) TP.preUntil = null;
    if (TP.loop && TP.on && !inPre && (b >= TP.loop[1] || b < TP.loop[0] - 0.02)) { tpSeek(tpTimeAt(TP.loop[0])); b = TP.loop[0]; }
    // the end of the song: back to bar 1 once (a song wholly before 0 s would land past the end again: no loop)
    if (b >= T.length) { tpPause(); if (!TP.ending) { TP.ending = true; try { tpSeek(tpTimeAt(0)); } finally { TP.ending = false; } } tpChrome(); return; }
    // bar starts land on a float a hair below the integer (audio clock steps, rounding): 1/1000 bar of slack
    var mi = Math.max(0, Math.floor(b + 1e-3)), pos = b < -1e-3 ? -1 : Math.max(0, (b - mi) * info.e8);
    tpWavePos(t);
    if (TP.on && TP.click && (!TP.aurl || inPre)) tpClicks(info, t);
    tpDraw(mi, pos);
    if (TP.on && TP.pluck && pos >= 0) {
      if (TP.at) {
        // alphaTab beats are not the JSON events (rests, ties, voices): sound what alphaTab shows
        var hb = TP.atHit, hk = hb ? 'a' + hb.id : '';
        if (hb && hk !== TP.ev && !hb.isRest) tpPluck(hb.notes.filter(function (n) { return !n.isTieDestination; }).map(function (n) { return n.realValue; }), { palm_mute: hb.notes.some(function (n) { return n.isPalmMute; }), staccato: hb.notes.some(function (n) { return n.isStaccato; }), let_ring: hb.notes.some(function (n) { return n.isLetRing; }) });
        TP.ev = hk;
      } else {
        var key = mi + ':' + TP.curEv, e = (T[mi].events || [])[TP.curEv];
        if (key !== TP.ev && e) tpPluck((e.notes || []).filter(function (n) { return !tpHeld(e, n); }), e);
        TP.ev = key;
      }
    }
    if (TP.on && still !== true) TP.raf = requestAnimationFrame(tpFrame);
  }
  function tpDraw(mi, pos) {
    if (TP.at) { if (TP.atReady) tpAtDraw(mi, pos); return; }
    var body = document.getElementById('tpbody'), svgs = body ? body.querySelectorAll('.tp-m') : [], svg = svgs[mi];
    if (!svg) return;
    if (TP.bar !== mi) {
      var old = svgs[TP.bar]; if (old) old.querySelector('.cur').setAttribute('visibility', 'hidden');
      TP.bar = mi;
      if (TP.follow) { var row = svg.parentNode, top = row.offsetTop - body.clientHeight * 0.2; body.scrollTo({ top: Math.max(0, top), behavior: RM.matches || !TP.on ? 'auto' : 'smooth' }); }
      var lb = document.getElementById('tppos'), T = TP.data.tracks[TP.track];
      if (lb) lb.textContent = tpMno(T[mi], mi) + '/' + T.length + '마디 · ' + tpSecName(T[mi].section);
      $$('#tabp .tp-secs button').forEach(function (x) { x.classList.toggle('now', mi >= Number(x.getAttribute('data-from')) && mi < Number(x.getAttribute('data-to'))); });
      var scn = document.getElementById('tpscene'); if (scn) scn.innerHTML = tpSceneLine(mi);
    }
    var cur = svg.querySelector('.cur'), xs = (svg.getAttribute('data-x') || '').split(';'), k, hit = 0;
    if (pos < 0) { cur.setAttribute('visibility', 'hidden'); TP.curEv = -1; return; }
    for (k = 0; k < xs.length; k++) { var q = xs[k].split(','); if (pos >= Number(q[0]) - 1e-6) hit = k; }
    var qa = (xs[hit] || '0,1,24').split(','), qb = xs[hit + 1] ? xs[hit + 1].split(',') : null;
    var x0n = Number(qa[2]), x1n = qb ? Number(qb[2]) : 352, f = Math.max(0, Math.min(1, (pos - Number(qa[0])) / (Number(qa[1]) || 1)));
    var x = x0n + (x1n - x0n) * f;
    TP.curEv = hit;
    cur.setAttribute('x', (x - 13).toFixed(1)); cur.setAttribute('visibility', 'visible');
  }
  function tpChrome() {
    var p = document.querySelector('#tabp [data-tp="play"]');
    if (p) { p.setAttribute('aria-pressed', String(TP.on || !!TP.pre)); p.innerHTML = TP.pre ? ICON.pause + '준비 · 한 마디' : (TP.on ? ICON.pause + '멈춤' : ICON.play + '재생'); }
    var l = document.querySelector('#tabp [data-tp="loop"]');
    if (l) l.setAttribute('aria-pressed', String(!!TP.loop));
    var sp = document.querySelector('#tabp [data-tp="speed"]'); if (sp) { sp.textContent = '속도 ' + Math.round(TP.speed * 100) + '%'; sp.setAttribute('aria-pressed', String(TP.speed !== 1)); }
    var m = document.getElementById('tpmsg'); if (m) m.textContent = TP.msg || '';
  }
  function tpCmd(c, a) {
    var info = TP.data ? tpInfo() : null, T = TP.data ? TP.data.tracks[TP.track] : null;
    if (c === 'play') { if (TP.on || TP.pre) { tpPause(); tpChrome(); } else tpPlay(true); }
    else if (c === 'seek' && info) { if (TP.loop && (Number(a) < TP.loop[0] || Number(a) >= TP.loop[1])) TP.loop = null; TP.bar = -1; tpSeek(tpTimeAt(Number(a))); }
    else if (c === 'start' && info) tpSeek(tpTimeAt(TP.loop ? TP.loop[0] : 0));
    else if ((c === 'sec' || c === 'secstep') && info) {
      var ss = tpSecs(T), j = Number(a);
      if (c === 'secstep') {
        var cb = Math.max(0, TP.bar), ci = 0; ss.forEach(function (x, n) { if (cb >= x.a && cb < x.b) ci = n; });
        j = j > 0 ? Math.min(ss.length - 1, ci + 1) : (cb > ss[ci].a ? ci : Math.max(0, ci - 1));
      }
      var s = ss[j]; if (s) { if (TP.loop) TP.loop = [s.a, s.b, s.name]; TP.bar = -1; tpSeek(tpTimeAt(s.a)); }
    }
    else if (c === 'loop' && info) {
      setTimeout(tpWaveDraw, 0);
      if (TP.loop) TP.loop = null;
      else { var mi = Math.max(0, TP.bar), hit = tpSecs(T).filter(function (s) { return mi >= s.a && mi < s.b; })[0]; if (hit) TP.loop = [hit.a, hit.b, hit.name]; }
      TP.bar = -1;
    }
    else if (c === 'speed') { TP.t = tpNow(); TP.s0 = performance.now(); var SP = [1, 0.9, 0.75, 0.6]; TP.speed = a ? Number(a) : SP[(SP.indexOf(TP.speed) + 1) % SP.length]; var au = tpAudio(); if (TP.aurl) { au.playbackRate = TP.speed; au.preservesPitch = true; au.webkitPreservesPitch = true; } }
    else if (c === 'track' && TP.data && TP.data.tracks[a]) {
      TP.track = a; TP.bar = -1;
      var bd = document.getElementById('tpbody'), sc = document.getElementById('tpsecs');
      if (TP.at && TP.at.score) { var ti = tpAtTrack(); TP.atReady = false; TP.at.renderTracks([TP.at.score.tracks[ti] || TP.at.score.tracks[0]]); }
      else if (bd) bd.innerHTML = tpBars();
      if (sc) sc.innerHTML = tpSecChips();
      $$('#tabp [data-tp="track"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-a') === a)); });
      tpFrame(true); return;
    }
    else if (TPPREF.indexOf(c) >= 0) {
      TP[c] = !TP[c]; tpSavePref();
      if (c === 'std' && TP.at && TP.at.score) { tpAtStaves(TP.at.score); TP.atReady = false; TP.at.render(); }
      if (c === 'plain') { tpAtDestroy(); closeSheet(); TP.bar = -1; redraw(); return; }
    }
    else if (c === 'off') { TP.off = Math.round((TP.off + Number(a)) * 100) / 100; fdbGet(TP.rig + ':json', function (j) { if (j) { j.off = TP.off; fdbSet(TP.rig + ':json', j); } }); tpFrame(true); }
    else if (c === 'sheet') { openSheet('소리·파일', tpSheet()); return; }
    else if (c === 'clear' && UI.tpClearArm !== TP.rig) {
      UI.tpClearArm = TP.rig;
      var cb = $('#sheet [data-tp="clear"]'), rn = Object.keys(TP.rv || {}).length; if (cb) cb.textContent = '한 번 더 누르면 모두 지움' + (rn ? ' · 검토 결정 ' + rn + '개 포함' : '');
      return;
    }
    else if (c === 'clear') { tpPause(); var id = TP.rig; fdbSet(id + ':json', null); fdbSet(id + ':audio', null); fdbSet(id + ':xml', null); fdbSet(id + ':review', null); fdbSet(id + ':wave', null); closeSheet(); TP.rig = null; tpLoad(id); return; }
    else if (c === 'abloop' && info) {
      var nT = T.length, la = Math.round(Number(($('#tpla') || {}).value)), lb2 = Math.round(Number(($('#tplb') || {}).value));
      if (!(la >= 1 && lb2 >= 1)) { TP.msg = '반복할 마디 번호를 넣기'; tpChrome(); return; }
      la = Math.max(1, Math.min(nT, la)); lb2 = Math.max(la, Math.min(nT, lb2));
      TP.loop = [la - 1, lb2, la + '~' + lb2 + '마디']; TP.bar = -1; closeSheet(); tpSeek(tpTimeAt(la - 1)); tpWaveDraw(); tpChrome(); return;
    }
    else if (c === 'review') { openSheet('채보 검토', tpReviewSheet()); return; }
    else if (c === 'rvgo') { closeSheet(); if (TP.loop && (Number(a) < TP.loop[0] || Number(a) >= TP.loop[1])) TP.loop = null; TP.bar = -1; tpSeek(tpTimeAt(Number(a))); tpChrome(); return; }
    else if (c === 'rvf') { TP.rvf[a] = !TP.rvf[a]; tpRvRender('rvf', a); return; }
    else if (c === 'rvset') {
      var hash = String(a).lastIndexOf('#'), rk = String(a).slice(0, hash), dv = String(a).slice(hash + 1), cur = TP.rv[rk], now = new Date().toISOString();
      var row = tpChecks().rows.filter(function (r) { return r.key === rk; })[0];
      if (!row || !RVD[dv]) return;
      if (cur && cur.d === dv) delete TP.rv[rk]; else TP.rv[rk] = { d: dv, at: now, s: row.s, f: row.f, h: ((cur && cur.h) || []).concat([[dv, now]]).slice(-10) };
      fdbSave(TP.rig + ':review', { d: TP.rv });
      tpRvRender('rvset', a);
      tpReviewRepaint(); return;
    }
    else if (c === 'rvexport') {
      var ckx = tpChecks(), out = { tool: 'flexrig review', of: TP.file, checker: ckx.tool, exported: new Date().toISOString(), decisions: ckx.rows.filter(function (r) { return TP.rv[r.key]; }).map(function (r) { return { track: r.k, measure: r.m, bar_index: r.mi, event: r.ei, note: r.ni, string: r.s, fret: r.f, midi: isFinite(r.midi) ? r.midi : null, status: r.st, alt_midi: isFinite(r.alt) ? r.alt : null, decision: TP.rv[r.key].d, at: TP.rv[r.key].at, history: TP.rv[r.key].h }; }) };
      saveFile(String(TP.file || 'transcription').replace(/\.(json|zip)$/i, '') + '_review.json', JSON.stringify(out, null, 1), 'application/json', function (m) { TP.msg = m; tpChrome(); var rm = document.getElementById('rvmsg'); if (rm) rm.textContent = m; });
      return;
    }
    else if (c === 'atretry') { tpAtLib.failAt = 0; closeSheet(); TP.msg = ''; tpAtMount(); return; }
    else if (c === 'clearaudio') { tpPause(); var id2 = TP.rig; fdbSet(id2 + ':audio', null); fdbSet(id2 + ':wave', null); closeSheet(); TP.rig = null; tpLoad(id2); return; }
    tpChrome();
    if (TPPREF.indexOf(c) >= 0 || c === 'off') { var sb = document.getElementById('sheetbody'); if (sb && $('#sheet').classList.contains('open')) sb.innerHTML = tpSheet(); }
    if (!TP.on) tpFrame(true);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-tp]');
    if (!t || !document.getElementById('tabp')) return;
    e.preventDefault();
    tpCmd(t.getAttribute('data-tp'), t.getAttribute('data-a'));
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-fx]');
    if (!t) return;
    var k = t.getAttribute('data-k');
    if (t.getAttribute('data-fx') === 'play') { if (FXD.key === k) fxStop(); else if (FXSPEC[k]) { FXD.hash = location.hash; fxPlay(k, FXSPEC[k]); } else if (k === 'tonelab') tlPlay(); else if (k === 'rhythm') rhPlay(); }
    else if (t.getAttribute('data-fx') === 'ab') fxAB(t.getAttribute('data-a') === '1');
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-fxs')) return;
    var k = t.getAttribute('data-k'), p = t.getAttribute('data-fxs'), spec = FXSPEC[k];
    if (!spec) return;
    spec.set[p] = Number(t.value);
    var vz = document.querySelector('.fx-viz[data-k="' + k + '"]'); if (vz) vz.innerHTML = fxViz(spec);
    if (FXD.key === k && FXD.chain && p !== 'size') FXD.chain.set(p, t.value);
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || t.getAttribute('data-fxs') !== 'size') return;
    var k = t.getAttribute('data-k');
    if (FXD.key === k && FXSPEC[k]) fxPlay(k, FXSPEC[k]);
  });
  document.addEventListener('keydown', function (e) {
    if (!document.getElementById('tabp') || !TP.data || $('#sheet').classList.contains('open')) return;
    var inCtl = e.target.closest && e.target.closest('button,a,input,select,textarea');
    if (e.target.closest && e.target.closest('input,select,textarea,[contenteditable]')) return; // a slider or field keeps its arrows
    if (e.repeat && ['ArrowRight', 'ArrowDown', 'PageDown', 'ArrowLeft', 'ArrowUp', 'PageUp', ' ', 'Enter'].indexOf(e.key) >= 0) { if (!inCtl) e.preventDefault(); return; } // held key: once
    if ((e.key === ' ' || e.key === 'Enter') && !inCtl) { e.preventDefault(); tpCmd('play'); }
    else if (['ArrowRight', 'ArrowDown', 'PageDown'].indexOf(e.key) >= 0) { e.preventDefault(); tpCmd('secstep', 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); tpCmd('secstep', -1); }
  });
  function tpFile(inp) {
    var f = inp.files && inp.files[0], id = TP.rig;
    if (!f || !id) return;
    if (inp.id === 'tpaud' || inp.id === 'tpaud2') {
      var ext = (/\.([a-z0-9]+)$/i.exec(f.name) || [])[1] || '', mt = f.type || { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg' }[ext.toLowerCase()] || 'audio/mpeg';
      fdbSaveAll(tpKv(id, { wave: null, audio: { name: f.name, blob: f.type ? f : new Blob([f], { type: mt }) } }));
      TP.rig = null; tpLoad(id);
      return;
    }
    // reading takes time (a zip is unpacked): only the last file picked for this song counts, and a song
    // opened meanwhile keeps playing; the file is still stored for its own song
    var kind = /\.(musicxml|xml)$/i.test(f.name) ? 'x' : 'j', sq = TP.fseq || (TP.fseq = {}), seq = sq[id + kind] = (sq[id + kind] || 0) + 1;
    function stale() { return sq[id + kind] !== seq; }
    function tell(m) { if (TP.rig !== id) { (TP.pend || (TP.pend = {}))[id] = m; return; } TP.msg = m; var e = document.getElementById('tpmsg'); if (e) e.textContent = m; }
    function reload(note) { if (TP.pend) delete TP.pend[id]; if (TP.rig === id) { TP.rig = null; tpLoad(id, note); } }
    // z (from a zip): { xml: {name, text} | null, xname } = the MusicXML replaces the stored one only with this JSON
    function take(text, err, name, z) {
      if (stale()) return;
      var d = null;
      if (!err) { try { d = JSON.parse(text); } catch (x) { err = 'JSON을 읽지 못함'; } }
      var ck = err ? null : tpCheck(d);
      if (ck && ck.err) err = '채보를 쓸 수 없음: ' + ck.err;
      if (err) { if (TP.data && TP.rig === id) err += ' · 이전 채보 그대로'; tell(err); return; }
      var kv = { json: { name: name || f.name, data: d, off: 0 } };
      if (z) kv.xml = z.xml || null;
      fdbSaveAll(tpKv(id, kv));
      var got = z ? '불러온 파일: ' + (name || f.name) + (z.xml ? ' + ' + z.xml.name : (z.xname ? ' (악보 ' + (z.xerr ? '쓰지 않음: ' + z.xerr : z.xname + '는 MusicXML이 아님') + ')' : '')) : '';
      reload([got, ck.warn.length ? '확인: ' + ck.warn.join(' · ') : ''].filter(Boolean).join(' · '));
    }
    // size before reading: a transcription or score up to 20 MB, a zip up to 100 MB (only its JSON and MusicXML are unpacked)
    var cap = /\.zip$/i.test(f.name) ? 100 : 20;
    if (f.size > cap * 1048576) return take(null, '파일이 너무 큼: ' + Math.ceil(f.size / 1048576) + ' MB (최대 ' + cap + ' MB)');
    var rd = new FileReader();
    rd.onerror = function () { take(null, '파일을 읽지 못함'); };
    if (/\.zip$/i.test(f.name)) {
      rd.onload = function () {
        var buf = rd.result, list;
        try { list = zipEntries(buf); } catch (er) { return take(null, String((er && er.message) || er)); }
        if (!list) return take(null, 'zip 형식이 아님');
        var j = zipPick(list, /\.json$/i, /review|evidence|audit/i), x = zipPick(list, /\.(musicxml|xml)$/i, /META-INF|container\.xml/i);
        if (!j) {
          // say what the zip holds: this app needs the transcription JSON (a MusicXML alone is not enough yet)
          var nm = list.map(function (e) { return e.name.replace(/^.*\//, ''); }).filter(Boolean), sh = nm.slice(0, 4).join(', ') + (nm.length > 4 ? ' 외 ' + (nm.length - 4) + '개' : '');
          return take(null, 'zip 안에 채보 JSON이 없음' + (sh ? ' (들어 있음: ' + sh + ')' : '') + (x ? ' · MusicXML만으로는 아직 열 수 없음: 같은 곡의 채보 JSON과 함께 넣기' : ''));
        }
        zipRead(buf, j, function (t, err) {
          if (!x) return take(t, err, j.name, { xml: null });
          zipRead(buf, x, function (xt, xe) { take(t, err, j.name, { xml: xt && /<score-partwise|<score-timewise/.test(xt) ? { name: x.name, text: xt } : null, xname: x.name, xerr: xe }); }, 'MusicXML');
        }, 'JSON');
      };
      rd.readAsArrayBuffer(f);
    } else if (/\.(musicxml|xml)$/i.test(f.name)) {
      rd.onload = function () {
        if (stale()) return;
        var t = String(rd.result);
        if (!/<score-partwise|<score-timewise/.test(t)) { tell('MusicXML이 아님'); return; }
        fdbSave(id + ':xml', { name: f.name, text: t }); reload(TP.data ? '' : '박자·구간용 채보 JSON(또는 zip)도 넣기');
      };
      rd.readAsText(f);
    } else { rd.onload = function () { take(String(rd.result), null, f.name); }; rd.readAsText(f); }
  }
  // redraw the review sheet in place: keep the scroll, put focus back on the pressed button
  function tpRvRender(tp, a) {
    var sb = document.getElementById('sheetbody');
    if (!sb) return;
    var y = sb.scrollTop;
    sb.innerHTML = tpReviewSheet(); sb.scrollTop = y;
    var b = [].filter.call(sb.querySelectorAll('[data-tp="' + tp + '"]'), function (x) { return x.getAttribute('data-a') === String(a); })[0];
    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  }
  // after a decision: chips count, the strip, and the colours on the tab
  function tpReviewRepaint() {
    var sc = document.getElementById('tpsecs'); if (sc) sc.innerHTML = tpSecChips();
    tpWaveDraw();
    if (TP.at && TP.at.score) { tpAtColor(TP.at.score); TP.atReady = false; TP.at.render(); }
    else { var bd = document.getElementById('tpbody'); if (bd && !TP.at) { bd.innerHTML = tpBars(); TP.bar = -1; tpFrame(true); } }
  }
  function tpBars() {
    var info = tpInfo(), T = TP.data.tracks[TP.track], prev = null;
    info.ns = Math.min(7, tpTuning().length); // a 7-string tuning in the transcription draws seven lines
    var ft = tpFileTuning(); // string letters follow the file's tuning (drop D: D on the 6th); the rig's tuning text does not rename them
    if (ft) info.sn = ft.map(function (x) { return NN[Math.round(x) % 12]; });
    return T.map(function (m, i) { var s = m.section !== prev ? m.section : ''; prev = m.section; return tpSvg(m, i, s, info); }).join('');
  }
  function tpReviewSheet() {
    var ck = tpChecks(), f = TP.rvf || (TP.rvf = { weak: false, high: false }), rows = ck.rows.filter(function (r) { return r.k === TP.track; });
    var cnt = {}; rows.forEach(function (r) { cnt[r.st] = (cnt[r.st] || 0) + 1; });
    var dec = {}; Object.keys(TP.rv || {}).forEach(function (k) { var x = TP.rv[k].d; dec[x] = (dec[x] || 0) + 1; });
    var show = rows.filter(function (r) { return (r.st === 'alt' || r.st === 'doubt' || (f.weak && r.st === 'weak') || (TP.rv || {})[r.key]) && (!f.high || r.tr === '높음'); });
    var lab = { Lead: '리드', Rhythm: '리듬' }[TP.track] || TP.track;
    return '<div class="tp-rv">' +
      '<p class="small">' + esc(ck.tool || 'tab_check') + ' · ' + esc(lab) + ' · ' + ['alt', 'doubt', 'weak', 'skip', 'ok'].filter(function (k) { return cnt[k]; }).map(function (k) { return '<span style="color:' + (CKST[k][1] || 'inherit') + '">' + CKST[k][0] + ' ' + cnt[k] + '</span>'; }).join(' · ') + '</p>' +
      '<p class="small mut">내 결정: ' + ['keep', 'fix', 'hold'].map(function (k) { return RVD[k][0] + ' ' + (dec[k] || 0); }).join(' · ') + ' (이 브라우저에 저장, 두 트랙 합계)</p>' +
      '<div class="row"><button type="button" class="btn sm" data-tp="rvf" data-a="weak" aria-pressed="' + f.weak + '">약함도 보기</button><button type="button" class="btn sm" data-tp="rvf" data-a="high" aria-pressed="' + f.high + '">신뢰 높은 구간만</button><button type="button" class="btn sm" data-tp="rvexport">결정 내보내기</button></div>' +
      '<p class="small" id="rvmsg" role="status" aria-live="polite"></p>' +
      '<ol class="rv-list">' + show.slice(0, 300).map(function (r) {
        var d = (TP.rv || {})[r.key], alts = isFinite(r.alt) ? tpAltPos(r.alt, r.s, Number(r.f)) : [];
        var why = [esc(CKST[r.st] ? CKST[r.st][0] : String(r.st || '?'))].concat(isFinite(r.gm) || isFinite(r.gs) ? ['점수 차 M ' + tpGap(r.gm) + ' / S ' + tpGap(r.gs) + ' dB'] : [], r.src ? [esc(r.src)] : [], ['신뢰 ' + esc(r.tr || '?'), esc(tpSecName(r.sec))]).join(' · ');
        return '<li style="border-left-color:' + (tpCkColor(r.key, r.st) || 'transparent') + '"><div class="rv-h"><button type="button" class="sbtn" data-tp="rvgo" data-a="' + r.mi + '">' + esc(String(r.m)) + '마디</button><span class="grow"><b>' + esc(String(r.s)) + '현 ' + esc(String(r.f)) + '프렛 · ' + mname(r.midi) + '</b>' +
          (alts.length ? ' → <b class="rv-alt">' + mname(r.alt) + '</b> <span class="small mut">(' + alts.map(function (p) { return p[0] + '현 ' + p[1]; }).join(' · ') + ')</span>' : '') + '<br><span class="small mut">' + why + '</span></span></div>' +
          '<div class="rv-b">' + ['keep', 'fix', 'hold'].map(function (k) { return '<button type="button" class="btn sm" data-tp="rvset" data-a="' + esc(r.key + '#' + k) + '" aria-pressed="' + !!(d && d.d === k) + '">' + RVD[k][0] + '</button>'; }).join('') + '</div></li>';
      }).join('') + '</ol>' + (show.length > 300 ? '<p class="small mut">앞 300개만 표시</p>' : '') + (show.length ? '' : '<p class="small mut">표시할 음 없음</p>') +
      '<p class="small mut">자동 비교 결과(소리로 음 높이만 봄): 고칠지는 원곡을 들어 보고 정함 · 점수 차는 다른 음이 앞선 정도 · 제안 음 운지는 가까운 자리 3개 (26 문서 StemSplitter v0.4.0)</p></div>';
  }
  function tpSheet() {
    UI.tpClearArm = '';
    var off = (TP.off >= 0 ? '+' : '') + TP.off.toFixed(2), Tn = TP.data ? TP.data.tracks[TP.track].length : 1, cb = Math.max(0, TP.bar);
    var la0 = TP.loop ? TP.loop[0] + 1 : cb + 1, lb0 = TP.loop ? TP.loop[1] : Math.min(Tn, cb + 4);
    return '<div class="tp-set">' +
      '<div class="row tp-ab"><span class="small">구간 반복</span><input type="number" id="tpla" min="1" max="' + Tn + '" value="' + la0 + '" inputmode="numeric" aria-label="반복 시작 마디"><span>~</span><input type="number" id="tplb" min="1" max="' + Tn + '" value="' + lb0 + '" inputmode="numeric" aria-label="반복 끝 마디"><span class="small">마디</span><button type="button" class="btn sm" data-tp="abloop">반복 지정</button></div>' +
      '<h4 class="sech">소리</h4><div class="rg-tgs"><button type="button" class="btn sm" data-tp="count" aria-pressed="' + TP.count + '">시작 전 한 마디</button><button type="button" class="btn sm" data-tp="click" aria-pressed="' + TP.click + '">박자 소리</button><button type="button" class="btn sm" data-tp="pluck" aria-pressed="' + TP.pluck + '">탭 음 소리</button><button type="button" class="btn sm" data-tp="follow" aria-pressed="' + TP.follow + '">따라 넘기기</button></div>' +
      '<p class="small mut">박자 소리 · 탭 음: 음원 없을 때 (시작 전 한 마디는 음원이 있어도) · 소리가 안 나면 아이폰 옆 무음 스위치와 음량 확인</p>' +
      '<div class="row"><span class="small grow">음원 맞춤 ' + off + '초</span><button type="button" class="btn sm" data-tp="off" data-a="-0.05">앞으로</button><button type="button" class="btn sm" data-tp="off" data-a="0.05">뒤로</button></div>' +
      '<p class="keys small"><span class="mut">페달 · 키보드</span><span><kbd>Space</kbd> 재생</span><span><kbd>→</kbd> 다음 구간</span><span><kbd>←</kbd> 구간 처음</span></p><h4 class="sech">악보</h4>' +
      (TP.xml ? '<div class="row"><button type="button" class="btn sm" data-tp="plain" aria-pressed="' + !!TP.plain + '">간단 탭 (JSON 그대로)</button><span class="small mut">악보(MusicXML)가 JSON과 다르거나 표기가 빠질 때 비교</span></div>' : '') +
      '<div class="row"><button type="button" class="btn sm" data-tp="std" aria-pressed="' + TP.std + '"' + (TP.at ? '' : ' disabled') + '>오선보도 보기</button><span class="small mut">' + (TP.at ? '악보: alphaTab (♪ alphaTab.net 표시는 라이선스상 유지)' : (TP.xml && TP.plain ? '악보: 간단 탭 (JSON 그대로를 골랐음)' : (TP.xml ? '악보: 간단 탭 (alphaTab을 불러오지 못함)' : '악보: 간단 탭 (zip에 MusicXML이 있으면 alphaTab)'))) + '</span>' + (TP.xml && !TP.at && !TP.plain ? '<button type="button" class="btn sm" data-tp="atretry">악보 다시 불러오기</button>' : '') + '</div>' +
      '<p class="small mut">튜닝 ' + tpTuning().map(function (m) { return 'C C#D D#E F F#G G#A A#B '.substr((m % 12) * 2, 2).trim() + Math.floor(m / 12 - 1); }).join(' ') + ' (높은 줄부터) · 시간 ' + (TP.data && tpTL().src === 'timeline' ? '마디별 시각' : '고정 템포') + '</p>' +
      (TP.data ? (function () { var c = tpMarks(); return '<p class="small mut">탭 표기 (JSON에서): 팜 뮤트 ' + c.pm + ' · 렛 링 ' + c.lr + ' · 피킹 방향 ' + c.sk + ' · 스타카토 ' + c.st + ' · 비브라토 ' + c.vb + (TP.at && (TP.atDiff || []).length ? '<br>악보와 JSON의 음이 다른 마디: ' + esc(tpDiffText()) : (TP.at ? '<br>악보와 JSON의 음: 모든 마디 같음' : '')) + '</p>'; })() : '') +
      '<h4 class="sech">파일</h4><p class="small">채보 · ' + esc(TP.file || '없음') + (TP.xname ? '<br>악보 · ' + esc(TP.xname) : '') + '<br>음원 · ' + esc(TP.aname || '없음') + '</p><div class="rg-tgs">' +
      '<label class="btn sm tp-pick">채보 바꾸기<input type="file" id="tpjson2" accept=".json,.zip,.musicxml,.xml,application/json,application/zip"></label>' +
      '<label class="btn sm tp-pick">음원 바꾸기<input type="file" id="tpaud2" accept="audio/*,.mp3,.m4a,.wav,.flac,.aac"></label>' +
      (TP.aname ? '<button type="button" class="btn sm" data-tp="clearaudio">음원 빼기</button>' : '') +
      '<button type="button" class="btn sm warn" data-tp="clear">이 곡 파일 모두 지우기</button></div>' +
      '<p class="small mut">파일은 이 휴대폰 브라우저에만 저장 · 저장소·인터넷에 올리지 않음</p></div>';
  }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && (t.id === 'tpaud2' || t.id === 'tpjson2')) { closeSheet(); tpFile(t); }
  });
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('#tpwave');
    if (!w || !TP.data) return;
    var r = w.getBoundingClientRect(), f = (e.clientX - r.left) / r.width, t = f * tpWaveDur() - (TP.wave ? TP.off : 0);
    tpCmd('seek', String(Math.max(0, Math.min(TP.data.tracks[TP.track].length - 1, Math.floor(tpBarAt(t))))));
  });
  V.tab = function (p) {
    var r = p[0] && RIG[p[0]];
    if (!r) {
      // v0.28.0 (design-v0280 4): the 연습 tab: the recent song's stage, 합주 세트리스트 (moved from home), 합주 준비, then 탭 연습
      // v0.31.0: a phone without records: 범용 합주, the songs in the fold; #tab--set (찾기 세트리스트) opens it there and shows
      // 합주 세트리스트. v0.34.1: the song is an object with its chain, the songs one list (songList)
      var hr = homeRig(), name = homeName(hr), gen = general(), set = p[0] === 'set', nt = D.rigs.filter(function (x) { return x.kind === 'song'; }).length;
      function row(t, go, ic, who, say) { return '<li><a href="' + go + '"' + (say ? ' aria-label="' + esc(t + ' · ' + say) + '"' : '') + '><span class="gly">' + ic + '</span><span class="grow"><span class="rn">' + esc(t) + '</span>' + (who ? '<span class="who">' + esc(who) + '</span>' : '') + '</span><span class="chev" aria-hidden="true"></span></a></li>'; }
      if (set && !UI.still) setTimeout(function () { var el = $('#setl-t'); if (el && location.hash === '#tab--set') el.scrollIntoView({ block: 'start' }); }, 0);
      return '<h2>연습</h2>' + SIGN.note('곡 연주 · 탭 · 합주') +
        '<section class="hero nowplay"><a class="obj" href="' + H('rig', hr.id) + '"><b>' + esc(name) + '</b><span>' + esc(hr.kind === 'song' ? hr.artist : hr.title) + '</span><span class="chev" aria-hidden="true"></span></a>' + rigChain(hr, sceneByName(hr, hr.savedScene)) +
        '<div class="row"><a class="btn pri big" href="' + H('play', hr.id) + '" aria-label="연주 시작 · 수동 연주 안내">' + ICON.play + '연주 시작</a></div></section>' +
        '<h3 class="sech">합주 준비</h3><ul class="setlist">' + row('음량 · 볼륨 페달', H('rig', hr.id, 'pedal'), GICON.pedal, '', name + ' · Scene별 음량 · 페달 범위') +
        row('소리 · 파일', '#learn--sound', GICON.cloud, 'Practice Tool · NAM · Clone · IR · USB', '기기 Practice Tool · NAM · Clone · IR · USB') + '</ul>' +
        (gen ? mineFold('tab', '합주 세트리스트 ' + D.setlist.length + '곡 · 탭 연습 ' + nt + '곡', songList(), set) : songList());
    }
    if (TP.rig !== r.id) tpLoad(r.id);
    var info = TP.data ? tpInfo() : null;
    var top = '<div class="tp-top"><a class="sbtn" href="' + H('rig', r.id) + '">닫기</a><div class="t"><b>' + esc(r.title) + '</b><span id="tppos">' + (info ? '♩ ' + info.bpm + ' · ' + info.ts.join('/') : '탭 연습') + '</span></div>' +
      (TP.data && tpTracks(TP.data).length > 1 ? '<div class="tp-trk" role="group" aria-label="기타 파트">' + tpTracks(TP.data).map(function (k) { return '<button type="button" class="sbtn" data-tp="track" data-a="' + esc(k) + '" aria-pressed="' + (k === TP.track) + '">' + esc(k === 'Lead' ? '리드' : (k === 'Rhythm' ? '리듬' : k)) + '</button>'; }).join('') + '</div>' : '') +
      (TP.data ? '<button type="button" class="sbtn" data-tp="sheet" aria-label="소리·파일 설정">' + ICON.gear + '</button>' : '') + '</div>';
    if (TP.st !== 'ready') return '<div class="tabp" id="tabp">' + top + '<p class="mut tp-wait">불러오는 중…</p></div>';
    if (!TP.data) {
      return '<div class="tabp" id="tabp">' + top + '<div class="tp-load">' +
        '<h2>채보 파일 넣기</h2><p>채보 JSON 또는 JSON이 든 zip이 있어야 열림</p>' +
        '<label class="btn pri tp-pick">' + ICON.send + '채보 고르기<input type="file" id="tpjson" accept=".json,.zip,.musicxml,.xml,application/json,application/zip"></label>' +
        '<h2>음원 넣기 <span class="mut small">선택</span></h2><p>없으면 박자 소리로 진행</p>' +
        '<label class="btn tp-pick">음원 고르기<input type="file" id="tpaud" accept="audio/*,.mp3,.m4a,.wav,.flac,.aac"></label>' +
        '<p class="small mut">' + (TP.aname ? '음원 · ' + esc(TP.aname) + '<br>' : '') + '파일은 이 휴대폰 브라우저에만 저장 · 저장소·인터넷에 올리지 않음</p><p class="small" id="tpmsg" role="status">' + esc(TP.msg || '') + '</p>' +
        '<a class="tp-dev" href="#learn--sound">' + GICON.song + '<span><b>기기 Practice Tool에 같은 음원 넣기</b><br><span class="small mut">USB Transfer · Dropbox · 발로 구간 반복</span></span></a></div></div>';
    }
    return '<div class="tabp" id="tabp">' + top +
      '<div class="tp-secs" id="tpsecs" role="group" aria-label="구간으로 가기">' + tpSecChips() + '</div>' +
      '<div class="tp-scene" id="tpscene" aria-live="polite"></div>' +
      '<div class="tp-body" id="tpbody">' + tpBars() + '</div>' +
      '<div class="tp-wave" id="tpwave" role="button" tabindex="0"></div>' +
      '<div class="tp-ctl"><button type="button" class="sbtn" data-tp="start" aria-label="처음으로">' + ICON.back + '</button>' +
      '<button type="button" class="sbtn tp-play" data-tp="play" aria-pressed="' + TP.on + '">' + (TP.on ? ICON.pause + '멈춤' : ICON.play + '재생') + '</button>' +
      '<button type="button" class="sbtn" data-tp="loop" aria-pressed="' + !!TP.loop + '">구간 반복</button>' +
      '<button type="button" class="sbtn" data-tp="speed" aria-pressed="' + (TP.speed !== 1) + '" aria-label="속도 바꾸기 (음정 유지)">속도 ' + Math.round(TP.speed * 100) + '%</button></div>' +
      '<p class="tp-msg small" id="tpmsg" role="status">' + esc(TP.msg || (TP.aname ? '' : '음원 없음 · 박자 소리로 진행')) + '</p></div>';
  };

  // ------------------------------------------------------------ send to the device (#send--ID)
  // Target (22 doc, P2): make a .rig here -> iPhone Dropbox folder -> File Browser > Dropbox > Load on the unit.
  // Not possible until one real .rig sample is analysed; until then one compact entry sheet per rig.
  // the preset's own values; one the block changes shows both (YOU 8: 'Gain 3 → 1', review round 3 #6.2)
  function presetText(name, b) {
    var p = (D.presets || []).filter(function (x) { return x.name === name; })[0];
    return p ? Object.keys(p.params || {}).map(function (k) { return k + ' ' + fv(p.params[k]) + (b && (b.overrides || []).indexOf(k) >= 0 ? ' → ' + fv(blockVal(b, k)) : ''); }).join(', ') : '';
  }
  function entryBlocks(r) {
    return r.blocks.map(function (b) {
      var A = b.sides.A || {}, B = b.doubling ? b.sides.B : null, nm = b.block;
      function one(v) { return v.model !== undefined ? (v.model || '모델 미설정') : (v.cab !== undefined ? (v.cab || '캐비닛 미설정') + (v.mic ? ' · ' + v.mic : '') : ''); }
      var m = one(A);
      if (m) nm += ': ' + m;
      if (B && one(B)) nm += ' / B: ' + one(B);
      return { slot: b.slot, name: nm, ctl: b.ctlLabel, val: b.start + (b.preset ? ' = ' + presetText(b.preset, b) : ''), adv: b.advanced };
    });
  }
  function entryText(r) {
    var L = ['[Rig] ' + r.id + ' (' + r.title + ') · 경로 ' + r.path + ' · 스위치 ' + ((r.footswitch || {}).function || '—') + ' · Rig Tempo ' + ((r.tempo || {}).mode || '—') + ((r.tempo || {}).bpm ? ' ' + r.tempo.bpm + ' BPM' : '') + ' · 설계 시작 Scene ' + r.savedScene, '', '[블록] 값은 시작값 [실험값]'];
    entryBlocks(r).forEach(function (b) { L.push(b.slot + ' ' + b.name + ' · ' + b.ctl + ' · ' + b.val); });
    L.push('', '[Scene] O = On, X = Off, ' + MINUS + ' = 유지', 'Scene | ' + r.blocks.map(function (b) { return b.slot; }).join(' ') + (r.blocks.some(function (b) { return b.doubling; }) ? ' | Doubling' : ''));
    r.scenes.forEach(function (sc) { L.push(sc.name + ' | ' + r.blocks.map(function (b) { var st = sc.states[String(b.slot)]; return b.control === 'auto-engage' ? 'A' : (st === '-' ? MINUS : (st || '?')); }).join(' ') + (sc.doubling ? ' | ' + sc.doubling : '')); });
    var ex = r.expression;
    if (ex) {
      L.push('', '[페달] ' + ex.mode + ' · 저장 페달 ' + ex.savedPedal);
      Object.keys(ex.pedals || {}).forEach(function (k) { var pd = ex.pedals[k]; L.push('EXP ' + k + ': ' + pd.targets.map(function (t) { return '슬롯 ' + t.slot + ' ' + t.block + ' > ' + (t.param || '?') + ' ' + t.heel + '→' + t.toe; }).join(', ') + (pd.offPos ? ' · Off Pos ' + pd.offPos + ' · Off Delay ' + pd.offDelay + ' ms' : '')); });
    }
    return L.join('\n');
  }
  // ------------------------------------------------------------ .rig writer (HeadRush Prime format, 22 doc 2.1)
  // A rig design (rigs/*.rigdesign.json, or one an AI wrote) becomes the one-line JSON a HeadRush Prime saves:
  // keys sorted, values in on-screen units, option labels as text, each scene a qCompress'd
  // 14 x (state little-endian int32 + 32-byte block name). Values the design does not give are left out
  // so the device keeps its own default [추론]. Loading is confirmed on the device (2026-12-07, LEMON-DT); values are HARDWARE TEST REQUIRED (22 doc 4.1).
  var RF = D.rigfile || { format: '8.0.2', blocks: {}, alias: {}, designs: {} };
  var RF_COL = { Compressor: 'Red', Dynamics: 'Red', Overdrive: 'Yellow', Distortion: 'Yellow', Amp: 'Yellow', Clone: 'Yellow', Eq: 'Yellow',
    Cab: 'Green', Delay: 'Green', Reverb: 'Blue', Chorus: 'Purple', Phaser: 'Purple', Vib: 'Purple', Filter: 'Purple', Synth: 'Purple', Pitch: 'Purple', Rhythmic: 'Purple' };
  var RF_SCENE = /^([AB])([1-3])(\s|$)/;
  // blocks the AI request leaves out of its list (aiCatalog): vocal, and those that need a file on the device
  var RF_NOAI = { g: { Vocal: 1 }, n: { 'Amp Clone': 1, 'Pedal Clone': 1, SuperClone: 1, IR: 1, 'IR (1024)': 1 } };
  // pedal targets per mode (manual 4.6.3, 16 doc; tools/validate_rigdesign.py EXP_LIMIT) and the Auto-Engage Off Pos choices
  var RF_EXP = { Classic: 1, Advanced: 4, 'Auto-Engage': 2 }, RF_OFFPOS = ['Toe Up', 'Toe Down', 'Stop'];
  function rfNorm(s) { return String(s).toLowerCase().replace(/[^a-z0-9+\-]+/g, ''); }
  // own keys only: a name such as "constructor" is not a block
  function rfBlock(name) { var k = rfNorm(name), n = Object.prototype.hasOwnProperty.call(RF.alias, k) ? RF.alias[k] : null; return n && RF.blocks[n] ? { name: n, spec: RF.blocks[n] } : null; }
  function rfAscii(s, max) { return String(s || '').replace(/[^\x20-\x7e]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  function rfOpt(opts, v) { var n = rfNorm(v); for (var i = 0; i < opts.length; i++) if (rfNorm(opts[i]) === n) return i; return -1; }
  // one value as the file writes it, or the reason it cannot be written
  function rfEntry(p, v) {
    var t = p[1], o = p[4];
    if (t === 'b') {
      if (typeof v === 'boolean') return { state: v, type: 1 };
      var bi = o && typeof v === 'string' ? rfOpt(o, v) : -1;
      return bi >= 0 ? { state: bi === 1, type: 1 } : 'true/false' + (o ? ' 또는 ' + o.join('/') : '') + '여야 함';
    }
    if (t === 's') return typeof v === 'string' ? { string: v, type: 8 } : '글자여야 함';
    if (o) {
      var oi = typeof v === 'string' ? rfOpt(o, v) : -1;
      return oi >= 0 ? { string: o[oi], type: 4 } : '선택지 중 하나여야 함 (' + o.slice(0, 6).join(', ') + (o.length > 6 ? ' 외 ' + (o.length - 6) + '개' : '') + ')';
    }
    if (typeof v !== 'number' || !isFinite(v)) return '숫자여야 함';
    if (t === 'i' && v % 1) return '정수여야 함';
    if (p[2] != null && p[3] != null) {
      var lo = Math.min(p[2], p[3]), hi = Math.max(p[2], p[3]);
      if (v < lo - 1e-6 || v > hi + 1e-6) return lo + '~' + hi + ' 안의 숫자여야 함';
    }
    return { type: 0, value: v };
  }
  // Qt qCompress of the 504-byte scene table: 4-byte big-endian length + a zlib stream with one stored block
  function rfSceneBlob(names, states) {
    var raw = [], i, j;
    for (i = 0; i < 14; i++) {
      raw.push(states[i] & 255, 0, 0, 0);
      for (j = 0; j < 32; j++) raw.push(j < 31 && j < names[i].length ? names[i].charCodeAt(j) & 127 : 0);
    }
    var a = 1, b = 0;
    raw.forEach(function (x) { a = (a + x) % 65521; b = (b + a) % 65521; });
    var n = raw.length, out = [0, 0, n >> 8, n & 255, 0x78, 0x01, 1, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255].concat(raw, [b >> 8, b & 255, a >> 8, a & 255]);
    return btoa(String.fromCharCode.apply(null, out));
  }
  function rfJSON(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(rfJSON).join(',') + ']';
    return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + rfJSON(v[k]); }).join(',') + '}';
  }
  function rfUuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var h = '';
    for (var i = 0; i < 32; i++) h += Math.floor(Math.random() * 16).toString(16);
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-' + '89ab'[Math.floor(Math.random() * 4)] + h.slice(17, 20) + '-' + h.slice(20);
  }
  function rfNode(order, kids, noType) { var n = { childorder: order.filter(function (k) { return kids.hasOwnProperty(k); }), children: kids }; if (!noType) n.type = 'Node'; return n; }
  function rfStr(s, t) { return { string: s, type: t || 8 }; }
  // design -> { name, file, blocks, scenes, errors, manual, guess }: errors stop the file, manual = put in by hand on the device,
  // guess = written by an inferred key or meaning, check on the device.
  // repo = a repository design (rigs/*.rigdesign.json, gated by tools/validate_rigdesign.py): a block, key or preset the
  // catalog lacks goes to the manual list (NAM, a Prime 5.x key). Without it (an AI answer, GPT review V01/V02) the
  // design must stick to the request's list and every such name is an error, so no file is made from a partial design;
  // it also needs a scene and a savedScene, and a settings/Advanced/io item or scene path the writer cannot place is an error.
  // Both: tempo, control, scene and pedal rules mirror the validator codes named below. Every error is listed in one
  // pass (the file is built either way and only written without errors), so one AI round trip can fix them all.
  function rigPlan(d, repo) {
    var P = { errors: [], manual: [], guess: [], unknown: [], blocks: [], scenes: [], file: null };
    if (!isObj(d)) { P.errors.push('JSON 객체가 아님'); return P; }
    var js = function (v) { return v === undefined ? '없음' : JSON.stringify(v); }, own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    var rawName = d.rig || d.name || 'AI TONE';
    P.name = rfAscii(rawName, 24) || 'AI TONE';
    if (P.name !== String(rawName)) P.guess.push('Rig 이름은 영문·숫자 24자까지: "' + P.name + '" (한글은 기기 저장 방식 미확인)');
    if (d.path && d.path !== 'Straight') P.errors.push('경로 ' + d.path + ': 지금은 Straight(한 줄)만 파일로 만듦');
    // E-TEMPO-MODE: no silent Current
    var tempo = isObj(d.tempo) ? d.tempo : {}, fixed = tempo.mode === 'Fixed';
    if (!isObj(d.tempo)) P.errors.push('tempo가 없음: {"mode":"Current"} 또는 {"mode":"Fixed","bpm":숫자}');
    else if (tempo.mode !== 'Current' && !fixed) P.errors.push('tempo.mode = ' + js(tempo.mode) + ': Current 또는 Fixed');
    if (!Array.isArray(d.blocks) || !d.blocks.length) P.errors.push('blocks 목록이 없음');
    var bySlot = Object.create(null), seen = {}, chain = [];
    for (var s = 0; s < 14; s++) chain.push('Empty Slot');
    var presets = Object.create(null);
    (D.presets || []).forEach(function (x) { presets[x.name] = x; });
    var patchKids = {}, patchOrder = ['Chain', 'Rig', 'Input', 'Output', 'Mix'];
    (Array.isArray(d.blocks) ? d.blocks : []).slice().sort(function (x, y) { return (x && x.slot) - (y && y.slot); }).forEach(function (b) {
      if (!isObj(b)) { P.errors.push('blocks 안에 객체가 아닌 칸'); return; }
      var sl = b.slot, tag = '슬롯 ' + sl + ' ' + (b.block || '?');
      if (typeof sl !== 'number' || sl % 1 || sl < 1 || sl > 14) { P.errors.push(tag + ': slot은 1~14 정수'); return; }
      if (bySlot[sl]) { P.errors.push(tag + ': 같은 slot이 두 번'); return; }
      // E-CONTROL: an unknown control was read as scene
      if (b.control != null && b.control !== 'scene' && b.control !== 'manual' && b.control !== 'auto-engage') P.errors.push(tag + ': control ' + js(b.control) + ': scene·manual·auto-engage 중 하나');
      // V04: a params, settings or advanced field of the wrong shape (params []) was read as left out and the file
      // made without its values; left out or null stays allowed. A repo design keeps its file, the field goes by hand
      [['params', isObj, '객체여야 함'], ['settings', Array.isArray, '목록이어야 함'], ['advanced', isObj, '객체여야 함']].forEach(function (f) {
        if (b[f[0]] == null || f[1](b[f[0]])) return;
        if (repo) P.manual.push(tag + ': ' + f[0] + '는 ' + f[2] + ' → 이 칸 값은 기기에서 직접');
        else P.errors.push(tag + ': ' + f[0] + '는 ' + f[2]);
      });
      // E-NAME: the slot stays known to the scenes either way
      var cb = rfBlock(b.block || ''), noai = cb && !repo && (RF_NOAI.g[cb.spec.g] || RF_NOAI.n[cb.name]);
      if (!cb || noai) {
        bySlot[sl] = { slot: sl, block: b.block, skip: true };
        if (repo) P.manual.push(tag + ': 블록 목록에 없는 이름 → 기기에서 직접 넣기 (NAM·Graphic Bass EQ 등)');
        else P.errors.push(tag + ': ' + (noai ? '요청문 목록 밖 블록 (보컬·클론·IR)' : '블록 목록에 없는 이름'));
        return;
      }
      seen[cb.name] = (seen[cb.name] || 0) + 1;
      var inst = cb.name + (seen[cb.name] > 1 ? ' ' + seen[cb.name] : ''), sp = Object.create(null), vals = {};
      cb.spec.p.forEach(function (p) { sp[p[0]] = p; });
      function put(k, v) {
        // a key the catalog (dumped from a Core) lacks: a repo design may name a Prime 5.x key, so it is left
        // for the device; an AI answer must stick to the catalog
        if (!sp[k] && !repo) { P.errors.push(tag + ': 파라미터 ' + k + '는 블록 목록에 없음'); return; }
        if (!sp[k]) { P.unknown.push(tag + ': 파라미터 ' + k + '는 블록 목록에 없음'); P.manual.push(tag + ': ' + k + ' ' + JSON.stringify(v) + ' (블록 목록에 없는 키 → 기기에서 직접)'); return; }
        var e = rfEntry(sp[k], v);
        if (typeof e === 'string') { P.errors.push(tag + ' ' + k + ' = ' + JSON.stringify(v) + ': ' + e); return; }
        vals[k] = e;
        if (/_Synced\d?$/.test(k)) P.guess.push(tag + ': ' + k + ' ' + e.string + ' (박자 값 저장 방식은 샘플에 없음 [추론] · 기기에서 박자 확인)');
      }
      var pre = b.preset ? presets[b.preset] : null;
      if (b.preset && !pre) { if (repo) P.manual.push(tag + ': 프리셋 ' + b.preset + '를 찾지 못함 → 값만 넣음'); else P.errors.push(tag + ': 프리셋 ' + b.preset + '를 찾지 못함'); }
      if (pre) Object.keys(pre.params || {}).forEach(function (k) { put(k, pre.params[k]); });
      var prm = isObj(b.params) ? b.params : {};
      Object.keys(prm).forEach(function (k) { put(k, prm[k]); });
      var dbl = b.doubling === 'switch';
      if (dbl) { put('Doubling', true); put('DoubleMode', 'Switch'); }
      [['model', 'Type'], ['modelB', 'Type2'], ['cab', 'CabType'], ['cabB', 'CabType2'], ['mic', 'MicType'], ['micB', 'MicType2']].forEach(function (m) {
        if (b[m[0]] == null) return;
        if (!sp[m[1]] && !repo) { P.errors.push(tag + ': ' + m[0] + ' 칸은 이 블록에 없음'); return; } // E-FIELD-PLACE
        if (!sp[m[1]]) { P.manual.push(tag + ': ' + m[0] + ' ' + b[m[0]] + ' → 기기에서 고르기'); return; }
        put(m[1], b[m[0]]);
      });
      // v0.25.1 (GPT review v0.5.0 V03): the same key given twice for one side (Bass 1 and Bass 3; side A when left out, an
      // entry without a key by its label, kind default aside) wrote the last one: neither is written, said once, as io
      // does (V12); the validator says E-SETTING
      // v0.25.2 (GPT review v0.6.0 V1): a key that is not text (["Bass"]) was read as the label, a side other than A and B
      // ("X") as A: neither is written, said first (an AI answer refused, a repository design on the hand list). The
      // twice-check groups by the file key an entry writes (side B Bass and side B Bass2 both write Bass2, a Gain label
      // without a key GainA or GainA2), and by side and key or label where none resolves
      var stl = Array.isArray(b.settings) ? b.settings : [], stBad = {};
      stl.forEach(function (st, si) {
        if (!isObj(st) || st.kind === 'default') return;
        var why = [];
        if (st.key != null && typeof st.key !== 'string') why.push('key ' + js(st.key) + ': 글자여야 함');
        if (own(st, 'side') && st.side !== 'A' && st.side !== 'B') why.push('side ' + js(st.side) + ': A 또는 B');
        why.forEach(function (w) { var s0 = tag + ': settings[' + si + '] ' + w; if (repo) P.manual.push(s0 + ' → 이 칸 값은 기기에서 직접'); else P.errors.push(s0); });
        if (why.length) stBad[si] = true;
      });
      var stw = Object.create(null), stIds = function (st, si) {
        if (!isObj(st) || st.kind === 'default' || stBad[si]) return null;
        var key = typeof st.key === 'string' && st.key ? st.key : null, k = key || (st.label === 'Gain' && sp.GainA ? 'GainA' : null);
        if (k && st.side === 'B') k = !dbl ? null : sp[k + '2'] ? k + '2' : /2$/.test(k) && sp[k] && sp[k.slice(0, -1)] ? k : null;
        if (k && sp[k]) return 'K\u0001' + k;
        var id = key || (typeof st.label === 'string' ? st.label : null);
        return id == null ? null : (st.side === 'B' ? 'B' : 'A') + '\u0001' + id;
      };
      stl.forEach(function (st, si) { var q = stIds(st, si); if (q) (stw[q] = stw[q] || { st: st, v: [] }).v.push(st.value === undefined ? null : st.value); });
      Object.keys(stw).forEach(function (q) {
        var g = stw[q], f = g.st;
        if (g.v.length < 2) return;
        var s3 = tag + ': settings ' + (f.side === 'B' ? 'B쪽 ' : '') + (typeof f.key === 'string' && f.key ? f.key : f.label) + ' ' + g.v.length + '번 (' + g.v.map(js).join(', ') + '): 하나만';
        if (repo) P.manual.push(s3 + ' → 파일에 넣지 않음 · 기기에서 직접'); else P.errors.push(s3);
      });
      stl.forEach(function (st, si) {
        // V05: a number or null in the list was skipped without a word (validator E-SETTING); a repo design: by hand
        if (!isObj(st)) {
          var s5 = tag + ': settings[' + si + '] = ' + js(st) + ': 객체여야 함';
          if (repo) P.manual.push(s5 + ' → 이 칸 값은 기기에서 직접'); else P.errors.push(s5);
          return;
        }
        if (st.kind === 'default' || stBad[si]) return;
        // v0.25.0 (GPT review v0.4.0 V11): a value left out (kind other than default) was skipped without a word
        // (validator E-SETTING); a repo design: by hand
        if (st.value == null) {
          var s11 = tag + ': settings[' + si + '] ' + js(st.label || st.key) + ': value가 없음 (kind default가 아니면 값 필요)';
          if (repo) P.manual.push(s11 + ' → 이 칸 값은 기기에서 직접'); else P.errors.push(s11);
          return;
        }
        var q3 = stIds(st, si);
        if (q3 && stw[q3].v.length > 1) return;
        // an AI answer: a key the catalog lacks, or a label without a key other than the amp Gain, was put on the hand list
        if (!repo && (st.key ? !sp[st.key] : !(st.label === 'Gain' && sp.GainA))) {
          P.errors.push(tag + ': settings ' + (st.key ? '키 ' + st.key + '는 블록 목록에 없음' : (st.label || '?') + ' ' + st.value + ': 내부 키 미확인 (params에 블록 목록 키로)'));
          return;
        }
        // the amp Gain knob has no confirmed key; left out, the device keeps its own gain (user heard clean and lead
        // alike on YOU, 2026-12-07 [추론: this is the cause]). GainA is the catalog's gain key and the AI tone's: a value
        // it takes is written there, flagged; anything else stays on the hand list
        var ga = !st.key && st.label === 'Gain' && sp.GainA && typeof rfEntry(sp.GainA, st.value) !== 'string';
        var base = st.key || (ga ? 'GainA' : null), k = base;
        // B side: only on a switch-doubled block, to the ...2 key (a design may already name it, e.g. Bass2);
        // with no B key here, never write B over the A value
        if (k && st.side === 'B') k = !dbl ? null : sp[base + '2'] ? base + '2' : /2$/.test(base) && sp[base] && sp[base.slice(0, -1)] ? base : null;
        if (ga && k && vals[k]) k = null; // the design set this key itself: that value wins over the guess
        if (k && sp[k]) {
          put(k, st.value);
          if (ga) P.guess.push(tag + ': ' + (st.side === 'B' ? 'B쪽 ' : '') + 'Gain ' + st.value + ' → ' + k + ' [추론] · 기기 앰프 화면' + (st.side === 'B' ? '을 B쪽으로 바꿔' : '에서') + ' 게인 노브(모델에 따라 Volume 등)가 ' + st.value + '인지 확인');
        }
        else P.manual.push(tag + ': ' + (st.side === 'B' ? 'B쪽 ' : '') + st.label + ' ' + st.value + (st.unit ? ' ' + st.unit : '') + ' (내부 키 미확인)');
      });
      var adv = isObj(b.advanced) ? b.advanced : {};
      Object.keys(adv).forEach(function (k) {
        if ((k === 'OutputGain_dB' || k === 'InputGain_dB') && !(typeof adv[k] === 'number' && isFinite(adv[k]) && Math.abs(adv[k]) <= 24)) P.errors.push(tag + ': Advanced ' + k + ' = ' + JSON.stringify(adv[k]) + ': -24~24 dB 숫자여야 함');
        else if (k === 'OutputGain_dB' || k === 'InputGain_dB') {
          vals[k === 'OutputGain_dB' ? 'PostGain' : 'PreGain'] = { type: 0, value: adv[k] };
          P.guess.push(tag + ': Advanced ' + (k === 'OutputGain_dB' ? 'Output' : 'Input') + ' Gain ' + adv[k] + ' dB → ' + (k === 'OutputGain_dB' ? 'PostGain' : 'PreGain') + ' 키로 넣음 [추론]');
        } else if (!repo) P.errors.push(tag + ': Advanced ' + k + ': OutputGain_dB·InputGain_dB만');
        else P.manual.push(tag + ': Advanced ' + k + ' ' + adv[k] + ' (내부 키 미확인)');
      });
      chain[sl - 1] = inst;
      bySlot[sl] = { slot: sl, block: cb.name, inst: inst, vals: vals, control: b.control || 'scene', role: b.role || '' };
      P.blocks.push(bySlot[sl]);
    });
    // scenes: A1~A3 = switch 1~3, B1~B3 = switch 4~6 (Prime has 6 switches; Flex Prime 3 x Bank A/B [추론])
    var scenes = isObj(d.scenes) ? d.scenes : {}, fs = [null, null, null, null, null, null];
    Object.keys(scenes).forEach(function (n) {
      var m = RF_SCENE.exec(n), st = scenes[n];
      if (!m || !isObj(st)) { P.errors.push('Scene "' + n + '": 이름은 A1~A3 또는 B1~B3로 시작'); return; }
      var i = (m[1] === 'A' ? 0 : 3) + Number(m[2]) - 1, states = [];
      if (fs[i]) { P.errors.push('Scene "' + n + '": ' + m[1] + m[2] + ' 자리가 두 번'); return; }
      // E-SCENE-KEY: a key for a slot without a block was dropped without a word
      Object.keys(st).forEach(function (k) {
        if (k !== 'doubling' && k !== 'path' && !(bySlot[k] && String(bySlot[k].slot) === k)) P.errors.push('Scene "' + n + '" 키 "' + k + '": 블록이 있는 슬롯 번호·doubling·path만');
      });
      // E-R2/E-R3: each block slot is written in each scene ("-" written on a manual or auto-engage block is
      // allowed and shown as kept); a slot left out was written as No Change
      var miss = [];
      for (var q = 1; q <= 14; q++) {
        var v = st[String(q)];
        if (v != null && v !== 'O' && v !== 'X' && v !== '-') P.errors.push('Scene "' + n + '" 슬롯 ' + q + ': O·X·- 중 하나');
        // E-R2 (V03): a block the scenes switch (control scene or none) is O or X; "-" is for manual and auto-engage
        // blocks. It was written as No Change, so the block kept whatever the last scene left. A repo design: by hand
        if (v === '-' && bySlot[q] && !bySlot[q].skip && bySlot[q].control === 'scene') {
          var r2 = 'Scene "' + n + '" 슬롯 ' + q + ': Scene으로 켜고 끄는 블록은 O 또는 X';
          if (repo) P.manual.push(r2 + ' (파일에는 유지 · 기기에서 켬·끔 정하기)'); else P.errors.push(r2);
        }
        // E-R6 (V08): an auto-engage block is X in every scene, the pedal switches it on; O was written as On.
        // "-" stays allowed here (user decision V03; the validator's E-R2 also refuses it). A repo design: by hand
        if (v === 'O' && bySlot[q] && !bySlot[q].skip && bySlot[q].control === 'auto-engage') {
          var r6 = 'Scene "' + n + '" 슬롯 ' + q + ': auto-engage 블록은 X 또는 -';
          if (repo) P.manual.push(r6 + ' (파일에는 O대로 · 기기에서 X로)'); else P.errors.push(r6 + ' (페달을 움직이면 켜짐)');
        }
        if (bySlot[q] && v == null) miss.push(q);
        states.push(bySlot[q] && !bySlot[q].skip ? (v === 'O' ? 1 : (v === 'X' ? 2 : 0)) : 0);
      }
      if (miss.length) P.errors.push('Scene "' + n + '": 슬롯 ' + miss.join(', ') + ' 누락 (O·X·- 중 하나)');
      // v0.21.5: the scene's amp/cab side goes into SceneDoubleSwitchN as the option name "A"/"B" (Scene Editor shows
      // A / B / No Change; the samples only had "No Change") [추론] - listed as a guess with the manual way as fallback
      var dbl = st.doubling === 'A' || st.doubling === 'B' ? st.doubling : null;
      if (st.doubling && !dbl) P.errors.push('Scene "' + n + '": doubling은 A 또는 B');
      if (dbl) P.guess.push('Scene ' + n + ': 앰프·캐비닛 ' + dbl + '쪽 → SceneDoubleSwitch "' + dbl + '" [추론: 선택지 이름] · 기기 Hardware Assign › 그 스위치 › Edit에서 Doubling Switch가 ' + dbl + '인지 확인, No Change로 보이면 거기서 지정 (이미 Scene인 스위치의 Scene 단추는 누르지 않음: 다시 누르면 Scene이 지워짐)');
      // E-R4-UNUSED: only a Straight path is written, so an AI answer's scene path is not left for the device
      if (!repo && own(st, 'path')) P.errors.push('Scene "' + n + '": path는 Straight(한 줄)에서 쓰지 않음');
      else if (st.path) P.manual.push('Scene ' + n + ': 경로 ' + st.path + ' (미확인)');
      var label = rfAscii(n.replace(RF_SCENE, ''), 16).toUpperCase() || (m[1] + m[2]);
      fs[i] = { name: n, text: label, states: states, dbl: dbl };
      P.scenes.push({ name: n, fs: i + 1, text: label, raw: st });
    });
    P.scenes.sort(function (x, y) { return x.fs - y.fs; });
    // E-TOP-MISSING / W-NOSCENE: an AI answer without a scene wrote every block Off and six Toggle switches
    if (!repo && !Object.keys(scenes).length) P.errors.push(d.scenes != null && !isObj(d.scenes) ? 'scenes는 객체여야 함' : 'Scene이 없음: scenes에 "A1 이름"~"B3 이름" 하나 이상');
    // E-R5 / W-R5: the saved scene is one of the scenes, by its name as text (["A1 CLEAN"] read as a key)
    var noSaved = d.savedScene == null || d.savedScene === '', hasSaved = typeof d.savedScene === 'string' && own(scenes, d.savedScene);
    var saved = (hasSaved && scenes[d.savedScene]) || (P.scenes[0] && P.scenes[0].raw) || {};
    if (!noSaved && !hasSaved) P.errors.push('savedScene ' + js(d.savedScene) + '가 scenes에 없음');
    else if (noSaved && !repo) P.errors.push('savedScene이 없음: 처음 켜질 Scene 이름');
    // the rest is checked too (no early return), so all errors come in one list; guesses made while building are
    // dropped again when no file is made
    var g0 = P.guess.length;
    // blocks: On = the saved scene ('-' and auto-engage start Off)
    P.blocks.forEach(function (x) {
      var v = saved[String(x.slot)], spc = RF.blocks[x.block], kids = { PresetName: rfStr('') };
      x.on = x.control !== 'auto-engage' && v === 'O';
      if (v === '-' || v == null) P.guess.push('슬롯 ' + x.slot + ' ' + x.block + ': 설계 시작 Scene에서 유지(-) → 꺼진 채로 저장, 기기에서 켜고 저장');
      kids.On = { state: x.on, type: 1 };
      if (!spc.p.some(function (p) { return p[0] === 'Colour'; })) kids.Colour = rfStr(RF_COL[spc.g] || 'Turquoise', 4);
      Object.keys(x.vals).forEach(function (k) { kids[k] = x.vals[k]; });
      var order = ['PresetName'].concat(spc.p.map(function (p) { return p[0]; }), ['On', 'Colour', 'PreGain', 'PostGain']).filter(function (k, i, a) { return a.indexOf(k) === i; });
      patchKids[x.inst] = rfNode(order, kids);
      patchOrder.push(x.inst);
    });
    if (fixed && !(typeof tempo.bpm === 'number' && tempo.bpm >= 30 && tempo.bpm <= 300)) P.errors.push('tempo.bpm = ' + JSON.stringify(tempo.bpm) + ': Fixed면 30~300 숫자여야 함');
    // E-EXP-TYPE / E-EXP: the mode was written to PedalMode as given (also a list such as ["Classic"], read as its
    // text by the own-key check), other pedal names were dropped
    var ex = isObj(d.expression) ? d.expression : null, exMode = ex && typeof ex.mode === 'string' && own(RF_EXP, ex.mode) ? ex.mode : null;
    if (d.expression != null && !ex) P.errors.push('expression은 객체여야 함');
    if (ex && Object.keys(ex).length) {
      if (!exMode) P.errors.push('페달 모드 ' + js(ex.mode) + ': Classic·Advanced·Auto-Engage 중 하나');
      if (ex.savedPedal != null && ex.savedPedal !== 'A' && ex.savedPedal !== 'B') P.errors.push('savedPedal ' + js(ex.savedPedal) + ': A 또는 B');
      if (ex.pedals != null && !isObj(ex.pedals)) P.errors.push('expression.pedals는 객체여야 함');
      Object.keys(isObj(ex.pedals) ? ex.pedals : {}).forEach(function (k) { if (k !== 'A' && k !== 'B') P.errors.push('페달 ' + k + ': A 또는 B만'); });
    }
    patchKids.Chain = rfNode(['Routing', 'Tails', 'DoubleSwitch'].concat(chain.map(function (c, i) { return 'ModuleType' + (i + 1); }), ['Para1Level', 'Para2Level', 'Para1Pan', 'Para2Pan', 'ParaDelay', 'ParaXFade']), (function () {
      var k = { Routing: rfStr('S', 4), Tails: { state: true, type: 1 }, DoubleSwitch: { state: false, type: 1 }, Para1Level: { type: 0, value: -6 }, Para2Level: { type: 0, value: -6 }, Para1Pan: { type: 0, value: 0 }, Para2Pan: { type: 0, value: 0 }, ParaDelay: { type: 0, value: 0 }, ParaXFade: { type: 0, value: 0 } };
      chain.forEach(function (c, i) { k['ModuleType' + (i + 1)] = rfStr(c, 4); });
      return k;
    })());
    patchKids.Rig = rfNode(['PresetName', 'Tempo', 'TempoFromMaster', 'MIDIOut', 'RigCurPedalAB'], { PresetName: rfStr(P.name), Tempo: { type: 0, value: fixed ? tempo.bpm : 120 }, TempoFromMaster: { state: !fixed, type: 1 }, MIDIOut: rfStr('--'), RigCurPedalAB: { state: !!(ex && ex.savedPedal === 'B'), type: 1 } });
    var inK = { PresetName: rfStr('') };
    // V06: io given as a list, io.input / io.output not lists and an entry that is not an object were read as left
    // out (validator E-TOP-TYPE, E-SETTING); io left out stays allowed. A repo design: by hand
    var io = d.io == null ? {} : d.io, ioBad = function (s, hand) { if (repo) P.manual.push(s + ' → ' + hand); else P.errors.push(s); };
    if (!isObj(io)) { ioBad('io = ' + js(io) + ': {"input":[…], "output":[…]} 객체여야 함', '입출력 값은 기기에서 직접'); io = {}; }
    // v0.25.0 (GPT review v0.4.0 V10): a key other than input and output (io.inputs) was left out without a word
    // (validator E-TOP-TYPE). V09: the two values the file takes have an official range (S01 In screen, 07 doc 5,
    // the virtual device's faders): outside it, or in another unit, the value is not written (validator E-IO)
    Object.keys(io).forEach(function (k) { if (k !== 'input' && k !== 'output') ioBad('io.' + k + ': input·output만 (이 칸은 읽지 않음)', '입출력 값은 기기에서 직접'); });
    var ioRange = { 'Input Gain': [-60, 12], 'Gate Thrsh': [-120, 0] };
    ['input', 'output'].forEach(function (side) {
      var L = io[side];
      if (L == null) return;
      if (!Array.isArray(L)) { ioBad('io.' + side + ' = ' + js(L) + ': 목록이어야 함', '입출력 값은 기기에서 직접'); return; }
      // V12: a label given twice (Input Gain 1 and 3) wrote the last one: neither is written, said once (validator E-IO)
      var twice = Object.create(null);
      L.forEach(function (st) { if (isObj(st) && typeof st.label === 'string') (twice[st.label] = twice[st.label] || []).push(st.value === undefined ? null : st.value); });
      Object.keys(twice).forEach(function (lb) { if (twice[lb].length > 1) ioBad('io.' + side + ' ' + js(lb) + ' ' + twice[lb].length + '번 (' + twice[lb].map(js).join(', ') + '): 하나만', '파일에 넣지 않음 · 기기에서 직접'); });
      L.forEach(function (st, i) {
        var at = 'io.' + side + '[' + i + ']';
        if (!isObj(st)) { ioBad(at + ' = ' + js(st) + ': 객체여야 함', '기기에서 직접'); return; }
        if (st.kind === 'default') return;
        // V11: a value left out (kind other than default) was skipped without a word (validator E-SETTING)
        if (st.value == null) { ioBad(at + ' ' + js(st.label) + ': value가 없음 (kind default가 아니면 값 필요)', '기기에서 직접'); return; }
        if (typeof st.label === 'string' && twice[st.label].length > 1) return;
        var ik = { 'Input Gain': 'InputGain', 'Gate Thrsh': 'GateThresh' }, k = typeof st.label === 'string' && own(ik, st.label) ? ik[st.label] : null;
        var hand = '입출력 ' + st.label + ' ' + st.value + (st.unit ? ' ' + st.unit : '');
        // V07: the output list was mixed into the input list and an output "Input Gain" written to the input node;
        // the writer has no output key, so an output value only goes by hand
        if (side === 'output') { if (repo) P.manual.push(hand); else P.errors.push(at + ' ' + js(st.label) + ': 출력 값은 파일에 넣지 못함 (Input Gain·Gate Thrsh는 io.input에)'); return; }
        var rg = k ? ioRange[st.label] : null, num = typeof st.value === 'number' && isFinite(st.value);
        // v0.25.0 review: a unit other than dB ("", "%") is named as the cause, as the validator does (unit first, then range);
        // v0.25.1 (GPT review v0.5.0 V01): a unit that is not text (["dB"] read as "db") is one of them
        if (rg && num && st.unit != null && (typeof st.unit !== 'string' || st.unit.toLowerCase() !== 'db')) {
          ioBad(at + ' ' + st.label + ' ' + js(st.value) + ': 단위 ' + js(st.unit) + ' (dB여야 함)', '파일에 넣지 않음 · 기기에서 직접');
          return;
        }
        if (rg && num && (st.value < rg[0] || st.value > rg[1])) {
          ioBad(at + ' ' + st.label + ' ' + js(st.value) + (st.unit != null ? ' ' + st.unit : '') + ': ' + rg[0] + '~' + rg[1] + ' dB 안의 숫자여야 함 [공식 S01]', '파일에 넣지 않음 · 기기에서 직접');
          return;
        }
        if (k && num) { inK[k] = { type: 0, value: st.value }; P.guess.push('입력 ' + st.label + ' ' + st.value + ' ' + (st.unit || '') + ' → ' + k + ' [추론]'); }
        else if (k && !repo) P.errors.push(at + ' ' + st.label + ' = ' + js(st.value) + ': 숫자여야 함');
        else if (!k && !repo) P.errors.push('입출력 ' + js(st.label) + ': Input Gain·Gate Thrsh만'); // an AI answer: a label the writer cannot place
        else P.manual.push(hand);
      });
    });
    patchKids.Input = rfNode(['PresetName', 'InputGain', 'GateThresh'], inK);
    patchKids.Output = rfNode(['PresetName'], { PresetName: rfStr('') });
    patchKids.Mix = rfNode(['PresetName'], { PresetName: rfStr('') });
    // footswitches 1~6
    var fsK = {}, fsO = [];
    for (var n = 1; n <= 6; n++) {
      var f = fs[n - 1], blob = rfSceneBlob(chain, f ? f.states : chain.map(function () { return 0; }));
      var pre1 = [], pre2 = [];
      for (var q2 = 1; q2 <= 14; q2++) { pre1.push('Scene' + n + 'Slot' + q2 + 'Preset'); pre2.push('State2Scene' + n + 'Slot' + q2 + 'Preset'); }
      fsO = fsO.concat(['Module' + n, 'Operation' + n, 'SceneNumberOfStates' + n, 'Scene' + n, 'MacroColour' + n], pre1, ['SceneDoubleSwitch' + n, 'ScenePathSwitch' + n, 'SceneMIDIOut' + n, 'State2Scene' + n, 'State2MacroColour' + n], pre2,
        ['State2SceneDoubleSwitch' + n, 'State2ScenePathSwitch' + n, 'State2SceneMIDIOut' + n, 'UserFootSwitchText' + n, 'ModeNew' + n]);
      fsK['Module' + n] = rfStr('Unassigned'); fsK['Operation' + n] = rfStr(''); fsK['SceneNumberOfStates' + n] = { type: 10, value: 1 };
      fsK['Scene' + n] = { state: blob, type: 24 }; fsK['State2Scene' + n] = { state: blob, type: 24 };
      fsK['MacroColour' + n] = rfStr('Green', 4); fsK['State2MacroColour' + n] = rfStr('Red', 4);
      pre1.concat(pre2).forEach(function (k) { fsK[k] = rfStr('No Preset'); });
      ['SceneDoubleSwitch', 'ScenePathSwitch', 'State2SceneDoubleSwitch', 'State2ScenePathSwitch'].forEach(function (k) { fsK[k + n] = rfStr(/DoubleSwitch/.test(k) && f && f.dbl ? f.dbl : 'No Change', 4); });
      fsK['SceneMIDIOut' + n] = rfStr('--'); fsK['State2SceneMIDIOut' + n] = rfStr('--');
      fsK['UserFootSwitchText' + n] = rfStr(f ? f.text : ''); fsK['ModeNew' + n] = rfStr(f ? 'Scene' : 'Toggle', 4);
    }
    [['TapTempoColour', 'Turquoise'], ['SystemColour', 'Turquoise'], ['ColourGreen', 'Green'], ['ColourBlue', 'Blue'], ['ColourPink', 'Pink'], ['MetronomeColour', 'Yellow']].forEach(function (c) { fsK[c[0]] = rfStr(c[1], 4); });
    fsK.LastScene = { type: 10, value: -1 }; fsK.LastSceneState = { type: 10, value: 0 };
    fsO = fsO.concat(['TapTempoColour', 'SystemColour', 'ColourGreen', 'ColourBlue', 'ColourPink', 'LastScene', 'LastSceneState', 'MetronomeColour']);
    // expression: pedal A = Pedal1, B = Pedal2, up to 4 targets, heel/toe % = Min/Max
    function pedal(key, cfg) {
      var k = {}, o = [];
      for (var i = 1; i <= 4; i++) { o.push('Module' + i, 'Param' + i, 'Min' + i, 'Max' + i); k['Module' + i] = rfStr('Unassigned'); k['Param' + i] = rfStr(''); k['Min' + i] = { type: 0, value: 0 }; k['Max' + i] = { type: 0, value: 100 }; }
      o.push('AutoEngageMode', 'AutoEngageDelay');
      var pn = '페달 ' + (key === 'Pedal1' ? 'A' : 'B'), tg = isObj(cfg) ? cfg.targets : null, lim = exMode ? RF_EXP[exMode] : 4;
      // Off Pos is matched loosely ("toe_down"); the file gets the option it matched, not the text as typed
      var op = isObj(cfg) && typeof cfg.offPos === 'string' ? rfOpt(RF_OFFPOS, cfg.offPos) : -1;
      k.AutoEngageMode = rfStr(op >= 0 ? RF_OFFPOS[op].toUpperCase() : 'TOE UP', 4); k.AutoEngageDelay = { type: 0, value: cfg && typeof cfg.offDelay_ms === 'number' ? cfg.offDelay_ms : 0 };
      if (op >= 0) P.guess.push(pn + ' Auto-Engage Off Pos ' + RF_OFFPOS[op] + ' · Off Delay ' + (cfg.offDelay_ms || 0) + ' ms [추론]');
      if (key === 'Pedal1') { o.push('PedalMode'); k.PedalMode = rfStr(exMode || 'Classic', 4); }
      if (cfg != null && !isObj(cfg)) P.errors.push(pn + ': {targets} 객체여야 함');
      if (tg != null && !Array.isArray(tg)) { P.errors.push(pn + ': targets는 목록이어야 함'); tg = []; }
      // more targets than the mode takes were cut to 4 without a word (the file holds 4)
      if (tg && tg.length > lim) P.errors.push(pn + ': 대상 ' + tg.length + '개 (' + (exMode || '파일') + ' 최대 ' + lim + '개)');
      if (isObj(cfg) && (cfg.offPos != null || exMode === 'Auto-Engage') && op < 0) P.errors.push(pn + ': offPos ' + js(cfg.offPos) + ': Toe Up·Toe Down·Stop 중 하나');
      if (isObj(cfg) && (cfg.offDelay_ms != null || exMode === 'Auto-Engage') && !(typeof cfg.offDelay_ms === 'number' && cfg.offDelay_ms >= 0 && cfg.offDelay_ms <= 5000)) P.errors.push(pn + ': offDelay_ms ' + js(cfg.offDelay_ms) + ': 0~5000 숫자여야 함');
      (tg || []).forEach(function (t, i) {
        if (!isObj(t)) { P.errors.push(pn + ' 대상 ' + (i + 1) + ': {slot, param, heel, toe} 객체여야 함'); return; }
        var pct = function (x) { return typeof x === 'number' && isFinite(x) && x >= 0 && x <= 100; };
        if (!pct(t.heel) || !pct(t.toe)) { P.errors.push(pn + ' 대상 ' + (i + 1) + ': heel·toe는 0~100 숫자여야 함'); return; }
        var bx = bySlot[t.slot];
        if (!bx) { P.errors.push(pn + ': 슬롯 ' + t.slot + '에 블록이 없음'); return; } // E-EXP
        if (bx.skip || !t.param) { P.manual.push(pn + ': 슬롯 ' + t.slot + ' ' + (t.param || '파라미터 미정') + ' ' + t.heel + '→' + t.toe + ' %'); return; }
        var ps = RF.blocks[bx.block].p.filter(function (p) { return p[0] === t.param; })[0];
        if (!ps && !repo) { P.errors.push(pn + ': 슬롯 ' + t.slot + ' ' + t.param + '는 블록 목록에 없는 파라미터'); return; }
        if (!ps) { P.unknown.push(pn + ': 슬롯 ' + t.slot + ' ' + t.param + '는 블록 목록에 없는 파라미터'); P.manual.push(pn + ': 슬롯 ' + t.slot + ' ' + t.param + ' ' + t.heel + '→' + t.toe + ' % (블록 목록에 없는 키)'); return; }
        if (ps[1] === 'b' || ps[1] === 's' || ps[4]) { P.errors.push(pn + ': 슬롯 ' + t.slot + ' ' + t.param + '는 숫자 범위 파라미터가 아님'); return; }
        k['Module' + (i + 1)] = rfStr(bx.inst); k['Param' + (i + 1)] = rfStr(t.param); k['Min' + (i + 1)] = { type: 0, value: t.heel }; k['Max' + (i + 1)] = { type: 0, value: t.toe };
      });
      return { data: (function () { var x = {}; x[key] = rfNode(o, k, true); return x; })(), info: { version: RF.format } };
    }
    var peds = ex && isObj(ex.pedals) ? ex.pedals : {};
    if (exMode && exMode !== 'Classic') P.guess.push('페달 모드 ' + exMode + ' → PedalMode [추론]');
    var content = {
      FootSwitch: { data: { FootSwitch: rfNode(fsO, fsK, true) }, info: { version: RF.format } },
      Pedal1: pedal('Pedal1', peds.A), Pedal2: pedal('Pedal2', peds.B),
      data: { Patch: rfNode(patchOrder, patchKids, true) }, info: { version: RF.format }
    };
    // E-EXP (V08): an auto-engage block is a target of a pedal in Auto-Engage mode; without one (no expression, another
    // mode, not in targets) nothing switches it on and it was written without a word. A repo design: by hand
    var aeT = Object.create(null);
    if (exMode === 'Auto-Engage') ['A', 'B'].forEach(function (k) { var c = peds[k]; (isObj(c) && Array.isArray(c.targets) ? c.targets : []).forEach(function (t) { if (isObj(t)) aeT[t.slot] = 1; }); });
    P.blocks.forEach(function (x) {
      if (x.control !== 'auto-engage' || aeT[x.slot]) return;
      var t8 = '슬롯 ' + x.slot + ' ' + x.block;
      if (repo) P.manual.push(t8 + ': auto-engage 블록에 Auto-Engage 페달이 없음 → 기기 Hardware Assign에서 페달 지정');
      else P.errors.push(t8 + ': auto-engage 블록은 Auto-Engage 페달 대상이어야 함 (expression mode "Auto-Engage", pedals의 targets에 slot ' + x.slot + ')');
    });
    // nothing the file can hold (every block left for the device) and nothing else wrong: no empty .rig
    if (!P.blocks.length && !P.errors.length) P.errors.push('파일에 넣을 블록이 없음');
    if (P.errors.length) { P.guess.length = g0; return P; }
    P.file = rfJSON({ author: '', color: 4, content: rfJSON(content), id: rfUuid(), order: 0, prog_num: -1, readonly: false });
    P.fileName = (P.name.replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '_') || 'AI_TONE') + '.rig';
    return P;
  }
  function rigShare(name, text, done) {
    try {
      var file = new File([text], name, { type: 'application/octet-stream' });
      if (!navigator.canShare || !navigator.canShare({ files: [file] })) { done('공유를 지원하지 않음 · 파일로 저장 사용'); return; }
      navigator.share({ files: [file], title: name }).then(function () { done('공유함: ' + name); }, function (e) { done(e && e.name === 'AbortError' ? '공유를 취소했습니다' : '공유 실패 · 파일로 저장 사용'); });
    } catch (e) { done('공유 실패 · 파일로 저장 사용'); }
  }
  function canShareFile() { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.rig', { type: 'application/octet-stream' })] })); } catch (e) { return false; } }
  // the save row and what is left for the device, shared by the rig entry sheet and the AI tone screen
  function rigFileCard(src, P) {
    var ok = !!P.file, sv = function (t) { return '<b class="is">' + t + '</b>'; };
    return '<div class="row snd-go"><button type="button" class="btn' + (/^ai/.test(src) ? ' pri' : '') + '" data-rigsave="' + esc(src) + '"' + (ok ? '' : ' disabled') + '>기기용 .rig 저장</button>' +
      (ok && canShareFile() ? '<button type="button" class="btn" data-rigshare="' + esc(src) + '">공유 (Dropbox로)</button>' : '') + '<span id="rigmsg" class="small" role="status"></span></div>' +
      (P.errors.length ? '<p class="small"><b>파일로 못 만듦</b></p><ul class="small">' + P.errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' : '') +
      '<h4 class="sech">기기에 넣기</h4><ol class="stps">' +
        '<li>' + SIGN.step(1) + '<div>.rig → 아이폰 Dropbox 앱<p class="small mut">공유 → Dropbox 또는 파일 앱에서 옮기기</p></div></li>' +
        '<li>' + SIGN.step(2) + '<div>' + SIGN.path('Browse > Dropbox > 파일 > Load') + '</div></li>' +
        '<li>' + SIGN.step(3) + '<div>소리·Scene 확인 뒤 ' + SIGN.path('Save') + '</div></li>' +
        '<li>' + SIGN.step(4) + '<div>고치기: 리모컨에서 복사본 만들기<p class="small mut">TST-로 시작하지 않는 Rig는 리모컨에서 읽기만</p><p>' + remOne() + '</p></div></li></ol>' +
      '<details class="more"><summary><span>처음 한 번: Bank 전환 스위치</span></summary><p class="setl">' + SIGN.path('Global Settings > General > Assign Looper Footswitch') + sv('Bank A/B') + '</p><p class="setl">' + SIGN.path('Footswitch Function') + sv('On Release') + '</p>' +
        '<p class="small mut">모든 Rig 공통, 파일에 안 들어감 · FS2 길게로 Bank A/B 오감 (기본값이면 루퍼가 열림 · 배우기 › 처음 사용 ' + linkify('F02') + ')</p></details>' +
      (P.manual.length ? '<details class="more"' + (/^ai/.test(src) ? ' open' : '') + '><summary><span>기기에서 직접 넣을 것</span><span class="n">' + P.manual.length + '</span></summary><ul class="small">' + P.manual.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></details>' : '') +
      (P.guess.length ? '<details class="more"' + (/^ai/.test(src) ? ' open' : '') + '><summary><span>추정으로 넣은 것 (기기에서 확인)</span><span class="n">' + P.guess.length + '</span></summary><ul class="small">' + P.guess.map(function (e) { return '<li>' + linkify(e) + '</li>'; }).join('') + '</ul></details>' : '') +
      '<p class="small mut">' + SIGN.proof('ok', { n: '기기 확인됨', bare: true }) + ' ' + linkify('Prime 형식 파일 · 기기에서 열림 확인 (2026-12-07, Dropbox로 넣은 LEMON-DT) · 값·Scene이 설계와 같은지는 아직 (22 문서 2.1장·4.1)') + '</p>';
  }
  // the Scenes of a design as a table, as the unit lists them: a row a block, a column a Scene, ● ○ – and the pedal of an Auto-Engage
  // block; cols [{slot, block}], rows [{name, say, st: {slot: 'O' | 'X' | '-' | 'A'}, side}]
  function scTable(cols, rows, side) {
    var many = rows.length > 3;
    return (many ? '<p class="rg-scl small mut">' + rows.map(function (s) { return '<span class="nowrap">' + esc(s.name) + '</span>'; }).join(' · ') + '</p>' : '') + '<div class="tblwrap sctw"><table class="tbl sct' + (many ? ' many' : '') + '"><thead><tr><th></th>' + rows.map(function (s) { var t = scTwo(s.name); return '<th scope="col" aria-label="' + esc(s.name + (s.say ? ' ' + s.say : '')) + '"><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></th>'; }).join('') + '</tr></thead><tbody>' + cols.map(function (c) {
      return '<tr><th scope="row"><span class="bn">' + SIGN.plate(c.block, 'on', { size: 'xs', mute: true }) + '<i>' + c.slot + '</i><span>' + esc(c.block) + '</span></span></th>' + rows.map(function (s) {
        var v = s.st[c.slot];
        return '<td>' + (v === 'A' ? SIGN.get('pedal', { n: '페달 Auto-Engage', bare: true }) : v === 'O' ? SIGN.state('on') : v === 'X' ? SIGN.state('off') : v === '-' ? SIGN.state('same').replace('그대로', '유지') : esc(v || '?')) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>' + (side ? '<tfoot><tr><th scope="row">Doubling A/B</th>' + rows.map(function (s) { return '<td><b>' + esc(s.side || '') + '</b></td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>';
  }
  function rigSrc(src) {
    var m = /^(rig|ai):(.+)$/.exec(src || '');
    if (!m) return null;
    if (m[1] === 'rig') return RF.designs[m[2]] || null;
    var t = aiTones().filter(function (x) { return x.id === m[2]; })[0];
    return t ? t.d : null;
  }

  // ------------------------------------------------------------ AI tones: ask an AI for a rig design, check it, save it as .rig
  var AIK = 'flexrig.aitones', AIMEM = null;
  function aiTones() {
    if (AIMEM) return AIMEM;
    try { var a = JSON.parse(lsGet(AIK) || '[]'); AIMEM = Array.isArray(a) ? a.filter(function (x) { return isObj(x) && x.id && isObj(x.d); }) : []; } catch (e) { AIMEM = []; }
    return AIMEM;
  }
  function aiStore() { return lsSet(AIK, JSON.stringify(aiTones())); }
  // the design out of an AI answer: the JSON may sit inside ``` fences or between sentences
  function aiParse(text) {
    var s = String(text || ''), re = /```([a-z]*)[^\n]*\n?([\s\S]*?)```/gi, m, fences = [], x;
    // a phone's keyboard or a chat may have turned the quotes: read once more with straight ones
    function read(u) { try { return { d: JSON.parse(u) }; } catch (e) { try { return { d: JSON.parse(u.replace(/[\u201c\u201d\u201e\u201f]/g, '"').replace(/[\u2018\u2019]/g, "'")) }; } catch (f) { return null; } } }
    while ((m = re.exec(s))) fences.push(m);
    // a ```json fence first, then any fence that parses, then the outer braces of the whole answer
    fences.sort(function (x, y) { return (y[1].toLowerCase() === 'json') - (x[1].toLowerCase() === 'json'); });
    for (var i = 0; i < fences.length; i++) {
      var fa = fences[i][2].indexOf('{'), fb = fences[i][2].lastIndexOf('}');
      if (fa < 0 || fb < fa) continue;
      x = read(fences[i][2].slice(fa, fb + 1));
      if (x) return x;
    }
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0) return { err: 'JSON을 찾지 못함 ({ … } 부분이 없음)' };
    return (b > a && read(s.slice(a, b + 1))) || { err: NOJSON };
  }
  var NOJSON = '완전한 JSON이 아님 · 처음 { 부터 끝 } 까지 붙여넣기';
  var AICAT = null;
  function aiCatalog() {
    if (AICAT) return AICAT;
    // the same list rigPlan holds an AI answer to (RF_NOAI)
    return (AICAT = Object.keys(RF.blocks).sort().filter(function (n) { return !RF_NOAI.g[RF.blocks[n].g] && !RF_NOAI.n[n]; }).map(function (n) {
      var ps = RF.blocks[n].p, keys = {};
      ps.forEach(function (p) { keys[p[0]] = 1; });
      return n + ' (' + RF.blocks[n].g + '): ' + ps.filter(function (p) {
        return ['Doubling', 'DoubleMode', 'Width', 'Balance'].indexOf(p[0]) < 0 && !(/2$/.test(p[0]) && keys[p[0].slice(0, -1)] && keys.Doubling);
      }).map(function (p) {
        if (p[4]) return p[0] + ' [' + p[4].join('|') + ']';
        if (p[1] === 'b') return p[0] + ' true/false';
        if (p[1] === 's') return p[0] + ' 글자';
        return p[0] + ' ' + (p[2] != null ? p[2] + '~' + p[3] : '숫자');
      }).join(', ');
    }).join('\n'));
  }
  function aiRequest(wish) {
    return ['HeadRush Flex Prime(펌웨어 5.2) Rig를 설계해 주세요. 답은 아래 형식의 JSON 하나 (설명은 JSON의 note 칸에).', '',
      '원하는 소리: ' + (wish || '(여기에 적기)'), '',
      '규칙',
      '- 블록 이름·파라미터 키·선택지는 맨 아래 목록의 글자 그대로. 값은 목록 범위 안 (기기 화면 단위: dB·Hz·ms·0~100)',
      '- rig 이름은 영문·숫자·공백 24자 안 (한글 이름은 파일과 기기에 못 들어감)',
      '- slot 1~14, 신호는 1 → 14 한 줄 (path "Straight"). 블록은 10개 안팎 (CPU 여유)',
      '- 앰프는 Amp 블록 params.Type(모델) + Cab 블록 CabType·MicType. 클론·IR·NAM은 기기에 파일이 있어야 해서 쓰지 않음',
      '- Scene은 "A1 이름"~"A3 이름", "B1 이름"~"B3 이름" (이름은 영문 대문자 짧게). 블록 slot마다 빠짐없이 "O" 켜짐 · "X" 꺼짐 · "-" 그대로 ("-"는 control "manual"·"auto-engage" 블록만, control 없으면 "scene")',
      '- savedScene = 처음 켜질 Scene, Scene끼리 음량이 비슷하게 (드라이브 Scene에서 Level 조정)',
      '- tempo: {"mode":"Fixed","bpm":숫자} 또는 {"mode":"Current"}',
      '- 익스프레션 페달을 쓰면 expression: {"mode":"Classic","pedals":{"A":{"targets":[{"slot":번호,"param":"키","heel":0,"toe":100}]}}} (heel·toe는 범위의 %, 페달마다 대상 Classic 1개 · Advanced 4개 · Auto-Engage 2개까지)',
      '- control "auto-engage" 블록 (페달을 움직이면 켜짐): 모든 Scene에서 "X" 또는 "-" ("O" 안 됨) · expression mode "Auto-Engage" 페달의 targets에 넣기 · 그 페달(pedals.A 또는 B)에 offPos ("Toe Up"·"Toe Down"·"Stop")와 offDelay_ms (0~5000) 필수',
      '- settings·io는 빼도 됨. 쓰면 settings는 객체 목록 [{"label":"화면 이름","key":"목록 키","value":값}], io는 {"input":[{"label":"Input Gain","value":숫자,"unit":"dB"}]} (label은 Input Gain·Gate Thrsh만, output 값은 파일에 못 넣음)',
      // v0.25.0 review: the io rules the check applies (V09-V12), so an answer is not refused for a rule it was not told
      '- io 값: Input Gain -60~12 dB, Gate Thrsh -120~0 dB, unit은 "dB", 같은 label은 한 번만, io 키는 input·output만',
      '- 기타: Cort 싱글·험버커 / 출력: Yamaha THR-II AUX 또는 헤드폰', '',
      '형식 예',
      JSON.stringify({ schema: 'rigdesign/0.3', rig: 'WARM CLEAN', note: '설계 의도와 연주 팁', path: 'Straight', tempo: { mode: 'Current' }, savedScene: 'A1 CLEAN',
        blocks: [{ slot: 1, block: 'Gray Comp', params: { Sustain: 40, Level: 50 }, role: '고른 클린' }, { slot: 6, block: 'Amp', params: { Type: '65 Black SR', GainA: 30, Bass: 45, Mid: 50, Treble: 60, Master: 50 }, role: '클린 앰프' },
          { slot: 7, block: 'Cab', params: { CabType: '2x12 Black Panel Duo', MicType: 'Dyn 57' }, role: '캐비닛' }, { slot: 12, block: 'Spring Reverb', params: { Mix: 20 }, role: '공간' }],
        scenes: { 'A1 CLEAN': { 1: 'O', 6: 'O', 7: 'O', 12: 'O' }, 'A2 DRY': { 1: 'O', 6: 'O', 7: 'O', 12: 'X' } } }, null, 1), '',
      '블록 목록 (이름 (분류): 키 범위 / 키 [선택지])', aiCatalog()].join('\n');
  }
  V.ai = function (p) {
    var list = aiTones();
    if (p[0]) {
      var t = list.filter(function (x) { return x.id === p[0]; })[0];
      if (!t) return '<p><a href="#ai">‹ AI 톤</a></p><p>이 AI 톤을 찾지 못했습니다 (다른 브라우저에 저장됐거나 지워짐).</p>';
      var P = rigPlan(t.d), d = t.d;
      var sc = P.scenes.length ? scTable(P.blocks.map(function (b) { return { slot: b.slot, block: b.inst }; }), P.scenes.map(function (s) {
        var st = {};
        P.blocks.forEach(function (b) { st[b.slot] = s.raw[String(b.slot)] || '-'; });
        return { name: s.name, say: 'FS' + ((s.fs - 1) % 3 + 1) + (s.fs > 3 ? ' B' : ' A'), st: st };
      })) : '';
      return '<p><a href="#ai">‹ AI 톤</a></p><h2>' + esc(P.name || t.name) + ' <span class="mut small">' + esc(aiOwn(t) ? aiOwn(t) + ' · ' : '') + 'AI 톤</span></h2>' +
        '<div class="row" style="margin:6px 0 8px">' + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</div>' +
        (d.note ? '<p class="small">' + esc(d.note) + '</p>' : '') +
        '<h3 class="sech">기기로 보내기</h3>' + rigFileCard('ai:' + t.id, P) +
        // v0.24.1: a tone saved before a stricter check cannot make a file now: the text to send back to the AI
        (P.errors.length ? '<div class="card"><h3>AI에게 고쳐 달라고 하기</h3><p class="small mut">이 톤은 저장한 뒤 검사가 엄격해져 파일로 못 만듦 · 아래 글을 AI에게 보내고 답을 AI 톤 만들기의 2번에 넣기</p>' +
          '<div class="field"><label for="aifix">AI에게 다시 보낼 글</label><textarea id="aifix" class="entry mono" readonly>' + esc(aiFixText(P.errors, d)) + '</textarea></div>' +
          '<div class="row"><button type="button" class="btn pri" data-aifix="1">고칠 글 복사</button><span id="aifixmsg" class="small" role="status"></span></div></div>' : '') +
        '<h3 class="sech">블록</h3><ol class="elist">' + P.blocks.map(function (b) {
          var ks = Object.keys(b.vals);
          return '<li>' + SIGN.plate(b.inst, 'on', { plain: true }) + '<div class="eb"><p class="en"><b>' + esc(b.inst) + '</b><span class="small mut"><i>' + b.slot + '</i> ' + esc(b.role) + '</span></p>' +
            (ks.length ? '<ul class="rg-vals">' + ks.map(function (k) { var v = b.vals[k]; return '<li><span class="k">' + esc(k) + '</span><b>' + esc(v.type === 1 ? (v.state ? 'On' : 'Off') : (v.string != null ? v.string : v.value)) + '</b></li>'; }).join('') + '</ul>' : '<p class="small mut">기본값</p>') + '</div></li>';
        }).join('') + '</ol>' + (sc ? '<h3 class="sech">Scene</h3>' + sc : '') +
        '<details class="fold"><summary><b>설계 JSON</b> <span class="small mut">AI에게 고쳐 달라고 할 때</span></summary><textarea id="exportbox" class="entry mono" readonly aria-label="설계 JSON">' + esc(JSON.stringify(d, null, 1)) + '</textarea>' +
        '<div class="row"><button type="button" class="btn" data-copy="1">복사</button><span id="copymsg" class="small" role="status"></span></div></details>' +
        '<div class="row aidel"><button type="button" class="btn warn" data-aidel="' + esc(t.id) + '">' + (UI.aiDel === t.id ? '한 번 더 누르면 지움' : '이 AI 톤 지우기') + '</button></div>';
    }
    return '<p><a href="#tone">‹ 설계</a></p><h2>AI 톤 만들기</h2>' +
      '<ol class="stps big"><li>' + SIGN.step(1) + '<div><h3>AI에게 부탁하기</h3><div class="field"><label for="aiwish">원하는 소리</label><textarea id="aiwish" placeholder="예: 따뜻한 재즈 클린, 솔로 때 살짝 드라이브">' + esc(UI.aiWish || '') + '</textarea></div>' +
      '<div class="row"><button type="button" class="btn pri" data-aicopy="1">요청문 복사</button><span id="aicopymsg" class="small" role="status"></span></div>' + SIGN.note('요청문: Claude 같은 AI 대화에 붙여넣기 · 기기 블록·값 범위 목록이 함께 들어감') +
      '<details class="more"><summary><span>요청문 보기</span></summary><p class="small">복사가 안 되면 칸을 길게 눌러 전체 선택</p><textarea id="aireq" class="entry mono" readonly aria-label="AI 요청문">' + esc(aiRequest((UI.aiWish || '').trim())) + '</textarea></details></div></li>' +
      '<li>' + SIGN.step(2) + '<div><h3>AI 답 넣기</h3><label class="btn tp-pick">JSON 파일 고르기<input type="file" id="aifile" accept=".json,.txt,application/json,text/plain"></label>' +
      '<div class="field"><label for="aibox">또는 AI 답 붙여넣기</label><textarea id="aibox" placeholder="{&quot;rig&quot;: …} · 설명이 섞여 있어도 됨">' + esc(UI.aiBox || '') + '</textarea></div>' +
      '<button type="button" class="btn" data-aicheck="1">검사 후 저장</button><div id="aimsg" class="small" role="status">' + (UI.aiMsg || '') + '</div>' +
      (UI.aiFix ? '<div class="field"><label for="aifix">AI에게 다시 보낼 글</label><textarea id="aifix" class="entry mono" readonly>' + esc(UI.aiFix) + '</textarea></div>' +
        '<div class="row"><button type="button" class="btn" data-aifix="1">고칠 목록 복사</button><span id="aifixmsg" class="small" role="status"></span></div>' : '') + '</div></li></ol>' +
      '<h3 class="sech">저장한 AI 톤</h3>' + (list.length ? '<ul class="setlist">' + list.map(aiCard).join('') + '</ul>' : '<p class="small mut">아직 없음</p>') +
      (AIMEM && UI.aiNoStore ? '<p class="small">이 브라우저에 저장하지 못함: 이 화면에서만 남음</p>' : '');
  };
  // the text that asks the AI to fix a design: the problems, and the design itself when it is not in that chat any more
  function aiFixText(bad, d) {
    return '이 Rig 설계 JSON에 아래 문제가 있습니다. 앞의 블록 목록 그대로 고쳐서 JSON 전체를 다시 주세요.\n' + bad.map(function (e) { return '- ' + e; }).join('\n') +
      (d ? '\n\n설계 JSON:\n' + JSON.stringify(d, null, 1) : '');
  }
  // the name a tone was given where the file's name cannot hold it; a tone of before has it in its design only
  function aiOwn(t) { var x = t.o || (t.d && (t.d.rig || t.d.name)) || ''; return x && String(x) !== t.name ? String(x) : ''; }
  function aiCard(t) {
    var nb = rigPlan(t.d).errors.length;
    return '<li><a href="' + H('ai', t.id) + '"><span class="grow"><span class="rn">' + esc(aiOwn(t) || t.name) + '</span><span class="who">' + esc((aiOwn(t) ? t.name + ' · ' : '') + (t.d.blocks || []).length + '블록 · ' + Object.keys(t.d.scenes || {}).length + ' Scene · ' + String(t.t || '').slice(0, 10) + (nb ? ' · 고칠 것 ' + nb : '')) + '</span></span><span class="chev" aria-hidden="true"></span></a></li>';
  }
  function aiCheck(text) {
    var r = aiParse(text);
    UI.aiFix = '';
    if (r.err) { UI.aiMsg = esc(r.err); redraw('#aimsg'); return; }
    var P = rigPlan(r.d), bad = P.errors;
    if (bad.length) {
      UI.aiMsg = '<b>고칠 것 ' + bad.length + '건</b><ul>' + bad.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>';
      UI.aiFix = aiFixText(bad);
      redraw('#aimsg'); return;
    }
    // v0.34.2 (m2-11): no two tones with one name (the file and the Rig on the unit carry it too); o: the name of the answer where it
    // is another one (Korean is left out of the file's name, see rigPlan)
    var id = 'T' + Date.now().toString(36), raw = String(r.d.rig || r.d.name || ''), nm = P.name, n = 1, t;
    function used(x) { return aiTones().some(function (q) { return String(q.name).toLowerCase() === x.toLowerCase(); }); }
    while (used(nm)) { n++; nm = P.name.slice(0, 23 - String(n).length).trim() + ' ' + n; }
    if (nm !== P.name) r.d.rig = nm;
    t = { id: id, name: nm, t: stamp(), d: r.d };
    if (raw && raw !== P.name) t.o = raw.slice(0, 60);
    aiTones().unshift(t);
    UI.aiNoStore = !aiStore(); UI.aiMsg = ''; UI.aiBox = ''; UI.aiFix = '';
    location.hash = H('ai', id);
  }

  // v0.28.0 (plan v0.28.0 rulings 7, 10): '저장 Scene' reads 설계 시작 Scene (the design's, not the unit's); 폰 리모컨 설정
  // opens the 처음 설정 screen
  V.send = function (p) {
    var r = RIG[p[0] || ''];
    if (!r) {
      return '<p><a href="#tone">‹ 설계</a></p><h2>입력표</h2><p class="small mut">Rig 선택</p><ul class="setlist rigs">' + D.rigs.map(function (x) {
        return '<li><a href="' + H('send', x.id) + '"><span class="grow"><span class="rn">' + esc(x.title) + '</span><span class="who">' + esc(x.id) + '</span></span><span class="chev" aria-hidden="true"></span></a></li>';
      }).join('') + '</ul>';
    }
    var dbl = r.blocks.some(function (b) { return b.doubling; }), f = r.footswitch || {}, tp = r.tempo || {}, ex = r.expression;
    var scen = scTable(r.blocks, r.scenes.map(function (sc) {
      var st = {};
      r.blocks.forEach(function (b) { st[b.slot] = b.control === 'auto-engage' ? 'A' : sc.states[String(b.slot)]; });
      return { name: sc.name, st: st, side: sc.doubling };
    }), dbl);
    var ped = ex ? Object.keys(ex.pedals || {}).map(function (k) {
      var pd = ex.pedals[k];
      return pd.targets.map(function (t) {
        return '<li>' + SIGN.plate(t.block, 'on', { size: 'sm', plain: true }) + '<span class="grow"><b>' + esc(t.block) + '</b><span class="small mut"><i>' + t.slot + '</i> ' + esc(t.param || '?') + '</span></span><span class="n">EXP ' + esc(k) + '</span>' +
          '<div class="rg-rng set" role="img" aria-label="' + esc('EXP ' + k + ': 슬롯 ' + t.slot + ' ' + t.block + ' > ' + (t.param || '?') + ' ' + t.heel + '→' + t.toe) + '"><small>힐 ' + t.heel + '</small><i style="--a:0%;--b:100%;--p:0%"></i><small>토 ' + t.toe + '</small></div></li>';
      }).join('') + (pd.offPos ? '<li class="small mut">EXP ' + esc(k) + ' · Off Pos ' + esc(pd.offPos) + ' · Off Delay ' + esc(pd.offDelay) + ' ms</li>' : '');
    }).join('') : '';
    // v0.34.1: one block after the other as they are typed in on the unit: plate, name, each value with its place on its scale
    return '<p><a href="' + H('rig', r.id) + '">‹ ' + esc(r.title) + '</a></p><h2>입력표 <span class="mut">' + esc(r.title) + '</span></h2>' + SIGN.note('기기 화면에서 슬롯 순서대로 입력') +
      '<dl class="kv small"><dt>경로</dt><dd>' + esc(r.path) + '</dd><dt>스위치</dt><dd class="fsl">' + esc(f.function || '—') + (f.fs2Hold ? '<span class="fsx">' + SIGN.fs('hold', 2) + esc(f.fs2Hold) + '</span>' : '') + '</dd><dt>Rig Tempo</dt><dd>' + esc((tp.mode || '—') + (tp.bpm ? ' ' + tp.bpm + ' BPM' : '')) + '</dd><dt>설계 시작 Scene</dt><dd>' + esc(r.savedScene) + '</dd></dl>' + SIGN.note('설계 시작 Scene: 블록 상태를 이 Scene과 같게 두고 저장') +
      '<h3 class="sech">시작값 ' + SIGN.proof('own', { n: '값은 시작값 [실험값]', w: '실험값' }) + '</h3><ol class="elist">' + r.blocks.map(function (b) {
        return '<li>' + SIGN.plate(b.block, plState(stateOf(b, sceneByName(r, r.savedScene)))) + '<div class="eb"><p class="en">' + blkName(b) + '<span class="small mut"><i>' + b.slot + '</i> ' + esc([b.sides.A && (b.sides.A.model !== undefined || b.sides.A.cab !== undefined) ? b.block : '', b.preset ? presetLine(b) : '', b.ctlLabel === 'Scene' ? '' : b.ctlLabel].filter(Boolean).join(' · ')) + '</span></p>' +
          (b.doubling ? ['A', 'B'] : ['A']).map(function (k) { var v = b.sides[k]; return !v ? '' : (b.doubling ? '<p class="sd"><i class="rg-ab">' + k + '</i></p>' : '') + (v.mic !== undefined ? '<p class="mc"><span class="k">Mic</span><b>' + esc(v.mic || '미설정') + '</b></p>' : '') + (v.mic !== undefined && !v.params.length ? '' : valGrid(b, v, { plain: true, adv: k === 'A' })); }).join('') + '</div></li>';
      }).join('') + '</ol><h3 class="sech">Scene</h3>' + scen +
      (ped ? '<h3 class="sech">페달 · ' + esc(ex.mode) + '</h3><div class="rg-ped"><ul>' + ped + '</ul></div>' : '') +
      '<div class="folds rg-folds"><details><summary><b>텍스트로 복사</b></summary><textarea id="exportbox" class="entry mono" readonly aria-label="입력표 텍스트">' + esc(entryText(r)) + '</textarea>' +
      '<div class="row"><button type="button" class="btn" data-copy="1">복사</button></div><p id="copymsg" class="small" role="status"></p></details>' +
      '<details class="snd"><summary>' + SIGN.svg('M12 15V3.5M7.5 8 12 3.5 16.5 8M4.5 14v5.5h15V14') + '<span class="grow"><b>파일로 보내기</b></span><span class="n">.rig · Dropbox</span></summary><div>' + SIGN.note('파일로 보내기: 기기용 .rig 저장 · Dropbox로 넣기 (기기에서 열림 확인)') +
      rigFileCard('rig:' + r.id, rigPlan(RF.designs[r.id], true)) +
      '<h4 class="sech">넣은 뒤 한 번: 값·Scene 비교</h4><ul class="pts small"><li>설계 ' + esc(String((RF.designs[r.id] || {}).version || '')) + ' · 기기에 넣은 파일이 이보다 옛 판이면 다시 저장해 Load</li><li>v0.18.0 전에 저장한 파일은 앰프 Gain이 빠져 있어 다시 저장</li><li>' + linkify('기기 화면의 블록 값·Scene 켜짐·스위치 글자가 이 입력표와 같은지, 같은 이름 Rig가 덮어써지는지 대화에 한 줄') + '</li><li>' + linkify('Rig 파일 메뉴에 Export가 보이면 H-33 기록 (22 문서 4.1)') + '</li></ul>' +
      '<div class="row snd-go"><a class="btn" href="' + H('diag', 'item', 'H-33') + '">H-33 기록하기</a></div>' +
      '<h4 class="sech">리모컨 (Wi-Fi)</h4><p class="small">' + linkify('이 페이지에서 기기로는 못 보냄(https → http 차단) · 기기 주소에서 뜨는 리모컨으로 블록 켜기·값 조정·블록 넣기 (TST 복사본에서, 22 문서 3.2)') + '</p>' +
      '<div class="row snd-go"><a class="btn" href="#remote--setup">리모컨 설정</a></div></div></details></div>';
  };

  // ------------------------------------------------------------ phone remote (22 doc 3.2): web/flexrig.user.js runs on the device address
  // v0.28.0 (GPT review v0.9.0 U9, plan v0.28.0 ruling 6): #remote was one page of 5,905 px at 320 x 568 (setup at y 1168,
  // 자리 바꾸기 at y 2993) and every search row opened its top. Now a hub in the shape of #tone: 기기 조작 열기 (the shared
  // remoteRow) apart from 사용법 읽기, one row per task screen (#remote--setup … --safety) holding today's cards and steps;
  // any other argument is the hub (an old link, the remote's own 리모컨 매뉴얼 link to …/#remote). v0.29.0 (GPT review
  // v0.10.0 U10): #remote--swap and #remote--dup are screens too (they opened 매일 쓰기 1,300 to 1,800 px down, out of
  // sight of its title and source line)
  // [screen, name, what it holds (its accessible name and the search), its sign]
  var REMSEC = [
    ['setup', '처음 설정', 'Userscripts 설치 · 허용 · 책갈피', 'M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14'],
    ['daily', '매일 쓰기', '열기 · 리모컨 네 탭 · Scene · 저장', 'edit'],
    ['swap', 'Scene 복사와 자리 바꾸기', 'TST 복사본 · Scene 창 · 두 Scene 이름 확인', 'M7 8h11l-3.5-3.5M17 16H6l3.5 3.5'],
    ['dup', '같은 블록 하나 더', '시험 기능 · 블록 화면 · Scene마다 다른 값', 'M4.5 4.5h10v10h-10zM18 9v10.5H9'],
    ['help', '연결 안 됨', '공식 편집기 · 허용 · 이름 주소', 'warn'],
    ['update', '새 버전 받기', 'Userscripts 업데이트 확인', 'rd'],
    ['safety', '안전', 'TST 복사본 · 쓰는 것 · 한계', 'lock']
  ];
  // ------------------------------------------------------------ the guide of the remote in pictures (v0.34.1, builder C)
  // GD draws small true pictures of the remote's own screens (358 wide, out of KD's signs and the tokens of the manual), with
  // numbers on them; gdCaps() gives each number a caption of a few words, its sentence one tap behind it. A tap on the picture
  // opens the caption of the nearest number (gdTap); the picture itself is one image with one name for a screen reader.
  var GD = (function () {
    var G = {}, S = KD.s, X = {
      mag: 'M10.5 4.5a6 6 0 1 0 0 12 6 6 0 1 0 0-12M15 15l4.5 4.5', undo: 'M7.5 5 4 8.5 7.5 12M4.5 8.5H14a5 5 0 0 1 0 10H9', star: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z',
      phone: 'M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3zM10.5 18.2h3', code: 'M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5', shop: 'M12 5 6.5 16.5M12 5l5.5 11.5M5.5 13.5h13',
      into: 'M7.5 10H4.5A1.500 1.500 0 0 0 3 11.500v7A1.500 1.500 0 0 0 4.500 20h15a1.500 1.500 0 0 0 1.500-1.500v-7a1.500 1.500 0 0 0-1.500-1.500h-3M12 3v11.500M8 11l4 4 4-4', note: 'M6 3.500h12v17H6zM9 8h6M9 12h6M9 16h3.500',
      share: 'M12 14V4M8.5 7 12 3.5 15.5 7M7 10.5H5.5v9h13v-9H17', plus: 'M12 5.5v13M5.5 12h13', link: 'M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1', down: 'M6.5 9.5 12 15l5.5-5.5'
    };
    G.x = X;
    function f1(n) { return Math.round(n * 10) / 10; }
    G.t = function (x, y, s, c) { return '<text x="' + x + '" y="' + y + '"' + (c ? ' class="' + c + '"' : '') + '>' + esc(s) + '</text>'; };
    G.r = function (x, y, w, h, r, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" class="' + c + '"/>'; };
    G.l = function (d, c) { return '<path class="' + (c || 'ln') + '" d="' + d + '"/>'; };
    // an icon of 24 units at x, y, z px wide
    G.i = function (d, x, y, z, c) { return '<path class="ic' + (c ? ' ' + c : '') + '" transform="translate(' + x + ' ' + y + ') scale(' + f1(z / 24 * 100) / 100 + ')" d="' + (S[d] || X[d] || d) + '"/>'; };
    G.p = function (k, st, x, y, z) {
      return '<g class="kc-' + k + ' pl ' + (st || 'on') + '" transform="translate(' + x + ' ' + y + ')"><rect width="' + z + '" height="' + z + '" rx="' + f1(z * 0.28) + '"/><path transform="translate(' + f1(z * 0.19) + ' ' + f1(z * 0.19) + ') scale(' + f1(z * 0.62 / 24 * 100) / 100 + ')" d="' + S[k] + '"/></g>';
    };
    // a cell of the Scene columns: ● ○ –
    G.d = function (st, x, y, c) { return st === 'same' ? G.l('M' + (x - 5) + ' ' + y + 'h10', 'dsh' + (c ? ' ' + c : '')) : '<circle class="' + (st === 'on' ? 'don' : 'dof') + (c ? ' ' + c : '') + '" cx="' + x + '" cy="' + y + '" r="' + (st === 'on' ? 5.5 : 4.6) + '"/>'; };
    G.n = function (n, x, y) { return '<g class="nm" data-n="' + n + '" transform="translate(' + x + ' ' + y + ')"><circle r="10"/><text y="4">' + n + '</text></g>'; };
    // where the finger goes
    G.tap = function (x, y) { return '<circle class="tp1" cx="' + x + '" cy="' + y + '" r="11"/><circle class="tp0" cx="' + x + '" cy="' + y + '" r="5"/>'; };
    G.seg = function (x, y, w, on, words) {
      var z = w / 3, st = ['on', 'off', 'same'], h = G.r(x, y, w, 28, 9, 'gr') + G.r(x + 2 + z * on, y + 2, z - 4, 24, 7, 'p3');
      return h + [0, 1, 2].map(function (i) { return words ? G.t(f1(x + z * (i + 0.5)), y + 18, words[i], 'c' + (i === on ? '' : ' m')) : G.d(st[i], f1(x + z * (i + 0.5)), y + 14, i === on ? 'w' : ''); }).join('');
    };
    G.val = function (x, y, name, v, p) { return G.t(x, y, name, 'b') + G.t(x + 6, y + 26, '−', 'm big') + G.t(x + 74, y + 24, v, 'b c') + G.r(x + 42, y + 32, 64, 5, 2.5, 'p3') + G.r(x + 40 + p * 64, y + 28, 4, 13, 2, 'wh') + G.t(x + 134, y + 26, '+', 'm big'); };
    G.frame = function (w, h) { return G.r(0.5, 0.5, w - 1, h - 1, 18, 'fr'); };
    G.svg = function (h, name, body, o) { return '<figure class="gdf' + (o && o.cls ? ' ' + o.cls : '') + '"><svg class="gdp" viewBox="0 0 358 ' + h + '" role="img" aria-label="' + esc(name) + '">' + body + '</svg></figure>'; };
    var COL = [214, 258, 302], NM = { comp: 'Gray Comp', drive: 'Palace OD', amp: 'Amp', mod: 'C2 Chorus', vol: 'Volume', eq: 'Graphic EQ', delay: 'BBD Delay' };
    function row(k, st, y, z) { return G.p(k, st, 16, y - 13, 26) + G.t(52, y + 5, NM[k], st === 'off' ? 'm n14' : 'n14') + (z || []).map(function (s, i) { return G.d(s, COL[i], y, i === 2 ? 'w' : ''); }).join(''); }
    function grip(y) { return G.l('M329 ' + (y - 3) + 'h14M329 ' + (y + 3) + 'h14', 'ic'); }
    function vol(y) { return G.t(228, y, '−1', 'm c') + G.t(280, y, '+1.0 dB', 'b c n14') + G.r(258, y + 7, 44, 3, 1.5, 'p3') + G.r(281, y + 4, 3, 9, 1.5, 'wh') + G.t(332, y, '+1', 'm c'); }
    function now(x, y) { return G.r(x, y, 34, 18, 5, 'nw') + G.t(x + 17, y + 13, '지금', 'c ni'); }
    // ---- the screens
    G.open = function () {
      return G.svg(134, '기기와 아이폰이 같은 Wi-Fi, 그 아래 Safari 주소창', SIGN.device({}, { big: true, mute: true }).replace('<svg ', '<svg x="0" y="0" width="172" height="74" ') +
        G.l('M190 37h100', 'lk') + G.r(224, 22, 32, 30, 8, 'gd') + G.i(X.wifi || 'M3 9.5a13 13 0 0 1 18 0M6.3 13a8.3 8.3 0 0 1 11.4 0M9.6 16.5a3.5 3.5 0 0 1 4.8 0M12 19.5h.01', 228, 25, 24, 'w') +
        G.r(304, 0.5, 44, 73, 9, 'fr') + G.r(311, 10, 13, 13, 4, 'p3') + G.r(328, 10, 13, 13, 4, 'p3') + G.r(311, 28, 13, 13, 4, 'wh') + G.i('dev', 312.5, 29.5, 10, 'k') + G.r(328, 28, 13, 13, 4, 'p3') +
        G.r(0.5, 88.5, 357, 40, 20, 'p2') + G.i('M4 7h16M4 12h16M4 17h10', 14, 98, 20) + G.t(44, 113, 'http://headrushflexprime.local/api/v1', 'b') + G.i('star', 325, 98, 20) +
        G.n(1, 240, 12) + G.n(2, 292, 109) + G.n(3, 316, 91) + G.n(4, 300, 46));
    };
    G.play = function () {
      function card(x, n, on) {
        var K = ['drive', 'mod', 'eq', 'delay'], st = [[0, 1, 0, 0], [0, 0, 0, 0], [1, 0, 1, 1]][n - 1];
        return G.r(x, 126, 102, 74, 13, on ? 'p2 sl' : 'pn') + G.t(x + 11, 151, 'A' + n, on ? 'h' : 'h m') + K.map(function (k, i) { return G.p(k, st[i] ? 'on' : 'off', x + 11 + i * 21, 166, 17); }).join('');
      }
      return G.svg(214, '연주 탭: 큰 글자로 지금 Scene A3 LEAD, 아래에 A1 A2 A3 단추', G.frame(358, 214) + now(16, 16) + G.t(13, 86, 'A3', 'huge') + G.t(16, 109, 'LEAD', 'h') + G.t(342, 30, 'Rig 목록', 'm e') +
        G.r(232, 50, 110, 56, 11, 'fr') + G.t(243, 84, 'A3', 'h') + [0, 1, 2].map(function (i) { return G.r(277 + i * 20, 58, 16, 40, 5, i === 2 ? 'p3 sl' : 'p2'); }).join('') +
        card(16, 1) + card(128, 2) + card(240, 3, true) + G.n(1, 116, 62) + G.n(2, 123, 134) + G.n(3, 280, 26) + G.n(4, 218, 78));
    };
    G.edit = function () {
      return G.svg(344, '편집 탭: 위에 고르기, 다시 읽기, 저장, 그 아래 블록 줄과 A1 A2 A3 칸', G.r(280, 100, 44, 243, 0, 'pn') + G.r(0.5, 0.5, 357, 343, 18, 'fr no') +
        G.t(16, 29, 'TST-YOU', 'b n14') + '<circle class="ok" cx="86" cy="24" r="3"/>' + G.i('sel', 160, 14, 20) + G.t(184, 29, '고르기', 'm n14') + G.i('rd', 260, 14, 20) + G.r(294, 10, 54, 28, 14, 'nw') + G.t(321, 29, '저장', 'c ni n14') +
        now(16, 54) + G.t(58, 69, 'A3 LEAD', 'h') + G.t(16, 91, '배정과 다름 Amp', 'm') + vol(71) +
        G.r(16.5, 112.5, 13, 13, 3.5, 'bx') + G.t(36, 124, '모든 Scene', 'm') + G.t(214, 123, 'A1', 'm b c') + G.t(258, 123, 'A2', 'm b c') + G.t(302, 123, 'A3', 'b c') + '<circle class="nw" cx="316" cy="112" r="2.5"/>' +
        G.l('M29 150V306') + G.t(52, 151, '앰프 A/B', 'm') + G.t(214, 151, 'A', 'm b c') + G.t(258, 151, 'B', 'm b c') + G.t(302, 151, 'B', 'b c') +
        row('comp', 'on', 178, ['on', 'on', 'on']) + row('drive', 'on', 214, ['off', 'off', 'on']) + row('mod', 'off', 250, ['on', 'off', 'off']) + row('vol', 'on', 286, ['same', 'same', 'same']) + [178, 214, 250, 286].map(grip).join('') +
        G.r(16.5, 309.5, 26, 26, 7, 'ds') + G.t(52, 327, '+12', 'm n14') +
        G.n(1, 146, 24) + G.n(2, 245, 24) + G.n(3, 294, 10) + G.n(4, 108, 87) + G.n(5, 202, 67) + G.n(6, 112, 119) + G.n(7, 192, 119) + G.n(8, 118, 147) + G.n(9, 236, 196) + G.n(10, 142, 178) + G.n(11, 336, 196) + G.n(12, 92, 322));
    };
    G.pick = function () {
      function ck(y, on) { return on ? '<circle class="wh" cx="336" cy="' + y + '" r="10"/>' + G.l('M331.5 ' + y + 'l3 3 5.5-6', 'ck') : '<circle class="bx" cx="336" cy="' + y + '" r="9.5"/>'; }
      return G.svg(246, '고르기: 블록 줄 오른쪽 동그라미와 Scene 이름을 고르고, 아래에서 켬 끔 그대로', G.r(0.5, 0.5, 357, 245, 18, 'fr') + G.t(16, 29, 'TST-YOU', 'b n14') + G.t(262, 29, '모두', 'm n14 c') + G.t(326, 29, '끝', 'b n14 c') +
        G.t(214, 63, 'A1', 'm b c') + G.t(258, 63, 'A2', 'm b c') + G.t(302, 63, 'A3', 'b c') + G.r(284, 47, 36, 24, 8, 'sl') +
        G.r(8, 76, 342, 34, 10, 'p2') + row('drive', 'on', 93, ['off', 'off', 'on']) + G.r(287, 79, 30, 28, 8, 'sl') + ck(93, true) + row('amp', 'on', 129, ['on', 'on', 'on']) + ck(129, false) +
        G.l('M1 152h356') + G.t(16, 172, '블록 1 · Scene 1', 'b') + G.d('on', 150, 168, 'w') + G.t(161, 172, '켬') + G.d('off', 210, 168, 'w') + G.t(221, 172, '끔') + G.d('same', 270, 168, 'w') + G.t(281, 172, '그대로') +
        G.r(16.5, 194.5, 218, 38, 12, 'bx') + G.t(125, 218, '고른 Scene에서만 켬', 'b c') + G.r(246.5, 194.5, 95, 38, 12, 'bx rk') + G.t(294, 218, '빼기', 'b c rk') +
        G.n(1, 336, 59) + G.n(2, 234, 24) + G.n(3, 128, 168) + G.n(4, 22, 196) + G.n(5, 252, 196) + G.n(6, 302, 24));
    };
    G.drag = function () {
      function fr(x) { return G.r(x + 0.5, 0.5, 105, 109, 14, 'fr'); }
      function rw(x, y, k, up) { return (up ? G.r(x + 5, y - 5, 96, 28, 8, 'p3') : '') + G.p(k, 'on', x + 12, y, 18) + G.r(x + 38, y + 6, 34, 6, 3, up ? 'mu' : 'p3') + G.l('M' + (x + 82) + ' ' + (y + 6) + 'h11M' + (x + 82) + ' ' + (y + 12) + 'h11', 'ic'); }
      return G.svg(168, '손잡이를 끌어 놓으면 옮기기 시작, 그 뒤 되돌리기', fr(0) + rw(0, 12, 'drive', true) + rw(0, 45, 'amp') + rw(0, 78, 'cab') + G.l('M87.5 32v36M82.5 63l5 5 5-5', 'ic w') + '<circle class="tp0" cx="87.5" cy="21" r="6"/>' +
        fr(126) + rw(126, 12, 'amp') + rw(126, 45, 'cab') + rw(126, 78, 'drive', true) + fr(252) + G.r(262, 38, 86, 34, 17, 'p3') + G.i('undo', 270, 46, 18, 'w') + G.t(292, 60, '되돌리기', 'b') +
        G.l('M108 55h14M118 51l4 4-4 4M234 55h14M244 51l4 4-4 4', 'ic') +
        // the time axis: what moves, how long the way back is open
        G.r(54, 128, 132, 7, 3.5, 'wh') + G.r(190, 128, 136, 7, 3.5, 'bx') + G.t(120, 154, '옮기는 동안', 'b c') + G.t(262, 154, '다음 변경까지', 'b c') +
        G.n(1, 100, 10) + G.n(2, 66, 150) + G.n(3, 202, 150));
    };
    G.add = function () {
      var ks = KD.k.map(function (x) { return x.split('|')[0]; });
      return G.svg(148, '블록 넣기: 찾기 칸, 전체, 블록 종류 열두 개', G.frame(358, 148) + G.r(16, 14, 326, 34, 11, 'p2') + G.i('mag', 26, 21, 20) + G.t(54, 36, '블록 이름 찾기', 'm') + G.r(16, 62, 48, 32, 10, 'p3') + G.t(40, 82, '전체', 'b c') +
        ks.map(function (k, i) { return G.p(k, 'on', 78 + (i % 6) * 46, i < 6 ? 62 : 102, 32); }).join('') + G.n(1, 74, 98) + G.n(2, 326, 31) + G.n(3, 40, 118));
    };
    G.block = function () {
      return G.svg(288, '블록 화면: 이름과 켜짐 스위치, 모델, 값 여섯 개씩, Scene 배정', G.r(0.5, 0.5, 357, 287, 18, 'fr') + G.p('amp', 'on', 16, 14, 34) + G.t(62, 30, 'Amp', 'h') + G.t(62, 47, '4번 칸', 'm') + G.r(298, 18, 44, 26, 13, 'wh') + '<circle class="k0" cx="329" cy="31" r="10"/>' +
        G.t(16, 76, '‹ 3 Palace OD', 'm') + G.t(342, 76, '5 Cab ›', 'm e') + G.r(16, 90, 326, 36, 11, 'p2') + G.t(28, 113, '모델', 'm') + G.t(64, 113, '59 Tweed Deluxe', 'b') + G.i('next', 314, 98, 20) +
        G.val(16, 148, 'Gain', '50', 0.5) + G.val(196, 148, 'Bass', '65', 0.65) + '<circle class="tp0" cx="90" cy="182" r="7"/>' + G.l('M66 200h48M70 196l-4 4 4 4M110 196l4 4-4 4', 'ic w') + '<circle class="wh" cx="172" cy="202" r="3"/><circle class="mu" cx="184" cy="202" r="3"/>' +
        G.t(16, 232, 'A2 DRIVE', 'n14') + G.seg(178, 213, 164, 1) + G.t(16, 266, 'A3 LEAD', 'n14') + now(80, 252) + G.seg(178, 247, 164, 0) +
        G.n(1, 342, 90) + G.n(2, 174, 143) + G.n(3, 204, 202) + G.n(4, 164, 227) + G.n(5, 164, 261) + G.n(6, 286, 18) + G.n(7, 116, 72));
    };
    G.scene = function () {
      return G.svg(268, 'Scene 창: 기기에서 A3 부르기, Scene 음량, 앰프 A/B, 복사와 자리 바꾸기, 블록마다 켬 끔 그대로', G.r(0.5, 0.5, 357, 267, 18, 'fr') + G.t(16, 32, 'A3 LEAD', 'h') + G.r(16, 46, 326, 40, 12, 'wh') + G.t(179, 71, '기기에서 A3 부르기', 'b c k n14') +
        G.t(16, 115, 'Scene 음량', 'n14') + vol(115) + G.t(16, 149, '앰프 A/B', 'n14') + G.seg(178, 130, 164, 2, ['그대로', 'A', 'B']) + G.t(16, 185, '켬·끔 복사', 'm') + G.i('down', 78, 173, 16) + G.t(114, 185, '자리 바꾸기', 'm') + G.i('down', 180, 173, 16) +
        G.p('drive', 'on', 16, 202, 24) + G.t(50, 219, '3 Palace OD', 'n14') + G.seg(178, 200, 164, 0) + G.p('mod', 'off', 16, 236, 24) + G.t(50, 253, '6 C2 Chorus', 'n14') + G.seg(178, 234, 164, 1) +
        G.n(1, 336, 48) + G.n(2, 104, 110) + G.n(3, 88, 144) + G.n(4, 212, 181) + G.n(5, 164, 216));
    };
    // the way of a Rig: the song (read only), its copy, a second copy; back to the song on the unit
    G.save = function () {
      function box(x, w, t, c) { return G.r(x + 0.5, 44.5, w - 1, 40, 12, c) + G.t(x + w / 2, 69, t, 'b c'); }
      return G.svg(136, 'YOU는 읽기만, 복사본 만들기로 TST-YOU, 새 이름으로 저장하면 TST-YOU-2', box(0, 74, '', 'pn') + G.i('lock', 8, 55, 18) + G.t(46, 69, 'YOU', 'b c m') + box(134, 84, 'TST-YOU', 'p2 sl') + box(270, 88, 'TST-YOU-2', 'pn') +
        G.l('M80 64h46M121 59l5 5-5 5M224 64h38M257 59l5 5-5 5', 'ic w') + G.t(103, 38, '복사본', 'c') + G.t(103, 53, '만들기', 'c') + G.t(243, 38, '새 이름', 'c') + G.t(243, 53, '으로', 'c') +
        G.l('M158 42V28a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v12M189 35l5 6 5-6', 'ic w') + G.t(176, 14, '저장', 'c b') + G.l('M176 88v18H37V92M32 97l5-6 5 6', 'ic da') + G.t(107, 124, '기기에서 이름 바꾸기', 'm c') +
        G.n(1, 103, 80) + G.n(2, 204, 12) + G.n(3, 243, 80) + G.n(4, 22, 106));
    };
    // two Scenes: what changes places are the cells, what stays are the letters
    G.swap = function () {
      function sc(x, n, w, st, d) { return G.r(x, 0, 156, 92, 14, 'pn') + G.t(x + 14, 26, n, 'h') + G.t(x + 44, 26, w, 'm n14') + ['drive', 'mod', 'eq', 'delay'].map(function (k, i) { return G.p(k, st[i], x + 14 + i * 34, 44, 28); }).join('') + (d || ''); }
      return G.svg(92, 'A1과 A3: 블록 켬·끔이 서로 바뀌고 이름은 그대로', sc(0, 'A1', 'CLEAN', ['on', 'off', 'on', 'on']) + sc(202, 'A3', 'LEAD', ['off', 'on', 'off', 'off']) + G.l('M164 52h30M189 47l5 5-5 5M194 66h-30M169 61l-5 5 5 5', 'ic w'));
    };
    G.dup = function () {
      function ln(y, n, a, v1, v2) { return G.t(14, y + 5, n, 'b') + G.d(a ? 'on' : 'off', 209, y, a ? 'w' : '') + G.t(222, y + 5, v1, a ? 'b' : 'm') + G.d(a ? 'off' : 'on', 285, y, a ? '' : 'w') + G.t(298, y + 5, v2, a ? 'm' : 'b'); }
      return G.svg(118, '같은 블록이 두 칸, A1은 앞의 것, A3는 뒤의 것이 켜짐', G.l('M0 22h358') + ['comp', 'drive', 'amp', 'cab'].map(function (k, i) { return G.p(k, 'on', 14 + i * 40, 6, 32); }).join('') + G.p('delay', 'on', 206, 6, 32) + G.p('delay', 'on', 282, 6, 32) + G.r(276.5, 0.5, 43, 43, 13, 'ds w') + G.i('add', 326, 10, 24, 'w') +
        ln(68, 'A1', true, '20 %', '45 %') + G.l('M14 84h330') + ln(101, 'A3', false, '20 %', '45 %'));
    };
    // the unit's own main screen, for 화면 조작 of 가상 기기 (its places in the order of HELP.main)
    G.main = function (name) {
      function n14(x, y, t) { return G.t(x, y, t, 'b c'); }
      return G.svg(196, name, G.r(0.5, 0.5, 357, 195, 14, 'fr') + G.i('M4 5h4v4H4zM10 5h4v4h-4zM16 5h4v4h-4zM4 11h4v4H4zM10 11h4v4h-4zM16 11h4v4h-4z', 14, 14, 24) + G.r(92, 12, 132, 30, 8, 'p2') + n14(158, 32, 'YOU') +
        G.i('M9 9.5a3 1.4 0 1 0 6 0 3 1.4 0 1 0-6 0M9 9.5V14c-2 .4-3.5 1.4-3.5 2.6 0 1.5 3 2.6 6.500 2.6s6.500-1.1 6.500-2.6c0-1.200-1.500-2.200-3.500-2.600V9.5', 272, 14, 24, 'w') + G.i('M5 4.500h11l3.500 3.500v11.500h-14.500zM8.500 4.500v5h7v-5M8.500 19.500v-6h7v6', 322, 14, 24, 'w') +
        G.r(236.5, 54.5, 46, 26, 7, 'bx') + n14(259.500, 72, 'TAIL') + G.i('M4 12h3.500M7.500 12 11 7.500h3.500L18 12M7.500 12 11 16.500h3.500L18 12h2.500', 314, 56, 24, 'w') +
        G.l('M20 110H338') + G.r(14, 94, 34, 32, 7, 'p3') + n14(31, 115, 'IN') + ['comp', 'eq', 'drive', 'amp', 'cab', 'delay', 'reverb'].map(function (k, i) { return G.p(k, k === 'drive' ? 'off' : 'on', 58 + i * 32, 97, 26); }).join('') + G.r(296, 94, 48, 32, 7, 'p3') + n14(320, 115, 'OUT') +
        ['A1', 'A2', 'A3'].map(function (t, i) { return G.r(14 + i * 112, 148, 106, 34, 7, i ? 'pn' : 'p3') + n14(67 + i * 112, 170, t); }).join('') +
        G.n(1, 135, 135) + G.n(2, 224, 27) + G.n(3, 31, 137) + G.n(4, 224, 67) + G.n(5, 304, 67) + G.n(6, 262, 27) + G.n(7, 312, 27));
    };
    // ---- the iPhone's own places: a list of panels [kind, words], a spot where to press
    G.ios = function (name, list) {
      var x = 0, gap = 16, sum = list.reduce(function (a, p) { return a + p[1]; }, 0), k = (358 - gap * (list.length - 1)) / sum, h = '';
      list.forEach(function (p, i) {
        var w = p[1] * k, c = x + w / 2;
        if (i) h += G.l('M' + f1(x - gap + 5) + ' 34l5 5-5 5', 'ic');
        h += G.r(f1(x) + 0.5, 0.5, f1(w) - 1, 77, 12, 'pn');
        if (p[0] === 'app') h += G.r(f1(c - 17), 11, 34, 34, 9, 'p3') + G.i(p[3], f1(c - 12), 16, 24, 'w') + (p[4] ? G.tap(f1(c + 15), 42) : '') + G.t(f1(c), 66, p[2], 'c');
        if (p[0] === 'get') h += G.t(f1(c), 27, p[2], 'c b') + G.r(f1(c - 25), 40, 50, 25, 12.5, 'wh') + G.t(f1(c), 57, p[3], 'c b k');
        if (p[0] === 'bar') h += G.r(f1(x + 6), 26, f1(w - 12), 26, 13, 'p3') + G.i('M4 7h16M4 12h16M4 17h10', f1(x + 13), 30.5, 17, 'w') + '<circle class="tp1" cx="' + f1(x + 21.5) + '" cy="39" r="14"/>' + (p[2] ? G.t(f1(x + 42), 43, p[2]) : w > 70 ? G.r(f1(x + 42), 36, f1(w - 58), 6, 3, 'p2') : '');
        if (p[5]) h += G.t(f1(c), 17, p[5], 'm c');
        if (p[0] === 'row') h += G.r(f1(x + 6), 26, f1(w - 12), 26, 8, 'p3') + G.t(f1(p[3] ? x + 13 : c), 43, p[2], (p[3] ? '' : 'c ') + 'b') + (p[3] === 'sw' ? G.r(f1(x + w - 39), 31, 27, 16, 8, 'wh') + '<circle class="k0" cx="' + f1(x + w - 20) + '" cy="39" r="6"/>' : p[3] === 'ok' ? G.l('M' + f1(x + w - 25) + ' 39l4 4 7-8', 'ic w') : '') + (p[4] ? G.tap(f1(x + w - 16), 54) : '');
        if (p[0] === 'rem') h += G.t(f1(x + 9), 17, '404', 'm') + G.r(f1(x + 5), 24, f1(w - 10), 48, 9, 'gr') + ['comp', 'drive', 'amp'].map(function (q, j) { return G.p(q, 'on', f1(c - 27 + j * 19), 32, 16); }).join('') + G.r(f1(c - 27), 57, 54, 6, 3, 'mu');
        x += w + gap;
      });
      return G.svg(78, name, h);
    };
    return G;
  })();
  function gic(k) { return KD.s[k] || GD.x[k] || (SIGN.def[k] && SIGN.def[k][4]) || k; }
  // captions of a picture: [number or sign, words, sentence (html), fold it opens]. No sentence: the words say it all.
  // all: the sentences in view (inside a fold a tap has opened already)
  function gdCaps(list, all) {
    return '<ol class="gdc' + (all ? ' all' : '') + '">' + list.map(function (c) {
      var n = '<span class="nb' + (/^\d+$/.test(c[0]) ? '' : ' g') + '" aria-hidden="true">' + (/^\d+$/.test(c[0]) ? c[0] : SIGN.svg(gic(c[0]))) + '</span>', w = '<span class="w">' + c[1] + '</span>', at = /^\d+$/.test(c[0]) ? ' data-c="' + c[0] + '"' : '';
      if (all) return '<li' + at + '><p class="ln">' + n + '<span><span class="h">' + c[1] + '</span>' + (c[2] ? ' <span class="d">' + c[2] + '</span>' : '') + '</span></p></li>';
      if (c[3]) return '<li' + at + '><button type="button" class="go" data-gdgo="' + c[3] + '">' + n + w + '<span class="chev" aria-hidden="true"></span></button></li>';
      return '<li' + at + '>' + (c[2] ? '<details><summary>' + n + w + '</summary><p>' + c[2] + '</p></details>' : '<p class="ln">' + n + w + '</p>') + '</li>';
    }).join('') + '</ol>';
  }
  function gdPart(t, pic, caps, o) {
    o = o || {};
    if (o.fold) return '<details class="card fold gd" id="gd-' + o.fold + '"><summary><span class="gly">' + SIGN.svg(gic(o.ic)) + '</span><b>' + t + '</b></summary>' + pic + gdCaps(caps, true) + (o.end || '') + '</details>';
    return '<section class="card gd"' + (o.id ? ' id="gd-' + o.id + '"' : '') + '><h3>' + (o.ic ? SIGN.svg(gic(o.ic)) : '') + t + '</h3>' + pic + gdCaps(caps) + (o.end || '') + '</section>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target, f = t.closest && t.closest('.gdf'), g = t.closest && t.closest('[data-gdgo]'), b, d = 1e9, x;
    if (g) {
      x = document.getElementById('gd-' + g.getAttribute('data-gdgo'));
      if (x && x.tagName === 'DETAILS') { x.open = true; $('summary', x).focus({ preventScroll: true }); }
      if (x) x.scrollIntoView({ block: 'start' });
      return;
    }
    if (!f || !f.closest('.gd') || t.closest('a,button,summary')) return;
    $$('g.nm', f).forEach(function (n) { var r = n.getBoundingClientRect(), q = Math.pow(r.left + r.width / 2 - e.clientX, 2) + Math.pow(r.top + r.height / 2 - e.clientY, 2); if (q < d) { d = q; b = n; } });
    if (!b) return;
    x = $('.gdc [data-c="' + b.getAttribute('data-n') + '"]', f.closest('.gd'));
    if (!x) return;
    g = $('details', x);
    if (g) { g.open = !g.open; if (g.open) x.scrollIntoView({ block: 'nearest' }); }
    else if ($('[data-gdgo]', x)) $('[data-gdgo]', x).click();
    else gdLit(x.closest('.gd'), b.getAttribute('data-n'), true);
  });
  // the number on the picture is filled while its sentence is open
  function gdLit(g, n, on) { var m = g && $('g.nm[data-n="' + n + '"]', g); if (m) m.classList.toggle('lit', on); }
  document.addEventListener('toggle', function (e) { var l = e.target.closest && e.target.closest('.gdc [data-c]'); if (l) gdLit(l.closest('.gd'), l.getAttribute('data-c'), e.target.open); }, true);
  // one part of the guide without a picture: a heading and its lines, each a sign or number, its words and its sentence
  var REMBODY = {
    // the steps of first use, then the bookmark way for a phone without the extension. Each step: its name, the places of the
    // iPhone to press in this order, and the sentence with its exceptions one tap behind the name
    setup: function (R) {
      function st(n, t, full, pic, more) { return '<li><details><summary>' + SIGN.step(n) + '<span class="w">' + t + '</span></summary><p>' + full + '</p></details>' + (more || '') + pic + '</li>'; }
      return '<section class="card gd"><ol class="gds">' +
        st(1, 'Userscripts 설치', 'App Store에서 <b>Userscripts</b> 설치 → 앱을 한 번 열기 (스크립트 폴더는 저절로 정해짐, 옛 버전은 Set Userscripts Directory로 지정)',
          GD.ios('App Store, Userscripts 받기, 앱 한 번 열기', [['app', 92, 'App Store', 'shop'], ['get', 110, 'Userscripts', '받기'], ['app', 92, '한 번 열기', 'code', 1]])) +
        st(2, 'Safari 확장 켜기', 'Safari 주소창 왼쪽 <b>≡</b> 단추 → <b>확장 프로그램 관리</b> → <b>Userscripts</b> 켜기 (또는 설정 → (앱 →) Safari → 확장 프로그램)',
          GD.ios('Safari 주소창 왼쪽 ≡, 확장 프로그램 관리, Userscripts 켜기', [['bar', 76], ['row', 118, '확장 프로그램 관리', '', 1], ['row', 126, 'Userscripts', 'sw']])) +
        st(3, 'Flex Rig Remote 설치', 'Safari에서 설치 링크 열기 → 주소창 왼쪽 <b>≡</b> 단추 (가가로 보이는 Safari도 있음) → <b>Userscripts</b> → 나온 설치 안내를 눌러 진행 · 권한을 물으면 허용 · 목록에 <b>Flex Rig Remote</b>가 보이면 설치됨',
          GD.ios('설치 링크를 연 채 ≡, Userscripts, 설치, 목록에 Flex Rig Remote', [['bar', 44], ['row', 88, 'Userscripts', '', 1], ['get', 68, '설치 안내', '설치'], ['row', 110, 'Flex Rig Remote']]), '<div class="row"><a class="btn" href="' + esc(R.url || '') + '">' + SIGN.svg(GD.x.link) + '설치 링크</a></div>') +
        st(4, '항상 허용', 'Safari 주소창에 <b>http://headrushflexprime.local/api/v1</b> → <b>≡</b> 단추 → Userscripts → 이 웹 사이트 <b>항상 허용</b> · 404 글자 위에 리모컨이 뜨면 끝',
          GD.ios('주소창에 headrushflexprime.local/api/v1, ≡, Userscripts, 항상 허용, 404 위에 리모컨', [['bar', 130, '….local/api/v1'], ['row', 110, '항상 허용', 'ok', 0, 'Userscripts'], ['rem', 86]])) + '</ol></section>' +
        '<details class="card fold gd rembm"><summary><span class="gly">' + SIGN.svg('M7 4h10v16l-5-4-5 4z') + '</span><b>Userscripts 없이: 책갈피</b></summary>' +
        '<div class="row"><button type="button" class="btn pri" data-remcopy="short">책갈피 코드 복사</button><span id="remmsg-short" class="small" role="status"></span></div>' +
        gdCaps([['1', '<b>책갈피 코드 복사</b>'], ['2', '책갈피 만들기', 'Safari에서 이 페이지를 연 채 공유 → <b>책갈피 추가</b> → 이름 <b>Flex Rig 리모컨</b> → 저장'],
          ['3', '주소 바꾸기', '책갈피 → 편집 → <b>Flex Rig 리모컨</b> → 주소 칸을 모두 지우고 붙여넣기 → 완료'], ['4', '쓰기', '기기 주소를 연 채 주소창에 <b>Flex Rig</b> 입력 → 아래 책갈피 누르기']], true) +
        '<details><summary class="small">코드 보기 (복사가 안 되면 칸을 길게 눌러 전체 선택)</summary><textarea id="remshort" class="entry mono" readonly aria-label="책갈피 코드">' + esc(R.short || '') + '</textarea></details>' +
        '<p class="small mut">책갈피는 누를 때마다 GitHub Pages에서 스크립트를 받음 (인터넷 필요)</p></details>';
    },
    // v0.29.0 (copy review): one fact a line. v0.34.1: a picture of each place with its numbers; the parts in the order of the
    // remote's own four tabs, what one tap opens there is a fold here
    daily: function () {
      var P = gdPart;
      return '<nav class="gdn" aria-label="리모컨 아래 탭: 연주 · 편집 · Rig · 기기">' + [['play', '연주'], ['edit', '편집'], ['rig', 'Rig'], ['dev', '기기']].map(function (x) { return '<button type="button" data-gdgo="' + x[0] + '">' + SIGN.svg(KD.s[x[0]]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</nav>' +
        P('열기', GD.open(), [['1', '같은 Wi-Fi', '기기에서 Wi-Fi 연결 · HeadRush Remote 켜기 · 아이폰은 같은 Wi-Fi (VPN 끔)'],
          ['2', '주소', 'Safari에서 <b>http://headrushflexprime.local/api/v1</b> → 리모컨이 뜸 · 안 뜨면 <b>headrushflexprime.local</b>(공식 편집기) 오른쪽 아래 <b>리모컨</b> 단추'],
          ['3', '즐겨찾기', '이 주소를 Safari <b>즐겨찾기</b>에 두면 다음부터 한 번에'],
          // v0.26.0 (H-45): Userscripts runs only in the Safari app, so the icon opens Safari (web app off) or a shortcut does
          ['4', '홈 화면 아이콘', '기기 주소를 연 채 공유 → <b>홈 화면에 추가</b> → <b>웹 앱으로 열기</b> 끄기 (항목이 없는 iOS는 그대로 추가) · 또는 단축어 앱의 <b>URL 열기</b>']], { id: 'open' }) +
        P('연주', GD.play(), [['1', '지금 Scene'], ['2', '큰 Scene 단추'], ['3', 'Rig 목록', '<b>Rig 목록</b> · Rig 불러오기를 켜면 앞/뒤 Rig, 길게 누름'], ['4', '가로', '폰을 <b>가로</b>로 들면 왼쪽 Rig와 지금 Scene, 오른쪽 Scene 단추']], { id: 'play', ic: 'play' }) +
        // v0.34.0: 편집 is one view (the blocks down, their Scene cells beside them); 저장 stands in the bar at the top
        P('편집', GD.edit(), [['1', '고르기', '', 'pick'], ['2', '다시 읽기'], ['3', '저장', '맨 위 줄에 Rig 이름 · <b>고르기</b> · <b>다시 읽기</b> · <b>저장</b> (곡 Rig면 <b>복사본 만들기</b>)'],
          ['4', '배정과 다름', '지금 켜짐이 Scene 배정과 다른 블록과 나머지 수 · 맞추기는 맨 아래 다시 부르기'],
          ['5', 'Scene 음량', '<b>−1 / +1</b> 또는 숫자 아래 막대를 옆으로 끌기, 1 dB씩 (편집 탭 위, Scene 창): 그 Scene에서만 켬인 앰프 뒤 블록의 dB 값 (예: YOU A3 = 8번 Graphic EQ Gain) · 그런 블록이 없으면 까닭과 넣는 법이 나옴 · 숫자는 블록 값, 들리는 크기는 합주에서 확인 · Scene마다 다른 값은 같은 블록을 빈 칸에 <b>하나 더</b>: <a href="#remote--dup">순서 보기</a>'],
          ['6', '모든 Scene', '왼쪽 위 <b>모든 Scene</b>에 표시하면 한 번 눌러 모든 Scene을 같게 · 탭을 떠나면 이 Scene만'], ['7', 'Scene 이름', '', 'scene'], ['8', '앰프 A/B', '앰프 줄은 칸을 누르면 <b>앰프 A/B</b>'],
          ['9', 'Scene 칸', '블록 줄 오른쪽이 Scene마다 한 칸 · ● 켬 ○ 끔 – 그대로 · 지금 Scene은 세로 띠 · 칸 누름 → 그 Scene의 <b>켬·끔</b> (그대로 → 켬)'],
          ['10', '블록 줄', '신호 순서대로 위에서 아래로 (IN → OUT) · 그림과 색은 블록 종류 · 채운 그림과 테두리만인 그림은 지금 <b>켜짐/꺼짐</b> · 줄 누름 → 블록 화면'],
          ['11', '손잡이', '', 'drag'], ['12', '빈 칸', '', 'add'], ['warn', '확인할 것', '멈춘 옮기기나 복사, 끝나지 않은 작업이 있으면 맨 위에 <b>확인할 것</b> · 남은 것을 이어서 하거나 지금대로 두거나 처음대로 · 정하기 전에는 저장이 한 번 멈춤']], { id: 'edit', ic: 'edit' }) +
        P('고르기', GD.pick(), [['1', '여러 블록 · 여러 Scene', '위 줄 <b>고르기</b> → 블록 오른쪽 동그라미와 Scene 이름을 눌러 고름 (지금 Scene은 처음부터 고른 상태)'], ['2', '<b>모두</b>', '블록 전체'],
          ['3', '<b>켬 · 끔 · 그대로</b>', '고른 블록을 고른 Scene에서 한 번에 · 두 상태 Scene은 건너뜀'], ['4', '<b>고른 Scene에서만 켬</b>', '고른 Scene은 켬, 나머지 Scene은 끔'], ['5', '<b>빼기</b>', '한 번 묻고 뒤 칸부터 하나씩'],
          ['6', '<b>끝</b>', '나가기 · 보내는 동안 위 줄에 멈춤']], { fold: 'pick', ic: 'sel' }) +
        P('끌어 놓기 · 블록 순서', GD.drag(), [['1', '끌기', '블록 줄 오른쪽 손잡이를 끌거나, 줄 아무 데나 0.4초 누른 채 끌기 → 놓으면 옮기기 시작 · 손잡이를 짧게 누르면 <b>위로</b>와 <b>아래로</b>, 누를 때마다 한 칸'],
          ['2', '옮기는 동안', '소리가 바뀜 · 또 끌면 다음 순서로 이어서 · 한 번에 자리 바뀌는 블록 6개, 약 90초까지 · 그만두려면 아래 줄의 <b>취소</b> (기다리는 순서부터)'],
          ['3', '옮긴 뒤', '아래 줄의 <b>되돌리기</b> (다음 변경이나 다른 탭까지) · 토글 스위치·페달 배정은 기기에서 확인 · 저장 전에는 기기에서 Rig를 다시 부르면 처음 상태'],
          ['todo', '블록 옮기기는 기기에서 확인 전', '값·Scene 배정을 읽어 두었다가 다시 넣고 맞는지 확인 · 체인 쓰기는 한 칸씩 · 블록 화면의 ↑ 앞 칸 / ↓ 뒤 칸도 같음'],
          ['none', '안 옮기는 것', '같은 종류가 둘인데 기기가 같은 번호로 적거나 남는 쪽이 넣은 값 그대로인 것 (Para EQ와 Para EQ 2처럼 번호와 값이 다르면 옮김) · 파일을 쓰는 블록 (IR · 클론) · 갈라지는 경로'], ['warn', '중간에 멈추면', '확인할 것에서 이어서 (새 순서까지) 또는 처음대로']], { fold: 'drag', ic: 'grip' }) +
        P('블록 넣기 · 모델', GD.add(), [['1', '종류로 고르기', '종류 12개 가운데 하나 → 그 종류만 · 체인에 있는 블록은 이름 옆에 칸 번호 · 빈 칸은 <b>+12</b>처럼 보임'], ['2', '찾기', '모든 종류에서'], ['3', '<b>전체</b>', '종류를 고르기 전으로 되돌아감'],
          ['amp', '앰프 · 캐비닛 · 마이크', '블록 화면의 <b>모델</b> 누름 → 제조사별 목록, 이름 아래 원본 장비 · 원본 이름으로도 찾음 (예: JCM800)']], { fold: 'add', ic: 'plus' }) +
        P('블록 화면', GD.block(), [['1', '<b>모델</b>', '맨 위 · 더블링을 켠 앰프와 캐비닛은 A와 B 한 줄씩, 지금 Scene이 쓰는 쪽이 먼저'], ['2', '값', '−/+ 한 단계 · 막대를 옆으로 끌면 그만큼 (막대 폭이 전체 범위) · 숫자를 누르면 입력 · 블록 값은 모든 Scene에 같이 바뀜'],
          ['3', '한 쪽에 6개', '자주 돌리는 값부터 (앰프는 게인과 톤), 스위치는 뒤 · 막대 밖을 옆으로 밀거나 ‹ › · PreGain 같은 블록 공통 값은 끝 쪽'], ['4', '<b>Scene 배정</b>', 'Scene마다 켬·끔·그대로 · <b>지금 Scene에서만 켬</b> (예: 솔로에만 딜레이) · 모든 Scene 한 번에'], ['5', '지금 Scene을 고치면', '<b>다시 부르기</b>를 눌러야 들림'],
          ['6', '켜짐'], ['7', '앞·뒤 블록', '자리 (↑ 앞 칸 / ↓ 뒤 칸), 빼기']], { fold: 'block', ic: 'eq' }) +
        P('Scene 창', GD.scene(), [['1', '부르기', 'Scene 이름 누름 → Scene 창 (보기만) · <b>기기에서 A3 부르기</b>를 눌러야 기기가 바뀜'], ['2', 'Scene 음량'], ['3', '<b>앰프 A/B</b>'],
          ['4', 'Scene 켬·끔 <b>복사</b>와 <b>자리 바꾸기</b>', '복사는 다른 Scene 하나나 모든 Scene에 한 번에 · 이름·색은 그대로: <a href="#remote--swap">순서 보기</a>'], ['5', '블록마다', '<b>켬·끔·그대로</b>와 불러올 프리셋 (자주 쓰는 것부터)']], { fold: 'scene', ic: 'M4 5h16v14H4zM9.3 5v14M14.7 5v14' }) +
        P('Rig · 복사본과 저장', GD.save(), [['1', '복사본 만들기', '곡 Rig는 읽기만 → <b>복사본 만들기</b> → 이름 입력 (<b>TST-곡이름</b>이 채워져 있음, TST- 뒤 영문·숫자 20자까지) → 복사본이 열림'],
          ['2', '저장', '바꾸기 → 부르기로 듣기 → 위 줄 <b>저장</b> (이 블록·이 Scene만이 아니라 복사본의 <b>Rig 전체</b>를 덮어씀)'],
          ['3', '새 이름으로 저장', '이전 것도 남기려면 <b>새 이름으로 저장</b> (TST-이름-2가 채워져 있음, 이름은 바꿀 수 있음) → 새 복사본이 열림 · 이전 복사본에는 쓰지 않음 (그대로 남는지는 기기 확인 전)'],
          ['4', '곡 Rig로 쓰기', '다 맞춘 복사본을 곡 Rig로 쓰려면 기기에서 이름 바꾸기'], ['mag', '목록 · 찾기'], ['todo', 'Rig 불러오기', '목록에서 Rig를 눌러 켜기 (기기에서 확인 전 · 한 번 켜면 이 폰에 남음)']], { id: 'rig', ic: 'rig' }) +
        P('기기', '', [['sel', '연결 · 버전'], ['rig', '<b>기록</b> 5줄'], ['dev', '<b>기기 따라가기</b>', '연주 탭에서 기기의 Scene · Rig를 3초마다 읽어 화면을 맞춤 · 읽기만 · 시험 기능이라 처음에는 꺼짐 · 누르거나 보내는 동안 쉼 · 켠 상태는 이 폰에 남음 · 꺼져 있으면 연주 탭에 마지막으로 읽은 시각'], ['book', '리모컨 매뉴얼'], ['mag', '<b>API 확인</b>', '읽기만, 보고서 복사'], ['off', '리모컨 닫기']], { id: 'dev', ic: 'dev' }) +
        P('시험 기능', '', [['todo', '기기에서 확인 전인 두 가지', '처음 누를 때 한 번 물음, 그 뒤 이 페이지 동안 열림'],
          ['plus', '<b>사이에 넣기</b>', '블록 넣기 아래 줄 → 두 블록 사이 <b>+ 여기에 넣기</b> · 옆의 블록이 6개까지 밀림, 확인이 다 맞을 때만 새 블록 · 안 되는 자리는 안 나옴'], ['delay', '<b>같은 블록 하나 더</b>', '<a href="#remote--dup">순서 보기</a>'],
          ['warn', '중간에 멈추면', '편집 탭 위 <b>확인할 것</b>의 이어서 또는 처음대로'], ['on', '편집 탭 맨 아래 스위치', '켜면 묻지 않음 · 이 페이지 동안만']], { fold: 'test', ic: 'todo' }) +
        P('알아 둘 것', '', [['link', 'http://로 시작', 'iOS 18.2 이후 Safari는 https를 먼저 시도해 처음 몇 초 걸릴 수 있음'], ['none', 'IP 주소로 열면', '(예: 192.168.…) Userscripts가 돌지 않음 (설치한 주소는 headrushflexprime.local만) → <a href="#remote--setup">처음 설정</a>의 책갈피로'],
          ['play', '가벼운 주소', '공식 편집기보다 빠름'], ['dev', '스위치를 Scene으로 정하기', '(Hardware Assign) 기기에서']], { fold: 'note', ic: 'warn' });
    },
    swap: function () {
      return '<section class="card gd" aria-label="순서">' + GD.swap() + gdCaps([['1', 'Scene 이름 누르기', '<b>리모컨 편집 탭</b> → Scene 이름 누름 → Scene 창 · 곡 Rig면 Rig 탭의 <b>복사본 만들기</b>부터 (TST 복사본에서만 바뀜)'],
        ['2', '받을 Scene 고르기', '부르기 아래 <b>켬·끔 복사</b> 또는 <b>자리 바꾸기</b> → 받을 Scene 누름 (예: A3 ↔ A1, 복사는 <b>모든 Scene</b>에도)'],
        ['3', '두 이름 확인', '확인 창에서 두 Scene 이름 확인 → 확인 · 그 사이 기기에서 이름이나 켬·끔이 바뀌었으면 보내지 않고 멈춤 → 다시 고르기'],
        ['4', '부르기 → 저장', '<b>부르기</b>로 듣기 → 위 줄 <b>저장</b> (Rig 전체) · 저장해야 기기에 남음'],
        ['to', '바뀌는 것', '칸마다 켬·끔·그대로와 앰프 A/B'], ['same', '그대로인 것', '스위치 글자(이름)·색·프리셋 불러오기 (이름·색은 기기에서)']]) + '</section>';
    },
    dup: function () {
      return '<section class="card gd" aria-label="순서">' + GD.dup() + gdCaps([['1', '원래 블록', '<b>리모컨 편집 탭</b> → 블록 이름 누름 → 블록 화면 · 뒤 칸이 차 있으면 옆의 블록이 먼저 밀림'],
        ['2', '<b>같은 블록 하나 더</b>', '(시험 기능 · 기기에서 확인 전) · 처음 한 번은 물음 → <b>하나 더</b>'], ['3', '켤 Scene 고르기', '같은 값으로 뒤 칸에 들어감'],
        ['4', '하나씩 켜기', 'Scene마다 하나만 켜고 값을 다르게 → 부르기로 듣기 → <b>저장</b>'], ['warn', '중간에 멈추면', '편집 탭 위 <b>확인할 것</b>부터']]) + '</section>';
    },
    // v0.25.0 (GPT review v0.4.0 UX): the same checks as home's '연결 안 됨', in the same order
    // v0.24.1 (plan A2): the window with X is not Safari, so the remote does not run there
    // v0.25.1 (GPT review v0.5.0 UX): that card only on iPhone/iPad (as home's compass line), and a 404 names no cause
    help: function () {
      return '<section class="card gd" aria-label="확인 순서">' + remHelp() + '</section>' +
        (isIOS() ? '<section class="card gd"><h3>앱 안에서 열었을 때</h3>' + GD.svg(96, '왼쪽 위에 X가 있는 창: 오른쪽 아래 나침반 단추', GD.r(0.5, 0.5, 357, 95, 16, 'fr') + GD.i('M6 6l12 12M18 6 6 18', 12, 10, 22, 'w') + GD.t(179, 40, '404', 'm c') + GD.t(179, 60, '리모컨 안 뜸', 'c') + GD.i('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17M15.5 8.5l-2 5-5 2 2-5z', 318, 60, 26, 'w') + '<circle class="tp1" cx="331" cy="73" r="17"/>' + GD.n(1, 300, 73)) +
        '<p class="small">홈 화면 아이콘으로 연 매뉴얼이나 다른 앱 안에서 링크를 누르면 왼쪽 위에 <b>X</b> 단추가 있는 창이 뜸 · 이 창은 Safari가 아니라서 리모컨(Userscripts)이 돌지 않음 · 기기의 404 글자만 보일 수 있음 (404만으로는 원인을 알 수 없음 · 위 <b>연결 안 됨</b> 순서로)</p>' +
        // v0.26.0: Safari로 열기 goes through the manual's https address (x-safari-http was refused), so it needs the internet
        gdCaps([['1', '<b>나침반</b> 단추', '그 창 오른쪽 아래 → Safari에서 열림 → 리모컨이 뜸'], ['2', '아래 <b>Safari로 열기</b>', '매뉴얼을 Safari에서 다시 연 뒤 기기 주소로 넘어감 (인터넷 필요 · 안 열리면 3번)'], ['3', '아래 <b>주소 복사</b>', '→ Safari 주소창에 붙여넣기']], true) +
        '<div class="remgo"><div class="row">' + remSafari(true) + remCopyBtn() + '</div>' + remAddr() + '</div></section>' : '') + '<div class="demol">' + remDemo() + '<span class="small mut">기기 없이 눌러 보기 · 보내는 것 없음</span></div>';
    },
    // a fix reaches the phone only when its script is fetched again
    update: function () {
      return '<section class="card gd" aria-label="순서">' + GD.ios('기기 주소를 연 채 ≡, Userscripts, 업데이트 확인', [['bar', 104, '….local'], ['row', 106, 'Userscripts', '', 1], ['row', 118, '업데이트 확인', '', 1]]) +
        gdCaps([['1', 'Safari 메뉴', 'Safari에서 기기 주소를 연 채 주소창 왼쪽 <b>≡</b> 단추 → <b>Userscripts</b> → <b>업데이트 확인</b>'],
          ['2', '새 버전이 안 보이면', '<a href="#remote--setup">처음 설정</a> 3번의 설치 링크를 다시 열기']], true) +
        SIGN.note('리모컨은 이 폰의 스크립트를 새로 받아야 바뀜 (매뉴얼을 새로 여는 것만으로는 안 바뀜)') + '</section>';
    },
    // what the remote may write to: only a TST copy; two columns, what it writes and what it never does; the rules one tap behind
    safety: function () {
      function col(t, ic, l) { return '<div><h3>' + SIGN.svg(ic) + t + '</h3><ul>' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }
      function rg(n, st) { return '<li class="' + st + '">' + SIGN.svg(KD.s[st === 'w' ? 'sel' : 'lock']) + '<b>' + n + '</b><span>' + (st === 'w' ? '쓰기' : '읽기만') + '</span></li>'; }
      return '<section class="card gd"><h3>곡 Rig 보호</h3><ul class="gdr">' + rg('LEMON', 'r') + rg('YOU', 'r') + rg('TST-YOU', 'w') + '</ul>' +
          '<div class="dng">' + SIGN.svg(KD.s.warn) + '<p><b>고치는 동안 Rig 바꾸지 않기</b><span>기기 · 공식 편집기에서 곡 Rig를 열면 그 사이 보낸 값이 곡 Rig에 들어갈 수 있음</span></p></div>' +
          gdCaps([['lock', 'TST-만 쓰기', '값·블록·Scene·저장은 이름이 <b>TST-</b>로 시작하는 Rig에서만'], ['rd', '쓰기 직전에 읽기', '쓰기 직전마다 지금 Rig를 다시 읽음 (슬라이더를 미는 동안만 2초마다)'],
            ['warn', '다르면 멈춤', '기기에서 Rig를 바꿨거나 읽기에 실패하면 쓰지 않고, 기기를 다시 읽기 전까지 멈춤'], ['plus', '새 Rig 이름', 'TST-로 시작하고 기기에 없는 이름만 (이미 있는 이름이면 막음) · 저장은 지금 열린 TST Rig에만 덮어씀'],
            ['M7 7h11l-3-3M17 17H6l3 3', 'Scene 복사', 'Scene 복사·자리 바꾸기는 묻는 사이 기기에서 이름이나 켬·끔이 바뀌었으면 보내지 않음']]) + '</section>' +
        '<section class="card gd"><div class="gd2">' + col('기기에 쓰는 것', GD.x.into, ['블록 값', '블록 넣기·빼기', 'Scene 켬/끔·앰프 A/B', 'Scene 부르기', '복사', '저장 · 새 이름으로 저장']) +
          col('하지 않는 것', SIGN.def.none[4], ['지우기', '이름 바꾸기', '스위치 모드', '블록 프리셋', '기기 설정', '바깥으로 나가는 요청']) + '</div>' +
          gdCaps([['warn', '먼저 묻는 것', '복사와 저장은 먼저 물음'], ['play', '곡 Rig에서도', 'Scene 부르기와 Rig 불러오기는 곡 Rig에서도 (저장된 Rig 파일은 바꾸지 않음, 저장 안 한 변경이 있으면 먼저 물음)'], ['rd', 'Scene 칸', 'Scene 칸은 쓰기 직전에 다시 읽어 블록이 바뀌었으면 쓰지 않음'],
            ['rig', '한 번에 하나씩', '모든 Scene·복사·자리 바꾸기·고르기는 키를 한 번에 하나씩 보내고, 실패하거나 Rig가 바뀌면 멈춤'], ['todo', '시험 기능', '시험 기능 둘 (사이에 넣기·같은 블록 하나 더)은 페이지마다 처음 한 번 묻고, 체인 쓰기는 한 칸씩'], ['grip', '블록 순서', '묻지 않고 옮김 · TST Rig에서만, 쓰기 직전에 Rig와 체인을 다시 읽고, 다르면 멈춤'], ['off', '리모컨 닫기', '리모컨을 닫으면 이미 나간 요청까지만 가고 멈춤'],
            ['link', '바깥 요청 없음', '요청은 기기 주소 안에서만 · 바깥으로 나가는 요청 없음 (책갈피 방법만 스크립트를 GitHub Pages에서 받음)']]) + '</section>' +
        '<section class="card gd"><h3>한계</h3>' + gdCaps([['warn', '곡 Rig에 들어갈 수 있는 까닭', '기기 API(알려진 문서)에는 Rig 확인과 쓰기를 한 번에 하는 요청이 없음 · 다시 읽은 직후 기기나 공식 편집기에서 곡 Rig를 여는 때가 남음'],
            ['lock', 'PIN 미지원', 'PIN 인증(Authorize with PIN)이 켜진 기기는 읽지 못함 (리모컨은 PIN 미지원) · PIN 끄기는 믿을 수 있는 집 Wi-Fi에서만'], ['eq', '%만 보이는 값', '곡선을 모르는 값은 기기 단위 대신 위치(%)만'],
            ['rd', '다시 읽는 때', '기기에서 직접 바꾼 값은 <b>다시 읽기</b>, 리모컨을 다시 열기, 화면으로 돌아오기 때 다시 읽음'], ['none', '8초 답 없음', '8초 동안 답이 없으면 연결 안 됨으로 알림']]) + '</section>';
    }
  };
  V.remote = function (p) {
    var R = D.remote || {}, k = p[0] || '';
    var sec = REMSEC.filter(function (x) { return x[0] === k; })[0];
    if (sec) return '<p><a href="#remote">‹ 리모컨 안내</a></p><h2>' + esc(sec[1]) + '</h2>' + REMBODY[k](R) +
      (k === 'swap' || k === 'dup' ? remoteHead() + remoteRow() : '');
    // the hub sits under the manual's 기기 tab (#diag); the device link is the row of home and #tone, on every browser
    function li(h, ic, t, more) { return '<li><a href="' + h + '"' + (more ? ' aria-label="' + esc(t + ' · ' + more) + '"' : '') + '><span class="gly">' + SIGN.svg(gic(ic)) + '</span><span class="grow"><span class="rn">' + esc(t) + '</span></span><span class="chev" aria-hidden="true"></span></a></li>'; }
    return '<p><a href="#diag">‹ 기기</a></p><h2>리모컨 안내 <span class="mut small">아이폰 · Wi-Fi</span></h2>' +
      remoteHead() + remoteRow(false, true) +
      SIGN.note('기기 주소(headrushflexprime.local)에서 뜨는 리모컨 · 지금 Rig의 블록 켜기/끄기, 값 조정, 빈 칸에 블록 넣기·빼기, Scene별 켬·끔·앰프 A/B · 곡 Rig는 읽기만, 바꾸기는 TST 복사본에서 (22 문서 3.2)') +
      '<h3 class="sech">사용법 읽기</h3><ul class="setlist">' + REMSEC.map(function (x) { return li(H('remote', x[0]), x[3], x[1], x[2]); }).join('') + '</ul>' +
      '<h3 class="sech">기기에서 확인' + ' ' + badge('HARDWARE TEST REQUIRED', 'b-hw') + '</h3><ul class="setlist">' + li(H('diag', 'item', 'H-16'), 'sel', '첫 확인', 'H-16') + li(H('diag', 'item', 'H-41'), 'M4 5h16v14H4zM9.3 5v14M14.7 5v14', 'Scene 확인', 'H-41') + '</ul>';
  };

  // ------------------------------------------------------------ chrome: header title, accessory, scroll
  function hdrTitle() {
    var h = $('#view > h2'), t = $('#hdrttl');
    if (!t) return;
    var x = '';
    if (h) { var c = h.cloneNode(true); $$('.mut,.badge,.eyebrow', c).forEach(function (el) { el.remove(); }); x = c.textContent.trim(); }
    t.textContent = x;
  }
  var lastY = 0;
  window.addEventListener('scroll', function () {
    var b = document.body.classList;
    if (b.contains('playing')) return;
    var y = window.scrollY || 0;
    b.toggle('scrolled', y > 24);
    lastY = y;
  }, { passive: true });

  // ------------------------------------------------------------ router
  // "#rig--LEMON-DT--scene" -> V.rig(['LEMON-DT', 'scene']). Anything else (old "#/..." links) -> home.
  var ROUTEH = null;
  function route() {
    var h = location.hash.replace(/^#/, '');
    if (!/^[A-Za-z0-9-]*$/.test(h)) h = '';
    var parts = (h || 'home').split('--');
    var name = parts.shift();
    if (!V.hasOwnProperty(name)) { name = 'home'; parts = []; }
    if (ROUTEH !== location.hash) UI.secEd = false; // another screen: 고치기 of 구간 is off again
    var came = ROUTEH !== null && ROUTEH !== location.hash, hit = UI.hit; UI.hit = null; // came: not a redraw of the screen that stands, not the page loaded anew (a new visit: folds closed)
    var html;
    try { html = V[name](parts); }
    catch (e) { html = '<div class="banner red">화면을 그리지 못했습니다: ' + esc(e.message) + '</div>'; if (window.console) console.error(e); }
    var view = $('#view');
    document.body.classList.toggle('playing', name === 'play');
    // v0.29.0: an unknown song draws the 연습 list, so its tab bar stays
    var tabOn = name === 'tab' && parts.length > 0 && RIG.hasOwnProperty(parts[0]);
    document.body.classList.toggle('tabmode', tabOn);
    // leaving a song's practice screen (also back to the #tab list): sound, frame loop and screen lock stop
    if (!tabOn) { tpPause(); if (!FXD.key) tpWake(false); tpAtDestroy(); } // a demonstration that goes on keeps the screen on (fxStop lets it go)
    if (FXD.key && location.hash !== FXD.hash) fxStop();
    if (name !== 'play') stopPlay();
    // focus inside the old screen: the same control on a redraw of this screen, else the screen itself (not BODY)
    var ae = document.activeElement, fin = ae && ae !== view && view.contains(ae), fk = fin && ROUTEH === location.hash ? fKey(ae) : null;
    // the same screen drawn again (a step ticked, a result kept): the folds the person had open stay open
    // (only: none is closed by it); back at a screen left by a link, those of its history entry (placeOf)
    var was = ROUTEH === location.hash ? folds() : null, back = came ? placeOf() : null;
    ROUTEH = location.hash;
    view.innerHTML = html;
    if (was) foldsBack(was, true); else if (back) foldsBack(back);
    signsHead();
    lastKeep();
    if (fin) fGo(fFind(view, fk) || view);
    moEnter(name, parts);
    if (name === 'dev' && DV) spot(); // the practice spotlight is on from the first frame, not only after a press
    // v0.28.0 (design-v0280 2): the five tabs 홈 · 배우기 · 설계 · 연습 · 기기 light for every route of their part; a document, a file and search light none
    var tabName = { home: 'home', learn: 'learn', dev: 'learn', tone: 'tone', rig: 'tone', ai: 'tone', send: 'tone', tab: 'tab', play: 'tab', diag: 'diag', remote: 'diag' }[name] || '';
    document.body.classList.toggle('wide', name === 'dev');
    $$('.tabs a').forEach(function (a) { if (a.getAttribute('data-tab') === tabName) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var sr = $('.hdr .srch'); if (sr) { if (name === 'find') sr.setAttribute('aria-current', 'page'); else sr.removeAttribute('aria-current'); }
    hdrTitle();
    var sp = $('#view .seg button[aria-pressed=true]');
    if (sp && sp.parentNode.scrollWidth > sp.parentNode.clientWidth) sp.parentNode.scrollLeft = Math.max(0, sp.offsetLeft - sp.parentNode.offsetLeft - 24);
    segFade();
    document.body.classList.remove('scrolled'); lastY = 0;
    if (name === 'play') startPlay();
    if (name === 'tab' && TP.data && document.getElementById('tpbody')) { TP.bar = -1; tpWaveDraw(); tpFrame(true); tpChrome(); tpAtMount(); }
    var anchor = UI.docAnchor; UI.docAnchor = '';
    if (name === 'doc' && anchor) {
      var el = document.getElementById(anchor);
      if (el) { el.scrollIntoView(); hitSoon(came && hit, el); return; }
    }
    if (back) { var toY = function () { if (location.hash === back.h) window.scrollTo(0, back.y); }; toY(); setTimeout(toY, 0); return; } // and after the jump of a Rig's address to its part (V.rig)
    hitSoon(came && hit);
    if (name === 'diag' && parts[0] === 'env' && document.getElementById('envc')) { document.getElementById('envc').scrollIntoView({ block: 'start' }); return; }
    window.scrollTo(0, name === 'find' ? findY() : segY(view));
    if (!was && name === 'dev' && DV && DV.task) { DV.spotAt = null; spot(); } // a practice begins: its first place to press comes onto the screen
  }
  // v0.31.0: a tap on a sub tab of a Rig (UI.segTo) leaves the strip at the top of what is seen (under the header where that
  // stays, else 8 px below the edge); the page went to its top, and at 320 x 568 the strip was at y 360 with 50 px of the new
  // part above the tab bar. A part shorter than the screen gets the room it needs below. From elsewhere a page starts at its top
  function segY(view) {
    var s = UI.segTo && UI.segTo === location.hash && $('#view .rigseg'), h = $('.hdr'), y, lack;
    UI.segTo = ''; view.style.minHeight = '';
    if (!s) return 0;
    y = Math.round(s.getBoundingClientRect().top + (window.scrollY || 0) - 8 - (parseFloat(getComputedStyle(h).paddingTop) || 0));
    lack = y + window.innerHeight - document.documentElement.scrollHeight;
    if (lack > 0) view.style.minHeight = (view.offsetHeight + lack) + 'px';
    window.scrollTo(0, y);
    return Math.max(0, y - Math.max(0, Math.round(h.getBoundingClientRect().bottom)));
  }
  // v0.34.1 (review use5): most sentences of a guide, a lesson and a Rig stand in folds now, so the entry that is left by a link
  // (nav) keeps which folds were open and the place; coming back to it (its history state is there) puts both back. A visit by a
  // link or a tab is a new entry without one. 찾기 keeps its own (flexFind)
  function folds() {
    var o = { f: '', t: [] };
    $$('#view details').forEach(function (x) { o.f += x.open ? 1 : 0; if (x.open) o.t.push(foldName(x)); });
    return o;
  }
  function foldName(x) { var s = $('summary', x) || x; return ($('b', s) || s).textContent.slice(0, 40); }
  function foldsBack(o, only) {
    var d = $$('#view details'), same = d.length === String(o.f).length;
    d.forEach(function (x, i) {
      if (same) { if (o.f.charAt(i) === '1') x.open = true; else if (!only) x.open = false; }
      else if (o.t.indexOf(foldName(x)) >= 0) x.open = true; // other folds than then (a record made meanwhile): by their names
    });
  }
  function keepPlace() {
    var o = folds();
    if (/^#(?:find|play)/.test(location.hash)) return;
    o.h = location.hash; o.y = window.scrollY || 0;
    try { history.replaceState({ flexPlace: o }, ''); } catch (e) { /* refused: back opens the top */ }
  }
  function placeOf() {
    try { var o = history.state && history.state.flexPlace; return o && o.h === location.hash && typeof o.y === 'number' && Array.isArray(o.t) ? o : null; } catch (e) { return null; }
  }
  // v0.34.1 (review use4): a row of 찾기 leads to where its word stands: what was typed, whole, is brought into sight, out of its
  // fold when it is in one. Of several words only a fold is opened, and only when none of them is anywhere in sight on the screen
  function hitSoon(h, from) { if (h && h.h === location.hash) setTimeout(function () { if (h.h === location.hash) hitShow(h.q, from); }, 0); }
  function hitFind(t, from) {
    var v = $('#view'), w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT), n, e, d, s, r, o = { vis: [], fold: [] };
    while ((n = w.nextNode())) {
      if (n.data.toLowerCase().indexOf(t) < 0 || (from && !(from.compareDocumentPosition(n) & 20))) continue; // 20: after it or in it
      e = n.parentElement; s = false;
      if (!e || e.closest('svg,.vh,textarea,option,script')) continue;
      for (d = e.closest('details'); d; d = d.parentElement.closest('details')) if (!d.open && !(($('summary', d) || d).contains(e))) s = true;
      if (s) { o.fold.push(n); continue; }
      r = e.getClientRects()[0];
      if (r && r.width > 2) o.vis.push(n);
    }
    return o;
  }
  function hitShow(q, from) {
    var R = search(q), all = [String(q).trim().replace(/\s+/g, ' '), R.norm, R.loose].concat(sTerms(sNorm(q)).filter(function (t) { return t.length > 1; }).sort(function (a, b) { return b.length - a.length; })), top = $('.hdr').getBoundingClientRect().bottom,
      end = window.innerHeight - 88, one = [], i, o, f = null;
    function see(n) { var r = n.parentElement.getBoundingClientRect(); return r.top >= top - 1 && r.bottom <= end; }
    function show(n) {
      var d, t = all[i].toLowerCase(), k = n.data.toLowerCase().indexOf(t), m;
      for (d = n.parentElement.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
      if (k >= 0) { m = document.createElement('mark'); m.className = 'hl hit'; n = n.splitText(k); n.splitText(t.length); n.parentNode.insertBefore(m, n); m.appendChild(n); n = m.firstChild; }
      n.parentElement.scrollIntoView({ block: 'center' });
    }
    for (i = 0; i < all.length; i++) {
      if (!all[i] || one.indexOf(all[i]) >= 0) continue;
      one.push(all[i]);
      o = hitFind(all[i].toLowerCase(), from);
      if (i === 0) {
        if (o.vis.some(see)) return;
        if (o.vis.length || o.fold.length) { show(o.vis[0] || o.fold[0]); return; }
      } else if (o.vis.length) return;
      else if (o.fold.length && !f) f = [i, o.fold[0]];
    }
    if (f) { i = f[0]; show(f[1]); }
  }
  // v0.29.0 (GPT review v0.10.0 B10): the history entry of 찾기 keeps the query and the place of the row tapped; back
  // returned to it only when the browser put its own scroll after route()'s
  function findY() {
    try { var f = history.state && history.state.flexFind; return f && typeof f.y === 'number' && f.q === (UI.q || '') ? f.y : 0; } catch (e) { return 0; }
  }
  // Segmented bars wider than the screen get a soft edge on the side where more options continue (v0.5.0).
  function segFade(bar) {
    var bars = bar ? [bar] : $$('#view .seg');
    bars.forEach(function (g) {
      var max = g.scrollWidth - g.clientWidth, x = g.scrollLeft;
      var v = max <= 1 ? '' : x <= 1 ? 'end' : x >= max - 1 ? 'start' : 'both';
      if (v) g.setAttribute('data-more', v); else g.removeAttribute('data-more');
    });
  }
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('seg')) segFade(t); }, true);
  window.addEventListener('resize', function () { segFade(); });
  // Redraw the open view in place (a button lower on the page keeps the page where it was).
  var MOV = { hash: null, depth: 0, name: '' };
  function moEnter(name, parts) {
    var h = location.hash, d = parts.length + (name === 'home' ? 0 : 1), first = MOV.hash === null;
    if (h === MOV.hash) return;
    var pd = MOV.depth, pn = MOV.name; MOV.hash = h; MOV.depth = d; MOV.name = name;
    if (first) return;
    var dx = name === 'tab' || name === 'play' || name !== pn ? 0 : (d > pd ? 18 : (d < pd ? -18 : 0));
    moRun($('#view'), dx ? { opacity: [0, 1], transform: ['translateX(' + dx + 'px)', 'translateX(0)'] } : { opacity: [0, 1] }, { duration: 0.24, ease: [0.2, 0.8, 0.2, 1] });
  }
  // v0.34.2 the one way to draw the screen that stands again after something on it was chosen, kept or deleted: redraw() in place of
  // route(). What was pressed stays where it was on the glass, folds stay open; redraw('#answer') brings that in sight as well.
  // PRESS: the control of the last press (Safari gives a pressed button no focus); UI.still: no jump of an address to its part.
  // v0.31.0: with the room segY() put below a short part, without it the page would move up by it
  var PRESS = null;
  ['click', 'change'].forEach(function (n) { document.addEventListener(n, function (e) { var c = e.target.closest && e.target.closest('button,a,summary,select,input,textarea'); if (c && (n === 'change' || !/^(SELECT|INPUT|TEXTAREA)$/.test(c.tagName))) PRESS = c; }, true); });
  function redraw(see) {
    var y = window.scrollY || 0, m = view.style.minHeight, a = PRESS && view.contains(PRESS) ? PRESS : document.activeElement, k = a && a !== view && view.contains(a) ? fKey(a) : null, t = k ? a.getBoundingClientRect().top : -1, e, r;
    UI.still = true;
    try { route(); } finally { UI.still = false; }
    view.style.minHeight = m;
    e = k && t >= 0 && t < window.innerHeight ? fFind(view, k) : null;
    window.scrollTo(0, y);
    if (e) { PRESS = e; window.scrollTo(0, Math.max(0, Math.round((window.scrollY || 0) + e.getBoundingClientRect().top - t))); }
    e = see ? $(see, view) : null;
    if (e) { r = e.getBoundingClientRect(); e.scrollIntoView({ block: r.height > window.innerHeight - 180 ? 'start' : 'nearest' }); }
  }
  function nav(h) {
    closeSheet();
    if (location.hash === h || (!location.hash && h === '#home')) route(); else { keepPlace(); location.hash = h; }
  }
  // v0.34.1 (review use7): the swipe back with a sheet open: the sheet belongs to the screen that is left
  window.addEventListener('hashchange', function () { if ($('#sheet').classList.contains('open')) closeSheet(); route(); });
  // Internal links: keep the anchor / search text in memory, then navigate (same hash -> redraw).
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    UI.docAnchor = a.getAttribute('data-a') || '';
    if (a.hasAttribute('data-q')) UI.mq = a.getAttribute('data-q');
    if (a.hasAttribute('data-hq')) UI.hit = { h: a.getAttribute('href'), q: a.getAttribute('data-hq') }; // that 구간 in sight (thSong)
    if (a.hasAttribute('data-fq')) { UI.q = a.getAttribute('data-fq'); UI.qRead = true; }
    // v0.25.0: a home Scene button picks its Scene and Bank on the rig page (V.home)
    var hrid = a.getAttribute('data-hrig');
    if (hrid && RIG[hrid] && sceneByName(RIG[hrid], a.getAttribute('data-hscene'))) { UI.scene[hrid] = a.getAttribute('data-hscene'); UI.bank[hrid] = a.getAttribute('data-hbank') || 'A'; }
    // v0.29.0 (B10): leaving 찾기 by a row: this entry keeps the query and the place for findY()
    // (찾기 tapped on 찾기 itself drops that place: it opens the top, as a tap on it from any other screen does)
    if (location.hash === '#find') {
      if (a.closest('#results')) UI.hit = { h: a.getAttribute('href'), q: UI.q || '' };
      try { history.replaceState(a.getAttribute('href') === '#find' ? null : { flexFind: { q: UI.q || '', y: window.scrollY || 0 } }, ''); } catch (x) { /* refused: back opens the top */ }
    }
    nav(a.getAttribute('href'));
  });

  // ------------------------------------------------------------ events
  function curRig() { var m = location.hash.match(/^#rig--([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)/); return m ? RIG[m[1]] || null : null; }
  var view = $('#view');
  // v0.26.0: a tap on Safari로 열기 (remSafari) watches whether Safari came up (remWatch, beside 주소 복사's remCopy)
  view.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="x-safari-"]'); if (a) { a.href = SAFARIURL + '&t=' + Date.now(); remWatch(a); } });
  // 잠김: on the stage only the lock button hears a tap, held to open (pedals and arrow keys go on)
  view.addEventListener('click', function (e) {
    if (!PLAY.locked || !e.target.closest('#stage') || e.target.closest('[data-plock]')) return;
    e.preventDefault(); e.stopPropagation(); lockSay();
  }, true);
  function lockSay() { var m = $('#lockmsg'); if (m) m.textContent = '풀려면 잠김 단추를 길게 누르세요'; }
  view.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-go]');
    if (!t) {
      // stage view: right two thirds = next, left third = back (not right after a swipe)
      var zone = e.target.closest('[data-pnow]');
      if (!zone || e.target.closest('a') || (PLAY.swiped && Date.now() - PLAY.swiped < 450)) return;
      var bx = zone.getBoundingClientRect(); playStep(e.clientX - bx.left < bx.width / 3 ? -1 : 1);
      return;
    }
    var r = curRig();
    if (t.hasAttribute('data-tp')) return; // the tab player's own document listener
    if (t.hasAttribute('data-go')) { UI.segTo = t.closest('.rigseg') ? t.getAttribute('data-go') : ''; nav(t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-pnext')) { playStep(1); return; }
    if (t.hasAttribute('data-pprev')) { playStep(-1); return; }
    if (t.hasAttribute('data-plock')) { if (Date.now() - (PLAY.unlockedAt || 0) < 800) return; if (!PLAY.locked) { PLAY.locked = true; route(); } else lockSay(); return; }
    if (t.hasAttribute('data-pbeat')) { PLAY.beat = !PLAY.beat; t.setAttribute('aria-pressed', String(PLAY.beat)); beatRun(true); return; }
    if (t.hasAttribute('data-secedit') && r) { secSheet(r, Number(t.getAttribute('data-secedit'))); return; }
    if (t.hasAttribute('data-seced')) { UI.secEd = !UI.secEd; redraw(); return; }
    if (t.hasAttribute('data-secadd') && r) { secSheet(r, -1); return; }
    if (t.hasAttribute('data-secreset') && r) { if (UI.secResetArm) { delete REC.perf[r.id]; REC.ts['perf.' + r.id] = stamp(); UI.secResetArm = false; saveRec(); } else UI.secResetArm = true; redraw(); return; }
    if (t.hasAttribute('data-scene') && r) { var sn = t.getAttribute('data-scene'); UI.scene[r.id] = sn; if (sn !== (UI.diffA[r.id] || r.scenes[0].name)) UI.diffB[r.id] = sn; redraw(); return; }
    if (t.hasAttribute('data-bank') && r) { UI.bank[r.id] = t.getAttribute('data-bank'); redraw(); return; }
    if (t.hasAttribute('data-block') && r) { blockSheet(r, Number(t.getAttribute('data-block')), t.getAttribute('data-side')); return; }
    if (t.hasAttribute('data-step')) { var k = t.getAttribute('data-step'), v = t.getAttribute('data-v'); REC.steps[k] = REC.steps[k] === v ? undefined : v; if (!REC.steps[k]) delete REC.steps[k]; REC.ts['steps.' + k] = stamp(); saveRec(); redraw(); return; }
    if (t.hasAttribute('data-tut')) { var id = t.getAttribute('data-tut'), tv = t.getAttribute('data-v'); REC.tut[id] = Object.assign(REC.tut[id] || {}, { st: (REC.tut[id] || {}).st === tv ? undefined : tv, t: stamp() }); saveRec(); redraw(); return; }
    if (t.hasAttribute('data-cmp')) { var n = t.getAttribute('data-cmp'), i = cmpSel.indexOf(n); if (i >= 0) cmpSel.splice(i, 1); else { cmpSel.push(n); if (cmpSel.length > 2) cmpSel.shift(); } redraw(); return; }
    if (t.hasAttribute('data-cmpclear')) { cmpSel = []; redraw(); return; }
    if (t.hasAttribute('data-tree')) { var lv = Number(t.getAttribute('data-tree')); UI.tree = (UI.tree || []).slice(0, lv); UI.tree[lv] = t.getAttribute('data-v'); redraw('.tree:last-of-type'); return; }
    if (t.hasAttribute('data-treereset')) { UI.tree = []; redraw(); return; }
    if (t.hasAttribute('data-maddr')) {
      var mid = t.getAttribute('data-maddr'), m = { t: stamp() };
      $$('[data-m]', view).forEach(function (el) { m[el.getAttribute('data-m')] = el.value; });
      // v0.34.2 (m2-12): a form without a value is no record; the conditions stay for the next one, a comparison asks for the same
      UI.meas = { pick: m.pick, path: m.path, thr: m.thr };
      if (!Object.keys(m).some(function (f) { return /^(val|s[1-6]|note)$/.test(f) && String(m[f]).trim(); })) { var mm = $('#mmsg'); if (mm) mm.textContent = '값을 하나 이상 적기'; return; }
      m.id = hid(m);
      (REC.diag[mid] = REC.diag[mid] || []).unshift(m); saveRec(); redraw(); return;
    }
    if (t.hasAttribute('data-mdel')) { var did = t.getAttribute('data-mdel'), gone = REC.diag[did].splice(Number(t.getAttribute('data-i')), 1)[0]; if (gone) REC.ts['diag.' + (gone.id || hid(gone))] = stamp(); if (!REC.diag[did].length) delete REC.diag[did]; saveRec(); redraw(); return; }
    if (t.hasAttribute('data-export')) { UI.exp = t.getAttribute('data-export'); redraw(); return; }
    if (t.hasAttribute('data-tccopy')) { copyText($('#tcout'), function (m) { $('#tccopymsg').textContent = m; }); return; }
    if (t.hasAttribute('data-copy')) { copyText($('#exportbox'), function (m) { $('#copymsg').textContent = m; }); return; }
    if (t.hasAttribute('data-rigsave') || t.hasAttribute('data-rigshare')) {
      var rsrc = t.getAttribute('data-rigsave') || t.getAttribute('data-rigshare'), RP = rigPlan(rigSrc(rsrc), /^rig:/.test(rsrc)), say = function (m) { var x = $('#rigmsg'); if (x) x.textContent = m; };
      if (!RP.file) { say('파일로 못 만듦: 아래 목록 확인'); return; }
      if (t.hasAttribute('data-rigshare')) rigShare(RP.fileName, RP.file, say); else saveFile(RP.fileName, RP.file, 'application/octet-stream', say);
      return;
    }
    if (t.hasAttribute('data-aicopy')) { var aw = $('#aiwish'), ar = $('#aireq'); UI.aiWish = aw ? aw.value : ''; ar.value = aiRequest(UI.aiWish.trim()); copyText(ar, function (m) { $('#aicopymsg').textContent = m; }); return; }
    if (t.hasAttribute('data-aicheck')) { var ab = $('#aibox'); aiCheck(ab ? ab.value : ''); return; }
    if (t.hasAttribute('data-remcopy')) { var rw = t.getAttribute('data-remcopy'); copyText($('#rem' + rw), function (m) { var x = $('#remmsg-' + rw); if (x) x.textContent = m; }); return; }
    if (t.hasAttribute('data-remaddr')) { remCopy(t.closest('.remgo')); return; }
    if (t.hasAttribute('data-aifix')) { copyText($('#aifix'), function (m) { $('#aifixmsg').textContent = m; }); return; }
    if (t.hasAttribute('data-aidel')) {
      var adel = t.getAttribute('data-aidel');
      if (UI.aiDel !== adel) { UI.aiDel = adel; redraw(); return; }
      UI.aiDel = null; AIMEM = aiTones().filter(function (x) { return x.id !== adel; }); UI.aiNoStore = !aiStore(); location.hash = '#ai'; return;
    }
    if (t.hasAttribute('data-savefile')) {
      var kind = UI.exp;
      saveFile('flexrig-records-' + now().slice(0, 10) + '.' + kind, exportData(kind), kind === 'json' ? 'application/json' : (kind === 'csv' ? 'text/csv' : 'text/markdown'), function (m) { var x = $('#copymsg'); if (x) x.textContent = m; });
      return;
    }
    if (t.hasAttribute('data-v1import')) {
      var v1n = 0, v1s = 0;
      try {
        var o1 = JSON.parse(lsGet('flexrig.v1') || '{}') || {}, src1 = isObj(o1.checks) ? o1.checks : o1;
        Object.keys(src1).forEach(function (k) {
          var v = src1[k];
          if (!((v === 1 || v === true || v === '1') && CHECK[k])) return;
          if (REC.chk[k] && REC.chk[k].st !== 'todo') { v1s++; return; }
          REC.chk[k] = { st: 'done1', note: 'v0.2 체크 이관 (측정값 없음, 다시 가져옴)', t: stamp() }; v1n++;
        });
        saveRec(); redraw();
        var im = $('#importmsg'); if (im) im.textContent = 'v0.2 기록에서 ' + v1n + '건을 채웠습니다' + (v1s ? ' (이미 기록이 있는 ' + v1s + '건은 그대로)' : '') + '.';
      } catch (er) { var im2 = $('#importmsg'); if (im2) im2.textContent = 'v0.2 기록을 읽지 못했습니다: ' + er.message; }
      return;
    }
    if (t.hasAttribute('data-unreset')) { var rs = stamp(); REC.restoreAt = rs > (REC.resetAt || '') ? rs : REC.resetAt + '.1'; saveRec(); importMsg(UI.lastImport || ''); return; }
    if (t.hasAttribute('data-importtxt')) { var box = $('#importbox'); importMsg(box ? box.value : ''); return; }
    if (t.hasAttribute('data-reset')) { if (UI.resetArm) { var keepUi = REC.ui; REC = blank(); REC.ui = keepUi; delete REC.ui.gen; genSet(); REC.resetAt = stamp(); saveRec(); UI.resetArm = false; } else UI.resetArm = true; redraw(); return; }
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
  view.addEventListener('input', function (e) {
    var t = e.target, r = curRig();
    if (t.id === 'q') {
      UI.q = t.value;
      try { sessionStorage.setItem('flexrig.find', t.value); } catch (x) { /* refused (a private tab): kept for this page only */ }
      $('#results').innerHTML = resultsHtml(search(t.value), t.value);
      return;
    }
    if (t.id === 'aiwish') { UI.aiWish = t.value; var arq = $('#aireq'); if (arq) arq.value = aiRequest(t.value.trim()); return; }
    if (t.id === 'aibox') { UI.aiBox = t.value; return; }
    if (t.id === 'mq') { UI.mq = t.value; clearTimeout(t._tm); t._tm = setTimeout(function () { route(); var x = $('#mq'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 350); return; }
    if (t.id === 'tq') { UI.tq = t.value; clearTimeout(t._tm); t._tm = setTimeout(function () { route(); var x = $('#tq'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 350); return; }
    if (t.hasAttribute('data-pedpos')) {
      var pos = Number(t.value); UI.pedalPos = pos; $('#pedval').textContent = pos + '%';
      $('#pedarm').setAttribute('transform', 'rotate(' + (-13 + 26 * pos / 100).toFixed(1) + ' 160 72)');
      $$('[data-pctxt]').forEach(function (el) {
        var h = Number(el.getAttribute('data-heel')), to = Number(el.getAttribute('data-toe')), pct = h + (to - h) * pos / 100;
        var w = pedSay(h, to, pct, el.getAttribute('data-r0'), el.getAttribute('data-r1'), el.getAttribute('data-unit'));
        el.setAttribute('aria-label', w.say); $('i', el).style.setProperty('--p', pos + '%'); $('.pv', el.parentElement).textContent = w.now;
      });
      return;
    }
    if (t.hasAttribute('data-bpm')) {
      var bpm = Number(t.value); if (!(bpm >= 20 && bpm <= 300)) return;
      REC.bpm[t.getAttribute('data-bpm')] = bpm; REC.ts['bpm.' + t.getAttribute('data-bpm')] = stamp(); clearTimeout(t._tm); t._tm = setTimeout(saveRec, 600);
      $$('[data-beat]').forEach(function (el) { el.textContent = (60000 / bpm * Number(el.getAttribute('data-beat'))).toFixed(0) + ' ms'; });
    }
  });
  view.addEventListener('change', function (e) {
    var t = e.target, r = curRig();
    if (t.id === 'tpjson' || t.id === 'tpaud') { tpFile(t); return; }
    if (t.hasAttribute('data-env')) { REC.env[t.getAttribute('data-env')] = t.value; REC.ts['env.' + t.getAttribute('data-env')] = stamp(); saveRec(); if (t.tagName === 'SELECT') redraw(); return; }
    if (t.hasAttribute('data-rec')) {
      var k = t.getAttribute('data-rec');
      REC.chk[k] = Object.assign(REC.chk[k] || { st: 'todo' }, {}); REC.chk[k][t.getAttribute('data-f')] = t.value; REC.chk[k].t = stamp();
      saveRec(); return;
    }
    if (t.hasAttribute('data-tutnote')) { var id = t.getAttribute('data-tutnote'); REC.tut[id] = Object.assign(REC.tut[id] || {}, { note: t.value, t: stamp() }); saveRec(); return; }
    if (t.hasAttribute('data-lvl')) { REC.lvl[t.getAttribute('data-lvl')] = { m: t.value === '' ? '' : Number(t.value), t: stamp(), u: 'm' }; saveRec(); lvlDraw(t); return; }
    if (t.hasAttribute('data-diff') && r) { if (t.id === 'dA') UI.diffA[r.id] = t.value; else UI.diffB[r.id] = t.value; redraw(); return; }
    if (t.id === 'importfile' && t.files && t.files[0]) {
      var fr = new FileReader();
      fr.onload = function () { importMsg(fr.result); };
      fr.onerror = function () { $('#importmsg').textContent = '파일을 읽지 못했습니다'; };
      fr.readAsText(t.files[0]);
    }
    if (t.id === 'aifile' && t.files && t.files[0]) {
      var afr = new FileReader();
      afr.onload = function () { aiCheck(afr.result); };
      afr.onerror = function () { var m = $('#aimsg'); if (m) m.textContent = '파일을 읽지 못했습니다'; };
      afr.readAsText(t.files[0]);
      t.value = ''; // the same file picked again (after the AI fixed it) reads again
    }
  });
  function importMsg(text) {
    var el = $('#importmsg');
    UI.lastImport = text;
    try {
      var x = importJSON(text);
      redraw(); el = $('#importmsg'); // v0.34.2 (m2-2): the counts and the text 복사 takes were those from before
      el.innerHTML = esc(x.n + '건 가져옴' + (x.bad ? ' · 형식이 틀린 ' + x.bad + '건 건너뜀' : '')) +
        (x.old ? '<br>' + esc('모든 기록 지우기(' + REC.resetAt + ') 이전 기록 ' + x.old + '건은 넣지 않음 · 다른 기기의 옛 기록이 되살아나지 않게 하는 규칙') + ' <button type="button" class="btn sm" data-unreset="1">초기화 이전 기록도 되살리기</button><span class="small mut"> (초기화가 취소되어 다른 기기에 남은 이전 기록도 다시 합쳐짐)</span>' : '');
    }
    catch (err) { el.textContent = '가져오기 실패: ' + (err instanceof SyntaxError ? NOJSON : err && err.message ? err.message : err); }
  }
  function secTyped() {
    var y = { name: ($('#se-name').value || '').trim() || $('#se-scene').value, scene: $('#se-scene').value };
    ['chords', 'play', 'pickup', 'pedal'].forEach(function (f) { var v = ($('#se-' + f).value || '').trim(); if (v) y[f] = v; });
    return y;
  }
  function secPut(L, i, y) { if (L[i]) ['src', 'sub', 'roman'].forEach(function (f) { if (L[i][f]) y[f] = L[i][f]; }); L[i] = y; }
  $('#sheet').addEventListener('click', function (e) {
    var sv = e.target.closest('[data-secsave],[data-secmove],[data-secdel]'), rr = curRig();
    if (sv && rr) {
      if (sv.hasAttribute('data-secsave')) {
        var i = Number(sv.getAttribute('data-secsave')), y = secTyped();
        secWrite(rr, function (L) { if (i >= 0) secPut(L, i, y); else L.push(y); });
      } else if (sv.hasAttribute('data-secmove')) {
        // what was typed goes along
        var mv = sv.getAttribute('data-secmove').split(':').map(Number), j = mv[0] + mv[1], ty = secTyped();
        secWrite(rr, function (L) { secPut(L, mv[0], ty); if (j < 0 || j >= L.length) { j = mv[0]; return; } var tmp = L[j]; L[j] = L[mv[0]]; L[mv[0]] = tmp; }, j);
        var mb = $('#sheet [data-secmove="' + j + ':' + mv[1] + '"]'); if (mb && mb.disabled) mb = $('#sheet [data-secmove="' + j + ':' + (-mv[1]) + '"]'); if (mb) fGo(mb);
      } else {
        // it stands beside 아래로: a second tap in the same place takes the section away
        var di = Number(sv.getAttribute('data-secdel'));
        if (UI.secDel !== di) { UI.secDel = di; sv.textContent = '한 번 더 누르면 삭제'; return; }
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
  dvBind();
  goRemote();
  route();
  initDb();
  offInit();
  initDownloads();
  window.FLEXAPP = { sign: SIGN, merge: mergeRec, search: search, resolve: resolve, said: said, stateOf: stateOf, sideOf: sideOf, RIG: RIG, REC: function () { return REC; }, STORE: function () { return STORE; }, H: H,
    // tone analyzer (v0.21.0): the same measures the Rig › 점검 card shows, for tests and for measuring song targets
    tone: { bands: TCB, spec: tcSpec, compare: tcCompare, align: tcAlign },
    // read-only view of the virtual device for tests (UI-01..16)
    dev: function () { return DV ? JSON.parse(JSON.stringify({ g: DV.g, cur: DV.cur, star: DV.star, changed: DV.changed, scene: DV.scene, sst: DV.sst, bank: DV.bank, mode: DV.mode, rbank: DV.rbank, list: DV.list, setShown: DV.setShown, expSide: DV.expSide, expPos: DV.expPos, auto: DV.auto, tempo: DV.tempo, ui: DV.ui, tuner: DV.tuner, looper: DV.looper, lock: DV.lock, pathSide: DV.pathSide, pathSw: DV.pathSw, trace: DV.trace, task: DV.task, tstep: DV.tstep, out: outLevel(), stereo: isStereo(),
      held: DV.held || [], fsev: DV.fsev, diff: DV.diff, midi: DV.midi, view: dvView(), act: DV.act || 0, tact: DV.tact || 0, done: DV.done })) : null; } };
})();
