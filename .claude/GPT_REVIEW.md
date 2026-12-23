# Flex Rig · GPT 검토 v0.10.0 | 2026-12-22 KST | v0.28.0 main #59 9f67070
- 진행 | v0.31.0까지 이월 없음 (U10의 '사용법 · 기기에 안 보냄' 줄은 사용자 결정으로 표시 한 낱말로 바뀜) · v0.29.0에 A10 · B10 · U10 완료 (A10: 첫 쓰기 전 기존 읽기와 대조, 읽기 0 추가, 멈추기만 · B10: 적힌 대로는 재현 안 됨 27/27, 복원 순서에 기댄 것이라 고침 · U10: 자리 바꾸기·하나 더 자기 화면, 검색, #diag--env, Scene 배정과 지금 구분) · 종료 경고 원인 찾아 없앰 · 환경·페달 기록 보류 유지.
- 사용자 요청 | 기능 단위 오류 점검, 리모컨까지 한 앱처럼 이동, 실제 조작과 설명·가상·설계 구분, 합주 음량·페달 개선. 파일과 브랜치 누적 최소화.
- A10 높음 | Scene 확인 중 A1 CLEAN이 SOLO로 바뀌어도 이전 이름으로 성공 표시. 모의 교환 PUT 10, 복사 5, 전체 8. 첫 쓰기 전 대상 재검사.
- B10 중간 | #find 직접 진입 → 리모컨 설치 → 아래 문서 → 뒤로. 검색어만 남고 맨 위로. 자동 클릭의 18px 이동도 별도 정정.
- U10 | 복제·교환 본문에 ‘사용법 · 기기에 안 보냄’ 유지. Scene 배정과 지금 상태·저장 구분. 종료 경고, 환경·페달 기록은 보류 유지.
- 검증 | 빌드 일치, 비브라우저 106/106, 원본 Chromium 분할 5,997/5,998. 사본 A10·B10 적용 후 W47 325/325(신규 3 포함). 실물·Safari 미확인.
- 읽기 | 해당 절만 읽고 필요 시 맨 아래 diff v0.3.1을 추출. 제품 미적용. 다음 검토도 이 경로만 교체.

## A10 · Scene 복사·교환의 승인 범위

- web/flexrig.user.js의 sceneCopy·sceneSwap → sceneBatch → fresh. TST-YOU A3 LEAD에서 A1 CLEAN 대상 확인창을 띄운 동안 모의 기기 UserFootSwitchText1을 SOLO로 교체하고 확인. 표시된 이름은 이전 값인데 새 대상 상태로 실행된다. 다른 예로 복사 직전 Scene1_2_Mode를 0으로 바꾸면 1로 덮인다. POST는 없었다. #59에서 새로 생긴 결함인지는 판단하지 않았다.
- cpOn 때 대상 번호·이름·상태 수 구분·기준 칸·14칸 모드와 프리셋·앰프 A/B를 보관하고 첫 쓰기 전 기존 fresh와 대조. 다르면 보내지 않고 다시 읽은 후 사용자가 재선택. 전체 복사는 참여 구성이 달라지면 일괄 중단하는 제안이다. 원래부터 두 상태인 Scene 건너뛰기는 유지. 전송 도중 동시 변경까지 잠그지는 못한다.
- 검수 22조건 중 변경 10조건에서 보낸 PUT 합계 68→0. 정상 교환·복사·전체의 쓰기 본문과 순서, 취소 0, 무관한 A2 이름 변경 시 A3↔A1 동작 유지. TST 한정·실험 기본 끔 유지.

## B10 · 찾기 목록 복귀

- web/app.js의 route 마지막 scrollTo(0,0). 새 페이지 #find에서 ‘리모컨 설치’ 입력 → 3500px 부근 #doc--25 → 뒤로. Chromium 자동 복원 12회 모두 0으로 끝남. 반면 앱 안에서 첫 결과를 열었다가 돌아온 뒤의 19회는 클릭 위치 유지. W47F h는 Playwright가 3500→3482로 이동한 뒤 클릭하는 경우도 있어 클릭 순간 기준 ±2px로 변경.
- 검색어 자체를 history에 중복 저장하지 않고 항목에 위치와 표식만 기록. 입력 변경 시 표식 무효화. 수정 사본은 직접 진입 자동 12회와 수동 복원 설정 대조 4회 모두 성공. 다른 진입·탭·새 검색은 맨 위 유지 확인 필요.

## U10 · 후속 UX와 시험

- #remote--dup, #remote--swap의 대상 문구는 320×568에 보인다. ‘설명 · 기기에 안 보냄’은 각각 화면 상단보다 1,641px, 1,178px 위다. 작업 제목과 안내를 같은 위치에 두고 기기 이동 버튼만 ‘리모컨 열기’로 구분. ‘장비상태’ 0건, ‘장비 상태’는 #diag지만 작은 화면에서 제목이 하단 탭 아래에 걸린다. 전용 앵커와 붙여쓰기 지원. ‘리모컨 매일 쓰기’와 ‘Userscripts 설치’도 해당 절 우선.
- 네이티브 확인창 직전 DOM에는 범위 상자가 있으나 22회 모두 상자가 있는 동안 프레임 콜백 0회. 실제 가시성 미확인. 확인문 자체에 양쪽 이름·제외 대상·저장 범위를 유지하고 Safari 확인 전에는 상자가 먼저 보인다고 단정하지 말 것.
- 한 앱 경험은 같은 곡으로 복귀부터. 최신 설계·기기에서 읽은 Rig·가상 실습을 분리. A3 배정 / 현재 켜짐 / 저장 후 재확인 분리. 기기 Gain과 청감 기록 분리. 새 버전 적용 시 빌드 산출물·배포 버전 갱신, 전체 시험, 실기 확인은 별도.
- tests/results/latest.txt와 재실행에서 종료 시 pending task 경고가 관측됨. mock route 처리가 끝난 뒤 context 종료 및 경고 0회 확인.

## 수정 제안 v0.3.1 · 선택 적용

저장소 루트에서 아래 명령으로 검증 후 같은 명령의 --check만 제거해 사본에 적용. python tools/build.py 실행 후 --check와 tests/run_tests.py 재검증. 제품 버전 변경과 배포는 포함하지 않았다.

    sed -n '/^```diff$/,/^```$/p' .claude/GPT_REVIEW.md | sed '1d;$d' | git apply --check -

```diff
--- a/web/app.js
+++ b/web/app.js
@@ -8235,5 +8235,7 @@
       if (el) { el.scrollIntoView(); return; }
     }
-    window.scrollTo(0, 0);
+    // History may restore before hashchange. Keep only this query's marker and Y in the entry.
+    var pos = name === 'find' && history.state && history.state.flexFind;
+    window.scrollTo(0, pos && pos.tag === UI.findTag ? pos.y : 0);
   }
   // Segmented bars wider than the screen get a soft edge on the side where more options continue (v0.5.0).
@@ -8269,4 +8271,10 @@
     if (!a || e.defaultPrevented) return;
     e.preventDefault();
+    if (location.hash === '#find' && a.getAttribute('href') !== '#find') {
+      if (!UI.findTag) UI.findTag = Date.now();
+      try {
+        history.replaceState(Object.assign({}, history.state, { flexFind: { tag: UI.findTag, y: window.scrollY } }), '');
+      } catch (ignore) { /* navigation still works if history writes are unavailable */ }
+    }
     UI.docAnchor = a.getAttribute('data-a') || '';
     if (a.hasAttribute('data-q')) UI.mq = a.getAttribute('data-q');
@@ -8375,4 +8383,5 @@
     var t = e.target, r = curRig();
     if (t.id === 'q') {
+      UI.findTag = 0;
       UI.q = t.value;
       try { sessionStorage.setItem('flexrig.find', t.value); } catch (x) { /* refused (a private tab): kept for this page only */ }
--- a/web/flexrig.user.js
+++ b/web/flexrig.user.js
@@ -2010,4 +2010,5 @@
   // swap keeps its own hold, SW.pend); a key read back as sent is no longer the question (hdOk)
   function sceneBatch(words, plan, opt) {
+    var confirmed = S.cpn;
     var name = S.rigs && S.rigs.loadedName, k0 = rigKey(S.rigs), ld0 = S.ld, off0 = S.off, sl0 = null, items = [], todo = [], skip = [], sent = 0, out = false, nope = 0, put = false;
     if (S.busy || !canWrite() || !S.scn || !S.scn.ok) return;
@@ -2057,4 +2058,5 @@
       if (!c || !c.ok) throw bad('scene');
       if (keep(f.sl)) throw bad('slot');
+      if (confirmed && confirmed.stamp !== cpStamp(f.fs, c, confirmed)) throw bad('scope');
       sl0 = f.sl;
       S.fs = f.fs;
@@ -2121,4 +2123,10 @@
       if (!opt.own) hdPut(k0, l);
       tail = opt.stop ? opt.stop({ sent: sent, todo: todo, items: items, put: put, e: e, rk: k0 }) || '' : '';
+      if (!sent && e && e.message === 'scope') {
+        load().then(function (ok) {
+          status('Scene 이름 또는 설정이 바뀌어 전송 안 함 · ' + (ok ? '다시 읽음 · 대상 확인 후 재시도' : '읽기 실패 · 다시 읽기'));
+        });
+        return;
+      }
       if (!sent && e && (e.message === 'slot' || e.message === 'scene')) {
         load().then(function (ok) { if (ok) status(words + ': ' + (e.message === 'slot' ? '칸이' : 'Scene 스위치가') + ' 바뀌어 쓰지 않음 · 다시 읽음'); });
@@ -2412,7 +2420,22 @@
   // stays in the sheet (the redraw takes the pressed button: the sheet holds it, and after 취소 the button again)
   S.cpn = null;
+  // Only the two selected scenes (all for a bulk copy). Preserve the states as shown at confirmation.
+  function cpStamp(fs, c, op) {
+    var rows = [c.base], i, j, x, row;
+    for (i = 0; i < c.list.length; i++) {
+      x = c.list[i];
+      if (op.b !== 'all' && x.n !== op.a && x.n !== op.b) continue;
+      row = [x.n, x.label, x.two, fs['SceneDoubleSwitch' + x.n]];
+      for (j = 0; j < 14; j++) {
+        row.push(fs['Scene' + x.n + '_' + (j + c.base) + '_Mode'], presetOf(fs, x.n, j + 1));
+      }
+      rows.push(row);
+    }
+    return JSON.stringify(rows);
+  }
   function cpOn(kind, a, b) {
     var t = root && root.activeElement, mine = !!(el.sh && el.sh.contains && (!t || el.sh.contains(t))), k = t && t.getAttribute && t.getAttribute('data-a'), v = t && t.getAttribute && t.getAttribute('data-v');
     S.cpn = { kind: kind, a: a, b: b, top: el.sh ? el.sh.scrollTop : 0, f: k && v && /^\w+$/.test(k) && /^\w+$/.test(v) ? '[data-a="' + k + '"][data-v="' + v + '"]' : '' };
+    S.cpn.stamp = cpStamp(S.fs, S.scn, S.cpn);
     drawScene();
     if (!el.sh) return;
--- a/tests/test_web.py
+++ b/tests/test_web.py
@@ -19363,4 +19363,21 @@
         return [(m, p.rsplit("/", 1)[1], b) for m, p, b in log]
 
+    # Change on the other controller after the sheet was drawn, before the batch's fresh read.
+    for case, field, value in (("swap", "UserFootSwitchText1", "SOLO"), ("copy", "Scene1_2_Mode", 0),
+                               ("all", "SceneDoubleSwitch3", 1)):
+        a, v = CASE[case][:2]
+        st = dev_you()
+        ctx, page, errs = opened(st)
+        sheet(page, st)
+        n0 = len(st["log"])
+        st["fs"]["props"][field] = value
+        page.locator("#frr-pn [data-a='%s'][data-v='%s']" % (a, v)).click()
+        stopped = until(page, lambda: "Scene 이름 또는 설정이 바뀌어 전송 안 함" in lastl(page), 75)
+        quiet(page, st)
+        ok(stopped and not errs and len(page.evaluate("window.__cf")) == 1
+           and not any(m in ("PUT", "POST") for m, _, _ in st["log"][n0:])
+           and not page.evaluate("window.__box().n"), "W47 scene stale %s: reload without writes" % case)
+        ctx.close()
+
     # ================================================================ a) b) c) d) e) and the GUARD, one page per case
     for key in ("swap", "copy", "all"):
@@ -20937,5 +20954,7 @@
     a = p.evaluate("""() => { const t = Math.max(0, document.querySelector('.hdr').getBoundingClientRect().bottom), b = document.querySelector('nav.tabs').getBoundingClientRect().top;
         const l = Array.from(document.querySelectorAll('#view a[href^="#"]')).filter(x => { const q = x.getBoundingClientRect(); return q.top > t + 4 && q.bottom < b - 4; })[0];
-        if (!l) return null; l.setAttribute('data-w47', '1'); return l.getAttribute('href'); }""")
+        if (!l) return null; l.setAttribute('data-w47', '1');
+        l.addEventListener('click', () => { window.__w47ClickY = scrollY; }, {capture: true, once: true});
+        return l.getAttribute('href'); }""")
     if a:
         p.locator("[data-w47]").first.click()
@@ -20944,5 +20963,7 @@
         p.wait_for_timeout(400)
     y1 = p.evaluate("() => scrollY")
-    ok(a and y0 >= 3000 and abs(y1 - y0) <= 2 and q_now(p) == "리모컨 설치", "W47F h) GUARD a row at scroll %d (%r) comes back at %d" % (y0, a, y1))
+    clicked = p.evaluate("window.__w47ClickY")
+    ok(a and y0 >= 3000 and clicked is not None and clicked >= 3000 and abs(y1 - clicked) <= 2 and q_now(p) == "리모컨 설치",
+       "W47F h) GUARD scrolled to %d, clicked at %r (%r), returned at %d" % (y0, clicked, a, y1))
     # new: the manual left for another page and come back, or reloaded: the query and its rows again
     p.locator("#results li a").first.click()
```
