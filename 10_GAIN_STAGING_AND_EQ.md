# 10_GAIN_STAGING_AND_EQ — 게인 스테이징과 저역·어택 보정

- 문서 버전: v0.1.0 (2026-11-28), v0.3.0 개정 (12dB·Q 주석, Phase Invert 위치·펌웨어 5.1.0 정정)
- 목적: 04 문서의 6번 현 과다·저역 부풂을 Flex Prime 안에서 보정하는 구체 설정
- 파라미터 이름·범위: 공식 매뉴얼에 있는 것은 [공식], 커뮤니티 기기 덤프(Core 기준)는 [커뮤니티] — 둘 다 Flex Prime 화면에서 [실기확인]

---

## 1. Flex Prime에서 쓸 수 있는 도구

| 도구 | 위치 | 조절 항목·범위 | 근거 |
|---|---|---|---|
| Input | 메인 화면 In 더블탭 | Input Gain −60.0~+12.0 dB, Gate Thrsh −120.0~0.0 dB, Gate 1~3000 ms, Noise Filt −120.0~−60.0 dB | [공식] |
| Advanced Block Edit | 모든 앰프·캐비닛·IR·클론·이펙트 블록 설정 화면의 슬라이더 아이콘 | Input Gain·Output Gain −12.0~+12.0 dB, 4밴드 EQ(Low·Low Mid·High Mid·High, Low/High는 Shelf 또는 Cut), Frequency, Gain, Quality, Block Mix, Phase Invert(5.1.0~) | [공식] |
| Para EQ 블록 | EQ 분류 | Type1·Type4: Shelf/Peak/6dB/12dB/24dB/Notch, Freq1 20~2000 Hz, Freq2 100~10000 Hz, Freq3·4 200~20000 Hz, Gain1·4 −24~+12 dB, Gain2·3 −18~+18 dB, Q 0.2~10 (내부 값 — 단위·방향 미확인 [실험값]) | [커뮤니티 S12] |
| Graphic EQ 블록 | EQ 분류 | LoGain·HiGain ±12 dB, LoMid·Mid·HiMid ±18 dB, Gain −20~+6 dB | [커뮤니티 S12] |
| 10 Freq EQ 블록 (MXR M108 계열) | EQ 분류 | 31 Hz~16 kHz 10밴드 ±12 dB, Gain −18~+6 dB | [커뮤니티 S12] |
| Global EQ | 메뉴 > Global EQ | 4밴드 파라메트릭, Level, **1/4" 출력에 적용** | [공식] |
| 컴프레서 | Compressor 분류 | DynIII Comp·Side Comp: Threshold −60~0, Attack 0.01~300 ms, Release 5~4000 ms, Ratio 1~100, Knee 0~30, Gain 0~40 / Gray Comp(Ross 계열): Sustain, Level | [커뮤니티 S12] |
| Gain Reduction Meter | 모든 컴프레서 블록 | 5.1.0에서 추가 | [공식 S03] |
| 앰프 Out Level | 앰프 블록 | 톤 변화 없이 앰프 출력만 조정 (4.1.0에서 추가) | [공식 S01·S04] |
| Rig Vol / Rig Width | Out 더블탭 | −60.0~+36.0 dB / 0~100 % | [공식] |
| Split Mix | 분기 경로 Mix 아이콘 | Crossfade A/B, Level A/B −60.0~+12.0 dB, Pan ±100 %, Delay ±30000 μs | [공식] |

주의 [실기확인]
- 매뉴얼의 Advanced Block Edit EQ 설명은 Global EQ 문장과 동일하게 쓰여 있어 블록 EQ의 주파수·이득 범위가 따로 나와 있지 않음
- 매뉴얼은 Quality 값이 **클수록 대역이 넓어진다**고 설명 → 일반적인 Q(클수록 좁음)와 반대이므로 화면 그래프로 확인

---

## 2. 게인 스테이징 기준

| 단계 | 기준 | 이유 |
|---|---|---|
| 기타 볼륨 | 10에서 기준을 잡고, 클린은 7~8로 낮추는 연습 | 기타 볼륨이 첫 번째 게인 노브 |
| Input Gain | 0 dB 시작, 6번 현 강타에서 입력 미터가 꽉 차면 −3 dB씩 | 입력 클리핑은 이후 어떤 EQ로도 복구 불가 |
| 블록 간 레벨 | 블록 On/Off 시 출력 미터가 거의 같도록 각 블록 Volume/Level·Output Gain 조정 | Scene 전환 시 음량 급변 방지 |
| 앰프 | Gain은 필요한 만큼만, 음량은 Out Level로 | 게인과 음량을 분리 |
| Rig Vol | Rig끼리 최대치 ±1 dB 이내 [실험값] | 곡 전환 시 음량 차 |
| 출력 장치 | 방식 A: Flex Main으로 음량, THR AUDIO 고정 | 05 문서 |

---

## 3. 증상별 보정 설정

### 3.1 앰프·드라이브 앞에서 저역 정리 (가장 효과 큼)

- 배치: Input → (컴프) → **Para EQ "PRE-LOW"** → 드라이브 → 앰프 → 캐비닛
- 시작값 [실험값]
  - Band1: Type = 12dB(하이패스로 추정 — 필터 종류·기울기 미확인 [실험값], H-05), Freq1 = 하이게인 90 Hz / 크런치 75 Hz / 클린 60 Hz
  - Band2(Peak 고정 — 커뮤니티 덤프상 형식 선택은 Band1·Band4만 [커뮤니티 S12], 화면 [실기확인]): Freq2 = 140 Hz, Gain2 = −3 dB, Q2 = 1.0
  - Band3·4: Gain 0 (사용 안 함)
- 효과: 6번 현 기음(약 82 Hz)과 2배음(약 165 Hz) 주변이 앰프 포화를 덜 일으켜 "둥글게 뭉개짐"이 줄어듦 [추론]
- 부작용: 팜뮤트 "쿵" 감소, 너무 높이면 소리가 얇아짐 → 하이패스는 10 Hz씩만 이동
- 6번 현 개방음에서만 부풀면 Band2를 Freq 100~120 Hz로 낮추고 Q를 좁게

### 3.2 캐비닛 뒤 정리

- 배치: 캐비닛 블록의 Advanced Block Edit EQ 사용 (블록 추가 없음)
- 시작값 [실험값]
  - Low: Mode = Cut, 80 Hz
  - Low Mid: 250 Hz, −2 dB (탁함)
  - High: Mode = Cut, 8 kHz (THR 소형 스피커의 날카로움)
- 효과: 캐비닛 모델의 저역 공진·근접 효과 정리
- 부작용: 앞단 정리 없이 뒤에서만 깎으면 뭉개진 질감은 그대로 남음

### 3.3 피킹 어택이 통통 튀는 느낌

- 원인 후보: 강한 저음 피킹의 순간 레벨, 컴프레서 펌핑, 게이트 개폐
- 배치: Input → **DynIII Comp** → Para EQ PRE-LOW → 드라이브 → 앰프
- 시작값 [실험값]
  - Threshold −24 dB, Ratio 3, Attack 5 ms, Release 120 ms, Knee 10, Gain = 끄고 켰을 때 같은 음량
  - Advanced Block Edit > Block Mix 60 % (병렬 컴프레션: 원음 어택 일부 유지)
- 판단: Gain Reduction Meter가 6번 현 강타에서만 3~6 dB 움직이면 적정 [실험값]
- 부작용: Release가 짧으면 펌핑, Ratio가 크면 노이즈 증가 → Gate Thrsh 재조정
- Block Mix로 원음을 섞을 때 위상 문제가 들리면 Phase Invert 비교 [공식 S03]

### 3.4 THR-II·방에서 생기는 부풂

- 방식 B·C: Global EQ에서 한 번에 처리 (모든 Rig 공통)
- 방식 A: Global EQ 적용 여부 미확인 → 모든 Rig 마지막 슬롯에 **Para EQ "ROOM"** 블록을 같은 프리셋으로 넣음
  - 블록 프리셋으로 저장하면 여러 Rig에서 같은 값을 불러올 수 있음 [공식: Block Preset]
- 찾는 법 (부스트 후 스윕) [추론]
  1. ROOM Band2(Peak 고정)를 Gain +6 dB, Q 좁게
  2. Freq2를 80 → 250 Hz로 천천히 이동하며 6번 현 개방음이 가장 붕붕거리는 지점을 찾음
  3. 그 주파수에서 Gain −3 dB로 바꿈
  4. Band1 하이패스 60~70 Hz 추가
- 부작용: THR에 맞춘 ROOM 값은 합주실·PA에서는 빼야 함 → 장소별로 ROOM 프리셋 2개(THR용·Flat) 운영

---

## 4. 멀티밴드 컴프레션·다이내믹 EQ

| 기능 | 전용 블록 | 대안 | 한계 |
|---|---|---|---|
| 다이내믹 EQ | 공식 목록에 없음 [공식 S07] | ① 3.3 컴프 + 3.1 EQ 조합 ② 익스프레션으로 EQ Gain을 손발로 조절 | 자동 주파수 의존 동작 불가 |
| 멀티밴드 컴프레션 | 공식 목록에 없음 [공식 S07] | Middle Split 경로: A 경로 = Para EQ 로우패스(Band4 12dB) + 컴프, B 경로 = Para EQ 하이패스(Band1 12dB), Mix로 합침 | 크로스오버 위상 오차 → Mix 블록 Delay(±30000 μs, 4.4.2)와 각 블록 Advanced Block Edit 페이지의 Phase Invert(5.1.0~ [공식 S03])로 보정, 실기 청취 필요 [실기확인] |
| 병렬 컴프레션 | Block Mix(5.0.0~) | 컴프 블록 Block Mix 40~70 % | 위상 확인 |

---

## 5. 점검 순서 요약

1. 04 문서 E04·E05로 셋업 원인부터 제거
2. Input Gain·게이트 확인 (E06)
3. PRE-LOW → 캐비닛 EQ → 컴프 순서로 하나씩 추가하고 매번 A/B 비교
4. 방식 A에서는 ROOM 블록, 방식 B·C에서는 Global EQ
5. 결과값을 04 문서 기록표와 25 검증 보고서에 기록
