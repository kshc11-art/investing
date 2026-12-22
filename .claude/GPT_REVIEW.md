# Flex Rig · GPT 검토 v0.9.0 | 2026-12-22 KST | v0.27.1 main #57 23c5577
- 진행 | v0.27.2에 C9(2)·I9·R9·S9 완료 · v0.28.0에 U9 2줄과 U3 완료 (탭 홈·배우기·설계·연습·기기, 주소 그대로, 홈 두 카드, #remote 절 화면, 검색어 유지, Scene 창 상자는 보이는 것만·요청 그대로) · 'A3 배정 완료·지금 켜짐·기기 저장 확인' 구분과 기기 Gain·내 청감 구분은 다음 판 후보 · 종료 경고 보류 · 환경·페달 기록 보류 유지.
- 사용자 요청 | 최신 병합본 기능별 오류 점검과 고도화. 한 앱처럼 이동, 실제·설계·가상·매뉴얼 구분, Scene 음량과 페달 개선.
- 먼저 | 복제 두 칸 C9와 일반·새 이름 저장 I9 → 현재 Rig ID R9 → 검색 S9 → 안내 U9. TST 한정·실험 기본 끔 유지.
- 근거 | 원본 빌드 일치·비브라우저 106·Chromium 분할 5,454 통과. 아래는 추가 모의 시험 35조건 및 검색. 실물·Safari 미확인.
- 읽기 | 리모컨 10~15행 / 검색·UX 17~20행 / 시험·패치 22~26행. 부록의 코드는 읽지 않고 추출 가능.
- 제안 | 먼저 tests/test_web.py에 반례 추가. 선택 패치 v0.2.1은 #57의 두 소스 기준. 새 커밋과 이미 해결된 항목 확인 후 필요한 부분만 반영.
- 관리 | 진행 한 줄만 갱신. 이 파일 하나만 교체. 이전 근거 git show 23c5577:.claude/GPT_REVIEW.md. 검토용 새 파일·브랜치 불필요.

## 리모컨 | web/flexrig.user.js
C9 · 5239~5259, 5324 dpKey. w45_dup TST-YOU 8번 Graphic EQ → 9번 A3. 세 번째 FS PUT 후 마지막 복제값 GET은 정상, 다음 Chain GET에서 9번만 빈 칸. 기존 9 PUT, Scene3_7_Mode=2로 8번을 끔. 수정 사본은 8 PUT에서 멈춤. 각 Scene 쓰기 전 원본·복제 두 칸과 개수·단일 Scene 구성 동시 검사.
C9 · 삽입한 칸이 사라진 채 중단하면 dupStop이 ‘바뀐 것 없음’으로 빠질 수 있음. 이미 쓴 내용과 첫 저장 보류를 MV.diff에 유지. 별도 H-43은 현재 Scene과 함께 On=true 시 성공 문구와 최종 On 다름·첫 저장 보류가 함께 뜸. W46 dup p에 종료 문구·저장 검사 추가. 실기 전 On 검사 일괄 해제 금지 권고.
I9 · 1765·1823. w46_ins rigset, 9번 Tri Fuzz 실패 → 첫 저장 멈춤 → 다음 확인창에서 9번을 2(Para EQ 2)로 바꿔 승인. ‘빈 칸’ 확인하고 EQ가 저장됨. 새 이름도 같음. 미결 삽입이 있을 때 확인 당시 배치와 최종 fresh 대조. 변경·키 누락·옆 칸 변경 POST 0, 유지 1, 취소 0.
R9 · 3779. w45_load YOU dirty → LEMON. 묻는 동안 RigIds·AllRigIds의 현재 행과 다른 행 ID만 맞바꿈. 처음부터 어긋나면 0인데 나중이면 POST 1. ID 방식의 현재 행 대응 재검사. 함께 이동한 이름·ID 쌍은 정상. 이번에는 다른 곡이 열린 사례 아님.
경계 · 쓰기 후 자동 역쓰기 없음. 새 기능 추가 전에 이미 보낸 명령, 보류한 명령, 실제로 다시 읽은 두 칸을 구분.

## 검색·UX | web/app.js
S9 · 5727 sNeed. 최근 YOU → ‘레몬의 씬 음량’, ‘LEMON: A3 음량’, ‘Map of the Problematique에서 A3 음량’이 YOU로 감. ‘A3 볼륨페달’은 페달 절 우선 제안. 10표기×10문장×최근 2개에서 곡 일치 162→200, 곡과 절 일치 122→200. ‘블록 복사’도 연결. 검색은 이동만.
U9 · 8000 V.remote. 설치·연결·교환·복제 첫 결과 모두 #remote 상단. 320×568에서 설정 y1123, 자리 바꾸기 y3000, 하나 더 y3275. 작업별 절로 이동. ‘사용법 읽기’와 ‘기기 조작 열기’ 분리. 320·390px에서 첫 동작 노출, 뒤로 가기 시 검색어 유지.
U9 · 홈의 최근 설계와 실제 Rig 구분. 390×844에서 Scene 창 543px에 내용 1840px. 선택한 두 칸과 적용 범위부터. 기기 Gain·내 청감 구분. 홈·배우기·설계·연습·기기와 리모컨 네 탭 유지.

## 시험 및 선택 패치
W46 ins 14255. 중간 문구 END를 기다릴 때 최종 실패가 이미 보이면 re.search(END, look()) or chk()로 종료하는 실험에서 45건 유지. 본문 25 첫 제목 버전, latest.txt 종료 경고, 사용자 스크립트 해시도 점검.
아래 한 줄은 적용 여부만 검사. 반영 시 같은 파이프에서 --check를 빼고 실행 후 python tools/build.py 및 전체 시험. 앱·문서 버전은 별도 갱신.

    sed -n '/^```diff$/,/^```$/p' .claude/GPT_REVIEW.md | sed '1d;$d' | git apply --check -
<!-- 선택 부록 v0.2.1. 검토 후 이 줄부터 끝만 제거 가능. -->
```diff
diff --git a/web/app.js b/web/app.js
--- a/web/app.js
+++ b/web/app.js
@@ -5714,5 +5714,5 @@
       // ('이펙터 복제' found nothing, '블록 하나 더' a check item)
       rem: ['리모컨', '리모콘', 'remote'], ins: ['설치', 'install', '깔기', '깔아'], blk: ['이펙터', '이펙트', '블록', 'effect', 'block'],
-      dup: ['복제', '하나 더', 'duplicate'] },
+      dup: ['복제', '복사', '하나 더', 'duplicate'] },
     rows: [
       [[['scn', 'vol'], ['ab', 'vol'], ['snd', 'vol']], ['음량 맞추기 · 최근 곡 ', 'Scene별 음량 목표와 실측 · 매뉴얼의 설계값', 'level'], '#diag--trouble--P-05'],
@@ -5727,4 +5727,7 @@
   function sNeed(terms, nq) {
     var has = {}, ab = {}, r = homeRig(), out = [], ws = [], songs = [];
+    // Only the task shortcut uses this spelling. Keep the source terms for ordinary search.
+    nq = nq.replace(/[：:·/／,，]/g, ' ').replace(/(볼륨|음량)페달/g, '$1 페달');
+    terms = sTerms(nq);
     terms.forEach(function (t) {
       var s = sStrip(t), u = t.replace(/[.,!?()[\]]/g, '');
@@ -5736,5 +5739,5 @@
       // v0.27.1 (GPT review v0.8.0 S): what a word can name a song by: the word whole, without its particle or a stop
       // ('LEMON에서', 'annie.'), and their synonyms ('레몬')
-      ws = ws.concat(sAlts(t), sAlts(s), sAlts(u), sAlts(sStrip(u)));
+      ws = ws.concat(sAlts(t), sAlts(s), sAlts(u), sAlts(sStrip(u)), sAlts(u.replace(/(의|이랑|랑)$/, '')));
     });
     var n = Object.keys(ab).length;
@@ -5744,7 +5747,16 @@
     // title of several words ('Master Rig D') as whole words of the query
     var line = ' ' + nq.replace(/[.,!?()[\]]/g, ' ').replace(/\s+/g, ' ') + ' ';
+    function titleIn(ti) {
+      var i = line.indexOf(' ' + ti), end;
+      while (i >= 0) {
+        end = i + ti.length + 1;
+        if (/^(의|이랑|랑|에서|은|는|을|를|에|와|과|도|만)? /.test(line.slice(end))) return true;
+        i = line.indexOf(' ' + ti, i + 1);
+      }
+      return false;
+    }
     D.rigs.forEach(function (x) {
       var id = sNorm(x.id, true), ti = sNorm(x.title, true).replace(/[.,!?()[\]]/g, ' ').replace(/\s+/g, ' ').trim();
-      if (ws.indexOf(id) >= 0 || (ti && (ti.indexOf(' ') < 0 ? ws.indexOf(ti) >= 0 : line.indexOf(' ' + ti + ' ') >= 0))) songs.push(x);
+      if (ws.indexOf(id) >= 0 || (ti && (ti.indexOf(' ') < 0 ? ws.indexOf(ti) >= 0 : titleIn(ti)))) songs.push(x);
     });
     SINT.rows.forEach(function (x) {
@@ -5765,4 +5777,8 @@
       });
     });
+    if (has.ped && has.vol) {
+      var pedal = function (z) { return /--pedal$/.test(z.go); };
+      out = out.filter(pedal).concat(out.filter(function (z) { return !pedal(z); }));
+    }
     return out;
   }
diff --git a/web/flexrig.user.js b/web/flexrig.user.js
--- a/web/flexrig.user.js
+++ b/web/flexrig.user.js
@@ -1763,8 +1763,29 @@
   // on a TST rig: make a new TST rig from the values now (values first, then saveRigAs); the open rig is not written. A
   // value not confirmed stops it as it stops 저장 (R11), before the name is asked
+  // When an insertion is pending, the confirmation describes a specific chain.
+  // Read the chain and then the active Rig again. An ordinary save keeps its original gate.
+  function saveGate(k, slots, off) {
+    if (S.off !== off) throw offErr();
+    if (!slots) return gate();
+    return fresh(k.loadedName, false).then(function (f) {
+      var i, a, b;
+      if (S.off !== off) throw offErr();
+      for (i = 0; i < slots.length; i++) {
+        a = slots[i];
+        b = f.sl[i];
+        if (a && b && ((a.empty && b.empty) || sameBlk(a, b))) continue;
+        if (IN.left) IN.left.seen = false;
+        S.stale = true;
+        S.gateAt = 0;
+        relock();
+        throw sayErr('저장 안 함 · ' + (i + 1) + '번 칸이 확인한 배치와 다르거나 읽히지 않음 · 다시 읽기');
+      }
+    });
+  }
   function saveAs() {
     var r = S.rigs || {}, fk = rigKey(r), from = r.loadedName, list = rigList(r), t, v, sent = false, u, off0;
     if (S.busy || !canDo('saveas')) return;
     if ((u = ucStop() || guardStop())) return status(u);
+    var gapSnapshot = gapLeft() ? S.slots.slice() : null;
     t = window.prompt('새 이름 (TST- 뒤 영문·숫자 20자까지) · 지금 값으로 새 TST Rig를 만듦' + ucKeep() + guardKeep(), tstName(String(from).replace(/^(TST-.+?)-\d{1,2}$/, '$1'), list) || '');
     if (t === null) return;
@@ -1776,5 +1797,6 @@
     off0 = S.off;
     // v0.27.1 final review: 리모컨 닫기 while the values still on the way are settling: gate takes S.off only after them
-    settled(10000, S.wf).then(function () { if (S.off !== off0) throw offErr(); return gate(); }).then(function () {
+    settled(10000, S.wf).then(function () { return saveGate(fk, gapSnapshot, off0); }).then(function () {
+      if (S.off !== off0) throw offErr();
       var x;
       if (!sameRig(S.rigs, fk)) { x = new Error('other'); x.status = -1; throw x; }
@@ -1825,4 +1847,5 @@
     if (S.busy || !canDo('save')) return;
     if ((u = ucStop() || guardStop())) return status(u);
+    var gapSnapshot = gapLeft() ? S.slots.slice() : null;
     if (!window.confirm("지금 Rig '" + name + "'를 기기에 저장" + ucKeep() + guardKeep())) return;
     S.busy = true;
@@ -1830,5 +1853,6 @@
     off0 = S.off;
     // v0.27.1 final review: 리모컨 닫기 while the values still on the way are settling: gate takes S.off only after them
-    settled(10000, S.wf).then(function () { if (S.off !== off0) throw offErr(); return gate(); }).then(function () {
+    settled(10000, S.wf).then(function () { return saveGate(k, gapSnapshot, off0); }).then(function () {
+      if (S.off !== off0) throw offErr();
       // a read during the wait may show another TST rig, or another rig of the same name: save only the one confirmed
       if (!sameRig(S.rigs, k)) { var x = new Error('other'); x.status = -1; throw x; }
@@ -3786,4 +3810,10 @@
           if (sameRig(r2, k) && sameRig(r2, r) && n2 === 1 && (form !== 'id' || at2 === at) && (tid === null || (l2.ids && String(l2.ids[at2]) === String(tid)))) {
             // v0.27.1b (R) a press that uses the ids: every id once in this list too
+            if (form === 'id' && (r2.loadedID == null || r2.loadedID === '' || (cur.length &&
+                !l2.names.some(function (nm, i) { return nm === r.loadedName && l2.ids && String(l2.ids[i]) === String(r.loadedID); })))) {
+              S.busy = false;
+              load('물음 사이에 현재 Rig와 ID 대응이 달라짐 · 불러오기 안 보냄 · 다시 읽음');
+              return;
+            }
             if (!ids || !ldDouble(l2.ids)) return go();
             S.busy = false;
@@ -5327,4 +5357,10 @@
       var c = scenesOf(f.fs, f.sl), x = c && sceneBy(sc, c), s = f.sl[slot - 1], body = {}, k, w;
       if (!c || !c.ok || !x || x.two || !s || s.empty || s.type !== typ) throw mvErr('slot');
+      // A valid scene map can skip an empty slot. Both EQs must still exist for a handover.
+      var a = f.sl[m.n - 1], b = f.sl[m.n], one = dpOne(c);
+      if (!a || !b || a.type !== typ || b.type !== typ || a.name !== typ || b.name !== typ + ' 2' ||
+          dpCount(typ, f.sl) !== 2) throw mvErr('slot');
+      if (one.length !== Object.keys(m.N.st).length ||
+          one.some(function (y) { return !m.N.st.hasOwnProperty(y.n); })) throw sayErr('Scene 구성이 바뀜 · 하나 더 중단');
       if ((w = check(f, c))) throw sayErr(w);
       // v0.27.1b (C) the Routing of this read
@@ -5362,4 +5398,9 @@
         if (x) t += ' · ' + x;
         MV.diff = { rig: m.rk, words: '하나 더 멈춤 (' + step + ')' + (x ? ' · ' + x : ''), seen: false, blks: m.O ? [N, m.O] : [N], dp: m.pick ? { n: n, typ: m.typ, pick: m.pick } : null };
+      } else if (here && N.sent && (m.off1 || m.v0 || m.v1)) {
+        // The slot can disappear after successful writes. Retain the first-save guard in this case too.
+        x = (n + 1) + '번 칸 배치 변경 · 일부 반영됨 · 체인과 Scene 표 확인';
+        t += ' · ' + x;
+        MV.diff = { rig: m.rk, words: '하나 더 멈춤 · ' + x, seen: false, blks: m.O ? [N, m.O] : [N] };
       } else if (!here && N.sent) t += ' · ' + rn + '의 ' + (n + 1) + '번 칸에 새 블록이 남았을 수 있음 · 저장 전이라 기기에서 ' + rn + ' Rig를 다시 부르면 처음 상태';
       else t += ' · 바뀐 것 없음';
```
