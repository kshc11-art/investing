# 19_SONG_TONE_LIBRARY — 합주곡 음색 라이브러리 (v0.2.0)

- 문서 버전: v0.2.0 (2026-11-28), v0.3.0 개정 (Rig·Scene·프리셋 표를 rigs/·data/에서 생성, LEMON-DT 앰프 시작값 정정)
- 사용자 역할: 밴드에서 **메인·리드 기타**, Lemon은 현악 파트도 맡을 수 있게 (1.5)
- 수록: 米津玄師「Lemon」, Lacuna(라쿠나)「YOU」, wave to earth「annie.」, Muse「Assassin」, Muse「Hysteria」(이전 테스트 결과 이관)
- 원래 지시의 19_MUSE_TONE_LIBRARY를 합주 범위 확대에 맞춰 이 파일로 통합 (Muse 곡 포함)
- 기타: 사용자 Cort MBC-1 초기형 = 브릿지 험버커 + **넥 싱글코일**, 트레몰로 암 없음 (04 문서)
- 출력: THR-II 방식 A(PHONES → AUX) 기준, 합주실은 05 문서 4장
- **모든 값은 [실험값], 모든 Rig는 HARDWARE TEST REQUIRED**
- 공통 규칙: 15 문서 R1~R8 (모든 Scene에서 블록 On/Off 명시)
- 설계 파일: rigs/*.rigdesign.json (블록·Scene·익스프레션 할당 포함) → `tools/validate_rigdesign.py`로 검사

---

- v0.3.0: 블록·Scene 표는 rigs/*.rigdesign.json, 프리셋 표는 data/presets.json, 음량 목표는 data/songs.json에서 생성 — 표 안의 값을 직접 고치지 말 것
- 시작값과 음색 검증을 분리: 표의 값은 모두 실기 전 시작값 [실험값], 원곡에 맞는지는 S-09(청취)·S-03(전환)으로 따로 판정

## 0. 공통 블록 프리셋 (한 번 만들어 모든 Rig에서 불러옴)

<!-- BEGIN GENERATED presets -->
- 원천: `data/presets.json` — 같은 이름은 모든 Rig에서 같은 값 (검사기 E-PRESET-VALUE), 값이 다르면 변형 이름(PRE-LOW-70 등)

| 프리셋 이름 | 블록 | 설정 [실험값] | 용도 | 쓰는 Rig |
|---|---|---|---|---|
| PRE-LOW | Para EQ | Band1 12dB 형식 75 Hz, Band2(Peak 고정) 140 Hz −3 dB Q 1.0, 나머지 0 (Type1 12dB, Freq1 75, Freq2 140, Gain2 -3, Q2 1) | 앰프 앞 저역 정리 (10 문서 3.1), 표준 튜닝 | CORE-ALT-LITE, CORE-ALT-LITE-6, LEMON, LEMON-DT, MASTER-D, YOU |
| PRE-LOW-70 | Para EQ | PRE-LOW와 같고 Freq1만 70 Hz (Type1 12dB, Freq1 70, Freq2 140, Gain2 -3, Q2 1) | 클린 위주 곡 (ANNIE) | ANNIE |
| PRE-LOW-68 | Para EQ | PRE-LOW와 같고 Freq1만 68 Hz (Type1 12dB, Freq1 68, Freq2 140, Gain2 -3, Q2 1) | Drop D (6번 현 D2 ≈ 73 Hz) | ASSASSIN |
| PRE-LOW-60 | Para EQ | PRE-LOW와 같고 Freq1만 60 Hz (Type1 12dB, Freq1 60, Freq2 140, Gain2 -3, Q2 1) | 6번 현 C (C2 ≈ 65 Hz) 튜닝 | MOTP |
| ROOM-THR | Para EQ | Band1 12dB 형식 65 Hz, Band2는 스윕 결과로 결정 — Band2(Freq2·Gain2) = 10 문서 3.4 스윕 결과 −3 dB, 측정 전에는 0 (Type1 12dB, Freq1 65) | THR-II·방 보정, 모든 Rig 마지막 슬롯 | ANNIE, ASSASSIN, CORE-ALT-LITE, CORE-ALT-LITE-6, HYSTERIA, LEMON, LEMON-DT, MASTER-D, MOTP, YOU |
| ROOM-FLAT | Para EQ | 모든 Gain 0, Band1 12dB 형식 40 Hz (Type1 12dB, Freq1 40) | 합주실·PA (ROOM-THR와 교체) | — |
| LEAD+3 | Graphic EQ | MidGain +2.0, HiMidGain +1.5, Gain +3.0 dB (MidGain 2, HiMidGain 1.5, Gain 3) | 솔로 음량 목표 +3 dB (최종 체감 +3 dB를 보장하지 않음 — 실측으로 조정) | ASSASSIN, CORE-ALT-LITE, CORE-ALT-LITE-6, HYSTERIA, MASTER-D, YOU |
| COMP-ROSS | Gray Comp | Sustain 40, Level 50에서 시작 → 켜고 끈 음량이 같아지게 Level 조정 (Sustain 40, Level 50) | 상시 컴프 (Ross Compressor 계열 [공식 S07]) | CORE-ALT-LITE, CORE-ALT-LITE-6, LEMON, LEMON-DT, MASTER-D, YOU |
| STR-PAD | Hybrid Synth | 현악 패드 (Octave +/-0, Setup Detune 1, Shape Super Saw 1, Noise 0, Attack 55, Release 60, DryVol 0, SynthVol 80, VolTrack 60, MaxNoteVol 100, Stereo On, FilterMode 12dB, Highpass 150, Cutoff 45, Reso 10, Keytrack 50, Amptrack 30, FiltAtt 2, FiltDec 5, FiltSus 70, FiltRel 50, FiltDepth 25, ArpOn Off, PPTMono Poly, PPTRange Normal) | LEMON B2 | LEMON, LEMON-DT |
| STR-BOW | Autoswell | 어택을 지워 활로 켜는 느낌 (Threshold 30, Attack 350, Mode Slow) | LEMON B1 바이올린 선율 | LEMON, LEMON-DT |
| STR-HALL | Eleven Reverb | 현악 전용 홀 (Mode Concert Hall, Decay 55, Tone 45, Pre-Delay 30, Mix 25, Tails On) | LEMON B1·B2, CPU가 모자라면 가장 먼저 삭제 | LEMON, LEMON-DT |
| MOTP-ARP | Hybrid Synth | 신스 아르페지오 (방식 A) (Octave +/-0, Setup Oct 1, Shape Saw, Noise 0, Attack 0, Release 20, DryVol 0, SynthVol 85, VolTrack 50, MaxNoteVol 100, Stereo On, FilterMode 24dB, Highpass 80, Cutoff 40, Reso 35, Keytrack 50, Amptrack 40, FiltAtt 0, FiltDec 3, FiltSus 20, FiltRel 2, FiltDepth 55, ArpOn On, ArpMode Up, ArpRate 1/16, ArpGate 60, ArpSwing 0, ArpOct 1 (AA'-BB'), ArpSync BPM, ArpBPM 125, ArpRetrigger Resync 1/16, PPTMono Poly, PPTRange Normal) | MOTP A1 | MOTP |
| MOTP-OCT | Kill Seq | 리듬 옥타브 토글 Toggle +12 (방식 B) (PattA Straight, SpeedA x 1, ModPattA 1, ModPreset Toggle +12, Attack 5, Decay 60, Sync BPM, BPMManual 125, OnPluck Resync 1/16) | MOTP A2 | MOTP |
<!-- END GENERATED presets -->

- 블록 프리셋 저장: 블록 설정 화면 Save → Save New Preset [공식]

---

## 1. 米津玄師「Lemon」(2018)

### 1.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 템포·박자 | 87 BPM, 4/4, 16분음표 셔플 느낌 | [커뮤니티 S41: 코드 사이트], 반주 음원 판매처도 87 BPM [S41] |
| 조성 | B장조(사이트 표기 Cb) / 관계 단조 G#m | [커뮤니티 S41] |
| 편곡 | 米津玄師, 편곡 협력 室屋光一郎 | [커뮤니티 S41] |
| 기타 구성 | 반주 음원 판매처 트랙 목록에 Electric Guitar 1 (L/R), Electric Guitar 2 (L/R) → 일렉 2파트가 좌우로 녹음된 것으로 보임 | [제3자 S41] |
| 기타 연주자·장비 | 확인 못 함 | [확인불가] |
| 실제 튜닝 | 표준 튜닝으로 연주 가능, 코드 사이트는 "반음 내림 튜닝 + 한 칸 올린 코드 모양"을 쉬운 방법으로 안내 | [커뮤니티 S41] |

### 1.2 튜닝 선택

| 방법 | 내용 | 장점 | 단점 |
|---|---|---|---|
| ① 표준 튜닝 | B장조 코드 그대로 (바레 코드 많음) | 지연·음질 저하 없음 | 운지 난도 |
| ② 가상 반음 내림 | Drop Tune: Mode = Down 1, Mix 100, Legacy = Refined → C장조 코드 모양으로 연주 | 운지 쉬움, 줄 감기 불필요 | 피치 처리 지연·코드 음질 [실기확인], 합주 전 튜닝 혼동 |
| ③ 실제 반음 내림 | 기타를 Eb 튜닝 | 음질 최상 | 다른 곡과 같은 기타로 쓰기 불편 |

- 권장 [추론]: 합주 1회차는 ②로 시작 → 지연이 느껴지면 ① 연습

### 1.3 Rig「LEMON」 (Straight 경로, 14블록 = 최대)

<!-- BEGIN GENERATED rig:LEMON:blocks -->
- 원천: `rigs/LEMON.rigdesign.json` (14 블록, 경로 Straight, 스위치 On Release) — 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기 — 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Drop Tune (Digitech® Drop) | Scene | 가상 반음 내림 (변형 Rig "LEMON-DT"만 사용) | Mode Down 1, Mix 100, Level 0, Legacy Refined |
| 2 | Gray Comp (Ross® Compressor) | Scene | 클린 아르페지오 균일화 | 프리셋 COMP-ROSS |
| 3 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW |
| 4 | Hybrid Synth (HeadRush® Original) | Scene | 현악 패드 (B2) — 기타 화음을 신스 현악으로 | 프리셋 STR-PAD |
| 5 | Autoswell (Digitech® Crescendo) | Scene | 바이올린 선율 (B1) — 피크 어택을 지워 활로 켜는 느낌 | 프리셋 STR-BOW |
| 6 | K Drive (Klon® Centaur) | Scene | 후렴 가벼운 크런치 | Drive 30, Tone 55, Level 60 |
| 7 | Amp: 64 BLACK LUX NORM (Fender® Deluxe Reverb (Normal)) | Scene | 맑은 클린 | Gain 35, Bass 40, Treble 60, Out Level 기본값 |
| 8 | Cab: 1X12 BLACK PANEL LUX | Scene | 1x12 오픈 계열 | OnAxis Off, Mic DYN 57 |
| 9 | Stereo Doubler (Stereo Doubler (HeadRush® Original)) | Scene | 후렴 좌우 확장 (원곡 L/R 2트랙 대체), 현악 Scene 폭 | Intensity 50, Width 70, Output Gain −1 dB (Advanced) |
| 10 | Volume (HeadRush® Original) | Scene | 볼륨 페달 (EXP A) — 딜레이·리버브 앞이라 스웰 때 잔향 유지 | 기본값 |
| 11 | Tape Echo (Maestro® Echoplex EP-3) | Scene | 간주·여린 구간, 바이올린 선율 잔향 | Sync On, Delay_Synced 1/8, Feedback 20, Mix 12, Tails On |
| 12 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 기본 공간 | Mode Room, Mix 15, Tails On |
| 13 | Eleven Reverb (Avid® Reverb One (Eleven Rack)) | Scene | 현악 전용 홀 — CPU가 모자라면 가장 먼저 삭제 | 프리셋 STR-HALL |
| 14 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:LEMON:blocks -->

### 1.4 Scene (Bank A = 기타, Bank B = 현악)

<!-- BEGIN GENERATED rig:LEMON:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 VERSE** (R5) · 스위치 On Release

| 블록 | A1 VERSE | A2 CHORUS | A3 SOFT | B1 STR-LINE | B2 STR-PAD | B3 GTR-CLEAN |
|---|---|---|---|---|---|---|
| 1 Drop Tune | X | X | X | X | X | X |
| 2 Gray Comp COMP-ROSS | O | O | O | O | O | O |
| 3 Para EQ PRE-LOW | O | O | O | O | O | O |
| 4 Hybrid Synth STR-PAD | X | X | X | X | O | X |
| 5 Autoswell STR-BOW | X | X | X | O | X | X |
| 6 K Drive | X | O | X | X | X | X |
| 7 Amp | O | O | O | O | O | O |
| 8 Cab | O | O | O | O | O | O |
| 9 Stereo Doubler | X | O | X | O | O | X |
| 10 Volume | O | O | O | O | O | O |
| 11 Tape Echo | X | X | O | O | X | X |
| 12 AIR Reverb | O | O | O | O | O | O |
| 13 Eleven Reverb STR-HALL | X | X | X | O | O | X |
| 14 Para EQ ROOM-THR | O | O | O | O | O | O |
| 목표 음량 (A1 VERSE 대비, 목표값) | 0 dB | +1 dB | −1 dB | 0 dB | −1 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:LEMON:scenes -->

- B3 GTR-CLEAN = A1과 같은 상태 → Bank B에 있는 채로 기타로 돌아갈 수 있게 함 (Bank 전환 없이)
- 픽업 [추론]: VERSE 넥 싱글(톤 약간 줄임), CHORUS 브릿지 험버커, 현악 Scene은 넥 싱글 + 톤 노브 6 정도
- 익스프레션: Advanced, A = Volume > Volume (Heel 0 → Toe 100) — 곡 시작 볼륨 스웰·음량 조절
  - Advanced를 쓰는 이유: Classic은 토 스위치가 Volume 블록을 바이패스해 Scene의 O 지정과 충돌할 수 있음 [공식 동작 기반 추론]
  - Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0% = **Off** (On이면 힐 위치에서 튜너 화면이 열려 FS2·FS3 기능이 바뀜) [공식]
  - 곡 시작 전 페달을 토 쪽으로 두기 (힐이면 소리가 나지 않음) [추론]
- 변형 Rig「LEMON-DT」: 같은 구성에 Drop Tune을 모든 Scene에서 O (rigs/LEMON-DT.rigdesign.json)
  - 현악 Scene에서는 신스가 피치 변환된 신호를 추적 → 지연·오음 위험 [추론] → 현악을 맡는 날은 표준 튜닝 LEMON 권장
<!-- BEGIN GENERATED rigdiff:LEMON:LEMON-DT -->
- `LEMON` 대비 `LEMON-DT`의 차이 (자동 비교)
- 블록: 동일
- Scene: A1 VERSE: 슬롯 1 상태 다름; A2 CHORUS: 슬롯 1 상태 다름; A3 SOFT: 슬롯 1 상태 다름; B1 STR-LINE: 슬롯 1 상태 다름; B2 STR-PAD: 슬롯 1 상태 다름; B3 GTR-CLEAN: 슬롯 1 상태 다름
<!-- END GENERATED rigdiff:LEMON:LEMON-DT -->
- 한계: 원곡 기타 2파트를 1명이 연주 → 섹션별로 더 중요한 파트를 선택해야 함, 실제 원곡 기타 톤(드라이브 양·모듈레이션)은 청취로 확인 필요

### 1.5 현악 파트 맡기 (사용자 요청)

| 항목 | 내용 | 근거 |
|---|---|---|
| 원곡 편곡 | 편곡 米津玄師, 편곡 협력 室屋光一郎 | [커뮤니티 S41], 누가 현악을 편곡했는지는 [확인불가] |
| 현악이 나오는 구간·음 | 공개 자료에서 확인 못 함 | [확인불가] → 원곡 청취 또는 악보로 확인 |
| 악보 | 출판 밴드 스코어 「BAND SCORE PIECE No.1997」(フェアリー, 2018-03) 존재 | [출판 악보 S47: 국립국회도서관 서지], 현악 파트 수록 여부 [확인불가] |
| 「ウェッ」 소리 | 사람 목소리 샘플 → 기타로 재현 대상 아님 | [커뮤니티 S46] |

- 두 가지 소리 [추론]
  - **바이올린 선율 (B1 STR-LINE)**: Autoswell로 피크 어택 제거 + 넥 싱글 + 홀 리버브 → 한 줄 선율(대선율·간주)
    - 연주법: 피크를 약하게, 음 사이를 레가토로, 왼손 비브라토로 바이올린 떨림 표현
    - 볼륨 페달로 직접 스웰하면 더 자연스러움 (Autoswell을 끄고 EXP A로)
  - **현악 패드 (B2 STR-PAD)**: Hybrid Synth가 기타 화음을 슈퍼소 신스로 바꿔 느린 어택의 현악 합주처럼
    - 연주법: 3~4음 화음을 고음 줄 쪽에서 짧은 보이싱으로, 화음을 바꿀 때 줄을 확실히 끊기 (폴리 추적 오인식 줄이기)
- 원곡 음역: 바이올린 선율이 기타보다 높으면 12프렛 이상에서 연주 [추론]
- 밴드 편곡 정할 것: 현악을 맡는 구간에는 리드 기타가 비므로, 다른 기타·키보드와 구간 나누기 → 정해지면 Scene 배치를 v0.2.x에서 조정

## 2. Lacuna (라쿠나)「YOU」(2022)

### 2.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 발매 | 2022-02-24, EP [Summer Tales] 타이틀곡, 3분 34초 | [공식 음원 사이트 S42] |
| 작사·작곡 / 편곡 | 장경민 / Lacuna | [공식 음원 사이트 S42] |
| 멤버 | 장경민(보컬·기타), 정민혁(기타), 김호(베이스), 오이삭(드럼) | [음원 서비스 소개 S42] |
| 템포·조성·튜닝 | 확인 못 함 | [확인불가] |
| 기타 장비 | 확인 못 함 | [확인불가] |

- 이 곡은 근거 자료가 거의 없어 **장르 일반형 설계**로 시작, 사용자 청취 확인 후 v0.2.x에서 수정
- 사용자 파트: 메인·리드 기타 (2026-11-28 확인) → A3 LEAD·B1 AMBI가 핵심 Scene
- 아직 확인할 항목: ① BPM ② 키 ③ 원곡에서 리드 기타가 나오는 구간 ④ 클린·드라이브 비율 ⑤ 딜레이가 들리는 구간

### 2.2 Rig「YOU」(장르 일반형: 밝은 인디 록) [추론]

<!-- BEGIN GENERATED rig:YOU:blocks -->
- 원천: `rigs/YOU.rigdesign.json` (11 블록, 경로 Straight, 스위치 On Release) — 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기 — 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Gray Comp (Ross® Compressor) | Scene | 클린 균일화 | 프리셋 COMP-ROSS |
| 2 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW |
| 3 | Palace OD (MXR® Duke of Tone) | Scene | 리듬 드라이브 | Type OD, Drive 40, Tone 55, Volume 55 |
| 4 | Jimmy OD (MXR® Timmy) | Scene | 리드 추가 드라이브 | Gain 35, Treble 55, Bass 40, Volume 60 |
| 5 | Amp: 66 AC Hi BOOST (Vox® AC30 Top Boost) | Scene | 밝은 크런치 | Gain 30, Treble 55, Bass 40, Out Level 기본값 |
| 6 | Cab: 2X12 AC BLUE | Scene | Vox 2x12 | OnAxis On, Mic DYN 57 |
| 7 | C2 Chorus (Boss® CE-2 Chorus) | Scene | 클린 반짝임 | Sync Off, Rate 0.8, Depth 30 |
| 8 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | 리드 음량 | 프리셋 LEAD+3 |
| 9 | BBD Delay (EHX® Deluxe Memory Man) | Scene | 리드·간주 | Mode MOD, Sync On, Delay_Synced 3/16, Feedback 30, Mix 18, Tails On |
| 10 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 | Mode Room, Mix 15, Tails On |
| 11 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:YOU:blocks -->

### 2.3 Scene

<!-- BEGIN GENERATED rig:YOU:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 CLEAN** (R5) · 스위치 On Release

| 블록 | A1 CLEAN | A2 DRIVE | A3 LEAD | B1 AMBI |
|---|---|---|---|---|
| 1 Gray Comp COMP-ROSS | O | O | O | O |
| 2 Para EQ PRE-LOW | O | O | O | O |
| 3 Palace OD | X | O | O | X |
| 4 Jimmy OD | X | X | O | X |
| 5 Amp | O | O | O | O |
| 6 Cab | O | O | O | O |
| 7 C2 Chorus | O | X | X | O |
| 8 Graphic EQ LEAD+3 | X | X | O | X |
| 9 BBD Delay | X | X | O | O |
| 10 AIR Reverb | O | O | O | O |
| 11 Para EQ ROOM-THR | O | O | O | O |
| 목표 음량 (A1 CLEAN 대비, 목표값) | 0 dB | 0 dB | +3 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:YOU:scenes -->

- 익스프레션: Advanced, A = AIR Reverb > Mix (15→40) + BBD Delay > Mix (18→30) — 엔딩 공간 확장 (16 문서 #1 변형)
  - 힐 값 = 블록 기본값(15·18) → 페달을 뒤로 두어도 Scene 표의 소리 유지 (힐 0이면 A3·B1에서 딜레이가 사라짐)
- 픽업: CLEAN 넥 싱글 / DRIVE·LEAD 브릿지 험버커

---

## 3. wave to earth「annie.」(2024)

### 3.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 발매 | 2024-09-06, [play with earth! 0.03] 수록 | [음원 인식 서비스 S43] |
| 크레딧 | 보컬·작곡·프로듀서 Kim Daniel, 신스·작곡 John Cha, 베이스 Dong Q, 드럼 Jonggeun Cho | [음원 인식 서비스 S43] |
| 조성 | F (코드 사이트 1곳) | [커뮤니티 S43, 신뢰도 낮음] |
| 템포 | 확인 못 함 | [확인불가] |
| 기타리스트 장비 (곡별 아님) | Telecaster 계열, JHS 재발매 Ross 컴프레서(상시 On), Analog Man Prince of Tone, EHX Micro POG(2019~2026 보드 상시), Strymon Mobius, Boss DD-500, Chase Bliss Warped Vinyl | [커뮤니티 S43: Equipboard, 다수 "검토 필요"] |

- 주의: 위 장비가 「annie.」 녹음에 쓰였다는 근거는 없음 → 밴드의 일반적 음색 방향으로만 사용

### 3.2 장비 대응 [추론]

| 원 장비 | Flex Prime 대응 | 근거 |
|---|---|---|
| Ross 컴프레서 | Gray Comp = Ross Compressor 계열 | [공식 S07] |
| Prince of Tone | Palace OD = MXR Duke of Tone 계열 (Prince of Tone 설계 계승 제품) | [공식 S07] + [추론] |
| Warped Vinyl·Mobius 비브라토 | Vibrato (Boss CE-1 Vibrato Mode 계열) 또는 AIR Vibrato | [공식 S07] |
| Micro POG | Octaves Up (HeadRush Original) — POG와 동일 동작 아님 | [추론] |
| DD-500 | Tape Echo | [추론] |

### 3.3 Rig「ANNIE」

<!-- BEGIN GENERATED rig:ANNIE:blocks -->
- 원천: `rigs/ANNIE.rigdesign.json` (10 블록, 경로 Straight, 스위치 On Release) — 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기 — 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Gray Comp (Ross® Compressor) | Scene | 상시 컴프 | Sustain 50, Level 50 |
| 2 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW-70 |
| 3 | Palace OD (MXR® Duke of Tone) | Scene | 살짝 거친 클린 | Type Boost, Drive 20, Tone 45, Volume 55 |
| 4 | Octaves Up (HeadRush® Original) | Scene | 은은한 옥타브 겹침 | OctaveA 30, OctaveB 0, Mix 20 |
| 5 | Amp: 65 BLACK PRINCE REV (Fender® Princeton Reverb) | Scene | 작은 Fender 클린 | Gain 35, Treble 50, Bass 40, Out Level 기본값 |
| 6 | Cab: 1X12 BLACK PANEL LUX | Scene | 1x12 | OnAxis Off, Mic RIBBON 121 |
| 7 | Vibrato (Boss® CE-1 (Vibrato Mode)) | Scene | 로파이 흔들림 | Sync Off, Rate 4, Depth 25, Width 50 |
| 8 | Tape Echo (Maestro® Echoplex EP-3) | Scene | 흐린 잔향 | Sync On, Delay_Synced 1/4, Feedback 25, Mix 15, Wow 30, Tails On |
| 9 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 | Mode Room, Mix 22, Tails On |
| 10 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:ANNIE:blocks -->

### 3.4 Scene

<!-- BEGIN GENERATED rig:ANNIE:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 MAIN** (R5) · 스위치 On Release

| 블록 | A1 MAIN | A2 BIG | A3 DREAM |
|---|---|---|---|
| 1 Gray Comp | O | O | O |
| 2 Para EQ PRE-LOW-70 | O | O | O |
| 3 Palace OD | O | O | X |
| 4 Octaves Up | X | X | O |
| 5 Amp | O | O | O |
| 6 Cab | O | O | O |
| 7 Vibrato | O | X | O |
| 8 Tape Echo | O | O | O |
| 9 AIR Reverb | O | O | O |
| 10 Para EQ ROOM-THR | O | O | O |
| 목표 음량 (A1 MAIN 대비, 목표값) | 0 dB | +1 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:ANNIE:scenes -->

- A2 BIG: 같은 블록 구성에서 비브라토만 끄고 음량 +1 dB → 블록 Preset 로드(Palace OD Drive 35 %)로 드라이브를 올리는 방식은 끊김 여부 확인 후 적용 [실기확인]
- 사용자 파트: 메인·리드 기타 → 원곡 메인 기타 리프·선율 중심, BPM·키는 아직 미확인
- 픽업: 넥 싱글코일 (원 기타가 Telecaster 계열이라 싱글코일 질감에 가까움 [추론])
- 익스프레션: Advanced, A = Vibrato > Depth (25 → 60 %) — 로파이 흔들림 양을 발로 조절
  - 힐 값 = 기본값 25 % (힐 0이면 A1·A3에서 비브라토가 사라짐)
  - Classic을 쓰지 않는 이유: 할당 파라미터 편집 잠김 + 토 스위치가 Vibrato 블록을 바이패스 [공식]

---

## 4. Muse「Assassin」(2006, Black Holes and Revelations)

### 4.1 확인된 정보

| 항목 | 내용 | 근거 |
|---|---|---|
| 템포·조성 | 약 125 BPM, D단조 (공식 피아노·보컬·기타 악보) | [출판 악보 S44] |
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
- 원천: `rigs/ASSASSIN.rigdesign.json` (11 블록, 경로 Straight, 스위치 On Release) — 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기 — 의미는 11 문서·웹 블록 상세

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

---

## 5. Muse「Hysteria」(2003) — 이관 요약

- 상세 근거·검증 계획은 rigs/HYSTERIA.md (이전 테스트 문서 v0.1.0 원본 보존)
- 이번 이관에서 바뀐 점
  - 사용자 기타가 트레몰로 없는 MBC-1로 확인되어 EXP A Chord Wham(코러스 파워코드 피치 흔들기)을 기본으로 채택
  - Bank B 진입: FS2 Hold = Bank A/B (FS3은 튜너 유지) — 두 설정 모두 공식 메뉴에 있음 [공식]
  - 딜레이 시간: Rig Tempo = Fixed 94 BPM 기능이 공식 확인되어 Sync 방식도 사용 가능 [공식]

| 블록 | A1 RIFF | A2 CHORUS | A3 SOLO | B1 BASS RIFF | B2 HEAVY+OCT | B3 RIFF |
|---|---|---|---|---|---|---|
| Chord Wham | X | X | X | X | X | X |
| Octaves | X | X | X | O | O | X |
| Tri Fuzz | X | X | X | O | X | X |
| Amp (03 Herr Demon Ch3 / B: 04 Hangar 18 LH1000) | O(A) | O(A) | O(A) | O(B) | O(A) | O(A) |
| Cab (4X12 CLASSIC 30W / B: 8X10 BLUE LINE) | O(A) | O(A) | O(A) | O(B) | O(A) | O(A) |
| Graphic EQ LEAD+3 | X | X | O | X | X | X |
| Stereo Doubler | X | O | X | X | O | X |
| Tape Echo (638 ms) | O | O | O | X | X | O |
| Eleven Reverb | O | O | O | X | O | O |
| ROOM-THR (슬롯 10) | O | O | O | O | O | O |

- 익스프레션: Auto-Engage, A = Chord Wham > Pitch (Off Pos Toe Up, Off Delay 300 ms)
- Rig Tempo: Fixed 94 BPM (Tape Echo는 ms 638로 직접 지정 → 템포 설정과 무관하게 같은 값)

---

## 6. 곡 공통 검증 항목

<!-- BEGIN GENERATED checks:S -->
- 원천: `data/checks.json` 그룹 S — 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 대상 |
|---|---|---|
| S-01 | 모든 블록 모델명이 Flex Prime 목록·화면에 존재 | 전 Rig |
| S-02 | CPU 미터 85 % 이하 (Doubler·ReValver·피치 블록 동시) — 85 %는 프로젝트 안전 여유값 [추론], 매뉴얼은 100 %에서 경고 [공식 S01] | 전 Rig |
| S-03 | Scene n×n 전환 결과가 표와 일치 | 전 Rig |
| S-04 | Rig Tempo Fixed + Sync 딜레이가 지정 BPM으로 동작 | LEMON, YOU, ANNIE, ASSASSIN |
| S-05 | Drop Tune Down 1의 코드 지연·음질 | LEMON-DT |
| S-06 | Octaves Up 파라미터 의미(OctaveA/B) | ANNIE |
| S-07 | Round Fuzz + 하이게인 앰프 노이즈 | ASSASSIN |
| S-08 | 곡 간 Rig 전환 음량 ±1 dB | Setlist |
| S-09 | 사용자 청취로 원곡 기타 파트·톤 확인 | YOU, LEMON, ANNIE |
| S-10 | Hybrid Synth 화음 추적(지연·오음), Autoswell 어택 길이, 현악 Scene 음량 | LEMON B1·B2 |
| S-11 | CPU: 14블록 LEMON (신스 + 리버브 2개) ≤ 85 % [추론: 안전 여유], 초과 시 STR-HALL → Stereo Doubler 순서로 삭제 | LEMON·LEMON-DT |

- Rig마다 따로 기록하는 항목 (체크 1개로 전 Rig 완료가 아님): S-01, S-02, S-03, S-04, S-11
<!-- END GENERATED checks:S -->

## 7. 합주용 Setlist 예시

| 순서 | Rig | 튜닝 확인 |
|---|---|---|
| 1 | LEMON-DT (또는 LEMON) | 표준 (가상 −1) |
| 2 | YOU | 표준 (확인 필요) |
| 3 | ANNIE | 표준 (확인 필요) |
| 4 | HYSTERIA | 표준 |
| 5 | ASSASSIN | **Drop D로 줄 내림** |

- Setlist: 메뉴 > Setlists > + → 왼쪽 Rig 목록에서 추가 [공식]
- 빈 칸([Empty]): 매뉴얼에는 Rig·Hybrid 모드에서 해당 풋스위치가 비활성화된다는 설명만 있음 [공식] → Stomp 모드에서 FS1+FS2 / FS2+FS3로 넘길 때 빈 칸을 "튜닝 변경 표시"로 쓸 수 있는지 [실기확인]
