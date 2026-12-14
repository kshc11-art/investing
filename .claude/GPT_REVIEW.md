# Flex Rig · GPT 검토 v0.5.0 | 2026-12-13 KST | 앱 v0.25.0 · PR #49 · 66d060a
- 진행 | v0.25.1 반영. 완료 S01~10, M01~04, G01~04, DV01, X01~06, V01·V03, A03, 검색·#remote 문구·톤 만들기 부제·21 문서 6.1. 아님 V02(default 항목은 값 안 씀), D01(같은 초 고정 규칙). 보류 A01·A02(바닥값 0.12가 기존 음원 'slow'의 진짜 음 2개를 지움), D02·D03(환경 이력과 함께), 머리 '기기 확인' 이름·출처 표시 확대(v0.27.0), 실기 H-16·H-41~44, 통합 읽기·환경 이력·페달 5점.
- 사용자 요청 | 최신 병합본을 여러 관점에서 기능별로 검토. 한 앱에서 리모컨을 쓰고, 실제 조작·설계·가상·설명을 명확히 구분.
- 우선 | 부분 적용 뒤 저장·복구(S, M) → 음량과 적용 범위(G, S07) → 검색·연결·기록. 사용자 요청에 해당하는 항목만 선택.
- 범위 | 106/106 비브라우저, 신규 대조 21건과 경계·정책 33건. 실제 기기·Safari·전체 브라우저 독립 재실행은 미확인.
- 상태 | 아래는 검토 제안. 33건 모두를 결함으로 집계하지 않는다. 한글 절 제목 뒤 숫자는 소스 줄 또는 시험 ID다.
- 본문 | S 10–15, M 17–21, G 23–27, UX 29–33, APP 35–40
- 부록 | QA 42–46, PROBE 48–219. 본문 전체 로드 없이 해당 구간만 확인. 다음 검토 시 미결만 이월.

## S · 저장·복구

- web/flexrig.user.js의 sceneBatch, sceneSwap, swRest, ACT.reload, sceneSet, guardStop, save, saveAs. TST 모형에서 A1 끔 ↔ A3 켬 중 두 번째 쓰기 응답만 성공하고 값은 그대로 두면 둘 다 켬. 30개 중 29개 일치라는 경고 뒤에도 일반 확인을 수락하면 saveRig 1회(S01), 새 이름 저장도 saveRigAs 1회(S10). 마지막 되읽기 실패(S02), 일부 전송 후 오류(S03), 일괄(S06), 단일 칸(S09)도 확인. 자동으로 저장했다는 뜻은 아니다.
- 첫 쓰기 전 Rig ID·블록 대응·시작값·목표값·실제 변경 키를 보관한다. 전송 수와 변경 키 일치 수를 분리한다. 응답 성공과 대조 완료를 분리하고 미확정이면 두 저장 경로의 일반 요청 0회. 확인 실패와 값 불일치는 다른 상태다. 정상·완전 복구 후에는 다시 저장할 수 있어야 한다.
- 다시 읽기가 SW.pend를 지운다(S04). 이어서 대조 실패 시에도 opt.end로 삭제된다(S05). 재조회는 원본을 보존하고 비교만 갱신. 처음대로·이어서·현재 상태 채택을 구분한다. 세 번째 값이나 다른 Rig에서는 이전 값을 덮어쓰지 않는다. dirty 누락 시 '저장 요청 보냄 · 결과 미확인'(S08).
- S07. 모든 Scene을 선택한 뒤 다른 TST를 읽으면 scope=all이 남아 한 번 누를 때 두 키 전송. Rig 교체 시 one으로 초기화. 일괄이면 셀 접근성 이름에 동작과 대상 수 포함. 정상 C01~03, C19~20을 유지.

## M · 블록 이동

- valuesOf, valuesWhy, moveBlock, mvGo, mvSum, mvStop. 읽어야 하는 Gain과 On 중 {} 또는 On만 수신해도 이동을 시작해 ‘값 0개 맞음’ 또는 ‘값 1개 맞음’으로 끝난다(M01~02). 모의 블록은 재삽입 때 Gain이 초기화된다. 실제 기기 초기값은 미확인.
- 빈 값·형식 불명·필수 복원 키 누락이면 체인 쓰기 0회. 모델·모드별 활성 키와 읽기 전용·비활성·조건부 키를 구분한다. 필수 키 집합 자체가 불확실하면 이동 보류. 재삽입 뒤 메타데이터와 인스턴스 다시 확인.
- 값 불일치(M03)·최종 FootSwitch 누락(M04)에도 복구 자료 없이 일반 저장 가능. 비교는 문자열 작성 전 구조화한다. 미확정이면 복구 자료 보존, 양쪽 저장 유보, 재대조 성공 시 해제. H-43 전 기본 꺼짐을 유지. C06·C21 회귀 확인. 블록 사이 자동 삽입과 자동 복제도 이 조건부터 통과시킨다.

## G · 합주와 음량

- gainPick, gainStep, gainGo, gainStill, gainBtn. 화면 0 dB, 모의 기기 +6 dB로 바뀐 뒤 +1을 누르면 +1 dB로 덮어써 현재값 대비 −5 dB(G02). 보내기 전 실제 키와 기준값을 비교해 다르면 전송 0회, 새 값 표시 후 재입력. 연속 탭은 자기 전송과 외부 변경을 구별한다. 원자적 장치 잠금을 보장하지 않는다.
- G01. 3 dB 간격 모형에서 +1이 +3. 표시한 단계를 표현할 수 있을 때만 허용하고 경계에서는 보내기 전 실제 변화량 표시. 숫자 프리셋과 미확인 경로(G03·04)는 가정이므로 실기 형식을 확인할 때까지 보수적으로 처리.
- 10 Rig·40 Scene의 전용 Graphic EQ 후보 7개 유지. YOU A2→A3의 목표 차이는 +1 dB, 8번 Gain 1과 이름 LEAD+3, 실제 소리 크기를 구분. 가상 발 위치 0·25·50·75·100은 눈금 40·55·70·85·100. 환경·기준 Scene·측정 조건·설계판별 실측 이력 필요. H-42에서 전환 전후 비교.

## UX · 검색과 연결

- web/app.js의 V.home, V.tone, V.remote, STOOLS, sTerms, search. ‘리모컨 안됨’ 0건, ‘404’ 첫 결과는 4047 SV (LC), ‘리모컨 연결’·‘볼륨 페달’은 변경 이력 우선. ‘리모콘’ 동의어와 작업 바로 가기를 추가하고 작업·실습·설명·변경 이력을 구분한다. 검색만으로 기기 명령을 보내지 않는다.
- 홈 톤 만들기 부제는 ‘곡 설계·비교·파일 만들기’. 리모컨 진입은 ‘기기에서 열린 Rig 편집’. 앱의 확인 0/60은 ‘실기 점검’으로 이동. 기기에서 읽음·직접 기록·설계·가상·설명을 대상 옆에 표시한다. 상세 #remote의 404 원인 단정을 없애고 비iOS 나침반 문구 정리. H-16은 접속·실행판·권한·읽기·TST 저장·재호출로 구분.
- 21_MOBILE_WORKFLOW.md 6.1의 이전 일정 및 ‘빈 칸에 넣기 보류’와 26_CHANGELOG의 현재 계획을 맞춘다. 이미 지원하는 빈 칸 넣기와 다음 단계인 사이 삽입을 분리한다. v0.27.0 탭 재편·샴페인 패널 계획을 존중한다. 앱 통합은 공통 진입 → 읽기 전용 Rig/ID·Scene·시각 및 연결 만료 확인 → 별도 기기 쓰기 판단 순이다.

## APP · 가상 기기·기록·입력·음원

- DV01. v1 가상 저장소에서 YOU의 tempo만 빠진 자료가 okRig를 통과하고 dvLoad의 x.tempo.mode에서 예외. 복원 전에 격리, 원본 보존, 정상 내장 Rig로 복귀. 가상 기기 40 Scene 명시 상태 447개 일치, 15개 과제 시작 ID 일치. D01~03은 동일 초 병합·초기화 직후 새 기록·측정 환경 보존 문제다.
- X01~03. tpXmlFits에서 ID 부분 누락·중복, 이름이 lead rhythm인 단일 파트로 두 트랙이 매칭될 수 있다. 고유 ID와 일대일 대응 후 마디 수 검사. X04~06. tpTL은 음원 맞춤 후 마지막 시각도 확인한다. 전부 null인 시각과 초과 원소의 대체 정책을 알린다.
- V01~03. rigPlan에서 unit 배열 ["dB"]가 통과하고 Python check_io는 E-IO. default와 명시값 충돌은 경고. settings 같은 키의 값 1·3이 조용히 3으로 저장됨. 정규화된 칸·A/B·키로 출처 비교.
- A01~03. tcNotes에 2초 440 Hz 사인파를 넣으면 44.1/48 kHz에서 20/27개 시작점 추정. 지속음에서 최소 변화량·신뢰도 기준을 검증한다. tcAlign의 반복 리듬은 차선 후보도 비교. 구간을 귀로 확인하는 기존 조건은 유지.

## QA · 재현 방법

- 다음 JS는 기준 커밋 전용이다. 임시 위치에 코드 블록 안쪽만 추출하고, 신뢰하는 검토 사본을 대상으로 Node에서 실행한다. 기기·네트워크 호출은 모의로 대체하며 제어부와 화면 생성의 일부는 생략한다. 깊은 검토 때만 사용한다.
- 저장소 루트에서 `sed -n '51,218p' .claude/GPT_REVIEW.md` 출력이 JS다. 임시 파일 probe25.cjs에 저장해 `node probe25.cjs /path/to/investing`로 확인한다. SUMMARY의 dif 목록이 제안 기준과 다른 사례다. 종료 코드만으로 판단하지 않는다.
- 이전 52건은 66d060a의 .claude/GPT_REVIEW.md에서 164~391줄이다. 중복으로 싣지 않는다. 신규 54건 외 별도 재현 DV01은 APP 절 참고. 임시 실험에서는 미확정 작업을 차단하는 등 18건이 개선됐지만 영구 잠금 방지와 정상 재개는 추가 검증이 필요하다.

## PROBE · 독립 대조 및 경계 시험 v0.1.0

```javascript
// Flex Rig v0.25.0 offline checks v0.1.0. Run: node probe25.cjs path/to/investing
// No network, audio, or device. 'pass' means meets this review's proposed outcome.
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
const bar={measure:1,events:[{duration_eighths:8,notes:[{string:1,fret:3}]}]};
const good=()=>({rig:'REVIEW',path:'Straight',tempo:{mode:'Current'},blocks:[{slot:1,block:'Amp',params:{Type:'65 Black SR'},control:'scene'}],scenes:{'A1 CLEAN':{'1':'O'}},savedScene:'A1 CLEAN'});
const nap=t=>new Promise(ok=>setTimeout(ok,t));
const clone=x=>JSON.parse(JSON.stringify(x));
const db=(x=0.1)=>({type:'number',minimum:-12,maximum:12,'x-options':{unit:'dB',normalizeAlgo:0,grid:x}});
function device(opt={}){
 const logs=[],confirms=[],writes=[],saves=[],gets=[];
 let w={confirm:t=>{confirms.push(t);return true},prompt:()=> 'TEST2'};w.top=w;
 const ctx=vm.createContext({window:w,document:{currentScript:null,getElementById:()=>null},location:{pathname:'/files/local'},console,Date,setTimeout,clearTimeout,fetch:()=>{throw Error('No external IO')}});
 const expose=`window.Q={S,G,SW,MV,ACT,VIEW,canDo,save,load,slotsOf,scenesOf,rowAll,sceneCopy,sceneSwap,swRest,gainPick,gainStep,moveBlock,moveOk,valuesOf,guardStop,near,swPend,ucList,api,modeAt,sceneSet,send,rigKey,readBack,sceneBy,
 stub:function(f,L){ req=f;status=say=saidSaved=(s)=>{if(s)L.push(s)}; going=sync=drawGrid=drawChain=drawScenes=drawLock=drawScene=relock=shut=redraw=menu=gainPaint=openSlot=showVal=()=>{}; el.pn={querySelector:()=>null};el.st={textContent:''}; }
};})();`;
 vm.runInContext(remote.replace(/\}\)\(\);\s*$/,()=>expose),ctx);
 const q=w.Q,S=q.S,rig={loadedName:opt.rig||'TST-Demo',loadedID:'r1',dirty:false},types=['Empty Slot','Amp','Graphic EQ','C2 Chorus','Volume','Cab'],ch={Routing:'S'},foot={LastScene:2},gain={Gain:0.5,On:true},meta={Gain:db(opt.grid),On:{type:'boolean'}};
 for(let j=1;j<=14;j++)ch['ModuleType'+j]=j<3?j:0;
 for(let n=1;n<=3;n++){foot['ModeNew'+n]=2;foot['SceneNumberOfStates'+n]=1;foot['SceneDoubleSwitch'+n]=1;
 for(let j=0;j<14;j++)foot['Scene'+n+'_'+j+'_Mode']=j===0?1:j===1?(n===3?1:2):0;}
 function ef(){for(let n=1;n<=3;n++)for(let j=0;j<14;j++)foot['Scene'+n+'_'+j+'_Effect']=types[ch['ModuleType'+(j+1)]];}
 ef();let fsN=0,read=0;
 q.stub(async(method,url,body)=>{
 const key=decodeURI(url.split('/').pop());
 if(method==='GET'){
 gets.push(key);
 if(key==='Rigs') return clone(rig);
 if(key==='Chain')return clone(ch);
 if(key==='Blocks')return {ModuleTypes:types};
 if(key==='FootSwitch'){fsN++; if(opt.failRead===fsN)throw {status:0};return clone(foot);}
 if(key==='Graphic_EQ'){
 if(url.includes('object-meta'))return {properties:clone(meta)};
 read++; if(opt.snapshot && read===1)return clone(opt.snapshot);return clone(gain);
 }
 return {};
 }
 if(method==='POST'){saves.push(key);return {};}
 writes.push({key,...body});
 if(writes.length===opt.failAt)throw {status:500};
 if(writes.length===opt.ignoreAt)return {};
 if(key==='FootSwitch')Object.assign(foot,body);
 if(key==='Chain'){Object.assign(ch,body);ef();gain.Gain=0.125;gain.On=false;}
 if(key==='Graphic_EQ')Object.assign(gain,body);
 return {};
 },logs);
 S.types=types;S.rigs=clone(rig);S.slots=q.slotsOf(ch);S.fs=clone(foot);S.scn=q.scenesOf(S.fs,S.slots);S.shown=true;S.stale=false;S.lp=Promise.resolve(true);
 if(!S.scn?.ok)throw Error('Invalid fixture '+S.scn?.why);
 const pp=S.slots[1].path;
 S.meta[pp]=meta;q.G.rd[pp]={ld:S.ld,r:clone(gain)};
 q.MV.on=true;q.MV.rt='S';q.MV.rtLd=S.ld;
 return {q,S,rig,ch,foot,gain,meta,pp,logs,confirms,writes,saves,gets,ef,opt};
}
async function idle(d){await nap(12);for(let i=0;i<300 && (d.S.busy||d.S.fly);i++)await nap(20);await nap(30);if(d.S.busy)throw Error('timeout')}
async function persist(d){d.q.save();await idle(d);return {request:d.saves,question:d.confirms.at(-1),result:d.logs.at(-1)}}
async function rem(){
 for(const [id,opts] of [['C01',{}],['S01',{ignoreAt:2}],['S02',{failRead:2}],['S03',{failAt:2}]]){
 let d=device(opts);d.q.sceneSwap(1,3);await idle(d);
 let seq={writes:d.writes.length,states:[d.foot.Scene1_1_Mode,d.foot.Scene3_1_Mode],last:d.logs.at(-1),resume:!!d.q.swPend(),save:await persist(d)};
 obs(id,'교환 완료는 저장, 미확정은 복구 보존과 첫 저장 유보',seq,id==='C01'?seq.writes===2&&seq.states.join()==='1,2'&&d.saves.length===1:seq.resume&&!d.saves.length);
 }
 let d=device({failAt:2});d.q.sceneSwap(1,3);await idle(d);let a=!!d.q.swPend();d.q.ACT.reload();await idle(d);
 obs('S04','다시 읽어도 미완 교환 원본 보존',{was:a,now:!!d.q.swPend(),states:[d.foot.Scene1_1_Mode,d.foot.Scene3_1_Mode]},a&&!!d.q.swPend());
 d=device({failAt:2});d.q.sceneSwap(1,3);await idle(d);d.q.swRest(true);await idle(d);
 obs('C02','첫 상태 복구 성공',{states:[d.foot.Scene1_1_Mode,d.foot.Scene3_1_Mode],text:d.logs.at(-1)},!d.q.swPend()&&d.foot.Scene1_1_Mode===2&&d.foot.Scene3_1_Mode===1);
 d=device({failAt:2});d.q.sceneSwap(1,3);await idle(d);d.opt.ignoreAt=3;d.q.swRest(false);await idle(d);
 obs('S05','이어 보내기 대조 불일치 시 복구 보존',{resume:!!d.q.swPend(),states:[d.foot.Scene1_1_Mode,d.foot.Scene3_1_Mode],text:d.logs.at(-1)},!!d.q.swPend());
 d=device({ignoreAt:1});d.q.rowAll(2,1);await idle(d);let msg=d.logs.at(-1);
 obs('S06','일괄 맞추기 대조 실패 후 첫 저장 유보',{msg,save:await persist(d)},!d.saves.length);
 d=device();d.q.ACT.scope({getAttribute:()=> 'all'});d.rig.loadedName='TST-Next';d.rig.loadedID='r2';await d.q.load();
 d.q.ACT.cell({getAttribute:()=> '1:2'});await idle(d);
 obs('S07','Rig 변경 후 누르는 범위를 이 Scene만으로',{scope:d.S.scope,rig:d.S.rigs.loadedName,writes:d.writes},d.S.scope==='one'&&d.writes.length===1);
 d=device({rig:'YOU'});d.q.sceneSwap(1,3);d.q.rowAll(2,1);d.q.gainStep(3,1);d.q.moveBlock(d.S.slots[1],1);d.q.save();await idle(d);
 obs('C03','곡 원본 편집과 덮어쓰기 0회',{writes:d.writes,saves:d.saves},!d.writes.length&&!d.saves.length);
 for(const [id,opt,alter] of [['C04',{},null],['G01',{grid:3},null],['G02',{},d=>d.gain.Gain=.75],['C05',{},d=>d.foot.Scene1_1_Mode=1],['G03',{},d=>d.foot.Scene1Slot2Preset=7],['G04',{},d=>d.ch.Routing='AB']]){
 d=device(opt);if(alter)alter(d);const before=d.gain.Gain;let p=d.q.gainPick(3);d.q.gainStep(3,1);await nap(620);await idle(d);
 let delta=+(24*(d.gain.Gain-before)).toFixed(3);
 obs(id,'+1 dB는 최신값 기준, 전용 여부·간격·경로가 불명확하면 보류',{ok:p?.ok,delta,writes:d.writes,gets:d.gets},id==='C04'?delta===1:(id==='G01'||id==='G02'?delta===1||!d.writes.length:!d.writes.length));
 }
 d=device();delete d.rig.dirty;await persist(d);
 obs('S08','dirty 응답이 없으면 저장 확정 대신 확인 수준 표시',{msg:d.logs.at(-1)},!String(d.logs.at(-1)).includes('저장함'));
 for(const [id,opt] of [['C06',{}],['M01',{snapshot:{}}],['M02',{snapshot:{On:true}}],['M03',{ignoreAt:3}]]){
 d=device(opt);let ok=d.q.moveOk(d.S.slots[1],1);d.q.moveBlock(d.S.slots[1],1);await idle(d);let res={why:ok,writes:d.writes.length,eq:d.gain.Gain,last:d.logs.at(-1),pending:!!d.q.MV.pend};res.save=await persist(d);
 obs(id,'이동 전 값 누락은 중지, 이동 후 불일치는 첫 저장 유보',res,id==='C06'?d.gain.Gain===.5&&d.ch.ModuleType3===2&&d.saves.length===1:id==='M03'?!d.saves.length:!d.writes.length);
 }
 d=device({ignoreAt:1});d.q.sceneSet(1,2,1,'EQ 켬');await idle(d);
 obs('S09','한 칸만 바꿔도 읽은 값이 다르면 일반 저장 전 보류',{state:d.foot.Scene1_1_Mode,save:await persist(d)},!d.saves.length);
 d=device({ignoreAt:2});d.rig.names=['TST-Demo','YOU'];d.q.sceneSwap(1,3);await idle(d);d.q.ACT.saveas();await idle(d);
 obs('S10','교환 대조 불일치 뒤 새 이름 저장도 첫 요청 보류',{save:d.saves},!d.saves.length);
 d=device();d.q.sceneCopy(3,1);await idle(d);
 obs('C19','복사 시 바뀌는 키만 전송',{writes:d.writes,match:d.foot.Scene1_1_Mode===1},d.writes.length===1&&d.foot.Scene1_1_Mode===1);
 d=device();d.foot.SceneNumberOfStates2=2;d.q.rowAll(2,1);await idle(d);
 obs('C20','일괄 적용에서 두 상태 Scene 건너뛰기',{writes:d.writes,msg:d.logs.at(-1)},d.writes.length===1&&d.foot.Scene2_1_Mode===2&&d.foot.Scene1_1_Mode===1);
 d=device();d.q.MV.on=false;d.q.moveBlock(d.S.slots[1],1);await idle(d);
 obs('C21','기능 스위치 꺼짐이면 이동 0회',{writes:d.writes},!d.writes.length);
 d=device({failRead:6});d.q.moveBlock(d.S.slots[1],1);await idle(d);
 obs('M04','이동 뒤 최종 Scene 응답 미확인 시 저장 유보',{msg:d.logs.at(-1),footMissing:!d.S.fs,pending:!!d.q.MV.pend,save:await persist(d)},!d.saves.length);

}
function more(){
 vm.runInContext(['tpTimeAt','tpBarAt','mergeRec','bigger','resetCut','countDiff','tcSpec','tcAvg','tcNotes','tcFft','tcCompare'].filter(n=>!ac[n]).map(n=>extract(app,n)).join('\n'),ac);
 const testxml=(id,desc,header,bodies,wantErr)=>{
 let d={tracks:{lead:[bar,bar],rhythm:[bar,bar]}},xml='<score-partwise><part-list>'+header.map(([i,n])=>'<score-part id="'+i+'"><part-name>'+n+'</part-name></score-part>').join('')+'</part-list>'+bodies.map(([i,n])=>'<part '+(i?'id="'+i+'"':'')+'>'+Array.from({length:n},(_,j)=>'<measure number="'+(j+1)+'"><note><pitch><step>G</step><octave>4</octave></pitch><duration>1</duration></note></measure>').join('')+'</part>').join('')+'</score-partwise>';
 let msg=ac.tpXmlFits(xml,d,'x.json','x.musicxml');obs(id,desc,{msg,header,bodies},!!msg===wantErr);
 };
 const hdr=[['P1','lead'],['P2','rhythm']];
 testxml('C07','정상 두 파트',hdr,[['P1',2],['P2',2]],false);
 testxml('C08','둘째 파트 짧음',hdr,[['P1',2],['P2',1]],true);
 testxml('X01','첫 파트 ID 누락과 짧은 두 번째 파트',hdr,[[null,2],['P2',1]],true);
 testxml('X02','하나의 이름에 lead와 rhythm 동시 포함, P2가 짧음',[['P1','lead rhythm'],['P2','rhythm']],[['P1',2],['P2',1]],true);
 testxml('X03','중복된 선언 ID와 사용하지 않은 파트 ID',[['P1','lead'],['P1','rhythm']],[['P1',2],['P2',2]],true);
 for(const [id,t,off] of [['C09',[0,2],0],['C10',[20,22],0],['X04',[0,2],-5],['X05',[null,null],0],['X06',[0,2,3],0]]){
 let a={time_signature:[4,4],tempo_bpm:120,tracks:{lead:[bar,{...bar,measure:2}]},measure_start_seconds:t};
 ac.TP={data:a,adur:10,off};let chk=ac.tpCheck(a),tl=ac.tpTL();
 const out={t,off,src:tl.src,why:tl.why||'',warn:chk.warn,start:ac.tpTimeAt(0)+off,end:ac.tpTimeAt(2)+off};
 obs(id,'유효한 경우 채택, 범위·개수가 맞지 않으면 안내',out,id==='C09'?tl.src==='timeline':!!(chk.err||chk.warn?.length||tl.why));
 }
 for(const [id,st,expected] of [['C11',{value:-60,unit:'dB'},true],['C12',{value:12,unit:'dB'},true],['C13',{value:12.01,unit:'dB'},false],['V01',{value:1,unit:['dB']},false],['V02',{value:999,kind:'default',unit:'dB'},false]]){
 let x=good();x.io={input:[{label:'Input Gain',kind:'physical',...st}]};let p=ac.rigPlan(x);
 obs(id,'Input Gain 단위·경계·기본값과 명시값의 충돌 점검',{in:st,file:!!p.file,errors:p.errors,manual:p.manual},!!p.file===expected);
 }
 let x=good();x.blocks[0].settings=[{label:'Bass',key:'Bass',value:1},{label:'Bass',key:'Bass',value:3}];
 let p=ac.rigPlan(x);obs('V03','같은 블록·키의 상충 값 경고',{file:!!p.file,errors:p.errors,manual:p.manual,encoded:p.file?JSON.parse(JSON.parse(p.file).content)?.data?.Patch?.children?.Amp?.children?.Bass:null},!!(p.errors.length||p.manual.length));
 const k='YOU|A3 LEAD',t='2026-12-12 00:00:00',lvl=m=>({m,t});
 for(const [id,change] of [['D01',{t,m:1}],['C14',{t:'2026-12-12 00:00:01',m:1}]]){
 ac.REC=ac.blank();ac.REC.lvl[k]=lvl(3);let r=ac.blank();r.lvl[k]=change;let n=ac.mergeRec(ac.cleanRec(r).rec);
 obs(id,'다른 기기의 실측값 병합 시 같은 초의 충돌 식별 또는 최신값 채택',{input:[lvl(3),change],result:ac.REC.lvl[k],n},n>0&&ac.REC.lvl[k].m===1);
 }
 ac.REC=ac.blank();ac.REC.resetAt=t;ac.REC.lvl[k]=lvl(1);ac.mergeRec(ac.blank());
 obs('D02','전체 초기화 직후 같은 초에 입력한 새 값 유지',{value:ac.REC.lvl[k]||null},!!ac.REC.lvl[k]);
 let clean=ac.cleanRec({v:3,lvl:{[k]:{m:1,t,room:'PA',reference:'A1'}}});obs('D03','환경·기준을 포함할 경우의 백업 왕복 준비도',clean.rec.lvl[k],clean.rec.lvl[k].room==='PA');
}

function audio(){
 ac.TCB=JSON.parse(app.match(/^  var TCB = (\[[^\]]+\]);/m)[1]);
 vm.runInContext(['tcMed','tcSmooth','tcAlign'].map(n=>extract(app,n)).join('\n'),ac);
 function sin(freq,amp=.1,sr=44100,sec=2){return Float32Array.from({length:sec*sr},(_,i)=>amp*Math.sin(2*Math.PI*freq*i/sr));}
 let sig=sin(440),s=ac.tcSpec([sig],44100),b=ac.tcSpec([sin(440,.2)],44100),z=ac.tcSpec([new Float32Array(88200)],44100),r=ac.tcCompare(s,b);
 obs('C15','무음은 분석값 없음',z,z===null);
 obs('C16','같은 신호 진폭 2배면 EQ 후보 없음',{rms:b.f.rms-s.f.rms,peaks:r.peaks,shelf:r.shelf},Math.abs(b.f.rms-s.f.rms-6.0206)<.01&&!r.shelf&&!r.peaks.length);
 let inv=ac.tcSpec([sig,sin(440,-.1)],44100);obs('C17','좌우 위상 반전 시 단일 채널 검사',{one:inv.one,corr:inv.f.corr,mono:inv.f.mono},!!inv.one&&inv.f.corr<-.99);
 for(const sr of [44100,48000]){
 let ar=[110,220,440,880].map(f=>{let y=ac.tcSpec([sin(f,.1,sr)],sr);return {freq:f,starts:y.f.notes,punch:y.f.punch}});
 obs(sr===44100?'A01':'A02','지속 사인파에서 8개 이상 발음 근거로 쓰지 않기',{sr,ar},ar.every(x=>x.starts<8));
 }
 let a=Array(900).fill(0),d=Array(900).fill(0);
 for(let p of [51,120,225,306,360,463,547,622,685,777]){a[p+37]=1;d[p]=1;}
 let g=ac.tcAlign({os:a},{os:d});
 obs('C18','불규칙한 시작 신호 370ms 차이 복원',g,Math.abs(g.lag-.37)<.01&&g.score>.98);
 let aa=Array.from({length:900},(_,i)=>i%50===25?1:0), bb=Array.from({length:900},(_,i)=>i>=50?aa[i-50]:0);
 let u=ac.tcAlign({os:aa},{os:bb});obs('A03','반복 패턴은 높은 점수와 후보 유일성을 구분',u,u.score===null||u.ambiguous===true);
}

async function run(){more();audio();if(!process.argv.includes("--quick"))await rem();console.log('SUMMARY',JSON.stringify({n:result.length,dif:result.filter(x=>!x.pass).map(x=>x.id)}));}
run().catch(e=>{console.error(e);process.exitCode=1});
```
