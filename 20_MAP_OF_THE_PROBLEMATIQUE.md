# 20_MAP_OF_THE_PROBLEMATIQUE — 특별 보고서 (v0.2.0)

- 문서 버전: v0.2.0 (2026-11-28)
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
| 튜닝 | Drop C — 6번 줄만 C (C A D G B E) | [커뮤니티 S52: 탭 여러 개 일치], 공식 악보로는 [확인불가] |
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

| 슬롯 | 블록 | 역할 | 시작값 [실험값] |
|---|---|---|---|
| 1 | Hybrid Synth | 신스 아르페지오 (방식 A) | Shape Saw, Setup Oct 1, DryVol 0, SynthVol 85, Filter 24dB, Cutoff 40, Reso 35, FiltDepth 55, FiltDec 3, FiltSus 20, Arp On·Up·1/16·Gate 60·Arp Oct "1 (AA'-BB')"·Sync BPM, Poly — 블록 프리셋 MOTP-ARP |
| 2 | Kill Seq | 리듬 옥타브 토글 (방식 B) | PattA Straight, ModPattA 1, ModPreset Toggle +12, Attack 5, Decay 60, Sync BPM, OnPluck Resync 1/16 — 블록 프리셋 MOTP-OCT |
| 3 | Para EQ | 저역 정리 (Drop C) | PRE-LOW, Freq1 60 Hz (C2 = 약 65 Hz 아래) |
| 4 | Wham | 즉흥 옥타브 업 (EXP A, Auto-Engage) | Mode + 1 Oct |
| 5 | Tri Fuzz (Big Muff 계열) | 찌그러짐 (Fuzz Factory 대체 근사) | Sustain 60 %, Tone 45 %, Volume 50 % |
| 6 | Octaves (Boss OC-2 계열) | 옥타브 아래 겹침 | OctaveA 60, OctaveB 0, Mix 40 |
| 7 | Amp: 82 LEAD 800 100W | 크런치 (퍼즈를 받는 앰프) | 게인 낮게 시작, Out Level 기준 |
| 8 | Cab: 4X12 GREEN 25W | 4x12 | Mic Dyn 57, On-Axis On |
| 9 | Flanger | 플랜징 | Sync Off, Rate 0.3, Depth 60, Feedback 40 |
| 10 | Tape Echo | 짧은 잔향 | Sync On, 1/8, Feedback 20, Mix 12, Tails On |
| 11 | AIR Reverb | 공간 | Room, Mix 10, Tails On |
| 12 | Para EQ | THR 보정 | ROOM-THR |

- Rig Tempo: Fixed 125 BPM → 딜레이 Sync가 따름 [공식: Rig Tempo 기능]
- Hybrid Synth ArpSync·Kill Seq Sync의 선택지는 Off / BPM / Beat [커뮤니티 S12] → "BPM"이 블록 자체 BPM 값(ArpBPM·BPMManual)을 쓰는지 Rig Tempo를 따르는지 [확인불가] → 지금은 블록 BPM 값도 125로 맞춰 둠, M-02에서 "Beat"도 시험 [추론]
- Hybrid Synth가 1번 슬롯 → 이후 모든 블록이 신스 출력을 처리 (B1에서 신스 → 퍼즈 = "찌그러진 신스")

## 5. Scene

| 블록 | A1 SYNTH-ARP | A2 OCT-SEQ | A3 RIFF | B1 FUZZ-SYNTH |
|---|---|---|---|---|
| Hybrid Synth | O | X | X | O |
| Kill Seq | X | O | X | X |
| PRE-LOW | O | O | O | O |
| Wham (EXP A) | X | X | X | X |
| Tri Fuzz | X | O | O | O |
| Octaves | X | X | O | X |
| Amp / Cab | O | O | O | O |
| Flanger | X | X | X | O |
| Tape Echo | O | X | X | O |
| AIR Reverb | O | O | O | O |
| ROOM-THR | O | O | O | O |
| 목표 음량 | 0 dB | 0 dB | +1 dB | 0 dB |

- 곡 구간과 Scene 대응은 원곡 청취로 정함 (구간별 악기 구성 [확인불가])
- 익스프레션: Auto-Engage, A = Wham > Pitch (Off Pos Toe Up, Off Delay 200 ms)

## 6. 튜닝 선택

| 방법 | 장점 | 단점 |
|---|---|---|
| ① 실제 Drop C (6번 줄 E → C, 4반음) | 원곡 운지 그대로 | 줄 장력이 크게 낮아짐 → 버징·인토네이션 틀어짐, 6번 줄 부밍(04 문서) 악화 가능 → 굵은 6번 줄로 교체 검토 [추론] |
| ② Drop D 유지, C 루트는 5번 줄 3프렛 | 줄 교체 불필요, Assassin(Drop D)과 같은 튜닝 | 6번 줄 개방 C의 울림 없음 |
| ③ 표준 튜닝 + Octaves로 저음 보강 | 튜닝 변경 없음 | 가장 먼 근사 |

- 권장 [추론]: Assassin과 같은 날 연주하면 ② (Drop D 공유), 이 곡만 깊게 연습하면 ①
- Drop Tune 블록은 모든 줄을 함께 내리므로 6번 줄만 내리는 용도로 쓸 수 없음 [추론, 19 문서 4.2와 같음]

## 7. 한계

- 원곡은 아날로그 모듈러 신스 3대 + 피치 시프터 2대 → Flex Prime 블록 1~2개로는 같은 소리 불가
- Hybrid Synth의 화음 추적은 빠른 16분음표 연주에서 지연·오음 가능 [실기확인]
- Matt의 라이브 장비 구성(와미를 어떤 장비로 프로그램했는지) 세부 [확인불가]

## 8. 검증 항목

| ID | 항목 | 상태 |
|---|---|---|
| M-01 | CPU ≤ 85 % (안전 여유값 [추론], Hybrid Synth + Kill Seq + 피치 2개) | HARDWARE TEST REQUIRED |
| M-02 | Hybrid Synth ArpSync·Kill Seq Sync: "BPM"과 "Beat" 각각 Rig Tempo를 따르는지, 블록 BPM 값(ArpBPM·BPMManual)과의 관계 | HARDWARE TEST REQUIRED |
| M-03 | Kill Seq 패턴·ModPreset의 실제 리듬, OnPluck 동작 | HARDWARE TEST REQUIRED |
| M-04 | 화음 추적 지연 (3화음, 파워코드) | HARDWARE TEST REQUIRED |
| M-05 | Drop C 인토네이션·6번 줄 부밍 (04 문서 E01~E05 재실행) | HARDWARE TEST REQUIRED |
