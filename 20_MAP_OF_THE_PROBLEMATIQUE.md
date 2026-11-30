# 20_MAP_OF_THE_PROBLEMATIQUE — 특별 보고서 (v0.3.0)

- 문서 버전: v0.2.0 (2026-11-28), v0.3.0 개정 (R23: 튜닝 표기, 외부 MIDI·아이폰 실험 설계, 계산값 표기)
- 대상: Muse「Map of the Problematique」(2006, Black Holes and Revelations)
- 사용자 합주 목록에는 없음 — 원래 요구서의 특별 보고서 항목
- 설계 파일: rigs/MOTP.rigdesign.json (정적 검사 통과, 소리는 HARDWARE TEST REQUIRED)
- **모든 값은 [실험값]**

## 1. 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 발매 | 2006 앨범 수록, 2007-06-18 싱글 | [백과 S50] |
| 키·박자·템포 | C 단조, 4/4, 125 BPM | [백과 S50], 125 BPM은 음원 분석 사이트도 일치 [제3자 S50] |
| 곡 성격 | 신스·디스토션·플랜징·옥타브 이동을 많이 쓴 일렉트로닉 록 | [백과 S50] |
| 리프 화음 | Cm – E♭ – A♭ – Fm, 리프에 도미넌트 화음 없음 | [커뮤니티 S51: MuseWiki, Faber 악보 인용] |
| 튜닝 | **6번 현만 C로 내리는 특수 튜닝** (C A D G B E) — 탭 사이트 표기는 "Drop C"지만 일반적인 Drop C(C G C F A D, 전체 한 음 내림 + 6번 현 한 음 더)와 다름 | [커뮤니티 S52: 탭 여러 개 일치], 공식 악보로는 [확인불가] |
| 곡의 출발 | 키보드로 작곡·데모 → 기타로 옮김 → 도입부 기타가 찌그러진 신스처럼 들림 | [언론 S53: Total Guitar] |
| 베이시스트 설명 | Chris Wolstenholme: 합주 중 키보드 소리에서 시작, 신스 소리를 기타로 재현하기로 하고 기타 하나를 게이트가 걸린 여러 피치 시프터에 통과 | [커뮤니티 S51: Rip It Up 2007 인터뷰 전재] |
| 녹음 방식 | 기타 신호를 셋으로 나눠 ARP 2600·Korg MS-20·EMS Synthi에 보내고, 그중 둘은 피치 시프터(한 대는 옥타브 위, 한 대는 옥타브 아래)로 | [언론 S53: Total Guitar, Guitar World 같은 내용] |
| 프로듀서 설명 | Rich Costey: "세 대의 모듈러 신스가 서로 다른 때에 열리는" 구조, 기타를 아르페지에이터처럼 동작하게 만드는 데 이틀 | [언론 S53] |
| 프로듀서 메모 | Costey의 기타 음색 세션 노트는 Matt가 JP-8000으로 치던 패치를 바탕으로 했고, 만드는 데 약 3일 | [커뮤니티 S51: Costey Instagram 2026-07-06 인용] |
| 와미 프로그램 | 기사: 이 곡이 Matt가 와미 페달을 처음 쓴 곡 / Matt: "Map"에서는 파워코드를 치고, 와미가 옥타브를 바꾸도록 프로그램을 보내 일정한 리듬으로 켜고 끔 | [언론 S54: Premier Guitar 2022] |
| 기타 이펙트 재현 강좌 | 피치 페달(−1옥타브·+1옥타브)을 16분음표 시퀀서로 움직이고, 볼륨 게이트로 끊어 연주 | [언론 S55: Computer Music 2009] |

## 2. 원곡 소리의 핵심 요소 [추론]

| 요소 | 원곡 | Flex Prime 대응 |
|---|---|---|
| 16분음표 아르페지오 | 신스로 바뀐 기타 + 리듬 프로그램 | Hybrid Synth 아르페지에이터 / Kill Seq |
| 필터가 열리고 닫힘 | 모듈러 신스 3대의 필터 | Hybrid Synth 필터 엔벨로프 (FiltDepth·FiltDec) |
| 옥타브 위·아래 겹침 | 피치 시프터 2대 | Hybrid Synth Setup "Oct 1", Octaves(아래), Kill Seq Toggle +12(위) |
| 찌그러짐·플랜징 | 디스토션, 플랜저 | Tri Fuzz, Flanger |

## 3. 재현 전략 두 가지

| 방식 | 블록 | 원곡과의 관계 | 장점 | 단점 |
|---|---|---|---|---|
| A. 신스 아르페지에이터 | Hybrid Synth (Arp On, 1/16, Up, Arp Oct 1, Sync BPM) | 녹음 방식(기타 → 신스)에 가까움 | 화음만 잡으면 아르페지오가 자동으로 나옴 | 폴리 음정 추적 지연·오인식 가능, 피킹 뉘앙스가 줄어듦 [실기확인] |
| B. 리듬 옥타브 토글 | Kill Seq (ModPreset Toggle +12, Pattern Straight, Sync BPM) + Tri Fuzz | Matt가 설명한 방식(파워코드 + 리듬 프로그램된 와미 옥타브 전환)에 가까움 [언론 S54] | 기타 소리가 살아 있음, 파워코드만으로 연주 가능 | 패턴 이름의 실제 리듬이 문서에 없음 → 패턴 고르기 실험 필요 [실기확인] |

- 아르페지에이터는 Hybrid Synth·DB-33 Organ·Electric Piano 블록에 펌웨어 4.0.0에서 추가 [공식 S04]
- Kill Seq·Splicer(Rhythmic 분류)도 4.0.0에서 추가 [공식 S04]
- Kill Seq의 ModPreset 목록(Toggle +12, Slide +12, Bend +1·+2 등)·패턴 이름은 커뮤니티 파라미터 덤프 기준 [커뮤니티 S12] → 화면 이름 [실기확인]

## 4. Rig「MOTP」 (Straight 경로, 12블록)

<!-- BEGIN GENERATED rig:MOTP:blocks -->
- 원천: `rigs/MOTP.rigdesign.json` (12 블록, 경로 Straight, 스위치 On Release) — 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기 — 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Hybrid Synth (HeadRush® Original) | Scene | 신스 아르페지오 (방식 A) | 프리셋 MOTP-ARP |
| 2 | Kill Seq (HeadRush® Original) | Scene | 리듬 옥타브 토글 (방식 B) | 프리셋 MOTP-OCT |
| 3 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 (6번 현 C 튜닝) | 프리셋 PRE-LOW-60 |
| 4 | Wham (Digitech® Whammy (Classic)) | Auto-Engage (EXP A) | 즉흥 옥타브 업 (EXP A, Auto-Engage) | Mode + 1 Oct |
| 5 | Tri Fuzz (EHX® Big Muff Pi) | Scene | 찌그러짐 (Fuzz Factory 대체 근사) | Sustain 60, Tone 45, Volume 50 |
| 6 | Octaves (Boss® OC-2 Octave) | Scene | 옥타브 아래 겹침 | OctaveA 60, OctaveB 0, Mix 40 |
| 7 | Amp: 82 LEAD 800 100W (Marshall® JCM800 (Normal)) | Scene | 크런치 (퍼즈를 받는 앰프) | Gain 30, Out Level 기본값 |
| 8 | Cab: 4X12 GREEN 25W | Scene | 4x12 | OnAxis On, Mic DYN 57 |
| 9 | Flanger (Avid® Eleven Rack Flanger) | Scene | 플랜징 | Sync Off, Rate 0.3, Depth 60, Feedback 40 |
| 10 | Tape Echo (Maestro® Echoplex EP-3) | Scene | 짧은 잔향 | Sync On, Delay_Synced 1/8, Feedback 20, Mix 12, Tails On |
| 11 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 | Mode Room, Mix 10, Tails On |
| 12 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:MOTP:blocks -->

- Rig Tempo: Fixed 125 BPM → 딜레이 Sync가 따름 [공식: Rig Tempo 기능]
- Hybrid Synth ArpSync·Kill Seq Sync의 선택지는 Off / BPM / Beat [커뮤니티 S12] → "BPM"이 블록 자체 BPM 값(ArpBPM·BPMManual)을 쓰는지 Rig Tempo를 따르는지 [확인불가] → 지금은 블록 BPM 값도 125로 맞춰 둠, M-02에서 "Beat"도 시험 [추론]
- Hybrid Synth가 1번 슬롯 → 이후 모든 블록이 신스 출력을 처리 (B1에서 신스 → 퍼즈 = "찌그러진 신스")

## 5. Scene

<!-- BEGIN GENERATED rig:MOTP:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 SYNTH-ARP** (R5) · 스위치 On Release

| 블록 | A1 SYNTH-ARP | A2 OCT-SEQ | A3 RIFF | B1 FUZZ-SYNTH |
|---|---|---|---|---|
| 1 Hybrid Synth MOTP-ARP | O | X | X | O |
| 2 Kill Seq MOTP-OCT | X | O | X | X |
| 3 Para EQ PRE-LOW-60 | O | O | O | O |
| 4 Wham (Auto) | X | X | X | X |
| 5 Tri Fuzz | X | O | O | O |
| 6 Octaves | X | X | O | X |
| 7 Amp | O | O | O | O |
| 8 Cab | O | O | O | O |
| 9 Flanger | X | X | X | O |
| 10 Tape Echo | O | X | X | O |
| 11 AIR Reverb | O | O | O | O |
| 12 Para EQ ROOM-THR | O | O | O | O |
| 목표 음량 (A1 SYNTH-ARP 대비, 목표값) | 0 dB | 0 dB | +1 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:MOTP:scenes -->

- 곡 구간과 Scene 대응은 원곡 청취로 정함 (구간별 악기 구성 [확인불가])

## 5.1 구간·연주 (배치 [추론])

<!-- BEGIN GENERATED perform:MOTP -->
- 원천: `data/songs.json` perform — 웹 매뉴얼 Rig 화면 "구간"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)
- C단조 · ♩ = 125 · 4/4 — 출처: 키 C단조·125 BPM·리프 화음 Cm–E♭–A♭–Fm: 20 문서 1장 — 구간별 악기 구성은 [확인불가] → 아래 배치는 [추론] · 2026-11-30 재조사: 키 C단조·125·리프 화음 일치 · 튜닝: 탭 대부분 6번 줄만 C (C A D G B E) [커뮤니티, 낮음] · 벌스 뒤 프리코러스('I can't get it right') 있음 추정 · 원곡 리프는 피치 시프트·신스 겹침이라 파워 코드만으로는 다름

| 순서 | 구간 | 스위치 → Scene | 코드 | 연주 · 픽업 · 페달 |
|---|---|---|---|---|
| 1 | 인트로 | Rig 불러온 상태 그대로 → A1 SYNTH-ARP | Cm E♭ A♭ Fm | 화음을 잡고 유지 → Hybrid Synth가 16분 아르페지오 (오른손은 거의 쉼) · 픽업 브릿지 [추론] |
| 2 | 리프 | FS3 → A3 RIFF | Cm E♭ A♭ Fm | Tri Fuzz + Flanger 파워코드, 16분 다운 피킹 · 픽업 브릿지 [추론] |
| 3 | 벌스 | FS2 → A2 OCT-SEQ | — | 파워코드를 박자에 맞춰 · Kill Seq가 옥타브를 토글 (Matt가 설명한 방식 [언론 S54]) · 픽업 브릿지 [추론] |
| 4 | 후렴 | FS3 → A3 RIFF | — | 리프와 같은 Scene, 코드를 길게 · 픽업 브릿지 [추론] |
| 5 | 신스 + 퍼즈 | FS2 길게 → Bank B, FS1 → B1 FUZZ-SYNTH | — | 신스 아르페지오에 퍼즈를 더한 구간 · 픽업 브릿지 [추론] |
| 6 | 엔딩 | FS2 길게 → Bank A, FS1 → A1 SYNTH-ARP | Cm E♭ A♭ Fm | 처음 아르페지오로 돌아가 마무리 · 픽업 브릿지 [추론] |
<!-- END GENERATED perform:MOTP -->

- 익스프레션: Auto-Engage, A = Wham > Pitch (Off Pos Toe Up, Off Delay 200 ms)

## 6. 튜닝 선택

| 방법 | 장점 | 단점 |
|---|---|---|
| ① 6번 현만 C (E → C, 4반음 내림, 나머지 표준) | 원곡 운지 그대로 | 줄 장력이 크게 낮아짐 → 버징·인토네이션 틀어짐, 6번 줄 부밍(04 문서) 악화 가능 → 굵은 6번 줄로 교체 검토 [추론] |
| ② Drop D 유지, C 루트는 5번 줄 3프렛 | 줄 교체 불필요, Assassin(Drop D)과 같은 튜닝 | 6번 줄 개방 C의 울림 없음 |
| ③ 표준 튜닝 + Octaves로 저음 보강 | 튜닝 변경 없음 | 가장 먼 근사 |

- 권장 [추론]: Assassin과 같은 날 연주하면 ② (Drop D 공유), 이 곡만 깊게 연습하면 ①
- Drop Tune 블록은 모든 줄을 함께 내리므로 6번 줄만 내리는 용도로 쓸 수 없음 [추론, 19 문서 4.2와 같음]

## 7. 한계

- 원곡은 아날로그 모듈러 신스 3대 + 피치 시프터 2대 → Flex Prime 블록 1~2개로는 같은 소리 불가
- Hybrid Synth의 화음 추적은 빠른 16분음표 연주에서 지연·오음 가능 [실기확인]
- Matt의 라이브 장비 구성(와미를 어떤 장비로 프로그램했는지) 세부 [확인불가]

## 7.1 외부 MIDI 재현 실험 설계 (구매 전 계획, 전부 미실시)

- 순서 원칙: 외부 장비를 사지 않고 **내장 근사(방식 A·B)를 먼저 검사**(M-01~M-05) → 부족한 점이 확인될 때만 외부 MIDI 검토
- 원곡의 독립적인 옥타브 게이팅(피치 시프터 2대 + 프로그램)과 내장 근사는 같은 것이 아님 [추론]
- 16분음표 125 BPM = 120 ms (60000 ÷ 125 ÷ 4)는 **계산상 목표**이며 원곡 패턴 채보나 검증된 제어 데이터가 아님

| 단계 | 실험 | 방법 | 판정·기록 | 근거 |
|---|---|---|---|---|
| X1 | 제어 경로 확인 | 외부 MIDI로 바꿀 수 있는 것은 익스프레션에 할당한 파라미터뿐(CC#1 내장 페달, CC#2 외장 페달) — 블록 파라미터 직접 CC 표는 없음 | Wham/Kill Seq Pedal을 EXP에 할당 → CC#1로 움직이는지 | [공식 표 기반 추론, 07 문서 8장] |
| X2 | 페달 범위 | CC 값 0~127 ↔ Range % 대응, 최소·최대·역방향 | 값 3~4개 보내고 화면 값 기록 | H-10 |
| X3 | 동기 | MIDI Clock 수신 시 Rig Tempo·Kill Seq Sync(BPM/Beat) 반응 | Receive MIDI Clock On/Off 비교 | M-02, [공식: 클럭 수신만] |
| X4 | 시작·정지·재동기화 | 클럭 Start/Stop, 곡 중간 재시작 시 패턴 위치 | 영상 기록 (박과 패턴 정렬) | [실기확인] |
| X5 | 전환 지연·글리치 | 16분음표 간격(125 BPM ≈ 120 ms)으로 옥타브 전환 CC를 보낼 때 지연·잡음 | 녹음 후 파형 비교 (가능하면) | [실기확인] |
| X6 | 아이폰 → Flex MIDI 하드웨어 | 아이폰 앱이 MIDI를 보내는 실제 연결: ① USB-C(라이트닝) → USB-MIDI 클래스 컴플라이언트 경로를 Flex USB-B에 연결 가능한지 ② BLE MIDI 어댑터 + 3.5 mm TRS Type A | 연결 성공 여부, 지연 체감 | [공식: USB-MIDI 클래스 컴플라이언트, MIDI 3.5 mm Type A] / 아이폰 쪽 [확인불가] |

- 전원·케이블·어댑터 구매는 X1~X3을 내장 페달로 먼저 확인한 뒤 결정 (17 문서 5장)
- 결과는 웹 매뉴얼 진단 탭 M 항목과 이 표의 단계 번호로 기록

## 8. 검증 항목

<!-- BEGIN GENERATED checks:M -->
- 원천: `data/checks.json` 그룹 M — 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 상태 |
|---|---|---|
| M-01 | CPU ≤ 85 % (안전 여유값 [추론], Hybrid Synth + Kill Seq + 피치 2개) | HARDWARE TEST REQUIRED |
| M-02 | Hybrid Synth ArpSync·Kill Seq Sync: "BPM"과 "Beat" 각각 Rig Tempo를 따르는지, 블록 BPM 값(ArpBPM·BPMManual)과의 관계 | HARDWARE TEST REQUIRED |
| M-03 | Kill Seq 패턴·ModPreset의 실제 리듬, OnPluck 동작 | HARDWARE TEST REQUIRED |
| M-04 | 화음 추적 지연 (3화음, 파워코드) | HARDWARE TEST REQUIRED |
| M-05 | Drop C 인토네이션·6번 줄 부밍 (04 문서 E01~E05 재실행) | HARDWARE TEST REQUIRED |
<!-- END GENERATED checks:M -->
