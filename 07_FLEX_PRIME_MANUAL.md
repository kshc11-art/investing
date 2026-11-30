# 07_FLEX_PRIME_MANUAL — HeadRush Flex Prime 기능 정리 (펌웨어 5.2.0 기준)

- 문서 버전: v0.1.0 (2026-11-28)
- 1차 근거: HeadRush Flex Prime User Guide v5.2.0 (75쪽, 2026-09 수정본) [S01], 펌웨어 릴리스 노트 [S02~S05], 공식 FAQ [S06]
- 표기: 메뉴·파라미터는 기기 영문 표기 그대로, 범위는 매뉴얼에 숫자가 있는 경우만 기재 (없으면 "매뉴얼 미기재")
- FW 열: 해당 기능이 처음 들어간 펌웨어 (08 문서), 사용자 기기 펌웨어는 Global Settings > Info에서 확인
- 1~11장: 기능별 핵심 항목(경로·파라미터·범위·제약·근거) 압축 정리 (빠른 참조)
- 12장: 기능별 튜토리얼 — 무엇·왜·메뉴·단계·값의 의미·예상 결과·복구·충돌·근거 (data/tutorials.json에서 생성, 웹 매뉴얼 배우기 탭과 같은 원천)
- 문서 버전: v0.3.0 개정 (블록 개수 예외, On Press Hold 제한, Switch-Doubling 전환 방식(풋스위치 또는 Scene), 12장 추가)
- 문서 버전: v0.3.1 개정 (2026-11-29, 심층 조사 반영: In 미터 위치(A1), On Press Bank B(A2), Cloud 업로드 공개(A3), Core·Prime Rig 호환(A4), CPU 미터와 시계, 출력별 분기·패닝, 튜너 뮤트·루퍼 Source·드럼 옵션, USB 방향, 공장 초기화·캘리브레이션, 11.1 공식 문서끼리 어긋나는 곳)
- 문서 버전: v0.4.1 개정 (2026-11-29, S01 4.6.3·4.6.4·4.21 원문 재대조: 익스프레션 모드별 토 스위치 동작·잠금/페달 아이콘·RANGE 조작·저장 시 페달 A/B 기억, MIDI Out 설정 절차, 외부 MIDI 값 규칙 — 6.3·6.5·8장, 웹 매뉴얼 지도 `#learn--map`의 절 연결 기준)

---

## 1. Rig · Block Preset · Scene · Setlist 관계

```
Setlist ──(순서대로 참조, 같은 Rig 중복·빈 칸 허용)──► Rig
Rig = 14슬롯 블록 + 각 블록 파라미터 + In/Out + 신호 경로 + Tail
      + Hardware Assign(풋스위치 2뱅크·Scene·익스프레션·MIDI PROG·MIDI SEND·Tempo·Rig 색)
Block Preset = 블록 1개의 모델+설정+색 → 여러 Rig에서 불러옴, Scene이 "Preset" 필드로 불러올 수 있음
Scene = Rig 안의 상태 묶음: 블록별 On/Off/No Change + 블록 Preset 로드 + Doubling/Path Switch(A/B/No Change)
        + MIDI OUT(최대 5개) + 색 + (선택) 두 번째 상태(2-State)
```

- Hardware Assign 설정은 Rig의 일부 → 바꾼 뒤 Rig 저장 필요 [공식]
- 블록 On/Off·노브 조작·페달 조작은 저장 표시(*)를 띄우지 않지만 저장하면 함께 저장됨 [공식]
- Rig 파일이 Block Preset을 "참조"하는지 "복사"하는지 [확인불가] → 22 문서

---

## 2. Rig 관리

| 기능 | 경로·조작 | 파라미터·제약 | FW | 근거 |
|---|---|---|---|---|
| 생성 | 메인 화면 우상단 + → New Rig | 슬롯 14개, CPU 미터(메인 화면 왼쪽 위·Remote Edit Rig 화면) 100 % 근처에서 팝·클릭 — 100 %에서 블록 추가를 막는지는 미기재 | — | [공식] |
| 블록 추가 | 빈 슬롯 탭 → 종류 → 블록 → 프리셋 | 같은 종류 블록 개수 제한 없음 [공식 4.3.1] — 예외: C-Verb Rig당 1개(3장), NAM 개수 한도(7장), 모든 블록은 CPU 한도 | — | [공식] |
| 블록 이동 | 블록을 끌어 다른 위치로 | 뒤 블록이 한 칸씩 밀림 | — | [공식] |
| 저장 | 우상단 Save → Save / Save New Rig | 변경 시 이름 옆 * 표시 | — | [공식] |
| 이름 변경 | 이름 더블탭 또는 Rig 목록 연필 아이콘 | File Browser에서도 가능 | — | [공식] |
| 삭제 | Rig 목록 → 휴지통 | All Rigs 목록에서만 삭제, Setlist 안에서는 "제외"만 | — | [공식] |
| 검색·정렬 | Rig 목록 돋보기, Sort (이름·색) | Setlist 선택 중이면 그 Setlist 안에서만 검색 | — | [공식] |
| 클라우드 업로드 | Rig 목록 → 구름 아이콘 | Wi-Fi·계정 필요, **올리는 즉시 커뮤니티에 공개**(비공개 옵션 미확인) → 백업 수단이 아님 | — | [공식 S01·S68] |
| 다른 기기 Rig | Core·Prime Rig는 그대로 불러옴(보컬 경로·블록만 빠짐), Pedalboard·Gigboard·MX5 Rig는 14블록 구조로 변환 / Flex Prime에서 저장한 Rig는 새 기능을 안 썼어도 구형 기기로 되돌릴 수 없음 | 변환 결과·풋스위치 배치(구형은 아래쪽 스위치로 옮겨질 수 있음 [S69]) [실기확인] | — | [공식 S06·S69] (v0.3.1 정정) |

---

## 3. 블록 공통

| 기능 | 내용 | FW | 근거 |
|---|---|---|---|
| Block Preset 저장 | 블록 설정 화면 Save → Save / Save New Preset | — | [공식] |
| 블록 색 | 메인 화면·Hardware Assign·스위치 LED에 표시 | — | [공식] |
| Advanced Block Edit | 슬라이더 아이콘: Input Gain·Output Gain −12.0~+12.0 dB, 4밴드 EQ(Low/High는 Shelf·Cut), Block Mix, Phase Invert | 4.0.0(페이지), 5.0.0(Block Mix), 5.1.0(Phase Invert) | [공식] |
| Amp | Preset, Model, 모델별 설정(개수 다름), Out Level, Color | Out Level 4.1.0 | [공식] |
| Cab | Cab Type(예: 4X12, __W=에뮬레이트 출력), Mic Type(Dyn·Cond·Ribbon), Break Up, On-Axis, Out Gain, Amp Gain | — | [공식] |
| Amp/Cab Doubling | X2 버튼 → Stereo-Doubling(좌우 동시) / Switch-Doubling(위·아래 전환). Switch-Doubling은 매뉴얼 4.1.4가 Hardware Assign > Signal Chain > Doubling: A <Switch> B 풋스위치 할당을 기재, 4.6.2 5단계는 Scene Editor의 Doubling Switch(A/B/No Change), 4.0.0 노트는 "풋스위치 **또는 Scene**"으로 전환 가능 [공식 S01·S05] → 이 프로젝트는 Scene Doubling Switch로 전환, 풋스위치 할당은 선택 (실제 동작 H-07) | Switch 지정 4.0.0 | [공식] |
| IR | IR (2048) / IR (1024, 앞 1024샘플만 — CPU 절약), 설정: Gain, Hi-Cut, Lo-Cut, Mix, 300+ 내장 IR, 파일은 WAV·AIFF 최대 192 kHz·32-bit, 블록당 2장(더블링) | — | [공식 S01·S06] |
| C-Verb | 컨볼루션 리버브, Rig당 1개, IR 최대 10초(.WAV·.AIF·.OPUS), 다채널은 앞 2채널만, CPU는 IR 길이에 따라 정해짐(비례 관계는 미기재) | 4.1.0 | [공식] |
| Clone | Amp·Pedal Clone, Clone File, 톤스택, Cab ON/OFF — 기기에서 클론 제작 불가(마이크 입력 없음) → 컴퓨터 ReValver(Amp Cloner) + 마이크 프리앰프 인터페이스 [공식 S06], 넣을 때는 Browse가 아니라 빈 블록 > 모델 선택 > Clone 분류 [공식, Core·Prime 문서 S74] | Pedal Clone 블록 4.0.0 | [공식] |
| SuperClone | 게인별 여러 클론을 묶어 게인 반응 개선, 데스크톱 Amp Cloner로 생성(.sc) — 기존 Rig에서 시험할 때는 Master Volume으로 레벨부터 | 4.0.0 | [공식 S05] |
| NAM | 7장 참조 | 5.1.0 | [공식] |

---

## 4. 신호 경로와 스테레오

| 항목 | 내용 | 근거 |
|---|---|---|
| 경로 종류 | Straight / Middle Split 3-4-3 · 5-3-3 · 7-2-3 / Immediate Split (분기 10슬롯 + 합류 후 4슬롯) | [공식] |
| 경로 전환 | 풋스위치: Signal Chain > Path Mix: A <Switch> B (분기 Rig 전용), Scene에도 Path Switch | [공식] |
| A/B 블렌드 | 익스프레션에 Mix > A <Crossfade> B 할당 | [공식] |
| Mix 블록 | Crossfade A/B, Level A/B −60.0~+12.0 dB, Pan A/B ±100 %, Delay ±30000 μs (음수면 A 지연) | [공식] |
| 스테레오가 되는 조건 | 스테레오 이펙트가 하나라도 있음 / 분기 경로 / X2(더블링) 사용 — 하나만 해당해도 스테레오 | [공식] |
| 모노가 되는 조건 | 위 조건이 모두 없음, 또는 L/Mono 출력만 사용, 또는 Rig Width 0 % | [공식] |
| 스테레오 뒤 모노 블록 | 합쳐지지 않고 양 채널에 같은 처리 | [공식] |
| NAM 제약 | 2개의 개별 NAM 블록 **앞**에 스테레오 이펙트를 두면 NAM A2가 Lite로 강제 | [공식] |
| 출력별로 다른 신호 | 분기 경로 + Mix Pan A −100 % / B +100 % + 갈래별 블록 → L·R에 서로 다른 소리 (예: L = 앰프 + 캐비닛 → FOH, R = 앰프만 → 무대 앰프 리턴). 조건: Rig Width 100 %, 두 출력 모두 연결(L만 꽂으면 모노), **Main Out Level은 L·R 공통** | [공식 S67] + 예시 [추론] |
| 분기 없는 병렬 | Advanced Block Edit의 Block Mix(5.0.0)로 블록 안에서 원음·처리음 혼합, 위상은 Phase Invert(5.1.0), 두 갈래 시간 맞춤은 Mix Delay를 0 근처에서 조금씩 | [공식] + [추론] |
| L만 연결 | 모노 — R로 패닝한 성분이 L에 합쳐지는지는 미기재 | [공식]·[실기확인 H-30] |

---

## 5. 입력·출력·전역 설정

| 기능 | 경로 | 파라미터·범위 | 근거 |
|---|---|---|---|
| In | In 아이콘 더블탭 | Preset, 잠금(회색=Rig별 / 빨강=전역 고정), Rig Input(Guitar/FX Ret R, Per Rig일 때만), Input Gain −60.0~+12.0 dB, Gate Thrsh −120.0~0.0 dB, Gate 1~3000 ms, Noise Filt −120.0~−60.0 dB | [공식] |
| Out | Out 아이콘 더블탭 | Rig Vol −60.0~+36.0 dB, Rig Width 0~100 % | [공식] |
| Global EQ | 메뉴 > Global EQ | EQ On, Level(Main 노브 값에 더해짐), 4밴드(주파수·이득·Quality), Low/High Shelf·Cut, Zoom 12/24 dB, Reset — **1/4" 출력 대상**, 용도는 장소(공연장 붕붕거림·방음실 고역 손실) 보정이고 Rig 하나만의 EQ는 Para EQ 블록 | [공식 S01 4.18] |
| Audio | Global Settings > Audio | Guitar Input(Guitar/FX Ret R/Per Rig), Main Out Level(Line +18 dBu **기본** / Amp +6 dBu — 매뉴얼 표기값, 최대치로 추정 [추론]), FX-Loop Level(Rack +18 dBu / Stomp +6 dBu), FX-Loop Stereo(Send/Return) | [공식 S01 2.0·4.19.2] |
| General | Global Settings > General | LCD Brightness 1~5, Rig Page Graphics, Confirm Unsaved, Auto Assign Footswitches, Add Cab with Amp, Tempo LED(Norm/Inv/Off), Footswitch Function(On Release 기본 — FAQ·4.0.0 노트 기준 / On Press), Assign Looper Footswitch(FS2 Hold), Assign Tuner Footswitch(FS3 Hold), Date & Time(Show on Rig Edit Page가 On이면 Clock·Timer·Stopwatch가 **CPU 미터**와 블루투스·Wi-Fi 표시 자리에 뜸 → 이 프로젝트는 Off), Remaining Storage(용량 미터 — 저장 용량·최대 Rig 수는 미공개), Color Mod | [공식 S01 4.19.1] |
| Main 노브 | 상판 | Main 출력과 Phones 출력 레벨 동시 조정 | [공식] |
| Aux 입력 | 후면 3.5 mm | 모델링·이펙트 없이 출력으로 직행, 루퍼 불가, Main 노브 영향 없음 | [공식] |

---

## 6. 풋스위치·Scene·Hardware Assign

### 6.1 모드 전환 (FS1 길게 누른 뒤)

| 동작 | 결과 | 근거 |
|---|---|---|
| FS1 누름 / FS2 누름 / FS2 길게 | Stomp / Rig / Setlist 모드 | [공식] |
| FS3 → FS1 누름 | Hybrid 모드 | [공식] |
| FS1 길게 (첫 뱅크) | Hands-Free 모드 | [공식] |
| FS3 → FS1 길게 | Lock Screen On/Off | [공식] |
| FS3 → FS2 누름 / 길게 | Drum Machine / Practice Tool | [공식] |

### 6.2 모드별 동작

| 모드 | 동작 | 근거 |
|---|---|---|
| Stomp | FS1~3 = 블록·Scene, FS1+FS2 동시 = 이전 Rig, FS2+FS3 동시 = 다음 Rig | [공식] |
| Rig | FS1~3 = Rig 3개, FS1+FS2 / FS2+FS3 동시 = 이전/다음 Rig 뱅크 | [공식] |
| Hybrid | FS1 = 블록 또는 Scene, FS2 = 이전 Rig, FS3 = 다음 Rig | [공식] |
| Setlist | FS1 = 선택한 Setlist 들어가기, FS2/FS3 = 이전/다음 Setlist, FS1 길게 = All Rigs | [공식] |

### 6.3 Hardware Assign

| 항목 | 내용 | FW | 근거 |
|---|---|---|---|
| 진입 | 메인 화면 우상단 풋스위치 아이콘 → Hardware Assign | — | [공식] |
| 할당 가능 대상 | 2상태 파라미터(주로 블록 On), Looper·Metronome·Practice Tool 컨트롤, Signal Chain(Doubling: A <Switch> B, Both: A-B-C-D, Path Mix), Hold Functions(View, Hands-Free, Looper, Tuner를 "누름"으로 — **Bank A/B는 없음**) | Hold Functions 4.0.0 | [공식 S05 — 4.0.0 노트에만 있고 5.2.0 매뉴얼에는 설명 없음] |
| 동작 방식 | Latch(누를 때마다 On/Off) / Momnt(누르는 동안만 On, 해당 스위치 기본 Hold 기능 사라짐) / Scene | Momnt 4.0.0 | [공식] |
| 뱅크 | Bank A/B 두 뱅크 × 3 = Rig당 6개, FS3(또는 FS2) Hold를 Bank A/B로 바꿔야 사용 / On Press에서는 MIDI CC#20(뱅크) 또는 CC#24~26(Scene 4~6 직접)뿐 | — | [공식 S01 4.21·S05] |
| 뱅크 제약 | Hold로 뱅크 전환은 Footswitch Function = **On Release**일 때만 | — | [공식] |
| On Press | 더 빠른 반응, Hold 기능 비활성 (4.0.0에서 추가) | 4.0.0 | [공식 S05] |
| On Release | 기본값. 발을 뗄 때 동작 → 지연감 — Hold 기능이 걸린 스위치는 발을 뗄 때 블록이 바뀌기 때문 (FAQ) | — | [공식 S06·S67] |
| EXP 모드 | RANGE 위 단추(화면 오른쪽 위)로 Classic(페달 A·B 각 1개) / Advanced(각 최대 4개, 함께 움직임) / Auto-Engage(각 최대 2개, Off Pos·Off Delay 0~5000 ms) | 5.0.0(Auto-Engage) | [공식 S01 4.6.3·S03] |
| 토 스위치 | 페달 토 끝을 본체에 닿게 한 뒤 더 누름 → 페달 A ↔ B. Classic: 다른 페달 선택 + 지금 페달 파라미터 바이패스(한 번에 한쪽만, 예: 와우 ↔ 볼륨). Advanced: 지금 페달 파라미터가 켜진 채 **최대값**에 남음. Auto-Engage: Classic처럼 지금 페달 바이패스 | — | [공식 S01 4.6.3] |
| 페달 할당 표시 | Classic에 할당된 파라미터는 다른 화면에서 자물쇠·회색(편집 불가), Advanced·Auto-Engage는 페달 아이콘(편집 가능) | — | [공식 S01 4.6.3] |
| ASSIGN · RANGE | ASSIGN 켜기 → 빈 칸 → 블록 → 파라미터(Unassigned로 해제). RANGE 켜기 → Heel·Toe 값 탭 → 엔코더로 그 파라미터 전체 범위의 % 지정 → 엔코더 누르기 또는 다른 곳 탭으로 확정. Heel > Toe로 거꾸로 움직이는지는 X-01 | — | [공식 S01 4.6.3] |
| 저장되는 페달 | Rig 저장 때 선택된 페달(A/B)이 함께 저장되고 Rig를 다시 부르면 그 페달로 시작 | — | [공식 S01 4.6.3] |
| Tempo | Current(마지막 탭 템포) / Fixed(이 화면에서 BPM 지정) | — | [공식] |
| MIDI PROG | Rig별 프로그램 번호 1~128 (PC 0 = Rig 1) | — | [공식] |
| MIDI SEND / MIDI OUT | Rig 로드 = Hardware Assign의 MIDI SEND, Scene 켜짐 = Scene Edit의 MIDI OUT, 풋스위치 = 할당 칸 → MIDI OUT → New/Edit…. 1~5 단추로 메시지 고르고 각 값은 탭 + 엔코더: Program Change(채널·MSB·LSB·Program) / Control Change(채널·CC#·값) / Note On·Off(채널·노트·Velocity). TEST = 바로 송신, APPLY·UNASSIGN·CANCEL, 위 막대 저장·New 아이콘 = 명령 프리셋. PC를 보내려면 Global Settings > MIDI > Prog Change | 4.1.0 | [공식 S01 4.6.4] |
| 풋스위치 MIDI 상태 | Latch: 1번째 누름=State 1, 2번째=State 2 / Momnt: 누름=State 1, 뗌=State 2 | 4.1.0 | [공식] |

### 6.4 Scene

| 항목 | 내용 | 근거 |
|---|---|---|
| 만들기 | 스위치를 Scene으로 → Edit → 블록마다 On / Off / No Change | [공식] |
| 블록 Preset 로드 | Scene이 켜질 때 블록에 프리셋을 불러와 파라미터 변경 | [공식] |
| Doubling·Path Switch | A / B / No Change | [공식] |
| 2-State Scene | Switch State 1 옆 + → 두 번째 상태 작성, 상태별 LED 색 | [공식] |
| 재입력 | "누를 때마다 Scene On/Off" — 끌 때 블록이 이전 상태로 돌아가는지 미기재 | [공식][실기확인] |
| 설계 원칙 | 15 문서: 모든 블록을 On/Off로 명시, No Change 금지 | [추론] |

### 6.5 가상 기기 대조 노트 (v0.4.0, v0.4.1 보강 — S01 v5.2.0 원문, 웹 기기 탭에 그대로 반영)

| 항목 | 내용 | 근거 |
|---|---|---|
| 상판 | 왼쪽 MAIN(메인·헤드폰 음량)·엔코더(돌림·누름), 가운데 화면, 오른쪽 페달(토 끝까지 눌러 뱅크 전환), 아래 LED 막대 3 + 풋스위치 3, 스위치 사이 ▽(FS1+FS2)·△(FS2+FS3) 표시, 스위치 아래 길게 기능 STOMP/RIG·LOOPER·TUNER | [공식 3.1] |
| LED | 할당된 블록·Rig·Scene이 켜짐 = 밝게, 꺼짐 = 어둡게. Rig 모드에서는 Rig 색 | [공식 3.1·4.6] |
| 메인 화면 손동작 | 블록 탭 = 오른쪽 위 On/Off·X2, 두 번 탭 = 설정, 끌기 = 순서(사이 블록이 밀림), IN·OUT·MIX 두 번 탭 = 설정, Rig 이름 탭 → ◀▶·엔코더 / 두 번 탭 = 이름 / 아래로 끌기 = Rig 목록, + → New Rig | [공식 4.1.2·4.3] |
| 잔향 두 종류 | Rig 전환 뒤·블록 Off 뒤 잔향 이어짐 — Rig는 TAIL, 블록은 Tails 파라미터, 블록 설정은 Rig 설정에 영향 없음. FX Loop·USB Audio 사용 시 동작 안 함, NAM 블록이 있으면 Rig 전환 잔향 없음 — 두 설정을 섞은 결과는 H-38 | [공식 4.1.3·4.4.2] |
| Path Mix | 누를 때마다 위 줄 경로만 켜짐·아래 줄 무음 ↔ 반대, 분할 경로 Rig만. Scene의 Path Switch, 페달 Mix > A <Crossfade> B | [공식 4.3.2] |
| 삭제 확인 | Rig 삭제 = All Rigs 목록에서만(FS3 Delete·FS2 Cancel), 셋리스트에서는 목록에서 빼기 | [공식 4.3.6·4.9] |
| 튜너 | FS1 원음 Mute 켜고 끄기, FS2 Tempo, FS3 또는 Exit = 나가기, 오른쪽 화살표만 = 낮음 · 왼쪽만 = 높음 · 둘 다 = 맞음, Reference·Range·Tempo는 엔코더 | [공식 4.13] |
| 루퍼 | 화면 아래 START · RECORD(→ OVERDUB, LED 빨강 → 노랑) · (1/2) EXIT, FS3 → More…(FS1 X2 Length / 길게 1/2, FS2 Peel / 길게 Unpeel), FS3 길게 = 나가기(재생 계속), 한 루프 5분·오버덥 합계 20분·50레이어 | [공식 4.11] |
| 익스프레션 (v0.4.1) | Classic 토 스위치 = 다른 페달 동작·지금 페달 바이패스, Advanced = 이전 페달 값이 최대로 남은 채 유지(가상 기기에서 실제 값이 최대로 바뀜), Classic 할당 파라미터는 블록 화면에서 자물쇠·편집 불가, Advanced·Auto-Engage는 페달 표시, RANGE는 값 탭 → 엔코더(±1)·±5 단추 | [공식 4.6.3] |
| 외부 MIDI (v0.4.1) | 원리 > MIDI: CC#1(값 = 페달 위치)·14·16~20·21~26(Scene 1~6 → Bank A/B FS1~3 자리, H-11)·49~51(127 누름·0 뗌, 127만 = 그 스위치 길게 기능)·64(여러 번)·75~88(Block 1~14)·90~97·Program Change를 가상 기기로. 드럼·루퍼 세부·Practice Tool CC는 모형 없음 | [공식 4.21] |
| 보기 3종 (v0.4.1) | 기기 전체(상판 배치) · 화면 확대(터치스크린 크게, 조작부 한 줄) · 신호 흐름(같은 상태를 위→아래 그래프로: 분기·합류·꺼진 블록·Path Mix 무음·풋스위치·페달 대상·방금 바뀐 블록·No Change 점선·Scene 전환표). 스테레오가 되는 자리는 4.3.3 규칙에서 그린 그림 | [공식 4.3.3] + [개념] |
| 외관 (v0.5.1) | 본체 무광 검정 · **샴페인 골드**: 페달 옆면 세로 HEADRUSH 로고, 앞면 FLEX PRIME 글자, 풋스위치 위 사선 줄무늬 띠, MAIN·엔코더 노브 윗면(검은 널링 + 브러시드 금속 캡) · 풋스위치 = 육각 너트 크롬 스톰프 스위치, 위 숫자 1·2·3, 아래 –STOMP/RIG·–LOOPER·–TUNER(앞 줄표 = 길게), 사이 ▽·△ (RIG/BANK) 를 가는 선으로 연결 · LED = 줄무늬 띠 안의 알약 모양 빛 막대, 켜짐 흰빛 중심 + 할당 색 번짐 · 페달 = 사포형 고무 패드 · MAIN 눈금 0~11 · 상판 글자 흰색 | [리뷰 S104 사진] + [공식 S01 3.1 그림] |
| 화면 색 (v0.5.1) | 머리줄 검정, 보드 짙은 회색, 블록 = 페달 그림(Rig Page Graphics Modern/Classic) · 시스템 단추·켜짐 표시 = 민트(TAIL·MUTE/TEMPO/EXIT·On·CPU 막대·ASSIGN), 블록 ON = 파랑, 선택 = 민트 또는 흰 테 · 아래 풋스위치 칸 = 할당 색 채움(예: RHY 주황·LEAD 진보라·TAPE ECH 진초록), 글자 대문자·자간 넓음 · Hardware Assign 색 칸 9개 이상(초록·연두·노랑·주황·빨강·분홍·보라·파랑·하늘) | [공식 S01 4.1·4.5·4.6 캡처] + [리뷰 S104] |
| 아직 모름 | Setlist 진입 뒤 풋스위치 모드(H-36), 경로를 바꿀 때 블록 자리(H-37), FS1 Momnt와 모드 메뉴(H-39), Rig 로드 뒤 Bank·목록 끝에서 넘어가기(미확인), CC#14가 토 스위치와 같은지·CC#18/19의 "Bank"가 무엇인지·Bank A/B 길게 설정 없이 CC#20이 되는지·CC#49~51 127만 보냈을 때 길게가 언제 실행되는지(미확인), Scene 번호와 A1~B3 대응(H-11) | [실기확인] |

---

## 7. NAM · TONE3000 · Cloud

| 항목 | 내용 | FW | 근거 |
|---|---|---|---|
| NAM 파일 | 변환 없이 그대로(natively) 불러옴, 스피커까지 담은 풀 캡처는 표시됨 → 표시 없는 DI 캡처는 Cab/IR 필요, Cab/IR이 NAM 바로 뒤일 필요 없음 | 5.1.0 | [공식 S72] |
| NAM 블록 파라미터 | Model, Input −20~+20 dB, Output −20~+20 dB, Calibrate Input(On/Off, 메타데이터 없으면 비활성), Output Mode(Raw/Calibrated/Normalize), Gate(On/Off), Gate Threshold −100~0 dB, EQ(On/Off), Bass·Middle·Treble 0~10, Mode(Full/Lite, A2만) | 5.1.0 / 보정 5.2.0 | [공식] |
| 개수 한도 | A2 Full 2개(블록 2개 또는 블록 1개 더블링) / A2 Lite 4개(블록 2개 각각 더블링) / A1 1개(Standard·Lite·Feather·Nano) — 5.1.0은 Rig당 1개, 5.1 NAM FAQ의 "A2만 재생" 문구와 어긋남 [실기확인] | 5.2.0 | [공식 S01·S72] |
| 자동 Lite 전환 | NAM 캡처 3개 이상, 또는 NAM 블록 2개 앞에 스테레오 이펙트 | 5.2.0 | [공식] |
| 잔향 | NAM 블록이 있는 Rig는 Rig 전환 시 잔향 불가 → 같은 Rig 안 Switch Doubling 권장 | 5.1.0 | [공식] |
| TONE3000 | 메뉴 > HeadRush Cloud > 우하단 아이콘 → QR로 로그인 → Browse·Favorites·Uploads, Demo·Download | 5.1.0 | [공식] |
| HeadRush Cloud | 메뉴 > HeadRush Cloud (매뉴얼 4.17 본문은 "Browser icon"으로 표기 — File Browser인 "Browse"와 다른 아이콘), 첫 로그인 QR 등록, Featured / Browse(검색·필터·정렬·미리듣기·다운로드) / My Content(업로드한 Rig·Clone), NAM 파일 단독·Rig 포함 공유(5.1.0~) — **업로드는 즉시 공개** | 5.1.0 NAM | [공식 S01·S03·S68] |

---

## 8. MIDI

| 항목 | 내용 | 근거 |
|---|---|---|
| 단자 | MIDI In, MIDI Out/Thru: 3.5 mm, **Type A** 어댑터로 5핀 DIN 변환 | [공식] |
| USB-MIDI | USB-B에 클래스 컴플라이언트 장치 | [공식] |
| 수신 | Program Change(Rig 선택), Control Change(85개 항목, data/midi_cc.json), MIDI Clock | [공식] |
| 송신 | Program Change(설정 시), MIDI OUT 메시지, Thru | [공식] |
| 클럭 | 수신만 가능, 내부 클럭은 송신 안 됨 (매뉴얼 4.19.8 "which will not be sent out" — FAQ …403의 "sends and receives"와 충돌, 매뉴얼 기준) | [공식 S01 vs S06] |
| 설정 | Global Settings > MIDI: MIDI Thru, Receive MIDI Clock, Prog Change(Send/Recv), MIDI Channel(Omni, 1~16) | [공식] |
| CC 값 규칙 | 대부분 값(0~127)과 상관없이 실행. CC#1·#2 = 값이 곧 페달 위치, CC#49~51 = 127(누름) 뒤 0(뗌)을 짝으로 — 127만 보내면 그 스위치의 길게(Hold) 기능 실행, CC#64 = 여러 번 보내 탭 템포. 반응이 이상하면 컨트롤러의 CC Toggle / Momentary 모드를 바꿔 보라고 권고 | [공식 S01 4.21] |
| 웹에서 연습 | 기기 탭 > 원리 > MIDI: 위 CC를 눌러 가상 기기가 어떻게 바뀌는지와 받은 순서를 봄 (실제 MIDI 통신 아님) | [개념] |
| 파라미터 직접 제어 | 블록 파라미터를 CC로 직접 바꾸는 표는 없음 → 익스프레션(CC#1·#2)에 할당한 파라미터만 연속 제어 가능 | [공식 표 기반 추론] |

---

## 9. 연습·유틸리티

| 기능 | 핵심 | FW | 근거 |
|---|---|---|---|
| Tuner | FS3 1초 이상, Tuner Reference(Hz), Range(GUITAR/BASS), Tempo — 튜너 화면에서 FS1 또는 Mute = 원음 뮤트 켬/끔(들어간 직후 기본 상태 H-19), FS2 = 탭 템포, FS3 = 나가기 | Range 4.1.0 | [공식 S01 4.13] |
| Volume 0 %에서 튜너 | Global Settings > Expression Pedal > Engage Tuner when Vol is at 0% | 5.1.0 | [공식] |
| Looper | 최대 50레이어, 레이어당 5분, 총 20분, Peel/Unpeel, Threshold, Count-In, Global Tempo Sync, Insert는 MIDI로만, Source = Pre(체인 앞)/Post(체인 뒤) | — | [공식 S06·S01 4.11] |
| Metronome | Global Tempo, Sound 5종, Level, Time Sig(0 = 강박 없음), Output(선택지는 매뉴얼에 없음 — 클릭이 FOH로 새는지 H-31) | — | [공식] |
| Drum Machine | 16키트(1개 기본, 15개 Activations에서 Wi-Fi 다운로드), 134스타일·15장르, Next Pattern(메인 스위치 동작), Auto-Tempo(스타일을 바꾸면 템포 초기화 — 곡 템포를 지키려면 Off), 익스프레션 "Intensity" on Drum Mach. Page(On이면 드럼 화면에서 페달 = Intensity) | 5.0.0 | [공식 S01 4.10·4.19.9] |
| Practice Tool | 내장 저장소·Dropbox·TIDAL(DJ Extension) 곡, 루프(파형 위 노란 화살표 또는 FS)·속도(Tempo, 음정 유지·±10%)·피치(반음, 속도 유지)·Volume, 풋스위치 6뱅크(FS3로 넘김: 1 재생/정지 · 2 Loop In/Out · 3 되감기/빨리 감기 · 4 이전/다음 곡 · 5 볼륨 −/+ · 6 속도 −/+), 나가기 = FS3 길게, 바로 열기 = FS1 길게 → FS3 → FS2 길게 (23 문서 1장) | 5.0.0 TIDAL | [공식 S01 4.14·4.5] |
| Hands-Free | 풋스위치·페달로 파라미터 편집 (3뱅크) | — | [공식] |
| Lock Screen | 터치 잠금, LockScreenLogo 이미지(800×400 권장) | — | [공식] |
| Clock | Clock·Timer·Stopwatch — Show on Rig Edit Page가 On이면 CPU 미터를 가림 (5장) | 5.1.0 | [공식 S01 4.19.1] |

---

## 10. 무선·USB·파일

| 기능 | 핵심 | FW | 근거 |
|---|---|---|---|
| Bluetooth | 오디오 수신 전용(무선 헤드폰으로 내보내기 불가), 기본은 전원과 함께 꺼짐·Always On 선택, Bluetooth In Level −60~+12 dB, 기기 Forget/Reset — 4.1.1 이후로 업데이트하면 다시 페어링(끊김 방지) | In Level 4.1.1 | [공식 S01 4.19.3·S02] |
| Wi-Fi | 펌웨어 업데이트, Cloud, Dropbox, Remote, Reset Wi-Fi Settings(4.1.1) | — | [공식 S01 4.19.4] |
| HeadRush Remote | Wi-Fi 연결 → HeadRush Remote On (메뉴 위치 표현이 문서마다 다름 — 매뉴얼: Wi-Fi를 켠 뒤 Remote를 켬 / FAQ: Wi-Fi 페이지 / 지원 문서: Global Settings > Wi-Fi에서 항목을 더블탭해 IP 확인 → [실기확인]) → headrushflexprime.local 또는 IP, Authorize with PIN, New Connection Attempts DENY, Reset — 기기 API에 인증이 없다는 커뮤니티 보고 [S81] → 공용 Wi-Fi에서는 PIN On·DENY, 쓰고 나면 끔 [추론] | 4.0.0 / PIN 5.0.0 | [공식 S01 4.19.5·S70] |
| Remote 권장 환경 | 7" 이상 화면의 컴퓨터·태블릿 + 기본 브라우저(Windows Edge, macOS·iOS Safari, Android Chrome) — 휴대폰은 권장 목록에 없음, 처음 연결에서 "not found"면 공유기 재시작 | — | [공식 S01 4.22·리뷰 S78] |
| USB Audio | 24-bit 44.1/48/96 kHz, **Flex → 컴퓨터** 4ch(1·2 = 1/4" 출력과 같은 처리음 L/R, 3·4 = 효과 없는 기타 모노) / **컴퓨터 → Flex** 4ch(1·2 = 메인·헤드폰으로 직행, 3 = 리앰프 입력, 4 = 미사용), USB Mode: Live/DAW(모니터링 지연 방지)/Reamp, USB In Level −60.0~+12.0 dB, 샘플레이트 변경 = USB Audio Off → 선택 → On → DAW 재시작, Windows 드라이버 필요·Mac 불필요, USB Audio를 켜면 스필오버 꺼짐 — FAQ …402의 "6 in / 4 out"은 매뉴얼·FAQ …403과 달라 매뉴얼 기준 | — | [공식 S01 4.15.2 vs S67] |
| USB Transfer | 컴퓨터에서 "HeadRush" 대용량 저장장치로 표시, Rig·Setlist·Block Preset·Loop·Clone·IR·Practice Tool 곡·LockScreenLogo 복사, 폴더·zip 전송 불가, 변경은 즉시 반영·취소 불가, 꺼내기 후 기기에서 Sync(꺼내지 않으면 손상 가능), 컴퓨터 Windows 10 / macOS 11 이상 + USB 2.0 — **기기 파일 전체에 닿는 유일한 길** | — | [공식 S01 4.15.1·S02] |
| File Browser | 메뉴 > Browse: Delete·Rename·Load, Dropbox 연결 시 Rig·Clone·IR·곡 불러오기 — 지원팀 답변 전언: 기기 → Dropbox 저장은 없고 복원은 한 파일씩 [사용자 S80], Export 버튼 유무 H-33 | — | [공식 S01 4.8] |
| USB-A | 매뉴얼 File Browser 항목에 USB-A 저장장치 언급이 있으나 FAQ는 "USB-A 없음", 사양표에도 USB-B만 → USB 메모리는 쓸 수 없다고 판단 | — | [공식 문서 간 불일치] + [추론] |
| 펌웨어 업데이트 | 메뉴 > Firmware Update: Wi-Fi 또는 컴퓨터 업데이터 — USB로 파일은 옮겨지는데 업데이트만 안 되면 USB Transfer 모드로 들어간 것(컴퓨터를 꽂기 전에 Firmware Update 선택) | — | [공식, 타 기종 S74] |
| 공장 초기화 | 전원 켤 때 FS2+FS3 → Loop·Rig·Setlist·IR·Clone·Preset·설정 삭제, Cloud·Dropbox 로그아웃 — FAQ는 같은 조합을 "공장 Rig 복원"으로도 쓰고 다른 기종 문구("two right footswitches on the bottom row")가 섞여 있음 → 어느 쪽이든 전체 삭제로 보고 먼저 백업 | — | [공식 S06·S67] |
| 익스프레션 캘리브레이션 | 인코더 + FS2를 누른 채 전원 ON → FS1 초록 → toe-up에서 FS1 → toe-down에서 FS2 → 가운데에서 FS3 → 정상 부팅 (16 문서 0장) — **FS2+FS3(공장 초기화)과 혼동 금지** | — | [공식 S71] |

---

## 11. 기능 간 충돌·주의 (모아 보기)

| 상황 | 결과 | 대응 | 근거 |
|---|---|---|---|
| On Press 사용 | 매뉴얼 4.6.1 "Hold functions are not accessible", 4.0.0 노트 "disables hold functionality", 4.19.1은 "some footswitch functionality"로 표현 [공식 S01·S05] → Bank B·Looper·Tuner 길게 누르기 불가, FS1 길게(모드 메뉴)·Stomp 동시 누름까지 영향받는지는 H-23 | 튜너는 터치 Menu > Tuner [공식 4.13], 루퍼·튜너는 Hold Functions를 일반 스위치에 할당, **Bank B는 MIDI CC#20 또는 CC#24~26만** [공식 S01 4.21·S05], 기능별 범위는 [실기확인 H-23], 3 Scene 전용 설계는 13 문서 | [공식]·[실기확인] |
| 저장 안 된 Rig(*) | 블록 추가·삭제·이동, 블록 프리셋 변경, Hardware Assign 변경이 *를 만듦 → * 상태에서 다른 Rig를 부르면 Cancel / Save New Rig / Save / Discard 창이 떠 전환이 멈춤 | 공연 전 모든 Rig 저장, Confirm Unsaved On 유지 (Off 동작 H-29, Scene Preset 로드의 * 여부 H-28) | [공식 S01 4.3.4] |
| Momnt 할당 | 그 스위치의 기본 Hold 기능 사라짐 | FS2·FS3에는 Momnt 피하기 | [공식] |
| 외장 페달 On | 내장 토 스위치가 Classic에서는 A 블록 On/Off만, Advanced에서는 아무 동작 안 함 | 외장 페달 사용 Rig는 Classic 기준 설계 | [공식] |
| Classic 모드 | 페달에 할당된 파라미터는 다른 화면에서 편집 불가(잠금) | 편집 시 Advanced·Auto-Engage | [공식] |
| FX Loop·USB Audio | Tail Spillover 미작동 | 공간계 Rig는 FX Loop 미사용 | [공식] |
| NAM 블록 | Rig 전환 잔향 불가 | Switch Doubling | [공식] |
| C-Verb | Rig당 1개 | 두 번째 공간계는 일반 리버브 | [공식] |
| Global EQ | 매뉴얼은 1/4" 출력에 적용한다고만 기재 [공식], 헤드폰 출력 적용 여부는 미기재 [실기확인 H-02] | 확인 전까지 헤드폰(방식 A) 보정은 Rig 내 EQ | [공식]·[실기확인] |
| 보컬 FX | 매뉴얼 4.4.2는 "guitar and vocal effects"라고 쓰지만 FAQ는 "보컬 FX 없음" | FAQ 기준으로 보컬 FX 없음으로 간주, 모델 목록(data/)은 Prime 페이지 기준이라 Flex Prime 실제 목록 [실기확인] | [공식 문서 간 불일치] |

### 11.1 공식 문서끼리 어긋나는 곳 (원문 대조, v0.3.1)

- 같은 혼동을 반복하지 않도록 원문 자체의 불일치를 모아 둠 — 이 프로젝트는 괄호 안 기준을 따름
- 매뉴얼 v5.2.0 [S01]
  - 3.2: 없는 "phones volume knob"을 언급 → 실제는 Main 노브(Main·Phones 함께)
  - 4.8·4.14: 없는 USB-A 포트·USB 저장장치를 언급 → FAQ·사양표 기준 USB-A 없음
  - 5.1 사양표: FX send를 "input", return을 "output"으로 뒤바꿔 씀 → 3.2 단자 설명 기준
  - 4.19: Menu 아이콘을 "upper-right"로 씀 → 다른 절은 모두 왼쪽 위
  - 4.3.2 "Patch Switch"와 4.6.2 "Path Switch"는 같은 항목
  - 드럼머신 뱅크 3의 STOP과 RESTART가 둘 다 "FS1 누름"으로 적힘 → 실기확인
- FAQ …402 [S67]·…403 [S06]
  - 블루투스 설명에 다른 기종 이름 "The Core"가 들어 있음
  - 클록을 "sends and receives"로 씀 → 매뉴얼 4.19.8(수신만) 기준
  - 초기화 조합을 "two right footswitches on the bottom row"로 씀(스위치가 3개뿐인 기기와 맞지 않음) → FS2+FS3로 보고 전체 삭제로 간주
  - …402는 USB를 "6 channels in"으로 씀 → 매뉴얼 4.15.2(4 in / 4 out) 기준
- NAM: 5.1 NAM FAQ [S72] "A2만 재생" vs 5.2.0 매뉴얼 A1 1개 명시·5.2.0 노트 "A1 필터 표시 수정" → 매뉴얼 기준, A1 실제 로드는 실기확인
- Hold Functions: 4.0.0 노트 [S05]에만 있고 5.2.0 매뉴얼에는 설명이 없음 → 노트 기준(View·Hands-Free·Looper·Tuner, Bank A/B 없음)
- 리뷰 표기: Guitar World는 5.0의 오버드라이브를 "Timmy OD"로 적었으나 공식 이름은 Jimmy OD [리뷰 S77 vs 공식] → 공식 이름

---

## 12. 기능별 튜토리얼 (data/tutorials.json에서 생성)

- 모든 단계는 매뉴얼 원문 기준(DOCUMENT) — 사용자 기기에서 실행해 확인한 것이 아님 (HARDWARE TEST REQUIRED)
- 웹 매뉴얼 배우기 탭에서 단계별 진행 상태(완료·건너뜀·실패)를 기록할 수 있음

<!-- BEGIN GENERATED tutorials -->
### 12.1 처음 사용 (순서대로)

#### F01 연결: Flex Prime → THR-II (방식 A)

- 무엇: Flex Prime 헤드폰 출력을 THR-II AUX 입력에 3.5 mm 스테레오(TRS) 케이블로 연결해 THR을 풀레인지 스피커로 씀
- 왜: AUX는 THR의 앰프 모델을 거치지 않음 → Flex의 앰프·캐비닛 소리를 그대로 들음, 스테레오 유지 (05 문서 3장)
- 메뉴: 케이블: Flex PHONES(3.5 mm) → THR AUX(3.5 mm)
- 단계
  1. THR의 AUDIO·GUITAR 노브를 최소, Flex 상판 Main 노브를 9시로 → 성공: 연결 순간 큰 소리가 나지 않음 / 안 되면: 소리가 크면 바로 THR AUDIO를 내림
  2. 케이블을 Flex PHONES → THR AUX에 연결 → 성공: 양쪽 단자 끝까지 꽂힘 / 안 되면: 한쪽만 들리면 TRS(링 2개) 케이블인지 확인
  3. 연주하면서 THR AUDIO를 12시까지 올림 → 성공: 깨끗한 소리, 거친 찌그러짐 없음 / 안 되면: 찌그러지면 Flex Main ↓ 후 THR AUDIO ↑ (출력 쪽을 낮춤)
  4. 이후 전체 음량은 Flex Main으로 조절 → 성공: Main으로 음량이 고르게 변함 / 안 되면: 변화가 없으면 PHONES가 아닌 1/4" 출력에 꽂았는지 확인
- 값의 의미
  - Main 노브: Main 출력과 Phones 출력 레벨을 함께 조정 [공식 S01]
  - THR AUDIO 노브: AUX·USB·Bluetooth 소리 음량 [공식 S20]
  - +18 dBu / −10 dBu: Flex 매뉴얼 표기 출력 레벨(최대치로 추정 [추론])과 THR 사양표 "Input Level"(공칭인지 미기재) · 표기값끼리의 차이라 실제 남은 헤드룸과 같지 않음 [추론]
- 예상 결과: THR에서 Flex Rig 소리가 깨끗하게 나옴
- 충돌·주의
  - 헤드폰을 THR PHONES에 꽂으면 THR 스피커가 꺼짐 [공식 S20 p.5] · Extended Stereo도 꺼지는지는 매뉴얼에 없음 [실기확인]
  - Global EQ가 헤드폰 출력에 적용되는지 미확인 → 보정은 Rig 안 EQ (H-02)
- 근거: S01 3.1 Top Panel, S20 Connection, 05 문서 3장 · 검증: DOCUMENT · 실기 항목 H-02, H-03

#### F02 Global Settings 필수 설정 (전 Rig 공통) (펌웨어 4.0.0 이상)

- 무엇: 모든 Rig가 이 프로젝트의 가정(Hold로 Bank B, 튜너, 자동 할당 끔)대로 동작하게 하는 전역 설정
- 왜: Rig 설계(15 문서)가 이 설정을 전제로 함 · 다르면 Bank B 진입·튜너·페달 동작이 문서와 달라짐
- 메뉴: 메뉴 > Global Settings > General / Expression Pedal / Info
- 단계
  1. General > Footswitch Function = On Release → 성공: Hold 기능 사용 가능 / 안 되면: On Press면 Bank B를 Hold로 못 감 (13 문서 CORE-ALT-LITE는 예외 설계)
  2. General > Assign Looper Footswitch = Bank A/B (FS2 길게) → 성공: FS2 길게 누르면 Bank가 바뀜 / 안 되면: Looper가 열리면 설정을 다시 확인
  3. General > Assign Tuner Footswitch = Tuner (FS3 길게) → 성공: FS3 길게 = 튜너 / 안 되면: —
  4. General > Auto Assign Footswitches = Off, Add Cab with Amp = Off → 성공: 블록 추가 시 스위치·캐비닛이 자동으로 바뀌지 않음 / 안 되면: —
  5. General > Date & Time > Show on Rig Edit Page = Off (5.1.0~ 항목 [공식 S03]) (펌웨어 5.1.0 이상) → 성공: 메인 화면 왼쪽 위에 CPU 미터가 보임 / 안 되면: On이면 Clock·Timer·Stopwatch가 CPU 미터와 블루투스·Wi-Fi 표시 자리에 뜸 [공식 S01 4.19.1]
  6. General > Confirm Unsaved = On 유지 → 성공: 저장 안 한 Rig를 떠날 때 확인 창 / 안 되면: Off일 때 편집이 버려지는지는 H-29
  7. Expression Pedal > Engage Tuner when Vol. is at 0% = Off (5.1.0~ 항목 [공식 S03] · 그보다 낮으면 메뉴에 없음) (펌웨어 5.1.0 이상) → 성공: 볼륨 페달을 힐로 내려도 튜너가 열리지 않음 / 안 되면: On이면 볼륨 스웰 중 튜너가 열려 FS 기능이 바뀜
  8. Info에서 펌웨어 버전 확인 → 00 문서 장비 표에 기록 → 성공: 5.2.0이면 이 매뉴얼과 같은 기준 / 안 되면: 낮으면 08 문서에서 없는 기능 확인 (웹 홈에서 버전 선택)
- 값의 의미
  - On Release / On Press: 발을 뗄 때 / 누르는 순간 동작. 기본값은 On Release [공식 S06·S05], On Press는 Hold 기능 사용 불가 [공식 S01 4.6.1]
  - Bank A/B: Rig당 3스위치 × 2뱅크 = 6개 할당 [공식 S01 4.6.1]
- 예상 결과: Hold로 Bank 전환, FS3 길게 튜너
- 충돌·주의
  - Momnt 할당 스위치는 기본 Hold 기능을 잃음 [공식 S01 4.6.1]
- 근거: S01 4.19.1 General, S01 4.19.9 Expression Pedal, S01 4.6.1 · 검증: DOCUMENT · 실기 항목 H-01, H-15, H-27

#### F03 튜닝

- 무엇: 내장 튜너로 기타 조율
- 왜: 6번 현 진단(04)·피치 블록(Drop Tune·Wham)은 정확한 조율이 전제
- 메뉴: FS3 1초 이상 누름, 또는 메인 화면 좌상단 Menu → Tuner
- 단계
  1. FS3를 1초 이상 누름 (On Press면 터치: Menu → Tuner) → 성공: 튜너 화면 / 안 되면: Looper/다른 기능이 열리면 F02 설정 확인
  2. Tuner Reference = 440 Hz, Range = GUITAR 확인 → 성공: — / 안 되면: —
  3. 줄마다 초록 화살표 두 개가 켜질 때까지 조율 → 성공: 양쪽 초록 / 안 되면: —
  4. FS3를 눌러 나감 → 성공: 메인 화면 / 안 되면: —
- 값의 의미
  - Tempo (튜너 화면 FS2): 튜너 화면에서 FS2를 박자에 맞춰 눌러 탭 템포 (Rig Tempo Current일 때만 의미) [공식 S01 4.13]
  - Mute (튜너 화면 FS1): 드라이 기타 소리 뮤트 켬/끔 · 무대에서 튜닝 소리를 내지 않기 [공식 S01 4.13]
- 예상 결과: 모든 줄 A4 = 440 Hz 기준 조율
- 충돌·주의
  - 튜너 화면에서 FS1 또는 Mute = 원음 뮤트 켬/끔 [공식 S01 4.13] · 들어간 직후 기본 상태는 H-19
- 근거: S01 4.13 Tuner · 검증: DOCUMENT · 실기 항목 H-19

#### F04 빈 Rig 만들기와 블록 추가

- 무엇: 새 Rig를 만들고 Amp → Cab만 넣은 진단용 Rig 작성 (04 문서 3장 공통 준비)
- 왜: 블록이 적은 Rig로 시작해야 소리 변화의 원인을 구분할 수 있음
- 메뉴: 메인 화면 우상단 + → New Rig / 빈 슬롯 탭 → 블록 종류 → 블록 → 프리셋
- 단계
  1. 메인 화면 우상단 + → New Rig → 성공: 빈 14슬롯 Rig / 안 되면: —
  2. 빈 슬롯 탭 → Amp → 모델 선택 → 프리셋 선택 → 성공: 슬롯에 앰프 그림 / 안 되면: Add Cab with Amp가 On이면 캐비닛이 함께 들어옴 (F02)
  3. 다음 빈 슬롯 → Cab → 캐비닛 선택 → 성공: Amp 뒤에 Cab / 안 되면: 순서가 틀리면 블록을 끌어 옮김
  4. 블록을 두 번 탭해 설정 화면 확인 → 뒤로 → 성공: 파라미터 화면 / 안 되면: —
  5. 좌상단 CPU 미터 확인 → 성공: 낮음 / 안 되면: —
- 값의 의미
  - CPU 미터: 100 %에 가까우면 팝·클릭 발생 가능 [공식 S01 4.3.1], 85 %는 프로젝트 안전 여유값 [추론]
  - 같은 종류 블록 개수: 제한 없음, 단 CPU 한도·C-Verb Rig당 1개·NAM 개수 한도(18 문서) 예외 [공식 S01]
- 예상 결과: Input → Amp → Cab → Output 진단 Rig
- 충돌·주의
  - 블록 순서와 풋스위치 배치는 별개 [공식 S01 4.1.2]
- 근거: S01 4.3.1 Creating a New Rig, S01 4.1.2 Basic Operations · 검증: DOCUMENT

#### F05 입력·출력 확인 (In / Out 아이콘)

- 무엇: Rig별 입력 게인·게이트와 출력 음량·폭 설정
- 왜: 6번 현 과다·게이트 끊김 문제의 앞단 원인을 분리 (04 E06)
- 메뉴: 메인 화면 In 아이콘 두 번 탭 / Out 아이콘 두 번 탭
- 단계
  1. In 두 번 탭 → Input Gain 0.0 dB, Gate Thrsh 확인 → 성공: In 화면 입력 미터가 끝까지 차지 않음 · 이 미터는 Input Gain **앞** 신호를 잼 [공식 S01 4.4.2] / 안 되면: 6번 현 강타 시 꽉 참 = 기타 신호 과다 → 기타 볼륨·픽업 높이 낮춤 (Input Gain과 무관한 미터) · Input Gain 효과는 첫 블록 Advanced Block Edit 입력 미터로 확인 [공식 S01 4.4.2, 판단 추론]
  2. Gate Thrsh 흰 선을 미터 눈금자로 사용 (04 3.0) → 성공: 현별 피크 기록 / 안 되면: 측정 후 원래 값으로 되돌림
  3. Out 두 번 탭 → Rig Vol 0.0 dB(기준), Rig Width 확인 → 성공: — / 안 되면: Rig Width 0 %면 모노 [공식 S01 4.3.3]
- 값의 의미
  - Input Gain: −60.0 ~ +12.0 dB [공식 S01]
  - Gate Thrsh: −120.0 ~ 0.0 dB, 미터 위 흰 선 [공식 S01] · 이 미터는 Input Gain 앞이므로 Input Gain을 바꿔도 게이트가 열리는 지점은 그대로일 수 있음 [추론, 실기확인]
  - Gate: 1 ~ 3000 ms [공식 S01]
  - Rig Vol: −60.0 ~ +36.0 dB, Rig 간 음량 정합 [공식 S01]
  - Rig Width: 0 ~ 100 % [공식 S01]
- 예상 결과: 입력 클리핑 없음, Rig 음량 기준 설정
- 충돌·주의
  - 입력 잠금(빨강)이면 전역 고정 · Rig별 값이 아님 [공식 S01]
- 근거: S01 4.4, 07 문서 5장 · 검증: DOCUMENT · 실기 항목 H-04

#### F06 Rig 저장 (Scene A1 상태에서)

- 무엇: Rig 저장과 Block Preset 저장의 차이를 알고 저장
- 왜: Rig를 불러온 직후 상태 = 저장할 때의 블록 상태 → A1 Scene에서 저장해야 예측 가능 (15 문서 R5)
- 메뉴: 우상단 Save → Save / Save New Rig (블록 설정 화면의 Save는 Block Preset)
- 단계
  1. A1 Scene을 켠 상태로 만듦 → 성공: 블록 상태가 A1과 같음 / 안 되면: —
  2. 익스프레션 A/B 중 기본으로 쓸 쪽을 선택 (토 스위치) → 성공: 저장 시 A/B 선택도 저장됨 [공식 S01 4.6.3] / 안 되면: —
  3. 우상단 Save → Save (덮어쓰기) 또는 Save New Rig (새 이름) → 성공: 이름 옆 * 표시가 사라짐 / 안 되면: Hardware Assign 변경도 Rig 저장이 필요 [공식 S01]
- 값의 의미
  - * 표시: 저장 안 된 변경 [공식 S01]. 블록 On/Off·노브·페달 조작은 *를 띄우지 않지만 저장 시 함께 저장 [공식 S01]
  - Block Preset: 블록 1개의 설정 · 여러 Rig에서 불러옴, Scene이 불러올 수도 있음 (data/presets.json)
- 예상 결과: 다시 불러오면 A1 톤
- 충돌·주의
  - Rig 파일이 Block Preset을 참조하는지 복사하는지 미확인 (22 문서)
- 근거: S01 4.3.4 Saving a Rig, S01 4.4.3 Saving a Block Preset · 검증: DOCUMENT

#### F07 Scene 3개 만들기

- 무엇: FS1~3을 Scene으로 지정하고 블록마다 On/Off 지정
- 왜: 한 번 밟아 여러 블록을 동시에 바꿈 · 곡별 Rig의 기본 단위
- 메뉴: 메인 화면 우상단 풋스위치 아이콘 → Hardware Assign → 스위치의 Latch/Momnt/Scene 탭 → Scene → Edit
- 단계
  1. Hardware Assign에서 FS1의 Latch/Momnt/Scene을 눌러 Scene 선택 → 성공: Edit 버튼이 보임 / 안 되면: —
  2. Edit → 블록마다 On / Off / No Change 지정 (이 프로젝트는 Scene 관리 블록에 On/Off만) → 성공: 모든 블록에 값 / 안 되면: No Change를 쓰면 이전 Scene에 따라 결과가 달라짐 (R2)
  3. Switch-Doubling·분기 경로가 있으면 Doubling Switch / Path Switch = A 또는 B → 성공: — / 안 되면: Scene Doubling Switch로 안 바뀌면 남는 풋스위치를 Signal Chain > Doubling: A <Switch> B에 할당 (4.1.4) · Scene 전환 기재: 4.6.2·4.0.0 노트 [공식 S01·S05] · 결과 H-07
  4. 색 선택 → 뒤로 → Edit 아래 이름 칸을 탭해 이름 입력 → 성공: 스위치 표시에 Scene 이름 / 안 되면: —
  5. FS2·FS3도 같은 방식 → Rig 저장 (F06) → 성공: 세 스위치가 Scene / 안 되면: —
- 값의 의미
  - On / Off / No Change: Scene이 켜질 때 블록을 켬 / 끔 / 그대로 둠 [공식 S01 4.6.2]
  - Preset 필드: Scene이 켜질 때 블록 프리셋을 불러와 파라미터를 바꿈 [공식 S01 4.6.2] · 끊김 H-08
  - 2-State: Switch State 1 옆 + → 한 스위치에 두 상태 [공식 S01 4.6.2]
- 예상 결과: FS1~3으로 세 음색 전환
- 충돌·주의
  - 켜진 Scene을 다시 누를 때 동작 미기재 → 공연에서 연속 입력 금지 (R7, H-06)
- 근거: S01 4.6.1 Footswitches, S01 4.6.2 Scenes, 15 문서 · 검증: DOCUMENT · 실기 항목 H-06, H-07, H-08

#### F08 Setlist 만들기

- 무엇: 합주 순서대로 Rig를 묶은 목록
- 왜: 곡 전환을 FS 동시 누름(Stomp) 또는 Rig/Setlist 모드로 순서대로 할 수 있음
- 메뉴: Setlists 화면 우상단 + → 왼쪽 Rig 목록 탭(끝에 추가) → Save / Save New Setlist
- 단계
  1. Setlist 화면 우상단 +  → 성공: 왼쪽 = 전체 Rig, 오른쪽 = Setlist / 안 되면: —
  2. 왼쪽 Rig를 탭해 추가, 길게 눌러 끌면 원하는 위치 → 성공: 같은 Rig 여러 번 추가 가능 / 안 되면: —
  3. 필요하면 [Empty] + 로 빈 칸 삽입 → 성공: Rig/Hybrid 모드에서 해당 스위치 비활성 / 안 되면: Stomp 모드 동작은 H-17
  4. Save New Setlist → 이름 → Save → 성공: Setlist 생성 / 안 되면: Cancel은 저장 없이 나감
- 값의 의미
  - Stomp 모드 FS1+FS2 / FS2+FS3: 이전 / 다음 Rig [공식 S01 4.5.1]
- 예상 결과: 합주 순서 Setlist
- 충돌·주의
  - Rig 전환 시 NAM이 있는 Rig는 잔향 끊김 [공식 S01]
- 근거: S01 4.9 Setlists · 검증: DOCUMENT · 실기 항목 H-17

#### F09 6번 현 진단 기록 시작

- 무엇: 진단 탭에서 E01~E16을 실행하고 측정값·환경을 기록
- 왜: 원인 확률은 측정으로만 좁힘 (04 문서 0장)
- 메뉴: 웹 매뉴얼 진단 탭 / 04 문서 3장
- 단계
  1. F04의 진단 Rig 준비, 현 상태·픽업 위치 기록 → 성공: 기록 카드에 환경 입력 / 안 되면: —
  2. E04: Gate Thrsh 눈금으로 6현 개방음 피크 3회 평균 → 성공: 현별 값 저장 / 안 되면: 피킹 편차 크면 반복
  3. 검사 순서대로 진행, 조정 전후를 같은 조건으로 비교 → 성공: 결과·후속 조치 기록 / 안 되면: E11은 헤드폰 확인 전 보류 (H-25)
  4. 진단 탭 > 내보내기(JSON/Markdown)로 백업 → 성공: 파일 저장 / 안 되면: 브라우저 저장소가 지워질 수 있음
- 값의 의미
  - 상대 피크: 입력 미터 눈금 기준 비교 · 측정기 dB 아님 [추론]
- 예상 결과: 측정 근거가 있는 원인 후보
- 근거: 04 문서 · 검증: DOCUMENT · 실기 항목 H-04, H-25

### 12.2 기능별 튜토리얼

#### T01 Bank A/B (Scene 6개) (펌웨어 4.0.0 이상)

- 무엇: Rig당 두 번째 뱅크 3스위치 사용
- 왜: 곡 하나에 Scene 4~6개가 필요할 때
- 메뉴: Global Settings > General > Assign Looper/Tuner Footswitch = Bank A/B 또는 Hardware Assign에서 FS3 Hold → Bank A/B
- 단계
  1. Footswitch Function = On Release 확인 → 성공: — / 안 되면: On Press는 Hold 불가 [공식 S01 4.6.1]
  2. FS2 Hold = Bank A/B (프로젝트 표준) → 성공: FS2 길게 = 뱅크 전환 / 안 되면: —
  3. Hardware Assign에서 Bank B 스위치 3개에 Scene 지정 → 성공: Hardware Assign 안에서도 Hold로 편집 뱅크 전환 / 안 되면: —
- 값의 의미
  - MIDI CC#20: Bank A/B 전환 (data/midi_cc.json, 매뉴얼 4.21) · 외부 CC 기능 확장은 4.1.0 노트 [공식 S04], CC#20이 그때 들어왔는지는 [추론]
  - MIDI CC#24~26: Scene 4~6 직접 호출 · On Press에서 Bank B 대체 · 스위치 누름은 127 뒤 0 송신 (127만 보내면 Hold 기능 실행) [공식 S01 4.21]
- 예상 결과: A1~A3 / B1~B3
- 충돌·주의
  - On Press: Hold Functions에도 Bank A/B 없음 (View·Hands-Free·Looper·Tuner만 [공식 S05]) → Bank B는 MIDI CC#20 또는 CC#24~26 [공식 S01 4.21] · H-15
  - B3에 A1 복사 → Bank B에서 바로 기본 톤 복귀 (프로젝트 관례)
- 근거: S01 4.6.1, S01 4.19.1 · 검증: DOCUMENT · 실기 항목 H-15

#### T02 Switch-Doubling (앰프·캐비닛 A/B) (펌웨어 4.0.0 이상)

- 무엇: 한 슬롯에 앰프(또는 캐비닛·IR) 두 개를 넣고 위/아래를 전환
- 왜: 블록을 늘리지 않고 클린/하이게인 앰프 전환 (HYSTERIA·MASTER-D)
- 메뉴: 블록 탭 → 우상단 X2 → Switch-Doubling / Hardware Assign > Signal Chain > Doubling: A <Switch> B
- 단계
  1. 앰프 블록 탭 → X2 → Switch-Doubling → 성공: 슬롯에 위·아래 두 모델 / 안 되면: Stereo-Doubling이면 둘 다 항상 켜짐
  2. 위(A)·아래(B) 모델을 각각 선택 (캐비닛도 같은 방식, B 마이크는 따로) → 성공: — / 안 되면: B 마이크를 정하지 않으면 기기 값 그대로 (웹은 'B 미설정' 표시)
  3. 전환 방식: Scene Editor Doubling Switch = A/B (4.6.2) 또는 풋스위치 Signal Chain > Doubling: A <Switch> B (4.1.4) [공식 S01·S05] · 이 프로젝트는 Scene 전환 → 성공: Scene을 바꾸면 A/B가 따라 바뀜 (Scene만으로 되는지는 H-07) / 안 되면: Scene 6개를 모두 쓰면 남는 스위치가 없음 → Scene Doubling Switch만으로 되는지 H-07
  4. Scene마다 Doubling Switch = A 또는 B (R4) → 성공: 도착 Scene만으로 A/B 결정 / 안 되면: —
- 값의 의미
  - Stereo-Doubling: 두 모델을 좌우에 동시 사용 → 스테레오 [공식 S01 4.1.4]
  - Switch-Doubling: 위/아래 중 하나만 사용 [공식 S01 4.1.4]
  - Both: A-B-C-D: 분기 경로 위·아래에 Switch-Doubling이 하나씩 있을 때 네 조합 순환 [공식 S01 4.1.4]
- 예상 결과: 같은 Rig 안에서 앰프 전환, 잔향 유지
- 충돌·주의
  - CPU: 두 모델 동시 처리 가능성 [추론] → S-02
  - 더블링(X2)을 쓰면 신호가 스테레오가 됨 [공식 S01 4.3.3]
- 근거: S01 4.1.4 Amp/Cab Doubling, S01 4.6.2 · 검증: DOCUMENT · 실기 항목 H-07, H-12

#### T03 익스프레션: Classic / Advanced / Auto-Engage

- 무엇: 내장 페달에 파라미터 할당과 모드 선택
- 왜: 와우·볼륨·와미·믹스 연속 제어 (16 문서 16종)
- 메뉴: Hardware Assign 오른쪽 4칸 열 → Range 위 버튼으로 모드 → Assign → 칸 탭 → 블록 → 파라미터 → Range
- 단계
  1. Range 위 버튼으로 Classic / Advanced / Auto-Engage 선택 (Auto-Engage는 5.0.0~ [공식 S03]) → 성공: 모드 표시 / 안 되면: —
  2. Assign 켬 → 빈 칸 탭 → 블록 → 파라미터 → 성공: 칸에 파라미터 / 안 되면: Unassigned로 해제
  3. Range 켬 → 값 탭 → 엔코더로 % 지정 (파라미터 전체 범위 대비) → 성공: Heel·Toe 값 / 안 되면: 최소·최대·역방향 가능 여부 H-10
  4. Auto-Engage면 Off Pos(Toe Up / Toe Down / Stop)·Off Delay(0~5000 ms) 지정 (펌웨어 5.0.0 이상) → 성공: Toe Up = 힐 끝(0 %) 복귀 후 Off Delay 뒤 바이패스 · Toe Down = 토 끝(100 %) · Stop = 페달 정지 후 Off Delay 뒤 바이패스 [공식 S01 4.6.3·4.13] · 움직이면 다시 켜짐 [추론] / 안 되면: 꺼지지 않거나 Scene Off와 충돌하면 기록 · 우선순위 미확인 H-09
  5. 토 스위치(앞끝을 눌러 내림)로 A/B 전환 확인 → Rig 저장 (A/B 선택 저장됨) → 성공: — / 안 되면: —
- 값의 의미
  - Classic: 페달당 1개, 토 스위치로 다른 페달 선택 시 현재 파라미터 블록 바이패스, 할당 파라미터는 다른 화면에서 잠김 [공식 S01 4.6.3]
  - Advanced: 페달당 최대 4개 동시, 토 스위치 전환 시 이전 페달 파라미터는 최대값으로 남음 [공식 S01 4.6.3]
  - Auto-Engage: 페달당 최대 2개 · Off Pos(Toe Up·Toe Down·Stop)에서 Off Delay 후 바이패스 [공식 S01 4.6.3] · 5.0.0~ [공식 S03] · 움직이면 켜짐 [추론]
  - Range %: 파라미터 전체 범위 대비 비율 · dB·Hz 같은 물리 단위가 아님 [공식 S01]
- 예상 결과: Classic·Advanced = 연속 제어. Auto-Engage = Off Pos에서 Off Delay 뒤 바이패스 (켜지는 조건은 [추론], H-09)
- 충돌·주의
  - Classic 토 스위치가 Scene 관리 블록을 바이패스 → Scene O와 충돌 가능 [공식 동작 기반 추론]
  - 외장 페달 On이면 외장 페달이 B를 제어 [공식 S01]
  - 페달이 끝까지 덜 움직이거나 Toe Up에서 안 꺼지면 먼저 캘리브레이션 (16 문서 0장: 인코더 + FS2를 누른 채 전원 · FS2+FS3은 공장 초기화) [공식 S71]
- 근거: S01 4.6.3 Expression Pedal, 16 문서 · 검증: DOCUMENT · 실기 항목 H-09, H-10, X-06

#### T04 Rig Tempo와 탭 템포

- 무엇: 딜레이·모듈레이션의 Sync 기준 템포
- 왜: 곡별 Rig는 BPM 고정(Fixed), 범용 Rig는 탭(Current)
- 메뉴: Hardware Assign > Tempo 아래 버튼: Current / Fixed
- 단계
  1. Fixed: Hardware Assign에서 엔코더로 BPM 입력 (이 화면에서만 설정) → 성공: Sync 블록이 그 BPM / 안 되면: Fixed에서는 탭이 효과 없음 [공식 S01]
  2. Current: Tempo 표시 스위치를 박자에 3~8회 탭 / 튜너 화면 FS2 / MIDI CC#64 → 성공: LED가 박자에 깜박 / 안 되면: CC#64는 여러 번 보내야 함 [공식 S01 4.21]
- 값의 의미
  - Current: 마지막 사용 템포 또는 Tempo 스위치로 정한 템포 [공식 S01]
  - Fixed: Rig에 저장한 BPM [공식 S01]
  - 딜레이 ms: 60000 ÷ BPM = 4분음표 ms (웹 계산기)
- 예상 결과: 곡 템포에 맞는 딜레이
- 충돌·주의
  - BPM 범위는 매뉴얼 미기재 → 검사기는 20~300을 프로젝트 확인 범위로만 사용
- 근거: S01 4.6 Hardware Assign (Tempo), S01 4.13 · 검증: DOCUMENT · 실기 항목 H-13, H-19

#### T05 분기 경로와 Path Switch

- 무엇: 신호를 위·아래로 나눠 처리하고 합침
- 왜: 병렬 처리·두 경로 전환 (09 문서)
- 메뉴: 우상단 신호 경로 아이콘 → Straight · Middle Split 3-4-3·5-3-3·7-2-3 · Immediate Split · 전환: Hardware Assign > Signal Chain > Path Mix: A <Switch> B
- 단계
  1. 경로 종류 선택 (09 문서 표) → 성공: 분기 구간 표시 / 안 되면: —
  2. 풋스위치로 전환하려면 Path Mix: A <Switch> B 할당 → 성공: 누를 때마다 위 경로 ↔ 아래 경로 / 안 되면: 분기 Rig 전용 [공식 S01]
  3. Scene에서 Path Switch = A/B 지정 (R4) → 성공: — / 안 되면: —
  4. 블렌드는 익스프레션에 Mix > A <Crossfade> B → 성공: — / 안 되면: —
- 값의 의미
  - Mix 블록: Crossfade A/B, Level A/B −60.0~+12.0 dB, Pan ±100 %, Delay ±30000 μs [공식 S01]
- 예상 결과: 병렬·전환 경로
- 충돌·주의
  - 분기 경로는 합쳐도 스테레오 [공식 S01 4.3.3]
- 근거: S01 4.3.2 Signal Path · 검증: DOCUMENT

#### T06 Advanced Block Edit (블록 입출력·EQ) (펌웨어 4.0.0 이상)

- 무엇: 블록마다 Input/Output Gain, 4밴드 EQ, Block Mix, Phase Invert
- 왜: 음량 정합(Stereo Doubler Output Gain −1 dB 등)과 블록 단위 보정
- 메뉴: 블록 설정 화면의 슬라이더 아이콘
- 단계
  1. 블록 두 번 탭 → 슬라이더 아이콘 → 성공: Advanced 화면 / 안 되면: —
  2. Output Gain으로 블록 켰을 때 커지는 음량 보정 → 성공: 켜고 끈 음량이 비슷 / 안 되면: —
- 값의 의미
  - Input/Output Gain: −12.0 ~ +12.0 dB [공식 S01]
  - Block Mix: 5.0.0 [공식 S03]
  - Phase Invert: 5.1.0 [공식 S03]
- 예상 결과: 블록 단위 음량 정합
- 근거: S01 4.4, 08 문서 · 검증: DOCUMENT

#### T07 풋스위치 모드 (Stomp / Rig / Hybrid / Setlist)

- 무엇: 세 스위치의 역할 묶음 전환
- 왜: 곡 안 Scene 전환(Stomp)과 곡 사이 Rig 전환을 구분
- 메뉴: FS1 길게 → FS1 Stomp / FS2 Rig / FS2 길게 Setlist / FS3 → FS1 Hybrid
- 단계
  1. FS1 길게 → 모드 선택 화면 → 성공: — / 안 되면: On Press면 Hold 불가 → 터치 경로 H-23
  2. 합주 기본은 Stomp 모드 → 성공: FS1~3 = Scene, FS1+FS2 / FS2+FS3 = 이전/다음 Rig / 안 되면: 인접 스위치 동시 입력 주의
- 값의 의미
  - Hybrid: FS1 = 블록/Scene, FS2 = 이전 Rig, FS3 = 다음 Rig [공식 S01 4.5.3]
- 예상 결과: 상황에 맞는 스위치 역할
- 충돌·주의
  - 드럼머신: FS1 길게 → FS3 → FS2, Practice Tool: FS1 길게 → FS3 → FS2 길게 [공식 S01]
- 근거: S01 4.5 Footswitch Modes · 검증: DOCUMENT · 실기 항목 H-23

#### T08 Tail Spillover (잔향 유지)

- 무엇: 블록이 꺼지거나 Rig가 바뀔 때 딜레이·리버브 꼬리 유지
- 왜: Scene 전환 때 공간계가 뚝 끊기지 않게
- 메뉴: Rig 전체: 메인 화면 Tail 버튼 / 블록별: 블록 두 번 탭 → Tails
- 단계
  1. 메인 화면 Tail 버튼 On → 성공: — / 안 되면: —
  2. 딜레이·리버브 블록 Tails On → 성공: Scene에서 꺼져도 꼬리 / 안 되면: —
- 값의 의미
  - Tails: 블록별 설정은 Rig 전체 설정과 별개 [공식 S01 4.1.3]
- 예상 결과: 자연스러운 전환
- 충돌·주의
  - FX Loop·USB Audio에는 적용 안 됨 [공식 S01]
  - NAM 블록이 있는 Rig는 Rig 전환 잔향 불가 [공식 S01]
- 근거: S01 4.1.3 · 검증: DOCUMENT

### 12.3 음색 설계

#### G01 게인 스테이징 순서

- 무엇: 입력 → 블록 → 앰프 → Rig → 장소 → 최종 음량 순서로 맞춤
- 왜: 앞단이 과하면 뒤에서 고쳐도 뭉개지고, 재는 위치(미터)를 잘못 고르면 조정 결과가 보이지 않음 (10 문서)
- 메뉴: In / 블록 설정 / Out
- 단계
  1. 기타 볼륨 10에서 6번 현을 세게 치며 In 미터 확인 (F05) → 성공: 끝까지 차지 않음 / 안 되면: 꽉 차면 Input Gain이 아니라 기타 볼륨·픽업 높이로 · In 미터는 Input Gain 앞 [공식 S01 4.4.2]
  2. 블록마다 켜고 끌 때 블록 Output 미터가 같도록 Advanced Block Edit > Output Gain → 성공: Scene 전환 때 음량 튐 없음 / 안 되면: —
  3. 앰프끼리(Switch-Doubling A/B 포함)는 앰프 Out Level로 · 음색을 바꾸지 않고 음량만 [공식 S01, S04 4.1.0] → 성공: — / 안 되면: —
  4. Rig 사이 음량은 Out > Rig Vol, 최종값은 합주 음량에서 결정 → 성공: 곡 간 ±1 dB 목표 (S-08) / 안 되면: —
  5. 장소 차이만 Global EQ(Level 0 근처), 마지막 음량은 Main 노브 → 성공: — / 안 되면: Rig 음색을 Global EQ로 만들지 않기 · 다른 장소에서 원래 소리를 잃음 [공식 S01 4.18]
  6. 새 NAM 캡처·SuperClone은 Main을 먼저 낮추고 불러온 뒤 NAM Output·Master Volume으로 레벨부터 → 성공: — / 안 되면: 캡처마다 레벨 차이가 큼 [리뷰 S77], SuperClone은 Master Volume부터 [공식 S05]
- 값의 의미
  - 목표 dB: 웹 표시 +3 dB 등은 목표값 · 실측이 아님, 실측 칸에 기록
  - 미터 3곳: In 화면 미터 = Input Gain 앞 · Advanced Block Edit Input 미터 = 그 블록 Input Gain 앞 · Out 화면 Output 미터 = 컨트롤 뒤 [공식 S01 4.4.1·4.4.2]
- 예상 결과: Scene·Rig 간 음량 일관
- 충돌·주의
  - Graphic EQ +3 dB 설정이 최종 체감 +3 dB를 보장하지 않음 (중역 부스트·앰프 상태) [추론]
- 근거: 10 문서, S01 4.18, S01 4.4.2 · 검증: DOCUMENT · 실기 항목 H-12

#### G02 저역 정리 EQ (PRE-LOW·ROOM-THR)

- 무엇: 앰프 앞 저역 정리와 THR·방 보정을 따로 둠
- 왜: 6번 현 부풂은 앞단(포화 전)과 뒷단(스피커·방) 원인이 다름 (04·10 문서)
- 메뉴: Para EQ 블록 → Type1 12dB, Freq1, Band2
- 단계
  1. 앰프 앞 Para EQ = PRE-LOW (튜닝별 변형: -70/-68/-60) → 성공: — / 안 되면: —
  2. 마지막 슬롯 Para EQ = ROOM-THR, Band2는 10 문서 3.4 스윕으로 결정 → 성공: — / 안 되면: —
  3. 합주실·PA에서는 ROOM-FLAT으로 교체 → 성공: — / 안 되면: —
- 값의 의미
  - Type1 12dB: 하이패스인지·기울기 단위 미확인 [실험값, H-05]
  - Q: 내부 Q 값·단위 미확인 [실험값]
- 예상 결과: 저역 정리
- 충돌·주의
  - 병렬 EQ+컴프 밴드 분리는 정합된 크로스오버가 아닌 근사 [추론]
- 근거: 10 문서, data/presets.json · 검증: DOCUMENT · 실기 항목 H-05

#### G03 블록 순서 기본형

- 무엇: 피치 → 컴프 → EQ → 드라이브 → 앰프 → 캐비닛 → 모듈레이션 → 딜레이 → 리버브 → 보정 EQ
- 왜: 피치는 깨끗한 신호에서 추적이 좋고, 공간계는 마지막이 일반적 [추론, 09 문서]
- 메뉴: 블록을 끌어 위치 변경
- 단계
  1. 09 문서 표로 순서 결정 → 성공: — / 안 되면: —
  2. 볼륨 페달은 딜레이·리버브 앞(스웰 때 잔향 유지) → 성공: — / 안 되면: —
- 값의 의미
  - 스테레오 조건: 스테레오 블록·분기 경로·X2 중 하나만 있어도 스테레오 [공식 S01 4.3.3]
- 예상 결과: 예측 가능한 체인
- 충돌·주의
  - 2개 NAM 블록 앞 스테레오 이펙트 → NAM Lite 강제 [공식 S01]
- 근거: S01 4.3.3, 09 문서 · 검증: DOCUMENT

### 12.4 고급·파일·펌웨어

#### A01 HeadRush Remote (iPhone 브라우저) (펌웨어 4.0.0 이상)

- 무엇: 같은 Wi-Fi의 브라우저에서 Rig 편집
- 왜: PC 없이 큰 화면으로 편집할 가능성
- 메뉴: Global Settings에서 Wi-Fi 연결 → HeadRush Remote On (메뉴 위치 표현이 문서마다 다름 [실기확인]) → 브라우저에서 headrushflexprime.local 또는 IP
- 단계
  1. Wi-Fi 연결 후 HeadRush Remote On → 성공: — / 안 되면: —
  2. iPhone Safari에서 headrushflexprime.local → 성공: 편집 화면 (Authorize with PIN = On이면 먼저 PIN 확인 요청) / 안 되면: Global Settings > Wi-Fi에서 IP 확인 후 직접 입력 → VPN 끄기·같은 대역(-5g 주의)·핫스팟 순서 (24 문서 P-19)
  3. Authorize with PIN = On일 때만: 기기 화면에서 연결 승인 [공식 S01 4.19.5] (펌웨어 5.0.0 이상) → 성공: 편집 화면 / 안 되면: New Connection Attempts = DENY면 거부
- 값의 의미
  - 권장 화면: 7" 이상 [공식 S01] · iPhone은 권장 미달, 동작 H-18
- 예상 결과: 원격 편집
- 충돌·주의
  - Remote 편집은 파일 내보내기가 아님 (22 문서)
  - 공식 권장은 7" 이상 컴퓨터·태블릿 · 휴대폰은 권장 목록에 없음 [공식 S01 4.22]
  - 기기 API 인증 없음 (커뮤니티 보고 [S81]) → 공용 Wi-Fi에서는 Authorize with PIN On · New Connection Attempts = DENY · 사용 후 Remote 끔 [추론]
- 근거: S01 4.19.5, S01 4.22, S03 (5.0.0 임시 PIN 페어링), S70 · 검증: DOCUMENT · 실기 항목 H-18, H-16

#### A02 파일 옮기기 (USB Transfer·Dropbox·Cloud)

- 무엇: Rig·Preset·IR·Clone·NAM 파일 이동
- 왜: 백업과 22 문서 Rig 파일 분석(원본 샘플) · 비공개 백업은 컴퓨터 USB Transfer뿐
- 메뉴: USB: 컴퓨터에 'HeadRush' 저장장치 / 메뉴 > Browse (Dropbox) / 메뉴 > HeadRush Cloud
- 단계
  1. USB: 파일 단위로 복사 (폴더·zip 불가) → 꺼내기 → 기기에서 Sync → 성공: — / 안 되면: 폴더째 복사하면 인식 안 됨 [공식 S01 4.15.1]
  2. PC가 없으면: Dropbox 연결 → File Browser에서 한 파일씩 불러오기 (기기 → Dropbox 저장은 없다는 지원팀 답변 전언 [사용자 S80], Export 버튼 유무 H-33) → 성공: — / 안 되면: 22 문서 P2
  3. Cloud: QR 로그인 → 다운로드 (업로드는 올리는 즉시 공개 · 백업 수단이 아님 [공식 S68]) → 성공: — / 안 되면: —
  4. 백업: USB Transfer로 Rig·Setlist·Preset·Clone·IR·Loop와 NAM 파일까지 복사 · 공식 백업 목록에 NAM이 없음 [공식 S02] → 성공: 컴퓨터에 기기와 같은 폴더 구조 / 안 되면: USB 메모리는 쓸 수 없음 (USB-A 단자 없음) [공식 S06]
- 값의 의미
  - NAM 가져오기: Cloud·USB·Dropbox (5.1.0~) [공식 S03]
- 예상 결과: 백업·이동
- 충돌·주의
  - 임의로 만든 .rig 파일 생성 금지 · 원본 샘플 분석 전 (22 문서)
- 근거: S01 4.8, S01 4.15.1, S01 4.17, S68 · 검증: DOCUMENT · 실기 항목 H-33

#### A03 펌웨어 확인·업데이트

- 무엇: Flex Prime·THR-II 펌웨어 확인과 업데이트
- 왜: 기능 유무가 펌웨어에 따라 다름 (08·06 문서)
- 메뉴: Flex: Global Settings > Info · 메뉴 > Firmware Update (Wi-Fi·컴퓨터) · THR: TAP 누른 채 전원 ON (1세대 THR 방법 [S63], H-22) · PC THR Remote
- 단계
  1. Flex: Info에서 버전 확인 → 성공: — / 안 되면: —
  2. Flex: 메뉴 > Firmware Update (Wi-Fi) → 성공: — / 안 되면: 업데이트 전 백업 (A02, NAM 포함) · USB 업데이트는 컴퓨터를 꽂기 전에 Firmware Update 모드 (USB Transfer 모드와 혼동 금지 [S74])
  3. THR: TAP만 누른 채 전원 ON → LED 표시 확인 시도 · 1세대 THR 방법 [S63], THR-II 매뉴얼에는 없음 (미확인, H-22) → 성공: 버전 숫자 표시 (THR-II에서 되는지는 미확인) / 안 되면: 표시 없음 → THR Remote(PC)에서 확인 · 재부팅 시 일반 모드 [추론] · 금지 조합: TAP+USER MEMORY 1 = 업데이트 모드 [공식 S24] · USER MEMORY 1+3+5 = 메모리 초기화 [공식 S20] · Wireless TAP/TUNER 누른 채 전원 OFF = ECO 전환 [공식 S20]
  4. THR Wireless: 하부 원형 표식 확인 → 없으면 PC 확보 시 본체 업데이트 1순위 (06 문서) → 성공: — / 안 되면: —
- 값의 의미
  - THR iPhone 앱: 본체 펌웨어 업데이트 불가, 음색 편집만 [공식 S26]
- 예상 결과: 버전 기록
- 충돌·주의
  - 공장 초기화(전원 켤 때 FS2+FS3)는 Rig·설정 전부 삭제 [공식 S06] · 익스프레션 캘리브레이션(인코더 + FS2)과 혼동 금지
  - 4.1.1 이후로 업데이트했다면 블루투스 기기를 다시 페어링 [공식 S02]
- 근거: S01 4.19.10, S24, S62, S63 · 검증: DOCUMENT · 실기 항목 H-01, H-22, H-26

#### A04 NAM 블록 쓰기 (펌웨어 5.1.0 이상)

- 무엇: Neural Amp Modeler 캡처 파일로 앰프·페달 음색
- 왜: 내장 모델에 없는 앰프 대체 (18 문서)
- 메뉴: 빈 슬롯 → NAM → Model (Cloud·USB·Dropbox로 가져온 파일)
- 단계
  1. 파일 가져오기 (A02) → 성공: — / 안 되면: —
  2. Main 노브 먼저 낮춤 → NAM 블록 → Model → 보정 메타데이터 있음: Calibrate Input On + Output Mode Calibrated · 없음: Normalize(피크 기준) → 성공: — / 안 되면: —
  3. 캡처에 캐비닛이 포함됐는지 확인 → 포함이면 Cab 블록 생략 (풀 캡처는 표시됨, 표시 없는 DI 캡처는 Cab/IR 필요, Cab/IR이 NAM 바로 뒤일 필요는 없음 [공식 S72]) → 성공: — / 안 되면: 확인 전에는 Cab 유무로 비교
- 값의 의미
  - 개수 한도: Rig당 A2 Full 2 · Lite 4 · A1 1 (5.2.0, 5.1.0은 1) [공식 S01·S02] · A1 Standard·Lite·Feather·Nano · 5.1 NAM FAQ "A2만" 문구와 불일치 [실기확인]
  - 자동 Lite: 캡처 3개 이상, 또는 NAM 블록 2개 앞 스테레오 이펙트 [공식 S01]
- 예상 결과: 캡처 음색
- 충돌·주의
  - NAM이 있는 Rig는 Rig 전환 잔향 불가 [공식 S01]
  - 기본 학습 과정과 분리 · 실기 확인 전 곡별 Rig에 넣지 않음
  - NAM으로 만든 페달 캡처도 NAM 개수에 들어감 → NAM 앰프 앞 드라이브는 내장 모델·클론이 효율적 [사용자 S80·리뷰 S77]
- 근거: S01 4.4.2, S02, S03, 18 문서, S72 · 검증: DOCUMENT · 실기 항목 N-01

<!-- END GENERATED tutorials -->
