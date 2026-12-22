# Flex Rig · GPT 검토 v0.8.0 | 2026-12-21 KST | 병합 전 v0.27.1 ee4c7c1
- 진행 | v0.27.1에 반영: R · I(2) · C(2) · S 완료 (I 다른 블록은 첫 저장 멈춤 뒤 물음, C 둘 다 켜짐은 알림만·역쓰기 없음, R 둘째 목록 ID 검사는 ID를 쓰는 누름만) · V 완료 (32ad30d) · UX 3줄은 v0.28.0 · U5 보류 유지.
- 사용자 요청 | 병합 전 기능·UX 검증 및 오류 수정 제언. 하나의 앱처럼 이동, 실제 조작과 설명·설계·연습 구별, Scene 음량·페달 개선.
- 순서 | R Rig 오호출 → I 삽입 실패 → C 복제 → S 검색 → V 검증 기록. 기기 쓰기 관련 R·I·C 우선. TST 복사본 한정·실험 기본 끔 유지.
- 근거 | 빌드 일치, 원본·수정 사본 각각 비브라우저 106·Chromium 분할 5,386 통과. 추가 모의 기기 24조건. 실물·Safari 미확인.
- 읽기 | R·I·C 10~16행, S·UX 17~20행, V·패치 추출 22~26행. 이후 diff는 도구로만 추출 가능.
- 제안 | v0.1.2 두 소스 패치와 모의 실험 기준. 먼저 tests/test_web.py에 반례 추가. HEAD가 다르면 이미 수정한 부분 제외.
- 관리 | 이 파일 하나만 교체. 처리 결과는 진행 한 줄로. 이전 근거는 git show ee4c7c1:.claude/GPT_REVIEW.md.

## 리모컨 | web/flexrig.user.js
R · rigLoad 3769, w45_load. YOU dirty → LEMON → 버리기 물음 중 CLEAN-01 ID만 LEMON과 같게(RigIds·AllRigIds). 대상 행은 유지. 원본 POST 1, CLEAN-01 열림. 두 번째 목록도 ID 전체 중복 검사 시 POST 0, 정상 LEMON 1, 취소 0.
I · gapLeft/gpIn/gpSet 4582, w46_ins. 둘 이동 후 9번 Tri Fuzz 요청에 Para EQ 2 반환. ‘빈 칸’ 표시·첫 저장 POST 1. 요청 타입 일치 때만 표식 자동 해제. 다른 타입·키 누락 구분 및 저장 보류. 현재 배치 확인 후 유지 선택 제공.
I · 실패 후 10번을 Cab으로 변경 / Routing AB / 확인 전 기능 끔. 각각 재시도 PUT 1→0, 정상 1. 재시도 직전 이동 직후의 배치와 직렬·스위치 확인. 명시적 이대로 두기와 저장은 별개.
C · dupRun/dpKey 5120, w45_dup. 첫 Scene PUT 때 Graphic_EQ_2 Gain=.31 또는 On=true. A3 원본/복제 2/1, PUT 9. 새 칸 켜기와 원본 끄기 전 대조 시 1/0, PUT 7. 정상 GET 45→46, PUT 9. 직렬→AB 변경도 재검사.
C · 세 번째 Scene을 쓰는 도중 변경하면 수정안도 원본/복제 1/1이 남음. 저장 0만으로 복구 완료 처리 금지. 다시 읽은 두 칸을 표시하고 A3 재호출 전 확인. 자동 역쓰기 금지 권고.

## 검색·UX | web/app.js
S · sNeed 5715. 최근 YOU에서 ‘LEMON A3 음량’ 첫 결과가 YOU. 명시한 곡 ID·제목 우선, 미지정 시 최근 곡. 단일 곡 9질의×2 이력 첫 경로 일치 6→18. 두 곡은 두 링크. 추가로 ‘레몬’ 별칭, ‘리모컨 설치’(#doc--22→#remote), ‘이펙터 복제’·‘A1→A3 교환’ 보완.
UX · 홈에 ‘기기 조작 열기’와 ‘최근 설계 이어서’를 분리. 매뉴얼의 ‘저장 Scene’은 ‘설계 시작 Scene’, 실측 입력은 ‘내가 기록’. 실제 Rig는 리모컨이 읽은 이름만. v0.28.0은 홈·배우기·설계·연습·기기, 리모컨 네 탭 유지.
UX · 390×844의 Scene 창 543px에 내용 1,840px. 현재·변경할 칸·적용 범위 먼저, 나머지는 펼치기. 320px 홈 점검 링크 97×19, 가상 MAIN 100×16. 실제 탭 영역 44px 확인.

## V · 병합 전
ee4c7c1에서 tests/results/latest.txt는 v0.27.0, 25의 @@N@@·@@A@@ 및 26의 @@RUN@@ 미치환. 최종 커밋에서 시험·생성·빌드 대조, 표기 동기화. H-41~45·Safari는 별도.
부록은 선택 적용용. 저장소 루트에서 아래 한 줄로 패치 검사만 가능. 적용은 충돌·기존 변경 검토 후 같은 파이프의 --check를 빼고 실행. python tools/build.py 후 시험·빌드 대조.

    sed -n '/^```diff$/,/^```$/p' .claude/GPT_REVIEW.md | sed '1d;$d' | git apply --check -
<!-- 선택 부록 v0.1.2. 정리 시 이 줄부터 끝까지만 제거 가능. -->
```diff
diff --git a/web/app.js b/web/app.js
--- a/web/app.js
+++ b/web/app.js
@@ -5713,6 +5713,12 @@
     ]
   };
-  function sNeed(terms) {
-    var has = {}, ab = {}, r = homeRig(), out = [];
+  function sNeed(terms, nq) {
+    var has = {}, ab = {}, r = homeRig(), out = [], songs = [], label;
+    // Explicit song identifiers outrank the home card. Keep separate links for multiple songs.
+    var words = ' ' + nq.replace(/[.,!?()[\]]/g, ' ').replace(/\s+/g, ' ') + ' ';
+    D.rigs.forEach(function (x) {
+      var id = sNorm(x.id, true), title = sNorm(x.title, true).replace(/[.,!?()[\]]/g, ' ').replace(/\s+/g, ' ').trim();
+      if (words.indexOf(' ' + id + ' ') >= 0 || (title && words.indexOf(' ' + title + ' ') >= 0)) songs.push(x);
+    });
     terms.forEach(function (t) {
       var s = sStrip(t);
@@ -5730,4 +5736,12 @@
       if (!x[0].some(function (ks) { return ks.every(function (k) { return k.charAt(0) === '!' ? !has[k.slice(1)] : has[k]; }); })) return;
       x.slice(1).forEach(function (y) {
+        if (songs.length && typeof y !== 'string' && y[2].charAt(0) !== '#') {
+          label = y[0].replace('최근 곡 ', '');
+          songs.forEach(function (song) {
+            var go = H('rig', song.id, y[2]);
+            if (!out.some(function (z) { return z.go === go; })) out.push({ t: 'tool', title: label + song.title, text: y[1], go: go });
+          });
+          return;
+        }
         var row = typeof y === 'string' ? SIDX.filter(function (z) { return z.go === y; })[0]
           : (y[2].charAt(0) === '#' ? { t: 'tool', title: y[0], text: y[1], go: y[2] } : { t: 'tool', title: y[0] + r.title, text: y[1], go: H('rig', r.id, y[2]) });
@@ -5785,5 +5799,5 @@
     }
     // v0.27.1 (GPT review v0.7.0 U4): what a described need opens goes in front, a row listed once, 60 at most
-    var top = sNeed(terms);
+    var top = sNeed(terms, nq);
     if (top.length) {
       var all = top.concat(out.filter(function (x) { return !top.some(function (y) { return y.go === x.go; }); })).slice(0, 60);
diff --git a/web/flexrig.user.js b/web/flexrig.user.js
--- a/web/flexrig.user.js
+++ b/web/flexrig.user.js
@@ -973,5 +973,5 @@
       // v0.27.0 review: the remote closed while the chain was read (리모컨 닫기 stops what has not gone out)
       if (S.off !== off0) throw new Error('closed');
-      if (!check(f.sl[n - 1])) throw new Error('slot');
+      if (!check(f.sl[n - 1], f)) throw new Error('slot');
       return api.put('/Evil/Engine/Patch/Chain', body);
     })).then(function () { return wait(SETTLE_MS); }).then(function () {
@@ -981,4 +981,5 @@
       S.busy = false;
       if (e && e.message === 'closed') return;
+      if (e && e.gap) return load().then(function (ok) { if (ok) status(e.gap); said(); });
       if (e && e.message === 'slot') { load().then(function (ok) { if (ok) { status(n + '번 칸이 ' + (idx === emptyIndex() ? '바뀌어 있음' : '비어 있지 않음') + ' · 다시 읽음'); said(); } }); return; }
       wrote(e);
@@ -1591,5 +1592,5 @@
       }
       S.gateAt = t0;
-      return { sl: slotsOf(r[0] || {}), fs: r[1] };
+      return { sl: slotsOf(r[0] || {}), fs: r[1], routing: r[0] && r[0].Routing };
     });
   }
@@ -3003,4 +3004,5 @@
     body['ModuleType' + p.n] = p.idx;
     return Promise.resolve().then(function () { mvPin(m); return fresh(m.name, false); }).then(function (f) {
+      if (m.N && f.routing !== 'S') throw sayErr('직렬 경로 확인 불가 · 복제 중단');
       if (!p.pre(f.sl)) throw mvErr('slot');
       p.b.sent = m.sent = true;
@@ -3639,4 +3641,15 @@
   // each there once, and the target's id is the one beside its name when it was picked (l0, id0); else no POST.
   // 리모컨 닫기 while a read is on the way: nothing sent, nothing said (the screen is read when it opens again)
+  // The confirmation can stay open while the device's list changes. Check each list we act on.
+  function ldDuplicates(ids) {
+    var once = {}, i, v;
+    for (i = 0; ids && i < ids.length; i++) {
+      v = ids[i];
+      if (!(typeof v === 'string' ? v !== '' : typeof v === 'number' && isFinite(v))) continue;
+      if (once.hasOwnProperty('k' + String(v))) return true;
+      once['k' + String(v)] = 1;
+    }
+    return false;
+  }
   function rigLoad(name) {
     var w = whyNot('load'), k, h, lt, l0, id0, j, c0 = 0, off0 = S.off;
@@ -3655,5 +3668,5 @@
     k = rigKey(S.rigs);
     rigNow(S.ld).then(function (r) {
-      var l, ids, i, n = 0, at = -1, form, arg, tid, p, cur = [], hit = false, fb, once = {}, v;
+      var l, ids, i, n = 0, at = -1, form, arg, tid, p, cur = [], hit = false, fb;
       // the POST and what follows it (after the checks, and after the question when one was asked)
       function go() {
@@ -3734,10 +3747,5 @@
       if (fb) ids = null;
       // v0.27.1 (L1) every id (a non-empty string or a finite number) once in the list, compared as text
-      for (i = 0; ids && i < ids.length; i++) {
-        v = ids[i];
-        if (!(typeof v === 'string' ? v !== '' : typeof v === 'number' && isFinite(v))) continue;
-        if (once.hasOwnProperty('k' + String(v))) { S.busy = false; return ldSay('Rig 목록에 같은 ID가 둘이라 불러오기 막음 · 기기 탭 API 확인 보고서로'); }
-        once['k' + String(v)] = 1;
-      }
+      if (ldDuplicates(ids)) { S.busy = false; return ldSay('Rig 목록에 같은 ID가 둘이라 불러오기 막음 · 기기 탭 API 확인 보고서로'); }
       for (i = 0; ids && i < cur.length; i++) hit = hit || (r.loadedID != null && String(ids[cur[i]]) === String(r.loadedID));
       if (ids && cur.length && !hit) { S.busy = false; return ldSay('Rig 목록과 ID 순서가 맞지 않아 불러오기 막음'); }
@@ -3769,5 +3777,5 @@
           l2 = rigLists(r2);
           for (j = 0; l2 && j < l2.names.length; j++) if (l2.names[j] === name) { n2++; at2 = j; }
-          if (sameRig(r2, k) && sameRig(r2, r) && n2 === 1 && (form !== 'id' || at2 === at) && (tid === null || (l2.ids && String(l2.ids[at2]) === String(tid)))) return go();
+          if (sameRig(r2, k) && sameRig(r2, r) && n2 === 1 && !ldDuplicates(l2.ids) && (form !== 'id' || at2 === at) && (tid === null || (l2.ids && String(l2.ids[at2]) === String(tid)))) return go();
           S.busy = false;
           if (!sameRig(r2, k)) { S.stale = true; S.cur = null; drop(); }
@@ -4575,8 +4583,8 @@
   // through chainSet, as the run's last step) and 이대로 두기 (the mark alone goes, no request); the first 저장 or 새
   // 이름으로 저장 stops once on it and the next asks with it (GUARD.stop, GUARD.keep); the record of the page holds it
-  // (GUARD.note: the next page, Rig 불러오기); a save the device confirmed of that rig, or slot j read not empty on that
+  // (GUARD.note: the next page, Rig 불러오기); a save the device confirmed of that rig, or slot j read with the intended type on that
   // rig, clears it. 자리만 비우기 sets nothing (an empty slot is what it is for). Another 사이에 넣기 waits on it (gpPlan)
   var IN = { k: -1, dir: '', q: '', h: {}, li: false, left: null };
-  // the mark of the rig on screen while its slot j is read empty (null: none); slot j read with a block on that rig, in
+  // the mark of the rig on screen while its slot j is read empty (null: none); slot j read with the requested type on that rig, in
   // a read that worked, clears it. Reads only
   function gapLeft() {
@@ -4584,11 +4592,20 @@
     if (!l || !sameRig(S.rigs, l.rig)) return null;
     s = S.slots[l.j - 1];
-    if (!S.stale && s && !s.empty && !s.unknown) { IN.left = null; return null; }
+    if (!S.stale && s && !s.empty && !s.unknown && s.type === l.t) { IN.left = null; return null; }
     return l;
   }
   // '확인할 것': the mark, 빈 칸에 다시 넣기 and 이대로 두기 (not while its chain PUT is on the way)
+  function gpProblem(l) {
+    var s = S.slots[l.j - 1];
+    if (S.stale || !s || s.unknown) return l.j + '번 칸 상태 미확인 · 다시 읽기';
+    return s.empty ? '' : l.j + '번 칸 요청 ' + l.t + ' · 읽음 ' + s.name + ' · 현재 배치 확인';
+  }
   function gapLeftHtml() {
     var l = gapLeft();
+    var why;
     if (!l || l.go) return '';
+    why = gpProblem(l);
+    if (why) return '<div class="sec" id="frr-gl"><h3>사이에 넣기 · 확인 필요</h3><p class="hint">' + esc(why) + '</p>' +
+      (S.stale || !S.slots[l.j - 1] || S.slots[l.j - 1].unknown ? '' : '<button type="button" class="wide" data-a="gapkeep"' + (S.busy ? ' disabled' : '') + '>현재 배치 확인함 · 이대로 두기</button>') + '</div>';
     return '<div class="sec" id="frr-gl"><h3>사이에 넣기 <span>새 블록 안 들어감</span></h3><p class="hint">옮긴 블록 ' + l.n + '개는 새 자리에 있음 · ' + l.j + '번 칸은 비어 있음 · ' +
       esc(l.t) + ' 안 들어감</p><button type="button" class="wide" data-a="gapre" data-can="edit"' + (S.busy || !canDo('edit') ? ' disabled' : '') + '>빈 칸에 다시 넣기</button>' +
@@ -4600,5 +4617,16 @@
     l.go = true;
     status(l.j + '번 칸에 ' + l.t + ' 넣는 중');
-    return chainSet(l.j, l.idx, function (sl) { return !!sl && sl.empty; }, function () {
+    return chainSet(l.j, l.idx, function (sl, f) {
+      var why = '', i, a, b;
+      if (!MV.on) why = '확인 전 기능이 꺼져 있음';
+      else if (f.routing !== 'S') why = '직렬 경로 확인 불가';
+      else if (!sl || !sl.empty) why = '대상 칸이 비어 있는지 확인 필요';
+      for (i = 0; !why && i < l.ref.length; i++) {
+        a = l.ref[i]; b = f.sl[i];
+        if (!b || !((a.empty && b.empty) || sameBlk(a, b))) why = (i + 1) + '번 칸 배치 변경 또는 미확인';
+      }
+      if (why) throw { gap: '삽입 보류 · ' + why + ' · 현재 배치 확인' };
+      return true;
+    }, function () {
       l.go = false;
       gpIn(l, moved);
@@ -4615,4 +4643,5 @@
       return;
     }
+    if (gpProblem(l)) return status('새 블록 넣기 실패 · ' + gpProblem(l));
     status((moved ? '블록 ' + l.n + '개 옮김 · ' : '') + '새 블록 넣기 실패: ' + l.j + '번 칸에 ' + l.t + ' 안 들어감 (DSP 부족일 수 있음) · ' + l.j + '번 칸은 비어 있음 · 편집 탭 확인할 것에서 다시 넣기 또는 이대로 두기');
   }
@@ -4748,5 +4777,5 @@
       if (!c.ok) return say('대조가 맞지 않아 새 블록은 넣지 않음 · ' + j + '번 칸은 비어 있음 · 다시 읽기로 대조');
       Promise.resolve().then(function () {
-        var l = IN.left = { rig: m.rk, j: j, t: t, idx: idx, n: blks.length, seen: false, go: false };
+        var l = IN.left = { rig: m.rk, j: j, t: t, idx: idx, n: blks.length, seen: false, go: false, ref: S.slots.slice() };
         if (S.off !== m.off) return;
         if ((S.types || [])[idx] !== t) return status('블록 목록이 바뀌어 넣지 않음 · ' + j + '번 칸은 비어 있음 · 블록 넣기로');
@@ -4823,4 +4852,6 @@
     var l = gapLeft();
     if (!l || S.busy || !canWrite()) return todoDraw();
+    if (!MV.on) return status('확인 전 기능이 꺼져 있음 · 삽입 보류');
+    if (gpProblem(l)) return status(gpProblem(l));
     if ((S.types || [])[l.idx] !== l.t) return status('블록 목록이 바뀌어 넣지 않음 · 블록 넣기로');
     gpSet(l, false);
@@ -4832,5 +4863,5 @@
     IN.left = null;
     relock();
-    status('사이에 넣기 표식 지움 · ' + l.j + '번 칸은 빈 칸');
+    status('사이에 넣기 표식 지움 · ' + (gpProblem(l) ? '현재 배치 유지' : l.j + '번 칸은 빈 칸'));
   };
   // '확인할 것' ([T11] VIEW.editTop calls pendHtml): the mark after a stopped move's
@@ -4842,4 +4873,5 @@
       if (r) return r;
       l = gapLeft();
+      if (l && gpProblem(l)) return '저장 안 함 · ' + gpProblem(l);
       if (!l || l.seen) return '';
       l.seen = true;
@@ -4856,5 +4888,5 @@
   GUARD.note = (function (f) {
     return function () {
-      var r = f ? f() : '', l = gapLeft(), w = l ? '사이에 넣기: 새 블록 안 들어감 (' + l.j + '번 칸)' : '';
+      var r = f ? f() : '', l = gapLeft(), w = l ? (gpProblem(l) || '사이에 넣기: 새 블록 안 들어감 (' + l.j + '번 칸)') : '';
       return r && w ? r + ' · ' + w : r || w;
     };
@@ -5040,4 +5072,10 @@
     // id: how the two blocks were told apart after the chain PUT ('fs' the unit's scene names, 'val' their values, 'same' not)
     m = { name: name, rk: rigKey(S.rigs), off: S.off, lost: drop(), step: '읽기', sent: false, ing: '하나 더 넣는 중', op: null, n: n, typ: typ, N: N, O: O, off1: false, v0: false, v1: false, s1: false, id: '' };
+    function verifyCopy() {
+      return dpChk(m, cp.path, function (v) {
+        var bad = dpDiff(N, N.keys, v);
+        return bad.length ? '복제값 변경 (' + bad.join(', ') + ') · 원래 블록은 그대로 둠' : '';
+      });
+    }
     S.busy = true;
     S.job = '하나 더';
@@ -5046,9 +5084,7 @@
     settled(10000).then(function () {
       mvPin(m);
-      return Promise.all([valuesOf(s), api.get(CHAIN)]);
-    }).then(function (r) {
-      var rt = r[1] && typeof r[1] === 'object' ? r[1].Routing : undefined;
-      src = r[0];
-      if (rt !== 'S') throw sayErr('경로(Routing)가 직렬 S로 읽히지 않음 (' + (rt == null ? '값 없음' : rt) + ')');
+      return valuesOf(s);
+    }).then(function (values) {
+      src = values;
       // v0.27.1 (C4): the copy is kept off while its values go; a block without its on/off key cannot be (0 writes)
       if (!dpOn(src.meta) || typeof src.v.On !== 'boolean') throw sayErr('켜짐 키(On)가 없는 블록이라 하나 더 넣지 않음 · 새 블록을 꺼 둘 수 없음');
@@ -5057,4 +5093,6 @@
     }).then(function (f) {
       var sl = f.sl, c = scenesOf(f.fs, sl), l, i, y, op;
+      // Reuse the chain read by fresh. Check it again at the write in mvChain.
+      if (f.routing !== 'S') throw sayErr('경로(Routing)가 직렬 S로 읽히지 않음 (' + (f.routing == null ? '값 없음' : f.routing) + ')');
       if (!sameBlk(sl[n - 1], s) || !(sl[n] && sl[n].empty)) throw mvErr('slot');
       if (dpCount(typ, sl) !== 1) throw sayErr('같은 종류 블록이 이미 둘 이상 · 셋째 이름을 몰라 하나 더 넣지 않음');
@@ -5132,11 +5170,19 @@
         mvSay(m);
         // a preset recall, a two-state scene or a 그대로 on the original set on the unit meanwhile stops it
-        return dpKey(m, k, n + 1, typ, N.st[k], function (f, c) { return dpScene(c, f.fs, n); });
+        return (k === pick ? verifyCopy() : Promise.resolve()).then(function () {
+          return dpKey(m, k, n + 1, typ, N.st[k], function (f, c) { return dpScene(c, f.fs, n); });
+        });
       });
+    }).then(function () {
+      if (!pick) return;
+      // the original goes off in the scene picked only while the copy's scene states read as sent
+      // A device-side edit can land during the scene writes. Keep the original active on mismatch.
+      m.step = '원본을 끄기 전 복제값 확인';
+      mvSay(m);
+      return verifyCopy();
     }).then(function () {
       if (!pick) return;
       m.step = 'Scene 상태 (' + sceneOf(pick) + ' ' + n + '번 칸 원래 블록 끔)';
       mvSay(m);
-      // the original goes off in the scene picked only while the copy's scene states read as sent
       return dpKey(m, pick, n, typ, 2, function (f, c) {
         var w = dpScene(c, f.fs, n), k, v;
@@ -5218,4 +5264,5 @@
       var c = scenesOf(f.fs, f.sl), x = c && sceneBy(sc, c), s = f.sl[slot - 1], body = {}, k, w;
       if (!c || !c.ok || !x || x.two || !s || s.empty || s.type !== typ) throw mvErr('slot');
+      if (f.routing !== 'S') throw sayErr('직렬 경로 확인 불가 · Scene 변경 중단');
       if ((w = check(f, c))) throw sayErr(w);
       keep(f.sl);
```
