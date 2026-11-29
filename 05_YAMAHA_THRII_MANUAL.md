# 05_YAMAHA_THRII_MANUAL — THR-II 분석과 Flex Prime 연결

- 문서 버전: v0.1.0 (2026-11-28), v0.3.0 개정 (R02 버전 확인, R03 스피커 사양, 헤드룸 해석, 6장 본체 조작·앰프 24종, 독립 검토 5: 버전 확인을 "시도(미확인)"로, 전원 ON 조합 경고 추가), v0.3.1 개정 (2026-11-29, 심층 조사: Extended Stereo·헤드폰 근거 정정(A5), Input Level·+18 dBu 표현, Auto Power Off 근거, 4장 DI·FX 루프·4케이블·잡음 행)
- 근거 자료: Yamaha THR30II Wireless / THR10II Wireless / THR10II Reference Manual (F0, 2025-03 발행) [S20], Flex Prime User Guide v5.2.0 [S01]
- 근거 표기: [공식] [리뷰] [사용자] [추론] [실험값] [실기확인] [확인불가] — 정의는 00_MASTER_INDEX 참조

---

## 1. 기종 구분

| 항목 | THR10II | THR10II Wireless | THR30II Wireless | 근거 |
|---|---|---|---|---|
| 정격 출력 | 20 W (10 W + 10 W) | 20 W (10 W + 10 W) | 30 W (15 W + 15 W) | [공식] |
| 배터리 구동 시 최대 출력 | 해당 없음 | 15 W (7.5 W + 7.5 W) | 15 W (7.5 W + 7.5 W) | [공식] |
| 내장 배터리 | 없음 | 있음 (약 5시간) | 있음 (약 5시간) | [공식] |
| 무선 기타 수신 | 없음 | 있음 (YW10T, Relay G10T/G10TII) | 있음 | [공식] |
| LINE OUT L/R | 없음 | 없음 | 있음 (임피던스 밸런스드) | [공식] |
| AMP 모드 스위치 (Classic/Boutique/Modern) | 없음 → THR Remote 앱으로 전환 | 없음 → 앱으로 전환 | 본체 스위치 | [공식] |
| Bluetooth 버튼 | 없음 → USER MEMORY 4+5 동시 누름 | 없음 → USER MEMORY 4+5 | 전용 버튼 | [공식] |
| 공통 단자 | INPUT, PHONES(3.5 mm), AUX(3.5 mm), USB-B, DC 15 V | 〃 | 〃 + LINE OUT | [공식] |
| 무게 | 3.0 kg | 3.2 kg | 4.3 kg | [공식] |
| 스피커 | 8 cm 풀레인지 × 2 | 8 cm 풀레인지 × 2 | 9 cm 풀레인지 × 2 | [공식 판매 사양 S64] (레퍼런스 매뉴얼에는 미기재) |
| 인클로저 구조·주파수 응답 곡선 | 미공개 | 〃 | 〃 | [확인불가] |
| 하부 원형 표식 (2020 안전 공지) | 해당 없음 | 확인 필요 | 확인 필요 | [공식 S24] → 06 문서 |

### 1.1 사용자 기종 식별법 (본체만으로)

- 상판에 AMP 모드 스위치와 Bluetooth 버튼이 있다 → THR30II Wireless
- 뒷면에 LINE OUT L/R 단자가 있다 → THR30II Wireless
- 전원 버튼을 1초 미만 짧게 눌러 배터리 잔량(3·2·1·L)이 표시된다 → THR10II Wireless [공식: 배터리 확인은 Wireless 전용]
- 위 셋 다 아니다 → THR10II
- 주의: 전원 LED 색으로는 구분 불가 — Wireless도 충전이 끝나면 THR10II처럼 빨간색 [공식: LED 상태표]
- Wireless로 확인되면 본체 하부의 원형 표식 유무도 함께 기록 → 06 문서 안전 공지 절차 결정 [공식 S24]
- 펌웨어 버전은 본체 버튼으로 먼저 확인 (06 머리말, TAP + USER MEMORY 1 동시 누름 금지 — 업데이트 모드) [실기확인 H-22]
- 확인 결과를 00_MASTER_INDEX의 "사용자 장비" 표에 기록

---

## 2. 내부 신호 경로 (공식 흐름도 기준)

```
GUITAR IN ─► Compressor(FX1)* ─► Amp Simulator ─► Speaker Simulator
          ─► Noise Gate* ─► Effect(FX2) ─► Delay(FX3) ─► Reverb(FX4)
               ├ Dry ─► [GUITAR 노브] ─────────────────────────┐
               └ Wet ─► (GUITAR 노브 연동) ─┐                    ├─► 내장 스피커 / PHONES
AUX IN ─┐                                    ├─► Extended Stereo** ─┘
BT IN  ─┼─► [AUDIO 노브] ────────────────────┘
USB IN ─┘
*  Compressor·Noise Gate는 THR Remote 앱에서만 조작 [공식]
** Extended Stereo: AUX·USB·Bluetooth와 기타 리버브에 적용 [공식 p.4] / PHONES에 꽂으면 스피커가 꺼짐 [공식 p.5] — Extended Stereo도 꺼지는지는 매뉴얼에 없음 [실기확인]
USB OUT : 기타 경로 (Direct/처리음 선택, 앱 제어) — AUX 입력은 USB로 보내지지 않음 [공식]
LINE OUT: THR30II Wireless만, GUITAR 노브와 무관한 고정 레벨 [공식]
```

- 순서 주의 [공식 흐름도, 매뉴얼 19쪽]: 노이즈 게이트와 모듈레이션(EFFECT)은 **스피커 시뮬레이터 뒤**에 있음 → 게이트는 앰프에서 늘어난 잡음까지 포함해 판단
- Extended Stereo는 AUX·USB·Bluetooth 소리와 기타 리버브(Wet)에 적용 [공식 S20 p.4], PHONES에 플러그를 꽂으면 스피커 소리가 꺼짐 [공식 S20 p.5]
  - 헤드폰에서도 Extended Stereo가 꺼지는지는 매뉴얼(F0 p.4·p.19)과 시리즈 매뉴얼 [S83]에 없음 → [실기확인] (v0.3.1 정정: 이전 판은 [공식]으로 잘못 표기)
- Extended Stereo 전환: TAP/TUNER 버튼을 3초 이상 누름, 기본값 On, 전원을 꺼도 설정 유지 [공식]
- 튜너 동작 중에는 기타 소리만 뮤트되고 AUX·USB·Bluetooth 소리는 계속 나옴 [공식]
- 입력 레벨(사양표 표기 "Input Level"): GUITAR IN −10 dBu, AUX IN −10 dBu / PHONES 출력 10 mW [공식 S20 p.17] — 공칭(평소 기준)인지 최대인지는 사양표에 없음, 공칭으로 읽는 것은 [추론]

### 2.1 경로별 적용 기능

| 기능 | GUITAR INPUT | AUX IN | Bluetooth | USB In | 근거 |
|---|---|---|---|---|---|
| 앰프 모델링 | O (FLAT·ACO 제외) | X | X | X | [공식] |
| 스피커(캐비닛) 시뮬레이션 | O (FLAT 제외) | X | X | X | [공식: FLAT=앰프·스피커 모델링 없음] |
| 컴프레서·노이즈 게이트 | O (앱) | X | X | X | [공식] |
| BASS·MIDDLE·TREBLE | O ("기타 소리용") | X로 판단 | X로 판단 | X로 판단 | [공식 문구 기반 추론] |
| EFFECT (모듈레이션) | O | X | X | X | [공식 흐름도] |
| ECHO/REV | O | X | X | X | [공식 흐름도] |
| Extended Stereo | 리버브에만 | O | O | O | [공식] |
| Speaker Tuning (Open/Focused, 펌웨어 1.40 이후 앱 설정) | O로 추정 | 확인 안 됨 | 확인 안 됨 | 확인 안 됨 | [사용자][확인불가] |
| 음량 노브 | GUITAR | AUDIO | AUDIO | AUDIO | [공식] |

- 결론 [추론]: AUX로 넣으면 THR-II는 "스테레오 소형 스피커 + Extended Stereo"로만 동작 → 톤 보정은 전부 Flex Prime에서 해야 함

### 2.2 FLAT 앰프 타입의 차이 (중요)

- 매뉴얼 앰프 모델 목록(20쪽 표)의 모드별 FLAT [공식]

| 모드 | FLAT 설명 |
|---|---|
| Classic | 완전 중립 (앰프·스피커 모델링 없음) |
| Boutique | 중립 + 약간의 저역 증가 |
| Modern | 중립 + 약간의 중역 감소 |

- 6번 현 저역 부풂 문제가 있으므로 방식 C는 **Classic FLAT** 사용, Boutique FLAT은 피함 [공식 표 + 추론]
- 모드 전환: THR30II Wireless는 상판 AMP 모드 스위치, THR10II·THR10II Wireless는 THR Remote 앱 [공식]

---

## 3. Flex Prime 연결 방식 비교

### 3.1 요약표

| 항목 | A. PHONES → AUX | B. Main Out L/R → AUX | C. L/MONO → INPUT + FLAT | D. L/MONO → INPUT + THR 앰프 |
|---|---|---|---|---|
| 필요한 케이블 | 3.5 mm TRS ↔ 3.5 mm TRS (보유: NEXI 2 m) | 6.35 mm TS ×2 → 3.5 mm TRS Y케이블 (미보유) | 6.35 mm TS (보유) | 6.35 mm TS (보유) |
| Flex 출력 설정 | Main 노브 (헤드폰 레벨) | Global Settings > Audio > Main Out Level = **Amp (+6 dBu)** | Main Out Level = **Amp** | Main Out Level = **Amp** |
| THR 쪽 음량 | AUDIO 노브 | AUDIO 노브 | GUITAR 노브 | GUITAR 노브 |
| 모노/스테레오 | 스테레오 | 스테레오 | 모노 | 모노 |
| 앰프 모델링 중복 | 없음 | 없음 | 없음 (FLAT) | Flex 앰프 블록을 끄지 않으면 중복 |
| 캐비닛 중복 | 없음 | 없음 | 없음 (FLAT) | Flex 캐비닛 블록을 끄지 않으면 중복 |
| Flex Global EQ 적용 | 적용 안 될 가능성 (매뉴얼: 1/4" 출력 대상) [실기확인] | 적용 | 적용 | 적용 |
| THR EQ 노브 사용 | 불가 | 불가 | 가능 [실기확인] | 가능 |
| 과입력 위험 | 중간 (Main 노브로 제어) | 높음 (Line +18 dBu 금지) | 중간 | 중간 |
| 공간계 활용 | 최상 (스테레오 리버브·딜레이·더블링) | 최상 | 모노로 합쳐짐 | 앰프 앞단 배치라 드라이브 후 번짐 |
| NAM 활용 | 앰프·캐비닛 캡처 그대로 | 그대로 | 그대로 | 페달 캡처만 의미 있음 |
| 집 연습 적합성 | 최적 | 좋음 (케이블 구매 필요) | 좋음 | 제한적 |
| 합주실·공연 전환 | Flex를 PA/믹서로 (Line) | 〃 | 〃 | 합주실 기타 앰프 사용 방식과 동일 |

### 3.2 방식 A (현재 권장)

- 연결: Flex Prime PHONES(3.5 mm TRS) → THR-II AUX, NEXI 꺾임형은 Flex 쪽에 꽂음
- 보유 케이블(NEXI 2 m 3.5 mm TRS)은 방식 A용, 처음에는 낮은 음량에서 시작 → 찌그러짐이 생기면 어느 단(Flex 출력 / THR 입력)이 원인인지 구분하기 쉬움 (아래 4단계)
- 레벨 맞추기 [실험값]
  1. THR AUDIO 최소, GUITAR 최소, Flex Main 9시
  2. 연주하며 THR AUDIO를 12시까지 올림
  3. 이후 음량은 Flex Main으로 조정, THR AUDIO는 12~2시 사이 고정
  4. Rig와 다른 거친 찌그러짐이 들리면 Flex Main을 낮추고 THR AUDIO를 올림 (AUX 입력단 과부하 회피)
- 주의
  - Main 노브는 Main 출력과 Phones 출력을 함께 조정 [공식]
  - Global EQ가 헤드폰 출력에 적용되는지 미확인 → 6번 현·저역 보정은 Rig 안 EQ 블록이나 Advanced Block Edit EQ로 처리 [추론]
  - Extended Stereo On/Off를 비교해 저역 위상 변화가 느껴지면 Off 고정 [실기확인]
  - **Auto Power Off**: THR-II를 약 20분 조작하지 않으면 꺼짐 [공식] → 방식 A는 THR 본체를 만지지 않으므로 연습 중 꺼질 수 있음
    - 끄기·켜기: USER MEMORY [1]·[2]·[4] 버튼을 동시에 길게 누름 (짧게 동시에 누르면 현재 설정 표시) [공식]
    - AUX로 소리가 계속 들어오는 상태가 "조작"으로 인정되는지는 미기재 [실기확인]
    - 매뉴얼 주의문: 컴퓨터를 연결해 쓸 때 자동으로 꺼지지 않게 하려면 Auto Power Off를 끔 [공식 S20 p.10] → 신호 입력은 조작으로 치지 않는 쪽에 가까움 [추론] → 긴 연습 전에 해제

### 3.3 방식 B

- 장점: Global EQ가 확실히 적용되어 "THR-II + 방" 보정을 모든 Rig에 한 번에 적용 [공식]
- 단점: Y케이블 구매 필요, Main Out Level을 Line으로 두면 표기값 기준 약 28 dB 높은 레벨이 −10 dBu 입력에 들어가 과부하 위험 [추론: +18 dBu − (−10 dBu)]
  - 주의: +18 dBu는 Flex 매뉴얼의 표기값("the output level will be +18 dBu" — 최대치로 추정 [추론], [공식 S01 4.19.2]), −10 dBu는 THR 사양표의 "Input Level"(공칭인지 최대인지 미기재) → 두 값의 차이(28 dB)는 THR 입력이 클리핑까지 남긴 실제 헤드룸과 같지 않음 (THR AUX 최대 입력 레벨은 미공개) [추론]
  - 사용자 보고: 모델러 → THR AUX는 "THR을 먼저 올리고 모델러를 조금씩", 아주 크게 밀면 THR이 찌그러졌다는 경험 [사용자 S82]
- 설정: Main Out Level = Amp, Flex Main 9~11시에서 시작

### 3.4 방식 C (모노 대안)

- 연결: Flex (Mono) L 출력 → THR INPUT, Main Out Level = Amp [공식]
- THR: AMP = FLAT, 모드 = **Classic**(완전 중립, 2.2 표), EFFECT·ECHO/REV 노브 완전히 왼쪽(Off) [공식]
- 장점: THR의 BASS·MIDDLE·TREBLE로 즉시 보정, Flex 출력이 하나뿐인 상황 대비
- 단점: 스테레오 효과 상실, Stereo Doubler·핑퐁 딜레이는 위상 간섭 가능성 → 모노 전용 Rig 버전 필요 [추론]

### 3.5 방식 D (THR 앰프 사용)

- 용도: THR 자체 앰프 감촉을 쓰고 싶을 때, Flex를 페달보드처럼 사용
- 설정: Flex Rig에서 Amp·Cab·IR 블록 끄기, 드라이브·와우·와미·피치는 Flex에서
- 공간계: 앰프 앞단에 들어가 드라이브 후 번짐 → 딜레이·리버브는 THR ECHO/REV를 쓰거나 Flex에서 낮게 [추론]
- 6번 현 진단 실험(04 문서 E07)에서 "기타 → THR 직결"과 비교용으로도 사용

### 3.6 헤드폰 출력과 라인 출력의 차이 [추론]

- 헤드폰 출력은 저임피던스 부하를 구동하도록 만든 출력, AUX 입력은 고임피던스 → 일반적으로 연결 가능
- 문제 가능성: 출력 노브 최대 근처에서의 왜곡, 접지 루프 험(두 기기 전원을 같은 멀티탭에서 공급하면 줄어듦)
- 라인 출력(+18 dBu Line / +6 dBu Amp)은 레벨이 고정 기준이라 녹음·PA 연결에 유리

---

## 4. 합주실·공연 전환

- 레벨 규칙은 공식: FRFR·PA·믹서·오디오 인터페이스 = Line(+18 dBu, 기본), 전통 기타 앰프 = Amp(+6 dBu) [공식 S01 2.0·4.19.2]. Main Out Level은 L·R 공통
- 앰프·캐비닛 블록을 언제 끄라는 Flex Prime 공식 문장은 없음 → 블록 열은 업계 관행에 따른 판단 [추론]

| 현장 장비 | 연결 | Flex 설정 | 근거 |
|---|---|---|---|
| PA·믹서 라인 입력·FRFR·오디오 인터페이스 | Main Out L(Mono)/R → 라인 입력 (TRS) | Main Out Level = Line, Rig 그대로 (Amp·Cab 켬) | [공식], 블록 [추론] |
| FOH, DI 경유 | 1/4" → DI → XLR | 공식 안내 없음 → Line + DI 패드, 또는 Amp로 시작 | [추론] |
| 합주실 기타 앰프 (FX Loop 있음) | Main Out (Mono) L → 앰프 FX Return | 공식 구분 없음 → Amp로 시작, 앰프 루프가 라인 레벨이면 Line 검토 / Rig의 Cab 블록 Off, 앰프 블록은 켬 | [추론] |
| 합주실 기타 앰프 (Loop 없음, 클린 채널) | Main Out (Mono) L → 앰프 INPUT | Main Out Level = Amp, Rig의 Amp·Cab 블록 Off (방식 D와 동일), 드라이브·공간계만 | [공식] 레벨, 블록 [추론] |
| 4케이블(4CM) | 기타 → Flex Input / Flex FX Send → 앰프 INPUT / 앰프 FX SEND → Flex FX Return / Flex L(Mono) → 앰프 FX RETURN | Main Out = Amp, FX-Loop Level = Stomp로 시작, 빈 슬롯에 FX Loop 블록 = 앰프 프리앰프 자리(드라이브는 앞, 딜레이·리버브·모듈레이션은 뒤), Flex Amp·Cab 끔 | 배선 [공식, 타 기종 S73], 레벨·블록 [추론] |
| THR-II를 그대로 가져감 | 방식 A | 20~30 W라 드럼과 합주하기에는 음량 부족 가능성 → 합주실에서는 FRFR·PA·무대 앰프 | [추론] |

- 4케이블의 약점: FX Loop가 든 Rig는 잔향 스필오버가 꺼짐 [공식 S01 4.1.3], 접지 경로가 여럿이라 험이 생기기 쉬움 → 같은 멀티탭·짧은 케이블부터 [추론]
- Line으로 둔 채 기타 앰프에 넣으면 스피커를 망가뜨릴 만큼 클 수 있다는 경고 [리뷰, 타 기종 S78] → 앰프 쪽은 항상 Amp부터
- 잡음: Flex Prime 사양에 그라운드 리프트 스위치 없음 [공식 S01 5.1] → USB를 뽑아 보기 → DI 그라운드 리프트 → 같은 멀티탭 → 아이솔레이터 순서 [추론, 타 기종 사례 S84]
- 전원 순서: Flex는 입력 기기를 먼저 꽂고 볼륨 0에서 켜고 끌 때도 0으로 [공식 S01 3.2], THR-II는 THR → 믹서 → 앰프(파워드 스피커) 순으로 켜고 역순으로 끔 [공식 S20 p.7]
- 같은 Rig를 상황별로 쓰려면 Cab 블록 On/Off를 Scene이 아닌 **별도 Rig 사본**으로 관리하는 편이 실수 위험이 적음 [추론]
  - 출력마다 다른 신호가 필요하면(FOH엔 캐비닛 포함, 무대 앰프엔 캐비닛 없이) Rig 사본 대신 분기 + 하드 팬 + Mix로 L·R을 나누는 방법도 있음 [공식 S67] — 단 Main Out Level은 L·R 공통 (09 문서 4.1)

---

## 5. THR Remote 앱 (iPhone)

- iOS·Android·Mac은 Bluetooth 연결 가능, Windows 판은 Bluetooth 불가 [공식 S21]
- 앱 전용 기능: 컴프레서·노이즈 게이트, Room·Plate 리버브, THR10II 계열의 AMP 모드 전환 [공식]
- 펌웨어 1.40 이후 Speaker Tuning (Open/Focused) 선택 [사용자 S23]
- 본체 펌웨어 업데이트는 컴퓨터용 THR Remote + USB 연결로 진행 → PC 필요 [공식 S21·S22]
- 펌웨어 이력은 06 문서 참조

---

## 6. THR-II 본체 조작 요약 (v0.3.0 보강)

### 6.1 앰프 타입 24종 = 모드 3 × 타입 8 [공식 S20 앰프 모델 표, 설명은 요약]

| 타입 | Classic | Boutique | Modern |
|---|---|---|---|
| CLEAN | 저게인 미국식 클린, 6L6 출력단 | 저출력 EL34, 게인을 올리면 두꺼워짐 | 저출력 EL84 부티크, 넥 픽업과 잘 맞음 |
| CRUNCH | EL84 Class-A 영국식 크런치 | 12AX7 하나 + EL84의 단순 회로 | 6550 출력관 중간 볼륨 부티크 |
| LEAD | EL34 영국식 오버드라이브 | Classic LEAD 변형 (게인↑·어두움·중역 감소) | 12AX7 → EL34, 80년대 하드록 |
| HI GAIN | 현대식 고게인 | ECC83 → 6L6 독일식 고게인 | Classic SPECIAL의 부스트 버전 |
| SPECIAL | "Brown" 계열 12AX7 + 6L6 | 12AX7 넷 + 6L6 타이트 고게인 | 앞단 오버드라이브로 저역을 조인 고게인 |
| BASS | 빈티지 베이스 | 현대 베이스 (세게 치면 퍼즈 느낌) | 일찍 찌그러지는 빈티지 |
| ACO (어쿠스틱) | 콘덴서 마이크 응답 | 튜브 마이크 응답 | 다이내믹 마이크 응답 |
| FLAT | 완전 중립 | 중립 + 약간의 저역 증가 | 중립 + 약간의 중역 감소 |

- Flex Prime 소리를 THR 기타 입력으로 받을 때(방식 C)는 Classic FLAT (2.2절)
- 모드 전환: THR30II Wireless는 상판 AMP 스위치, THR10II 계열은 THR Remote 앱 [공식]

### 6.2 본체 버튼 동작 [공식 S20]

| 동작 | 방법 |
|---|---|
| 사용자 메모리 저장 | 원하는 USER MEMORY 번호 버튼을 약 2초 누름 → LED에 번호 표시되면 완료 |
| 사용자 메모리 불러오기 | 번호 버튼을 2초 미만으로 누름 |
| 튜너 | TAP/TUNER 1초 → 끄기는 짧게 한 번 (튜너 중 기타 소리 뮤트, AUX·USB·BT는 계속 나옴) |
| 탭 템포 | ECHO/REV 노브로 ECHO 또는 ECHO/REV를 고른 뒤 TAP/TUNER를 2번 이상 탭 (SPRING·HALL에서는 불가) |
| Extended Stereo | TAP/TUNER 3초 이상 (기본 On, 전원을 꺼도 유지 — 헤드폰을 꽂았을 때 동작은 [실기확인]) |
| Bluetooth (THR10II 계열) | USER MEMORY 4 + 5 동시 |
| Auto Power Off 끄기·켜기 | USER MEMORY 1 + 2 + 4 동시에 길게 |
| 배터리 잔량 (Wireless) | 전원 버튼 1초 미만 |
| 펌웨어 버전 확인 | **이 표의 예외 — THR-II 매뉴얼에 없음.** TAP 누른 채 전원 ON은 1세대 THR10/THR5의 방법 [공식, 구형 기종 S63] → THR-II에서는 시도만 (미확인, H-22, 06 문서). **TAP + USER MEMORY 1 동시는 업데이트 모드** [공식 S24] |
| 사용자 메모리 초기화 | USER MEMORY 1 + 3 + 5를 누른 채 전원 ON → 저장한 메모리 전부 공장값으로 [공식 S20] — 버전 확인을 시도할 때 누르지 않음 |
| ECO 설정 전환 (Wireless) | 전원을 켠 상태에서 TAP/TUNER를 누른 채 전원 OFF → 송신기 충전 ECO 켬/끔 전환 [공식 S20] — 버전 확인 시도 뒤에는 TAP을 놓고 전원을 끔 |

### 6.3 입력 경로별 차이 요약

- 기타 입력(INPUT): 앰프·이펙트 모델링 전부 적용, 튜너 중 뮤트
- AUX·Bluetooth·USB 입력: 모델링 없이 AUDIO 노브로 출력, Extended Stereo 적용 (2절 흐름도)
- USB 출력: 기타 경로만 (AUX는 USB로 안 나감) [공식]
- 앱으로만 되는 것: 컴프레서·노이즈 게이트, Room·Plate 리버브, THR10II 계열 모드 전환 (5절)
