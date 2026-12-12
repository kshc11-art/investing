// ==UserScript==
// @name        Flex Rig Remote
// @namespace   https://kshc11-art.github.io/investing/
// @description Phone remote for the HeadRush Flex Prime on its own address (reads the rig; writes only on a TST- copy)
// @version     0.24.1
// @match       http://headrushflexprime.local/*
// @match       https://headrushflexprime.local/*
// @run-at      document-end
// @noframes
// @updateURL   https://kshc11-art.github.io/investing/web/flexrig.meta.js
// @downloadURL https://kshc11-art.github.io/investing/web/flexrig.user.js
// ==/UserScript==
/* Flex Rig remote (22 doc 3.2, plan v0.20.0). Runs on the device's own address, so it can call the device API
   (no CORS): GET/PUT /api/v1/object-properties<path>, GET /api/v1/object-meta<path>,
   POST /api/v1/object-method<path>/<method> (S166 docs/api.md, Flex Prime 5.2). Values travel as 0~1; the screen
   shows device units through the key's curve (x-options.normalizeAlgo 0/5/6/10), or the position only when the
   curve is unknown. One global name: window.__flexrigRemote. No requests leave the device address. */
(function () {
  'use strict';
  var RV = '0.24.1';
  var GL = {"AmpCompGain":"앰프 보정 이득","ArpOn":"아르페지에이터 켜기","Attack":"동작이 걸리는 시간","Balance":"더블링 좌우 균형","Bass":"저역 EQ","Bottom":"저역 스위치","Breakup":"스피커 찌그러짐","Bright":"브라이트 스위치","CabType":"캐비닛 모델","Color":"잔향 음색","Cutoff":"필터 차단 주파수","Decay":"잔향·엔벨로프 감쇠 길이","Delay":"딜레이 시간","Delay_Synced":"Sync On일 때 박자 단위 딜레이 시간","Depth":"모듈레이션 깊이","Drive":"드라이브 페달의 찌그러짐 양","DryVol":"신스 블록의 기타 원음 음량","Fdbk":"Chord Wham 내장 딜레이 반복","Feedback":"딜레이 반복 횟수 / 플랜저 공진","FilterMode":"필터 기울기·형식","Freq#":"Para EQ 밴드 주파수","Fuzz":"퍼즈 양","Gain":"증폭량","Gain#":"Para EQ 밴드 이득","GainA":"앰프 게인 계열 내부 키 A","GainB":"앰프 게인 계열 내부 키 B","GainC":"앰프 게인 계열 내부 키 C","HeadTilt":"테이프 헤드 기울기","HiGain":"Graphic EQ 고역 밴드","HiMidGain":"Graphic EQ 중고역 밴드","Highpass":"신스 출력 저역 차단","Hiss":"테이프 잡음","Intensity":"효과의 세기","Legacy":"Drop Tune 알고리즘 Refined/Legacy","Level":"블록 출력 음량","Linear":"Volume 블록 곡선 선형 여부","LoGain":"Graphic EQ 저역 밴드","LoMidGain":"Graphic EQ 중저역 밴드","Master":"파워앰프 단 음량","MicType":"마이크 모델","Mid":"중역 EQ","MidBoost":"중역 부스트 스위치","MidFreq":"Mid 노브가 작용하는 중심 주파수","MidGain":"Graphic EQ 중역 밴드","MinVolume":"Volume 블록 최소 음량","Mix":"원음과 효과음의 비율","Mode":"블록의 동작 방식·알고리즘 선택","Noise":"신스 노이즈 성분","Octave":"신스 옥타브 이동","OctaveA":"옥타브 블록 첫째 옥타브 음량","OctaveB":"옥타브 블록 둘째 옥타브 음량","Offset":"와미 페달 위치의 시작점 이동","OnAxis":"마이크를 스피커 콘 중심에 둘지","OutGain":"캐비닛 출력 이득","PPTMono":"신스 추적 Poly/Mono","Pitch":"와미류 페달 위치","PostGain":"블록 출력 이득","Pre-Delay":"원음과 잔향 시작 사이 간격","PreDelay":"효과 시작 전 지연","PreGain":"블록 입력 이득","Presence":"파워앰프 고역 피드백","Q#":"Para EQ 밴드 폭","Rate":"모듈레이션 속도","Rate_Synced":"Sync On일 때 박자 단위 속도","RecordLevel":"테이프 녹음 레벨","Release":"동작이 풀리는 시간","Reso":"필터 공진","Resonance":"파워앰프 저역 공진","Separation":"더블러 두 음의 시간 간격","Setup":"신스 보이스 구성","Shape":"신스 파형","Size":"공간 크기","SltEQOn":"블록 EQ 켜기","SltMix":"Block Mix: 블록 안 원음·처리음 비율","SltPhase":"위상 뒤집기","SltPhaseR":"R쪽 위상 뒤집기","Stereo":"스테레오 출력 또는 위상 차","Sustain":"퍼즈에서는 게인, 컴프레서에서는 압축 정도","Sync":"시간 값을 Rig Tempo 박자에 맞출지","SynthVol":"신스 음량","Tails":"블록이 꺼질 때 잔향 꼬리 유지","Threshold":"동작 시작 기준 레벨","Time":"잔향 시간","Tone":"고역 밝기","Treble":"고역 EQ","Trim":"앰프 블록 출력 트림","Type":"형식 선택","Type#":"Para EQ 밴드 형식","VolTrack":"피킹 세기에 따른 신스 음량 추종","Volume":"블록 출력 음량","Width":"스테레오 폭","Wow":"테이프 속도 흔들림"};
  var cs = document.currentScript, OPEN = !!(cs && cs.hasAttribute && cs.hasAttribute('data-flexrig-open'));
  if (window.__flexrigRemote) { if (OPEN) window.__flexrigRemote.show(); return; }
  // the extension may run in its own script world: the page's copy then cannot see the global, only the panel
  var ex = document.getElementById('__flexrig_remote'), exb = ex && ex.shadowRoot && ex.shadowRoot.querySelector('#frr-open');
  if (ex) { if (OPEN && exb && !exb.hidden) exb.click(); return; }
  if (window.top !== window) return;

  var BASE = '/api/v1';
  var LIGHT = '/api/v1';
  var HIDE = { On: 1, PresetName: 1, PresetName2: 1, Colour: 1 };
  var COMMON = /^(PreGain|PostGain|Slt.+)$/; // Advanced Block Edit keys; SltPhase/SltPhaseR seen first on the device (H-16)
  var ALLOW = { saveRigAs: 1, saveRig: 1 };
  var GATE_MS = 2000;
  var SETTLE_MS = 1500;
  var TIMEOUT_MS = 8000;
  // S166: these module types have no object behind them; putting one in stopped the audio engine on a Core
  var DENY = /^(ReValver Amp 2|C-Verb 2)$/;
  var FS = '/Evil/Engine/FootSwitch';
  var S = { types: null, slots: [], sel: 0, seq: 0, meta: {}, ms: 0, shown: false, gateAt: 0, held: null, busy: false, cur: null, q: {}, bad: {}, stale: false, chk: null,
    fs: null, scn: null, view: 0, sdirty: null, fly: 0, ld: 0, lp: null, wf: 0, uc: {} };
  var host, root, el = {}, vp = null;

  // ------------------------------------------------------------ device API (same address, /api/v1 only)
  function ckPath(p) {
    if (typeof p !== 'string' || p.indexOf('/Evil/') !== 0 || /(^|\/)\.\.?(\/|$)|\\/.test(p)) throw new Error('path');
    return encodeURI(p).replace(/\?/g, '%3F').replace(/#/g, '%23');
  }
  // a request that does not answer in 8 s ends as 'not connected' (Wi-Fi dropped, the name lookup stalled)
  function req(method, url, body) {
    var t0 = Date.now(), o = { method: method, credentials: 'same-origin', cache: 'no-store' },
      ac = typeof AbortController === 'function' ? new AbortController() : null;
    if (body !== undefined) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
    if (ac) o.signal = ac.signal;
    return new Promise(function (done, failed) {
      var tm = setTimeout(function () { var x = new Error('timeout'); x.status = 0; failed(x); if (ac) ac.abort(); }, TIMEOUT_MS);
      fetch(url, o).then(function (r) {
        S.ms = Date.now() - t0;
        return r.text().then(function (t) {
          var j = null;
          try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
          if (!r.ok) { var x = new Error('HTTP ' + r.status); x.status = r.status; throw x; }
          return j;
        });
      }, function () { var x = new Error('net'); x.status = 0; throw x; }).then(function (j) { clearTimeout(tm); done(j); }, function (e) { clearTimeout(tm); failed(e); });
    });
  }
  function no(why) { var x = new Error(why); x.status = -1; x.lock = why === 'lock'; return Promise.reject(x); }
  function pathOk(p) { try { return ckPath(p); } catch (e) { return null; } }
  var api = {
    get: function (p) { var u = pathOk(p); return u ? req('GET', BASE + '/object-properties' + u) : no('path'); },
    meta: function (p) { var u = pathOk(p); return u ? req('GET', BASE + '/object-meta' + u) : no('path'); },
    // writes: block values and the chain under /Evil/Engine/Patch only, never the rig's name, and only on a TST rig
    put: function (p, o) {
      var u = pathOk(p);
      if (!u || !/^\/Evil\/Engine\/Patch\/[^\/]+$/.test(p) || p === '/Evil/Engine/Patch/Rig' || !o || typeof o !== 'object' || 'PresetName' in o || 'PresetName2' in o) return no('path');
      if (p === '/Evil/Engine/Patch/Chain' && !chainOk(o)) return no('path');
      if (!canWrite()) return no('lock');
      return req('PUT', BASE + '/object-properties' + u, o);
    },
    // scenes (22 doc 3.2 Scene 판, S166): one key per request on /Evil/Engine/FootSwitch, a TST rig, a one-state scene
    // switch read last, slot keys the device listed; never the switch mode, texts, presets, two-state keys or methods
    fs: function (o) {
      if (!fsOk(o)) return no('path');
      if (!canWrite()) return no('lock');
      return req('PUT', BASE + '/object-properties' + ckPath(FS), o);
    },
    // methods: saveRigAs to a new TST- name, saveRig on a TST rig; nothing else. The same canDo answer as the buttons (R16)
    call: function (p, m, args) {
      args = args || [];
      if (p !== '/Evil/API/Rigs' || !ALLOW.hasOwnProperty(m)) return no('method');
      if (m === 'saveRigAs' && !(args.length === 2 && typeof args[0] === 'string' && /^TST-[\x20-\x7e]{1,20}$/.test(args[0]) && args[1] === -1)) return no('method');
      if (m === 'saveRig' && (args.length || !canDo('save'))) return no('lock');
      if (m === 'saveRigAs' && !canDo('saveas') && !canDo('copy')) return no('lock');
      return req('POST', BASE + '/object-method' + ckPath(p) + '/' + m, { arguments: args });
    }
  };

  // ------------------------------------------------------------ write lock (22 doc 3.2: change only a TST- copy)
  // canDo(a): may action a send its request now? The one place that decides it (v0.25.0, GPT review R16): the buttons
  // show or turn on with it, and the request paths ask it again right before sending (api.put and api.fs: 'edit',
  // api.call: saveRig 'save', saveRigAs 'saveas' or 'copy'), so a screen that says 읽기만 sends nothing.
  //   a = 'edit'   values, model, chain and scene writes on the open rig (canWrite() is canDo('edit'))
  //       'save'   saveRig: the open rig saved over itself
  //       'saveas' saveRigAs of the open TST rig to a new TST- name (새 이름으로 저장)
  //       'copy'   saveRigAs of a rig edit does not take (a song rig, a held name) to a new TST- name (복사본 만들기)
  // Every action needs the last read of the screen to have worked (not stale, the rig's name read) and, once it read the
  // slots, the block list (ModuleTypes): slots without the list are the screen that says 읽기만 (noList), and nothing
  // goes out, not even a copy. edit, save and saveas need a TST- rig that is not the held name; saveas and copy need the
  // device's rig list. Pure (reads S, changes nothing); it does not look at S.busy (a write or a save on the way): a
  // button adds '|| S.busy' itself. whyNot(a) is the same answer as a reason line for the screen ('' when allowed).
  function whyNot(a) {
    var r = S.rigs || {}, n = r.loadedName, mine = typeof n === 'string' && /^TST-/.test(n) && n !== S.held;
    if (a !== 'edit' && a !== 'save' && a !== 'saveas' && a !== 'copy') return '모르는 동작';
    if (S.stale) return '기기를 다시 읽기 전까지 쓰기 멈춤';
    if (typeof n !== 'string') return 'Rig 이름을 못 읽음';
    if (noList()) return '블록 목록을 못 읽어 읽기만';
    if (a === 'copy') return mine ? 'TST 복사본은 그대로 고침' : rigList(r) ? '' : 'Rig 목록을 못 읽어 복사 막음';
    if (!mine) return S.held && n === S.held ? '복사본 이름이 다름 · 잠금 유지' : '곡 Rig는 읽기만 · 바꾸려면 복사본에서';
    if (a === 'saveas' && !rigList(r)) return 'Rig 목록을 못 읽어 새 이름 저장 막음';
    return '';
  }
  function canDo(a) { return !whyNot(a); }
  function canWrite() { return canDo('edit'); }
  // the slots are read and the block list is not (the status line and the lock line say 읽기만)
  function noList() { return !S.types && S.slots.length > 0; }
  function rigList(r) {
    var k, l;
    for (k in r) {
      if (r.hasOwnProperty(k) && r[k] && typeof r[k] === 'object' && typeof r[k].length === 'number') {
        l = names(r[k]);
        if (l.indexOf(r.loadedName) >= 0) return l;
      }
    }
    return null;
  }
  // the device has a rig list, but the loaded rig is not in it (a new rig not saved yet)
  function listed(r) {
    for (var k in r) if (r.hasOwnProperty(k) && r[k] && typeof r[k] === 'object' && typeof r[k].length === 'number' && names(r[k]).length) return true;
    return false;
  }
  function tstName(from, list) {
    var b = String(from || '').replace(/[^\x20-\x7e]/g, '').replace(/^\s+|\s+$/g, '').replace(/^TST-/i, '') || 'RIG', taken = {}, i, n, suf, nm;
    for (i = 0; i < list.length; i++) taken[list[i].toLowerCase()] = 1;
    for (n = 1; n < 100; n++) {
      suf = n > 1 ? '-' + n : '';
      nm = 'TST-' + b.slice(0, 20 - suf.length).replace(/\s+$/, '') + suf;
      if (!taken[nm.toLowerCase()]) return nm;
    }
    return null;
  }
  // a name typed for a new TST rig: TST- added, ASCII, 20 after it, not a name in the list (any case)
  function nameOf(t, list) {
    var n = String(t == null ? '' : t).replace(/^\s+|\s+$/g, '').replace(/^TST-\s*/i, ''), i;
    if (!n) return { bad: '이름이 비어 있음' };
    if (/[^\x20-\x7e]/.test(n)) return { bad: '이름은 영문·숫자·기호만 (한글 안 됨)' };
    if (n.length > 20) return { bad: 'TST- 뒤는 20자까지' };
    if (/[\/\\:*?"<>|]/.test(n)) return { bad: '이름에 / \\ : * ? " < > | 기호는 쓸 수 없음' };
    n = 'TST-' + n;
    for (i = 0; i < list.length; i++) if (String(list[i]).toLowerCase() === n.toLowerCase()) return { bad: '이미 있는 이름: ' + list[i] };
    return { name: n };
  }
  // a rig is its name and its id (loadedID, a uuid on the device; v0.24.1): two reads show the same rig when the names
  // match and, when both carry an id, the ids too (an answer without an id is told apart by its name only, as before)
  function rigKey(r) { r = r || {}; return { loadedName: r.loadedName, loadedID: r.loadedID }; }
  function sameRig(a, b) {
    a = a || {};
    b = b || {};
    if (typeof a.loadedName !== 'string' || a.loadedName !== b.loadedName) return false;
    return a.loadedID == null || a.loadedID === '' || b.loadedID == null || b.loadedID === '' || String(a.loadedID) === String(b.loadedID);
  }
  // the line for a rig read that shows another rig than k (the same name with another id says so)
  function rigMsg(k) {
    var n = S.rigs && S.rigs.loadedName;
    return '기기의 Rig가 바뀜: ' + (n || '(이름 없음)') + (n && n === k.loadedName ? ' (이름 같고 ID 다름)' : '') + ' · 다시 읽음';
  }
  // a write goes out right after a read that shows this rig still loaded: a tap, a model, a chain or scene write and
  // a save read the rig each time; only the values of a slider being dragged go out within 2 s of the last read sent
  // (a rig read per value, up to 12 a second with the whole rig list in each answer, would crowd the device); if the
  // device loaded another rig, the screen is read again before anything more is sent. The device API (S166) has no
  // write that checks the rig itself, so a rig loaded between the read and the write is not caught. want: the rig the
  // value was entered on (a value waiting to go out, rigKey); a read since that shows another rig keeps it from this one
  function gate(drag, want) {
    var k = want || rigKey(S.rigs), t0 = Date.now(), x;
    if (!canWrite()) return no('lock');
    if (!sameRig(S.rigs, k)) { x = lockErr(); x.other = true; return Promise.reject(x); }
    if (drag && t0 - S.gateAt < GATE_MS) return Promise.resolve();
    return rigNow(S.ld).then(function (r) {
      var x;
      S.rigs = r || {};
      if (!sameRig(S.rigs, k)) {
        S.stale = true;
        S.cur = null;
        drop();
        load(rigMsg(k));
        x = lockErr();
        x.changed = true;
        throw x;
      }
      // after a failed read the lock line is already drawn: the failure message stays
      if (!canWrite()) { if (!S.stale) relock(); throw lockErr(); }
      S.gateAt = t0;
    });
  }
  // a rig read a write waits on: when it fails, nothing is written until the screen is read again (fail closed). A read
  // of the screen started after it was sent (my: the read number then) is newer: this answer or failure is not used,
  // and the write waits for that read and is not sent
  function rigNow(my) {
    return api.get('/Evil/API/Rigs').then(function (r) {
      if (my !== S.ld) return older();
      return r;
    }, function (e) {
      if (my !== S.ld) return older();
      S.gateAt = 0;
      S.stale = true;
      relock();
      throw e;
    });
  }
  function older() {
    var x = lockErr();
    x.old = true;
    function stop() { throw x; }
    return S.lp.then(stop, stop);
  }
  // a model, a chain or a scene write on the way: 저장 waits for these too
  function track(p) {
    S.fly++;
    return p.then(function (x) { S.fly--; return x; }, function (e) { S.fly--; throw e; });
  }
  // v0.24.1 review: a read of the screen started before now is no longer used (its answer would reopen writing with what
  // it read then): a new read number, and nothing older to wait on
  function cut() { S.ld++; S.lp = Promise.resolve(false); }
  // values still waiting to go out (the 80 ms wait, behind a request, or their rig read on the way) belong to the rig
  // they were entered on and to the block in their slot: drop them all, or those entered on a rig other than keep, or
  // (sl: the slots just read) those whose slot no longer holds their block. Returns how many were not sent
  function drop(keep, sl) {
    var k, o, n = 0, s;
    for (k in S.q) {
      if (!S.q.hasOwnProperty(k)) continue;
      o = S.q[k];
      s = sl && sl[o.n - 1];
      if (keep != null && sameRig(keep, o.rig) && (!sl || (s && s.path === o.path))) continue;
      if (o.next !== null || o.gating) n++;
      o.next = null;
      o.rel = false;
      o.gone = true;
      if (o.timer) { clearTimeout(o.timer); o.timer = 0; }
      delete S.q[k];
    }
    // v0.24.1 review: an unsent value dropped while 저장 waits (닫기, a read that moved its slot) stops that save too;
    // values of another rig do not (the save's own rig check stops it and says the rig changed)
    if (n && (keep == null || sl)) S.wf++;
    return n;
  }
  // a chain write is one slot (1~14) set to a known module type that is not denied
  function chainOk(o) {
    var k = Object.keys(o), v = o[k[0]];
    return k.length === 1 && /^ModuleType([1-9]|1[0-4])$/.test(k[0]) && typeof v === 'number' && v % 1 === 0 && !!S.types && v >= 0 && v < S.types.length && !DENY.test(S.types[v]);
  }
  function fsOk(o) {
    var c = S.scn, k, m, v, x;
    if (!o || typeof o !== 'object' || !c || !c.ok || !S.fs) return false;
    k = Object.keys(o);
    if (k.length !== 1) return false;
    v = o[k[0]];
    if ((m = /^SceneActive([1-6])$/.exec(k[0]))) return v === true && !!(x = sceneBy(+m[1])) && !x.two;
    if (!(v === 0 || v === 1 || v === 2) || !S.fs.hasOwnProperty(k[0])) return false;
    if ((m = /^SceneDoubleSwitch([1-6])$/.exec(k[0]))) return !!(x = sceneBy(+m[1])) && !x.two;
    if ((m = /^Scene([1-6])_(\d{1,2})_Mode$/.exec(k[0]))) return !!(x = sceneBy(+m[1])) && !x.two && +m[2] - c.base >= 0 && +m[2] - c.base < 14;
    return false;
  }
  function lockErr() { var x = new Error('lock'); x.status = -1; x.lock = true; return x; }
  function relock() {
    drawLock();
    status();
    if (S.cur) drawBlock(S.cur.s, S.cur.meta, S.cur.v);
    else if (S.view) drawScene();
    else if (S.sel && S.slots[S.sel - 1] && S.slots[S.sel - 1].empty) drawAdd(S.sel);
  }

  // ------------------------------------------------------------ values: 0~1 <-> device units
  function num(x) { return typeof x === 'number' && isFinite(x) ? x : null; }
  function xo(m) { return (m && (m['x-options'] || m.xOptions)) || {}; }
  function lo(m) { return num(m.minimum != null ? m.minimum : m.min); }
  function hi(m) { return num(m.maximum != null ? m.maximum : m.max); }
  function algo(m) { var a = xo(m).normalizeAlgo; return a == null || a === '' ? 0 : +a; }
  function kind(m) {
    var x = xo(m);
    if (!m) return 'text';
    if (m.type === 'boolean') return 'bool';
    if (x.strings && x.strings.length) return 'enum';
    if (m.type === 'number') return 'num';
    return 'text';
  }
  function toDisp(m, v) {
    var a = algo(m), L = lo(m), H = hi(m);
    if (num(v) === null || L === null || H === null) return null;
    if (a === 0) return L + (H - L) * v;
    if (a === 5) return L + (H - L) * v * v;
    if (a === 6) return L > 0 && H > 0 ? L * Math.pow(H / L, v) : null;
    if (a === 10) return v > 0.99 ? Infinity : (0.45 + v) / (1 - v);
    return null;
  }
  function toNorm(m, d) {
    var a = algo(m), L = lo(m), H = hi(m), v;
    if (typeof d !== 'number' || isNaN(d) || L === null || H === null) return null;
    if (a === 0 || a === 5) {
      v = H === L ? 0 : (d - L) / (H - L);
      if (a === 5) v = Math.sqrt(Math.max(0, v));
    } else if (a === 6) {
      if (!(L > 0 && H > 0 && H !== L && d > 0)) return null;
      v = Math.log(d / L) / Math.log(H / L);
    } else if (a === 10) {
      v = d === Infinity ? 1 : (d - 0.45) / (1 + d);
    } else return null;
    return Math.min(1, Math.max(0, v));
  }
  function decs(g) {
    var s = String(g), i = s.indexOf('.');
    return !g || g >= 1 || i < 0 ? 0 : Math.min(3, s.length - i - 1);
  }
  function unit(m) { var x = xo(m); return x.unit || x.units || m.unit || ''; }
  function fmt(m, v) {
    var k = kind(m), x = xo(m), d, g, s;
    if (k === 'bool') return v ? '켜짐' : '꺼짐';
    if (k === 'enum') return x.strings[v] != null ? String(x.strings[v]) : String(v);
    if (k !== 'num') return v == null ? '' : String(v);
    d = toDisp(m, v);
    if (d === Infinity) return '무한';
    if (d === null) return num(v) === null ? '' : Math.round(v * 100) + '%';
    g = +x.grid || 0;
    if (g) s = (Math.round(d / g) * g).toFixed(decs(g));
    else s = d.toFixed(Math.abs(d) >= 100 ? 0 : Math.abs(d) >= 10 ? 1 : 2);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return s + (unit(m) ? ' ' + unit(m) : '');
  }

  // ------------------------------------------------------------ rig and chain
  function names(a) {
    var out = [], i;
    if (!a || typeof a.length !== 'number') return out;
    for (i = 0; i < a.length; i++) out.push(a[i] && typeof a[i] === 'object' ? String(a[i].name || a[i].Name || '') : String(a[i] == null ? '' : a[i]));
    return out;
  }
  function isEmpty(n) { return !n || /^(empty( slot)?|none)$/i.test(n); }
  function slotsOf(chain) {
    var out = [], seen = {}, n, v, t, c;
    for (n = 1; n <= 14; n++) {
      v = chain['ModuleType' + n];
      // a number the block list does not have (or no list), or no number at all, is a block the remote cannot name:
      // never an empty slot (an empty slot takes a new block)
      if (typeof v === 'number' ? !S.types || !(v >= 0 && v < S.types.length && v % 1 === 0) : typeof v !== 'string') {
        out.push({ n: n, unknown: true, name: typeof v === 'number' ? '#' + v : '?' });
        continue;
      }
      t = typeof v === 'string' ? v : S.types[v];
      if (isEmpty(t)) { out.push({ n: n, empty: true }); continue; }
      c = seen[t] = (seen[t] || 0) + 1;
      out.push({ n: n, type: t, name: c > 1 ? t + ' ' + c : t, path: '/Evil/Engine/Patch/' + (c > 1 ? t + ' ' + c : t).replace(/ /g, '_') });
    }
    return out;
  }
  // ------------------------------------------------------------ scenes (FootSwitch, S166: ModeNew 2 = Scene, slot states 0/1/2)
  function sceneBy(n, c) {
    c = c || S.scn;
    for (var i = 0; c && i < c.list.length; i++) if (c.list[i].n === n) return c.list[i];
    return null;
  }
  // the slot names under one numbering (0- or 1-based) match every block in the chain
  function fits(fs, slots, n, b) {
    var i, s, e, any = false;
    for (i = 0; i < slots.length; i++) {
      s = slots[i];
      if (!fs.hasOwnProperty('Scene' + n + '_' + (s.n - 1 + b) + '_Mode')) return false;
      if (s.empty) continue;
      if (s.unknown) return false;
      e = fs['Scene' + n + '_' + (s.n - 1 + b) + '_Effect'];
      if (typeof e !== 'string' || (e.toLowerCase() !== s.type.toLowerCase() && e.toLowerCase() !== s.name.toLowerCase())) return false;
      any = true;
    }
    return any;
  }
  function scenesOf(fs, slots) {
    var c = { list: [], cur: null, base: null, ok: false, why: '' }, n, t, i, j, b0, b1, v;
    if (!fs || typeof fs !== 'object') return null;
    for (n = 1; n <= 6; n++) {
      if (!(fs['ModeNew' + n] === 2 || /^scene$/i.test(fs['ModeNew' + n]))) continue;
      t = String(fs['UserFootSwitchText' + n] == null ? '' : fs['UserFootSwitchText' + n]).replace(/^\s+|\s+$/g, '');
      c.list.push({ n: n, label: (n <= 3 ? 'A' : 'B') + ((n - 1) % 3 + 1) + (t ? ' ' + t : ''), short: (n <= 3 ? 'A' : 'B') + ((n - 1) % 3 + 1), two: fs['SceneNumberOfStates' + n] !== 1 });
    }
    if (typeof fs.LastScene === 'number' && sceneBy(fs.LastScene + 1, c)) c.cur = fs.LastScene + 1;
    if (!c.list.length) return c;
    b0 = b1 = true;
    for (i = 0; i < c.list.length; i++) { b0 = b0 && fits(fs, slots, c.list[i].n, 0); b1 = b1 && fits(fs, slots, c.list[i].n, 1); }
    if (b0 === b1) { c.why = 'Scene 칸 대응 확인 못 함 · 읽기만'; return c; }
    c.base = b0 ? 0 : 1;
    for (i = 0; i < c.list.length; i++) {
      v = fs['SceneDoubleSwitch' + c.list[i].n];
      if (v != null && !(v === 0 || v === 1 || v === 2)) c.why = '상태 값 형식이 다름 (숫자 0·1·2 아님) · 읽기만';
      for (j = 0; j < slots.length; j++) {
        if (slots[j].empty) continue;
        v = fs['Scene' + c.list[i].n + '_' + (slots[j].n - 1 + c.base) + '_Mode'];
        if (!(v === 0 || v === 1 || v === 2)) c.why = '상태 값 형식이 다름 (숫자 0·1·2 아님) · 읽기만';
      }
    }
    c.ok = !c.why;
    return c;
  }
  function modeAt(n, slot) { return S.fs['Scene' + n + '_' + (slot - 1 + S.scn.base) + '_Mode']; }
  function modeName(m) { return m === 1 ? '켬' : m === 2 ? '끔' : '그대로'; }
  // the chain answer names all 14 slots (ModuleType1~14, a number or a name; the empty slot is a number too)
  // v0.24.1: a chain answer with no ModuleType slot at all is a failed read; one that misses some slots still reads
  // (those slots stay unknown and cannot be opened), so an answer shape the unit may have does not lock the remote
  function chainRead(c) {
    var n, v;
    if (!c || typeof c !== 'object') return false;
    for (n = 1; n <= 14; n++) { v = c['ModuleType' + n]; if (typeof v === 'number' || typeof v === 'string') return true; }
    return false;
  }
  // a read of the screen: it closes the 2 s window of the read before; an older read answering after a newer one is
  // ignored; a read that fails leaves no write until a read succeeds (fail closed). Every write is checked against the
  // rig's name and the chain's 14 slots: an answer without them (empty, no name, no ModuleType slot) is a failed read;
  // the device name, the block list and the FootSwitch may be missing (the screen then reads only)
  function load(msg) {
    var t0 = Date.now(), my = ++S.ld;
    S.gateAt = 0;
    if (!S.slots.length) status('기기 읽는 중');
    else if (msg) status(msg);
    function stop() { S.stale = true; S.gateAt = 0; relock(); return false; }
    S.lp = Promise.all([api.get('/Evil/Gui'), api.get('/Evil/API/Rigs'), S.types ? null : api.get('/Evil/API/Blocks').then(null, function () { return null; }), api.get('/Evil/Engine/Patch/Chain'),
      api.get(FS).then(null, function () { return null; })]).then(function (r) {
      var t, lost, moved, m = msg, why;
      if (my !== S.ld) return S.lp;
      // an empty name (a rig not saved yet on the unit, maybe) reads as a read-only screen; no name at all is a failed read
      why = !r[1] || typeof r[1] !== 'object' || typeof r[1].loadedName !== 'string' ? 'Rig 이름' : !chainRead(r[3]) ? '블록 칸(ModuleType)' : '';
      if (why) { stop(); status('읽기 실패: 기기 응답에 ' + why + '이 없음 · 다시 읽기'); return false; }
      t = r[2] && names(r[2].ModuleTypes);
      S.gui = r[0] || {};
      S.rigs = r[1];
      // values entered on another rig (name and id) do not go to this one; the same rig keeps them (they go out after
      // this read) unless the slot they were entered on now holds another block (4.7)
      lost = drop(S.rigs);
      if (t && t.length) S.types = t;
      S.slots = slotsOf(r[3]);
      moved = drop(S.rigs, S.slots);
      S.fs = r[4] || null;
      S.scn = scenesOf(S.fs, S.slots);
      // a model changed on the device or in the official editor can change a block's keys and curves
      S.meta = {};
      S.ms = Date.now() - t0;
      S.gateAt = t0;
      S.stale = false;
      // a good read of the screen is the fresh read a value not confirmed before it waited for (R10~R15)
      ucOld(my);
      drawChain();
      drawScenes();
      drawLock();
      status();
      if (moved) m = '칸의 블록이 바뀌어 기다리던 값 안 보냄' + (m ? ' · ' + m : '');
      if (lost) m = '다른 Rig라 안 보냄' + (m ? ' · ' + m : '');
      if (m) el.st.textContent = m + ' · ' + el.st.textContent;
      if (S.sel) openSlot(S.sel, true);
      else if (S.view && sceneBy(S.view)) drawScene();
      else if (S.view) { S.view = 0; drawScenes(); el.pn.innerHTML = '<p class="mu">블록을 누르면 값이 나옵니다</p>'; }
      return true;
    }, function (e) {
      if (my !== S.ld) return S.lp;
      stop();
      fail(e);
      return false;
    });
    return S.lp;
  }

  // ------------------------------------------------------------ screen (shadow DOM: the editor's styles stay out)
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function status(msg) {
    var r = S.rigs || {}, g = S.gui || {}, i, num = false;
    // the device does not mark scene edits as unsaved (S166): the remote remembers them until a save or another rig
    if (S.sdirty && r.loadedName !== S.sdirty) S.sdirty = null;
    for (i = 0; i < S.slots.length; i++) num = num || !!S.slots[i].unknown;
    el.st.textContent = msg || [r.loadedName || '(이름 없음)', g.DeviceName || 'Flex Prime', '연결됨 ' + S.ms + 'ms'].join(' · ') + (r.dirty ? ' · 저장 안 한 변경' : '') +
      (S.sdirty ? ' · Scene 바꿈 · 기기에 남기려면 저장' : '') + (S.types ? '' : ' · 블록 목록을 못 읽어 ' + (num ? '칸은 번호로만, ' : '') + '읽기만');
  }
  // a result put in front of the line on screen
  function say(m) { el.st.textContent = m + ' · ' + el.st.textContent; }
  // the line after a save the device answered: pre in front; when pre already says the rig is not saved, the line does
  // not say it twice (R13)
  function saidSaved(pre) {
    status();
    el.st.textContent = pre + ' · ' + (/저장 안 한 변경/.test(pre) ? el.st.textContent.replace(' · 저장 안 한 변경', '') : el.st.textContent);
  }
  function fail(e) {
    var s = e && e.status;
    status(s === 403 ? '기기의 HeadRush Remote가 꺼져 있음 · 기기 설정에서 켜고 다시 열기'
      : s === 401 ? '기기에서 PIN 인증(Authorize with PIN)이 켜져 있음 · 리모컨은 PIN 미지원 · PIN 끄기는 믿을 수 있는 집 Wi-Fi에서만'
      : s === 0 ? '기기에 연결 안 됨 · 폰과 기기가 같은 Wi-Fi인지 확인'
      : '기기 응답 오류 ' + (s || (e && e.message) || ''));
  }
  function drawChain() {
    var h = '', i, s;
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      h += '<button type="button" class="ch' + (s.empty ? ' em' : '') + (S.sel === s.n ? ' on' : '') + '" data-slot="' + s.n + '" aria-label="' + s.n + '번 칸 ' + esc(s.empty ? '빈 칸' : s.unknown ? '블록 ' + s.name : s.name) + '">' + (s.empty ? '+' : esc(s.name)) + '</button>';
    }
    el.ch.innerHTML = h;
  }
  function drawScenes() {
    var c = S.scn, h = '<span class="mu sl">Scene</span>', i, x;
    if (!c) { el.sc.hidden = true; el.sc.innerHTML = ''; return; }
    el.sc.hidden = false;
    if (!c.list.length) { el.sc.innerHTML = '<p class="mu">Scene 스위치 없음 · 기기 Hardware Assign에서</p>'; return; }
    for (i = 0; i < c.list.length; i++) {
      x = c.list[i];
      h += '<button type="button" class="ch sc' + (S.view === x.n ? ' on' : '') + '" data-scene="' + x.n + '"' + (c.cur === x.n ? ' aria-current="true"' : '') +
        ' aria-label="Scene ' + esc(x.label) + (c.cur === x.n ? ' (지금 Scene)' : '') + '">' + esc(x.label) + (c.cur === x.n ? ' •' : '') + '</button>';
    }
    el.sc.innerHTML = h;
  }
  // three or more choices in a row: the pressed one shows the device value
  function seg(a, v, opts, w) {
    var h = '<div class="seg">', i;
    for (i = 0; i < opts.length; i++) h += '<button type="button" data-a="' + a + '" data-v="' + opts[i][0] + '" aria-pressed="' + (v === opts[i][0]) + '"' + (w ? '' : ' disabled') + '>' + opts[i][1] + '</button>';
    return h + '</div>';
  }
  function drawScene() {
    var c = S.scn, x = sceneBy(S.view), w, h, i, s, p;
    if (!x) return;
    w = canWrite() && c.ok && !x.two && !S.busy;
    h = '<div class="bh"><h2>' + esc(x.label) + '</h2>' + (c.cur === x.n ? '<span class="mu">지금 Scene</span>' : '') +
      (canWrite() && c.ok && !x.two ? '<button type="button" data-a="fire"' + (S.busy ? ' disabled' : '') + '>' + (c.cur === x.n ? '다시 부르기' : '부르기') + '</button>' : '') + '</div>';
    if (!canWrite()) h += '<p class="mu">' + (S.stale ? '기기를 다시 읽기 전까지 보기만' : '곡 Rig는 보기만 · 고치려면 복사본에서') + '</p>';
    if (x.two) h += '<p class="mu">' + (S.fs['SceneNumberOfStates' + x.n] === 2 ? '두 상태 Scene: 첫 상태만 보기 · 둘째 상태와 고치기는 기기에서' : '한 상태 Scene인지 확인 못 함 · 보기만') + '</p>';
    if (!c.ok) { el.pn.innerHTML = h + '<p class="mu">' + esc(c.why) + ' · 기기 화면에서</p>'; return; }
    if (S.fs.hasOwnProperty('SceneDoubleSwitch' + x.n)) {
      h += '<div class="row" data-ab><div class="rl"><b>앰프 A/B</b><span class="gl">더블링 블록의 A쪽·B쪽</span></div>' + seg('ab', S.fs['SceneDoubleSwitch' + x.n], [[0, '그대로'], [1, 'A'], [2, 'B']], w) + '</div>';
    }
    for (i = 0; i < S.slots.length; i++) {
      s = S.slots[i];
      if (s.empty) continue;
      p = S.fs['Scene' + x.n + 'Slot' + s.n + 'Preset'];
      h += '<div class="row" data-ss="' + s.n + '"><div class="rl"><b>' + s.n + ' ' + esc(s.name) + '</b>' +
        (typeof p === 'string' && p && !/^no preset$/i.test(p) ? '<span class="gl">불러올 프리셋: ' + esc(p) + '</span>' : '') + '</div>' +
        seg('sm', modeAt(x.n, s.n), [[1, '켬'], [2, '끔'], [0, '그대로']], w) + '</div>';
    }
    el.pn.innerHTML = h + '<p class="mu">그대로: 앞 Scene의 켜짐을 이어받아 순서에 따라 소리가 달라짐 · 블록 값은 Scene마다 따로 저장되지 않음: Scene마다 다른 값은 같은 블록을 빈 칸에 하나 더 넣고 Scene마다 하나만 켬 · ' +
      'Scene 음량은 그 Scene에서만 켜는 EQ·Volume 블록 · 고친 Scene은 부르기로 듣고, 저장해야 기기에 남음</p>';
  }
  function sceneLine(s) {
    var c = S.scn, out = [], i;
    if (!c || !c.ok || !c.list.length || s.unknown) return '';
    for (i = 0; i < c.list.length; i++) out.push(c.list[i].short + ' ' + modeName(modeAt(c.list[i].n, s.n)));
    return '<p class="mu">Scene: ' + out.join(' · ') + ' · 값은 모든 Scene에 같이 바뀜</p>';
  }
  function openScene(n) {
    if (!sceneBy(n)) return;
    S.view = n;
    S.sel = 0;
    S.cur = null;
    S.chk = null;
    S.seq++;
    drawChain();
    drawScenes();
    drawScene();
  }
  function openSlot(n, quiet) {
    var s = S.slots[n - 1], my;
    if (!s) return;
    S.sel = n;
    S.view = 0;
    if (!quiet) S.chk = null;
    drawChain();
    drawScenes();
    my = ++S.seq;
    if (s.empty) { S.cur = null; return drawAdd(n); }
    if (s.unknown) { S.cur = null; el.pn.innerHTML = '<p class="mu">' + (S.types ? '블록 목록에 없는 블록이라 이 칸을 열 수 없음 · 기기 화면에서' : '블록 목록을 못 읽어 이 칸을 열 수 없음 · 다시 읽기') + '</p>'; return; }
    if (!quiet) el.pn.innerHTML = '<p class="mu">' + esc(s.name) + ' 읽는 중</p>';
    Promise.all([S.meta[s.path] || api.meta(s.path), api.get(s.path)]).then(function (r) {
      if (my !== S.seq) return;
      S.meta[s.path] = r[0];
      S.chk = null;
      drawBlock(s, (r[0] && (r[0].properties || r[0])) || {}, r[1] || {});
    }, function (e) {
      if (my !== S.seq) return;
      if (e && e.status === 404 && S.chk !== s.path) {
        S.chk = s.path;
        S.cur = null;
        load(s.name + ' 블록을 못 찾아 다시 읽음');
      } else if (e && e.status === 404) {
        S.chk = null;
        if (s.name === s.type) S.bad[s.type] = 1;
        S.cur = { s: s, meta: {}, v: {} };
        el.pn.innerHTML = '<div class="bh"><h2>' + esc(s.name) + '</h2>' + rmBtn() + '</div><p class="mu">기기 API에 이 블록이 없음 · 기기 화면에서 조정</p>';
      } else fail(e);
    });
  }
  function rowHtml(k, m, v) {
    var t = kind(m), w = canWrite() ? '' : ' disabled', h = '<div class="row" data-k="' + esc(k) + '"><div class="rl"><b>' + esc(k) + '</b>' + (GL[k] ? '<span class="gl">' + esc(GL[k]) + '</span>' : ''), i, x;
    if (t === 'enum') {
      h += '</div><select' + w + ' aria-label="' + esc(k) + '">';
      x = xo(m).strings;
      for (i = 0; i < x.length; i++) h += '<option value="' + i + '"' + (i === v ? ' selected' : '') + '>' + esc(x[i]) + '</option>';
      return h + '</select></div>';
    }
    if (t === 'bool') return h + '</div><button type="button" class="tg' + (v ? ' on' : '') + '" data-a="tg"' + w + ' aria-pressed="' + !!v + '">' + fmt(m, v) + '</button></div>';
    if (t !== 'num') return h + '<output>' + esc(fmt(m, v)) + '</output></div></div>';
    h += '<button type="button" class="nb" data-a="num"' + w + ' aria-label="' + esc(k) + ' 숫자로 넣기"><output>' + esc(fmt(m, v)) + '</output></button></div>';
    return h + '<div class="rc"><button type="button" data-a="dn"' + w + ' aria-label="' + esc(k) + ' 내리기">−</button><input type="range" min="0" max="1000" step="1" value="' + Math.round((num(v) || 0) * 1000) + '"' + w + ' aria-label="' + esc(k) + '"><button type="button" data-a="up"' + w + ' aria-label="' + esc(k) + ' 올리기">+</button></div></div>';
  }
  function drawBlock(s, meta, v) {
    var h = '', own = '', com = '', k, on = meta.On && kind(meta.On) === 'bool';
    S.cur = { s: s, meta: meta, v: v };
    h += '<div class="bh"><h2>' + esc(s.name) + '</h2>' + rmBtn() + (on ? '<button type="button" class="tg' + (v.On ? ' on' : '') + '" data-a="on"' + (canWrite() ? '' : ' disabled') + ' aria-pressed="' + !!v.On + '">' + (v.On ? '켜짐' : '꺼짐') + '</button>' : '') + '</div>' + sceneLine(s);
    if (meta.Type) own += rowHtml('Type', meta.Type, v.Type);
    for (k in meta) {
      if (!meta.hasOwnProperty(k) || HIDE[k] || k === 'Type' || !meta[k] || typeof meta[k] !== 'object' || meta[k].type === 'object' || meta[k].type === 'array') continue;
      if (COMMON.test(k)) com += rowHtml(k, meta[k], v[k]);
      else own += rowHtml(k, meta[k], v[k]);
    }
    el.pn.innerHTML = h + own + (com ? '<h3>블록 공통</h3>' + com : '');
  }
  function rmBtn() { return '<button type="button" data-a="rm"' + (canWrite() ? '' : ' disabled') + '>빼기</button>'; }
  function addable() {
    var out = [], i, t;
    for (i = 0; S.types && i < S.types.length; i++) {
      t = S.types[i];
      if (!isEmpty(t) && !DENY.test(t) && !S.bad[t]) out.push(i);
    }
    return out.sort(function (a, b) { return S.types[a].toLowerCase() < S.types[b].toLowerCase() ? -1 : 1; });
  }
  function drawAdd(n) {
    var h = '<div class="bh"><h2>' + n + '번 칸: 빈 칸</h2></div>', l = addable(), i;
    if (!canWrite()) { el.pn.innerHTML = h + '<p class="mu">' + (S.stale ? '기기를 다시 읽기 전까지 블록 넣기 멈춤' : '블록 넣기는 TST 복사본에서') + '</p>'; return; }
    h += '<input type="search" id="frr-q" placeholder="블록 이름 찾기" aria-label="블록 이름 찾기" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="al">';
    for (i = 0; i < l.length; i++) h += '<button type="button" data-add="' + l[i] + '">' + esc(S.types[l[i]]) + '</button>';
    el.pn.innerHTML = h + '</div>';
  }
  function filterAdd(q) {
    var b = el.pn.querySelectorAll('[data-add]'), i;
    q = q.toLowerCase().replace(/^\s+|\s+$/g, '');
    for (i = 0; i < b.length; i++) b[i].hidden = !!q && b[i].textContent.toLowerCase().indexOf(q) < 0;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function emptyIndex() {
    for (var i = 0; S.types && i < S.types.length; i++) if (isEmpty(S.types[i])) return i;
    return -1;
  }
  // a chain change: one slot, after the chain and then the rig are read again, the device settles (new blocks start
  // from defaults), then the chain is read again
  function chainSet(n, idx, check, done) {
    var body = {}, name = S.rigs && S.rigs.loadedName, lost;
    body['ModuleType' + n] = idx;
    // values still waiting go first: a chain change can give a block another object name
    lost = drop();
    function said() { if (lost) el.st.textContent += ' · 기다리던 값 안 보냄'; }
    S.busy = true;
    return track(fresh(name, false).then(function (f) {
      if (!check(f.sl[n - 1])) throw new Error('slot');
      return api.put('/Evil/Engine/Patch/Chain', body);
    })).then(function () { return wait(SETTLE_MS); }).then(function () {
      S.busy = false;
      return load();
    }).then(function (ok) { if (ok) { done(); said(); } }, function (e) {
      S.busy = false;
      if (e && e.message === 'slot') { load().then(function (ok) { if (ok) { status(n + '번 칸이 ' + (idx === emptyIndex() ? '바뀌어 있음' : '비어 있지 않음') + ' · 다시 읽음'); said(); } }); return; }
      wrote(e);
      said();
    });
  }
  function addBlock(n, idx) {
    var t = S.types && S.types[idx];
    if (S.busy || !canWrite() || !t || isEmpty(t) || DENY.test(t)) return;
    status(n + '번 칸에 ' + t + ' 넣는 중');
    chainSet(n, idx, function (sl) { return sl && sl.empty; }, function () {
      var sl = S.slots[n - 1];
      status(sl && !sl.empty && sl.type === t ? n + '번 칸에 ' + t + ' 넣음 · ' + S.rigs.loadedName : '기기가 블록을 넣지 않음 · DSP 부족일 수 있음');
    });
  }
  function removeBlock() {
    var c = S.cur, e = emptyIndex(), s = c && c.s;
    if (!s || S.busy || !canWrite()) return;
    if (e < 0) return status('블록 목록에 빈 칸 이름이 없어 빼기 못 함 · 기기에서 빼기');
    if (!window.confirm(s.n + '번 칸 ' + s.name + ' 빼기 · 이 블록의 값도 사라짐')) return;
    status(s.n + '번 칸 빼는 중');
    chainSet(s.n, e, function (sl) { return sl && !sl.empty && sl.name === s.name; }, function () {
      var sl = S.slots[s.n - 1];
      status(sl && sl.empty ? s.n + '번 칸 ' + s.name + ' 뺌' : '기기가 블록을 빼지 않음');
    });
  }
  // the buttons follow canDo (R16): 저장 and 새 이름으로 저장 with 'save' and 'saveas', 복사본 만들기 with 'copy'
  function drawLock() {
    var r = S.rigs || {}, w = canDo('save'), list = rigList(r);
    el.save.hidden = !w;
    el.lk.hidden = w;
    el.sv.hidden = !w;
    if (w) {
      el.sv.innerHTML = '저장: 이 Rig에 덮어씀 <button type="button" data-a="saveas"' + (S.busy || !canDo('saveas') ? ' disabled' : '') + '>새 이름으로 저장</button>';
      return;
    }
    // a read failed or the rig changed: no write and no copy until a read of the screen succeeds
    if (S.stale) { el.lk.textContent = '기기를 다시 읽기 전까지 쓰기 멈춤 (읽기 실패 또는 Rig 바뀜)'; return; }
    // no block list: the screen reads only, on a TST rig and a song rig alike (no copy either)
    if (noList()) { el.lk.textContent = '블록 목록을 못 읽어 읽기만 · 쓰기·저장·복사 멈춤 · 다시 읽기'; return; }
    el.lk.innerHTML = (S.held && r.loadedName === S.held ? '복사본 이름이 다름 (기기: ' + esc(S.held) + ') · 잠금 유지 · 기기에서 Rig 확인'
      : '곡 Rig는 읽기만 · 바꾸려면 복사본에서' + (list ? '' : listed(r) ? ' · 지금 Rig가 기기 목록에 없음(저장 안 한 새 Rig) · 기기에서 저장한 뒤 복사' : ' · Rig 목록을 못 읽어 복사 막음')) +
      ' <button type="button" data-a="copy"' + (canDo('copy') && !S.busy ? '' : ' disabled') + '>복사본 만들기</button>';
  }
  // the row of a key shows a value (device value after a read-back, or the value just set)
  function showVal(k, v) {
    var c = S.cur, row, m, o, x, b;
    if (!c || !c.meta[k] && k !== 'On') return;
    c.v[k] = v;
    if (k === 'On') {
      b = el.pn.querySelector('[data-a="on"]');
      if (b) { b.textContent = v ? '켜짐' : '꺼짐'; b.className = 'tg' + (v ? ' on' : ''); b.setAttribute('aria-pressed', !!v); }
      return;
    }
    row = el.pn.querySelector('.row[data-k="' + k.replace(/["\\]/g, '\\$&') + '"]');
    if (!row) return;
    m = c.meta[k];
    o = row.querySelector('output');
    x = row.querySelector('input[type=range]');
    b = row.querySelector('[data-a="tg"]');
    if (o) o.textContent = fmt(m, v);
    if (x && num(v) !== null) x.value = Math.round(v * 1000);
    if (b) { b.textContent = fmt(m, v); b.className = 'tg' + (v ? ' on' : ''); b.setAttribute('aria-pressed', !!v); }
    if (row.querySelector('select') && typeof v === 'number') row.querySelector('select').value = String(v);
  }

  // ------------------------------------------------------------ sending values (one request per key in flight, the newest wins)
  function snap(m, v) {
    var g = +xo(m).grid || 0, d = toDisp(m, v), n;
    if (!g || d === null || d === Infinity) return v;
    n = toNorm(m, Math.round(d / g) * g);
    return n === null ? v : n;
  }
  function step(m, v, dir) {
    var g = +xo(m).grid || 0, d = toDisp(m, v), n;
    if (d === null || !g) return Math.min(1, Math.max(0, Math.round(((num(v) || 0) + dir * 0.01) * 1000) / 1000));
    if (d === Infinity) d = toDisp(m, 0.99);
    n = toNorm(m, Math.round(d / g) * g + dir * g);
    return n === null ? v : n;
  }
  // a new value while 저장 or a chain or scene write is on the way would land in the middle of it: not sent
  function busyNow(k) {
    if (!S.busy) return false;
    status('다른 쓰기 중이라 값 안 보냄 · 끝난 뒤 다시');
    showVal(k, S.cur.v[k]);
    return true;
  }
  // drag: a value from a slider still moving (the 2 s window); anything else reads the rig first
  function send(k, v, release, drag) {
    var c = S.cur, id, o;
    if (!c || !canWrite() || busyNow(k)) return;
    id = c.s.path + '|' + k;
    o = S.q[id] || (S.q[id] = { busy: false, next: null, sent: null, at: 0, rel: false, seq: 0, timer: 0, drag: false, rig: null, ld: 0, gating: false, gone: false, n: 0, path: c.s.path });
    o.seq++;
    if (release) o.rel = true;
    // a value belongs to the rig on the screen when it was entered (name and id), to that read of the screen (S.ld) and
    // to the block in its slot (a read that shows another block there drops it)
    if (!(release && v === o.sent && o.next === null)) { o.next = v; o.drag = !!drag; o.rig = rigKey(S.rigs); o.ld = S.ld; o.n = c.s.n; }
    showVal(k, v);
    pump(c.s, k, o);
  }
  function pump(s, k, o) {
    var v, body, wait, want, ld;
    if (o.busy || o.timer || o.gone) return;
    if (o.next === null) { if (o.rel) { o.rel = false; readBack(s, k, o); } return; }
    wait = 80 - (Date.now() - o.at);
    if (wait > 0) { o.timer = setTimeout(function () { o.timer = 0; pump(s, k, o); }, wait); return; }
    v = o.next;
    want = o.rig;
    ld = o.ld;
    o.next = null;
    o.busy = true;
    o.gating = true;
    o.at = Date.now();
    body = {};
    body[k] = v;
    gate(o.drag, want).then(function () {
      var x;
      // dropped while its rig read was on the way (닫기, a block put in or taken out)
      if (o.gone) { x = new Error('gone'); x.status = -1; x.gone = true; throw x; }
      o.gating = false;
      // tracked: 저장 waits for this answer even if 닫기 drops the entry from the queue meanwhile
      return track(api.put(s.path, body));
    }).then(function () {
      o.busy = false;
      o.sent = v;
      // the device took it: a value of this key it did not confirm before is no longer the question
      ucDel(want, s, k);
      // the screen was read again after this value was entered: its row shows that read, so the key is read back once
      // the last value is out
      if (ld !== S.ld && !o.gone) o.rel = true;
      pump(s, k, o);
    }, function (e) {
      o.busy = false;
      o.gating = false;
      o.next = null;
      o.rel = false;
      wrote(e);
      if (e && !e.lock && !e.gone && e.status !== 404) readBack(s, k, o, true, v);
    });
  }
  // the device value of a key after its last value went out (after: the write of v failed). An answer from before a
  // read of the screen or from another rig is not drawn (the old rig can have a block at the same path, R07). Until it
  // answers the value is not confirmed (S.uc: 저장 waits for it after a write the device took, and stops after one that
  // failed, R10·R11). The answer is compared with the value sent in the key's unit and step: the same clears it, another
  // value shows both side by side and stops the next 저장 (R15); nothing is sent again. After a failed write, a read-back
  // that fails or has no value of the key (an empty answer, R12) leaves the device value unknown: nothing is written
  // until a good read; after a write the device took, the same stops the next 저장 until a read or the user's choice
  function readBack(s, k, o, after, v) {
    var my = o.seq, ld = S.ld, rk = rigKey(S.rigs), e = ucPut(rk, ld, s, k, after ? 'wait' : 'rb', after ? v : o.sent, metaOf(s, k));
    api.get(s.path).then(function (r) {
      if (S.uc[e.id] !== e) e = null;
      if (my !== o.seq || ld !== S.ld || !sameRig(S.rigs, rk)) return older();
      if (!r || typeof r !== 'object' || !(k in r)) return after ? lost('되읽기에 ' + k + ' 값 없음') : unread('값 없음');
      if (e) {
        if (e.sent == null || near(e.m, e.sent, r[k])) delete S.uc[e.id];
        else { e.st = 'diff'; e.got = r[k]; say((after ? '값 안 들어감' : '기기 값 다름') + ' · ' + ucVals(e)); }
      }
      if (S.cur && S.cur.s.path === s.path) showVal(k, r[k]);
    }, function () {
      if (S.uc[e.id] !== e) e = null;
      if (my !== o.seq || ld !== S.ld || !sameRig(S.rigs, rk)) return older();
      return after ? lost() : unread('실패');
    });
    // a newer value of the key, a read of the screen or another rig decides: 저장 does not wait for this answer
    function older() { if (e && e.st === 'rb') delete S.uc[e.id]; }
    function unread(why) {
      if (!e) return;
      e.st = 'lost';
      say(k + ' 보냄 ' + shown(e.m, e.sent) + ' · 되읽기 ' + why + ' · 저장 전에 다시 읽기');
    }
    function lost(why) {
      if (S.stale) return;
      if (e) e.st = 'lost';
      S.stale = true;
      S.gateAt = 0;
      relock();
      status(why ? '값 쓰기 실패 · ' + why + ' · 다시 읽기 전까지 쓰기 멈춤' : '값 쓰기와 되읽기 실패 · 다시 읽기 전까지 쓰기 멈춤');
    }
  }

  // ------------------------------------------------------------ values the device has not confirmed (GPT review R10~R15)
  // S.uc: one entry per rig (name and id), read of the screen (S.ld), slot, block path and key, from the read-back of a
  // value written until its answer: st 'rb' (the device took it, read-back on the way: 저장 waits), 'wait' (the write
  // failed, read-back on the way: 저장 stops), 'diff' (read back another value than sent), 'lost' (no value read back).
  // A 저장 press that stops names every entry and marks it seen; 'diff' and 'lost' entries the user has seen do not stop
  // the next press, whose confirm names them again (the user's choice: the device keeps its value). A good read of the
  // screen clears the entries from before it; the next value the device takes for the key clears that key's.
  function ucPut(rk, ld, s, k, st, sent, m) {
    var e = { rig: rk, ld: ld, n: s.n, path: s.path, k: k, st: st, sent: sent, got: undefined, m: m || null, seen: false };
    ucDel(rk, s, k);
    e.id = JSON.stringify([rk.loadedName, rk.loadedID == null ? '' : String(rk.loadedID), ld, s.n, s.path, k]);
    S.uc[e.id] = e;
    return e;
  }
  function ucDel(rk, s, k) {
    var id, e;
    for (id in S.uc) if (S.uc.hasOwnProperty(id)) { e = S.uc[id]; if (e.n === s.n && e.path === s.path && e.k === k && sameRig(e.rig, rk || {})) delete S.uc[id]; }
  }
  function ucOld(ld) { for (var id in S.uc) if (S.uc.hasOwnProperty(id) && S.uc[id].ld !== ld) delete S.uc[id]; }
  // a save the device confirmed (the same rig, not marked changed): it holds that rig's values as they are
  function ucDone(rig) { for (var id in S.uc) if (S.uc.hasOwnProperty(id) && sameRig(S.uc[id].rig, rig)) delete S.uc[id]; }
  // the entries of the rig on the screen a save stops for
  function ucList() {
    var out = [], id, e;
    for (id in S.uc) if (S.uc.hasOwnProperty(id)) { e = S.uc[id]; if (e.st !== 'rb' && sameRig(e.rig, S.rigs)) out.push(e); }
    return out;
  }
  // a read-back of the screen's rig after a write the device took, answer not in yet (from the read now on screen)
  function ucWait() {
    for (var id in S.uc) if (S.uc.hasOwnProperty(id) && S.uc[id].st === 'rb' && S.uc[id].ld === S.ld && sameRig(S.uc[id].rig, S.rigs)) return true;
    return false;
  }
  function ucVals(e) { return e.k + ' 보냄 ' + shown(e.m, e.sent) + ' · ' + (e.st === 'wait' ? '되읽는 중' : e.st === 'lost' ? '되읽기 못 함' : '읽음 ' + shown(e.m, e.got)); }
  // ' · <the values>' for a line (marks them seen: the user was told), '' when none
  function ucSay() {
    var l = ucList(), out = [], i;
    for (i = 0; i < l.length; i++) { l[i].seen = true; out.push(ucVals(l[i])); }
    return out.length ? ' · ' + out.join(' · ') : '';
  }
  // what stops a 저장 now: '' when nothing does. A write that failed with its read-back on the way stops it (R10·R11; it
  // does not wait); a value read back different or not read back stops the first press that sees it (R12·R15)
  function ucStop() {
    var l = ucList(), i, w = false, fresh = false, v;
    for (i = 0; i < l.length; i++) { if (l[i].st === 'wait') w = true; else if (!l[i].seen) fresh = true; }
    if (!w && !fresh) return '';
    v = ucSay();
    return w ? '값 확인 중이라 저장 안 함' + v + ' · 되읽은 뒤 다시 저장' : '저장 안 함' + v + ' · 다시 읽기, 또는 기기 값으로 저장하려면 저장 한 번 더';
  }
  // the values a save keeps as the device holds them, for its confirm (the user saw them in a stopped press)
  function ucKeep() {
    var l = ucList(), out = [], i;
    for (i = 0; i < l.length; i++) out.push(ucVals(l[i]));
    return out.length ? ' · 확인 안 된 값은 기기 값으로 저장: ' + out.join(' · ') : '';
  }
  function sayErr(m) { var x = new Error(m); x.status = -1; x.say = true; return x; }
  function metaOf(s, k) {
    var m = S.meta[s.path];
    m = m && (m.properties || m);
    if (m && m[k]) return m[k];
    return S.cur && S.cur.s.path === s.path && S.cur.meta ? S.cur.meta[k] || null : null;
  }
  // a value as the screen shows it (device units through the key's curve, the choice, on/off)
  function shown(m, v) { var t = fmt(m || {}, v); return t === '' ? String(v) : t; }
  // sent and read are the same value: in the key's unit within half its step (the grid on its curve; no grid: the
  // screen's rounding; no curve: 1 % of the travel), the same choice, the same on/off
  function near(m, a, b) {
    var t, x, y, g, d;
    m = m || {};
    t = kind(m);
    if (a === b) return true;
    if (t === 'bool') return !!a === !!b;
    if (num(a) === null || num(b) === null) return false;
    if (t === 'enum') return Math.round(a) === Math.round(b);
    x = toDisp(m, a);
    y = toDisp(m, b);
    if (x === null || y === null) return Math.abs(a - b) <= 0.005 + 1e-9;
    if (x === Infinity || y === Infinity) return x === y;
    g = +xo(m).grid || 0;
    d = Math.max(Math.abs(x), Math.abs(y));
    return Math.abs(x - y) <= (g ? g / 2 : d >= 100 ? 0.5 : d >= 10 ? 0.05 : 0.005) + 1e-9;
  }
  // a write that failed or was not sent (counted in S.wf: 저장 does not go after one while it waited) says why
  function wrote(e) {
    S.wf++;
    if (e && (e.changed || e.gone)) return;
    // a value entered on the rig shown before: this rig does not get it
    if (e && e.other) { status(); el.st.textContent = '다른 Rig라 안 보냄 · ' + el.st.textContent; return; }
    // stopped after a failed read: the lock line and the failure message are already on screen
    if (e && e.lock && S.stale) return;
    // a read of the screen started while this write waited on its rig read: that read's screen decides, nothing sent
    if (e && e.old && canWrite()) return status('다시 읽는 중이라 안 보냄 · 읽은 화면에서 다시');
    if (e && e.lock) { relock(); status('곡 Rig로 바뀜 · 쓰기 멈춤'); return; }
    if (e && e.status === 404) { status('기기에 이 블록이 없음 · 다시 읽음'); load(); return; }
    fail(e);
  }
  function enumSet(k, v) {
    var c = S.cur, body = {};
    if (!c || !canWrite() || busyNow(k)) return;
    body[k] = v;
    track(gate().then(function () { return api.put(c.s.path, body); })).then(function () {
      if (k === 'Type') delete S.meta[c.s.path];
      if (S.cur && S.cur.s.path === c.s.path) openSlot(c.s.n, true);
    }, function (e) {
      wrote(e);
      if (e && !e.lock && e.status !== 404 && S.cur && S.cur.s.path === c.s.path) openSlot(c.s.n, true);
    });
  }
  function numEntry(k) {
    var c = S.cur, m = c && c.meta[k], d, a, n, u, v;
    if (!m || !canWrite()) return;
    d = toDisp(m, c.v[k]);
    u = d === null ? '%' : unit(m);
    a = window.prompt(k + ' 값' + (u ? ' (' + u + ')' : ''), d === null ? String(Math.round((num(c.v[k]) || 0) * 100)) : d === Infinity ? '' : fmt(m, c.v[k]).split(' ')[0]);
    if (a == null) return;
    n = parseFloat(String(a).replace(',', '.'));
    if (isNaN(n)) return status('숫자가 아님: ' + a);
    if (d === null ? n < 0 || n > 100 : (v = toNorm(m, n)) === null || Math.abs(toDisp(m, v) - n) > Math.max((+xo(m).grid || 0) / 2, 1e-9)) {
      return status('범위 밖: ' + (d === null ? '0~100%' : fmt(m, 0) + ' ~ ' + fmt(m, 1)));
    }
    send(k, snap(m, d === null ? n / 100 : v), true);
  }

  // ------------------------------------------------------------ scene writes (TST rig): fire, a slot state, the amp side
  // right before a chain or scene write: the chain (and the FootSwitch) read again, then the rig last (a read can take
  // seconds on Wi-Fi, and the device may load another rig meanwhile)
  function fresh(name, fsToo) {
    var got, t0, my = S.ld, k = rigKey(S.rigs);
    if (!canWrite() || S.rigs.loadedName !== name) return no('lock');
    return Promise.all([api.get('/Evil/Engine/Patch/Chain'), fsToo ? api.get(FS) : null]).then(function (r) {
      got = r;
      t0 = Date.now();
      // my was taken before the chain read: a read of the screen started since is newer than that chain read too
      return rigNow(my);
    }).then(function (rg) {
      var x, r = got;
      S.rigs = rg || {};
      if (!sameRig(S.rigs, k) || !canWrite()) {
        // a stop after a failed read lasts until a read of the screen succeeds
        S.stale = S.stale || !sameRig(S.rigs, k);
        S.cur = null;
        drop();
        load(rigMsg(k));
        x = lockErr();
        x.changed = true;
        throw x;
      }
      S.gateAt = t0;
      return { sl: slotsOf(r[0] || {}), fs: r[1] };
    });
  }
  // a scene write keeps the chain it read: the chain row and the table follow it (true when it changed)
  function keep(sl) {
    var i, same = sl.length === S.slots.length;
    for (i = 0; same && i < sl.length; i++) same = sl[i].name === S.slots[i].name && !sl[i].empty === !S.slots[i].empty && !sl[i].unknown === !S.slots[i].unknown;
    if (same) return false;
    S.slots = sl;
    drawChain();
    return true;
  }
  // a slot state or amp side as read back
  function stateName(slot, m) { return m == null ? '없음' : m === 0 ? '그대로' : m === 1 ? (slot ? '켬' : 'A') : m === 2 ? (slot ? '끔' : 'B') : String(m); }
  function fire() {
    var n = S.view, x = sceneBy(n), name = S.rigs && S.rigs.loadedName, body = {}, moved = false;
    if (S.busy || !canWrite() || !x || x.two || !S.scn.ok) return;
    body['SceneActive' + n] = true;
    S.busy = true;
    drawScene();
    status(x.label + ' 부르는 중');
    track(fresh(name, true).then(function (f) {
      var c = scenesOf(f.fs, f.sl), e;
      if (!c || !c.ok || !sceneBy(n, c) || sceneBy(n, c).two) { e = new Error('scene'); e.status = -1; throw e; }
      moved = keep(f.sl);
      S.fs = f.fs;
      S.scn = c;
      return api.fs(body);
    })).then(function () { return api.get(FS); }).then(function (fs) {
      var now;
      S.busy = false;
      S.fs = fs || S.fs;
      S.scn = scenesOf(S.fs, S.slots);
      drawScenes();
      drawScene();
      status();
      // the device took the write; what it did is what the read after it shows
      now = S.scn && S.scn.cur && sceneBy(S.scn.cur);
      // no answer to the read: the scene before the fire is not the one read
      el.st.textContent = x.label + (fs && fs.LastScene === n - 1 ? ' 부름' : ' 부름 보냄 · 읽은 지금 Scene: ' + (!fs ? '확인 못 함' : (now ? now.label : '확인 못 함') + ' (요청과 다름)')) +
        (moved ? ' · 칸 다시 읽음' : '') + ' · ' + el.st.textContent;
    }, function (e) {
      S.busy = false;
      if (e && e.message === 'scene') { load().then(function (ok) { if (ok) status(x.label + ': Scene 스위치가 바뀌어 부르지 않음 · 다시 읽음'); }); return; }
      drawScene();
      wrote(e);
    });
  }
  // one key, after the chain and the FootSwitch are read again: the slot must still hold the block the table showed
  function sceneSet(slot, v, what) {
    var n = S.view, x = sceneBy(n), name = S.rigs && S.rigs.loadedName, typ = slot ? S.slots[slot - 1] && S.slots[slot - 1].type : null, sent = false, put = false, key = null, moved = false;
    if (S.busy || !canWrite() || !S.scn || !S.scn.ok || !x || x.two) return;
    S.busy = true;
    drawScene();
    track(fresh(name, true).then(function (f) {
      var sl = f.sl, c = scenesOf(f.fs, sl), body = {}, e;
      if (!c || !c.ok || !sceneBy(n, c) || sceneBy(n, c).two || (slot && !(sl[slot - 1] && !sl[slot - 1].empty && sl[slot - 1].type === typ))) { e = new Error('slot'); e.status = -1; throw e; }
      moved = keep(sl);
      S.fs = f.fs;
      S.scn = c;
      key = slot ? 'Scene' + n + '_' + (slot - 1 + c.base) + '_Mode' : 'SceneDoubleSwitch' + n;
      body[key] = v;
      sent = true;
      return api.fs(body);
    })).then(function () {
      // the device took it: the reminder to save holds even if the read after it fails
      S.sdirty = name;
      put = true;
      return api.get(FS);
    }).then(function (fs) {
      var got = fs ? fs[key] : undefined;
      S.busy = false;
      S.fs = fs || S.fs;
      S.scn = scenesOf(S.fs, S.slots);
      drawScenes();
      drawScene();
      status();
      el.st.textContent = x.label + ': ' + what + (got === v ? '' : ' 보냄 · 읽은 값: ' + stateName(slot, got) + ' (요청과 다름)') + (moved ? ' · 칸 다시 읽음' : '') + ' · ' + el.st.textContent;
    }, function (e) {
      S.busy = false;
      // a write that timed out may still have reached the device
      if (sent && e && e.status === 0 && S.rigs && S.rigs.loadedName === name) S.sdirty = name;
      if (put) { drawScene(); status(); el.st.textContent = x.label + ': ' + what + ' 보냄 · 확인 읽기 실패 (다시 읽기) · ' + el.st.textContent; return; }
      if (e && e.message === 'slot') { load().then(function (ok) { if (ok) status(x.label + ': 칸이 바뀌어 쓰지 않음 · 다시 읽음'); }); return; }
      drawScene();
      wrote(e);
    });
  }

  // ------------------------------------------------------------ copy and save (the only two methods)
  function copy() {
    var r = S.rigs || {}, fk = rigKey(r), from = r.loadedName, list = rigList(r), name, t, v, sent = false;
    if (S.busy || !canDo('copy')) return;
    t = window.prompt("'" + from + "' 복사본 이름 (TST- 뒤 영문·숫자 20자까지) · 복사본을 고치고 곡 Rig는 그대로", tstName(from, list) || '');
    if (t === null) return;
    v = nameOf(t, list);
    if (v.bad) return status(v.bad);
    name = v.name;
    S.busy = true;
    drawLock();
    status('복사 중');
    api.get('/Evil/API/Rigs').then(function (r2) {
      var l2 = rigList(r2 || {}), x;
      // the copy is made of the rig on the screen (name and id)
      if (!l2 || !sameRig(r2, fk)) { S.rigs = r2 || {}; throw new Error('changed'); }
      if ((x = nameOf(name, l2)).bad) throw new Error(x.bad);
      return api.call('/Evil/API/Rigs', 'saveRigAs', [name, -1]);
    }).then(function () { sent = true; return api.get('/Evil/API/Rigs'); }).then(function (r3) {
      afterSaveAs(r3, name, fk, '복사본 ' + name + ' · 이제 바꿀 수 있음', '복사본');
    }).catch(function (e) {
      S.busy = false;
      // the copy went out and the read after it failed: what the device opened is not known
      if (sent) return afterSaveAs(null, name, fk, '', '복사본');
      // another rig: the screen is read again before a copy (the copy takes the rig the device has loaded)
      if (e && e.message === 'changed') { S.stale = true; S.cur = null; drop(); relock(); load('기기의 Rig가 바뀜 · 다시 확인 뒤 복사'); return; }
      relock();
      if (e && /^이미 있는 이름/.test(e.message)) status(e.message);
      else fail(e);
    });
  }
  // after saveRigAs: carry on only on the new rig · the device kept the open rig (from: its name and id): say so, no
  // hold · any other rig: a name other than from is held (it may be the copy under another name), writing stops and the
  // screen is read again · no answer or no rig name: the read failed, nothing is written until a good read (R09)
  function afterSaveAs(r3, name, from, okMsg, what) {
    var l, i, has = false;
    S.busy = false;
    if (!r3 || typeof r3 !== 'object' || typeof r3.loadedName !== 'string' || !r3.loadedName) {
      cut();
      S.stale = true;
      S.gateAt = 0;
      relock();
      return status(what + ' 저장 보냄 · 확인 읽기 실패 · 다시 읽기');
    }
    S.rigs = r3;
    S.gateAt = Date.now();
    if (S.rigs.loadedName === name) {
      S.held = null;
      relock();
      // the new rig opened but the device still marks it changed: the request went out, not said saved (R13)
      if (r3.dirty === true && canWrite()) return saidSaved(what + ' 저장 보냄 · ' + name + ' 열림 · 기기는 아직 저장 안 한 변경');
      return status(canWrite() ? okMsg : undefined);
    }
    if (sameRig(S.rigs, from)) {
      S.held = null;
      l = rigList(S.rigs);
      for (i = 0; l && i < l.length; i++) if (String(l[i]).toLowerCase() === name.toLowerCase()) has = true;
      relock();
      return status(what + ' Rig가 열리지 않음 · ' + name + ' 기기 목록에 ' + (l ? (has ? '있음' : '없음') : '확인 못 함') + ' · 지금 Rig: ' + from.loadedName);
    }
    if (S.rigs.loadedName !== from.loadedName) S.held = S.rigs.loadedName;
    S.stale = true;
    S.cur = null;
    drop();
    relock();
    load(what + ' 저장 보냄 · 기기의 Rig가 바뀜 · 확인 못 함');
  }
  // on a TST rig: make a new TST rig from the values now (values first, then saveRigAs); the open rig is not written. A
  // value not confirmed stops it as it stops 저장 (R11), before the name is asked
  function saveAs() {
    var r = S.rigs || {}, fk = rigKey(r), from = r.loadedName, list = rigList(r), t, v, sent = false, u;
    if (S.busy || !canDo('saveas')) return;
    if ((u = ucStop())) return status(u);
    t = window.prompt('새 이름 (TST- 뒤 영문·숫자 20자까지) · 지금 값으로 새 TST Rig를 만듦' + ucKeep(), tstName(String(from).replace(/^(TST-.+?)-\d{1,2}$/, '$1'), list) || '');
    if (t === null) return;
    v = nameOf(t, list);
    if (v.bad) return status(v.bad);
    S.busy = true;
    drawLock();
    status('새 이름으로 저장 중 · 보내는 값부터');
    settled(10000, S.wf).then(function () { return gate(); }).then(function () {
      var x;
      if (!sameRig(S.rigs, fk)) { x = new Error('other'); x.status = -1; throw x; }
      if (!(x = rigList(S.rigs))) { x = new Error('Rig 목록을 못 읽어 저장 막음'); x.status = -1; x.say = true; throw x; }
      if ((x = nameOf(v.name, x)).bad) { x = new Error(x.bad); x.status = -1; x.say = true; throw x; }
      return api.call('/Evil/API/Rigs', 'saveRigAs', [v.name, -1]);
    }).then(function () { sent = true; return api.get('/Evil/API/Rigs'); }).then(function (r3) {
      afterSaveAs(r3, v.name, fk, '새 이름으로 저장: ' + v.name + ' · 이제 이 Rig를 고침', '새 이름');
    }, function (e) {
      S.busy = false;
      if (sent) return afterSaveAs(null, v.name, fk, '', '새 이름');
      relock();
      if (e && e.lock) return wrote(e);
      if (e && e.say) return status(e.message);
      if (e && e.message === 'unsent') return status('값을 못 보내 저장 안 함' + ucSay() + ' · 값 확인 뒤 다시 저장');
      if (e && e.message === 'busy') return status('값을 보내는 중이라 저장 못 함 · 잠시 뒤 다시 저장');
      if (e && e.message === 'other') return status("Rig가 바뀌어 저장 안 함 (확인한 Rig: " + from + ") · " + ((S.rigs && S.rigs.loadedName) || ''));
      status(e && e.status === 504 ? '저장 실패 (기기가 받지 않음) · 기기에서 저장' : undefined);
      if (!(e && e.status === 504)) fail(e);
    });
  }
  // values still waiting or on the way, and model, chain and scene writes on the way, go out first, and the read-back of
  // a value the device took comes in (at most 10 s); a write that failed or was not sent meanwhile (S.wf moved on from
  // w0) stops the save: the device may not hold what the screen showed (R08); so does a value read back different from
  // the one sent, or not read back, that the user has not seen yet (S.uc, R10~R15)
  function settled(ms, w0) {
    var t0 = Date.now();
    return new Promise(function (done, failed) {
      (function chk() {
        var k, o, b = S.fly > 0 || (w0 != null && ucWait()), x;
        for (k in S.q) if (S.q.hasOwnProperty(k)) { o = S.q[k]; if (o.busy || o.timer || o.next !== null) b = true; }
        if (!b && w0 != null && S.wf !== w0) { x = new Error('unsent'); x.status = -1; return failed(x); }
        if (!b && w0 != null && (x = ucStop())) return failed(sayErr(x));
        if (!b) return done();
        if (Date.now() - t0 > ms) { x = new Error('busy'); x.status = -1; return failed(x); }
        setTimeout(chk, 50);
      })();
    });
  }
  // 저장함 only when the read after saveRig shows the rig the user confirmed (name and id, R09) and the device no longer
  // marks it changed: a read that still says dirty is the request sent, not saved (R13); a read without the id is told
  // apart by its name only (policy; what saveRig does to the id is device check H-16) and says so (R14); another rig
  // stops writing and reads the screen again; a failed read stops writing until a good read. A value not confirmed stops
  // the press (ucStop) before it asks; the values the user saw are named in the confirm
  function save() {
    var k = rigKey(S.rigs), name = k.loadedName, sent = false, u;
    if (S.busy || !canDo('save')) return;
    if ((u = ucStop())) return status(u);
    if (!window.confirm("지금 Rig '" + name + "'를 기기에 저장" + ucKeep())) return;
    S.busy = true;
    status('저장 중 · 보내는 값부터');
    settled(10000, S.wf).then(function () { return gate(); }).then(function () {
      // a read during the wait may show another TST rig, or another rig of the same name: save only the one confirmed
      if (!sameRig(S.rigs, k)) { var x = new Error('other'); x.status = -1; throw x; }
      return api.call('/Evil/API/Rigs', 'saveRig', []);
    }).then(function () { sent = true; return api.get('/Evil/API/Rigs'); }).then(function (r) {
      var dirty, noId;
      S.busy = false;
      if (!r || typeof r !== 'object' || typeof r.loadedName !== 'string' || !r.loadedName) return unread();
      S.rigs = r;
      if (!sameRig(r, k)) {
        S.stale = true;
        S.cur = null;
        drop();
        relock();
        load(r.loadedName === name ? '저장 보냄 · Rig ID가 바뀜 · 다시 읽음' : '저장 보냄 · 기기의 Rig가 바뀜 · 확인 못 함');
        return;
      }
      dirty = r.dirty === true;
      noId = k.loadedID != null && k.loadedID !== '' && (r.loadedID == null || r.loadedID === '');
      // the device says it holds the rig as saved: what the remote waited on for it is done
      if (!dirty) { S.sdirty = null; ucDone(k); }
      if (S.view) drawScene();
      saidSaved((dirty || noId ? '저장 보냄' : '저장함') + (dirty ? ' · 기기는 아직 저장 안 한 변경' : '') + (noId ? ' · 이름으로만 확인 (응답에 Rig ID 없음)' : ''));
    }, function (e) {
      S.busy = false;
      if (sent) return unread();
      if (S.view) drawScene();
      if (e && e.lock) return wrote(e);
      if (e && e.say) return status(e.message);
      if (e && e.message === 'unsent') return status('값을 못 보내 저장 안 함' + ucSay() + ' · 값 확인 뒤 다시 저장');
      if (e && e.message === 'busy') return status('값을 보내는 중이라 저장 못 함 · 잠시 뒤 다시 저장');
      if (e && e.message === 'other') return status("Rig가 바뀌어 저장 안 함 (확인한 Rig: " + name + ") · " + ((S.rigs && S.rigs.loadedName) || ''));
      status(e && e.status === 504 ? '저장 실패 (기기가 받지 않음) · 기기에서 저장' : undefined);
      if (!(e && e.status === 504)) fail(e);
    });
    // a read started before the save (S.ld) must not reopen writing with what it read then
    function unread() { cut(); S.stale = true; S.gateAt = 0; relock(); status('저장 보냄 · 확인 읽기 실패 · 다시 읽기'); }
  }

  var CSS = ':host{all:initial}[hidden]{display:none!important}' +
    '#frr{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;display:flex;flex-direction:column;background:#0e0d0c;color:#f4f1ea;font:16px/1.5 -apple-system,"Apple SD Gothic Neo",system-ui,sans-serif;-webkit-text-size-adjust:100%;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);word-break:keep-all}' +
    '.hd{display:flex;align-items:center;gap:8px;padding:8px 16px 0}.hd b{flex:1;min-width:0;font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    'button,select{font:inherit;color:inherit;min-height:44px;min-width:44px;border:0;border-radius:12px;background:#24221f;padding:0 14px;-webkit-tap-highlight-color:transparent}' +
    'button:disabled,select:disabled,input:disabled{opacity:1}' +
    '#frr-st{margin:4px 16px 0;color:#d8d3c9}.nt{margin:4px 16px 0;color:#aca69b}.nt a{color:#d8c8a2}' +
    '#frr-ch{display:flex;gap:8px;overflow-x:auto;padding:10px 16px;scrollbar-width:none;flex:none}#frr-ch::-webkit-scrollbar{display:none}' +
    '#frr-sc{display:flex;gap:8px;overflow-x:auto;padding:0 16px 10px;scrollbar-width:none;flex:none}#frr-sc::-webkit-scrollbar{display:none}#frr-sc p{margin:0}#frr-sc .sl{flex:none;align-self:center}' +
    '.seg{display:flex;gap:6px;margin-top:6px}.seg button{flex:1;padding:0 6px}.seg button[aria-pressed=true]{background:#d8c8a2;color:#1c170e;font-weight:700}' +
    '.ch{flex:none;white-space:nowrap;font-weight:700}.ch.em{background:none;border:1px dashed #5a554d;color:#aca69b}.ch.on{background:#d8c8a2;color:#1c170e}' +
    '#frr-pn{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 16px calc(24px + env(safe-area-inset-bottom));border-top:1px solid rgba(255,244,222,.08)}' +
    '.bh{display:flex;align-items:center;gap:8px;padding:10px 0}.bh h2{flex:1;margin:0;font-size:20px}h3{margin:18px 0 0;font-size:16px;color:#aca69b}' +
    '.row{padding:10px 0;border-bottom:1px solid rgba(255,244,222,.08)}.rl{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.gl{color:#aca69b}' +
    'output{margin-left:auto;font-weight:700;color:#e5d8b8;font-variant-numeric:tabular-nums}' +
    '.rc{display:flex;align-items:center;gap:8px;margin-top:6px}.rc input{flex:1;height:44px;margin:0;accent-color:#d8c8a2}' +
    '#frr-lk{margin:6px 16px 0;padding:8px 12px;border-radius:12px;background:rgba(240,178,79,.12);color:#ffe2b0}#frr-lk button{margin-left:6px}#frr-sv{margin:6px 16px 0;color:#aca69b}#frr-sv button{margin-left:6px}' +
    '.pri{background:#d8c8a2;color:#1c170e;font-weight:700}.nb{margin-left:auto;background:none;padding:0 0 0 12px;min-width:0}.nb output{margin:0}' +
    '#frr-q{display:block;width:100%;min-height:46px;margin:4px 0 10px;padding:9px 14px;border:0;border-radius:12px;background:#24221f;color:#f4f1ea;font:inherit;-webkit-appearance:none}' +
    '.al{display:flex;flex-wrap:wrap;gap:8px}.al button{flex:1 1 140px;text-align:left}' +
    '.row select{width:100%;margin-top:6px}.tg{font-weight:700}.tg.on{background:#d8c8a2;color:#1c170e}.mu{color:#aca69b}' +
    '#frr-open{position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483647;font:700 16px/1 -apple-system,"Apple SD Gothic Neo",system-ui,sans-serif;background:#d8c8a2;color:#1c170e;box-shadow:0 6px 20px rgba(0,0,0,.45)}';

  function mount() {
    if (host) return;
    host = document.createElement('div');
    host.id = '__flexrig_remote';
    host.style.cssText = 'all:initial';
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' + CSS + '</style><button type="button" id="frr-open" data-a="open" hidden>리모컨</button>' +
      '<div id="frr" role="dialog" aria-label="Flex Rig 리모컨" hidden><div class="hd"><b>Flex Rig 리모컨</b><button type="button" class="pri" data-a="save" hidden>저장</button><button type="button" data-a="reload">다시 읽기</button><button type="button" data-a="close">닫기</button></div>' +
      '<p id="frr-st" role="status"></p><p id="frr-lk" hidden></p><p id="frr-sv" hidden></p>' +
      (/^\/api\/v1\/?$/.test(location.pathname) ? '' : '<p class="nt">공식 편집기 위 · 가벼운 주소가 빠름: <a href="' + LIGHT + '">headrushflexprime.local/api/v1</a></p>') +
      '<div id="frr-ch"></div><div id="frr-sc" hidden></div><div id="frr-pn"><p class="mu">블록을 누르면 값이 나옵니다</p></div></div>';
    el.open = root.querySelector('#frr-open');
    el.frr = root.querySelector('#frr');
    el.st = root.querySelector('#frr-st');
    el.ch = root.querySelector('#frr-ch');
    el.sc = root.querySelector('#frr-sc');
    el.pn = root.querySelector('#frr-pn');
    el.lk = root.querySelector('#frr-lk');
    el.sv = root.querySelector('#frr-sv');
    el.save = root.querySelector('[data-a="save"]');
    root.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-slot],[data-scene],[data-add],[data-a]') : null, a, k, c = S.cur, m, r;
      if (!t || t.disabled) return;
      if (t.hasAttribute('data-slot')) return openSlot(+t.getAttribute('data-slot'));
      if (t.hasAttribute('data-scene')) return openScene(+t.getAttribute('data-scene'));
      if (t.hasAttribute('data-add')) return addBlock(S.sel, +t.getAttribute('data-add'));
      a = t.getAttribute('data-a');
      k = t.closest('[data-k]') && t.closest('[data-k]').getAttribute('data-k');
      if (a === 'open') show();
      else if (a === 'close') hide();
      else if (a === 'reload') { if (!S.busy) load(drop() ? '다시 읽음 · 기다리던 값 안 보냄' : '다시 읽음'); }
      else if (a === 'copy') copy();
      else if (a === 'save') save();
      else if (a === 'saveas') saveAs();
      else if (a === 'on' && c) send('On', !c.v.On, true);
      else if (a === 'tg' && c && k) send(k, !c.v[k], true);
      else if (a === 'num' && k) numEntry(k);
      else if (a === 'rm') removeBlock();
      else if (a === 'fire') fire();
      else if (a === 'sm' && (r = t.closest('[data-ss]')) && S.slots[+r.getAttribute('data-ss') - 1]) sceneSet(+r.getAttribute('data-ss'), +t.getAttribute('data-v'), r.getAttribute('data-ss') + ' ' + S.slots[+r.getAttribute('data-ss') - 1].name + ' ' + t.textContent);
      else if (a === 'ab') sceneSet(0, +t.getAttribute('data-v'), '앰프 ' + t.textContent);
      else if ((a === 'up' || a === 'dn') && c && k && (m = c.meta[k])) send(k, step(m, c.v[k], a === 'up' ? 1 : -1), true);
    });
    function onInput(ev) {
      var t = ev.target, r = t.closest && t.closest('[data-k]'), k = r && r.getAttribute('data-k'), c = S.cur;
      if (t.id === 'frr-q') return filterAdd(t.value);
      if (!k || !c || !c.meta[k] || t.disabled) return;
      if (t.tagName === 'SELECT') { if (ev.type === 'change') enumSet(k, +t.value); return; }
      if (t.type === 'range') send(k, snap(c.meta[k], +t.value / 1000), ev.type === 'change', ev.type === 'input');
    }
    // the official editor under the panel may have key shortcuts: keys typed here do not bubble out (a listener the
    // page puts on document or window in the capture phase still sees them first)
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { root.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);
    document.documentElement.appendChild(host);
    document.addEventListener('visibilitychange', function () { if (S.shown && document.visibilityState === 'visible') load(); });
  }
  function setViewport() {
    var m = document.querySelector('meta[name=viewport]');
    vp = { m: m, c: m ? m.getAttribute('content') : null };
    if (!m) { m = document.createElement('meta'); m.name = 'viewport'; (document.head || document.documentElement).appendChild(m); vp.m = m; vp.added = true; }
    m.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
  }
  function restoreViewport() {
    if (!vp) return;
    // a tag we added stays: WebKit keeps the zoom it had even after the tag goes, and the page had none of its own
    if (!vp.added) vp.m.setAttribute('content', vp.c);
    vp = null;
  }
  function show() {
    mount();
    if (!S.shown) setViewport();
    S.shown = true;
    el.open.hidden = true;
    el.frr.hidden = false;
    return load();
  }
  function hide() {
    // what still waits to go out is not sent once the remote is closed
    drop();
    S.shown = false;
    el.frr.hidden = true;
    el.open.hidden = false;
    restoreViewport();
  }
  function button() { mount(); el.open.hidden = false; }

  window.__flexrigRemote = { version: RV, show: show, hide: hide, api: api, toDisp: toDisp, toNorm: toNorm, fmt: fmt, canDo: canDo };
  if (OPEN || /^\/api\/v1\/?$/.test(location.pathname)) show();
  else if (!/^\/(files|api)\//.test(location.pathname)) button();
})();
