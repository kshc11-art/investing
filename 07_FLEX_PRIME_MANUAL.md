# 07_FLEX_PRIME_MANUAL — HeadRush Flex Prime 기능 정리 (펌웨어 5.2.0 기준)

- 문서 버전: v0.1.0 (2026-11-28)
- 1차 근거: HeadRush Flex Prime User Guide v5.2.0 (75쪽, 2026-09 수정본) [S01], 펌웨어 릴리스 노트 [S02~S05], 공식 FAQ [S06]
- 표기: 메뉴·파라미터는 기기 영문 표기 그대로, 범위는 매뉴얼에 숫자가 있는 경우만 기재 (없으면 "매뉴얼 미기재")
- FW 열: 해당 기능이 처음 들어간 펌웨어 (08 문서), 사용자 기기 펌웨어는 Global Settings > Info에서 확인
- v0.1.0은 기능별 핵심 항목(경로·파라미터·범위·제약·근거)을 압축 정리, 13개 항목 완전 서식은 웹 매뉴얼 단계에서 데이터화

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
| 생성 | 메인 화면 우상단 + → New Rig | 슬롯 14개, CPU 미터 100 % 근처에서 팝·클릭 | — | [공식] |
| 블록 추가 | 빈 슬롯 탭 → 종류 → 블록 → 프리셋 | 같은 종류 블록 개수 제한 없음 (CPU가 한도) | — | [공식] |
| 블록 이동 | 블록을 끌어 다른 위치로 | 뒤 블록이 한 칸씩 밀림 | — | [공식] |
| 저장 | 우상단 Save → Save / Save New Rig | 변경 시 이름 옆 * 표시 | — | [공식] |
| 이름 변경 | 이름 더블탭 또는 Rig 목록 연필 아이콘 | File Browser에서도 가능 | — | [공식] |
| 삭제 | Rig 목록 → 휴지통 | All Rigs 목록에서만 삭제, Setlist 안에서는 "제외"만 | — | [공식] |
| 검색·정렬 | Rig 목록 돋보기, Sort (이름·색) | Setlist 선택 중이면 그 Setlist 안에서만 검색 | — | [공식] |
| 클라우드 업로드 | Rig 목록 → 구름 아이콘 | Wi-Fi·계정 필요 | — | [공식] |
| 다른 기기 Rig | Pedalboard·Gigboard·MX5·Core·Prime Rig를 14블록 구조로 변환, 보컬 경로 삭제 | 변환 품질 [실기확인] | — | [공식 S06] |

---

## 3. 블록 공통

| 기능 | 내용 | FW | 근거 |
|---|---|---|---|
| Block Preset 저장 | 블록 설정 화면 Save → Save / Save New Preset | — | [공식] |
| 블록 색 | 메인 화면·Hardware Assign·스위치 LED에 표시 | — | [공식] |
| Advanced Block Edit | 슬라이더 아이콘: Input Gain·Output Gain −12.0~+12.0 dB, 4밴드 EQ(Low/High는 Shelf·Cut), Block Mix, Phase Invert | 4.0.0(페이지), 5.0.0(Block Mix), 5.1.0(Phase Invert) | [공식] |
| Amp | Preset, Model, 모델별 설정(개수 다름), Out Level, Color | Out Level 4.1.0 | [공식] |
| Cab | Cab Type(예: 4X12, __W=에뮬레이트 출력), Mic Type(Dyn·Cond·Ribbon), Break Up, On-Axis, Out Gain, Amp Gain | — | [공식] |
| Amp/Cab Doubling | X2 버튼 → Stereo-Doubling(좌우 동시) / Switch-Doubling(위·아래 전환) | Switch 지정 4.0.0 | [공식] |
| IR | IR (2048) / IR (1024, CPU 절약), 설정: Gain, Hi-Cut, Lo-Cut, Mix, 300+ 내장 IR | — | [공식] |
| C-Verb | 컨볼루션 리버브, Rig당 1개, IR 최대 10초, 다채널은 앞 2채널만, CPU는 IR 길이에 비례 | 4.1.0 | [공식] |
| Clone | Amp·Pedal Clone, Clone File, 톤스택, Cab ON/OFF | Pedal Clone 블록 4.0.0 | [공식] |
| SuperClone | 게인별 여러 클론을 묶어 게인 반응 개선, 데스크톱 Amp Cloner로 생성 | 4.0.0 | [공식 S05] |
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

---

## 5. 입력·출력·전역 설정

| 기능 | 경로 | 파라미터·범위 | 근거 |
|---|---|---|---|
| In | In 아이콘 더블탭 | Preset, 잠금(회색=Rig별 / 빨강=전역 고정), Rig Input(Guitar/FX Ret R, Per Rig일 때만), Input Gain −60.0~+12.0 dB, Gate Thrsh −120.0~0.0 dB, Gate 1~3000 ms, Noise Filt −120.0~−60.0 dB | [공식] |
| Out | Out 아이콘 더블탭 | Rig Vol −60.0~+36.0 dB, Rig Width 0~100 % | [공식] |
| Global EQ | 메뉴 > Global EQ | EQ On, Level(Main 노브 값에 더해짐), 4밴드(주파수·이득·Quality), Low/High Shelf·Cut, Zoom 12/24 dB, Reset — **1/4" 출력 대상** | [공식] |
| Audio | Global Settings > Audio | Guitar Input(Guitar/FX Ret R/Per Rig), Main Out Level(Line +18 dBu / Amp +6 dBu), FX-Loop Level(Rack +18 dBu / Stomp +6 dBu), FX-Loop Stereo(Send/Return) | [공식] |
| General | Global Settings > General | LCD Brightness 1~5, Rig Page Graphics, Confirm Unsaved, Auto Assign Footswitches, Add Cab with Amp, Tempo LED(Norm/Inv/Off), Footswitch Function(On Release/On Press), Assign Looper Footswitch(FS2 Hold), Assign Tuner Footswitch(FS3 Hold), Date & Time, Remaining Storage, Color Mod | [공식] |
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
| 할당 가능 대상 | 2상태 파라미터(주로 블록 On), Looper·Metronome·Practice Tool 컨트롤, Signal Chain(Doubling: A <Switch> B, Both: A-B-C-D, Path Mix), Hold Functions(View, Hands-Free, Looper, Tuner를 "누름"으로) | Hold Functions 4.0.0 | [공식] |
| 동작 방식 | Latch(누를 때마다 On/Off) / Momnt(누르는 동안만 On, 해당 스위치 기본 Hold 기능 사라짐) / Scene | Momnt 4.0.0 | [공식] |
| 뱅크 | Bank A/B 두 뱅크 × 3 = Rig당 6개, FS3(또는 FS2) Hold를 Bank A/B로 바꿔야 사용 | — | [공식] |
| 뱅크 제약 | Hold로 뱅크 전환은 Footswitch Function = **On Release**일 때만 | — | [공식] |
| On Press | 더 빠른 반응, Hold 기능 비활성 (4.0.0에서 추가) | 4.0.0 | [공식 S05] |
| On Release | 발을 뗄 때 동작 → 지연감 (FAQ도 인정) | — | [공식 S06] |
| Tempo | Current(마지막 탭 템포) / Fixed(이 화면에서 BPM 지정) | — | [공식] |
| MIDI PROG | Rig별 프로그램 번호 1~128 (PC 0 = Rig 1) | — | [공식] |
| MIDI SEND / MIDI OUT | Rig 로드·Scene 켜짐·풋스위치에서 PC·CC·Note On/Off 최대 5개, 프리셋 저장 가능 | 4.1.0 | [공식] |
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

---

## 7. NAM · TONE3000 · Cloud

| 항목 | 내용 | FW | 근거 |
|---|---|---|---|
| NAM 블록 파라미터 | Model, Input −20~+20 dB, Output −20~+20 dB, Calibrate Input(On/Off, 메타데이터 없으면 비활성), Output Mode(Raw/Calibrated/Normalize), Gate(On/Off), Gate Threshold −100~0 dB, EQ(On/Off), Bass·Middle·Treble 0~10, Mode(Full/Lite, A2만) | 5.1.0 / 보정 5.2.0 | [공식] |
| 개수 한도 | A2 Full 2개(블록 2개 또는 블록 1개 더블링) / A2 Lite 4개(블록 2개 각각 더블링) / A1 1개 | 5.2.0 | [공식] |
| 자동 Lite 전환 | NAM 캡처 3개 이상, 또는 NAM 블록 2개 앞에 스테레오 이펙트 | 5.2.0 | [공식] |
| 잔향 | NAM 블록이 있는 Rig는 Rig 전환 시 잔향 불가 → 같은 Rig 안 Switch Doubling 권장 | 5.1.0 | [공식] |
| TONE3000 | 메뉴 > HeadRush Cloud > 우하단 아이콘 → QR로 로그인 → Browse·Favorites·Uploads, Demo·Download | 5.1.0 | [공식] |
| HeadRush Cloud | 메뉴 > HeadRush Cloud (매뉴얼 4.17 본문은 "Browser icon"으로 표기 — File Browser인 "Browse"와 다른 아이콘), 첫 로그인 QR 등록, Featured / Browse(검색·필터·정렬·미리듣기·다운로드) / My Content(업로드한 Rig·Clone), NAM 파일 단독·Rig 포함 공유(5.1.0~) | 5.1.0 NAM | [공식 S01·S03] |

---

## 8. MIDI

| 항목 | 내용 | 근거 |
|---|---|---|
| 단자 | MIDI In, MIDI Out/Thru: 3.5 mm, **Type A** 어댑터로 5핀 DIN 변환 | [공식] |
| USB-MIDI | USB-B에 클래스 컴플라이언트 장치 | [공식] |
| 수신 | Program Change(Rig 선택), Control Change(85개 항목, data/midi_cc.json), MIDI Clock | [공식] |
| 송신 | Program Change(설정 시), MIDI OUT 메시지, Thru | [공식] |
| 클럭 | 수신만 가능, 내부 클럭은 송신 안 됨 | [공식] |
| 설정 | Global Settings > MIDI: MIDI Thru, Receive MIDI Clock, Prog Change(Send/Recv), MIDI Channel(Omni, 1~16) | [공식] |
| 파라미터 직접 제어 | 블록 파라미터를 CC로 직접 바꾸는 표는 없음 → 익스프레션(CC#1·#2)에 할당한 파라미터만 연속 제어 가능 | [공식 표 기반 추론] |

---

## 9. 연습·유틸리티

| 기능 | 핵심 | FW | 근거 |
|---|---|---|---|
| Tuner | FS3 1초 이상, Tuner Reference(Hz), Range(GUITAR/BASS), Tempo | Range 4.1.0 | [공식] |
| Volume 0 %에서 튜너 | Global Settings > Expression Pedal > Engage Tuner when Vol is at 0% | 5.1.0 | [공식] |
| Looper | 최대 50레이어, 레이어당 5분, 총 20분, Peel/Unpeel, Threshold, Count-In, Global Tempo Sync, Insert는 MIDI로만 | — | [공식 S06] |
| Metronome | Global Tempo, Sound 5종, Level, Time Sig(0 = 강박 없음), Output | — | [공식] |
| Drum Machine | 16키트(1개 기본, 15개 Activations에서 다운로드), 134스타일·15장르 | 5.0.0 | [공식] |
| Practice Tool | 내장 저장소·Dropbox·TIDAL(DJ Extension) 곡, 루프·속도·피치, 6개 풋스위치 뱅크 | 5.0.0 TIDAL | [공식] |
| Hands-Free | 풋스위치·페달로 파라미터 편집 (3뱅크) | — | [공식] |
| Lock Screen | 터치 잠금, LockScreenLogo 이미지(800×400 권장) | — | [공식] |
| Clock | Clock·Timer·Stopwatch | 5.1.0 | [공식] |

---

## 10. 무선·USB·파일

| 기능 | 핵심 | FW | 근거 |
|---|---|---|---|
| Bluetooth | 오디오 수신 전용, Always On, Bluetooth In Level −60~+12 dB, 기기 Forget/Reset | In Level 4.1.1 | [공식] |
| Wi-Fi | 펌웨어 업데이트, Cloud, Dropbox, Remote | — | [공식] |
| HeadRush Remote | Global Settings > HeadRush Remote On → headrushflexprime.local 또는 IP, Authorize with PIN, New Connection Attempts DENY, Reset | 4.0.0 / PIN 5.0.0 | [공식] |
| Remote 권장 환경 | 7" 이상 화면, 기기 기본 브라우저(iOS는 Safari) | — | [공식] |
| USB Audio | 24-bit 44.1/48/96 kHz, 입력 4ch(1·2 = 처리음 L/R, 3·4 = 드라이 모노) / 출력 4ch(1·2 = 직접 출력, 3 = 리앰프), USB Mode: Live/DAW/Reamp, USB In Level −60.0~+12.0 dB | — | [공식] |
| USB Transfer | 컴퓨터에서 "HeadRush" 대용량 저장장치로 표시, Rig·Setlist·Block Preset·Loop·Clone·IR 복사, 폴더·zip 전송 불가, 꺼내기 후 기기에서 Sync | — | [공식] |
| File Browser | 메뉴 > Browse: Delete·Rename·Load, Dropbox 연결 시 Rig·Clone·IR·곡 불러오기 | — | [공식] |
| USB-A | 매뉴얼 File Browser 항목에 USB-A 저장장치 언급이 있으나 FAQ는 "USB-A 없음" | — | [공식 문서 간 불일치] |
| 펌웨어 업데이트 | 메뉴 > Firmware Update: Wi-Fi 또는 컴퓨터 업데이터 | — | [공식] |
| 공장 초기화 | 전원 켤 때 FS2+FS3 → Rig·Setlist·IR·Clone·Preset·설정 삭제, Cloud·Dropbox 로그아웃 | — | [공식 S06] |

---

## 11. 기능 간 충돌·주의 (모아 보기)

| 상황 | 결과 | 대응 | 근거 |
|---|---|---|---|
| On Press 사용 | Hold로 Bank B·Looper·Tuner 진입 불가 | Hold Functions를 일반 스위치에 할당하거나 MIDI CC#20(뱅크) 사용 | [공식] |
| Momnt 할당 | 그 스위치의 기본 Hold 기능 사라짐 | FS2·FS3에는 Momnt 피하기 | [공식] |
| 외장 페달 On | 내장 토 스위치가 Classic에서는 A 블록 On/Off만, Advanced에서는 아무 동작 안 함 | 외장 페달 사용 Rig는 Classic 기준 설계 | [공식] |
| Classic 모드 | 페달에 할당된 파라미터는 다른 화면에서 편집 불가(잠금) | 편집 시 Advanced·Auto-Engage | [공식] |
| FX Loop·USB Audio | Tail Spillover 미작동 | 공간계 Rig는 FX Loop 미사용 | [공식] |
| NAM 블록 | Rig 전환 잔향 불가 | Switch Doubling | [공식] |
| C-Verb | Rig당 1개 | 두 번째 공간계는 일반 리버브 | [공식] |
| Global EQ | 매뉴얼은 1/4" 출력에 적용한다고만 기재 [공식], 헤드폰 출력 적용 여부는 미기재 [실기확인 H-02] | 확인 전까지 헤드폰(방식 A) 보정은 Rig 내 EQ | [공식]·[실기확인] |
| 보컬 FX | 매뉴얼 4.4.2는 "guitar and vocal effects"라고 쓰지만 FAQ는 "보컬 FX 없음" | FAQ 기준으로 보컬 FX 없음으로 간주, 모델 목록(data/)은 Prime 페이지 기준이라 Flex Prime 실제 목록 [실기확인] | [공식 문서 간 불일치] |
