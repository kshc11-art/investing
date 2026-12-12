# Flex Rig · GPT 최신 검토 v0.4.0 | 2026-12-12 | 앱 v0.24.1 · PR #47 · 7de8a1c
- 진행 | 완료 v0.25.0: W38, T15, R10–16, V09–12, T11–14, A07, EQ(Scene 음량), UX 일부(홈 Scene 단추·문구·나침반·연결 안내·리모컨 지금/보는 중) | 보류: UX 첫 화면 재구성·기기 확인 칩 이동(v0.27.0), 환경별 음량 기록·페달 5점, 통합 읽기 전용 다리
- 사용자 목표 | 기능별 검증, 한 앱에서 리모컨 사용, 실제 조작·설계·가상·매뉴얼 구별, 합주 음량 개선.
- 먼저 | W38 시험 누락 복구 → YOU TAB 페달 안내 → 리모컨 저장 → 홈 A3와 연결 안내. 대상은 현재 요청에 맞춰 선택.
- 다음 | AI·악보·비교 검증 → 전용 EQ와 실측 → 탭 재편·통합 가능성 검증. 일정과 범위는 제안 단계.
- 근거 | 비브라우저 104/104. 독립 시험 52건 중 기존 32건과 대조군 3건 통과, 17건은 제안 기준과 차이. 실제 장비 미검증.
- 절 위치 | FIX 10–13, REMOTE 15–23, UX 25–31, INPUT 33–39, EQ 41–46, PLAN 48–53
- 부록 위치 | REPRO 55–59, W38 61–138, T15 140–159, MOCK 161–392

## FIX · 시험과 연주 안내

- W38. tests/test_web.py의 w38_review 두 정의(6817, 7899행) 중 뒤쪽만 바인딩된다. w38 내부와 main이 새 시험을 두 번 호출해 예전 Scene 시나리오 6묶음이 빠진다. 두 번째 정의와 main 직접 호출만 w38_save_review로 바꾸고 tools/build.py에서 최상위 시험 이름 중복을 검출한다. 브라우저별로 두 그룹이 각각 한 번 실행됐는지 기록한다. 임의 중복을 넣은 빌드는 실패해야 한다.
- T15. YOU의 96마디를 연 뒤 연주 구간 2번 ‘프리코러스’와 3번 ‘후렴 1’을 맞바꾼다. TAB에서 8→9마디 A1→A2가 ‘유지’, 16→17마디 A2→A2가 ‘FS2’로 뒤집힌다. web/app.js의 tpSceneLine에서 편집 목록 순서로 만든 nx.act 대신 현재·다음 악보 구간의 Scene으로 switchAct를 재계산한다. 기대값은 FS2, 유지 순이다. 무대용 연주 순서는 보존하고 LEMON의 m1~5 범위, Bank 전환 불가, 구간명 편집·복원도 확인한다.

## REMOTE · 저장·확인

대상은 web/flexrig.user.js의 pump, readBack, settled, save, saveAs, sameRig, canWrite, status이다. 모의 응답에서 확인한 동작과 제품 정책 제안을 구분한다.

- R10·R11. 값 전송이 실패한 뒤 블록 되읽기가 끝나기 전에 저장을 누르면 saveRig와 saveRigAs가 각각 호출된다. 저장을 누른 뒤 전송이 실패하는 기존 R08은 정상적으로 중단된다. S.wf 증분만 보면 직전 실패를 놓친다. 미해결 변경을 Rig·읽기 세대·슬롯·경로·키별로 추적한다. 확인 전 두 저장 요청은 모두 0회, 정상 대조군은 1회여야 한다.
- R12·R15. 실패 뒤 빈 객체가 오면 키를 못 읽어도 진행한다. 0.8을 요청한 뒤 0.1이 돌아와도 불일치 안내 없이 저장할 수 있다. 단위·곡선·최소 간격에 맞춰 비교하고 보낸 값과 읽은 값을 나란히 보여 준다. 값이 미확인이면 다시 읽기 또는 사용자의 명시적 선택을 기다린다. 자동 재전송하지 않는다.
- R13·R14. 저장 뒤 dirty=true에서 ‘저장함’과 ‘저장 안 한 변경’이 함께 뜬다. ID가 사라지면 현재 정책은 이름만 비교한다. 요청 전송·대상 확인·재호출 후 유지 확인을 구분한다. ID 미제공 정책과 실제 저장 뒤 ID 변화는 H-16으로 남긴다.
- R16. 14개 슬롯명이 있어도 블록 목록을 못 읽으면 ‘읽기만’ 표시 중 저장 요청이 가능하다. 복사·편집·저장 권한을 동작별로 한 곳에서 계산하고 버튼과 요청에 동일하게 적용한다.
- 원본 곡은 읽기 전용, 실기 쓰기는 확인된 TST 복사본에서만 한다. 다른 화면에서 동시에 기기를 변경하는 상황까지 방지했다고 단정하지 않는다.

## UX · 사용자가 보고 있는 것과 기기가 하는 일

- 홈에서 YOU A3 LEAD를 눌러도 새 화면에 A1 CLEAN이 선택됐다. V.home의 A1·A2·A3가 같은 목적지를 쓴다. 누른 Scene과 Bank를 curScene까지 전달한다. 설계 선택만으로 기기 전송은 0회다.
- 본 앱은 기기 상태를 읽지 못한다. ‘설계 → 리모컨 반영’은 ‘기기에서 현재 Rig 편집’으로 바꾸고 자동 전송되지 않음을 한 줄로 안내한다. ‘기기 확인 0/58’은 내 기기의 ‘실기 점검’으로 옮긴다.
- 첫 화면에는 최근 곡, 리모컨 열기, 연습 이어가기, 합주 음량 기록을 둔다. 주소 복사·설치 안내는 ‘연결이 안 돼요’ 안에 둔다. 404만으로 원인을 단정하지 않는다. 공식 편집기 접속 여부 → 사이트별 Userscripts 권한·실행 버전 순으로 분기한다. IP에서 공식 편집기가 열려도 현재 스크립트는 호스트명에서만 실행된다. 비iOS에는 나침반 안내를 숨긴다.
- 리모컨은 ‘현재 A2 / 선택 A3’를 함께 표시한다. 선택은 미리보기이고 ‘기기에서 A3 부르기’만 전환 요청을 보낸다. 원본이면 복사본 만들기, 복사본이면 변경 확인 후 저장을 주 동작으로 둔다. 저장 전·미확인·재호출 확인을 구분한다.
- 화면 출처는 기기에서 읽음, 직접 기록, 설계 파일, 가상 실습, 연주 안내, 파일 분석, 설명 중 해당하는 말로 표시한다. 매뉴얼 예시는 실제 단추처럼 꾸미지 않는다. 320·375·390px, 큰 글자, 하단 여백, 복사 거절을 확인한다.

## INPUT · 파일과 비교 검증

- V09–12. rigPlan과 tools/validate_rigdesign.py의 차이를 확인한다. io.input의 Input Gain 999가 그대로 직렬화된다(모의 시험 전용, 기기에 넣지 않음). 공식 범위가 없는 키는 수동 확인으로 분리한다. io.inputs 오타, default가 아닌 settings의 value 누락, 입력 Gain 1과 3 중복 저장을 각각 검증한다. 중복은 마지막 값만 채택하지 않는다.
- T11·T12. tpXmlFits는 MusicXML 선언과 본문 ID가 달라도 개수가 같으면 통과할 수 있다. 두 번째 파트의 마지막 마디만 빠져도 통과했다. 파트별 ID 대응과 마디를 검사한다. 최종 렌더 실패 여부는 별도 확인한다.
- T13·T14. tpCheck0와 tpTL에서 마디 시각 [700000, 700002]는 경고 없이 채택되고 [0, null]은 경고 없이 고정 템포가 된다. 음원 길이와 겹침·부분 누락을 확인하고 대체 이유를 알린다.
- A07. tcCand1에서 Doubler 없이 원곡 폭 0, 내 녹음 폭 7을 주면 ‘원곡이 넓음’이라고 잘못 안내한다. 비교 방향을 반전한 두 경우, 비슷함, 비교 제외를 모두 검사한다. 유지(-)인 블록의 켜짐을 추정하지 않는다.
- 기본 Rig 10개 생성 결과는 바깥 무작위 id를 제외하면 v0.24.0과 같다. YOU의 9번 BBD Delay Mode, Amp의 A·B 키, 페달 모드 등은 기기에서 대조한다. 형식 통과와 실기 확인은 별개다.

## EQ · 합주 실측과 조절 조건

- 모든 40개 Scene에서 기준 대비 음량과 직전 Scene과의 차이를 기록한다. 전용 Graphic EQ Gain 설계 후보는 해당 Scene만 O, 다른 모든 Scene이 X인 7개다. 모두 A3이며 YOU·ANNIE·ASSASSIN·CORE-ALT-LITE·CORE-ALT-LITE-6은 8번, HYSTERIA는 6번, MASTER-D는 9번이다. 이 명단은 시험 기대값이다. 기기 조절 허용 대상을 하드코딩하지 않는다.
- TST 복사본에서 기기와 선택 Scene 일치, 전체 Bank·슬롯·인스턴스, 전용 여부, dB 단위·곡선·범위가 확인될 때만 한 단계 조절한다. 유지·두 상태·관련 프리셋 재호출·외부 제어·공유 가능성이 있으면 보류한다. LEMON·LEMON-DT의 10번 Volume은 세 Scene이 공유한다. 공용 값 변경이나 블록 자동 삽입은 하지 않는다.
- YOU v0.5.1의 A1/A2/A3 목표는 0/+2/+3 dB다. 솔로 직전 A2→A3 목표 차이는 +1 dB다. LEAD+3 이름과 실제 설계 Gain 1을 구별한다. 기기에서 63~70→71~78→79마디 전환을 비교한다. 레벨만 과하면 8번 EQ Gain 한 단계, 질감도 과하면 앰프 앞 3번 Palace OD를 별도 비교하는 실험이다. 실제 출력 변화는 측정 전 미확인이다.
- REC.lvl의 Rig·Scene 한 칸 덮어쓰기를 환경별 이력으로 확장한다. 헤드폰·THR·합주실 리턴·PA, 기준 Scene, 측정 방법, 픽업, 페달 위치, 설계 버전, 시각을 구분한다. 이전 값은 환경 미상으로 보존한다. 0·25·50·75·100%의 발 위치, 표시값, 체감을 분리한다. 백업 왕복과 중복·삭제를 시험한다.

## PLAN · 통합과 검수

- 순서 제안은 v0.24.2 시험·저장·안내 보완, v0.25.0 리모컨과 합주 측정, v0.26.0 홈·내 기기·Rig·연습·도움말 정리다. 21 문서 6.1과 26 문서의 일정이 다르므로 승인 여부를 먼저 구별한다. 레슨·가상 실습과 기존 링크는 유지한다.
- 한 앱 통합은 화면 용어 통일 → 설계·실제 값 대조 → 별도 읽기 전용 시제품 순으로 검증한다. Safari 전환 없이 Rig·Scene·읽은 시각을 조회하고 권한 거부·앱 복귀·재연결·기기 전환을 시험한다. 주소를 연 것만으로 연결됨을 표시하지 않는다.
- H-16은 진입 경로별 실행, 버전·Rig 확인, 복사, 한 값 변경, 재호출 유지로 나눈다. H-41은 Scene 선택·부르기·편집, H-42는 발동작과 합주 음량을 확인한다. 기능표에는 사용자 목적, 출처, 쓰기 여부, 복구 방법, 실행 시험·실기 여부를 구분한다.
- 원 검토의 122개 기능 중 52행에 관찰·판정·설계를 갱신했고 70행은 개별 재검증하지 않았다. 저장소 자체 기록은 105/105, Chromium 3,817개 확인이다. 독립 검토에서는 전체 브라우저 묶음과 iPhone·실물 기기를 재시험하지 못했다.

## REPRO · 선택 검증

- 아래 코드는 기준 커밋용 검토 자료다. 사용 전에 해당 부분을 검토하고 별도 사본과 임시 경로를 쓴다. 본문·부록을 다음 검토에 누적하지 않는다.
- 각 부록에서 코드 블록 내부만 추출한다. 예를 들어 저장소 루트에서 `sed -n '164,391p' .claude/GPT_REVIEW.md`가 모의 시험 코드다. 임시 .cjs 파일로 저장한 뒤 Node로 실행할 때 저장소 경로를 첫 인수로 준다. 종료 코드와 별도로 REGRESSION과 SUMMARY.failed를 확인한다.
- 원본은 35/52, 선택 패치 2개를 함께 적용한 사본은 T15까지 36/52다. 나머지는 정책 검토를 포함한 16건이다. 변경 전후 비브라우저 104/104. 적용 검토 시 git apply --check, tools/build.py로 재생성, tests/run_tests.py와 실제 브라우저 시험이 필요하다.

## W38 · 선택 수정안 v0.1.0

```diff
--- a/tests/test_web.py
+++ b/tests/test_web.py
@@ -7896,7 +7896,7 @@
     ctx.close()


-def w38_review(browser, kw):
+def w38_save_review(browser, kw):
     """v0.24.1 final review of the remote: a value dropped while 저장 waits (닫기, or the slot's block changed on a read)
     keeps the save from going out; a read started before a save cannot reopen writing after the save's confirm read
     failed; an empty rig name reads as a read-only screen (a missing name is still a failed read). Mock device only."""
@@ -8578,7 +8578,7 @@
             w37_gpt3(browser, kw)
             w40_remote(browser, kw)
             w38_gpt3(browser, kw)
-            w38_review(browser, kw)
+            w38_save_review(browser, kw)
             w8(browser, name, shots)
             print("  %s: %d assertions" % (name, COUNT[0] - before))
             browser.close()
--- a/tools/build.py
+++ b/tools/build.py
@@ -29,6 +29,7 @@
        python3 tools/build.py --check    fail if any output is out of date (writes nothing)
 """
 import argparse
+import ast
 import glob
 import importlib.util
 import json
@@ -94,7 +95,8 @@
     D["gloss"] = jload("data", "param_glossary.json")
     D["midi"] = jload("data", "midi_cc.json")
     D["features"] = jload("data", "features.json")
-    D["testNames"] = test_names()
+    D["testNameErrors"] = []
+    D["testNames"] = test_names(D["testNameErrors"])
     D["validation"] = V.run(D["rigfiles"], ROOT)
     D["perform"], D["performErrors"] = build_perform(D)
     D["usedBy"] = {}
@@ -1317,6 +1319,7 @@
             if x.get("minFw") is not None and not re.match(r"^\d+\.\d+\.\d+$", str(x["minFw"])):
                 errors.append("tutorials.json %s: minFw %r must look like 5.1.0" % (t["id"], x["minFw"]))
     check_variants(D, errors)
+    errors.extend(D.get("testNameErrors", []))
     check_features(D, errors)


@@ -1329,12 +1332,23 @@
 TEST_NAME_RE = re.compile(r"^w\d\w*$")


-def test_names():
+def test_names(errors=None):
     """The top-level test functions of tests/test_web.py ("def w<digit>…(" at the start of a line): the names a
     feature row may cite. A helper nested inside a test (an indented "def pick(") or a top-level helper (ok, go,
     main) is not a test of its own."""
     p = rel("tests", "test_web.py")
-    return set(n for n in re.findall(r"^def (\w+)\(", readf(p), re.M) if TEST_NAME_RE.match(n)) if os.path.exists(p) else set()
+    if not os.path.exists(p):
+        return set()
+    seen = {}
+    for node in ast.parse(readf(p), filename=p).body:
+        if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) or not TEST_NAME_RE.match(node.name):
+            continue
+        if node.name in seen and errors is not None:
+            errors.append("tests/test_web.py: duplicate %s at lines %d and %d"
+                          % (node.name, seen[node.name], node.lineno))
+        else:
+            seen[node.name] = node.lineno
+    return set(seen)


 def json_kind(v):
```

## T15 · 선택 수정안 v0.1.0

```diff
--- a/web/app.js
+++ b/web/app.js
@@ -6156,8 +6156,12 @@
     if (k === undefined || k < 0) return '';
     var x = P.secs[k], j, nx = null, left = 0;
     for (j = mi + 1; j < P.map.length; j++) if (P.map[j] !== k && P.map[j] >= 0) { nx = P.secs[P.map[j]]; left = j - mi; break; }
+    // The TAB follows score order. The editable stage list may put different scenes next to each other.
+    var act = nx ? switchAct(RIG[TP.rig], x.scene, nx.scene) : null;
+    var cue = act == null ? 'Bank 전환 불가' : act;
+    if (nx && cue !== '유지' && cue.indexOf('→') < 0) cue += ' → ' + nx.scene;
     return '<span class="sc"><b>' + esc(x.scene) + '</b> <span class="mut">' + esc(x.name) + '</span></span>' +
-      (nx ? '<span class="nx">' + left + '마디 뒤 ' + esc(nx.name) + ' · ' + esc(/→/.test(nx.act) || /유지|그대로/.test(nx.act) ? nx.act : nx.act + ' → ' + nx.scene) + '</span>' : '<span class="nx">마지막 구간</span>');
+      (nx ? '<span class="nx">' + left + '마디 뒤 ' + esc(nx.name) + ' · ' + esc(cue) + '</span>' : '<span class="nx">마지막 구간</span>');
   }
   // ---- timeline strip: waveform of the song file (decoded once, kept), or the bars alone
   function tpWaveLoad() {
```

## MOCK · 독립 시험 52건 v0.4.0

```javascript
// Independent source-based verification for v0.24.1. Includes the v0.3.0 regression cases. No network or device I/O.
// Usage: node investing_review_counterexamples_v0.4.0.cjs /path/to/investing
// "observed" values are synthetic reproductions; NOT actual physical-device results.
const fs=require('fs'), vm=require('vm'), path=require('path');
const root=path.resolve(process.argv[2]||'.'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
const app=read('web/app.js'), remote=read('web/flexrig.user.js'), html=read('web/index.html');
function extract(src,n){
 const m=src.match(new RegExp('^  function '+n+'\\([^\\n]*?\\) \\{[^\\n]*$','m'));
 if(!m)throw Error('missing '+n);
 if(m[0].trimEnd().endsWith('}'))return m[0];
 return src.slice(m.index,src.indexOf('\n  }',m.index)+4);
}
const D=JSON.parse(html.match(/^window\.FLEX\s*=\s*(.+);\s*$/m)[1]);
let result=[];
function obs(id,goal,observed,pass){result.push({id,goal,observed,pass:!!pass});console.log(JSON.stringify(result.at(-1)));}
const ac=vm.createContext({D,RF:D.rigfile,console,window:{crypto:null}, btoa:s=>Buffer.from(s,'latin1').toString('base64'), REC:{env:{},ui:{},perf:{}},RIG:{},CHECK:{},ST:{},UI:{},TP:{},DV:{g:{fn:'On Press',fs2:'Looper',fs3:'Tuner',confirm:true,tuner0:false}},saveRec:()=>{},closeSheet:()=>{},route:()=>{},stamp:()=> '2026-12-11 00:00:00',TC:{st:1,res:{fa:{width:7},fb:{width:0},use:['stereo']}}});
const names=['isObj','str','blank','cleanRec','scenePos','actualFs','fsDiffers','switchAct','perfOf','dvLoadG','dvSaveG','keyOf','secWrite','tpPerf','tpSecs','tpTracks','tpCheck','tpCheck0','tpXmlFits','rfNorm','rfBlock','rfAscii','rfOpt','rfEntry','rfSceneBlob','rfJSON','rfUuid','rfNode','rfStr','rigPlan','tcCand1','tcVal','tcRange','tcUses','tcEqs','tcFd','tcCancel','tcCancels','tcDb','tcNum','homeRig','isSong','seenRig','hwItems','tpInfo','tpTL'];
vm.runInContext(app.slice(app.indexOf('  var RF_COL ='),app.indexOf('  function rfNorm'))+'\n'+app.match(/^  var F2 = .*$/m)[0]+'\n'+app.slice(app.indexOf('  var TCF ='),app.indexOf('  // a take whose sides cancel'))+'\n'+names.map(n=>extract(app,n)).join('\n'),ac);
console.log('VERSION',D.meta.version);
const r={id:'REVIEW',savedScene:'A1 CLEAN',footswitch:{function:'On Release',fs2Hold:'Bank A/B',fs3Hold:'Tuner'},scenes:[{name:'A1 CLEAN',bank:'A',pos:1},{name:'B1 LEAD',bank:'B',pos:1}],perform:{sections:[{name:'Verse',scene:'A1 CLEAN',sub:'1–1'},{name:'Solo',scene:'B1 LEAD',sub:'2–2'}]}};
const baseline=ac.switchAct(r,'A1 CLEAN','B1 LEAD');ac.dvSaveG();
obs('OLD-U01','가상 전역 설정과 연주 기준 분리',{before:baseline,after:ac.switchAct(r,'A1 CLEAN','B1 LEAD'),src:ac.actualFs(r).src},baseline===ac.switchAct(r,'A1 CLEAN','B1 LEAD'));
ac.REC.env.fsFn='On Press';obs('OLD-U01b','사용자 확인된 실제 설정 반영',{cue:ac.switchAct(r,'A1 CLEAN','B1 LEAD'),src:ac.actualFs(r).src},ac.switchAct(r,'A1 CLEAN','B1 LEAD')===null);ac.REC.env={};
ac.RIG.REVIEW=r;ac.TP.rig='REVIEW';ac.TP.data={tracks:{lead:[{measure:1,section:'Verse'},{measure:2,section:'Solo'}]}};
const first=ac.tpPerf();ac.REC.perf.REVIEW={s:[{name:'Edited Verse',scene:'A1 CLEAN',sub:'1–1'},{name:'Edited Solo',scene:'A1 CLEAN',sub:'2–2'}]};
const second=ac.tpPerf();obs('OLD-T04','수정된 cue 캐시 재계산',{sameObject:first===second,cached:second.secs[1].scene,current:ac.perfOf(r).sections[1].scene},first!==second&&second.secs[1].scene==='A1 CLEAN');
const bar={measure:1,events:[{duration_eighths:8,notes:[{string:1,fret:3}]}]};
const tab={tempo_bpm:[120],time_signature:[3.5,[4]],tuning_high_to_low_midi:[64,59,55,50,45,40,35.5,30],tracks:{lead:[bar]}};
const tabbad=[tab,{...tab,tempo_bpm:120},{...tab,tempo_bpm:120,time_signature:[4,4]}].map(x=>ac.tpCheck(x));
obs('OLD-T05','배열 BPM/분수 박자/8현 튜닝 거절',tabbad,tabbad.every(x=>!!x.err));
const trackdata={tempo_bpm:120,time_signature:[4,4],tracks:{lead:[bar],rhythm:[bar],extra:[bar]}};
let part=(id)=>'<part id="'+id+'"><measure number="1"><note><pitch><step>G</step><octave>4</octave></pitch></note></measure></part>';
let parts=(ids)=>'<part-list>'+ids.map(id=>'<score-part id="'+id+'"><part-name>'+id+'</part-name></score-part>').join('')+'</part-list>';
let xml='<score-partwise>'+parts(['lead','rhythm'])+part('lead')+part('rhythm')+'</score-partwise>';
let e=ac.tpXmlFits(xml,trackdata,'s_v0.1.0.json','s_v0.1.0.musicxml');obs('OLD-T06','파트 수 부족 차단',e,!!e);
let d={rig:'REVIEW',path:'Straight',tempo:{mode:'Current'},blocks:[{slot:1,block:'Amp',params:{Type:'65 Black SR'},control:'scene'}],scenes:{'A1 CLEAN':{'1':'-'}},savedScene:'A1 CLEAN'};
let p=ac.rigPlan(d);obs('OLD-V03','scene 제어 - 파일 차단',{file:!!p.file,errors:p.errors},!p.file);
d.blocks[0].params=[];d.scenes['A1 CLEAN']['1']='O';p=ac.rigPlan(d);obs('OLD-V04','params 배열 형식 오류',{file:!!p.file,errors:p.errors},!p.file);
// New functional boundary cases.
const good=()=>({rig:'REVIEW',path:'Straight',tempo:{mode:'Current'},blocks:[{slot:1,block:'Amp',params:{Type:'65 Black SR'},control:'scene'}],scenes:{'A1 CLEAN':{'1':'O'}},savedScene:'A1 CLEAN'});
d=good();d.blocks[0].settings=[42,null];p=ac.rigPlan(d);obs('V05','잘못된 settings 개별 요소 차단',{file:!!p.file,errors:p.errors,manual:p.manual},!p.file);
d=good();d.io=[];p=ac.rigPlan(d);obs('V06','io 배열 거절',{file:!!p.file,errors:p.errors,manual:p.manual},!p.file);
d=good();d.io={output:[{label:'Input Gain',value:999,unit:'dB'}]};p=ac.rigPlan(d);obs('V07','잘못된 입출력 위치/범위 차단',{file:!!p.file,errors:p.errors,input:p.file?JSON.parse(JSON.parse(p.file).content).data.Patch.children.Input:null},!p.file);
d=good();d.blocks[0].control='auto-engage';p=ac.rigPlan(d);obs('V08','Auto-Engage 장면 O와 설정 누락 거절',{file:!!p.file,errors:p.errors,manual:p.manual},!p.file);
const scoreD={tempo_bpm:120,time_signature:[4,4],tracks:{lead:[bar],rhythm:[bar]}};
xml='<score-partwise>'+parts(['lead','rhythm'])+part('lead')+'</score-partwise>';
e=ac.tpXmlFits(xml,scoreD,'same.json','same.musicxml');obs('T07','part-list와 실제 part 본문 비교',e,!!e);
const bars=[{...bar,measure:1,start_sec:-100},{...bar,measure:2,start_sec:700000}];ac.TP.data={tempo_bpm:120,time_signature:[4,4],tracks:{lead:bars}};ac.TP.tl=null;
let valid=ac.tpCheck(ac.TP.data),timeline=ac.tpTL();obs('T08','상식 범위를 벗어난 timeline 입력 차단/경고',{valid,timeline:{src:timeline.src,st:timeline.st}},!!valid.err||valid.warn.length>0||timeline.src!=='timeline');
ac.REC.perf={};ac.TP.data={tracks:{lead:[{measure:1,section:'Verse'},{measure:2,section:'Verse'}]}};ac.TP.pf=null;
const before=ac.tpPerf().map;ac.secWrite(r,arr=>{arr[0].name='Verse edited';});const after=ac.tpPerf().map;
obs('T09','구간 이름 수정 후 기존 마디 매핑 유지',{before,after,stored:ac.REC.perf.REVIEW.s},JSON.stringify(before)===JSON.stringify(after));
const restored=ac.cleanRec({v:3,perf:{REVIEW:{t:'2026-12-11 00:00:01',s:[{name:'Verse',scene:'A1 CLEAN',sub:'1–1',roman:'I'}]}}}).rec;
obs('T10','가져오기/복원에서 마디 범위/로마숫자 보존',restored.perf.REVIEW,restored.perf.REVIEW.s[0].sub==='1–1');
const x=ac.tcCand1({blocks:[{slot:1,block:'Stereo Doubler',params:{Width:40}}],scenes:{'A1 CLEAN':{'1':'-'},'A2 DRIVE':{'1':'O'}}},{fa:{width:7},fb:{width:0},peaks:[],low:0,high:0},'A1 CLEAN',false);
obs('A06','켜짐 불명인 - 를 Off로 확정하지 않음',x,!x.c.some(c=>c.kind==='scene'&&c.from==='-'));
// All 10 stock .rig objects: verify nested file and read actual encoded level data.
for(const f of fs.readdirSync(path.join(root,'rigs')).filter(f=>f.endsWith('.rigdesign.json')).sort()){
 const design=JSON.parse(read('rigs/'+f)), plan=ac.rigPlan(design,true);
 let content=plan.file?JSON.parse(JSON.parse(plan.file).content):null;
 let pedal=content?.Pedal1?.data?.Pedal1?.children;
 let vol=pedal&&[1,2,3,4].find(i=>pedal['Module'+i]?.string==='Volume'&&pedal['Param'+i]?.string==='Volume');
 let eq=content?.data?.Patch?.children?.['Graphic EQ']?.children?.Gain?.value;
 obs('RIG-'+design.rig,'생성 파일 parse 및 설계의 특정 수치',{file:!!plan.file,parsed:!!content,chainCount:plan.blocks.length,errors:plan.errors.length,manual:plan.manual.length,guess:plan.guess.length,unknown:plan.unknown.length,pedalMin:vol?pedal['Min'+vol].value:null,graphicEqGain:eq??null},!!content&&plan.errors.length===0&&(!['ANNIE','LEMON','LEMON-DT','YOU'].includes(design.rig)||!!vol&&pedal['Min'+vol].value===40)&&(design.rig!=='YOU'||eq===1));
}
const delay=t=>new Promise(r=>setTimeout(r,t));
function rigContext(){
 const w={confirm:()=>true,prompt:()=> 'B-TEST'};w.top=w;
 const ctx=vm.createContext({window:w,document:{currentScript:null,getElementById:()=>null},location:{pathname:'/files/test'},console,Date,setTimeout,clearTimeout,fetch:()=>{throw Error('Network prohibited')}});
 const audit=remote.replace(/\}\)\(\);\s*$/,'window.audit={S:S,api:api,gate:gate,load:load,save:save,saveAs:saveAs,send:send,enumSet:enumSet,settled:settled,readBack:readBack,drop:drop,statusText:function(){return el.st.textContent},stub:function(log,vals){var realStatus=status;status=function(x){realStatus(x);log.push(el.st.textContent);};drawLock=function(){};drawChain=function(){};drawScenes=function(){};drawScene=function(){};showVal=function(k,v){vals.push({rig:S.rigs.loadedName,id:S.rigs.loadedID,k:k,v:v});};relock=function(){};openSlot=function(){};el.st={textContent:""};el.pn={innerHTML:""};}};})();');
 vm.runInContext(audit,ctx);const q=w.audit,logs=[],vals=[];q.stub(logs,vals);
 q.S.rigs={loadedName:'TST-A',loadedID:'ID-A1'};q.S.stale=false;q.S.gateAt=0;q.S.cur={s:{path:'/Evil/Engine/Patch/Amp',n:1},meta:{GainA:{}},v:{GainA:.1}};
 return {q,logs,vals};
}
async function queueTest(same){
 const {q}=rigContext();
 let physical={loadedName:'TST-A',loadedID:'ID-A1'},writes=[],resolveFirst;
 q.api.get=url=>Promise.resolve(url==='/Evil/API/Rigs'?{...physical}:{});
 q.api.put=(url,body)=>{writes.push({url,body,physical:{...physical}});return writes.length===1?new Promise(r=>resolveFirst=r):Promise.resolve({});};
 q.send('GainA',.2,false,false);
 for(let i=0;i<30&&!resolveFirst;i++)await delay(5);
 if(!resolveFirst)throw Error('mock first write never reached');
 q.send('GainA',.8,true,false);
 physical={loadedName:same?'TST-A':'TST-B',loadedID:'ID-NEW'}; await q.load(); resolveFirst({}); await delay(200);
 const bad=writes.some(o=>o.physical.loadedID==='ID-NEW'&&o.body.GainA===.8);
 obs(same?'R05':'OLD-R04',same?'동일 이름·다른 ID에 대기값 적용 금지':'다른 이름 Rig에 대기값 적용 금지',{writes,bad},!bad);
}
(async()=>{
 await queueTest(false);await queueTest(true);
 // Controller state is stale during load: malformed chain read can still unlock.
 {
 const {q}=rigContext();q.api.get=url=>Promise.resolve(url==='/Evil/API/Rigs'?{loadedName:'TST-A',loadedID:'ID-A1'}:null);
 const loaded=await q.load(); obs('R06','필수 GET 응답 null이면 snapshot 실패',{loaded,stale:q.S.stale,slotCount:q.S.slots.length,rig:q.S.rigs},!loaded||q.S.stale);
 }
 // A read-back issued on old rig returns after active rig changes to same block path.
 {
 const {q,vals}=rigContext();let release;q.api.get=()=>new Promise(r=>release=r);
 let slot=q.S.cur.s;q.readBack(slot,'GainA',{seq:1,gone:false,rig:'TST-A'});q.S.rigs={loadedName:'TST-B',loadedID:'ID-B'};q.S.cur={s:slot,meta:{GainA:{}},v:{GainA:.1}};
 release({GainA:.88});await delay(5);
 obs('R07','이전 Rig의 늦은 readback이 새 화면을 덮지 않음',{vals},vals.length===0);
 }
 // Failed param write drains queue; save still issued, success status shown.
 {
 const {q,logs}=rigContext();let deviceCalls=[];
 q.api.get=url=>Promise.resolve(url==='/Evil/API/Rigs'?{loadedName:'TST-A',loadedID:'ID-A1',dirty:false}:{GainA:.1});
 q.api.put=()=>new Promise((_,rej)=>setTimeout(()=>rej({status:0}),30));
 q.api.call=(url,m,args)=>{deviceCalls.push({m,args});return Promise.resolve({})};
 q.send('GainA',.8,true,false);await delay(5);q.save();await delay(180);
 obs('R08','미확인/실패한 파라미터 쓰기 후 저장 자동 진행 금지',{deviceCalls,logs,status:q.statusText()},!deviceCalls.some(x=>x.m==='saveRig'));
 }
 // Save response can be old: latest device read has a new rig, but old save result is accepted.
 {
 const {q,logs}=rigContext();let phase=0; q.api.get=()=>Promise.resolve({loadedName:phase?'TST-B':'TST-A',loadedID:phase?'ID-B':'ID-A1',dirty:false});
 q.api.call=()=>{phase=1;return Promise.resolve({})};q.save();await delay(50);
 obs('R09','저장 후 다른 Rig가 읽힌 경우 완료 표시 금지',{rig:q.S.rigs,logs,status:q.statusText()},!q.statusText().startsWith('저장함'));
 }
 console.log('REGRESSION',JSON.stringify({cases:result.length,pass:result.filter(r=>r.pass).length,failed:result.filter(r=>!r.pass).map(r=>r.id)}));
// Additional v0.24.1 observations. false denotes a gap versus the proposed acceptance
// criterion (including policy questions). These are NOT device failures.
function extraDesign(id,title,edit) {
 const t=good();edit(t);
 const z=ac.rigPlan(t);
 const input=z.file? JSON.parse(JSON.parse(z.file).content).data.Patch.children.Input.children.InputGain : null;
 obs(id,title,{file:!!z.file,errors:z.errors,manual:z.manual,input},!z.file || z.manual.length>0);
}
extraDesign("V09","미확인 입력 범위는 직접 확인으로 분리",t=>t.io={input:[{label:'Input Gain',kind:'physical',value:999,unit:'dB'}]});
extraDesign("V10","io의 알 수 없는 키를 알림",t=>t.io={inputs:[{label:'Input Gain',kind:'physical',value:2}]});
extraDesign("V11","기본값 지정이 아닌 설정의 값 누락 알림",t=>t.blocks[0].settings=[{key:'GainA',label:'Gain',kind:'physical'}]);
extraDesign("V12","같은 입력의 중복 지정을 알림",t=>t.io={input:[{label:'Input Gain',kind:'physical',value:1},{label:'Input Gain',kind:'physical',value:3}]});
const xml2='<score-partwise>'+parts(['lead','rhythm'])+part('lead')+part('notRhythm')+'</score-partwise>';
const err2=ac.tpXmlFits(xml2,scoreD,'song.json','song.musicxml');
obs('T11','XML 선언과 본문의 ID 불일치 사전 감지',{err:err2},!!err2);
const xml3='<score-partwise>'+parts(['lead','rhythm'])+part('lead').replace('</part>','<measure number="2"><note><pitch><step>G</step><octave>4</octave></pitch></note></measure></part>')+part('rhythm')+'</score-partwise>';
const err3=ac.tpXmlFits(xml3,{tracks:{lead:[bar,{...bar,measure:2}],rhythm:[bar,{...bar,measure:2}]}},'song.json','song.musicxml');
obs('T12','두 번째 파트의 마지막 마디 누락 사전 감지',{err:err3},!!err3);
for(const [id,st] of [['T13',[700000,700002]],['T14',[0,null]]]){
 ac.TP.data={tempo_bpm:120,time_signature:[4,4],measure_start_seconds:st,tracks:{lead:[bar,{...bar,measure:2}]}};ac.TP.tl=null;
 const valid=ac.tpCheck(ac.TP.data),tl=ac.tpTL();
 obs(id,id==='T13'?'큰 양수 오프셋 명시':'마디 시각 일부가 비어 있으면 대체 사용 안내',{st,valid,src:tl.src,used:tl.st},valid.err||valid.warn?.length>0);
}
ac.TC.res={fa:{width:0},fb:{width:7},use:['stereo'],peaks:[],low:0,high:0};
const direction=ac.tcCand1({blocks:[],scenes:{'A1 CLEAN':{}}},ac.TC.res,'A1 CLEAN',false);
obs('A07','내 녹음의 폭이 큰데 원곡이 넓다고 하지 않음',direction,!direction.tips.some(t=>t.includes('원곡이 넓음')));
// Real song sections, synthetic measure numbers. No audio content.
for (const [id,n,barIndex] of [['YOU',96,7],['LEMON',25,21]]) {
 const song=D.rigs.find(r=>r.id===id);ac.RIG[id]=song;ac.REC.perf={};
 ac.TP.rig=id;ac.TP.data={tracks:{lead:Array.from({length:n},(_,i)=>({measure:i+1}))}};ac.TP.pf=null;
 ac.esc=s=>String(s);vm.runInContext(extract(app,'tpSceneLine'),ac);
 const plain=idx=>ac.tpSceneLine(idx).replace(/<[^>]*>/g,'');
 const before=plain(barIndex);
 obs('CTL-'+id,'편집 전 실제 구간의 FS2 전환',before,before.includes('FS2'));
 if(id==='YOU'){
  ac.secWrite(song,L=>{const tmp=L[1];L[1]=L[2];L[2]=tmp;});
  const bar8=plain(7),bar16=plain(15), P=ac.tpPerf(),expected=[7,15].map(i=>ac.switchAct(song,P.secs[P.map[i]].scene,P.secs[P.map[i+1]].scene));
  obs('T15','YOU 구간 순서를 바꾼 뒤 TAB 동작은 마디 이동 기준',{bar8,bar16,expected},bar8.includes(expected[0])&&bar16.includes(expected[1]));
 }
}

const slots=[];
for (const t of D.rigs){
 const j=JSON.parse(read('rigs/'+t.id+'.rigdesign.json'));
 for(const [name,row] of Object.entries(j.scenes)){
   const eq=j.blocks.filter(b=>b.block==='Graphic EQ' && typeof b.params?.Gain==='number' && row[b.slot]==='O' &&
    Object.entries(j.scenes).every(([other,s])=>other===name || s[b.slot]==='X'));
   slots.push({rig:t.id,scene:name,slot:eq.map(b=>b.slot),gain:eq.map(b=>b.params.Gain),target:t.scenes.find(s=>s.name===name)?.target});
 }
}
console.log('EQ_DESIGN_ONLY',JSON.stringify({total:slots.length,eligible:slots.filter(x=>x.slot.length===1)}));
async function extended(){
 const rig='/Evil/API/Rigs', cur={loadedName:'TST-A',loadedID:'ID-A1',dirty:false,items:['TST-A']};
 const full=()=>{const ctx=rigContext();ctx.q.S.types=["Empty Slot","Amp"];return ctx};
 const drain=()=>new Promise(r=>setImmediate(r));
 // Save/Save As pressed AFTER a failed parameter write and BEFORE its readback.
 for(const as of [false,true]){
  const {q,logs}=full(); q.S.rigs={...cur};let readDone,methods=[];
  q.api.get=p=>p===rig?Promise.resolve({...cur}):new Promise(res=>readDone=res);
  q.api.put=()=>Promise.reject({status:0});
  q.api.call=(p,m)=>{methods.push(m);return Promise.resolve({})};
  q.send('GainA',.8,true,false);await drain();
  if(!readDone)throw Error('expected delayed block read');
  if(as)q.saveAs();else q.save();
  await drain();const before=[...methods];readDone({GainA:.1});await drain();
  obs(as?'R11':'R10',as?'실패 직후 새 이름 저장 대기':'실패 직후 덮어쓰기 대기',{beforeReadback:before,logs},before.length===0);
 }
 {
  const {q,logs}=full();const methods=[];
  q.api.get=p=>Promise.resolve(p===rig?{...cur}:{});
  q.api.put=()=>Promise.reject({status:0});q.api.call=(p,m)=>{methods.push(m);return Promise.resolve({})};
  q.send('GainA',.8,true,false);await drain();const stale=q.S.stale;
  q.save();await drain();
  obs('R12','실패 뒤 응답에 해당 키가 없으면 확인 전 저장 보류',{stale,methods,logs},!methods.length);
 }
 {
  const {q,logs}=full();q.api.get=()=>Promise.resolve({...cur,dirty:true});q.api.call=()=>Promise.resolve({});
  q.save();await drain();const message=q.statusText();
  obs('R13','저장 후 dirty가 여전히 true이면 완료 단정 보류',{message,logs},!message.startsWith('저장함'));
 }
 {
  const {q,logs}=full(); let count=0;
  q.api.get=()=>Promise.resolve(count++?{loadedName:cur.loadedName}:{...cur});q.api.call=()=>Promise.resolve({});
  q.save();await drain(); const message=q.statusText();
  obs('R14','저장 후 ID가 사라지면 확인 수준 낮춤',{message,logs},!message.startsWith('저장함'));
 }
 {
  const {q,vals,logs}=full();const methods=[];
  q.api.get=p=>Promise.resolve(p===rig?{...cur}:{GainA:.1});q.api.put=()=>Promise.resolve({});
  q.api.call=(p,m)=>{methods.push(m);return Promise.resolve({})};
  q.send('GainA',.8,true,false);await drain();q.save();await drain();
  obs('R15','요청 0.8과 되읽기 0.1 차이를 저장 전에 알림',{vals,methods,logs},!methods.length || logs.some(t=>/다름|일치|차이/.test(t)));
 }
 {
  const {q,logs}=rigContext();let n=0;
  q.api.get=p=>Promise.resolve(p===rig?{...cur}:p.endsWith('/Chain')?Object.fromEntries(Array.from({length:14},(_,i)=>['ModuleType'+(i+1),i?'Empty Slot':'Amp'])):null);
  const loaded=await q.load();
  q.api.call=()=>{n++;return Promise.resolve({})};q.save();await drain();
  obs('R16','블록 목록 없음 표시와 저장 권한 일치',{loaded,types:q.S.types,unknown:q.S.slots.filter(s=>s.unknown).length,saveCalls:n,logs},!n||!logs.some(x=>x.includes('읽기만')));
 }
 {
  const {q,logs}=full();let n=0;
  q.api.get=p=>Promise.resolve(p===rig?{...cur}:{GainA:.8});q.api.put=()=>Promise.resolve({});
  q.api.call=()=>{n++;return Promise.resolve({})};q.send('GainA',.8,true,false);await drain();q.save();await drain();
  obs('CTL1','대조군 정상 저장 1회',{n,logs},n===1&&q.statusText().startsWith('저장함'));
 }
}

 await extended();
 console.log('SUMMARY',JSON.stringify({cases:result.length,pass:result.filter(r=>r.pass).length,failed:result.filter(r=>!r.pass).map(r=>r.id)}));
})().catch(e=>{console.error(e);process.exitCode=1});
```
