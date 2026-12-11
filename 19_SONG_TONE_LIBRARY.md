# 19_SONG_TONE_LIBRARY: 합주곡 음색 라이브러리 (v0.2.0)

- 문서 버전: v0.2.0 (2026-11-28), v0.21.1 개정 (2026-12-08, YOU·annie. 원곡 분리 음원 측정: 2.5·3.6 목표 음색, annie. 구간·화음 다시), v0.21.0 개정 (2026-12-08, Lemon을 두 기타 편곡의 리드 파트로: Bank A만, 코드·구간을 분리 음원으로 다시, 1.7 목표 음색), v0.18.0 개정 (2026-12-07, Lemon B2 현악 패드: 앰프·캐비넷 끔, 1.5 · YOU 기기 보고: 앰프 Gain, 2.3), v0.3.0 개정 (Rig·Scene·프리셋 표를 rigs/·data/에서 생성, LEMON-DT 앰프 시작값 정정), v0.3.1 개정 (2026-11-29, 곡마다 구간·연주 표, 곡 정보 보강·정정, Hysteria 상세 문서 통합)
- 사용자 역할: 밴드에서 **메인·리드 기타**, Lemon은 두 기타 편곡의 리드 파트(현악 선율 포함, 1.5)
- 수록: 米津玄師「Lemon」, Lacuna(라쿠나)「YOU」, wave to earth「annie.」, Muse「Assassin」, Muse「Hysteria」(5장, 이전 테스트 문서 통합), Map of the Problematique는 20 문서
- 원래 지시의 19_MUSE_TONE_LIBRARY를 합주 범위 확대에 맞춰 이 파일로 통합 (Muse 곡 포함)
- 기타: 사용자 Cort MBC-1 초기형 = 브릿지 험버커 + **넥 싱글코일**, 트레몰로 암 없음 (04 문서)
- 출력: THR-II 방식 A(PHONES → AUX) 기준, 합주실은 05 문서 4장
- **모든 값은 [실험값], 모든 Rig는 HARDWARE TEST REQUIRED**
- 공통 규칙: 15 문서 R1~R8 (모든 Scene에서 블록 On/Off 명시)
- 설계 파일: rigs/*.rigdesign.json (블록·Scene·익스프레션 할당 포함) → `tools/validate_rigdesign.py`로 검사

---

- v0.3.0: 블록·Scene 표는 rigs/*.rigdesign.json, 프리셋 표는 data/presets.json, 음량 목표는 data/songs.json에서 생성, 표 안의 값을 직접 고치지 말 것
- 시작값과 음색 검증을 분리: 표의 값은 모두 실기 전 시작값 [실험값], 원곡에 맞는지는 S-09(청취)·S-03(전환)으로 따로 판정
- v0.3.1: 곡마다 **구간·연주** 표(구간 → 누를 스위치 → Scene, 코드, 연주법·픽업·페달)를 `data/songs.json` perform에서 생성, 웹 매뉴얼 연주 화면과 같은 원천
  - 스위치 칸은 Rig의 풋스위치 설정(On Release, FS2 길게 = Bank A/B)에서 자동 계산, Bank를 바꿀 수 없는 설정이면 빌드 오류
  - 코드·키·템포는 출처를 적은 것만 사실, 구간 순서·Scene 배치·연주법은 [추론] → 원곡을 들으며 웹의 구간 화면에서 고침
  - 픽업 표기: MBC-1 3단 셀렉터 기준 넥(싱글) / 중간 / 브릿지(험버커) (04 문서)

## 0. 공통 블록 프리셋 (한 번 만들어 모든 Rig에서 불러옴)

<!-- BEGIN GENERATED presets -->
- 원천: `data/presets.json`, 같은 이름은 모든 Rig에서 같은 값 (검사기 E-PRESET-VALUE), 값이 다르면 변형 이름(PRE-LOW-70 등)

| 프리셋 이름 | 블록 | 설정 [실험값] | 용도 | 쓰는 Rig |
|---|---|---|---|---|
| PRE-LOW | Para EQ | Band1 12dB 형식 75 Hz, Band2(Peak 고정) 140 Hz −3 dB Q 1.0, 나머지 0 (Type1 12dB, Freq1 75, Freq2 140, Gain2 -3, Q2 1) | 앰프 앞 저역 정리 (10 문서 3.1), 표준 튜닝 | CORE-ALT-LITE, CORE-ALT-LITE-6, LEMON, LEMON-DT, MASTER-D, YOU |
| PRE-LOW-70 | Para EQ | PRE-LOW와 같고 Freq1만 70 Hz (Type1 12dB, Freq1 70, Freq2 140, Gain2 -3, Q2 1) | 클린 위주 곡 (ANNIE) | ANNIE |
| PRE-LOW-68 | Para EQ | PRE-LOW와 같고 Freq1만 68 Hz (Type1 12dB, Freq1 68, Freq2 140, Gain2 -3, Q2 1) | Drop D (6번 현 D2 ≈ 73 Hz) | ASSASSIN |
| PRE-LOW-60 | Para EQ | PRE-LOW와 같고 Freq1만 60 Hz (Type1 12dB, Freq1 60, Freq2 140, Gain2 -3, Q2 1) | 6번 현 C (C2 ≈ 65 Hz) 튜닝 | MOTP |
| ROOM-THR | Para EQ | Band1 12dB 형식 65 Hz, Band2는 스윕 결과로 결정: Band2(Freq2·Gain2) = 10 문서 3.4 스윕 결과 −3 dB, 측정 전에는 0 (Type1 12dB, Freq1 65) | THR-II·방 보정, 모든 Rig 마지막 슬롯 | ANNIE, ASSASSIN, CORE-ALT-LITE, CORE-ALT-LITE-6, HYSTERIA, LEMON, LEMON-DT, MASTER-D, MOTP, YOU |
| ROOM-FLAT | Para EQ | 모든 Gain 0, Band1 12dB 형식 40 Hz (Type1 12dB, Freq1 40) | 합주실·PA (ROOM-THR와 교체) | — |
| LEAD+3 | Graphic EQ | MidGain +2.0, HiMidGain +1.5, Gain +3.0 dB (MidGain 2, HiMidGain 1.5, Gain 3) | 솔로 음량 목표 +3 dB (최종 체감 +3 dB를 보장하지 않음 · 실측으로 조정) | ASSASSIN, CORE-ALT-LITE, CORE-ALT-LITE-6, HYSTERIA, MASTER-D, YOU |
| COMP-ROSS | Gray Comp | Sustain 40, Level 50에서 시작 → 켜고 끈 음량이 같아지게 Level 조정 (Sustain 40, Level 50) | 상시 컴프 (Ross Compressor 계열 [공식 S07]) | CORE-ALT-LITE, CORE-ALT-LITE-6, LEMON, LEMON-DT, MASTER-D, YOU |
| STR-PAD | Hybrid Synth | 현악 패드 (Octave +/-0, Setup Detune 1, Shape Super Saw 1, Noise 0, Attack 55, Release 60, DryVol 0, SynthVol 80, VolTrack 60, MaxNoteVol 100, Stereo On, FilterMode 12dB, Highpass 150, Cutoff 45, Reso 10, Keytrack 50, Amptrack 30, FiltAtt 2, FiltDec 5, FiltSus 70, FiltRel 50, FiltDepth 25, ArpOn Off, PPTMono Poly, PPTRange Normal) | 쓰는 Rig 없음 (v0.21.0에 LEMON에서 뺌: 리드가 현악 선율을 맡는 편곡) · 현악 패드 시험용 | — |
| STR-BOW | Autoswell | 어택을 지워 활로 켜는 느낌 (Threshold 30, Attack 350, Mode Slow) | 쓰는 Rig 없음 (v0.21.0에 LEMON에서 뺌: Attack 350 ms가 87 BPM 8분음표 345 ms와 같아 빠른 선율에 맞지 않음) · 느린 선율 시험용 | — |
| STR-HALL | Eleven Reverb | 현악 전용 홀 (Mode Concert Hall, Decay 55, Tone 45, Pre-Delay 30, Mix 25, Tails On) | LEMON A2·A3 현악 선율·솔로, CPU가 모자라면 가장 먼저 삭제 | LEMON, LEMON-DT |
| MOTP-ARP | Hybrid Synth | 신스 아르페지오 (방식 A) (Octave +/-0, Setup Oct 1, Shape Saw, Noise 0, Attack 0, Release 20, DryVol 0, SynthVol 85, VolTrack 50, MaxNoteVol 100, Stereo On, FilterMode 24dB, Highpass 80, Cutoff 40, Reso 35, Keytrack 50, Amptrack 40, FiltAtt 0, FiltDec 3, FiltSus 20, FiltRel 2, FiltDepth 55, ArpOn On, ArpMode Up, ArpRate 1/16, ArpGate 60, ArpSwing 0, ArpOct 1 (AA'-BB'), ArpSync BPM, ArpBPM 125, ArpRetrigger Resync 1/16, PPTMono Poly, PPTRange Normal) | MOTP A1 | MOTP |
| MOTP-OCT | Kill Seq | 리듬 옥타브 토글 Toggle +12 (방식 B) (PattA Straight, SpeedA x 1, ModPattA 1, ModPreset Toggle +12, Attack 5, Decay 60, Sync BPM, BPMManual 125, OnPluck Resync 1/16) | MOTP A2 | MOTP |
<!-- END GENERATED presets -->

- 블록 프리셋 저장: 블록 설정 화면 Save → Save New Preset [공식]

---

## 1. 米津玄師「Lemon」(2018)

### 1.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 템포·박자 | 87 BPM, 4/4, 16분음표 셔플 느낌 | [커뮤니티 S41: 코드 사이트], 반주 음원 판매처도 87 BPM [S41], 구간 분석 4곳 모두 87 BPM 4/4 [커뮤니티 S90: Hooktheory] |
| 조성 | B장조 (사이트 표기 Cb), 관계 단조 G#m: **브리지만 A♭장조** | [커뮤니티 S41], 브리지 [커뮤니티 S90], UG 코드 목록에도 Fm·D♭·E♭·A♭ [커뮤니티 S99] |
| 구간별 화음 | 벌스 vi–V–IV–I–IV (G#m F# E B E), 프리코러스 ii–vi–V–I–ii (C#m G#m F# B C#m), 후렴 IV–I–V–vi–IV (E B F# G#m E), 브리지 A♭장조 vi–IV–V–I–IV (Fm D♭ E♭ A♭ D♭) | [커뮤니티 S90: Hooktheory] |
| 편곡·현악 | 편곡 米津玄師, 현악 편곡 室屋光一郎, 현악 연주 室屋光一郎ストリングス | [음원 서비스 크레딧 S91: Shazam] |
| 기타 구성 | 반주 음원 판매처 트랙 목록에 Electric Guitar 1 (L/R), Electric Guitar 2 (L/R) → 일렉 2파트가 좌우로 녹음된 것으로 보임 | [제3자 S41] |
| 연주자 | 기타 米津玄師 본인 (크레딧 Vocals, Guitar), 피아노 伊澤一葉, 드럼 堀正輝, 베이스 須藤優: 기타 장비는 확인 못 함 | [S91], 장비 [확인불가] |
| 실제 튜닝 | 표준 튜닝으로 연주 가능, 코드 사이트는 "반음 내림 튜닝 + 한 칸 올린 코드 모양"을 쉬운 방법으로 안내 | [커뮤니티 S41] |

### 1.2 튜닝 선택

| 방법 | 내용 | 장점 | 단점 |
|---|---|---|---|
| ① 표준 튜닝 | B장조 코드 그대로 (바레 코드 많음) | 지연·음질 저하 없음 | 운지 난도 |
| ② 가상 반음 내림 (쓰지 않음) | Drop Tune: Mode = Down 1, Mix 100, Legacy = Refined → C장조 코드 모양으로 연주 | 운지 쉬움, 줄 감기 불필요 | 모든 소리가 피치 변환을 거쳐 벌스·후렴 코드까지 신스처럼 들림 [실기확인 사용자, v0.19.0], 처리 지연, 합주 전 튜닝 혼동 |
| ③ 실제 반음 내림 | 기타를 Eb 튜닝 | 음질 최상 | 다른 곡과 같은 기타로 쓰기 불편 |

- 권장 (v0.21.0): ③ 기타를 Eb로 맞추고 Rig「LEMON」. 두 기타 탭 v0.3.6의 프렛이 Eb 기준이고, 코드 손 모양은 웹 연주 화면의 LEMON-DT 열 · 표준 튜닝으로 치려면 탭을 B장조 모양으로 다시 짜야 함
- v0.20.2까지 권장: ① 표준 튜닝 + LEMON (탭이 없던 때)
- v0.19.0: 예전 권장(②로 시작)을 바꿈. 사용자가 LEMON-DT를 기기에 넣었더니 벌스·후렴이 모두 신디사이저 소리처럼 들렸음 (2026.12.7.)

### 1.3 Rig「LEMON」 (Straight 경로, 12블록)

<!-- BEGIN GENERATED rig:LEMON:blocks -->
- 원천: `rigs/LEMON.rigdesign.json` (12 블록, 경로 Straight, 스위치 On Release), 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Drop Tune (Digitech® Drop) | Scene | 가상 반음 내림 (변형 Rig "LEMON-DT"만 사용) | Mode Down 1, Mix 100, Level 0, Legacy Refined |
| 2 | Gray Comp (Ross® Compressor) | Scene | 아르페지오 균일화, 현악 선율 서스테인 | 프리셋 COMP-ROSS |
| 3 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW |
| 6 | K Drive (Klon® Centaur) | Scene | A2·A3 현악 선율·솔로: 가벼운 드라이브로 음을 길게 (리드 톤) | Drive 30, Tone 55, Level 60 |
| 7 | Amp: 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | Scene | 맑은 클린 (A2·A3는 K Drive가 살짝 밀어 줌) | Gain 35, Bass 40, Treble 60, Out Level 기본값 |
| 8 | Cab: 1X12 BLACK PANEL LUX | Scene | 1x12 오픈 계열 | OnAxis Off, Mic DYN 57 |
| 9 | Stereo Doubler (Stereo Doubler (HeadRush® Original)) | Scene | A2·A3: 현악처럼 좌우로 넓게 (원곡 현악 좌우 상관 0.4) | Intensity 50, Width 70, Output Gain −1 dB (Advanced) |
| 10 | Volume (HeadRush® Original) | Scene | 볼륨 페달 (EXP A) · 딜레이·리버브 앞이라 스웰 때 잔향 유지 | 기본값 |
| 11 | Tape Echo (Maestro® Echoplex EP-3) | Scene | A2·A3 현악 선율 잔향 (1/8 = 345 ms) | Sync On, Delay_Synced 1/8, Feedback 20, Mix 12, Tails On |
| 12 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | A1 기본 공간 · A3는 홀과 함께 (악기가 빠지는 브리지 솔로) | Mode Room, Mix 15, Tails On |
| 13 | Eleven Reverb (Avid® Reverb One (Eleven Rack)) | Scene | A2·A3 현악 홀 · CPU가 모자라면 가장 먼저 삭제 | 프리셋 STR-HALL |
| 14 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:LEMON:blocks -->

### 1.4 Scene (Bank A만: 리드 파트)

<!-- BEGIN GENERATED rig:LEMON:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 ARP** (R5) · 스위치 On Release

| 블록 | A1 ARP | A2 LEAD | A3 SOLO |
|---|---|---|---|
| 1 Drop Tune | X | X | X |
| 2 Gray Comp COMP-ROSS | O | O | O |
| 3 Para EQ PRE-LOW | O | O | O |
| 6 K Drive | X | O | O |
| 7 Amp | O | O | O |
| 8 Cab | O | O | O |
| 9 Stereo Doubler | X | O | O |
| 10 Volume | O | O | O |
| 11 Tape Echo | X | O | O |
| 12 AIR Reverb | O | X | O |
| 13 Eleven Reverb STR-HALL | X | O | O |
| 14 Para EQ ROOM-THR | O | O | O |
| 목표 음량 (A1 ARP 대비, 목표값) | 0 dB | +1 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:LEMON:scenes -->

- v0.21.0: 두 기타 편곡(탭 v0.3.6)에 맞춰 Scene을 다시 짬 · 사용자는 리드: A1 고음 아르페지오, A2 현악 선율, A3 브리지 솔로 · 리듬 기타가 피아노 코드와 후렴 드라이브를 맡음
  - 뺀 것: Bank B 현악 Scene 3개, Hybrid Synth(현악 패드), Autoswell(바이올린 어택 제거) · 패드는 맡는 사람이 없고, Autoswell Attack 350 ms는 87 BPM 8분음표(345 ms)와 같아 8분·16분 선율에서는 음이 커지기 전에 다음 음이 옴
  - K Drive는 리드 현악 선율의 가벼운 드라이브로 씀: 원곡 후렴의 강한 코드 스트로크는 리듬 기타 몫
  - A1은 v0.20.2까지의 A1 VERSE와 같은 상태 (이름만 바꿈)
- 픽업 [추론]: 모든 Scene 넥 싱글 (아르페지오 톤 7, 현악 선율은 톤을 조금 줄여 부드럽게)
- 익스프레션: Advanced, A = Volume > Volume (Heel 40 → Toe 100, v0.23.2: 예전 Heel 0), 볼륨 스웰·음량 조절
  - Advanced를 쓰는 이유: Classic은 토 스위치가 Volume 블록을 바이패스해 Scene의 O 지정과 충돌할 수 있음 [공식 동작 기반 추론]
  - Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0% = **Off** (On이면 힐 위치에서 튜너 화면이 열려 FS2·FS3 기능이 바뀜) [공식]
  - 곡 시작 전 페달을 토 쪽으로 두기 (힐 40 %에서도 소리가 남, 무음은 기기 볼륨·튜너·기타 볼륨)
- 변형 Rig「LEMON-DT」(쓰지 않음, 1.2 참조): 같은 구성에 Drop Tune을 모든 Scene에서 O (rigs/LEMON-DT.rigdesign.json)
  - 기기 청취: 벌스·후렴까지 신스처럼 들림 [실기확인 사용자] · 줄을 Eb로 내리지 못할 때만
<!-- BEGIN GENERATED rigdiff:LEMON:LEMON-DT -->
- `LEMON` 대비 `LEMON-DT`의 차이 (자동 비교)
- 블록: 동일
- Scene: A1 ARP: 슬롯 1 상태 다름; A2 LEAD: 슬롯 1 상태 다름; A3 SOLO: 슬롯 1 상태 다름
<!-- END GENERATED rigdiff:LEMON:LEMON-DT -->
- 원곡과 다른 점: 원곡 기타 2파트·현악·피아노를 기타 2대로 나눔 → 리드는 현악 선율을 한 옥타브 아래로 (탭 v0.3.6 review.md) · 원곡 기타 톤은 1.7 목표 음색과 웹 '원곡과 비교'로 맞춤

### 1.5 현악 파트 맡기 (사용자 요청)

| 항목 | 내용 | 근거 |
|---|---|---|
| 원곡 편곡 | 편곡 米津玄師, 현악 편곡 室屋光一郎, 연주 室屋光一郎ストリングス (v0.3.1 정정: 이전 판 "현악 편곡자 확인불가") | [S91] |
| 현악이 나오는 구간·음 | 공개 자료에서 확인 못 함 | [확인불가] → 원곡 청취 또는 악보로 확인 |
| 악보 | 출판 밴드 스코어 「BAND SCORE PIECE No.1997」(フェアリー, 2018-03) 존재 | [출판 악보 S47: 국립국회도서관 서지], 현악 파트 수록 여부 [확인불가] |
| 「ウェッ」 소리 | 사람 목소리 샘플 → 기타로 재현 대상 아님 | [커뮤니티 S46] |

- v0.21.0: 두 기타 편곡에서 현악 선율은 리드가 **A2 LEAD**로 맡음 (후렴 1·2·3, 프리코러스 2는 m46부터), 브리지 바이올린 솔로는 **A3 SOLO**
  - 리드 톤: Gray Comp와 K Drive(가벼운 드라이브)로 음을 길게, Stereo Doubler로 좌우 폭, Tape Echo 1/8과 STR-HALL 홀
  - 연주법: 옥타브 주법 (4·2번 줄, 3·1번 줄: 아래 음을 누른 손가락으로 가운데 줄 막기), 레가토, 왼손 비브라토 · 긴 음은 EXP A로 스웰 (Autoswell 대신, v0.23.2부터 힐 40 %라 무음부터는 기타 볼륨)
  - A3 SOLO는 A2에 AIR Reverb를 더한 것: 원곡 브리지 솔로(m68~77)는 베이스·드럼이 빠져 공간이 드러남 → 음량은 올리지 않음
- 원곡 측정 (사용자 영상 음원을 BS-Roformer SW로 분리, 2026-12-08)
  - 현악: 좌우 상관 0.4, Side/Mid −3.5 dB (넓음)
  - 후렴 기타 2대: 좌우로 갈라짐 (상관 −0.1) → 리듬 기타 몫
  - 벌스 아르페지오: 아래 아르페지오는 왼쪽 (190~340 Hz 대역이 오른쪽보다 약 12 dB 큼), 위 아르페지오(450~900 Hz)는 좌우 같음, 위 대역 좌우 상관 0.42
- 목표 음색 값은 1.7

### 1.6 구간·연주

<!-- BEGIN GENERATED perform:LEMON -->
- 원천: `data/songs.json` perform, 웹 매뉴얼 Rig 화면 "구간"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)
- B장조 (브리지 A♭장조) · ♩ = 87 · 4/4 (16분 셔플 느낌, m1·m89는 2/4), 출처: 구간·마디·시각: 사용자 Songsterr 화면 6트랙(87 BPM, 92마디) [사용자 자료] · 코드: 베이스·피아노 분리 음원 대조 [원곡 음원, v0.21.0] · 키 B장조·브리지 A♭장조: Hooktheory·er-music [여러 곳 일치] · 리드 파트: 두 기타 탭 v0.3.6 · Scene은 [추론]

| 순서 | 구간 | 스위치 → Scene | 코드 (소리) | LEMON-DT 손 모양 | 연주 · 픽업 · 페달 |
|---|---|---|---|---|---|
| 1 | 인트로 · m1~5 · 0:00 | Rig 불러온 상태 그대로 → A1 ARP | G#m F# / E B / E B / Ddim7 D# (vi V / IV I / IV I / ♭iii°7 III) | Am G / F C / F C / D#dim7 E | 리드는 쉼: 피아노와 노래뿐 · 리듬 기타가 피아노 코드와 근음 · 픽업 넥 · EXP A 토 끝 (힐 40 %) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 2 | 테마 · m6~10 · 0:12 | 유지 (A1 ARP) | G#m F# / E B / E B / F# B / (쉼) (vi V / IV I / IV I / V I) | Am G / F C / F C / G C / (쉼) | 고음 아르페지오 (1~3번 줄 12~17프렛), 렛 링 · m10은 모두 쉼 · 픽업 넥 (톤 7) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 3 | 벌스 1 · m11~18 · 0:26 | 유지 (A1 ARP) | G#m F# / E B / E B / Ddim7 D# / G#m F# / E B / E B / D# G#m (vi V / IV I / IV I / ♭iii°7 III / … / III vi) | Am G / F C / F C / D#dim7 E / Am G / F C / F C / E Am | 테마와 같은 고음 아르페지오 · 리듬은 저음 아르페지오 · 픽업 넥 (톤 7) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 4 | 프리코러스 1 · m19~22 · 0:48 | 유지 (A1 ARP) | C#m G#m / F# B / C#m G#m / C#m F# (ii vi / V I / ii vi / ii V) | Dm Am / G C / Dm Am / Dm G | 리드는 쉼 · m22 끝에서 FS2 준비 (리듬은 3박 뮤트 스트로크부터 드라이브) · 픽업 넥 [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 5 | 후렴 1 · m23~32 · 0:59 | FS2 → A2 LEAD | E B / F# G#m / E B / F# D#7 / E B / A#ø D# G#m / C#m G#m / E F# Fø / C#m G#m / E F# B (IV I / V vi / IV I / V III7 / …) | F C / G Am / F C / G E7 / F C / Bø E Am / Dm Am / F G F#ø / Dm Am / F G C | 현악 선율을 한 옥타브 아래로: 옥타브 주법 (4·2번 줄, 3·1번 줄), m23 첫 음은 1번 줄 15프렛만 · 긴 음은 EXP A로 스웰 (힐 40 %부터 · 무음부터는 기타 볼륨) · 픽업 넥 [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 6 | 간주 · m33~36 · 1:26 | FS1 → A1 ARP | G#m F# / E B / E B / Ddim7 D# (vi V / IV I / IV I / ♭iii°7 III) | Am G / F C / F C / D#dim7 E | 고음 아르페지오 (원곡도 기타 아르페지오와 피아노, 현악 없음) · 픽업 넥 (톤 7) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 7 | 벌스 2 · m37~44 · 1:37 | 유지 (A1 ARP) | G#m F# / E B / E B / Ddim7 D# / G#m F# / E B / E B / D# G#m (vi V / IV I / IV I / ♭iii°7 III / … / III vi) | Am G / F C / F C / D#dim7 E / Am G / F C / F C / E Am | 벌스 1과 같음 · 픽업 넥 (톤 7) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 8 | 프리코러스 2 · m45~48 · 2:00 | FS2 → A2 LEAD | C#m G#m / F# B / C#m G#m / C#m F# (ii vi / V I / ii vi / ii V) | Dm Am / G C / Dm Am / Dm G | m45에서 FS2 · 현악 선율은 m46 3박부터 (원곡도 여기서 현악이 들어옴) · 픽업 넥 [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 9 | 후렴 2 · m49~59 · 2:11 | 유지 (A2 LEAD) | E B / F# G#m / E B / F# D#7 / E B / A#ø D# G#m / C#m G#m / E F# Fø / C#m G#m / E F# B / B D# (IV I / V vi / … / I III) | F C / G Am / F C / G E7 / F C / Bø E Am / Dm Am / F G F#ø / Dm Am / F G C / C E | 후렴 1과 같은 현악 선율, 한 마디 더 붙고 바로 브리지 · 픽업 넥 [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 10 | 브리지 앞 · m60~67 · 2:41 · A♭장조 | 유지 (A2 LEAD) | Fm D♭ / E♭ A♭ / D♭ A♭ / E♭ A♭ ×2 (vi IV / V I / IV I / V I) | F#m D / E A / D A / E A ×2 | 피아노 윗음 E♭4를 3박마다 (1번 줄 개방현, m60·m64는 쉼) · 딜레이로 길게 · 픽업 넥 [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 11 | 브리지 솔로 · m68~77 · 3:03 | FS3 → A3 SOLO | Fm D♭ / E♭ A♭ / D♭ A♭ / E♭ A♭ / … / G♭ / (현악) (vi IV / V I / … / ♭VII) | F#m D / E A / D A / E A / … / G / (현악) | 바이올린 솔로 · 원곡은 베이스·드럼이 빠지는 구간이라 음량을 올리지 않음 · m76~77은 윗음만 (아랫줄은 리듬) · 픽업 넥 · 긴 음은 EXP A로 스웰 (힐 40 %부터 · 무음부터는 기타 볼륨) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 12 | 후렴 3 · m78~89 · 3:31 | FS2 → A2 LEAD | E B / F# G#m / E B / F# D#7 / E B / A#ø D# G#m / C#m G#m / E F# Fø / C#m G#m / E F# B / C#m G#m / E F# (IV I / V vi / … / IV V) | F C / G Am / F C / G E7 / F C / Bø E Am / Dm Am / F G F#ø / Dm Am / F G C / Dm Am / F G | 후렴 1과 같은 현악 선율 · m89는 2/4 · 픽업 넥 [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |
| 13 | 아웃트로 · m90~92 · 4:02 | FS1 → A1 ARP | E (IV) | F | 고음 아르페지오로 끝, 마지막 음을 길게 · 픽업 넥 · 끝 음에서 EXP A를 힐 쪽으로 천천히 (40 %까지 · 무음까지는 기타 볼륨) [사용자 Songsterr 화면 6트랙 + 원곡 음원 대조, 두 기타 탭 v0.3.6] |

- LEMON-DT: Drop Tune Down 1: 소리는 B장조, 손은 반음 위 모양(C장조·브리지 A장조)으로 연주 · 아래 코드는 손 모양
<!-- END GENERATED perform:LEMON -->

- 브리지 A♭장조는 원곡 B장조에서 단3도 아래: Eb 튜닝 손 모양은 F#m D E A (탭 v0.3.6), 리드는 m60~67에 1번 줄 개방현만 [추론 연습 포인트]
- LEMON-DT 손 모양은 생성기가 반음 위로 옮긴 코드 (Drop Tune Down 1이 소리를 반음 내림)

### 1.7 목표 음색 (원곡에서 잰 값, v0.21.0)

<!-- BEGIN GENERATED tone:LEMON -->
- 원천: `rigs/LEMON.rigdesign.json` toneTargets, 웹 매뉴얼 Rig 화면 "원곡과 비교"의 기준 "곡 목표값"이 같은 값을 씀
- 비교에 쓰지 않는 항목은 —, 대역 22칸(80 Hz~10 kHz, 1/3옥타브)은 파일에만 있음

| Scene | 원곡 구간 | 대역 | 밝기 · 고역 끝 (Hz) | 배음 밀도 (dB) | 어택 (ms) | 감쇠 (dB/s) | 잔향 끝 (dB/s) | 첫 타격 (dB) | 음량 흔들림 (dB) | 좌우 폭 (dB) · 상관 |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 ARP | m11~18 (벌스 1) · 0:26~0:48 (22초, 음 81개) | 대역 | 1171 · 2239 | −47.0 | 14.5 | 3.3 | — | 9.8 | 2.1 | — |
| A2 LEAD | m78~89 (후렴 3) 앞 30초 · 3:31~4:01 (30초, 음 46개) | — | — | — | 20.3 | 3.1 | — | — | 3.7 | −4.0 · 0.43 |
| A3 SOLO | m68~77 (브리지 솔로) · 3:03~3:31 (28초, 음 55개) | — | — | — | 29.0 | 7.5 | — | — | 4.8 | −3.5 · 0.39 |

- A1 ARP: 사용자 영상 음원(Lemon, 256초)을 BS-Roformer SW로 분리, 0.39초 정렬·87 BPM, 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 오른쪽 채널: 위 아르페지오는 좌우 같고 아래 아르페지오가 12 dB 작은 쪽 · 아래 아르페지오가 조금 섞임 · 한 채널이라 좌우 폭은 비교하지 않음
- A2 LEAD: 사용자 영상 음원(Lemon, 256초)을 BS-Roformer SW로 분리, 0.39초 정렬·87 BPM, 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · other 스템(현악) 스테레오 · 기타가 바이올린을 한 옥타브 아래로 흉내 내므로 주파수·밝기·배음은 비교하지 않고 어택·감쇠·음량 흔들림·좌우 폭만
- A3 SOLO: 사용자 영상 음원(Lemon, 256초)을 BS-Roformer SW로 분리, 0.39초 정렬·87 BPM, 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · other 스템(현악) 스테레오 · 기타가 바이올린을 한 옥타브 아래로 흉내 내므로 주파수·밝기·배음은 비교하지 않고 어택·감쇠·음량 흔들림·좌우 폭만
<!-- END GENERATED tone:LEMON -->

- 쓰는 법: 웹 매뉴얼 Rig 화면 → "원곡과 비교" → 기준 **곡 목표값** → Scene 고르기 → 같은 구간을 이 Rig로 친 녹음(5~30초) 넣기
  - 원곡 파일이 없어도 비교됨: 분리한 음원 파일은 저장소에 넣지 않고, 잰 숫자만 넣음 (저작권)
  - 결과: 항목별 차이 → 파라미터 후보 → 일부 보정 JSON(rigpatch/0.1) 또는 시험용 TST-LEMON.rig 저장 (22 문서 6장)
- A1 ARP만 대역·밝기·배음까지 비교: guitar 스템 한 채널이라 좌우는 보지 않음
- A2 LEAD·A3 SOLO는 현악(other 스템)을 기타로 흉내 내는 자리 → 음높이가 다르므로 대역·밝기는 빼고 어택·감쇠·음량 흔들림·좌우만
  - 어택 20~29 ms: 바이올린 활처럼 느린 어택 → EXP A 스웰이나 피킹 세기로 맞춤, Rig 값으로 못 맞추는 차이
  - 좌우 폭 −4 dB · 상관 0.4: Stereo Doubler가 켜진 이유 (모노 출력이면 이 두 값은 의미 없음)
- 목표값도 [측정값]이지만 음원 분리 결과라 다른 악기가 조금 섞임 → 차이가 작으면 귀로 판정 (S-09)

## 2. Lacuna (라쿠나)「YOU」(2022)

### 2.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 발매 | 2022-02-24, EP [Summer Tales] 타이틀곡, 3분 34초 | [공식 음원 사이트 S42] |
| 작사·작곡 / 편곡 | 장경민 / Lacuna | [공식 음원 사이트 S42] |
| 멤버 | 장경민(보컬·기타), 정민혁(기타), 김호(베이스), 오이삭(드럼) | [음원 서비스 소개 S42] |
| 템포·조성·튜닝 | 110 BPM · E♭장조 · 표준 튜닝(채보 가정) | [사용자 채보 S109] · 키는 악보바다 원키·Chordify와 일치 [S107] |
| 구성 (96마디) | 벌스 1(1–8, 인트로 없음) → 프리코러스(9–16) → 후렴 1(17–28) → 벌스 2(29–36) → 프리코러스 2(37–44) → 후렴 2(45–54) → 간주(55–70) → 솔로(71–78) → 훅·끝(79–96, D♭ D → E♭) | [사용자 채보 S109] |
| 코드 | 벌스·간주·훅 E♭ B♭m A♭ A♭m, 프리코러스 Gm A♭ Fm A♭m(2마디씩), 후렴은 반 마디마다 + 끝에 Gm A♭ Gm A♭m | [사용자 채보 S109] |
| 기타 2대 | Lead·Rhythm 따로 채보, 리드가 많은 곳: 간주(116음)·후렴·솔로, 적은 곳: 프리코러스 1(8음) | [사용자 채보 S109] |
| 기타 장비 | 확인 못 함 (v0.21.1 다시 찾아도 공개 자료 없음) → 원곡 분리 음원을 재서 맞춤 (2.5) | [확인불가] |

- 이 곡은 근거 자료가 거의 없어 **장르 일반형 설계**로 시작, 사용자 청취 확인 후 v0.2.x에서 수정
- v0.21.1: 원곡을 분리해 구간마다 기타 음량·찌그러짐·밝기·좌우를 잼 → 앰프 Treble 55 → 45, 마이크 축 밖(Off), 목표 음량 A2 +2 dB·A3 +5 dB(v0.23.2 합주에서 커서 A3 +3 dB), Scene별 목표 음색 (2.5)
- v0.21.3: 드라이브는 앰프 B(82 LEAD 800)로, Scene마다 앰프 A/B 선택, 페달 A = 볼륨 (2.3)
- 사용자 파트: 메인·리드 기타 (2026-11-28 확인) → A3 LEAD가 핵심 Scene, 간주는 앞 A1·뒤 A2 (v0.21.6 Bank A만)
- 채보(S109, v0.1.9) 반영 (2026-11-30): BPM·키·구간·마디·코드·리드 구간 확인, 채보 안에서도 재검토 표시인 곳: 23–26·51–54(트레몰로 바 딥, MBC-1은 바 없음), 32–36(붙임줄·슬라이드), 69–70(하모닉스·딥), 71–78(솔로 음 길이·줄·벤드), 85–86(벤드 유지)
- 아직 확인할 항목: ① 클린·드라이브 비율 ② 딜레이가 들리는 구간 ③ 솔로 세부 ④ 튜닝(채보는 표준으로 가정)

### 2.2 Rig「YOU」(인디 록, v0.21.1 원곡 측정으로 보정)

<!-- BEGIN GENERATED rig:YOU:blocks -->
- 원천: `rigs/YOU.rigdesign.json` (11 블록, 경로 Straight, 스위치 On Release), 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Gray Comp (Ross® Compressor) | Scene | 클린 균일화 | 프리셋 COMP-ROSS |
| 2 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW |
| 3 | Palace OD (MXR® Duke of Tone) | Scene | 솔로 부스트: 드라이브 앰프(B)를 더 밀어 줌 | Type Boost, Drive 15, Tone 55, Volume 75 |
| 4 | Amp (Switch-Doubling) A: 66 AC Hi BOOST / B: 82 LEAD 800 100W (Vox® AC30 Top Boost / Marshall® JCM800 (Normal)) | Scene | A: 클린 (벌스) / B: 앰프 드라이브 (후렴·간주·솔로) · Scene마다 A·B를 고름 | Gain 30, Treble 45, Bass 40, Out Level 기본값, B Gain 50, B Bass 40, B Mid 60, B Treble 55, B Presence 50, B Out Level 기본값 |
| 5 | Cab: 2X12 AC BLUE | Scene | Vox 2x12 하나를 A·B가 같이 씀 (캐비닛까지 바꾸면 Doubling이 두 블록에 함께 걸리는지 HY-06 확인 필요), 마이크 축 밖 | OnAxis Off, Mic DYN 57 |
| 6 | C2 Chorus (Boss® CE-2 Chorus) | Scene | 클린 반짝임·간주 앞 넓은 공간 (A1) | Sync Off, Rate 0.8, Depth 30 |
| 7 | Volume (HeadRush® Original) | Scene | 볼륨 페달 (EXP A) · 딜레이·리버브 앞이라 줄여도 잔향 유지 | 기본값 |
| 8 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | 리드 음량 | 프리셋 LEAD+3 (변경: Gain 1) |
| 9 | BBD Delay (EHX® Deluxe Memory Man) | Scene | 솔로 (A3) | Mode MOD, Sync On, Delay_Synced 3/16, Feedback 30, Mix 18, Tails On |
| 10 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 | Mode Room, Mix 15, Tails On |
| 11 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:YOU:blocks -->

### 2.3 Scene

<!-- BEGIN GENERATED rig:YOU:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 CLEAN** (R5) · 스위치 On Release

| 블록 | A1 CLEAN | A2 DRIVE | A3 LEAD |
|---|---|---|---|
| 1 Gray Comp COMP-ROSS | O | O | O |
| 2 Para EQ PRE-LOW | O | O | O |
| 3 Palace OD | X | X | O |
| 4 Amp | O | O | O |
| 5 Cab | O | O | O |
| 6 C2 Chorus | O | X | X |
| 7 Volume | O | O | O |
| 8 Graphic EQ LEAD+3 | X | X | O |
| 9 BBD Delay | X | X | O |
| 10 AIR Reverb | O | O | O |
| 11 Para EQ ROOM-THR | O | O | O |
| Doubling Switch | A | B | B |
| 목표 음량 (A1 CLEAN 대비, 목표값) | 0 dB | +2 dB | +3 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:YOU:scenes -->

- 익스프레션 (v0.21.3): Advanced, **A = 볼륨**(7 Volume, v0.23.2부터 힐 40 % · 무음은 기기 볼륨 또는 튜너), 토 스위치 **B = 엔딩 공간**(AIR Reverb Mix 15→40 + BBD Delay Mix 18→30, 16 문서 #1 변형)
  - Advanced에서 B로 넘기면 A의 볼륨은 최대로 남음 [공식] → 끝 음에서만 B로. 반대로 B를 쓴 뒤 A로 돌아오면 리버브·딜레이가 최대로 남으므로 곡 중간(간주 등)에서는 B를 쓰지 않음
  - B의 힐 값 = 블록 기본값(15·18) → 페달을 뒤로 두어도 Scene 표의 소리 유지
  - Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0% = Off (On이면 힐에서 튜너가 열림)
- 앰프 Switch-Doubling (v0.21.3, 사용자 "풋스위치별로 앰프 설정도 다르게 · 앰프로 드라이브 주고 싶긴해"): A = 66 AC Hi BOOST Gain 30 (클린), B = 82 LEAD 800 100W Gain 50 (드라이브)
  - Scene: A1 = A, A2·A3 = B · 솔로는 B 앞의 Palace OD(Boost, Drive 15, Volume 75)가 앰프를 더 밀고 LEAD+3이 음량을 올림
  - Scene별 A/B 지정: v0.21.4까지는 웹 .rig가 적지 못해 Hardware Assign › 스위치마다 **Edit** › Doubling Switch로 지정 → v0.21.5부터 파일에 적음(아래), 그 화면에서는 확인만
  - 이미 Scene인 스위치의 **Scene 단추는 누르지 않음**: 다시 누르면 Scene 내용이 지워짐 [실기확인 사용자, 2026-12-08] → 저장 전이면 다른 Rig를 부르고 Discard, 저장했으면 YOU.rig를 다시 넣기 (H-40)
  - 캐비닛은 하나(2X12 AC BLUE)를 같이 씀: 캐비닛까지 더블링하면 Doubling이 두 블록에 함께 걸리는지(HY-06)부터 확인해야 함
  - v0.21.5: 웹 .rig가 Scene별 A/B를 `SceneDoubleSwitchN`에 "A"/"B"로 적음 [추론: 선택지 이름] → 불러온 뒤 Edit 화면에서 A/B로 보이는지 확인, No Change면 거기서 지정
  - 합주실 앰프 연결 (사용자 지적): FX Return에 꽂으면 앰프 모델 드라이브가 그대로 살고 Cab 블록만 끔 (05 문서 4장). 루프 없는 앰프의 INPUT에 꽂으면 앰프·캐비닛 블록을 꺼야 해서 **드라이브까지 사라짐** → 그때는 페달 드라이브로 된 사본이 필요
  - A·B 음량 차이는 앰프 Out Level(A·B 따로)로 맞춤: A2가 A1보다 약 +2 dB
- 픽업: CLEAN 넥 싱글 / DRIVE·LEAD 브릿지 험버커
- 기기 보고 (2026-12-07): "클린이나 리드나 비슷해" → 웹 .rig에 앰프 Gain 30이 빠져 기기 기본 게인으로 들어갔음 [추론]. v0.18.0부터 `GainA`로 넣음 → 다시 저장해 Load한 뒤 ① 앰프 화면 Gain 30 ② A3에서 3 Palace OD·4 Jimmy OD 켜짐 ③ A1과 A3 차이를 확인
- v0.21.3: 드라이브를 페달 대신 앰프 B로 (위 Switch-Doubling), 4 Black Death는 뺌, 볼륨 페달 추가
- 기기 보고 3 (v0.21.1 파일, 2026-12-08): "솔로에 강한 드라이브 걸리고 그 전에도 약간 크런치 부분이 있는데 지금은 잘 안된다 · 딜레이 리버브는 잘 되고" → 설계 0.3.1
  - 솔로(A3): Jimmy OD(투명형, Gain 60에서도 약함)를 RAT 계열 **Black Death**(Distortion 60, Filter 35)로 바꾸고 A3에서는 이것 하나만 켬 [실험값]
  - 간주(B1)·후렴(A2): Palace OD를 B1에서도 켜고 Drive 40 → 50 · 원곡 측정에서도 간주는 클린보다 배음이 많음 (2.5)
  - 그래도 무디면 v0.21.1에서 줄인 앰프 Treble 45를 50~55로 되돌려 봄: 고역을 줄이면 드라이브가 덜 들림 [추론]
- 기기 보고 2 (v0.18.0 파일, 2026-12-07): "아까보다 나은데 리드의 오버드라이브가 약함" → A3에서만 켜지는 4 Jimmy OD Gain 35 → 60 (설계 0.2.1, A2는 그대로) [실험값]. 그래도 약하면 Jimmy OD Gain 70~75, 음량이 너무 뛰면 Jimmy OD Volume을 내림 · Palace OD Drive를 올리면 A2 DRIVE도 같이 세짐

### 2.4 구간·연주 (사용자 채보 v0.1.9 기준 · Scene은 [추론])

<!-- BEGIN GENERATED perform:YOU -->
- 원천: `data/songs.json` perform, 웹 매뉴얼 Rig 화면 "구간"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)
- E♭장조 · ♩ = 110 · 4/4, 출처: 구간·마디·코드: 사용자 채보 Lacuna_YOU_full v0.1.9 (원곡 you.mp3 214.8초 + 커버 영상 2개, 110 BPM 격자, Lead·Rhythm 각 96마디) [사용자 채보, 잠정, 23–26·32–36·51–54·69–78·85–86마디는 채보 안에서도 재검토 표시] · 키 E♭는 악보바다 원키·Chordify와 일치 · 튜닝 표준(채보 가정) · 시각은 1마디 = 0:00.7, 1마디 2.18초로 계산 · Scene 배치·연주법은 [추론]

| 순서 | 구간 | 스위치 → Scene | 코드 | 연주 · 픽업 · 페달 |
|---|---|---|---|---|
| 1 | 벌스 1 · 1–8마디 · 0:01 | Rig 불러온 상태 그대로 → A1 CLEAN | E♭ / B♭m / A♭ / A♭m ×2 (I / v / IV / iv) | 인트로 없이 1마디부터 노래 · 리드와 리듬이 같은 8분 아르페지오(채보 64음씩): 개방현을 섞어 작게 · 픽업 넥 [사용자 채보 v0.1.9] |
| 2 | 프리코러스 · 9–16 · 0:18 | FS2 → A2 DRIVE | Gm / A♭ / Fm / A♭m (2마디씩) (iii / IV / ii / iv) | 리듬은 코드를 길게, 리드는 거의 쉼(8음) · 원곡은 후렴보다 덜 찌그러짐(배음 밀도 −27 dB, 후렴 −22 dB) → 기타 볼륨 7~8 [측정 + 추론] · 끝 마디에서 크레셴도 [추론] · 픽업 중간 [사용자 채보 v0.1.9] |
| 3 | 후렴 1 · 17–28 · 0:36 | 유지 (A2 DRIVE) | E♭ B♭m / A♭ A♭m / E♭ B♭ / A♭ A♭m / E♭ B♭m / A♭ A♭m / Gm / A♭ / Gm / A♭m / E♭ (2마디) | 리듬은 반 마디마다 코드 바꿈 · 23–26마디 원곡 트레몰로 바 딥: MBC-1은 바가 없어 생략하거나 손가락 벤드로 대신 [추론] · 픽업 브릿지 [사용자 채보 v0.1.9] |
| 4 | 벌스 2 · 29–36 · 1:02 | FS1 → A1 CLEAN | E♭ / B♭m / A♭ / A♭m ×2 (I / v / IV / iv) | 리드는 벌스 1보다 적게(27음) · 36마디 낮은 포지션 슬라이드로 프리코러스 2에 들어감 (슬라이드 시점은 잠정) · 픽업 넥 [사용자 채보 v0.1.9] |
| 5 | 프리코러스 2 · 37–44 · 1:19 | FS2 → A2 DRIVE | Gm / A♭ / Fm / A♭m (2마디씩) (iii / IV / ii / iv) | 리드 고음 G5 반복: 37–40마디는 2번 줄 20프렛(1번 줄 15프렛과 같은 음, 채보의 손 편한 운지) · 43–44마디 아르페지오·붙임줄은 잠정 · 원곡은 후렴보다 덜 찌그러짐 → 기타 볼륨 7~8 [측정 + 추론] · 픽업 중간 [사용자 채보 v0.1.9] |
| 6 | 후렴 2 · 45–54 · 1:37 | 유지 (A2 DRIVE) | E♭ B♭m / A♭ A♭m / E♭ B♭ / A♭ A♭m / E♭ B♭m / A♭ A♭m / Gm / A♭ / Gm / A♭m | 후렴 1보다 2마디 짧고 A♭m에서 바로 간주 · 51–54마디 바 딥(위와 같음) · 끝 마디에서 FS1 준비 (간주 앞은 클린) · 픽업 브릿지 [사용자 채보 v0.1.9] |
| 7 | 간주 앞 · 55–62 · 1:59 | FS1 → A1 CLEAN | E♭ / B♭m / A♭ / A♭m (2마디씩) (I / v / IV / iv) | 리드가 가장 바쁜 구간의 앞 절반: 원곡은 거의 클린(배음 밀도 −40 dB)에 좌우가 넓음 → 클린 + 코러스 · 음량은 벌스보다 약 2 dB 큼 [측정] · 픽업 넥 · EXP A = 볼륨 [사용자 채보 v0.1.9] + [분리 음원 측정, v0.21.6] |
| 8 | 간주 뒤 · 63–70 · 2:16 | FS2 → A2 DRIVE | E♭ / B♭m / A♭ / A♭m (2마디씩) (I / v / IV / iv) | 원곡은 여기서 드라이브가 들어옴(배음 밀도 −22 dB, 후렴과 비슷), 음량은 솔로보다 약 5 dB 작음 → 기타 볼륨 8 정도 · 69–70마디 7프렛 자연 하모닉스(1·2번 줄) [측정 + 채보] · 픽업 브릿지 [사용자 채보 v0.1.9] + [분리 음원 측정, v0.21.6] |
| 9 | 솔로 · 71–78 · 2:33 | FS3 → A3 LEAD | E♭ / B♭m / A♭ (2마디씩) / A♭m / B♭m B D♭ | 앰프 B 드라이브 + 부스트로 강하게, A1 대비 +3 dB (원곡 솔로는 간주 뒤보다 약 5 dB, 후렴보다 약 3.5 dB 큼, 가운데·고른 서스테인) · BBD 3/16 잔향 · 음 길이·줄 위치·벤드·레가토는 채보도 재검토 표시 → 원곡을 들으며 맞추기 · 픽업 브릿지 [사용자 채보 v0.1.9] |
| 10 | 훅·끝 · 79–96 · 2:51 | FS2 → A2 DRIVE | E♭ / B♭m / A♭ / A♭m (2마디씩) ×2 → D♭ D / E♭ | 리듬이 가장 촘촘(120음) · 85–86마디 리드 벤드 유지·비브라토 · 마지막 E♭을 길게 · 끝 음에서 토 스위치로 페달 B → 리버브·딜레이를 늘림 · 픽업 브릿지 [사용자 채보 v0.1.9] |
<!-- END GENERATED perform:YOU -->

- v0.3.1 재조사에서도 이 곡의 BPM·키·코드 자료를 찾지 못함 → 원곡을 들으며 구간을 고치고, BPM을 알게 되면 Rig Tempo(Fixed)와 웹 큐 화면 BPM에 입력

### 2.5 원곡 측정·목표 음색 (v0.21.1)

- 방법: 사용자 원곡 파일(you.mp3)을 BS-Roformer SW로 분리 → guitar 스템을 채보 마디(110 BPM, 1마디가 0.7초에서 시작)로 자름 → 웹 분석기(FLEXAPP.tone)로 측정 · 숫자만 저장, 음원은 저장소에 넣지 않음

| 구간 | 기타 음량 (벌스 1 대비) | 배음 밀도 (dB, 클수록 찌그러짐) | 밝기 (Hz) | 좌우 상관 | 음량 흔들림 (dB) |
|---|---|---|---|---|---|
| 벌스 1 · 1–8 | 0 | −34.0 | 262 | 0.27 | 3.8 |
| 프리코러스 · 9–16 | +6.0 | −26.9 | 1045 | 0.58 | 2.6 |
| 후렴 1 · 17–28 | +5.2 | −22.1 | 1262 | 0.46 | 6.7 |
| 벌스 2 · 29–36 | +0.3 | −39.0 | 292 | 0.17 | 3.2 |
| 프리코러스 2 · 37–44 | −1.2 | −23.9 | 1044 | −0.05 | 2.2 |
| 후렴 2 · 45–54 | +5.8 | −20.5 | 1266 | 0.52 | 6.6 |
| 간주 앞 · 55–62 | +2.1 | −40.4 | 749 | −0.15 | 4.1 |
| 간주 뒤 · 63–70 | +3.3 | −21.6 | 1274 | 0.27 | 4.8 |
| 솔로 · 71–78 | +8.8 | −21.1 | 1287 | 0.69 | 0.7 |
| 훅·끝 · 79–92 | +5.1 | −18.3 | 1416 | 0.51 | 0.9 |

- 읽은 것
  - 찌그러짐 순서: 벌스·간주 앞(클린) < 프리코러스 < 후렴·간주 뒤·솔로 < 훅
  - 간주는 63마디(2:16)에서 클린 → 드라이브로 바뀜 (v0.21.6에서 반으로 나눠 잼, 이전 30초 평균 −31 dB는 두 소리를 섞은 값) → B1 AMBI를 없애고 간주 앞 A1, 간주 뒤 A2, 솔로 A3: **Bank A 스위치 3개로 곡 전체** (GPT 검토의 "Bank B 없이" 제안, 2:16 경계도 GPT 구간 표와 같음)
  - 프리코러스는 후렴보다 덜 찌그러짐 → A2 그대로 두고 기타 볼륨을 7~8로 줄이거나 약하게 침 [추론]
  - 음량: 후렴이 벌스보다 약 5 dB, 솔로가 후렴보다 약 3.5 dB 큼 → 벌스를 약하게 치는 몫을 빼고 Scene 목표를 A2 +2 dB, A3 +5 dB로 [추론] → v0.23.2 합주에서 리드가 너무 커서 A3 +3 dB (8 Graphic EQ Gain 3 → 1)
  - 솔로는 가운데(상관 0.69)에 있고 음량 흔들림이 0.7 dB로 매우 고름 → 컴프와 드라이브로 서스테인을 길게
  - 고역: 모든 구간에서 4~5 kHz가 중역(250 Hz~2 kHz 중앙값)보다 6~17 dB 낮음 → 밝은 AC Top Boost에서 Treble을 줄이고 마이크를 축 밖으로 [추론]
  - 벌스는 저역(100~315 Hz)이 중역보다 10~13 dB 큼: 두 기타가 저음 줄을 섞은 아르페지오를 침(벌스 1에는 베이스가 거의 없음) → 톤보다 연주 음 차이
- 확인 못 한 것: 딜레이 반복 시간(파형 자기상관으로 찾았으나 같은 음을 되풀이한 곳과 구별되지 않음), 코러스 유무(음높이 흔들림이 기준 클린보다 조금 큰 정도)

<!-- BEGIN GENERATED tone:YOU -->
- 원천: `rigs/YOU.rigdesign.json` toneTargets, 웹 매뉴얼 Rig 화면 "원곡과 비교"의 기준 "곡 목표값"이 같은 값을 씀
- 비교에 쓰지 않는 항목은 —, 대역 22칸(80 Hz~10 kHz, 1/3옥타브)은 파일에만 있음

| Scene | 원곡 구간 | 대역 | 밝기 · 고역 끝 (Hz) | 배음 밀도 (dB) | 어택 (ms) | 감쇠 (dB/s) | 잔향 끝 (dB/s) | 첫 타격 (dB) | 음량 흔들림 (dB) | 좌우 폭 (dB) · 상관 |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 CLEAN | 1~8마디 (벌스 1) · 0:01~0:18 (18초, 음 64개) | 대역 | 262 · 312 | −34.0 | 26.1 | 26.0 | — | 4.5 | 3.8 | — |
| A2 DRIVE | 17~28마디 (후렴 1) · 0:36~1:02 (26초, 음 81개) | 대역 | 1262 · 1960 | −22.1 | 31.9 | 0.7 | — | 9.1 | 6.7 | — |
| A3 LEAD | 71~78마디 (솔로) · 2:33~2:51 (18초, 음 75개) | 대역 | 1287 · 2272 | −21.1 | 29.0 | −3.6 | — | 8.7 | 0.7 | — |

- A1 CLEAN: 사용자 원곡 you.mp3(214.8초)를 BS-Roformer SW로 분리, 110 BPM 격자(1마디가 0.7초에서 시작), 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 스테레오 · 두 기타가 같은 8분 아르페지오(저음 줄 포함)라 저역이 큼: 같은 음을 쳐야 대역 비교가 맞음 · 두 기타가 좌우로 갈라져 좌우 폭은 비교하지 않음
- A2 DRIVE: 사용자 원곡 you.mp3(214.8초)를 BS-Roformer SW로 분리, 110 BPM 격자(1마디가 0.7초에서 시작), 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 스테레오 · 리드·리듬이 다른 파트를 같이 침: 대역·밝기는 참고 · 400 Hz 부근이 주변보다 약 10 dB 낮음(믹스 EQ로 보임)
- A3 LEAD: 사용자 원곡 you.mp3(214.8초)를 BS-Roformer SW로 분리, 110 BPM 격자(1마디가 0.7초에서 시작), 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 스테레오 · 솔로가 가운데(좌우 상관 0.69), 음량 흔들림 0.7 dB로 매우 고름 → 서스테인이 긴 리드 · 아래에 리듬 기타가 섞임
<!-- END GENERATED tone:YOU -->

---

## 3. wave to earth「annie.」(2024)

### 3.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 발매 | 2024-09-06, [play with earth! 0.03] 수록 | [음원 인식 서비스 S43] |
| 크레딧 | 보컬 wave to earth, 신스·작곡·프로듀서 Kim Daniel, 베이스·작곡 John Cha, 드럼 Dong Q, 피아노 Jonggeun Cho, 편곡 wave to earth (v0.3.1 정정: 이전 판은 악기 배정이 한 칸씩 어긋남) | [음원 서비스 크레딧 S91: Shazam] |
| 길이 | 약 3분 21초 | [S91] |
| 조성·화음 | F장조, 인트로 F–E♭–B♭/D–D♭ (베이스 반음계 하강), 후렴 반복부터 G♭으로 반음 올림 | [커뮤니티 S92] → v0.21.1 분리 음원 화음 추정으로 확인: 2:06쯤 G♭으로 바뀜, 구간별 화음은 3.5 |
| 템포 | 74 BPM | [음원 서비스 S91]: Rig Tempo Fixed 74로 반영 (v0.3.1) |
| 기타리스트 장비 (곡별 아님) | Daniel Kim: Telecaster(2024 투어 주력 Monaco Yellow), JHS 재발매 Ross 컴프레서(2023~ 상시 On), Analog Man Prince of Tone(2022~), J Rockett Blue Note Tour(2024~), EHX Micro POG(2019~ 상시), Walrus Julianna(코러스·비브라토), Chase Bliss Generation Loss MKII(카세트 로파이), Strymon Flint V2(리버브), Strymon Mobius(2023까지) · 앰프는 자료 없음 | [커뮤니티 S43: Equipboard, 다수 "검토 필요", v0.21.1 다시 확인] |

- 주의: 위 장비가 「annie.」 녹음에 쓰였다는 근거는 없음 → 밴드의 일반적 음색 방향으로만 사용

### 3.2 장비 대응 [추론]

| 원 장비 | Flex Prime 대응 | 근거 |
|---|---|---|
| Ross 컴프레서 | Gray Comp = Ross Compressor 계열 | [공식 S07] |
| Prince of Tone | Palace OD = MXR Duke of Tone 계열 (Prince of Tone 설계 계승 제품) | [공식 S07] + [추론] |
| Warped Vinyl·Mobius 비브라토 | Vibrato (Boss CE-1 Vibrato Mode 계열) 또는 AIR Vibrato | [공식 S07] |
| Micro POG | Octaves Up (HeadRush Original): POG와 동일 동작 아님 · v0.21.7에 뺌 (annie. 녹음에 쓴 근거 없음, 청취 비교 대상 S-12) | [추론] |
| DD-500 | Tape Echo | [추론] |
| Generation Loss (카세트 로파이) | Vibrato 느린 흔들림 + Tape Echo Wow + 끝 Para EQ 4.5 kHz 위 차단 | [추론] + 원곡 측정 (3.6) |
| Julianna (코러스·비브라토) | Vibrato | [추론] |
| Flint (리버브) | AIR Reverb Room (스프링 모델 Spring Guru도 있음) | [추론] |
| Blue Note Tour (낮은 게인 OD) | Palace OD Boost 낮은 Drive | [추론] |

### 3.3 Rig「ANNIE」

<!-- BEGIN GENERATED rig:ANNIE:blocks -->
- 원천: `rigs/ANNIE.rigdesign.json` (11 블록, 경로 Straight, 스위치 On Release), 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Gray Comp (Ross® Compressor) | Scene | 상시 컴프 | Sustain 35, Level 50 |
| 2 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW-70 |
| 3 | Palace OD (MXR® Duke of Tone) | Scene | 후렴·간주·아웃트로 거친 질감 (벌스 A1은 끔) | Type OD, Drive 35, Tone 45, Volume 60 |
| 4 | Amp: 65 BLACK PRINCE REV (Fender® Princeton Reverb) | Scene | 작은 Fender 클린 | Gain 35, Treble 40, Bass 40, Out Level 기본값 |
| 5 | Cab: 1X12 BLACK PANEL LUX | Scene | 1x12 | OnAxis Off, Mic RIBBON 121 |
| 6 | Volume (HeadRush® Original) | Scene | 볼륨 페달 (EXP A) · 비브라토·딜레이·리버브 앞이라 줄여도 잔향 유지 | 기본값 |
| 7 | Vibrato (Boss® CE-1 (Vibrato Mode)) | Scene | 벌스 로파이 흔들림 (A1만) | Sync Off, Rate 3.2, Depth 25, Width 50 |
| 8 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | A3 DREAM 음량 +1 dB (A2 BIG 대비, 음색은 그대로) | MidGain 0, HiMidGain 0, Gain 1 |
| 9 | Tape Echo (Maestro® Echoplex EP-3) | Scene | 흐린 잔향 | Sync On, Delay_Synced 1/4, Feedback 25, Mix 10, Wow 15, Tails On |
| 10 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 | Mode Room, Mix 22, Tails On |
| 11 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 + 4.5 kHz 위 차단 (원곡의 어두운 로파이 고역, v0.21.1) | 프리셋 ROOM-THR (변경: Type4 12dB, Freq4 4500), Type4 12dB, Freq4 4500 |
<!-- END GENERATED rig:ANNIE:blocks -->

### 3.4 Scene

<!-- BEGIN GENERATED rig:ANNIE:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 MAIN** (R5) · 스위치 On Release

| 블록 | A1 MAIN | A2 BIG | A3 DREAM |
|---|---|---|---|
| 1 Gray Comp | O | O | O |
| 2 Para EQ PRE-LOW-70 | O | O | O |
| 3 Palace OD | X | O | O |
| 4 Amp | O | O | O |
| 5 Cab | O | O | O |
| 6 Volume | O | O | O |
| 7 Vibrato | O | X | X |
| 8 Graphic EQ | X | X | O |
| 9 Tape Echo | O | O | O |
| 10 AIR Reverb | O | O | O |
| 11 Para EQ ROOM-THR | O | O | O |
| 목표 음량 (A1 MAIN 대비, 목표값) | 0 dB | +2 dB | +3 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:ANNIE:scenes -->

- A2 BIG: 비브라토를 끄고 Palace OD(OD, Drive 35)를 켬, 음량 +2 dB는 Palace OD Volume으로 (v0.21.5: 원곡 배음 밀도 벌스 −59 dB → 후렴 −39 dB, 후렴 기타가 벌스보다 약 2.5 dB 크고 음높이 흔들림이 절반)
- A1 MAIN은 Palace OD를 끈 깨끗한 클린, A3 DREAM은 Palace OD를 켬 (아웃트로가 가장 거침 −33 dB) · 컴프 Sustain 50 → 35, Tape Echo Wow 30 → 15·Mix 15 → 10 (v0.21.5, GPT 검토 + 측정) → 블록 Preset 로드(Palace OD Drive 35 %)로 드라이브를 올리는 방식은 끊김 여부 확인 후 적용 [실기확인]
- v0.21.7 (GPT ANNIE v0.2.0 중 맞는 것): 볼륨 페달(6 Volume) 추가, Octaves Up 뺌, 비브라토는 A1에만 (간주 흔들림이 후렴과 같은 위아래 18 cents), A3 DREAM 음량 +1 dB는 8 Graphic EQ (A2·A3이 같은 Palace OD를 써서)
- 사용자 파트: 메인·리드 기타 → 원곡 메인 기타 리프·선율 중심 (BPM 74·키 F는 3.1 출처 기준, 청취 확인)
- 픽업: 넥 싱글코일 (원 기타가 Telecaster 계열이라 싱글코일 질감에 가까움 [추론])
- 익스프레션 (v0.21.7): Advanced, **A = 볼륨**(6 Volume, v0.23.2부터 힐 40 %, LEMON·YOU와 같음), 토 스위치 **B = Vibrato > Depth** (25 → 60 %, A1에서만 들림)
  - B의 힐 값 = 기본값 25 % · B를 쓴 뒤 A로 돌아오면 깊이가 60으로 남음 [공식: Advanced 전환 규칙] → 벌스에서만 잠깐 쓰거나 쓰지 않음
  - Classic을 쓰지 않는 이유: 할당 파라미터 편집 잠김 + 토 스위치가 Vibrato 블록을 바이패스 [공식]

### 3.5 구간·연주

<!-- BEGIN GENERATED perform:ANNIE -->
- 원천: `data/songs.json` perform, 웹 매뉴얼 Rig 화면 "구간"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)
- F장조 (후렴 반복부터 G♭) · ♩ = 74 · 4/4, 출처: 구간·마디·시각·화음: 사용자 원곡 파일을 BS-Roformer SW로 분리해 마디별 악기 음량과 화음을 추정 (74 BPM, 1마디가 0.37초에서 시작) [원곡 음원, v0.21.1] · 키 F(후렴 반복은 반음 올려 G♭)·BPM 74·표준 튜닝은 Ultimate Guitar·Chordify·GuitarTuna·e-chords·악보바다와 일치 [커뮤니티 여러 곳] · 화음 이름은 추정이라 7th·maj7 구분은 청취 확인 · Scene·연주법은 [추론]

| 순서 | 구간 | 스위치 → Scene | 코드 | 연주 · 픽업 · 페달 |
|---|---|---|---|---|
| 1 | 인트로 · 1–3마디 · 0:00 | Rig 불러온 상태 그대로 → A1 MAIN | F E♭ / B♭/D D♭ (×2) | 원곡은 피아노만 (기타 없음) · 건반이 없을 때만 기타가 피아노 코드를 작게: 베이스 F→E♭→D→D♭ 하강 · 픽업 넥 [분리 음원 측정, v0.21.1] |
| 2 | 벌스 1 · 4–12마디 · 0:10 | 유지 (A1 MAIN) | Fmaj7 / G7 / B♭maj7 / Fmaj7 (반복) | 짧게 끊는 저음 위주 클린 (원곡 어택 약 9 ms, 음이 빨리 끝남) · 톤 노브를 조금 줄여 로파이 질감 · 비브라토 켬 · 픽업 넥 [분리 음원 측정, v0.21.1] |
| 3 | 벌스 2 · 13–19마디 · 0:39 | 유지 (A1 MAIN) | Dm / D♭dim / F/C / G/B / B♭/A / G7 / (G7) | 피아노·신스가 들어옴 · 베이스가 D→D♭→C→B→A로 내려감 · 기타는 벌스 1과 같은 크기, 17–19마디는 거의 빠짐 · 픽업 넥 [분리 음원 측정, v0.21.1] |
| 4 | 후렴 · 20–26마디 · 1:02 | FS2 → A2 BIG | Fmaj7 / G7 / B♭maj7 / Fmaj7 (반복) | 코드 스트로크 · 원곡도 여기서 음높이 흔들림이 벌스의 절반(위아래 합 약 17 cents, 벌스 38) → 비브라토 끔, Palace OD를 켜 거친 질감 (원곡 배음이 벌스보다 많음) · 기타가 벌스보다 약 2.5 dB 큼 · 픽업 중간 [분리 음원 측정, v0.21.1] |
| 5 | 간주 · 27–31마디 · 1:25 | FS3 → A3 DREAM | F E♭ / F E♭ / B♭m/D♭ / F E♭ / D♭maj7 (인트로 진행) | 노래가 빠지고 기타가 앞으로 (벌스 1보다 3.4 dB) · 한 줄 선율 · 원곡 흔들림은 후렴과 같은 수준(위아래 합 약 18 cents) → 비브라토 끔 · 픽업 넥 · EXP A = 볼륨 [분리 음원 측정, v0.21.1] |
| 6 | 브레이크 · 32–34마디 · 1:41 | FS1 → A1 MAIN | F6 / D♭maj7 / Gm7 (피아노) | 기타 쉼 (피아노와 노래만) · 쉬는 동안 FS1 · 픽업 넥 [분리 음원 측정, v0.21.1] |
| 7 | 벌스 3 · 35–40마디 · 1:50 | 유지 (A1 MAIN) | G7 / Gm7 / C/A / C / C D♭ / D♭ E♭7 | 벌스 1과 같은 터치 · 끝 2마디 D♭·E♭7로 G♭ 조성 준비, 39–40마디는 기타가 작아짐 · 픽업 넥 [분리 음원 측정, v0.21.1] |
| 8 | 후렴 반복 (반음 올림) · 41–56마디 · 2:10 | FS2 → A2 BIG | G♭maj7 / A♭ / Bmaj7 / G♭maj7 (반복) | 후렴 코드 모양을 1프렛 위로 (F G7 B♭ → G♭ A♭ B, 화음 추정으로 확인) · 49마디부터 신스가 커지고 기타도 더 세게 (벌스 1보다 약 5.6 dB) · 픽업 중간 [분리 음원 측정, v0.21.1] |
| 9 | 아웃트로 · 57–61마디 · 3:02 | FS3 → A3 DREAM | Bmaj7 / A♭ / Bmaj7 / A♭7 / A♭ | 노래가 빠지고 기타가 가장 앞 (벌스 1보다 5.8 dB), 원곡에서 가장 거친 소리 (Palace OD 켜짐) · 원곡 흔들림 위아래 약 23 cents는 이 Scene에 없음 (S-12) · 마지막 A♭을 길게 · 픽업 넥 · EXP A = 볼륨: 마지막 A♭을 볼륨으로 줄이며 끝 (힐 40 %까지 · 무음까지는 기타 볼륨) [분리 음원 측정, v0.21.1] |
<!-- END GENERATED perform:ANNIE -->

- Tape Echo 1/4는 74 BPM에서 약 811 ms: 길게 느껴지면 1/8(약 405 ms)로 [계산·추론]

### 3.6 원곡 측정·목표 음색 (v0.21.1)

- 방법: 사용자 원곡 파일을 BS-Roformer SW로 분리 → 74 BPM 마디(1마디가 0.37초에서 시작)로 자름 → 웹 분석기(FLEXAPP.tone)로 측정, 음높이 흔들림은 pyin 음높이 추적 · 숫자만 저장, 음원은 저장소에 넣지 않음

| 구간 · 마디 | 기타 음량 (벌스 1 대비) | 배음 밀도 (dB) | 밝기 (Hz) | 음높이 흔들림 (cents, 위아래 합) | 좌우 상관 |
|---|---|---|---|---|---|
| 인트로 · 1–3 | 기타 없음 (피아노만) | — | — | — | — |
| 벌스 1 · 4–12 | 0 | −59.0 | 274 | 38 | −0.18 |
| 벌스 2 · 13–19 | +0.8 | −61.1 | 436 | 31 | 0.24 |
| 후렴 · 20–26 | +2.5 | −39.2 | 520 | 17 | 0.15 |
| 간주 · 27–31 | +3.4 | −44.9 | 616 | 18 | −0.18 |
| 벌스 3 · 35–40 | +2.4 | −56.7 | 327 | (벤드 섞임) | −0.05 |
| 후렴 반복 · 41–48 | +2.9 | −41.6 | 480 | 16 | 0.18 |
| 후렴 반복 · 49–56 | +5.6 | −42.5 | 399 | 26 | 0.18 |
| 아웃트로 · 57–61 | +5.8 | −32.7 | 287 | 23 | 0.25 |

- 읽은 것
  - 고역: 모든 구간에서 5 kHz가 중역보다 20~32 dB, 6.3 kHz가 28~55 dB 낮음 → YOU보다 훨씬 어두운 로파이 소리. 앰프 Treble 50 → 40, 끝 Para EQ 4번 밴드를 4.5 kHz 12dB(로우패스로 봄)로 [추론, H-05]
  - 흔들림: 벌스는 위아래 31~38 cents로 기준 클린(Lemon 벌스 12 cents)보다 큼, 후렴은 그 절반 → A1 비브라토 켬, A2 끔과 맞음. 속도는 2.7~3.7 Hz → Vibrato Rate 4 → 3.2 (이 블록 최솟값)
  - 음량: 후렴 +2.5 dB, 간주(기타 솔로 자리) +3.4 dB, 아웃트로 +5.8 dB → 목표 A2 +2 dB, A3 +3 dB
  - 벌스 1은 어택이 약 9 ms로 빠르고 음이 빨리 끝남: 짧게 끊는 저음 위주 클린
  - 인트로는 피아노만: 기타가 인트로를 치던 이전 표는 고침 (3.5)
- 흔들림 수치는 모두 위아래 합(peak-to-peak, cents): 한쪽 폭은 그 절반 · v0.21.1 연주 화면의 "약 5 cents"는 같은 측정의 RMS 값이라 섞여 있었음 → v0.21.7에 위아래 합으로 통일 (GPT 검토 지적)
- 확인 못 한 것: 딜레이 반복 시간(테이프 흔들림이 있으면 파형 자기상관으로 찾기 어려움), 옥타브 겹침 유무

<!-- BEGIN GENERATED tone:ANNIE -->
- 원천: `rigs/ANNIE.rigdesign.json` toneTargets, 웹 매뉴얼 Rig 화면 "원곡과 비교"의 기준 "곡 목표값"이 같은 값을 씀
- 비교에 쓰지 않는 항목은 —, 대역 22칸(80 Hz~10 kHz, 1/3옥타브)은 파일에만 있음

| Scene | 원곡 구간 | 대역 | 밝기 · 고역 끝 (Hz) | 배음 밀도 (dB) | 어택 (ms) | 감쇠 (dB/s) | 잔향 끝 (dB/s) | 첫 타격 (dB) | 음량 흔들림 (dB) | 좌우 폭 (dB) · 상관 |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 MAIN | 4~12마디 (벌스 1) · 0:10~0:39 (29초, 음 94개) | 대역 | 274 · 355 | −59.0 | 8.7 | 17.8 | — | 9.3 | 4.1 | — |
| A2 BIG | 20~26마디 (후렴) · 1:02~1:25 (23초, 음 111개) | 대역 | 520 · 937 | −39.2 | 21.8 | 3.6 | — | 8.6 | 3.0 | — |
| A3 DREAM | 27~31마디 (간주, 기타 솔로 자리) · 1:25~1:41 (16초, 음 69개) | 대역 | 616 · 883 | −44.9 | 18.9 | — | 2.2 | 8.8 | 2.5 | — |

- A1 MAIN: 사용자 원곡 annie_full.mp3(201.0초)를 BS-Roformer SW로 분리, 74 BPM 격자(1마디가 0.37초에서 시작), 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 스테레오 · 짧게 끊는 저음 위주 클린(어택 8.7 ms), 5 kHz 위가 거의 없음 · 좌우가 갈라져(상관 −0.18) 좌우 폭은 비교하지 않음
- A2 BIG: 사용자 원곡 annie_full.mp3(201.0초)를 BS-Roformer SW로 분리, 74 BPM 격자(1마디가 0.37초에서 시작), 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 스테레오 · 코드 스트로크, 벌스보다 배음이 많고 음높이 흔들림이 절반 (위아래 합 17 cents, 벌스 38) → 비브라토 끔과 맞음
- A3 DREAM: 사용자 원곡 annie_full.mp3(201.0초)를 BS-Roformer SW로 분리, 74 BPM 격자(1마디가 0.37초에서 시작), 웹 분석기(FLEXAPP.tone)로 측정 (2026-12-08) · guitar 스템 스테레오 · 노래가 빠지고 기타가 앞으로(벌스 1보다 3.4 dB 큼) · 잔향 끝 감쇠가 느림(2.2 dB/s) · 음높이 흔들림이 후렴과 같은 수준(위아래 합 18 cents) → 비브라토 끔 (v0.21.7)
<!-- END GENERATED tone:ANNIE -->

---

## 4. Muse「Assassin」(2006, Black Holes and Revelations)

### 4.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 템포·조성 | 약 125 BPM, D단조 (출판 기타 TAB·피아노 악보 모두 D단조, Fast Rock): 음원 분석(Spotify 데이터)은 G단조로 표기 → 청취로 확인 | [출판 악보 S44·S93], [제3자 S94] |
| 길이·구간 | 3분 31초 (앨범), 인트로×2 → 리프×2 → 헤비×2 → 벌스×2 → 후렴×2 → 리프×2 → 헤비×2 → 벌스 → 후렴×2 → 리프×2, 개방 D로 끝 | [제3자 S94], 구간 [커뮤니티 S95: 베이스 탭 1곳] |
| 인트로 리프 | 1부 B현 3·2프렛 반복(탭은 클린 표기), 2부 D현 8프렛–개방 펄스 | [커뮤니티 S95: UG 탭 여러 개] |
| 튜닝 | Drop D (DADGBE) | [커뮤니티 S44: 탭 다수] |
| 박자 | 4/4, 벌스 일부 5/4 | [커뮤니티 S44] |
| 앨범 시기 장비 | Manson 기타, Marshall·Vox·Diezel 앰프, Z.Vex Fuzz Factory, DigiTech Whammy, Keeley 컴프레서, Boss OC-2 | [언론 S44: Total Guitar] |
| 녹음 | 프로듀서 Rich Costey가 손가락·피크 소리까지 담으려 함 | [백과 S44] |
| 와미 | 커뮤니티 탭에 "+1옥타브 와미" 표기 구간 | [커뮤니티 S44] |
| 투어 기타 | Bomber(Floyd Rose)가 Absolution·BH&R 투어에 사용 | [언론 S45] |

### 4.2 튜닝

- **실제 Drop D 필요**: Drop Tune 블록은 모든 현을 함께 내리므로 6번 현만 내릴 수 없음 [추론]
- Drop D는 6번 현 기음이 약 73 Hz → PRE-LOW 하이패스를 68 Hz로 낮춤, 6번 현 부풂(04 문서)이 더 두드러질 수 있음

### 4.3 Rig「ASSASSIN」

<!-- BEGIN GENERATED rig:ASSASSIN:blocks -->
- 원천: `rigs/ASSASSIN.rigdesign.json` (11 블록, 경로 Straight, 스위치 On Release), 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Wham (Digitech® Whammy (Classic)) | Auto-Engage (EXP A) | 옥타브 업 와미 (EXP A Auto-Engage) | Mode + 1 Oct |
| 2 | Gray Comp (Ross® Compressor) | Scene | Keeley(Ross 계열) 대응 | Sustain 30, Level 50 |
| 3 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | Drop D 저역 정리 | 프리셋 PRE-LOW-68 |
| 4 | Round Fuzz (Dunlop® Fuzz Face) | Scene | 솔로용 퍼즈 (Fuzz Factory 대체 근사) | Fuzz 60, Volume 45 |
| 5 | ReValver Amp: 03 Herr Demon Ch3 (Diezel® Herbert (Channel 3)) | Scene | 하이게인 리프 | Gain 40, Bass 40, Mid 60, Treble 55, Out Level 기본값 |
| 6 | Cab: 4X12 CLASSIC 30W | Scene | V30 4x12 | OnAxis On, Mic DYN 57 |
| 7 | Stereo Doubler (Stereo Doubler (HeadRush® Original)) | Scene | 후렴 확장 | Intensity 60, Width 70, Output Gain −1 dB (Advanced) |
| 8 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | 솔로 음량 | 프리셋 LEAD+3 |
| 9 | Tape Echo (Maestro® Echoplex EP-3) | Scene | 솔로 잔향 | Sync On, Delay_Synced 3/16, Feedback 25, Mix 15, Tails On |
| 10 | Eleven Reverb (Avid® Reverb One (Eleven Rack)) | Scene | 짧은 공간 | Mode Studio, Mix 10, Tails On |
| 11 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:ASSASSIN:blocks -->

### 4.4 Scene

<!-- BEGIN GENERATED rig:ASSASSIN:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 RIFF** (R5) · 스위치 On Release

| 블록 | A1 RIFF | A2 CHORUS | A3 SOLO |
|---|---|---|---|
| 1 Wham (Auto) | X | X | X |
| 2 Gray Comp | O | O | O |
| 3 Para EQ PRE-LOW-68 | O | O | O |
| 4 Round Fuzz | X | X | O |
| 5 ReValver Amp | O | O | O |
| 6 Cab | O | O | O |
| 7 Stereo Doubler | X | O | X |
| 8 Graphic EQ LEAD+3 | X | X | O |
| 9 Tape Echo | X | X | O |
| 10 Eleven Reverb | O | O | O |
| 11 Para EQ ROOM-THR | O | O | O |
| 목표 음량 (A1 RIFF 대비, 목표값) | 0 dB | 0 dB | +3 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:ASSASSIN:scenes -->

- 익스프레션: Auto-Engage, A = Wham > Pitch (Off Pos Toe Up, Off Delay 200 ms)
- 퍼즈 + 하이게인 앰프 조합은 과포화·노이즈 위험 → SOLO에서 앰프 Gain을 낮춘 블록 Preset을 함께 불러오는 방식 검토 [실기확인]
- 한계: Fuzz Factory 모델 없음 (게이트·발진 특성 재현 불가), 원곡 다중 녹음 레이어 미재현, 투어 기타의 플로이드 로즈 암 효과는 Wham으로 근사

### 4.5 구간·연주

<!-- BEGIN GENERATED perform:ASSASSIN -->
- 원천: `data/songs.json` perform, 웹 매뉴얼 Rig 화면 "구간"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)
- D단조 (Spotify 분석은 G단조: 청취 확인) · ♩ = 125 · 4/4, 출처: ♩=125·D단조: Musicnotes, 구간 순서: 베이스 탭 1곳 (guitartabs.cc), 리프 위치: UG 탭 여러 개 [커뮤니티], Scene·연주법은 [추론] · 2026-11-30 재조사: Drop D·125 확인 [커뮤니티 여러 곳], 벌스 홀수 박 마디 있음, 앨범판으로 연습 (리믹스·편집판은 구성이 다름)

| 순서 | 구간 | 스위치 → Scene | 코드 | 연주 · 픽업 · 페달 |
|---|---|---|---|---|
| 1 | 인트로 1 | Rig 불러온 상태 그대로 → A1 RIFF | — | B현 3·2프렛 반복 16분 팜뮤트 · 탭은 클린 표기라 기타 볼륨을 4~5로 줄여 클린업 [추론] · 픽업 브릿지 (볼륨 4~5) [커뮤니티 탭] [추론 볼륨] |
| 2 | 인트로 2 | 유지 (A1 RIFF) | — | 기타 볼륨 10으로 올리고 D현 8프렛–개방 펄스, 끝에 파워코드 · 픽업 브릿지 (볼륨 10) |
| 3 | 리프 | 유지 (A1 RIFF) | — | 6번 줄 개방 D를 팜뮤트로 붙잡고 16분 유지, 오른손 힘 빼기 · 픽업 브릿지 |
| 4 | 헤비 파트 | FS2 → A2 CHORUS | — | 좌우 Doubler로 넓게, 파워코드 강세 · 픽업 브릿지 |
| 5 | 벌스 1 | FS1 → A1 RIFF | Dm C Gm Dm | 리프 사이를 왼손으로 확실히 뮤트 (탭: 현 뮤트 주의) · 벌스 몇 마디는 5/4·2/4 (탭 여러 곳), 박을 세며 연습 · 픽업 브릿지 [커뮤니티, 중하] 코드는 청취 확인 |
| 6 | 후렴 1 | FS2 → A2 CHORUS | — | 파워코드를 길게 + Doubler · 픽업 브릿지 |
| 7 | 리프 | FS1 → A1 RIFF | — | 마지막 마디는 드럼 필 → 쉬기 · 픽업 브릿지 |
| 8 | 헤비 파트 | FS2 → A2 CHORUS | — | 헤비 파트 1과 같음 · 픽업 브릿지 |
| 9 | 벌스 2 | FS1 → A1 RIFF | Dm C Gm Dm | 벌스 1과 같음 · 벌스 몇 마디는 5/4·2/4 (탭 여러 곳): 박을 세며 연습 · 픽업 브릿지 [커뮤니티, 중하] 코드는 청취 확인 |
| 10 | 후렴 2 | FS2 → A2 CHORUS | — | 후렴 1과 같음 · 픽업 브릿지 · 후렴 끝 필인에 EXP A로 +1옥타브 와미 [응용] |
| 11 | 리프 (끝) | FS1 → A1 RIFF | — | 리프 2번 뒤 6번 줄 개방 D로 끝 · 픽업 브릿지 |

- A3 SOLO(퍼즈 리드)는 구간 출처에 솔로 표기가 없어 기본 순서에서 뺌 · 와미·리드 필인을 넣을 때 '구간' 화면에서 추가
<!-- END GENERATED perform:ASSASSIN -->

- 고게인 앰프에서 기타 볼륨을 줄여 클린업하는 방법은 인트로 1부 전용: 볼륨 노브를 되돌리는 것을 잊지 않게 인트로 2 칸에 적어 둠 [추론]

---

## 5. Muse「Hysteria」(2003)

- v0.3.1: 이전 테스트 문서(rigs/HYSTERIA.md, v0.1.0)를 이 장으로 합침, 그 문서의 출처 번호는 01 문서 "Hysteria 출처 (H-S)" 표의 H-S01~H-S28
- 사용자 기타가 트레몰로 없는 MBC-1 → EXP A Chord Wham(코러스 파워코드 피치 흔들기)을 기본으로 채택
- Bank B 진입: FS2 Hold = Bank A/B, FS3 Hold = 튜너 [공식] · 딜레이: Rig Tempo Fixed 94 BPM, Tape Echo는 638 ms 직접 지정

### 5.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 수록 | Absolution (2003), 싱글 2003-12-01 | [언론·백과 H-S12] |
| 녹음 | AIR Studios(2002 말) → Livingston Studios(2003 초), 프로듀서 Rich Costey·Muse | [백과 H-S12] |
| 조성·템포 | A단조, ♩ = 약 94 (출판 기타 TAB), 반주 음원 판매처 93.15 BPM, 음원 분석 93 BPM | [출판 악보 H-S17], [판매사 S98], [제3자 S94] |
| 구간 | 인트로–벌스–후렴–벌스–후렴–솔로–솔로–후렴–아웃트로 | [제3자 S96: klang.io] |
| 화음 | 인트로·벌스 Am–E(7)–Dm–Am, 후렴 C–G7–Dm–Am / C–G7–Dm–E7, 솔로 Am–E–Dm–Am → C–G–Dm–Am | [커뮤니티 S97: UG 코드] |
| 튜닝 | 표준 (앨범 대부분 표준, Stockholm Syndrome만 Drop D) | [1차 H-S09], 탭 [커뮤니티 H-S26] |
| 기타 파트 | 악보상 Guitar 1·Guitar 2 | [출판 악보 H-S17] |
| 딜레이 기준값 (94 BPM) | 4분 638 ms / 8분 319 ms / 점8분 479 ms / 16분 160 ms | [계산: 60000 ÷ 94] |

| 원곡 장비 | 내용 | 근거 |
|---|---|---|
| 기타 | 1962년식 Gibson SG (굵은 넥, 트레몰로): Hysteria·Time Is Running Out | [1차 H-S09], [언론 H-S13] |
| 앰프 | Diezel 헤드 + Soldano 캐비닛 (헤드 VH4는 H-S13 기준, 스피커 종류 미확인) | [1차 H-S09], [언론 H-S13] |
| 이펙트 | Line 6 Echo Pro (랙, MIDI): 앰프와 병렬로 이펙트 루프에 | [1차 H-S09] |
| 녹음 | 캐비닛 앞 약 20개 마이크를 믹서로 섞고 곡마다 조합을 바꿈 | [1차 H-S09] |
| 연주 | 코러스 파워코드에 트레몰로 암 미세 조작, 리프 위 옥타브·벤딩 라인 / 솔로 1부 고음현 14프렛 부근 더블 피킹, 2부 C·G·Dm·Am 트라이어드 | [언론 H-S15·H-S28] |
| 베이스 | Marshall 3계통(클린·Big Muff·Animato) + Kyma 신스 더블링, 리프는 사운드체크 잼에서 시작해 16분 패턴으로 | [1차 H-S10], [백과 H-S12] |
| 라이브 | 2003–04 Diezel + Soldano (Manson Bomber 주 기타 [커뮤니티 H-S20], VH4 2대 [블로그 H-S18]) / 2013~ Kemper·Axe-Fx / 2026 Axe-Fx III 커스텀 캡처 / 2022 Isle of Wight는 곡 끝에 다른 곡 일부를 덧붙임 | [1차 H-S09], [언론 H-S14·H-S16·H-S19] |

- 설계에 넣지 않은 가설: 기타 앞단 퍼즈 재현법 [제조사 블로그 H-S22] (1차 자료는 Diezel 게인 위주), Chris 라이브 톤 = 클린 + Animato + 퍼즈 [커뮤니티 H-S21]
- 재현 목표: **2003 스튜디오 기타 톤**, 라이브 곡 끝 잼도 같은 RIFF 톤으로 연주 [추론]

### 5.2 Rig「HYSTERIA」 (Straight 경로, 10블록)

- 설계 원칙 [추론]
  - 원곡 기타는 앰프 게인 중심 → 기타 Scene에는 퍼즈 없음 (H-S09 기반)
  - 피치 블록(Chord Wham·Octaves)은 앰프 앞 → 깨끗한 신호에서 추적이 안정적
  - 스테레오 블록(Stereo Doubler·Eleven Reverb)은 앰프·캐비닛 뒤 [공식 S01: 스테레오 이펙트가 있을 때 스테레오 출력]
  - 솔로 음량은 앰프 뒤 Graphic EQ의 dB로 올림 → 게인 구조는 그대로
  - B1 BASS RIFF는 앰프·캐비닛 **Switch-Doubling B**로 베이스 앰프·캐비닛 전환 → 블록 수 그대로 [공식 S01: Scene Editor Doubling Switch]

<!-- BEGIN GENERATED rig:HYSTERIA:blocks -->
- 원천: `rigs/HYSTERIA.rigdesign.json` (10 블록, 경로 Straight, 스위치 On Release), 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기: 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Chord Wham (Digitech® Whammy (Poliphonic)) | Auto-Engage (EXP A) | 트레몰로 암이 없는 기타에서 코러스 파워코드의 피치 하강 흉내 (EXP A) | Mode - 2nd, Mix 100, Offset 0, Delay 0, Fdbk 0, Tails Off |
| 2 | Octaves (Boss® OC-2 Octave) | Scene | 기타로 베이스 리프 연습, 혼자 연습 시 무거운 리프에 저음 보강 | OctaveA 70, OctaveB 0, Mix 50 |
| 3 | Tri Fuzz (EHX® Big Muff Pi) | Scene | Chris의 Big Muff 계통 재현 (베이스 리프 전용) | Sustain 65, Tone 40, Volume 50 |
| 4 | ReValver Amp (Switch-Doubling) A: 03 Herr Demon Ch3 / B: 04 Hangar 18 LH1000 (Diezel® Herbert (Channel 3) / Hartke® LH1000) | Scene | A: VH4 미수록 → 같은 Diezel 계열 고게인 채널로 대체 [추론] / B: 베이스 리프용 클린 베이스 헤드 [추론] | Gain 40, Bass 45, Mid 60, Treble 55, Presence 45, Master 50, Out Level 기본값, B Gain 30, B Bass 55, B Mid 50, B Treble 45, B Master 50, B Out Level 기본값 |
| 5 | Cab (Switch-Doubling) A: 4X12 CLASSIC 30W / B: 8X10 BLUE LINE | Scene | A: Soldano 캐비닛 모델이 없어 고게인 4x12에 널리 쓰이는 V30 계열로 근사 [추론] / B: 베이스 캐비닛 | OnAxis On, OnAxis2 On, Breakup 0, Breakup2 0, Mic DYN 57 / B Mic DYN 421 |
| 6 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | 솔로 음량 +3 dB와 중역 강조 | 프리셋 LEAD+3, LoGain 0, LoMidGain 0, HiGain 0 |
| 7 | Stereo Doubler (Stereo Doubler (HeadRush® Original)) | Scene | 원곡의 다중 레이어 질감을 코러스에서 스테레오로 확장 [추론] | Intensity 60, Separation 20, Width 70, Output Gain −1 dB (Advanced) |
| 8 | Tape Echo (Maestro® Echoplex EP-3) | Scene | Echo Pro 병렬 딜레이의 낮은 믹스 공간감 대체 [추론] | Sync Off, Delay 638, Feedback 25, RecordLevel 50, Mix 15, HeadTilt 50, Wow 10, Hiss Off, Tails On |
| 9 | Eleven Reverb (Avid® Reverb One (Eleven Rack)) | Scene | 짧은 룸 공간감 (원곡은 리버브가 적음) [추론] | Mode Studio, Decay 35, Tone 60, Pre-Delay 20, Mix 12, Tails On |
| 10 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR-II·방 보정 (모든 Rig 마지막 슬롯) | 프리셋 ROOM-THR |
<!-- END GENERATED rig:HYSTERIA:blocks -->

- 내장 모델에 Diezel VH4 없음 → 같은 제조사 `03 Herr Demon Ch3`(Diezel Herbert)로 대체, 정밀 재현은 5.5 NAM
- 소리가 너무 현대적·타이트할 때: 같은 블록에서 A만 `03 Herr Demon Ch2`, 또는 HeadRush Amp 블록 A `89 SL-100 Drive`(Soldano SLO-100)·B `69 Blue Line Bass`(Ampeg SVT), ReValver Amp와 HeadRush Amp는 A/B 모델 목록이 다름 [커뮤니티 H-S25]
- 블록별 파라미터 전체(범위·화면 라벨)는 웹 매뉴얼 Rig 화면 "블록"과 11 문서

### 5.3 Scene·스위치·페달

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

- 모든 Scene이 10개 블록과 Doubling Switch를 모두 지정 → 전환 결과는 도착 Scene만으로 결정 [추론], 예외는 모두 [실기확인]
  - 같은 Scene 재입력 (H-06): 공연 중 같은 스위치 연속 입력 금지, 문제면 2-State Scene으로 바꾸고 State 2 = State 1 복사
  - Auto-Engage로 켜진 Chord Wham과 Scene 전환의 우선순위 (HY-07)
  - Doubling Switch가 앰프·캐비닛 두 블록에 함께 적용되는지 (HY-06) → 한쪽만 바뀌면 캐비닛 Switch-Doubling을 없애고 4X12 CLASSIC 30W 하나로
  - Tape Echo·Eleven Reverb는 Tails On → 꺼지는 Scene에서도 꼬리가 이어짐 (의도)

| 스위치 | Bank A | Bank B (혼자 연습) | 길게 (Hold) |
|---|---|---|---|
| FS1 | A1 RIFF | B1 BASS RIFF | 모드 선택 (고정) [공식 S01] |
| FS2 | A2 CHORUS | B2 HEAVY+OCT | **Bank A/B** (기본 Looper에서 변경) |
| FS3 | A3 SOLO | B3 RIFF (복귀) | Tuner |

- Hold 기능은 Footswitch Function = **On Release**일 때만 → 발을 뗄 때 바뀌므로 박자 앞에서 미리 밟기 (HY-12)
- Stomp 모드에서 FS1+FS2 = 이전 Rig, FS2+FS3 = 다음 Rig [공식 S01] → 인접 스위치 동시 입력 주의
- 익스프레션: Auto-Engage, EXP A = Chord Wham > Pitch (Range 0→100 %, Off Pos Toe Up, Off Delay 300 ms), EXP B 미사용 [공식 S01: 모드·범위·Off 조건]
  - 코러스 파워코드에서 1/4~1/2 밟았다 되돌리기: 토 스위치가 A/B를 바꾸므로 끝까지 깊게 밟지 않기, EXP A 선택 상태로 Rig 저장
  - 트레몰로 있는 기타면 Chord Wham을 지워 CPU 절약
- 음량 정합: A1에서 Rig Vol로 기준 → 같은 리프를 Scene마다 비교 (SOLO = RIFF +3 ±1 dB, 나머지 ±1 dB, 최종은 청음)
  - 조정 위치: CHORUS → Stereo Doubler Output Gain(Advanced), SOLO → Graphic EQ Gain, BASS RIFF → Tri Fuzz Volume → 앰프 B Out Level, HEAVY+OCT → Octaves Mix
- CPU: Switch-Doubling 앰프·캐비닛과 Chord Wham이 무거울 것으로 예상 [추론] → 줄이는 순서 ① Chord Wham ② Stereo Doubler ③ ReValver → HeadRush Amp (89 SL-100 Drive / 69 Blue Line Bass)

### 5.4 구간·연주

<!-- BEGIN GENERATED perform:HYSTERIA -->
- 원천: `data/songs.json` perform, 웹 매뉴얼 Rig 화면 "구간"과 연주 화면이 같은 표를 씀 (웹에서 고친 순서는 그 휴대폰·계정 기록에만 저장, 이 표는 그대로)
- A단조 · ♩ = 94 · 4/4, 출처: 키 Am·♩=94: Musicnotes (Karaoke Version 93.15 BPM), 구간: klang.io, 코드: UG 코드 (조회 많은 판), 기타 역할: Total Guitar·Guitar World (H-S09·H-S15·H-S28), Scene 배치 [추론] · 2026-11-30 재조사: 키·템포·튜닝·코드 일치, 끝은 E 유지 [커뮤니티], 솔로 뒤 간주 유무는 청취 확인

| 순서 | 구간 | 스위치 → Scene | 코드 | 연주 · 픽업 · 페달 |
|---|---|---|---|---|
| 1 | 인트로 | Rig 불러온 상태 그대로 → A1 RIFF | Am E Dm Am ×2 | 베이스 리프 뒤로 들어오는 옥타브·벤딩 라인 [언론 H-S15] · 픽업 브릿지 |
| 2 | 벌스 1 | 유지 (A1 RIFF) | Am E7 Dm Am | 탭은 베이스·드럼만 → 쉬거나 리프 끝음만 짧게 [커뮤니티] · 픽업 브릿지 |
| 3 | 후렴 1 | FS2 → A2 CHORUS | C G7 Dm Am · C G7 Dm E7 | 파워코드를 길게, Doubler로 넓게 · 픽업 브릿지 · EXP A를 1/4~1/2 밟았다 되돌려 암처럼 피치 흔들기 (Chord Wham) |
| 4 | 후렴 뒤 리프 | FS1 → A1 RIFF | — | 기타와 베이스가 맞물리는 더 무거운 리프 변형 [언론 H-S15] · 픽업 브릿지 |
| 5 | 벌스 2 | 유지 (A1 RIFF) | Am E7 Dm Am | 벌스 1과 같음 · 픽업 브릿지 |
| 6 | 후렴 2 | FS2 → A2 CHORUS | C G7 Dm Am · C G7 Dm E7 | 후렴 1과 같음 · 픽업 브릿지 · EXP A 피치 흔들기 |
| 7 | 솔로 1 | FS3 → A3 SOLO | Am E Dm Am ×2 | 고음 줄 14프렛 부근 더블 피킹 [언론 H-S15·H-S28] · 픽업 브릿지 |
| 8 | 솔로 2 | 유지 (A3 SOLO) | C G Dm Am ×2 | 높은 포지션 트라이어드를 울리기, 딜레이 638 ms가 울림을 보강 [언론 H-S15] · 픽업 브릿지 |
| 9 | 마지막 후렴 | FS2 → A2 CHORUS | C G7 Dm Am · C G7 Dm E7 | 후렴 1과 같음 · 픽업 브릿지 · EXP A 피치 흔들기 |
| 10 | 아웃트로 | FS1 → A1 RIFF | E (4마디 유지) | 리프 반복 후 E로 끝 [UG 코드], 라이브는 곡 끝에 잼을 붙이기도 함 [언론 H-S16] · 픽업 브릿지 |

- Bank B(B1 BASS RIFF·B2 HEAVY+OCT·B3 RIFF)는 혼자 연습용 · 합주 순서에는 넣지 않음
<!-- END GENERATED perform:HYSTERIA -->

### 5.5 NAM 대체 Rig「HYSTERIA NAM」(별도 Rig, 설계만)

| 슬롯 | 블록 | 설정 |
|---|---|---|
| 1 | Chord Wham | 5.2와 같음 |
| 2 | NAM (A2 Full, Switch-Doubling) | A: VH4 리듬 캡처 / B: VH4 리드 캡처 |
| 3 | Cab | 4X12 CLASSIC 30W, DYN 57 (앰프 헤드 캡처일 때만) |
| 4~7 | Graphic EQ LEAD+3, Stereo Doubler, Tape Echo, Eleven Reverb | 5.2와 같음 |

- Scene: A1 RIFF (NAM A) / A2 CHORUS (NAM A + Doubler) / A3 SOLO (NAM **B** + LEAD+3), 베이스 연습(Bank B)은 내장 모델 Rig에서
- 근거·제약 [공식]: 5.1.0 TONE3000 NAM 검색·다운로드, 5.2.0 Rig당 NAM 2개·Switch/Stereo Doubling·보정 메타데이터 인식, NAM 블록이 있으면 Rig 전환 잔향 불가, 한도·파일은 18 문서
- 캡처 고르기 [추론]: Amp Head 캡처(+ Cab 블록) 우선, 보정 레벨(18 dBu) 표기 캡처 우선, A2 Full·ESR 낮은 것, 리듬 Ch2·Ch3 저게인 / 리드 Ch3
  - 후보 (TONE3000 등록 확인, 청음 미검증) [커뮤니티 H-S23]: "Diezel VH4 2001 (18dBu)" (녹음 시기와 가까운 연식), "Diezel - VH4 [18dBu]": A2 제공 여부 미확인, A1뿐이면 NAM 1개 + SOLO는 LEAD+3

### 5.6 THR-II·튜닝·MIDI

- THR-II 연결은 05 문서 (방식 A 헤드폰 → AUX 권장): B1 BASS RIFF의 저역은 THR-II 소형 스피커로 부족할 수 있음 [추론], 헤드폰 출력에 Global EQ가 적용되는지 (HY-13)
- 가상 튜닝 불필요 (원곡 표준 [1차 H-S09])
- 외장 MIDI 불필요 (Scene 6개 = 스위치 3 × Bank 2): 쓰면 CC#21~26으로 Bank 전환·On Release 지연 없이 6 Scene 직접 호출 (17 문서)

### 5.7 실기 구축 (이 Rig에만 있는 단계)

1. 앰프·캐비닛 블록: 블록 탭 → X2 → Switch-Doubling → B 모델 지정 [공식 S01]
2. Tape Echo: Sync Off, 638 ms 직접 입력 / Tape Echo·Eleven Reverb Tails On, 메인 화면 Tail On
3. Scene Editor: 10개 블록 On/Off + Doubling Switch (B1만 B) + 색·이름 (5.3 표)
4. EXP A: Hardware Assign → Auto-Engage → Chord Wham Pitch, Off Pos Toe Up, Off Delay 300 ms
5. 블록 상태를 A1 RIFF로 맞추고 `HYSTERIA`로 저장 → 불러온 직후 RIFF 톤 (HY-15)

- 공통 단계(백업·Global Settings·Hardware Assign)는 07 문서 튜토리얼 F01·F02·T01

### 5.8 원곡 대비 한계

| 한계 | 내용 | 보완 |
|---|---|---|
| 앰프 | 내장 모델에 VH4 없음, Herbert는 다른 앰프 | 5.5 NAM |
| 마이킹 | 약 20개 마이크 혼합은 캐비닛 블록 1개로 재현 불가 [1차 H-S09] | 캐비닛 Stereo Doubling(마이크 2종) 실험 |
| 기타 | 1962 SG(험버커·트레몰로) vs MBC-1(트레몰로 없음) | 픽업별 Gain 조정, EXP A로 암 근사 |
| 피치 | Chord Wham 지연·음질 [실기확인] | 지연이 크면 Chord Wham 삭제 |
| 베이스 리프 | Kyma 신스·Marshall 3계통 병렬 미재현 [1차 H-S10] | 분기 경로 클린 + 퍼즈, Hybrid Synth −1옥타브 실험 |
| 옥타브 추적 | 16분음표(약 160 ms 간격)에서 OC-2 방식 추적 지연 가능성 [추론] | HY-11 |
| 출력 | THR-II 소형 스피커 저역 한계 [추론] | 공연은 PA·FRFR |

### 5.9 Hysteria 전용 실기 기록 (HY-04~HY-17, 전부 미실시)

| ID | 항목 | 방법 | 통과 기준 |
|---|---|---|---|
| HY-04 | Scene 전환 36조합 | 모든 출발→도착 조합 뒤 블록 상태 확인 | 5.3 표와 일치 |
| HY-06 | Doubling A↔B | A1↔B1 반복 | 앰프·캐비닛 동시 전환, 끊김·클릭 없음 |
| HY-07 | Auto-Engage와 Scene | 페달 조작 중 Scene 전환, B1에서 페달 조작 | 예측 가능한 동작 |
| HY-08 | 음량 | 5.3 음량 정합 | SOLO +3 ±1 dB, 그 외 ±1 dB |
| HY-09 | 스테레오 | 방식 A 좌우 분리, 방식 C(05 문서) 모노 합산 | 모노화·위상 문제 없음 |
| HY-10 | 잔향 | 딜레이·리버브가 꺼지는 Scene으로 전환 | 꼬리가 자연 감쇠 |
| HY-11 | 피치 지연 | Chord Wham 파워코드, Octaves 16분 리프 (94 BPM) | 연주 가능한 수준 |
| HY-12 | On Release 타이밍 | 후렴 진입 전환 | 박자에 맞게 전환 |
| HY-13 | Global EQ 범위 | 헤드폰 출력에서 Global EQ On/Off | 적용 여부 기록 |
| HY-14 | THR-II AUX | 과부하, Extended Stereo On/Off | 과부하 없음, 선호 기록 |
| HY-15 | Rig 로드 상태 | 불러온 직후 블록 상태 | A1 RIFF와 같음 |
| HY-16 | Bank 전환만 | Bank A↔B만 전환 | 톤 변화 없음 |
| HY-17 | NAM Rig | 캡처 2종 전환, CPU, 레벨 | 끊김 없음, 레벨 정합 |

- 모델 존재·화면 라벨·CPU·같은 Scene 재입력(이전 HY-01·02·03·05)은 공통 항목 S-01·S-02·H-06과 웹 블록 화면에 기록

---

## 6. 곡 공통 검증 항목

<!-- BEGIN GENERATED checks:S -->
- 원천: `data/checks.json` 그룹 S, 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 대상 |
|---|---|---|
| S-01 | 모든 블록 모델명이 Flex Prime 목록·화면에 존재 | 전 Rig |
| S-02 | CPU 미터 85 % 이하 (Doubler·ReValver·피치 블록 동시) · 85 %는 프로젝트 안전 여유값 [추론], 매뉴얼은 100 %에서 경고 [공식 S01] | 전 Rig |
| S-03 | Scene n×n 전환 결과가 표와 일치 | 전 Rig |
| S-04 | Rig Tempo Fixed + Sync 딜레이가 지정 BPM으로 동작 | LEMON, YOU, ANNIE, ASSASSIN |
| S-05 | Drop Tune Down 1의 코드 지연·음질 | LEMON-DT |
| S-06 | Octaves Up 파라미터 의미(OctaveA/B) | (v0.21.7 ANNIE에서 뺌, 다시 넣을 때) |
| S-07 | Round Fuzz + 하이게인 앰프 노이즈 | ASSASSIN |
| S-08 | 곡 간 Rig 전환 음량 ±1 dB | Setlist |
| S-09 | 사용자 청취로 원곡 기타 파트·톤 확인 | YOU, LEMON, ANNIE |
| S-10 | A2 LEAD 옥타브 선율 서스테인 (K Drive + Gray Comp), STR-HALL·Tape Echo 양, A3 SOLO 음량 (원곡은 베이스·드럼이 빠지는 구간) · 앰프 리턴처럼 L 한쪽(모노)으로 들을 때 Stereo Doubler가 울렁이거나 얇아지면 그 자리에서는 Doubler를 끔 (GPT 검토, H-30) | LEMON A2·A3 |
| S-11 | CPU: 12블록 LEMON (A3에서 리버브 2개 + 더블러 동시) ≤ 85 % [추론: 안전 여유], 초과 시 STR-HALL → Stereo Doubler 순서로 삭제 | LEMON·LEMON-DT |
| S-12 | Scene마다 원곡과 같은 구간을 이 Rig로 녹음(5~30초) → 웹 Rig › 점검 › 원곡과 비교 › 기준 곡 목표값 → 후보를 TST 사본으로 들어 보고 고칠 값만 Rig에 반영 · ANNIE는 Para EQ 4번 밴드 12dB가 고역을 줄이는지(H-05), Vibrato(A1)가 튜너로 ±15~19 cents 흔들리는지, 간주에 옥타브가 겹쳐 들리면 Octaves Up을 다시 비교, 아웃트로(A3, 비브라토 꺼짐)가 원곡보다 덜 흔들려 아쉬운지 · YOU는 Treble 45·마이크 축 밖이 원곡보다 너무 어둡지 않은지, 앰프 B 드라이브가 후렴(A2)·솔로(A3)에 충분한지 | YOU, ANNIE |

- Rig마다 따로 기록하는 항목 (체크 1개로 전 Rig 완료가 아님): S-01, S-02, S-03, S-04, S-11, S-12
<!-- END GENERATED checks:S -->

## 7. 합주용 Setlist

<!-- BEGIN GENERATED setlist -->
- 원천: `data/songs.json` setlist, 웹 매뉴얼 연주 화면의 "다음 곡" 순서

| 순서 | Rig | 곡 | 튜닝 확인 |
|---|---|---|---|
| 1 | LEMON (또는 LEMON-DT) | Lemon | **Eb 반음 내림으로 줄 내림** (두 기타 탭 v0.3.6 기준) · 줄을 못 내리면 LEMON-DT (소리가 신스처럼 변함) |
| 2 | YOU | YOU | 표준 (채보 가정) |
| 3 | ANNIE | annie. | 표준 |
| 4 | HYSTERIA | Hysteria | 표준 |
| 5 | ASSASSIN | Assassin | **Drop D로 줄 내림** |
<!-- END GENERATED setlist -->

- Setlist: 메뉴 > Setlists > + → 왼쪽 Rig 목록에서 추가 [공식]
- 빈 칸([Empty]): 매뉴얼에는 Rig·Hybrid 모드에서 해당 풋스위치가 비활성화된다는 설명만 있음 [공식] → Stomp 모드에서 FS1+FS2 / FS2+FS3로 넘길 때 빈 칸을 "튜닝 변경 표시"로 쓸 수 있는지 [실기확인]
- ASSASSIN 앞에서 Drop D로 내리는 시간을 MC·드럼 카운트로 확보 [추론]
