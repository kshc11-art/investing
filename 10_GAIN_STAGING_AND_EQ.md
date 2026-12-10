# 10_GAIN_STAGING_AND_EQ: 게인 스테이징과 저역·어택 보정

- 문서 버전: v0.1.0 (2026-11-28), v0.3.0 개정 (12dB·Q 주석, Phase Invert 위치·펌웨어 5.1.0 정정), v0.3.1 개정 (2026-11-29, In 미터 위치 정정(A1), 1.1 미터 3곳, 2장 출력단·음량 맞추는 순서·NAM 보정, 3.4 Global EQ 용도·녹음), v0.19.0 개정 (2026-12-07, 3.5 원곡과 비교), v0.21.0 개정 (2026-12-08, 3.5 음색 항목·시차 맞춤·Scene별 후보·곡 목표값)
- 목적: 04 문서의 6번 현 과다·저역 부풂을 Flex Prime 안에서 보정하는 구체 설정
- 파라미터 이름·범위: 공식 매뉴얼에 있는 것은 [공식], 커뮤니티 기기 덤프(Core 기준)는 [커뮤니티], 둘 다 Flex Prime 화면에서 [실기확인]

---

## 1. Flex Prime에서 쓸 수 있는 도구

| 도구 | 위치 | 조절 항목·범위 | 근거 |
|---|---|---|---|
| Input | 메인 화면 In 더블탭 | Input Gain −60.0~+12.0 dB, Gate Thrsh −120.0~0.0 dB, Gate 1~3000 ms, Noise Filt −120.0~−60.0 dB | [공식] |
| Advanced Block Edit | 모든 앰프·캐비닛·IR·클론·이펙트 블록 설정 화면의 슬라이더 아이콘 | Input Gain·Output Gain −12.0~+12.0 dB, 4밴드 EQ(Low·Low Mid·High Mid·High, Low/High는 Shelf 또는 Cut), Frequency, Gain, Quality, Block Mix, Phase Invert(5.1.0~) | [공식] |
| Para EQ 블록 | EQ 분류 | Type1·Type4: Shelf/Peak/6dB/12dB/24dB/Notch, Freq1 20~2000 Hz, Freq2 100~10000 Hz, Freq3·4 200~20000 Hz, Gain1·4 −24~+12 dB, Gain2·3 −18~+18 dB, Q 0.2~10 (내부 값, 단위·방향 미확인 [실험값]) | [커뮤니티 S12] |
| Graphic EQ 블록 | EQ 분류 | LoGain·HiGain ±12 dB, LoMid·Mid·HiMid ±18 dB, Gain −20~+6 dB | [커뮤니티 S12] |
| 10 Freq EQ 블록 (MXR M108 계열) | EQ 분류 | 31 Hz~16 kHz 10밴드 ±12 dB, Gain −18~+6 dB | [커뮤니티 S12] |
| Global EQ | 메뉴 > Global EQ | 4밴드 파라메트릭, Level(Main 노브 값에 더해짐), **1/4" 출력에 적용**: 장소 보정용, Rig 하나만의 EQ는 Para EQ 블록 | [공식 S01 4.18] |
| 컴프레서 | Compressor 분류 | DynIII Comp·Side Comp: Threshold −60~0, Attack 0.01~300 ms, Release 5~4000 ms, Ratio 1~100, Knee 0~30, Gain 0~40 / Gray Comp(Ross 계열): Sustain, Level | [커뮤니티 S12] |
| Gain Reduction Meter | 모든 컴프레서 블록 | 5.1.0에서 추가 | [공식 S03] |
| 앰프 Out Level | 앰프 블록 | 톤 변화 없이 앰프 출력만 조정: Rig·Scene 사이 앰프 음량 균형을 맞추라는 목적으로 4.1.0에서 추가 | [공식 S01·S04] |
| Rig Vol / Rig Width | Out 더블탭 | −60.0~+36.0 dB / 0~100 % | [공식] |
| Split Mix | 분기 경로 Mix 아이콘 | Crossfade A/B, Level A/B −60.0~+12.0 dB, Pan ±100 %, Delay ±30000 μs | [공식] |

### 1.1 미터가 재는 곳 [공식 S01 4.4.1·4.4.2]

| 미터 | 재는 곳 | 쓰임 |
|---|---|---|
| In 화면 Input Level Meter | **Input Gain 앞** ("before the input controls shown on this screen") | 기타 쪽 신호(볼륨·픽업)가 큰지: Input Gain을 바꿔도 그대로 |
| Advanced Block Edit Input 미터 | 그 블록의 Input Gain 앞 | 첫 블록에서 보면 Input Gain을 바꾼 결과(In 출력)를 확인 |
| 블록 설정 화면·Out 화면 Output 미터 | 컨트롤 **뒤** | 블록 On/Off·Rig 간 음량 맞추기 (4.0.0 추가) |
| 컴프 Gain Reduction Meter | 압축량 | 5.1.0 추가 |

- 클리핑 전용 표시·입력 임피던스·최대 입력 레벨·내부 샘플레이트는 사양표·FAQ에 없음 (미확인)
- Gate Thrsh 흰 선도 Input Gain 앞 미터 위에 그려짐 → Input Gain을 바꿔도 게이트가 열리는 지점은 그대로일 수 있음 [추론, 실기확인]: 그래서 04 문서 E04(흰 선을 눈금자로 쓰는 현별 피크 비교)는 Input Gain 설정과 무관하게 같은 지점을 잼

주의 [실기확인]
- 매뉴얼의 Advanced Block Edit EQ 설명은 Global EQ 문장과 동일하게 쓰여 있어 블록 EQ의 주파수·이득 범위가 따로 나와 있지 않음
- 매뉴얼은 Quality 값이 **클수록 대역이 넓어진다**고 설명 → 일반적인 Q(클수록 좁음)와 반대이므로 화면 그래프로 확인

---

## 2. 게인 스테이징 기준

| 단계 | 기준 | 이유 |
|---|---|---|
| 기타 볼륨 | 10에서 기준을 잡고, 클린은 7~8로 낮추는 연습 | 기타 볼륨이 첫 번째 게인 노브 |
| Input Gain | 0 dB 시작. In 화면 입력 미터는 Input Gain **앞** 신호를 재므로 [공식 S01 4.4.2], 6번 현 강타에서 꽉 차면 기타 볼륨·픽업 높이를 먼저 낮춤 → Input Gain 조정 결과는 첫 블록 Advanced Block Edit 입력 미터로 확인 [추론] | 입력 클리핑은 이후 어떤 EQ로도 복구 불가 |
| 블록 간 레벨 | 블록 On/Off 시 출력 미터가 거의 같도록 각 블록 Volume/Level·Output Gain 조정 | Scene 전환 시 음량 급변 방지 |
| 앰프 | Gain은 필요한 만큼만, 음량은 Out Level로 | 게인과 음량을 분리 |
| Rig Vol | Rig끼리 최대치 ±1 dB 이내 [실험값], 최종값은 집의 작은 음량이 아니라 합주 음량에서 정함 [추론] | 곡 전환 시 음량 차, 귀가 느끼는 저역·고역이 음량에 따라 다름 |
| Global EQ Level | 0 근처, 장소 보정만: 값이 Main 노브 값에 더해짐 [공식 S01 4.18] | Rig 음색을 Global EQ로 만들면 다른 장소에서 원래 소리를 잃음 |
| Main 노브 | 마지막 음량. Main·Phones를 함께 움직이고 Aux 입력은 건드리지 않음 [공식 S01 3.1·3.2] | 공연에서는 고정, 개인 모니터 음량은 IEM 수신기·헤드폰 앰프에서 [추론] |
| Main Out Level | 연결 장비에 맞춤: Line +18 dBu(기본, FRFR·PA·믹서·인터페이스) / Amp +6 dBu(기타 앰프) [공식 S01 2.0·4.19.2] | 05 문서 4장 |
| 반주 입력 | Aux는 Main 노브 영향 없음 → 휴대폰 음량으로 비율 / Bluetooth In Level·USB In Level −60~+12 dB / 메트로놈 Level·드럼 Kit Volume·Practice Tool Volume [공식 S01 3.2·4.19.3·4.19.7·4.10·4.12·4.14] | 기타와 반주 비율 |
| 출력 장치 | 방식 A: Flex Main으로 음량, THR AUDIO 고정 | 05 문서 |

- 음량 맞추는 순서 [추론, 각 컨트롤의 동작은 공식]: ① 블록마다 On/Off 때 블록 Output 미터가 같도록 Output Gain → ② 앰프끼리는 Out Level → ③ Rig 사이는 Rig Vol → ④ 장소 차이는 Global EQ → ⑤ 최종 음량은 Main 노브
- 구형 기종 공식 문서 [공식, 구형 S74]: Out 미터의 피크를 0 눈금에 맞추고 그 아래 3칸을 "좋은 작업 범위"로 봄 / OUT 블록 안에서 저장하면 Rig가 아니라 블록 프리셋이 저장된다고 경고 (Flex 화면은 H-35)
- NAM은 게인 스테이징의 가장 큰 변수: 캡처마다 레벨이 크게 다름 [리뷰 S77]
  - 5.2.0은 A2 캡처의 보정 메타데이터(`.nam`의 `metadata.input_level_dbu`·`output_level_dbu` [S76])를 읽어 캡처 때 레벨로 맞춤 [공식 S02]
  - 메타데이터가 있으면 Calibrate Input On + Output Mode = Calibrated, 없으면 Normalize: Normalize는 **피크 기준**이라 체감 음량은 다를 수 있음 [공식 S01 + 추론]
  - 새 캡처를 불러오기 전에 Main 노브부터 내림 (THR-II 연결에서 특히) [추론]
- SuperClone은 Master Volume으로 레벨부터 [공식 S05], BBD Delay Mode = MOD는 켜고 끌 때·반복음 레벨을 일정하게 [공식 S03]
- Cort MBC-1 험버커에 적용 [추론]: 기타 볼륨 10에서 6번 현을 세게 치며 In 미터 → 꽉 차면 Input Gain이 아니라 기타 볼륨·픽업 높이로 → 다른 기타와의 레벨 차이만 Input Gain으로 맞추고 다음 블록 미터로 확인

---

## 3. 증상별 보정 설정

### 3.1 앰프·드라이브 앞에서 저역 정리 (가장 효과 큼)

- 배치: Input → (컴프) → **Para EQ "PRE-LOW"** → 드라이브 → 앰프 → 캐비닛
- 시작값 [실험값]
  - Band1: Type = 12dB(하이패스로 추정, 필터 종류·기울기 미확인 [실험값], H-05), Freq1 = 하이게인 90 Hz / 크런치 75 Hz / 클린 60 Hz
  - Band2(Peak 고정, 커뮤니티 덤프상 형식 선택은 Band1·Band4만 [커뮤니티 S12], 화면 [실기확인]): Freq2 = 140 Hz, Gain2 = −3 dB, Q2 = 1.0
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
- Global EQ의 설계 의도는 장소 보정(공연장 붕붕거림·방음 합주실 고역 손실을 모든 Rig에 한 번에) [공식 S01 4.18] → 방식 B·C의 THR 보정에는 맞는 용도
- 녹음 주의: 매뉴얼은 USB 1·2채널을 "1/4" 출력 신호"로 설명 → Global EQ가 녹음에도 들어갈 수 있음(미확인, H-02) → 녹음 전에는 Global EQ를 평탄하게 [추론]

### 3.5 원곡과 비교 (v0.19.0, 웹 Rig › 점검, v0.21.0 보강)

- 하는 일: 원곡 기타(또는 곡 목표값)와 내 녹음을 주파수 곡선과 음색 항목으로 비교하고, Scene에 맞춘 파라미터 후보와 보정 파일을 냄
- 기준 두 가지
  - 원곡 기타 파일: StemSplitter 결과의 기타 파일, 시작·길이(5~30초)를 정해 한 구간만
  - 곡 목표값: rigdesign의 toneTargets (19 문서 1.7). 원곡 파일 없이 Scene을 골라 비교
- 내 녹음: 같은 구간을 이 Rig·같은 Scene으로 연주한 녹음. 기기 출력을 직접 받은 파일이 가장 정확하고, 휴대폰 마이크로 스피커 소리를 받으면 방 울림이 섞임
- 시차 맞춤: 두 파일의 음 시작 곡선(±50 ms로 고름)을 ±8초 안에서 맞춰 봄 → 점수는 겹친 부분의 상관(−1~1, 겹침 3초·짧은 쪽의 60 % 이상) → 0.5 이상이고 겹친 부분이 5초 넘으면 같은 부분만 두 쪽 모두 다시 재서 비교, 화면에 "원곡 파일 X초 지점이 내 녹음 시작과 맞음" · 그렇지 않으면 두 파일 전체로 비교하고 이유를 적음 (v0.23.1, GPT 검토 A01·A02)
- 결과 저장 잠금 (v0.23.1): 두 파일 전체로 비교했으면 보정 JSON·TST .rig를 만들지 않고 후보는 '참고용' · 귀로 같은 구간임을 확인하고 **같은 구간 (귀로 확인)**을 누르면 풀림 (보정 JSON에 확인했다고 남음)
- 좌우 상쇄 (v0.23.1): 좌우를 합치면 10 dB 넘게 줄어드는 녹음은 큰 쪽 채널로 재고 '모노 손실'을 보임, 좌우 폭 후보는 내지 않음 (극성·연결 확인)
- 주파수 곡선: 소리가 있는 부분만 씀(가장 큰 부분보다 30 dB 넘게 작은 부분은 뺌) → 1/3옥타브 22칸(80 Hz~10 kHz) → 250 Hz~2 kHz 중앙값에 맞춤 → 원곡 − 내 녹음 → 이웃 칸과 1:2:1로 고름
- 음색 항목 (웹 표와 같은 이름)

| 항목 | 재는 법 | 보는 것 |
|---|---|---|
| 밝기 · 고역 끝 | 스펙트럼 중심 주파수, 에너지 85 %가 들어가는 주파수 | 톤·Treble·캐비닛 |
| 배음 밀도 | 200 Hz~8 kHz 스펙트럼 평탄도 (dB, 클수록 촘촘) | 드라이브 양 |
| 어택 | 음마다 10→90 % 걸린 시간의 중앙값 (음 8개 이상) | 컴프 Attack, 피킹 |
| 감쇠 · 잔향 끝 | 음 시작 뒤 20~200 ms 기울기, 다음 음이 0.6초 넘게 멀 때 200~700 ms 기울기 | 컴프 Sustain, 리버브 Mix |
| 첫 타격 | 음마다 피크 대비 평균 (크레스트) | 컴프 |
| 음량 흔들림 | 50 ms 구간 음량의 표준편차 | 컴프, 피킹 고르기 |
| 좌우 폭 · 상관 | Side/Mid 비 (dB), 좌우 상관계수 (두 채널 파일만) | Stereo Doubler |

- 음 시작 찾기: 스펙트럼 변화량이 주변(±0.5초) 중앙값의 1.5배 이상이고 ±1초 안 최대값의 0.3배 이상일 때 (맥놀이를 음으로 세지 않음), 60 ms 간격
- 후보: 차이가 큰 항목만, 이 Scene에서 켜진 블록의 파라미터로 바꿈 (강도 0.3 / 0.5 / 1). 공유 블록이면 "다른 Scene에도 걸림"을 같이 표시, Scene에서 꺼진 Doubler는 켜기 후보
  - 끝 Para EQ(ROOM-THR)의 밴드 3·4: 200 Hz~5 kHz에서 3 dB 넘게 다른 꼭짓점 2개까지 Peak (Gain ±6 dB 안, Q 1.0), 밴드 1은 THR 저역 컷, 밴드 2는 3.4 스윕 자리
  - 고역(2.5~5 kHz) 평균이 3 dB 넘게 다르면 앰프 Treble 먼저, 그다음 밴드 4 Shelf [추론: 4번 밴드 Shelf = 고역 셸프]
  - 밴드 4가 이미 고역 차단(Type4 6dB·12dB·24dB, 예: ANNIE 4.5 kHz)이면 셸프로 바꾸지 않고 차단 위치(Freq4)만 옮김: 고역 차이 6 dB에 한 옥타브, 강도를 곱함 (v0.21.1)
  - 저역이 모자라면 PRE-LOW 140 Hz 감쇠를 줄이되 6번 줄 붕붕거림이 다시 생기는지 확인
- 결과 저장: 일부 보정 JSON(rigpatch/0.1), 시험용 TST-<Rig>.rig (22 문서 6장)
- 한계: 원곡 파일에는 믹스 EQ·마스터링·다른 악기 소리가 섞임(분리 음원이면 심벌·목소리 일부) → 고역은 5 kHz까지만 봄, 시작값으로 넣고 귀로 확인(19 문서 S-09), 끝 EQ는 모든 Scene에 걸림
- 겹치는 저역 컷 (외부 분석 지적, 계산): PRE-LOW 75 Hz와 ROOM-THR 65 Hz가 둘 다 12 dB/oct 하이패스(Q 0.707 가정)라면 6번 줄 개방음(82 Hz)에서 합쳐 약 3.7 dB, 100 Hz에서 약 1.9 dB 줄어듦. 의도한 보정이지만 Type1 '12dB'가 하이패스인지는 H-05에서 확인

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
