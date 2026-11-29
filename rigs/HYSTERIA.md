> 이관 메모 (2026-11-28, 프로젝트 v0.1.0): 이 파일은 Hysteria 단일 곡 테스트 문서 v0.1.0 원본입니다. 이 문서 안의 파일 번호(10_MUSE_TONE_LIBRARY, 12_RIG_FILE_SPECIFICATION, 13_VALIDATION_REPORT)는 현재 구조의 19_SONG_TONE_LIBRARY, 22_RIG_FILE_SPECIFICATION, 25_VALIDATION_REPORT에 해당합니다. 사용자 기타(MBC-1, 트레몰로 없음) 반영 사항은 19 문서 5장을 따릅니다.
>
> 최신 설계와 다른 점 (설계 파일 rigs/HYSTERIA.rigdesign.json이 기준): ① 슬롯 10에 ROOM-THR(Para EQ) 추가 → 블록 10개, 모든 Scene On ② Rig Tempo는 Fixed 94 BPM(Tape Echo는 638 ms 직접 지정) ③ 출처 번호는 "H-S번호"로 읽음 (01 문서와 별도 번호). 검토에서 고친 곳: Remote Editor 메뉴 경로, Global Settings > General 항목 이름, THR Extended Stereo 3초, THR 연결 방식 이름(05 문서 기준 방식 C), Classic FLAT, Auto Power Off.

# 10_MUSE_TONE_LIBRARY — Hysteria (단일 곡 테스트)

- 문서 버전: **v0.1.0** (최초 작업 결과물), v0.3.0 개정 (체인·파라미터·Scene·큐 표를 rigs/HYSTERIA.rigdesign.json·data/에서 생성, Auto-Engage 켜짐 조건 [추론] 표기)
- 작성일: 2026-11-28
- 대상: HeadRush Flex Prime, 펌웨어 **v5.2.0** (조사 시점 최신, 2026년 10월 공개) [공식 S02]
- 출력 장비: Yamaha THR-II (기종 THR10II / THR30II 미확정)
- 기타: 미확정 (픽업 구성에 따라 Gain 재조정 필요)
- **검증 상태: 실기 검증 전체 미실시** — 이 문서의 어떤 Rig·Scene도 "검증 완료"가 아님

## 근거 표기 범례

| 표기 | 의미 |
|---|---|
| [공식] | HeadRush·Yamaha 제조사 매뉴얼, 공식 모델 목록, 공식 지원 문서 |
| [1차] | 아티스트·프로듀서 본인 발언(인터뷰, 공개 Q&A) |
| [언론] | 기타 전문지·음악 매체 기사 |
| [커뮤니티] | 포럼, 탭, Equipboard, GitHub 공개 자료 |
| [추론] | 공개 자료를 바탕으로 한 기술적 추론 (사실 아님) |
| [미검증] | 실기에서 확인해야 하는 항목 |

- 파라미터 표기: `화면 라벨(내부 키)` 형식
  - 화면 라벨: 공식 문서로 확인된 경우만 기재, 나머지는 "화면 확인" 표시
  - 내부 키·범위: 커뮤니티 공개 자료(실기 API 덤프·블록 프리셋 파일) 기준 [커뮤니티 S24·S25] — Flex Prime 5.2 화면과 일치 여부 미확인

---

## 0. 요약

- Rig 1개(`HYSTERIA`), 블록 9개, Scene 6개(Bank A 3개 + Bank B 3개)로 구성
- Bank A = 원곡 기타(Matt Bellamy) 파트용: RIFF / CHORUS / SOLO
- Bank B = 혼자 연습용: BASS RIFF(기타로 베이스 리프) / HEAVY+OCT / RIFF(복귀)
- 모든 Scene에서 모든 블록을 On 또는 Off로 명시(No Change 사용 안 함) → 이전 Scene 상태에 의존하지 않음
- 익스프레션: EXP A = Chord Wham 피치 하강(트레몰로 암 효과 대용, Auto-Engage) / EXP B 미사용
- 튜닝: 표준(E Standard) — 가상 튜닝 불필요
- 외장 MIDI: 불필요 (확장 시 CC로 Scene 직접 호출 가능)
- THR-II 연결: **Flex Prime 헤드폰 출력(3.5mm) → THR-II AUX(3.5mm)** 권장 (스테레오 유지, THR 앰프 모델링 우회)
- 내장 모델에는 Diezel VH4가 없음 → 같은 제조사 계열 `03 Herr Demon Ch3`(Diezel Herbert)로 대체, 정밀 재현은 NAM VH4 캡처로 보완

---

## 1. 곡 기본 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 수록 | Absolution (2003), 싱글 발매 2003-12-01 | [언론·백과 S12] |
| 녹음 | AIR Studios(2002 말) → Livingston Studios(2003 초), 프로듀서 Rich Costey·Muse | [백과 S12] |
| 조성 | A minor | [출판 악보 S17] |
| 템포 | ♩ = 약 94 BPM | [출판 악보 S17] |
| 튜닝 | 표준 튜닝 (앨범 대부분 표준, Stockholm Syndrome만 Drop D) | [1차 S09], 탭 [커뮤니티 S26] |
| 기타 파트 수 | 악보상 Guitar 1·Guitar 2 | [출판 악보 S17] |
| 딜레이 기준값 (94 BPM) | 4분음표 638 ms / 8분음표 319 ms / 점8분음표 479 ms / 16분음표 160 ms | [추론: 60000 ÷ 94 계산] |

---

## 2. 확인된 실제 사용 장비

### 2.1 스튜디오 — 기타 (Matt Bellamy)

| 항목 | 내용 | 근거 |
|---|---|---|
| 기타 | 1962년식 Gibson SG(굵은 넥, 트레몰로 장착) — Hysteria·Time Is Running Out에 사용 | [1차 S09], [언론 S13] |
| 앰프 | Diezel 헤드 + Soldano 캐비닛 — 앨범 대부분에 사용 (헤드 모델명 VH4는 S13 기준, 캐비닛 스피커 종류는 미확인) | [1차 S09], [언론 S13] |
| 이펙트 | Line 6 Echo Pro(랙, MIDI 제어) — 앰프와 병렬로 이펙트 루프에 투입 | [1차 S09] |
| 녹음 방식 | 캐비닛 앞 약 20개 마이크를 믹서로 혼합, 곡마다 조합 변경 | [1차 S09] |
| 연주 특징 | 코러스 파워코드에 트레몰로 암 미세 조작, 메인 리프 위에 옥타브·벤딩 라인 | [언론 S15] |
| 솔로 | 1부: 고음현 14프렛 부근 더블 피킹 / 2부: C·G·Dm·Am 트라이어드를 높은 포지션에서 울림 | [언론 S15·S28] |

### 2.2 스튜디오 — 베이스 (Chris Wolstenholme)

| 항목 | 내용 | 근거 |
|---|---|---|
| 앰프 구성 | Marshall 앰프 리그 3대 분기: 클린 / Big Muff / Animato 페달 | [1차: 프로듀서 Costey S10], [언론 S13·백과 S12] |
| 신스 더블링 | 베이스 사운드 상당 부분이 Kyma 시스템으로 만든 신스 패치가 베이스 파트를 더블링한 것 | [1차 S10] |
| 리프 기원 | Doncaster 사운드체크 잼에서 시작, 베이스로 옮겨 16분음표 패턴으로 변형 | [백과 S12] |
| 베이스 기타 | 녹음에 Zon·Pedulla, Fender Jazz 등 언급 | [커뮤니티 S20] |

### 2.3 라이브 — 시기별

| 시기 | 기타 리그 | 근거 |
|---|---|---|
| Absolution 투어 (2003–2004) | 녹음에 쓴 Diezel 헤드 + Soldano 캐비닛을 라이브에도 쓸 계획이라고 언급 | [1차 S09] |
| Absolution 투어 (기타) | Manson Bomber가 투어 주 기타 | [커뮤니티 S20] |
| Absolution 투어 (앰프 세부) | Diezel VH4 2대 → Soldano 캐비닛 | [블로그 S18 — 2차 자료] |
| 2013년 이후 | 실제 앰프 대신 Kemper·Fractal Axe-Fx로 디지털화 | [언론 S14] |
| 2026년 현재 | Axe-Fx III 중심, Diezel 등 커스텀 앰프 캡처 사용 | [언론 S19] |
| 연주 편곡 | 2022 Isle of Wight에서 곡 끝에 AC/DC "Back in Black" 일부를 덧붙임 | [언론 S16] |
| 솔로 | 라이브에서도 대체로 원곡 솔로를 연주 | [커뮤니티 S26] |

### 2.4 확인되지 않은 가설 (설계에 반영하지 않음)

- 기타에 퍼즈를 앞단에 거는 재현법(Fuzz → Amp → EQ → Delay → Reverb) [제조사 블로그 S22] — 1차 자료에는 없음, 1차 자료는 Diezel 게인 위주
- Chris의 라이브 톤 = 클린 + Animato + 퍼즈 조합이 가깝다는 사용자 의견 [커뮤니티 S21]

---

## 3. 원곡과 라이브 음색 차이

- 원곡 기타 [1차·추론]
  - Diezel + Soldano 캐비닛을 다수 마이크로 혼합한 두껍고 중역이 강한 톤
  - SG(험버커) + 트레몰로 암으로 파워코드에 미세한 피치 흔들림
  - Echo Pro 병렬 딜레이로 드라이 톤을 유지한 채 공간감 추가
- 원곡 베이스 [1차]
  - 클린·Big Muff·Animato 3계통 + Kyma 신스 더블링 → "기계적이고 합성음 같은" 퍼즈 베이스
  - 라이브에서는 신스 레이어가 빠지고 페달·앰프 위주라 더 거친 소리일 가능성 [추론]
- 라이브 기타 [언론·추론]
  - 2004년 전후: Manson + VH4 실제 앰프 → 원곡에 가까움
  - 2013년 이후: 디지털 캡처 기반, 곡 끝 잼·인용 연주 추가
- 재현 목표 결정 [추론]
  - v0.1.0은 **원곡(2003 스튜디오) 기타 톤**을 기준으로 설계
  - 라이브 편곡(곡 끝 인용 연주)은 같은 RIFF 톤으로 연주 가능

---

## 4. 구간별 음색 분석과 Scene 대응

| 구간 | 원곡 기타 역할 | 근거 | 사용할 Scene |
|---|---|---|---|
| 인트로 | 베이스 리프 → Matt의 디스토션 기타가 옥타브·벤딩 라인으로 진입 | [언론 S15], [커뮤니티 S27] | A1 RIFF |
| 벌스 | 베이스 리프 중심 (기타 세부 편곡은 악보로 확인 필요) | [미검증] | A1 RIFF |
| 코러스 | 파워코드 + 트레몰로 암 미세 조작 | [언론 S15] | A2 CHORUS (+EXP A) |
| 2·3번째 코러스 뒤 | 기타·베이스가 맞물리는 더 무거운 메인 리프 변형 | [언론 S15] | A1 RIFF (혼자 연습 시 B2 HEAVY+OCT) |
| 솔로 1부 | 고음현 더블 피킹 리드 | [언론 S15·S28] | A3 SOLO |
| 솔로 2부 | 높은 포지션 트라이어드 울림 | [언론 S15] | A3 SOLO (딜레이가 울림 보강) |
| 아웃트로·라이브 잼 | 리프 반복, 라이브 인용 연주 | [언론 S16] | A1 RIFF |

- 곡 전체 타임라인(초 단위)은 확인 자료가 없어 기재하지 않음 — 원곡 음원·악보 대조 후 다음 수정판(v0.2.x)에서 보완

---

## 5. 내장 모델 Rig 설계 — `HYSTERIA` v0.1.0

### 5.1 설계 원칙

- 원곡 기타는 앰프 게인 중심 → 기타 Scene에서는 퍼즈를 쓰지 않음 [1차 S09 기반 추론]
- 피치 계열 블록(Chord Wham, Octaves)은 앰프 앞 → 깨끗한 신호에서 추적이 안정적 [추론]
- 스테레오 블록(Stereo Doubler, Eleven Reverb)은 앰프·캐비닛 뒤 → 앞단 모노 처리, 뒷단 스테레오 확장 [공식 S01: 스테레오 이펙트가 있을 때 스테레오 출력]
- 솔로 음량은 앰프 게인이 아닌 앰프 뒤 EQ의 dB 값으로 올림 → 게인 구조 변화 없이 음량만 정확히 조정 [추론]
- BASS RIFF Scene은 앰프·캐비닛 블록의 **Switch-Doubling B**로 베이스 앰프·캐비닛에 전환 → 블록 수 증가 없이 기타/베이스 계열 전환 [공식 S01: Scene Editor의 Doubling Switch A/B]
- 신호 경로: Straight (분기 없음) — 단순화

### 5.2 신호 체인

<!-- BEGIN GENERATED rig:HYSTERIA:chain -->
- 원천: `rigs/HYSTERIA.rigdesign.json` · 모델링 대상은 공식 모델 목록의 Inspired by [공식 S04 (이 문서 15장 번호)]

| 슬롯 | 블록 분류 > 모델(화면명) | 모델링 대상 | 존재 이유 | 켜지는 Scene |
|---|---|---|---|---|
| 1 | Pitch > **Chord Wham** | Digitech® Whammy (Poliphonic) | 트레몰로 암이 없는 기타에서 코러스 파워코드의 피치 하강 흉내 (EXP A) | 페달 조작 시만 (Auto-Engage) |
| 2 | Pitch > **Octaves** | Boss® OC-2 Octave | 기타로 베이스 리프 연습, 혼자 연습 시 무거운 리프에 저음 보강 | B1·B2 |
| 3 | Distortion/Fuzz > **Tri Fuzz** | EHX® Big Muff Pi | Chris의 Big Muff 계통 재현 (베이스 리프 전용) | B1 |
| 4 | Revalver Amp Models > **ReValver Amp (Switch-Doubling) A: 03 Herr Demon Ch3 / B: 04 Hangar 18 LH1000** | A: Diezel® Herbert (Channel 3) / B: Hartke® LH1000 | A: VH4 미수록 → 같은 Diezel 계열 고게인 채널로 대체 [추론] / B: 베이스 리프용 클린 베이스 헤드 [추론] | A: A1·A2·A3·B2·B3 / B: B1 |
| 5 | Headrush Cab Models > **Cab (Switch-Doubling) A: 4X12 CLASSIC 30W / B: 8X10 BLUE LINE** | A: Marshall® 1960AV (Celestion V30) / B: Ampeg® SVT “Blueline” (Towel Bar) | A: Soldano 캐비닛 모델이 없어 고게인 4x12에 널리 쓰이는 V30 계열로 근사 [추론] / B: 베이스 캐비닛 | A: A1·A2·A3·B2·B3 / B: B1 |
| 6 | Dynamics/Eq > **Graphic EQ** | Avid® Custom Graphic EQ (Eleven Rack) | 솔로 음량 +3 dB와 중역 강조 | A3 |
| 7 | Delay > **Stereo Doubler** | Stereo Doubler (HeadRush® Original) | 원곡의 다중 레이어 질감을 코러스에서 스테레오로 확장 [추론] | A2·B2 |
| 8 | Delay > **Tape Echo** | Maestro® Echoplex EP-3 | Echo Pro 병렬 딜레이의 낮은 믹스 공간감 대체 [추론] | A1·A2·A3·B3 |
| 9 | Reverb > **Eleven Reverb** | Avid® Reverb One (Eleven Rack) | 짧은 룸 공간감 (원곡은 리버브가 적음) [추론] | A1·A2·A3·B2·B3 |
| 10 | Dynamics/Eq > **Para EQ** | Avid® Custom Parametric EQ (Eleven Rack) | THR-II·방 보정 (모든 Rig 마지막 슬롯) | A1·A2·A3·B1·B2·B3 |
<!-- END GENERATED rig:HYSTERIA:chain -->

- 블록 수: 9 / 최대 14 [공식 S01]
- 대체 앰프 후보 (소리가 너무 현대적·타이트할 때)
  - 같은 블록에서 A만 `03 Herr Demon Ch2`로 변경
  - 또는 HeadRush Amp 블록으로 교체: A `89 SL-100 Drive`(Soldano SLO-100) / B `69 Blue Line Bass`(Ampeg SVT) — ReValver Amp 블록과 HeadRush Amp 블록은 A/B 모델 목록이 서로 다름 [커뮤니티 S25]

### 5.3 블록별 시작 파라미터

- 모든 값은 **시작값 [추론]** — 기타 픽업·THR-II 음량에 맞춰 청음 조정 필요
- 범위는 커뮤니티 자료 기준 [커뮤니티 S25], 화면 라벨은 확인된 것만 기재

<!-- BEGIN GENERATED rig:HYSTERIA:params -->
- 원천: `rigs/HYSTERIA.rigdesign.json` — 모든 값은 시작값 [실험값/추론], 범위는 커뮤니티 카탈로그 기준 [커뮤니티 S25 (이 문서 15장 번호)]
- 화면 라벨은 확인된 것만 표기 (나머지 "화면 확인"), 단위의 "추정" 표기는 범위에서 짐작한 것

**입력(Input) — 메인 화면 In 아이콘 두 번 탭 [공식 S01]**

| 화면 라벨 | 값 | 비고 |
|---|---|---|
| Input Gain | 0 dB | 출력 약한 싱글코일이면 +2 ~ +3 dB |
| Gate Thrsh | -60 dB | 노이즈가 남으면 −55 dB까지, 범위 −120.0~0.0 dB |
| Gate | 40 ms | 인트로 벤딩 서스테인이 끊기면 늘림, 범위 1~3000 ms |
| Noise Filt | -120 dB | 사실상 끔, 범위 −120.0~−60.0 dB |

**슬롯 1 — Chord Wham**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| 화면 확인 | Mode | - 2nd | 옵션 10개 | 끝까지 밟으면 온음 하강, 절반이면 약 반음 [추론] |
| 화면 확인 | Mix | 100 | 0 ~ 100 · 0~100 눈금 (단위 미확인) |  |
| 화면 확인 | Offset | 0 | 0 ~ 100 · 0~100 눈금 | 기본값 유지 |
| 화면 확인 | Delay | 0 | 0 ~ 2000 · ms로 추정 [추론: 범위], HYSTERIA.md는 ms로 기재 | 내장 딜레이 미사용 |
| 화면 확인 | Fdbk | 0 | 0 ~ 65 · 0~65 눈금 | 내장 딜레이 미사용 |
| 화면 확인 | Tails | Off | On/Off |  |

**슬롯 2 — Octaves**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| 화면 확인 | OctaveA | 70 | 0 ~ 100 · 0~100 눈금 [실기확인 S-06] | 1옥타브 아래 레벨 (프리셋 "OCT 1"이 A만 사용) [커뮤니티 S24] |
| 화면 확인 | OctaveB | 0 | 0 ~ 100 · 0~100 눈금 [실기확인 S-06] | 2옥타브 아래 — 사용 안 함 |
| 화면 확인 | Mix | 50 | 0 ~ 100 · 0~100 눈금 (단위 미확인) | 원음과 옥타브 혼합 |

**슬롯 3 — Tri Fuzz**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| Sustain | Sustain | 65 | 0 ~ 100 · 0~100 눈금 | 퍼즈 게인 |
| Tone | Tone | 40 | 0 ~ 100 · 0~100 눈금 | 낮을수록 어두움 — 베이스 저역 유지 |
| Volume | Volume | 50 | 0 ~ 100 · 0~100 눈금 | BASS 음량 정합에 사용 |

**슬롯 4 — ReValver Amp (Switch-Doubling) A: 03 Herr Demon Ch3 / B: 04 Hangar 18 LH1000**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| Model (A) | Type | 03 Herr Demon Ch3 | 옵션 |  |
| Model (B) | Type2 | 04 Hangar 18 LH1000 | 옵션 |  |
| Gain (A) | 미확인 | 40 | — | 험버커 기준, 싱글코일이면 50 전후. 게인 계열 노브 — 모델마다 라벨이 다름(Gain·Volume·Drive 등), 내부 키(GainA/B/C) 대응 미확인 · UNVERIFIED |
| Bass (A) | Bass | 45 | — |  · UNVERIFIED |
| Mid (A) | Mid | 60 | — | 원곡의 중역 강한 톤 [추론] · UNVERIFIED |
| Treble (A) | Treble | 55 | — |  · UNVERIFIED |
| Presence (A) | Presence | 45 | — | 모델마다 노출 여부 다름 [공식 S01] · UNVERIFIED |
| Master (A) | Master | 50 | — |  · UNVERIFIED |
| Out Level (A) | 미확인 | 기본값 | — | 기기 기본값 유지 — 음량 정합의 기준점, 맞출 때만 조정 · UNVERIFIED |
| Gain (B) | 미확인 | 30 | — | 게인 계열 노브 — 모델마다 라벨이 다름(Gain·Volume·Drive 등), 내부 키(GainA/B/C) 대응 미확인 · UNVERIFIED |
| Bass (B) | Bass2 | 55 | — |  · UNVERIFIED |
| Mid (B) | Mid2 | 50 | — |  · UNVERIFIED |
| Treble (B) | Treble2 | 45 | — |  · UNVERIFIED |
| Master (B) | Master2 | 50 | — |  · UNVERIFIED |
| Out Level (B) | 미확인 | 기본값 | — | BASS RIFF 음량 정합 때 조정 (5.8) · UNVERIFIED |

**슬롯 5 — Cab (Switch-Doubling) A: 4X12 CLASSIC 30W / B: 8X10 BLUE LINE**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| Cab Type (A) | CabType | 4X12 CLASSIC 30W | 옵션 |  |
| Cab Type (B) | CabType2 | 8X10 BLUE LINE | 옵션 |  |
| Mic Type (A) | MicType | DYN 57 | 옵션 |  |
| Mic Type (B) | MicType2 | DYN 421 | 옵션 |  |
| On-Axis (A) | OnAxis | On | On/Off |  |
| 화면 확인 (B) | OnAxis2 | On | On/Off |  |
| Break Up (A) | Breakup | 0 | 0 ~ 100 · 0~100 눈금 |  |
| 화면 확인 (B) | Breakup2 | 0 | 0 ~ 100 · 0~100 눈금 |  |

**슬롯 6 — Graphic EQ** · 프리셋 LEAD+3

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| 화면 확인 | LoGain | 0 | -12 ~ 12 · dB로 추정 [추론: 범위] |  |
| 화면 확인 | LoMidGain | 0 | -18 ~ 18 · dB로 추정 [추론: 범위] |  |
| 화면 확인 | MidGain | 2 | -18 ~ 18 · dB로 추정 [추론: 범위] |  |
| 화면 확인 | HiMidGain | 1.5 | -18 ~ 18 · dB로 추정 [추론: 범위] |  |
| 화면 확인 | HiGain | 0 | -12 ~ 12 · dB로 추정 [추론: 범위] |  |
| 화면 확인 | Gain | 3 | -20 ~ 6 · 블록마다 다름 (EQ는 dB [추론: 범위]) |  |

**슬롯 7 — Stereo Doubler**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| 화면 확인 | Intensity | 60 | 0 ~ 100 · 0~100 눈금 |  |
| 화면 확인 | Separation | 20 | 0.01 ~ 200 · 단위 미확인 (범위 0.01~200) | 범위 0.01~200, 단위 미확인 |
| 화면 확인 | Width | 70 | 0 ~ 100 · 0~100 눈금 |  |
| Output Gain (Advanced Block Edit) [공식 S01] | — | −1 dB | −12.0 ~ +12.0 dB | 더블링 등으로 커지는 체감 음량 보정 |

**슬롯 8 — Tape Echo**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| 화면 확인 | Sync | Off | On/Off | 템포 저장 방식 미확인 → ms 직접 입력으로 결정성 확보 |
| 화면 확인 | Delay | 638 | 20 ~ 2400 · ms로 추정 [추론: 범위], HYSTERIA.md는 ms로 기재 | 94 BPM 4분음표 |
| 화면 확인 | Feedback | 25 | 0 ~ 100 · 0~100 눈금 (Flanger는 −100~100) |  |
| Rec Lev | RecordLevel | 50 | 0 ~ 100 · 0~100 눈금 |  |
| 화면 확인 | Mix | 15 | 0 ~ 100 · 0~100 눈금 (단위 미확인) | 낮은 믹스 — 리프 명료도 유지 |
| Head | HeadTilt | 50 | 0 ~ 100 · 0~100 눈금 |  |
| 화면 확인 | Wow | 10 | 0 ~ 100 · 0~100 눈금 |  |
| 화면 확인 | Hiss | Off | On/Off |  |
| 화면 확인 | Tails | On | On/Off | Scene에서 꺼져도 잔향 유지 |

**슬롯 9 — Eleven Reverb**

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| Type | Mode | Studio | 옵션 25개 |  |
| 화면 확인 | Decay | 35 | 0 ~ 100 · 0~100 눈금 |  |
| 화면 확인 | Tone | 60 | 0 ~ 100 · 0~100 눈금 |  |
| Pre-Dly | Pre-Delay | 20 | 0 ~ 200 · ms로 추정 [추론: 범위 0~200] |  |
| 화면 확인 | Mix | 12 | 0 ~ 100 · 0~100 눈금 (단위 미확인) |  |
| 화면 확인 | Tails | On | On/Off |  |

**슬롯 10 — Para EQ** · 프리셋 ROOM-THR

| 화면 라벨 | 내부 키 | 값 | 범위 (카탈로그) | 비고 |
|---|---|---|---|---|
| 화면 확인 | Type1 | 12dB | 옵션 6개 |  |
| 화면 확인 | Freq1 | 65 | 20 ~ 2000 · Hz로 추정 [추론: 범위] |  |

**출력(Out) — Out 아이콘 두 번 탭 [공식 S01]**

| 화면 라벨 | 값 | 비고 |
|---|---|---|
| Rig Vol | 0 dB | 기준, 범위 −60.0~+36.0 dB |
| Rig Width | 80 % | 범위 0~100 % |
<!-- END GENERATED rig:HYSTERIA:params -->

### 5.4 Scene 표

- O = On, X = Off, A/B = Doubling Switch 위치
- **No Change는 어떤 블록에도 사용하지 않음**

<!-- BEGIN GENERATED rig:HYSTERIA:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 RIFF** (R5) · 스위치 On Release

| 블록 | A1 RIFF | A2 CHORUS | A3 SOLO | B1 BASS RIFF | B2 HEAVY+OCT | B3 RIFF |
|---|---|---|---|---|---|---|
| 1 Chord Wham (Auto) | X | X | X | X | X | X |
| 2 Octaves | X | X | X | O | O | X |
| 3 Tri Fuzz | X | X | X | O | X | X |
| 4 ReValver Amp | O | O | O | O | O | O |
| 5 Cab | O | O | O | O | O | O |
| 6 Graphic EQ LEAD+3 | X | X | O | X | X | X |
| 7 Stereo Doubler | X | O | X | X | O | X |
| 8 Tape Echo | O | O | O | X | X | O |
| 9 Eleven Reverb | O | O | O | X | O | O |
| 10 Para EQ ROOM-THR | O | O | O | O | O | O |
| Doubling Switch | A | A | A | B | A | A |
| LED 색 (권장) | 파랑 | 보라 | 빨강 | 초록 | 주황 | 파랑 |
| 목표 음량 (A1 RIFF 대비, 목표값) | 0 dB | 0 dB | +3 dB | 0 dB | 0 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:HYSTERIA:scenes -->

- Chord Wham은 모든 Scene에서 Off로 두고 EXP A Auto-Engage로 다룸 — 힐(Toe Up, 0 %)로 내리면 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 움직이면 켜짐은 [추론] (H-09)
- Rig 저장 시 블록 상태 = A1 RIFF와 동일하게 저장 → Rig를 불러온 직후에도 RIFF 톤

### 5.5 Scene 전환의 결정성

- 모든 Scene이 9개 블록 전부와 Doubling Switch를 명시 → 전환 결과는 **도착 Scene만으로 결정**, 출발 Scene과 무관 [추론]
  - 6 × 6 = 36개 전환 조합 모두 같은 원리 — 실기에서는 13장 T-04로 확인
- 상태가 남을 수 있는 예외 (모두 [미검증])
  - 같은 Scene 재입력: 매뉴얼은 "누를 때마다 Scene On/Off"라고만 기술, 끌 때 블록이 어떻게 되는지 미기재 [공식 S01] → 공연 중 같은 스위치 연속 입력 금지, T-05에서 동작 확인
    - 문제 시 대안: 2-State Scene으로 바꾸고 State 2를 State 1과 똑같이 복사
  - Auto-Engage로 켜진 Chord Wham: Scene 전환과의 우선순위 미기재 → T-07
  - Doubling Switch 적용 범위: Scene의 A/B 선택이 앰프·캐비닛 두 블록에 함께 적용되는지 미기재 [공식 S01] → T-06
    - 한쪽만 바뀌면 대안: 캐비닛 Switch-Doubling을 없애고 4x12 Classic 30W 하나로 통일
  - Tape Echo·Eleven Reverb 잔향: Tails On이므로 꺼지는 Scene에서도 꼬리가 이어짐 (의도된 동작)

### 5.6 풋스위치·Bank 배치

| 스위치 | Bank A | Bank B | 누르고 있기(Hold) |
|---|---|---|---|
| FS1 | A1 RIFF | B1 BASS RIFF | 모드 선택(고정) [공식 S01] |
| FS2 | A2 CHORUS | B2 HEAVY+OCT | **Bank A/B 전환** (기본값 Looper에서 변경) |
| FS3 | A3 SOLO | B3 RIFF(복귀) | Tuner (기본값 유지) |

- 모드: Stomp 모드 사용 (Stomp 모드에서 FS1+FS2 = 이전 Rig, FS2+FS3 = 다음 Rig) [공식 S01]
  - 두 스위치를 동시에 밟으면 Rig가 바뀌므로 인접 스위치 동시 입력 주의
- Hold 기능은 Global Settings > General > Footswitch Function = **On Release**일 때만 동작 [공식 S01]
  - On Release에서는 발을 뗄 때 동작 → Scene 전환 시점이 늦어질 수 있음 [추론] → T-12에서 체감 확인
  - 원곡 연주 중에는 Bank A만 사용, Bank B는 연습용이라 전환 지연 영향이 작음
- B3에 RIFF를 중복 배치한 이유: Bank B 연습 중 Bank 전환 없이 기본 톤으로 복귀

### 5.7 익스프레션 페달

| 항목 | 설정 | 근거 |
|---|---|---|
| 할당 모드 | Auto-Engage (페달당 최대 2개 파라미터) | [공식 S01] |
| EXP A | 슬롯 1 Chord Wham > Pitch | [추론: 트레몰로 암 대용] |
| Range | 0 % → 100 % | [공식 S01: 전체 범위 대비 %] |
| Off Pos | Toe Up (발뒤꿈치 쪽 정지 위치에서 꺼짐) | [공식 S01] |
| Off Delay | 300 ms (0 ~ 5000 ms) | [공식 S01], 값은 [추론] |
| EXP B | 미사용 | |
| 토 스위치 | 앞끝을 눌러 A/B 전환 — 깊게 밟을 때 실수로 B로 넘어가지 않게 주의 | [공식 S01] |
| 저장 | EXP A/B 선택 상태는 Rig와 함께 저장 → EXP A 선택 상태로 저장 | [공식 S01] |

- 사용법: 코러스 파워코드에서 페달을 살짝(약 1/4 ~ 1/2) 밟았다 되돌려 암 조작처럼 피치를 흔듦
- 기타에 트레몰로 암이 있으면 Chord Wham 블록을 삭제해 DSP 절약 가능
- 대안: Classic 모드 + Volume 블록 → 페달 뒤꿈치 0 %에서 튜너 자동 실행 기능 활용 가능 [공식 S01] — v0.1.0에서는 미채택

### 5.8 음량 정합 절차

1. A1 RIFF에서 Out 화면 출력 미터를 보며 Rig Vol로 기준 음량 설정 (THR-II 쪽 음량은 고정)
2. 같은 리프를 각 Scene에서 연주해 미터 최대값 비교
3. 목표: SOLO = RIFF + 3 dB(±1 dB), 나머지 = RIFF ±1 dB
4. 조정 위치
   - CHORUS가 크면: Stereo Doubler의 Output Gain (Advanced Block Edit)
   - SOLO: Graphic EQ의 Gain
   - BASS RIFF: Tri Fuzz Volume → 앰프 B의 Out Level 순서
   - HEAVY+OCT: Octaves Mix (낮추면 저역 에너지 감소)
- 출력 미터 수치만으로는 체감 음량을 다 반영하지 못함 → 최종은 청음 판단 [추론]

### 5.9 잔향(Tail Spillover)

- Rig 전체: 메인 화면 Tail 버튼 On [공식 S01]
- 블록별: Tape Echo·Eleven Reverb 더블탭 → Tails On [공식 S01]
- 제약 [공식 S01]
  - FX Loop·USB Audio에는 적용 안 됨
  - Rig 안에 NAM 블록이 있으면 Rig 전환 시 리버브·딜레이 잔향 사용 불가 (7장 NAM 버전에 해당)

### 5.10 DSP

- 블록별 CPU 사용량은 공식 자료 없음 → 화면 좌상단 CPU 미터로 확인 [공식 S01: 100 %에서 팝·클릭 발생 가능]
- CPU 부담 예상 블록 [추론]: Switch-Doubling 앰프·캐비닛(두 모델 동시 처리 가능성), Chord Wham(폴리포닉 피치)
- 미터가 높을 때 줄이는 순서
  1. Chord Wham 삭제 (기타 트레몰로 암 사용)
  2. Stereo Doubler 삭제 (Rig Width로 폭 일부 대체)
  3. ReValver Amp → HeadRush Amp 블록(89 SL-100 Drive / 69 Blue Line Bass)으로 교체

---

## 6. 곡 진행 큐시트 (Bank A만 사용)

<!-- BEGIN GENERATED song:HYSTERIA:cues -->
| 순서 | 구간 | 누를 스위치 |
|---|---|---|
| 시작 전 | Rig 로드 (이미 RIFF 상태) | — |
| 1 | 인트로·벌스 | (A1 RIFF 유지) |
| 2 | 코러스 | FS2 → A2 CHORUS, 필요 시 EXP A로 피치 흔들기 |
| 3 | 코러스 뒤 무거운 리프·다음 벌스 | FS1 → A1 RIFF |
| 4 | 솔로 (1부·2부) | FS3 → A3 SOLO |
| 5 | 솔로 뒤 코러스 | FS2 → A2 CHORUS |
| 6 | 리프·아웃트로 | FS1 → A1 RIFF |

- 구간 순서는 일반적인 구조 기준 [추론] — 원곡 음원과 대조해 확정 필요
<!-- END GENERATED song:HYSTERIA:cues -->

- 구간 순서는 일반적인 구조 기준 [추론] — 원곡 음원과 대조해 확정 필요

---

## 7. NAM 캡처를 활용한 대체 방법

### 7.1 구성 — `HYSTERIA NAM` v0.1.0 (별도 Rig)

| 슬롯 | 블록 | 설정 |
|---|---|---|
| 1 | Chord Wham | 5장과 동일 |
| 2 | NAM (A2 Full, Switch-Doubling) | A: VH4 리듬용 캡처 / B: VH4 리드용 캡처 |
| 3 | Cab | 4x12 Classic 30W, Dyn 57 (앰프 헤드 캡처일 때만) |
| 4 | Graphic EQ (LEAD) | 5장과 동일 |
| 5 | Stereo Doubler | 5장과 동일 |
| 6 | Tape Echo | 5장과 동일 |
| 7 | Eleven Reverb | 5장과 동일 |

- Scene: A1 RIFF(NAM A) / A2 CHORUS(NAM A + Doubler) / A3 SOLO(NAM **B** + EQ LEAD)
- Bank B(베이스 연습)는 내장 모델 Rig에서 사용 — NAM Rig는 원곡 기타 전용

### 7.2 근거·제약 [공식]

- 5.1(2026-08-01): TONE3000의 NAM A2 캡처를 HeadRush Cloud에서 검색·다운로드 [S07]
- 5.2: Rig당 NAM 블록 2개, Stereo Doubling·Switch Doubling(끊김 없는 캡처 전환), 캡처에 저장된 입출력 레벨(보정 메타데이터) 인식 [S06]
- Rig당 한도: NAM A2 Full 2개 또는 A2 Lite 4개(더블링 포함), A1 1개 [S01]
- NAM 블록이 있으면 Rig 전환 시 잔향 불가 [S01]

### 7.3 캡처 선택 기준 [추론]

- 종류: "Amp Head Capture"(캐비닛 미포함) → 뒤에 Cab 블록 사용
  - "Full Rig" 캡처를 고르면 Cab 블록을 끄거나 삭제
- 보정 레벨(예: 18 dBu) 표기가 있는 캡처 우선 → 5.2의 레벨 정합 기능 활용
- 정확도: A2 Full + ESR 값이 낮은 모델 우선
- 채널: 리듬 = VH4 Ch2 또는 Ch3 저게인 / 리드 = Ch3
- 후보 (TONE3000 등록 확인, **청음 미검증**) [커뮤니티 S23]
  - "Diezel VH4 2001 (18dBu)" — 2001년식, 전 채널 캡처 → Absolution 녹음 시기와 가까운 연식
  - "Diezel - VH4 [18dBu]" — 18 dBu 보정 앰프 헤드 캡처 묶음
  - 두 후보 모두 A2 모델 제공 여부 미확인
    - A1만 있으면 Rig당 A1 1개 한도 → Switch-Doubling 불가 → NAM 1개 + SOLO는 EQ LEAD로 처리
- 베이스(참고): TONE3000에서 "Big Muff", "Animato" 캡처 검색 가능 여부 미확인

---

## 8. 가상 튜닝·외장 MIDI

### 8.1 가상 튜닝

- 불필요 — 원곡 표준 튜닝 [1차 S09]
- 참고: 다른 곡용 Drop Tune 블록은 Down 1 ~ Down 12(반음 단위) 지원 [커뮤니티 S25]

### 8.2 외장 MIDI

- 필요 여부: **불필요** — Scene 6개가 내장 스위치 3개 × Bank 2개에 모두 들어감
- 확장 시 이점 [공식 S01 MIDI CC 표 기준]
  - CC#21 ~ 26 = Scene 1 ~ 6 직접 호출 → Bank 전환·On Release 지연 없이 6개 Scene 즉시 선택
  - CC#1·CC#2 = 내장·외장 익스프레션 값을 MIDI로 원격 제어
  - CC#64 = 탭 템포
- 익스프레션 페달 추가만 필요하면 MIDI 없이 후면 Expression Pedal Input(1/4" TRS)에 직접 연결 [공식 S01]
  - Global Settings > Expression Pedal > External Pedal = On이면 외장 페달이 B 파라미터 담당 [공식 S01]
- 연결: Flex Prime MIDI는 3.5mm(1/8") 단자 → Type A 어댑터로 5핀 DIN 변환 [공식 S01]
- 설정: Global Settings > MIDI > MIDI Channel (Omni 또는 1 ~ 16) [공식 S01]
- CC 번호의 Scene 1 ~ 6이 A1 ~ B3 순서와 일치하는지 [미검증]

---

## 9. Yamaha THR-II 연결·설정

### 9.1 권장: 방식 A — 헤드폰 출력 → AUX (스테레오, 추가 구매 없음)

| 항목 | 설정 | 근거 |
|---|---|---|
| 케이블 | Flex Prime PHONES(3.5mm TRS 스테레오) → THR-II AUX(3.5mm) | [공식 S01·S08] |
| 음량 | Flex Prime Main 노브가 헤드폰 출력 레벨 조정 | [공식 S01] |
| THR-II | AUDIO 노브가 AUX 음량 조정, GUITAR 노브는 최소 (기타 입력 미사용) | [공식 S08] |
| THR-II 톤 | BASS·MIDDLE·TREBLE는 기타 소리용 → AUX 소리에는 영향 없음으로 판단 | [공식 S08 기반 추론] |
| Extended Stereo | THR-II의 스테레오 확장 기능 — AUX·USB·Bluetooth 소리와 기타 리버브에 적용, TAP/TUNER **3초 이상** 눌러 On/Off, 헤드폰 연결 시 꺼짐 | [공식: THR30II/10II Wireless/10II 레퍼런스 매뉴얼 — 05 문서 S20. 이전 판의 "5초"는 어쿠스틱 기종 THR30IIA 매뉴얼 기준이라 정정] |

- 켜는 순서 [추론]
  1. THR-II AUDIO 최소, Flex Prime Main 9시 방향
  2. 연주하며 THR-II AUDIO를 12시 방향까지 올림
  3. 이후 음량은 Flex Prime Main으로 조정
  4. Rig 톤과 다른 찌그러짐이 들리면 Flex Prime Main을 낮춤 (AUX 입력 과부하 의심)
- 주의
  - Flex Prime Global EQ는 1/4" 출력에 적용된다고 기재 → 헤드폰 출력에 적용되는지 미확인 [공식 S01, 미검증 T-13]
  - THR-II Auto Power Off(약 20분 무조작 시 꺼짐) → USER MEMORY [1]·[2]·[4] 동시 길게 눌러 해제 가능 (05 문서 3.2) [공식]
  - THR-II 소형 스피커로는 BASS RIFF Scene의 저역이 충분히 재생되지 않을 수 있음 [추론]

### 9.2 대안: 05 문서의 방식 C — 1/4" 출력 → THR-II 기타 입력 (모노)

- 방식 이름은 05 문서 기준으로 통일 (05의 방식 B는 Main Out L/R → AUX 스테레오)

| 항목 | 설정 | 근거 |
|---|---|---|
| 케이블 | Flex Prime OUTPUT "(Mono) L" → THR-II INPUT (6.35mm 기타 케이블) | [공식 S01] |
| 출력 레벨 | Global Settings > Audio > Main Out Level = **Amp** (+6 dBu) | [공식 S01] |
| THR-II 앰프 | AMP = FLAT, 모드 = **Classic** (Classic FLAT = 완전 중립, Boutique FLAT은 저역 증가, Modern FLAT은 중역 감소) | [공식: 05 문서 2.2, 레퍼런스 매뉴얼 20쪽] |
| 스테레오 | 모노로 합쳐짐 → Stereo Doubler는 위상 간섭 가능성 → Off 권장 | [추론] |

- 방식 C의 장점: THR-II의 EQ 노브로 바로 톤 보정 가능
- 방식 C의 단점: 스테레오 공간계 효과 상실

---

## 10. 실기 구축 절차

1. 백업: 메뉴 > USB Transfer → "HeadRush" 드라이브의 파일을 컴퓨터로 복사 (폴더·zip 단위 전송 불가 → 파일 단위로) [공식 S02, 매뉴얼 4.15.1]
2. 펌웨어 확인: 5.2.0 이상 [공식 S02]
3. Global Settings
   - General > Footswitch Function = On Release
   - General > Assign Looper Footswitch(FS2 길게) = Bank A/B, Assign Tuner Footswitch(FS3 길게) = Tuner [공식 매뉴얼 4.19.1]
   - General > Auto Assign Footswitches = Off (블록 추가 시 스위치 자동 할당 방지) [공식 매뉴얼 4.19.1]
   - General > Add Cab with Amp = Off (캐비닛을 직접 지정) [공식 매뉴얼 4.19.1]
4. 빈 Rig 생성 → 신호 경로 Straight
5. 블록 배치: 빈 슬롯 탭 → 블록 종류 → 블록 → 프리셋 순서 [공식 S01]
   - 앰프·캐비닛: 블록 탭 → X2 → Switch-Doubling → B 모델 지정 [공식 S01]
6. 5.3장 값 입력, Tape Echo·Eleven Reverb Tails On, 메인 화면 Tail On
7. 블록 상태를 RIFF(5.4장 A1 열)로 맞추고 Rig 이름 `HYSTERIA`로 저장
8. Hardware Assign (메인 화면 우상단 풋스위치 아이콘) [공식 S01]
   - 각 스위치 Latch/Momnt/Scene → Scene
   - Edit → Scene Editor에서 9개 블록 On/Off, Doubling Switch A/B, 색, 이름 입력 (5.4장)
   - Bank B 3개도 같은 방법
9. 익스프레션: Hardware Assign → Range 위 모드 버튼 = Auto-Engage → EXP A에 Chord Wham Pitch, Off Pos·Off Delay 입력
10. 5.8장 절차로 음량 정합 → 저장
11. (권장) Global Settings > Wi-Fi 연결 → Global Settings > HeadRush Remote = On → 표시되는 IP 또는 headrushflexprime.local로 같은 Wi-Fi의 컴퓨터·태블릿 브라우저에서 편집 [공식 S03]
12. 완성된 Rig 파일을 USB Transfer로 내보내기 → 12장 다음 단계 자료로 사용

---

## 11. 원곡 대비 재현 한계

| 한계 | 내용 | 보완 |
|---|---|---|
| 앰프 | 내장 모델에 Diezel VH4 없음, Herbert는 다른 앰프 | 7장 NAM VH4 캡처 |
| 스튜디오 마이킹 | 약 20개 마이크 혼합 → 캐비닛 블록 1개로 재현 불가 [1차 S09] | 캐비닛 Stereo Doubling(마이크 2종)은 v0.2.0 후보 |
| 기타 | 1962 SG(험버커·트레몰로) vs 사용자 기타 미확정 | 픽업별 Gain 조정, EXP A로 암 효과 근사 |
| 피치 조작 | Chord Wham 지연·음질 저하 가능성 [미검증] | 암 있는 기타면 블록 삭제 |
| 베이스 리프 | Kyma 신스 더블링·Marshall 3계통 병렬 미재현 [1차 S10] | v0.2.0 후보: 분기 경로로 클린 + 퍼즈 병렬, Hybrid Synth(-1 옥타브) 실험 |
| 옥타브 추적 | 16분음표(약 160 ms 간격)에서 OC-2 방식 추적 지연 가능성 [추론] | T-11 |
| 출력 장비 | THR-II 소형 스피커의 저역 한계 [추론] | 연습용으로 한정, 공연은 PA·FRFR 권장 |
| 편곡 | 곡 구간 타임라인 미확정 | 음원 대조 후 큐시트 확정 |

---

## 12. Rig 파일·자동화 조사 결과 (v0.1.0 범위)

- **완성 .rig 파일은 제공하지 않음** — 실제 Flex Prime에서 내보낸 원본 파일이 아직 없음, 미검증 구조로 파일을 만들지 않음
- 공개 자료로 확인한 내용 [커뮤니티 — 모두 Flex Prime 5.2와 일치 여부 미확인]
  - 블록 프리셋(.block): JSON 안에 문자열 JSON(`content`)이 들어간 구조, 모델별 `childorder`(파라미터 순서)와 `children`(값, 자료형 번호), `info.version` = 1.0.9 (구형 HeadRush 기기 자료) [S24]
  - Rig 템플릿(.rig): `FootSwitch` 아래 `Scene1Slot5Preset`, `SceneNumberOfStates5`, `State2Scene5…` 같은 키 → Scene별 슬롯 프리셋·2-State 정보를 저장하는 구조로 보임 [S24]
  - Core/Prime 로컬 REST API: `http://headrushcore.local/api/v1`, 블록 경로 `/Evil/Engine/Patch/...`, 블록 136종 파라미터·범위 목록 [S25]
    - Flex Prime에서 같은 API가 열려 있으면 파일 형식 역설계 없이 Rig 자동 생성 가능성 있음 [추론, 미검증]
- 다음 단계 (v0.2.0 후보)
  1. 사용자가 10장 절차로 만든 `HYSTERIA` Rig 파일 1개와 블록 프리셋 몇 개를 내보내 제공
  2. 실제 파일 구조·모델 식별자·Scene 저장 방식 분석
  3. Python 생성 도구(0.1.0부터) — 원본 보존, 스키마·모델·의존 파일 검증, 백업·복구 포함

---

## 13. 검증 계획 (전 항목 미검증)

| ID | 항목 | 방법 | 통과 기준 | 상태 |
|---|---|---|---|---|
| T-01 | 모델 존재 | 9개 블록과 A/B 모델을 Flex Prime 5.2 목록에서 확인 | 모두 존재 | 미검증 |
| T-02 | 파라미터 명칭·단위 | 각 블록 화면 라벨 기록, 이 문서와 대조 | 차이 목록화 | 미검증 |
| T-03 | CPU | 6개 Scene 각각 CPU 미터 확인 | 85 % 이하(안전 여유값 [추론]), 팝·클릭 없음 | 미검증 |
| T-04 | Scene 전환 36조합 | 모든 출발→도착 조합 후 블록 상태 확인 | 5.4장 표와 일치 | 미검증 |
| T-05 | 같은 Scene 재입력 | 켜진 Scene 스위치를 다시 누름 | 동작 기록, 의도치 않은 변화 시 2-State로 변경 | 미검증 |
| T-06 | Doubling A↔B 전환 | A1↔B1 반복, 앰프·캐비닛이 함께 바뀌는지 확인 | 두 블록 동시 전환, 끊김·클릭 없음 | 미검증 |
| T-07 | Auto-Engage와 Scene | 페달 조작 중 Scene 전환, B1에서 페달 조작 | 예측 가능한 동작 | 미검증 |
| T-08 | 음량 | 5.8장 절차 | SOLO +3 ±1 dB, 그 외 ±1 dB | 미검증 |
| T-09 | 스테레오 | 방식 A에서 좌우 분리 확인, 방식 C(05 문서) 모노 합산 확인 | 의도치 않은 모노화·위상 문제 없음 | 미검증 |
| T-10 | 잔향 | 딜레이·리버브가 꺼지는 Scene으로 전환 | 꼬리 자연 감쇠 | 미검증 |
| T-11 | 피치 지연·음질 | Chord Wham 파워코드, Octaves 16분음표 리프(94 BPM) | 연주 가능한 수준 | 미검증 |
| T-12 | On Release 타이밍 | 코러스 진입 전환 | 박자에 맞게 전환 가능 | 미검증 |
| T-13 | Global EQ 적용 범위 | 헤드폰 출력에서 Global EQ On/Off 비교 | 적용 여부 기록 | 미검증 |
| T-14 | THR-II AUX | 과부하 찌그러짐, Extended Stereo On/Off 비교 | 과부하 없음, 선호 설정 기록 | 미검증 |
| T-15 | Rig 로드 상태 | Rig 불러온 직후 블록 상태 | A1 RIFF와 동일 | 미검증 |
| T-16 | Bank 전환 | Bank A↔B 전환만 했을 때 | 톤 변화 없음 | 미검증 |
| T-17 | NAM Rig | 캡처 2종 Switch Doubling 전환, CPU, 레벨 | 끊김 없음, 레벨 정합 | 미검증 |

---

## 14. 사실·실험·미검증 구분 요약

- 확인된 사실
  - 원곡 기타: 1962 SG, Diezel 헤드 + Soldano 캐비닛, Echo Pro 병렬, 표준 튜닝 [1차]
  - 원곡 베이스: Marshall 3계통(클린·Big Muff·Animato) + Kyma 신스 더블링 [1차]
  - Flex Prime: 슬롯 14개, Scene 블록별 On/Off/No Change, Switch-Doubling, Auto-Engage, 헤드폰 3.5mm 출력, NAM A2 지원 [공식]
- 실험이 필요한 설정
  - 앰프·캐비닛 대체 모델 선택, 모든 파라미터 시작값, 딜레이 시간(638 ms), EXP 피치 하강 방식, 음량 목표값
- 미검증 기능·동작
  - 같은 Scene 재입력, Auto-Engage 우선순위, Doubling 전환 끊김, Global EQ의 헤드폰 적용, CC#21 ~ 26 순서, Flex Prime REST API 존재, .rig 파일 구조

---

## 15. 출처

| ID | 자료 | URL |
|---|---|---|
| S01 | [공식] HeadRush Flex Prime User Guide v5.2.0 | https://cdn.inmusicbrands.com/Software/SGEE/52/HeadRush%20Flex%20Prime%20-%20User%20Guide%20-%20v5.2.0.pdf |
| S02 | [공식] Flex Prime Firmware Update Instructions v5.2.0 | https://cdn.inmusicbrands.com/Software/SGEE/52/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.2.0.pdf |
| S03 | [공식] Flex Prime Firmware v4.1.0 안내 (HeadRush Remote) | https://cdn.inmusicbrands.com/Software/SGEE/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v4.1.0.pdf |
| S04 | [공식] HeadRush Prime 모델 목록 ("Inspired by") | https://www.headrushfx.com/jp/prime |
| S05 | [공식] HeadRush Effect and Control List | https://support.headrushfx.com/en/support/solutions/articles/69000801099-headrush-effect-and-control-list |
| S06 | [언론] Mixdown — HeadRush 5.2 펌웨어 | https://mixdownmag.com.au/news/new-firmware-update-from-headrush/ |
| S07 | [판매사] Sweetwater — HeadRush 5.1 (NAM A2) | https://www.sweetwater.com/sweetcare/articles/headrush-firmware-update-instructions/ |
| S08 | [공식] Yamaha THR30II/THR10II Reference Manual / THR30IIA 일본어 매뉴얼 | https://fi.yamaha.com/files/download/other_assets/7/1287107/THR30II_Wireless_reference_manual_En_F0.pdf · https://jp.yamaha.com/files/download/other_assets/7/1368287/THR30IIA_Wireless_reference_manual_Ja_F0.pdf |
| S09 | [1차] Total Guitar 2003년 12월호 Matt Bellamy 인터뷰 (재게시) | https://whenlifewasloud.blogspot.com/2026/04/muse-matt-bellamy-only-guitar-interview.html |
| S10 | [1차] Rich Costey Gearspace Q&A (2024) | https://gearspace.com/board/showthread.php?p=17263037 |
| S11 | [언론] Sound on Sound — Rich Costey: Recording Muse's Absolution (2003, S12·S13이 인용한 원문 — 본문 직접 대조는 미실시) | https://www.soundonsound.com/people/rich-costey-producer |
| S12 | [백과] Wikipedia — Hysteria (Muse song) | https://en.wikipedia.org/wiki/Hysteria_(Muse_song) |
| S13 | [언론] Mixdown — Gear Rundown: Muse Absolution | https://mixdownmag.com.au/features/gear-rundown-muses-absolution/ |
| S14 | [언론] Mixdown — Gear Rundown: Matt Bellamy | https://mixdownmag.com.au/features/columns/gear-rundown-matt-bellamy/ |
| S15 | [언론] Guitar World — Matt Bellamy's 10 greatest Muse guitar moments | https://www.guitarworld.com/features/matt-bellamys-10-greatest-muse-guitar-moments |
| S16 | [언론] Guitar World — Isle of Wight 2022 공연 | https://www.guitarworld.com/news/matt-bellamy-robot-glove |
| S17 | [출판 악보] Musicnotes — Hysteria Guitar TAB | https://www.musicnotes.com/sheetmusic/muse/hysteria/MN0114380 |
| S18 | [블로그] Guitar FX Depot — Matt Bellamy 리그 | https://guitarfxdepot.com/?p=100 |
| S19 | [언론] Guitar.com — Bellamy Axe-Fx 캡처 (2026) | https://guitar.com/news/gear-news/matt-bellamy-axe-fx-captures-chris-whitemyer/ |
| S20 | [커뮤니티] Equipboard — Muse Absolution 장비 | https://equipboard.com/albums/muse-absolution |
| S21 | [커뮤니티] Fractal Audio Forum — Muse bass tones | https://forum.fractalaudio.com/threads/muse-bass-tones.109557/post-1311144 |
| S22 | [제조사 블로그] Kuassa — Hysteria Tone Recreation | https://www.kuassa.com/?p=7991 |
| S23 | [커뮤니티] TONE3000 — Diezel VH4 캡처 | https://tone3000.com/tones/diezel-vh4-2001-18dbu-2793 · https://www.tone3000.com/tones/diezel-vh4-18dbu-57838 |
| S24 | [커뮤니티] GitHub d-led/guitar-modeler-mcp (구형 블록 프리셋·Rig 템플릿) | https://github.com/d-led/guitar-modeler-mcp |
| S25 | [커뮤니티] GitHub venyavekk-dev/headrush-core-toolkit (Core/Prime API 블록 목록) | https://github.com/venyavekk-dev/headrush-core-toolkit |
| S26 | [커뮤니티] Ultimate Guitar — Hysteria Live Tab | https://tabs.ultimate-guitar.com/tab/muse/hysteria-tabs-1495785 |
| S27 | [커뮤니티] chords-and-tabs — Hysteria 탭 | https://www.chords-and-tabs.net/song/name/muse-hysteria-24 |
| S28 | [언론] Guitar World — Matt Bellamy 기타 레슨 | https://guitarworld.com/lessons/matt-bellamy-muse-guitar-lessons |
