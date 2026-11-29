# 09_SIGNAL_CHAIN_ENGINEERING — 신호 체인 설계

- 문서 버전: v0.3.0 (2026-11-28, 신규)
- 근거: Flex Prime User Guide v5.2.0 4.1.4·4.3.2·4.3.3·4.4.2 [공식 S01], 나머지는 일반 원리 [추론]
- 표기: 기기 메뉴·블록 이름은 영문 그대로, 근거 표기 정의는 00 문서
- 이 문서의 어떤 배치도 사용자 기기에서 소리로 확인하지 않음 (HARDWARE TEST REQUIRED)
- v0.3.1 개정 (2026-11-29): 4.1 출력별 다른 신호(분기 + 하드 팬, FAQ), 4.2 분기 없는 병렬·시간 맞춤, 2장 L 단독 연결 주석

---

## 1. 신호 경로 5종 [공식 S01 4.3.2]

- 바꾸는 곳: 메인 화면 우상단 신호 경로 아이콘
- 이름의 숫자 = 분기 전 슬롯 / 갈래당 슬롯 / 합류 후 슬롯 (14슬롯 합계로 계산한 해석 [추론], 매뉴얼은 "분기 Mix 구간 n슬롯"으로 표기)

| 경로 | 분기 전 | 분기 구간 (위 A + 아래 B) | 합류 후 | 쓰임 |
|---|---|---|---|---|
| Straight | 14 | — | — | 기본, 대부분의 곡 Rig (이 프로젝트 전 Rig) |
| Middle Split 3-4-3 | 3 | 8 (4 + 4) | 3 | 앞단 공통 → 두 갈래 효과 → 공통 마무리 |
| Middle Split 5-3-3 | 5 | 6 (3 + 3) | 3 | 앞단 블록이 많을 때 |
| Middle Split 7-2-3 | 7 | 4 (2 + 2) — 근거 문구가 서로 다름: 아래 주 | 3 | 짧은 병렬 구간 (예: 앰프 두 대만 병렬) |
| Immediate Split | 0 | 10 (5 + 5) | 4 | 입력부터 완전히 다른 두 체인 |

- 3-4-3과 5-3-3은 화면 아이콘 모양이 같음 [공식] → 슬롯 수로 구분
- 7-2-3 주: 매뉴얼은 분기 구간을 3-4-3 "eight-slot", 5-3-3 "six-slot"처럼 **두 갈래 합계**로 쓰는데 7-2-3만 "two-slot split Mix section" [공식 S01 4.3.2] — 같은 방식이면 2칸(1 + 1), 총 12칸이 되어 다른 경로의 14칸과 맞지 않음. 4.0.0 노트의 이름 표기는 "7 – 2/2 – 3"(갈래마다 2칸) [공식 S05]이지만 같은 문장도 "two-slot"이라고 씀 → 이름 표기·14칸 기준으로 2 + 2로 봄 [추론], 기기 경로 선택 화면에서 확인 [실기확인]
- 분기 경로는 다시 합쳐도 **스테레오** [공식 S01 4.3.3]

## 2. 모노·스테레오 판정 [공식 S01 4.3.3]

| 결과 | 조건 |
|---|---|
| 스테레오 | 스테레오 이펙트 블록이 하나라도 있음 (뒤에 모노 블록이 있어도 양 채널에 같은 처리) / 분기 경로 / 더블링(X2) 사용 — 하나만 해당해도 스테레오 |
| 모노 | 위 조건이 모두 없음 |
| 강제 모노 | L/Mono 출력 하나만 사용, 또는 Out > Rig Width 0 % |

- 화면 출력부 근처 표시로 현재 상태 확인 [공식]
- 어떤 블록이 스테레오 블록인지 블록별 목록은 매뉴얼에 없음 [확인불가] → 출력 표시로 확인
- 방식 A(PHONES → THR AUX)는 스테레오 전달, 방식 C(1/4" → THR INPUT)는 모노 (05 문서)
- L/Mono만 꽂으면 모노 [공식] — 이때 R로 패닝한 성분이 L에 합쳐지는지는 문서에 없음 → 모노 FOH 전에 확인 (H-30)

## 3. 블록 배치 원칙

| 순서 | 블록 | 이유 | 근거 |
|---|---|---|---|
| 1 | 다이내믹·필터·피치 (컴프, 와우, 와미·옥타브), 볼륨 페달 | 피치·필터는 찌그러지기 전 깨끗한 신호에서 추적·반응이 안정 | 배치: [공식 S01 4.3.2 권장 배치], 이유: [추론] |
| 2 | 게인 (OD·디스토션·퍼즈) | 매뉴얼은 이유를 적지 않음 | 배치: [공식 S01 4.3.2 "usually come next"] |
| 3 | EQ — 게인 **뒤**(포화된 소리 다듬기) 또는 **앞**(게인 전에 불필요한 저역 제거) | 6번 현 부풂은 앞 EQ(PRE-LOW)로 포화 전에 줄이는 쪽이 효과적 | [공식] 위치 선택지, 선택 이유는 [추론, 10 문서] |
| 4 | 앰프 → 캐비닛(또는 IR) | 매뉴얼은 "원하는 곳 어디든" 가능하다고 함 | 배치: [공식 S01 4.3.2 "often placed near end"] |
| 5 | 모듈레이션 (코러스·플랜저·페이저) | 매뉴얼은 이유를 적지 않음 | 배치: [공식 S01 4.3.2 "typically placed next"] |
| 6 | 딜레이·리버브 — 앰프와 캐비닛 **사이**(앰프 FX 루프 흉내) 또는 **끝 근처** | 끝에 두면 잔향이 앰프 포화를 거치지 않아 깨끗함 | 배치: [공식 S01 4.3.2], 비교: [추론] |
| 7 | 보정 EQ (ROOM-THR) | 스피커·방 보정은 모든 처리 뒤 | [추론, 10 문서] |

- 볼륨 페달: 앞(게인 앞 — 드라이브 양까지 바뀜) / 뒤(음량만) 선택 [공식: 끝에 두면 동작이 약간 다름]
  - 이 프로젝트: 딜레이·리버브 **앞**에 둠 → 스웰·음량을 줄여도 잔향 꼬리는 남음 (LEMON) [추론]
- 블록 순서와 풋스위치 배치는 별개 [공식 S01 4.1.2] → 체인은 소리 기준, 스위치는 연주 기준으로 따로 설계
- 위 표의 "배치"는 매뉴얼 4.3.2의 권장 문장, "이유"는 이 프로젝트의 설명 — 매뉴얼은 "어떤 순서로든 배치 가능, 일부 배치가 더 좋게 들릴 수 있음"이라고만 씀 [공식 S01]

## 4. 분기 경로 섞기 — Mix 블록 [공식 S01 4.4.2]

| 파라미터 | 범위 | 의미 |
|---|---|---|
| Crossfade A / B | — | 위(A)·아래(B) 경로 혼합 |
| Level A / B | −60.0 ~ +12.0 dB | 갈래별 음량 |
| Pan A / B | −100 ~ +100 % | 갈래별 좌우 위치 |
| Delay | −30000 ~ +30000 μs | 갈래 간 시간 차 (음수 = A 지연, 양수 = B 지연) |

- 병렬 예시 [추론]
  - 드라이 / 웻: A = 드라이, B = 딜레이·리버브 100 % 웻 → Level B로 공간감 양 조절
  - 두 앰프 블렌드: A = 클린 앰프, B = 하이게인 앰프 → Pan으로 좌우 분리
  - 주의: Delay를 넣으면 두 갈래가 겹칠 때 콤 필터(특정 주파수 상쇄)가 생길 수 있음 [추론]
- 병렬 EQ + 컴프로 대역을 나누는 구성은 정합된 크로스오버가 아님 → 근사 구성 (10 문서) [추론]

### 4.1 출력별로 다른 신호 보내기 [공식 S67]

- FAQ: 특정 출력에서 앰프·캐비닛을 끌 수 있나 → "Yes, using Split Rigs with hard stereo pans and the MIX parameter"
- 예 (Immediate Split) [추론]: A 갈래 = 앰프 + 캐비닛, Pan A −100 % / B 갈래 = 앰프만(또는 드라이), Pan B +100 % → L은 FOH·FRFR, R은 무대 앰프 리턴
- 조건 [공식 S01 4.3.3·4.19.2 + 추론]: Rig Width 100 %, 두 출력을 모두 연결(L만 꽂으면 모노), **Main Out Level은 L·R 공통** → Line이면 무대 앰프 마스터를 아주 낮게, Amp면 FOH 게인을 높게

### 4.2 분기 없이 병렬 처리하기

- Block Mix(5.0.0): 블록 하나 안에서 원음·처리음 혼합 → 분기 경로 없이 병렬 컴프·드라이브 블렌드 [공식 S01 4.4.2·S03]
- Phase Invert(5.1.0): Block Mix·더블링·병렬 경로의 위상 상쇄 보정 [공식]
- 두 갈래 시간 맞춤: Mix 블록 Delay(−30,000~+30,000 μs, 음수 = A 지연)를 Phase Invert와 함께 0 근처에서 조금씩 움직여 들어 봄 [공식 범위 + 추론]

## 5. 경로·앰프 전환 방법 비교

| 방법 | 설정 | 동작 | 제약 | 근거 |
|---|---|---|---|---|
| Path Mix: A <Switch> B | Hardware Assign > Signal Chain | 누를 때마다 위 경로만 / 아래 경로만 | 분기 Rig 전용 | [공식 S01 4.3.2] |
| Scene Path Switch | Scene Editor 아래 Path Switch | A / B / No Change | 분기 Rig에서만 의미 | [공식 S01 4.6.2] |
| Mix > A <Crossfade> B | 익스프레션에 할당 | 페달로 두 경로 블렌드 | — | [공식 S01 4.3.2] |
| Switch-Doubling | 블록 X2 → Switch-Doubling, 전환: Scene Editor Doubling Switch A/B (4.6.2 5단계) 또는 풋스위치 Signal Chain > Doubling: A <Switch> B (4.1.4) | 한 슬롯 안 위/아래 모델 전환 | 4.0.0 노트: "풋스위치 또는 Scene" [공식 S05] → 6 Scene Rig도 Scene만으로 전환하는 설계, 실제 동작 H-07 (검증 도구는 INFO로 안내) | [공식 S01 4.1.4·4.6.2] |
| Both: A-B-C-D | Hardware Assign > Signal Chain | 분기 위·아래에 Switch-Doubling이 하나씩 있을 때 네 조합 순환 | 분기 + 더블링 2개 | [공식 S01 4.1.4] |
| Stereo-Doubling | 블록 X2 → Stereo-Doubling | 두 모델 좌우 동시 | 항상 둘 다 동작 (CPU) — Switch-Doubling의 꺼진 쪽도 처리하는지는 H-34, 5.2.0부터 NAM도 두 방식 | [공식 S01 4.1.4] |

- 같은 Rig 안 전환(Scene·Doubling)은 Rig 전환보다 잔향을 유지하기 쉬움 — 단 Scene 전환 끊김 자체는 실기 확인 (S-03, H-07)

## 6. 이 프로젝트 Rig 구조 요약 (rigs/*.rigdesign.json에서 생성)

<!-- BEGIN GENERATED rigsummary -->
| Rig | 경로 | 블록 | Scene | Switch-Doubling 슬롯 | Auto-Engage | 수동 블록 | 스위치 방식 | 최소 펌웨어 (I-FW) | 정적 검사 |
|---|---|---|---|---|---|---|---|---|---|
| ANNIE | Straight | 10 | 3 | — | — | — | On Release | 5.0.0 | STATIC PASS |
| ASSASSIN | Straight | 11 | 3 | — | 1 Wham | — | On Release | 5.0.0 | STATIC PASS |
| CORE-ALT-LITE-6 | Straight | 12 | 6 | — | 1 Black Wah | 3 Para EQ, 12 Para EQ | On Release | 5.0.0 | STATIC PASS WITH WARNINGS |
| CORE-ALT-LITE | Straight | 12 | 3 | — | 1 Black Wah | 3 Para EQ, 12 Para EQ | On Press | 5.0.0 | STATIC PASS WITH WARNINGS |
| HYSTERIA | Straight | 10 | 6 | 4, 5 | 1 Chord Wham | — | On Release | 5.0.0 | STATIC PASS |
| LEMON-DT | Straight | 14 | 6 | — | — | — | On Release | 4.0.0 | STATIC PASS |
| LEMON | Straight | 14 | 6 | — | — | — | On Release | 4.0.0 | STATIC PASS |
| MASTER-D | Straight | 13 | 6 | 7, 8 | 1 Black Wah, 2 Wham | — | On Release | 5.0.0 | STATIC PASS WITH WARNINGS |
| MOTP | Straight | 12 | 4 | — | 4 Wham | — | On Release | 5.0.0 | STATIC PASS |
| YOU | Straight | 11 | 4 | — | — | — | On Release | 5.1.0 | STATIC PASS WITH WARNINGS |
<!-- END GENERATED rigsummary -->

- 블록 수는 CPU 사용량이 아님 — CPU는 블록 종류마다 다름 [공식 S01: 100 %에서 팝·클릭], 실기 S-02
- 모든 Rig가 Straight인 이유: 3 Scene 운용에서 분기가 필요한 곡이 아직 없음, Scene 규칙 R4(Path Switch)를 단순화 [추론]
