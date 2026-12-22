# 13_CORE_RIG_LIBRARY: 범용 Rig 라이브러리

- 문서 버전: v0.3.0 (2026-11-28, 신규, 외부 검토 R20 반영)
- 범용 Rig = 곡을 정하지 않은 합주·잼·새 곡 연습용, 곡별 Rig는 19 문서
- 구성: 1~5장 = 범용 Rig 2개(CORE-ALT-LITE, -6) 상세, 6장 = 요구서의 음색 40종을 요약 서식 레시피로 (Scene·Input/Output 같은 공통 항목은 6장 머리에 한 번)
- 모든 값 [실험값], 모든 Rig HARDWARE TEST REQUIRED, Scene 규칙은 15 문서, 블록·Scene 표는 rigs/*.rigdesign.json에서 생성

---

## 1. 어떤 범용 Rig를 쓸까

| Rig | 스위치 방식 | Scene | 블록 | 장점 | 잃는 것 |
|---|---|---|---|---|---|
| CORE-ALT-LITE | **On Press** | 3 (A1~A3) | 12 | 누르는 순간 바뀜, Bank 전환 없이 AMBIENT·FUZZ·LEAD 직접 왕복 | Hold 기능: 4.6.1 "not accessible", 4.0.0 노트 "disables hold functionality", 4.19.1은 "some" [공식 S01·S05] → Bank B, 튜너·루퍼 길게 누르기는 불가, 모드 메뉴·Stomp 동시 누름은 H-23 |
| CORE-ALT-LITE-6 | On Release | 6 (A1~B3) | 12 | LITE와 같은 소리 + 리듬용 Bank B, 탭 템포·튜너 Hold 사용 | 발을 뗄 때 바뀌는 지연감 [공식 S06] |
| MASTER-D (14 문서) | On Release | 6 | 13 | 앰프 A/B(Switch-Doubling), 와우·와미 두 페달 | AMBIENT(B1)↔LEAD(A3) 사이 Bank 전환 필요, CPU·상태 검증 항목이 많음 |

- 처음에는 CORE-ALT-LITE로 3 Scene 운용을 익히고, 곡이 늘면 -6 또는 곡별 Rig로 확장 [추론]
- **주의: Footswitch Function은 전역 설정** (Global Settings > General) [공식 S01 4.19.1]
  - On Press로 바꾸면 모든 Rig에서 Hold가 사라짐 → HYSTERIA·MOTP 등 Bank B를 쓰는 Rig의 B 뱅크에 갈 수 없음 (LEMON은 v0.21.0부터, YOU는 v0.21.6부터 Bank A만)
  - 합주 당일 쓸 Rig들이 모두 3 Scene 이하일 때만 On Press

## 2. CORE-ALT-LITE: 3 Scene 직접 전환 (On Press)

- 설계 원칙 [추론]
  - 세 Scene이 같은 앰프(66 AC Hi BOOST)에서 시작 → 앰프 전환 없음, 음량 차이는 블록으로만
  - FS1 AMBIENT CLEAN: 컴프·코러스·딜레이·리버브 / FS2 FUZZ: 퍼즈만, 코러스·딜레이 끔, 리버브 유지 / FS3 LEAD: 드라이브·LEAD+3·딜레이·리버브
  - PRE-LOW·ROOM-THR은 **수동 블록**(모든 Scene에서 No Change) → 04 진단 결과에 따라 터치로 켜고 Rig 저장: 기본값으로 고정하지 않음
  - EXP A = 와우(Auto-Engage)만, 와미는 와우를 실기 검증한 뒤 검토 (페달 하나씩 검증)
  - 튜너: 터치 Menu > Tuner [공식 S01 4.13], 그 화면 FS2 = 탭 템포 (On Press에서 되는지 H-23)
  - 대안: Hardware Assign의 Hold Functions 카테고리로 View·Hands-Free·Looper·Tuner를 스위치 "누름"에 할당 [공식 S05 4.0.0 노트: On Press용], 이 Rig는 3 스위치를 Scene에 쓰므로 할당하면 Scene이 줄어듦 [추론]
- FUZZ Scene의 리버브를 더 낮추려면 Scene의 블록 Preset 로드 기능을 쓸 수 있음 [공식 S01 4.6.2]: 끊김 H-08 확인 전에는 미사용

<!-- BEGIN GENERATED rig:CORE-ALT-LITE:blocks -->
- 원천: `rigs/CORE-ALT-LITE.rigdesign.json` (12 블록, 경로 Straight, 스위치 On Press), 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Black Wah (MXR® Cry Baby) | Auto-Engage (EXP A) | 와우 (EXP A, Auto-Engage) · Off Pos Toe Up(힐)에서 바이패스, 움직이면 켜짐은 [추론] | Level 기본값 |
| 2 | Gray Comp (Ross® Compressor) | Scene | 클린 균일화 (AMBIENT·LEAD) | 프리셋 COMP-ROSS |
| 3 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | 수동 (No Change) | 저역 정리 · 수동 블록: 04 진단 결과에 따라 켜고 Rig 저장 (기본값으로 고정하지 않음) | 프리셋 PRE-LOW |
| 4 | Tri Fuzz (EHX® Big Muff Pi) | Scene | FUZZ Scene 퍼즈 (Big Muff 계열) | Sustain 60, Tone 45, Volume 50 |
| 5 | K Drive (Klon® Centaur) | Scene | LEAD Scene 드라이브 (Klon 계열) | Drive 35, Tone 55, Level 60 |
| 6 | Amp: 66 AC Hi BOOST (Vox® AC30 Top Boost) | Scene | 세 Scene 공통 앰프 (같은 앰프에서 시작) | Gain 30, Treble 55, Bass 40, Out Level 기본값 |
| 7 | Cab: 2X12 AC BLUE | Scene | Vox 2x12 | OnAxis On, Mic DYN 57 |
| 8 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | LEAD 음량 목표 +3 dB (실측으로 조정) | 프리셋 LEAD+3 |
| 9 | C2 Chorus (Boss® CE-2 Chorus) | Scene | AMBIENT 흔들림 | Sync Off, Rate 0.8, Depth 30 |
| 10 | Tape Echo (Maestro® Echoplex EP-3) | Scene | AMBIENT·LEAD 딜레이 (Rig Tempo Current) | Sync On, Delay_Synced 3/16, Feedback 30, Mix 18, Tails On |
| 11 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 (세 Scene 공통) | Mode Hall, Mix 18, Tails On |
| 12 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | 수동 (No Change) | THR-II·방 보정 · 수동 블록: 방식 A로 THR에 연결할 때 켜고 Rig 저장 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:CORE-ALT-LITE:blocks -->

<!-- BEGIN GENERATED rig:CORE-ALT-LITE:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 AMBIENT CLEAN** (R5) · 스위치 On Press

| 블록 | A1 AMBIENT CLEAN | A2 FUZZ | A3 LEAD |
|---|---|---|---|
| 1 Black Wah (Auto) | X | X | X |
| 2 Gray Comp COMP-ROSS | O | X | O |
| 3 Para EQ PRE-LOW (수동) | − | − | − |
| 4 Tri Fuzz | X | O | X |
| 5 K Drive | X | X | O |
| 6 Amp | O | O | O |
| 7 Cab | O | O | O |
| 8 Graphic EQ LEAD+3 | X | X | O |
| 9 C2 Chorus | O | X | X |
| 10 Tape Echo | O | X | O |
| 11 AIR Reverb | O | O | O |
| 12 Para EQ ROOM-THR (수동) | − | − | − |
| 목표 음량 (A1 AMBIENT CLEAN 대비, 목표값) | 0 dB | 0 dB | +3 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:CORE-ALT-LITE:scenes -->

- 수동 블록 "−"는 Scene이 건드리지 않는다는 뜻 → 상태는 마지막으로 켜고 저장한 값 (Rig 저장 상태 = A1, R5)
- 음량 목표는 목표값: 웹 매뉴얼 Rig 화면의 '내가 기록' 칸에 측정값을 기록

## 3. CORE-ALT-LITE-6: 6 Scene 확장 (On Release)

- LITE와 블록·Bank A가 같고 Bank B만 추가 (아래 차이표는 자동 비교)
- B1 CLEAN DRY: 공간계 없는 리듬 클린 / B2 CRUNCH: K Drive만 / B3 = A1 복사 → Bank B에서 바로 기본 톤 복귀 (프로젝트 관례)
- Bank B: FS2 길게, 탭 템포: FS3 길게(튜너) → FS2 탭 → FS3 나가기

<!-- BEGIN GENERATED rigdiff:CORE-ALT-LITE:CORE-ALT-LITE-6 -->
- `CORE-ALT-LITE` 대비 `CORE-ALT-LITE-6`의 차이 (자동 비교)
- 블록: 동일
- Scene: B1 CLEAN DRY 추가; B2 CRUNCH 추가; B3 AMBIENT CLEAN 추가
- footswitch: CORE-ALT-LITE `function On Press` → CORE-ALT-LITE-6 `function On Release · fs2Hold Bank A/B · fs3Hold Tuner`
<!-- END GENERATED rigdiff:CORE-ALT-LITE:CORE-ALT-LITE-6 -->

<!-- BEGIN GENERATED rig:CORE-ALT-LITE-6:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 AMBIENT CLEAN** (R5) · 스위치 On Release

| 블록 | A1 AMBIENT CLEAN | A2 FUZZ | A3 LEAD | B1 CLEAN DRY | B2 CRUNCH | B3 AMBIENT CLEAN |
|---|---|---|---|---|---|---|
| 1 Black Wah (Auto) | X | X | X | X | X | X |
| 2 Gray Comp COMP-ROSS | O | X | O | O | X | O |
| 3 Para EQ PRE-LOW (수동) | − | − | − | − | − | − |
| 4 Tri Fuzz | X | O | X | X | X | X |
| 5 K Drive | X | X | O | X | O | X |
| 6 Amp | O | O | O | O | O | O |
| 7 Cab | O | O | O | O | O | O |
| 8 Graphic EQ LEAD+3 | X | X | O | X | X | X |
| 9 C2 Chorus | O | X | X | X | X | O |
| 10 Tape Echo | O | X | O | X | X | O |
| 11 AIR Reverb | O | O | O | X | O | O |
| 12 Para EQ ROOM-THR (수동) | − | − | − | − | − | − |
| 목표 음량 (A1 AMBIENT CLEAN 대비, 목표값) | 0 dB | 0 dB | +3 dB | 0 dB | 0 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:CORE-ALT-LITE-6:scenes -->

## 4. On Press ↔ On Release 바꾸는 절차

1. 메뉴 > Global Settings > General > Footswitch Function을 원하는 값으로 [공식 S01 4.19.1]
2. On Press로 바꾼 경우: 오늘 쓸 Setlist의 모든 Rig가 Bank A만 쓰는지 확인 (CORE-ALT-LITE, ASSASSIN, ANNIE는 3 Scene)
3. 튜너는 터치 Menu > Tuner로 확인
4. 연습 후 On Release로 되돌리고 Bank B Rig 한 개로 FS2 길게 동작 확인

## 5. 검증 항목

- H-24: 두 Rig의 CPU, 3×3 / 6×6 Scene 전환, 수동 블록 상태 유지
- H-23: On Press에서 쓸 수 없는 Hold 기능 범위와 터치 대체 경로
- S-02·S-03: 곡 Rig와 같은 방식으로 Rig마다 나눠 기록 (웹 기기 > 문제 해결 > 기록, Rig별)
- X-04: Black Wah 위치 파라미터 이름 (카탈로그에 없음)

## 6. 음색 레시피 40종 (원래 요구서 10장 목록)

<!-- BEGIN GENERATED tones -->
- 원천: `data/tones.json` (40종), 블록·앰프·캐비닛·마이크 이름은 build.py가 공식 목록과 대조, 값은 모두 시작값 [실험값], 소리는 HARDWARE TEST REQUIRED
- 서식: 요약 서식 (레시피마다 목적·픽업·기타 노브·튜닝·체인·시작값·익스프레션·스테레오·DSP·주의). 아래 공통 항목은 모든 레시피에 적용

- Input: Input Gain 0.0 dB에서 시작, 6번 현을 세게 쳐도 In 미터가 끝까지 차지 않게 · 이 미터는 Input Gain 앞이라 꽉 차면 기타 볼륨·픽업 높이부터 (07 문서 F05)
- Gate: 게이트는 고게인 레시피만 사용, 나머지는 Gate Thrsh를 낮게(사실상 끔)
- Output·음량 정합: Out > Rig Vol 0.0 dB 기준, 레시피 간 음량은 Rig Vol로 맞춤 (CORE-ALT-LITE A1 대비 ±1 dB 목표)
- THR 보정: 방식 A(PHONES → THR AUX)로 들을 때 마지막 슬롯에 Para EQ 프리셋 ROOM-THR (수동 블록)
- THR-II AUX: AUDIO 12~2시 고정, 음량은 Flex Main (05 문서 3.2)
- 일반 기타 앰프 연결 시: 앰프의 기타 입력(INPUT)에 연결할 때: Amp·Cab 블록을 끄고(또는 삭제) 앰프 앞 페달 블록만 사용, Main Out Level = Amp(+6 dBu) [공식 S01] · 앰프의 FX Return(파워앰프 입력)에 넣을 때: Amp 블록은 켜 두고 Cab 블록(또는 IR)만 끔 · 실제 앰프의 프리앰프를 건너뛰므로 Flex의 Amp 블록이 프리앰프 역할 [추론]
- 검증 절차: ① 입력 미터 확인 ② 켜고 끈 음량 비교 ③ CPU 미터 ④ 원하는 음색과 청취 비교 → 웹 문제 해결 기록
- Scene: 레시피는 단일 음색(Scene 1개)의 출발점 · 곡 Rig로 만들 때 Scene 표는 19 문서 서식, 블록 상태 규칙은 15 문서 R1~R6

### 6.1 클린 계열 (11종)

| ID | 음색 | 목적 | 앰프 (원본) | 픽업 · 기타 | DSP |
|---|---|---|---|---|---|
| C01 | Transparent Clean | 기타 원음 성격 그대로 · 이펙트 실험의 기준음 | 65 BLACK SR (Fender® Super Reverb "Blackface") | 중간(넥+브릿지) 또는 넥 · 볼륨 10, 톤 8 | 낮음 |
| C02 | Fender Clean | 맑은 미국식 클린, 스프링 리버브 | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 싱글 · 볼륨 9, 톤 7 | 낮음 |
| C03 | Vox Clean | 반짝이는 영국식 클린, 피킹에 민감 | 66 AC Hi BOOST (Vox® AC30 Top Boost) | 브릿지 험버커 또는 중간 · 볼륨 8, 톤 9 | 낮음 |
| C04 | Jazz Clean | 둥글고 어두운 재즈 클린 | 84 J-120H (Roland® Jazz Chorus 120 (Head)) | 넥 싱글 · 볼륨 8, 톤 4~6 | 낮음 |
| C05 | Funk Clean | 짧고 단단한 커팅 | 67 BLACK DUO (Fender® Twin Reverb "Blackface") | 중간 또는 브릿지 · 볼륨 10, 톤 10 | 낮음 |
| C06 | Chorus Clean | 넓은 스테레오 코러스 클린 | 84 J-120H (Roland® Jazz Chorus 120 (Head)) | 중간 · 볼륨 9, 톤 8 | 낮음 |
| C07 | Sparkling Clean | 밝고 투명한 고역 | 67 BLACK DUO (Fender® Twin Reverb "Blackface") | 중간 · 볼륨 10, 톤 10 | 낮음 |
| C08 | Ambient Clean | 코러스·딜레이·리버브가 겹친 공간 클린 | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 싱글 · 볼륨 9, 톤 7 | 중간 |
| C09 | Shimmer Ambient | 옥타브 위 잔향 패드 | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 싱글 · 볼륨 8, 톤 6 | 높음 (Shimmer) |
| C10 | Volume Swell | 어택 없는 바이올린식 스웰 | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 싱글 · 볼륨 10 (자동) 또는 페달 | 중간 |
| C11 | Dream Pop Clean | 흔들리는 로파이 클린 (annie. 계열) | 65 BLACK PRINCE REV (Fender® Princeton Reverb) | 넥 싱글 · 볼륨 8, 톤 6 | 중간 |

#### C01 Transparent Clean

- 체인: Gray Comp (Sustain 25, Level = 켜고 끈 음량 같게) → **Amp 65 BLACK SR** (Gain 25, Bass 40, Mid 50, Treble 55) → **Cab 4X10 BLACK SR** · DYN 57 · On-Axis Off → AIR REVERB (Room, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 출발 (리버브 스테레오 여부는 출력 표시로 확인) · DSP 예상: 낮음 [추론]
- 주의: 음색 비교 실험(04·10 문서)을 할 때 이 레시피를 기준으로

#### C02 Fender Clean

- 체인: Gray Comp (프리셋 COMP-ROSS) → **Amp 64 BLACK LUX NORM** (Gain 35, Bass 40, Treble 60) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → SPRING REVERB (Mix 18)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: LEMON A1의 바탕

#### C03 Vox Clean

- 체인: **Amp 66 AC Hi BOOST** (Gain 25, Treble 55, Bass 40) → **Cab 2X12 AC BLUE** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: YOU·CORE-ALT-LITE 앰프와 같은 계열

#### C04 Jazz Clean

- 체인: **Amp 84 J-120H** (Gain 30, Bass 55, Treble 40) → **Cab 2X12 BLACK PANEL DUO** · RIBBON 121 · On-Axis Off → AIR REVERB (Room, Mix 8)
- 튜닝: 표준
- 익스프레션: EXP A Volume (Advanced) 선택 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 고역을 기타 톤 노브로 줄이고 앰프 Bass는 과하지 않게 · 6번 현 부풂 주의

#### C05 Funk Clean

- 체인: Gray Comp (Sustain 60) → Env Filter (Scene으로 켜고 끔, 민감도 중간) → **Amp 67 BLACK DUO** (Gain 30, Bass 35, Mid 55, Treble 60) → **Cab 2X12 BLACK PANEL DUO** · DYN 57 · On-Axis On
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 리버브 없이 건조하게, 컴프 Sustain은 어택이 죽지 않는 선까지

#### C06 Chorus Clean

- 체인: Gray Comp (프리셋 COMP-ROSS) → **Amp 84 J-120H** (Gain 30, Bass 45, Treble 55) → **Cab 2X12 BLACK PANEL DUO** · DYN 57 · On-Axis Off → Multi Chorus (Rate 0.8, Depth 40, Mix 50, Width 80) → AIR REVERB (Room, Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 스테레오 (Width) · 방식 A로 유지 · DSP 예상: 낮음 [추론]
- 주의: 합주에서는 Depth를 낮춰 음정 흔들림을 줄임

#### C07 Sparkling Clean

- 체인: Gray Comp (Sustain 30) → **Amp 67 BLACK DUO** (Gain 25, Treble 65, Bright On) → **Cab 2X12 BLACK PANEL DUO** · COND 87 · On-Axis On → AIR REVERB (Hall, Mix 15)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 출발 · DSP 예상: 낮음 [추론]
- 주의: 고역이 쏘면 마이크를 DYN 57로 또는 On-Axis Off

#### C08 Ambient Clean

- 체인: Gray Comp (프리셋 COMP-ROSS) → **Amp 64 BLACK LUX NORM** (Gain 30, Bass 40, Treble 55) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → C2 Chorus (Rate 0.8, Depth 30) → TAPE ECHO (Sync On 3/16, Feedback 35, Mix 22) → AIR REVERB (Hall, Mix 25)
- 튜닝: 표준
- 익스프레션: EXP A = 리버브·딜레이 Mix (Advanced) · 스테레오: 스테레오 가능 · DSP 예상: 중간 [추론]
- 주의: CORE-ALT-LITE A1과 같은 방향

#### C09 Shimmer Ambient

- 체인: Gray Comp (Sustain 40) → **Amp 64 BLACK LUX NORM** (Gain 25) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → TAPE ECHO (Sync On 1/4, Feedback 30, Mix 18) → SHIMMER (Interval +1 Oct, ReverbTime 70, Mix 30)
- 튜닝: 표준
- 익스프레션: EXP A = Shimmer Mix · 스테레오: 스테레오 가능 · DSP 예상: 높음 (Shimmer) [추론]
- 주의: 피치 추적 잔향이라 화음을 길게 유지, CPU 먼저 확인

#### C10 Volume Swell

- 체인: Autoswell (Threshold 30, Attack 350, Mode Slow (STR-BOW와 같은 출발점)) → **Amp 64 BLACK LUX NORM** (Gain 30) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → TAPE ECHO (Sync On 1/4, Feedback 40, Mix 25) → AIR REVERB (Hall, Mix 30)
- 튜닝: 표준
- 익스프레션: 대안: Autoswell 대신 Volume 블록 + EXP A (Engage Tuner when Vol. is at 0% = Off) · 스테레오: 스테레오 가능 · DSP 예상: 중간 [추론]
- 주의: 자동 스웰과 페달 스웰은 추적 방식이 다름 · 둘 다 시험해 기록 (S-10)

#### C11 Dream Pop Clean

- 체인: Gray Comp (Sustain 50) → **Amp 65 BLACK PRINCE REV** (Gain 35, Treble 50, Bass 40) → **Cab 1X12 BLACK PANEL LUX** · RIBBON 121 · On-Axis Off → Vibrato (Sync Off, Rate 4, Depth 25, Width 50) → TAPE ECHO (Sync On 1/4, Feedback 25, Wow 30, Mix 15) → AIR REVERB (Room, Mix 22)
- 튜닝: 표준
- 익스프레션: EXP A = Vibrato Depth 25→60 · 스테레오: 스테레오 가능 · DSP 예상: 중간 [추론]
- 주의: ANNIE Rig와 같은 출발점

### 6.2 드라이브 계열 (14종)

| ID | 음색 | 목적 | 앰프 (원본) | 픽업 · 기타 | DSP |
|---|---|---|---|---|---|
| D01 | Edge of Breakup | 세게 치면 찌그러지고 약하게 치면 맑음 | 59 TWEED DELUXE (Fender® Tweed Deluxe) | 브릿지 험버커 · 볼륨 7~10으로 게인 조절 | 낮음 |
| D02 | Blues Overdrive | 따뜻한 블루스 OD | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 또는 중간 · 볼륨 9, 톤 7 | 낮음 |
| D03 | British Crunch | 플렉시 크런치 | 68 PLEXIGLAS 50W (Marshall® Super Lead Plexi 50W) | 브릿지 험버커 · 볼륨 10, 톤 8 | 낮음 |
| D04 | Classic Rock | TS 부스트 + JCM800 | 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | 브릿지 험버커 · 볼륨 10, 톤 8 | 낮음 |
| D05 | Alternative Rock | AC30 + OD 크런치 (CORE-ALT-LITE 바탕) | 66 AC Hi BOOST (Vox® AC30 Top Boost) | 브릿지 험버커 · 볼륨 10, 톤 9 | 낮음 |
| D06 | Modern Rock | 현대 록 리듬 | 97 RB-01B RED (Bogner® Ecstasy 101B (Red Channel)) | 브릿지 험버커 · 볼륨 10, 톤 8 | 중간 |
| D07 | Modern High Gain | 두꺼운 고게인 | 92 TREADPLATE MODERN (Mesa/Boogie® Dual Rectifier (Modern)) | 브릿지 험버커 · 볼륨 10, 톤 7 | 중간 |
| D08 | Tight Metal Rhythm | 타이트한 메탈 리듬 | 05 Peavey 6505+ Lead (Peavey® 6505+ (Lead Channel)) | 브릿지 험버커 · 볼륨 10, 톤 7 | 중간 |
| D09 | Big Muff Fuzz | 두꺼운 서스테인 퍼즈 | 68 PLEXIGLAS 50W (Marshall® Super Lead Plexi 50W) | 브릿지 험버커 · 볼륨 10 | 낮음 |
| D10 | Fuzz Face | 기타 볼륨으로 정리되는 빈티지 퍼즈 | 65 J45 (Marshall® JTM45) | 넥 또는 브릿지 · 볼륨 6~10으로 클린↔퍼즈 | 낮음 |
| D11 | Fuzz Factory 성향 | 게이트처럼 끊기는 거친 퍼즈 (근사) | 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | 브릿지 험버커 · 볼륨 10 | 낮음 |
| D12 | Octave Fuzz | 옥타브 위 퍼즈 | 69 PLEXIGLAS 100W (Marshall® Super Lead Plexi 100W) | 넥 싱글 (12프렛 위에서 옥타브가 잘 들림) · 볼륨 10, 톤 7 | 낮음 |
| D13 | Stoner Fuzz | 낮고 두꺼운 스토너 퍼즈 | 05 Tangerine 30 Channel 2 (Orange® AD30HTC ® Dirty Channel) | 브릿지 험버커 · 볼륨 10, 톤 6 | 낮음 (Drop Tune 추가 시 중간) |
| D14 | Shoegaze Wall of Sound | 퍼즈 + 리버스 + 큰 리버브의 벽 | 66 AC Hi BOOST (Vox® AC30 Top Boost) | 중간 · 볼륨 10, 톤 6 | 중간~높음 |

#### D01 Edge of Breakup

- 체인: **Amp 59 TWEED DELUXE** (Gain 45, Treble 55) → **Cab 1X12 TWEED LUX** · DYN 57 · On-Axis Off → SPRING REVERB (Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 기타 볼륨 반응이 핵심 · 컴프를 넣지 않음

#### D02 Blues Overdrive

- 체인: B2 Drive (Gain 35, Tone 50, Level 60) → **Amp 64 BLACK LUX NORM** (Gain 40, Bass 40, Treble 55) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → SPRING REVERB (Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: OD를 켜고 끈 음량이 같게 Level 조정

#### D03 British Crunch

- 체인: PARA EQ (프리셋 PRE-LOW) → **Amp 68 PLEXIGLAS 50W** (Gain 55, Bass 45, Mid 60, Treble 55, Presence 50) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 4x12 저역이 많으면 PRE-LOW 확인 (04 E09)

#### D04 Classic Rock

- 체인: PARA EQ (프리셋 PRE-LOW) → Green JRC-OD (Drive 20, Tone 55, Level 70 (부스트)) → **Amp 82 LEAD 800 100W** (Gain 45, Mid 60, Treble 55) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → TAPE ECHO (Sync On 1/4, Feedback 15, Mix 10) → AIR REVERB (Room, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: TS는 게인보다 중역·타이트함용

#### D05 Alternative Rock

- 체인: PARA EQ (프리셋 PRE-LOW) → Palace OD (Type OD, Drive 40, Tone 55, Volume 55) → **Amp 66 AC Hi BOOST** (Gain 45, Treble 55, Bass 40) → **Cab 2X12 AC BLUE** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 12)
- 튜닝: 표준
- 익스프레션: EXP A 와우 (CORE-ALT-LITE) · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 13 문서 CORE-ALT-LITE와 같은 앰프

#### D06 Modern Rock

- 체인: PARA EQ (프리셋 PRE-LOW (Drop D면 PRE-LOW-68)) → Jimmy OD (Gain 20, Volume 70 (부스트)) → **Amp 97 RB-01B RED** (Gain 55, Mid 50) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 8)
- 튜닝: 표준 또는 Drop D
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: Bogner 계열 고게인 채널

#### D07 Modern High Gain

- 체인: Gate (잡음이 남는 만큼만) → PARA EQ (PRE-LOW 변형 Freq1 90 Hz (이름 PRE-LOW-90으로 저장, 10 문서 3.1)) → **Amp 92 TREADPLATE MODERN** (Gain 55, Mid 45, Presence 50) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis On
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: 게인을 올리기 전에 저역부터 정리

#### D08 Tight Metal Rhythm

- 체인: Kaften Gate (빠른 컷) → Green JRC-OD (Drive 0, Tone 60, Level 80 (타이트 부스트)) → **Amp 05 Peavey 6505+ Lead** (Gain 45, Mid 50 (ReValver Amp 블록)) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis On
- 튜닝: Drop D 등
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: Drop D면 PRE-LOW-68

#### D09 Big Muff Fuzz

- 체인: TRI FUZZ (Sustain 65, Tone 45, Volume 50) → **Amp 68 PLEXIGLAS 50W** (Gain 30 (퍼즈를 받는 낮은 게인)) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: HYSTERIA B1·MOTP와 같은 퍼즈

#### D10 Fuzz Face

- 체인: Round Fuzz (Fuzz 70, Volume 50 · 체인 맨 앞) → **Amp 65 J45** (Gain 35) → **Cab 4X12 GREEN 20W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 실제 Fuzz Face의 기타 볼륨 반응(임피던스)까지 같은지는 [실기확인]

#### D11 Fuzz Factory 성향

- 체인: BLACK OP (Distortion 높게, Filter 중간) → Gate (Threshold 높게 (끊기는 질감)) → **Amp 82 LEAD 800 100W** (Gain 30) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: Fuzz Factory 모델 없음 · Stab·Comp 노브의 발진·벨크로 소리는 재현 불가, 근사일 뿐 (Muse 곡 공통 한계)

#### D12 Octave Fuzz

- 체인: OCT FUZZ (Fuzz 높게, Volume = 켜고 끈 음량 같게) → **Amp 69 PLEXIGLAS 100W** (Gain 35) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 옥타브 성분은 음역·픽업에 따라 크게 다름 [추론]

#### D13 Stoner Fuzz

- 체인: TRI FUZZ (Sustain 80, Tone 35, Volume 50) → **Amp 05 Tangerine 30 Channel 2** (Gain 50, Bass 55) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis Off → AIR REVERB (Room, Mix 12)
- 튜닝: D 스탠다드 등 · 가상 튜닝: Drop Tune Down 2 (실제 튜닝을 내리지 않을 때)
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 낮음 (Drop Tune 추가 시 중간) [추론]
- 주의: 저역이 THR에서 부풀면 ROOM-THR 먼저 확인

#### D14 Shoegaze Wall of Sound

- 체인: TRI FUZZ (Sustain 60, Tone 50) → **Amp 66 AC Hi BOOST** (Gain 40) → **Cab 2X12 AC BLUE** · DYN 57 · On-Axis Off → Vibrato (Rate 4, Depth 20) → REVERSE DELAY (Mix 25) → AIR REVERB (Hall, Mix 40)
- 튜닝: 표준
- 익스프레션: EXP A = 리버브 Mix 또는 Vibrato Depth · 스테레오: 스테레오 · DSP 예상: 중간~높음 [추론]
- 주의: 합주에서는 리버브가 다른 악기를 덮지 않게 Mix를 줄임

### 6.3 리드·특수 계열 (15종)

| ID | 음색 | 목적 | 앰프 (원본) | 픽업 · 기타 | DSP |
|---|---|---|---|---|---|
| L01 | Singing Lead | 노래하듯 긴 리드 | 85 M-2 LEAD (Mesa/Boogie® Mark IIc+ (Drive)) | 넥 또는 브릿지 · 볼륨 10, 톤 7 | 중간 |
| L02 | Lead Sustain | 압축된 긴 서스테인 | 89 SL-100 DRIVE (Soldano® SLO-100 (Drive)) | 브릿지 험버커 · 볼륨 10, 톤 8 | 중간 |
| L03 | Wah Lead | 와우 리드 | 68 PLEXIGLAS 50W (Marshall® Super Lead Plexi 50W) | 브릿지 험버커 · 볼륨 10 | 낮음 |
| L04 | Whammy Lead | +1 옥타브 와미 | 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | 브릿지 험버커 · 볼륨 10 | 중간 |
| L05 | Octave Lead | 옥타브 겹친 리드 | 89 SL-100 DRIVE (Soldano® SLO-100 (Drive)) | 넥 싱글 · 볼륨 10 | 중간 |
| L06 | Harmonized Lead | 키에 맞춘 3도 화음 리드 | 85 M-2 LEAD (Mesa/Boogie® Mark IIc+ (Drive)) | 넥 또는 브릿지 · 볼륨 10 | 중간 |
| L07 | Synth Guitar | 기타를 신스로 | 84 J-120H (Roland® Jazz Chorus 120 (Head)) | 넥 싱글 (추적 안정) · 볼륨 10, 톤 5 | 높음 |
| L08 | Organ Guitar | 오르간 + 로터리 | 67 BLACK DUO (Fender® Twin Reverb "Blackface") | 넥 싱글 · 볼륨 10, 톤 5 | 높음 |
| L09 | Rhythmic Stutter | 박자에 맞춰 끊기는 리듬 | 66 AC Hi BOOST (Vox® AC30 Top Boost) | 브릿지 험버커 · 볼륨 10 | 중간 |
| L10 | Pitch Sequencing | 박자에 맞춘 옥타브 토글 (MOTP 방식 B) | 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | 브릿지 험버커 · 볼륨 10 | 중간 |
| L11 | Granular Ambient | 알갱이로 흩어지는 공간 | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 싱글 · 볼륨 8, 톤 6 | 높음 |
| L12 | Reverse Guitar | 거꾸로 재생되는 기타 | 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | 넥 싱글 · 볼륨 9 | 낮음 |
| L13 | Experimental Noise | 링 모듈레이션·비트크러시·피드백 소음 | 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | 브릿지 험버커 · 볼륨 조절하며 | 중간 |
| L14 | Half-Step Down | 가상 반음 내림 (실제 줄은 표준) | 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | 곡에 따라 · 곡에 따라 | 중간 |
| L15 | Whole-Step Down | 가상 한 음 내림 | 97 RB-01B RED (Bogner® Ecstasy 101B (Red Channel)) | 곡에 따라 · 곡에 따라 | 중간 |

#### L01 Singing Lead

- 체인: Green JRC-OD (Drive 30, Tone 50, Level 70) → **Amp 85 M-2 LEAD** (Gain 55, Mid 60) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis Off → GRAPHIC EQ (프리셋 LEAD+3) → TAPE ECHO (Sync On 3/16, Feedback 25, Mix 18) → AIR REVERB (Hall, Mix 15)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 출발 · DSP 예상: 중간 [추론]
- 주의: LEAD+3은 목표 +3 dB, 실측으로 조정

#### L02 Lead Sustain

- 체인: Gray Comp (Sustain 60) → K Drive (Drive 40, Tone 55, Level 60) → **Amp 89 SL-100 DRIVE** (Gain 45) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis On → GRAPHIC EQ (프리셋 LEAD+3) → TAPE ECHO (Sync On 1/4, Feedback 20, Mix 15)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: Sustain 블록(HeadRush Original)은 동작 확인 전 미사용 [실기확인]

#### L03 Wah Lead

- 체인: Black Wah (EXP A Auto-Engage, Off Pos Toe Up) → K Drive (Drive 35) → **Amp 68 PLEXIGLAS 50W** (Gain 50) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → TAPE ECHO (Sync On 1/4, Mix 12)
- 튜닝: 표준
- 익스프레션: EXP A Auto-Engage 와우 (16 문서) · 스테레오: 모노 · DSP 예상: 낮음 [추론]
- 주의: 와우 위치 파라미터 이름은 X-04

#### L04 Whammy Lead

- 체인: Wham (Mode + 1 Oct, EXP A Auto-Engage · 체인 맨 앞) → Jimmy OD (Gain 35) → **Amp 82 LEAD 800 100W** (Gain 45) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → TAPE ECHO (Sync On 3/16, Mix 12)
- 튜닝: 표준
- 익스프레션: EXP A Auto-Engage Wham Pitch 0→100 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: ASSASSIN과 같은 방식

#### L05 Octave Lead

- 체인: Octaves Up (OctaveA 40, OctaveB 0, Mix 30) → **Amp 89 SL-100 DRIVE** (Gain 40) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis Off → BBD DELAY (Sync On 3/16, Mix 15)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: OctaveA/B 의미는 S-06에서 확인

#### L06 Harmonized Lead

- 체인: Smart Harm (곡의 Key·Scale 지정, 3도 위) → **Amp 85 M-2 LEAD** (Gain 50) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis Off → TAPE ECHO (Sync On 1/4, Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: Key를 곡마다 바꿔 블록 프리셋으로 저장 (예: HARM-Em)

#### L07 Synth Guitar

- 체인: Hybrid Synth (Shape Saw, DryVol 20, SynthVol 80, Cutoff 50, Release 30) → **Amp 84 J-120H** (Gain 25 (클린)) → **Cab 2X12 BLACK PANEL DUO** · DYN 57 · On-Axis Off → Multi Chorus (Mix 30) → AIR REVERB (Hall, Mix 18)
- 튜닝: 표준
- 익스프레션: EXP A = Cutoff (Advanced) · 스테레오: 스테레오 가능 · DSP 예상: 높음 [추론]
- 주의: 단음으로 깨끗하게, 화음 추적 지연은 S-10

#### L08 Organ Guitar

- 체인: DB-33 Organ (원음 낮게, 오르간 음량 높게 (화면 라벨 확인)) → **Amp 67 BLACK DUO** (Gain 25) → **Cab 2X12 BLACK PANEL DUO** · DYN 57 · On-Axis Off → Rotary (느림/빠름을 풋스위치 Latch로) → AIR REVERB (Room, Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 스테레오 가능 · DSP 예상: 높음 [추론]
- 주의: Rotary 속도 파라미터 이름은 기기에서 확인

#### L09 Rhythmic Stutter

- 체인: Splicer (Rig Tempo Fixed와 함께, 패턴은 화면에서 선택) → **Amp 66 AC Hi BOOST** (Gain 40) → **Cab 2X12 AC BLUE** · DYN 57 · On-Axis On → TAPE ECHO (Sync On 1/8, Mix 10)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: Sync 동작은 M-02와 같은 방식으로 확인

#### L10 Pitch Sequencing

- 체인: Kill Seq (프리셋 MOTP-OCT (Toggle +12, Sync BPM)) → TRI FUZZ (Sustain 60) → **Amp 82 LEAD 800 100W** (Gain 30 (낮게 시작)) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → TAPE ECHO (Sync On 1/8, Mix 12)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: 20 문서 3장 방식 B, 7.1 외부 MIDI 실험 전 단계

#### L11 Granular Ambient

- 체인: **Amp 64 BLACK LUX NORM** (Gain 25) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → Grain Delay (Mix 40) → Hold (Latch로 화음 붙잡기) → AIR REVERB (Hall, Mix 40)
- 튜닝: 표준
- 익스프레션: EXP A = Grain Delay Mix · 스테레오: 스테레오 · DSP 예상: 높음 [추론]
- 주의: Hold는 풋스위치 Latch/Momnt 할당 (Momnt는 Hold 기능 상실 주의)

#### L12 Reverse Guitar

- 체인: **Amp 64 BLACK LUX NORM** (Gain 30) → **Cab 1X12 BLACK PANEL LUX** · DYN 57 · On-Axis Off → REVERSE DELAY (Mix 100 (원음 없이 역재생만)) → AIR REVERB (Hall, Mix 20)
- 튜닝: 표준
- 익스프레션: 없음 · 스테레오: 모노 출발 · DSP 예상: 낮음 [추론]
- 주의: Mix 100은 원음이 사라짐 · 합주에서는 50부터

#### L13 Experimental Noise

- 체인: Ring Mod (Mix 50) → 8-BIT CRUSH (중간) → Feedback (Unity 또는 Octave) → **Amp 82 LEAD 800 100W** (Gain 40) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → RESO DELAY (Mix 25)
- 튜닝: 표준
- 익스프레션: EXP A = Ring Mod 주파수 (파라미터 확인) · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: 음량이 갑자기 커질 수 있음 · THR AUDIO를 낮춘 상태에서 시작

#### L14 Half-Step Down

- 체인: Drop Tune (Mode Down 1, Mix 100, Level 0, Refined) → **Amp 82 LEAD 800 100W** (Gain 45) → **Cab 4X12 GREEN 25W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 10)
- 튜닝: 표준 (실제) · 가상 튜닝: Drop Tune Down 1, Mix 100, Refined · 체인 맨 앞
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: 지연·화음 음질 S-05, 대안은 실제로 반음 내린 튜닝 (LEMON-DT 참조)

#### L15 Whole-Step Down

- 체인: Drop Tune (Mode Down 2, Mix 100, Level 0, Refined) → **Amp 97 RB-01B RED** (Gain 50) → **Cab 4X12 CLASSIC 30W** · DYN 57 · On-Axis On → AIR REVERB (Room, Mix 10)
- 튜닝: 표준 (실제) · 가상 튜닝: Drop Tune Down 2, Mix 100, Refined · 체인 맨 앞
- 익스프레션: 없음 · 스테레오: 모노 · DSP 예상: 중간 [추론]
- 주의: 내림 폭이 클수록 인공적인 소리 가능 [추론] → 실제 튜닝과 비교 기록

<!-- END GENERATED tones -->
