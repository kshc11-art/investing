# 19_SONG_TONE_LIBRARY — 합주곡 음색 라이브러리 (v0.2.0)

- 문서 버전: v0.2.0 (2026-11-28)
- 사용자 역할: 밴드에서 **메인·리드 기타**, Lemon은 현악 파트도 맡을 수 있게 (1.5)
- 수록: 米津玄師「Lemon」, Lacuna(라쿠나)「YOU」, wave to earth「annie.」, Muse「Assassin」, Muse「Hysteria」(이전 테스트 결과 이관)
- 원래 지시의 19_MUSE_TONE_LIBRARY를 합주 범위 확대에 맞춰 이 파일로 통합 (Muse 곡 포함)
- 기타: 사용자 Cort MBC-1 초기형 = 브릿지 험버커 + **넥 싱글코일**, 트레몰로 암 없음 (04 문서)
- 출력: THR-II 방식 A(PHONES → AUX) 기준, 합주실은 05 문서 4장
- **모든 값은 [실험값], 모든 Rig는 HARDWARE TEST REQUIRED**
- 공통 규칙: 15 문서 R1~R8 (모든 Scene에서 블록 On/Off 명시)
- 설계 파일: rigs/*.rigdesign.json (블록·Scene·익스프레션 할당 포함) → `tools/validate_rigdesign.py`로 검사

---

## 0. 공통 블록 프리셋 (한 번 만들어 모든 Rig에서 불러옴)

| 프리셋 이름 | 블록 | 설정 [실험값] | 용도 |
|---|---|---|---|
| PRE-LOW | Para EQ | Type1 = 12dB, Freq1 = 75 Hz(표준)/68 Hz(Drop D), Band2(Peak 고정, 형식 선택 없음) 140 Hz −3 dB Q 1.0, 나머지 0 | 앰프 앞 저역 정리 (10 문서 3.1) |
| ROOM-THR | Para EQ | Type1 = 12dB 65 Hz, Band2 = 10 문서 3.4 스윕 결과 −3 dB | THR-II·방 보정, 모든 Rig 마지막 슬롯 |
| ROOM-FLAT | Para EQ | 모든 Gain 0, Type1 = 12dB 40 Hz | 합주실·PA용 (ROOM-THR와 교체) |
| LEAD+3 | Graphic EQ | MidGain +2.0, HiMidGain +1.5, Gain +3.0 dB | 솔로 음량 |
| COMP-ROSS | Gray Comp (Ross Compressor 계열 [공식 S07]) | Sustain 40 %, Level = 켜고 끈 음량 같게 | 상시 컴프 |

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

| 슬롯 | 블록 (기기 표기) | 역할 | 시작값 [실험값] |
|---|---|---|---|
| 1 | Drop Tune | 가상 반음 내림 (변형 Rig "LEMON-DT"만 사용) | Down 1, Mix 100, Level 0 dB, Refined |
| 2 | Gray Comp | 클린 아르페지오 균일화 | 프리셋 COMP-ROSS |
| 3 | Para EQ | 저역 정리 | 프리셋 PRE-LOW (75 Hz) |
| 4 | Hybrid Synth | **현악 패드** (B2) — 기타 화음을 신스 현악으로 | Shape Super Saw 1, Setup Detune 1, Attack 55, Release 60, DryVol 0, SynthVol 80, Filter 12dB, Cutoff 45, Reso 10, Highpass 150 Hz, Poly — 블록 프리셋 STR-PAD |
| 5 | Autoswell (DigiTech Crescendo 계열) | **바이올린 선율** (B1) — 피크 어택을 지워 활로 켜는 느낌 | Threshold 30, Attack 350 ms, Mode Slow — 블록 프리셋 STR-BOW |
| 6 | K Drive (Klon Centaur 계열) | 후렴 가벼운 크런치 | Drive 30 %, Tone 55 %, Level 60 % |
| 7 | Amp: 64 BLACK LUX NORM (Fender Deluxe Reverb Normal) | 맑은 클린 | 게인 계열 35 %, Bass 40 %, Treble 60 %, Out Level 기준 |
| 8 | Cab: 1X12 BLACK PANEL LUX | 1x12 오픈 계열 | Mic Dyn 57, On-Axis Off |
| 9 | Stereo Doubler | 후렴 좌우 확장 (원곡 L/R 2트랙 대체), 현악 Scene 폭 | Intensity 50, Width 70, Output Gain −1 dB |
| 10 | Volume | 볼륨 페달 (EXP A) — 딜레이·리버브 앞이라 스웰 때 잔향 유지 | 페달 Heel 0 → Toe 100 |
| 11 | Tape Echo | 간주·여린 구간, 바이올린 선율 잔향 | Sync On, Rig Tempo Fixed 87, Delay 1/8, Feedback 20, Mix 12 |
| 12 | AIR Reverb | 기본 공간 | Mode Room, Mix 15, Tails On |
| 13 | Eleven Reverb | **현악 전용 홀** — CPU가 모자라면 가장 먼저 삭제 | Concert Hall, Decay 55, Pre-Delay 30, Mix 25, Tails On — 블록 프리셋 STR-HALL |
| 14 | Para EQ | THR 보정 | 프리셋 ROOM-THR |

### 1.4 Scene (Bank A = 기타, Bank B = 현악)

| 블록 | A1 VERSE | A2 CHORUS | A3 SOFT | B1 STR-LINE | B2 STR-PAD | B3 GTR-CLEAN |
|---|---|---|---|---|---|---|
| Drop Tune | X (LEMON-DT는 전부 O) | X | X | X | X | X |
| Gray Comp | O | O | O | O | O | O |
| Para EQ PRE-LOW | O | O | O | O | O | O |
| Hybrid Synth | X | X | X | X | O | X |
| Autoswell | X | X | X | O | X | X |
| K Drive | X | O | X | X | X | X |
| Amp / Cab | O | O | O | O | O | O |
| Stereo Doubler | X | O | X | O | O | X |
| Volume (EXP A) | O | O | O | O | O | O |
| Tape Echo | X | X | O | O | X | X |
| AIR Reverb | O | O | O | O | O | O |
| Eleven Reverb STR-HALL | X | X | X | O | O | X |
| ROOM-THR | O | O | O | O | O | O |
| 목표 음량 (A1 대비) | 0 dB | +1 dB | −1 dB | 0 dB | −1 dB | 0 dB |

- B3 GTR-CLEAN = A1과 같은 상태 → Bank B에 있는 채로 기타로 돌아갈 수 있게 함 (Bank 전환 없이)
- 픽업 [추론]: VERSE 넥 싱글(톤 약간 줄임), CHORUS 브릿지 험버커, 현악 Scene은 넥 싱글 + 톤 노브 6 정도
- 익스프레션: Advanced, A = Volume > Volume (Heel 0 → Toe 100) — 곡 시작 볼륨 스웰·음량 조절
  - Advanced를 쓰는 이유: Classic은 토 스위치가 Volume 블록을 바이패스해 Scene의 O 지정과 충돌할 수 있음 [공식 동작 기반 추론]
  - Global Settings > Expression Pedal > Engage Tuner when Vol. is at 0% = **Off** (On이면 힐 위치에서 튜너 화면이 열려 FS2·FS3 기능이 바뀜) [공식]
  - 곡 시작 전 페달을 토 쪽으로 두기 (힐이면 소리가 나지 않음) [추론]
- 변형 Rig「LEMON-DT」: 같은 구성에 Drop Tune을 모든 Scene에서 O (rigs/LEMON-DT.rigdesign.json)
  - 현악 Scene에서는 신스가 피치 변환된 신호를 추적 → 지연·오음 위험 [추론] → 현악을 맡는 날은 표준 튜닝 LEMON 권장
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

| 슬롯 | 블록 | 역할 | 시작값 [실험값] |
|---|---|---|---|
| 1 | Gray Comp | 클린 균일화 | COMP-ROSS |
| 2 | Para EQ | 저역 정리 | PRE-LOW |
| 3 | Palace OD (MXR Duke of Tone 계열) | 리듬 드라이브 | Type OD, Drive 40 %, Tone 55 %, Volume 55 % |
| 4 | Jimmy OD (MXR Timmy 계열) | 리드 추가 드라이브 | Gain 35 %, Treble 55 %, Bass 40 %, Volume 60 % |
| 5 | Amp: 66 AC HI BOOST (Vox AC30 Top Boost) | 밝은 크런치 | 게인 30 %, Treble 55 %, Bass 40 %, Out Level 기준 |
| 6 | Cab: 2X12 AC BLUE | Vox 2x12 | Mic Dyn 57, On-Axis On |
| 7 | C2 Chorus (Boss CE-2 계열) | 클린 반짝임 | 파라미터 화면 확인, 얕게 |
| 8 | Graphic EQ | 리드 음량 | LEAD+3 |
| 9 | BBD Delay (EHX Deluxe Memory Man 계열) | 리드·간주 | Mode MOD(5.1.0~), Sync On, Rig Tempo Fixed = 확인한 BPM, Delay 3/16(점8분음표 표기), Feedback 30, Mix 18, Tails On |
| 10 | AIR Reverb | 공간 | Room, Mix 15, Tails On |
| 11 | Para EQ | THR 보정 | ROOM-THR |

### 2.3 Scene

| 블록 | A1 CLEAN | A2 DRIVE | A3 LEAD | B1 AMBI | B2·B3 |
|---|---|---|---|---|---|
| Gray Comp | O | O | O | O | A1 복사 |
| PRE-LOW | O | O | O | O | |
| Palace OD | X | O | O | X | |
| Jimmy OD | X | X | O | X | |
| Amp / Cab | O | O | O | O | |
| C2 Chorus | O | X | X | O | |
| LEAD+3 | X | X | O | X | |
| BBD Delay | X | X | O | O | |
| AIR Reverb | O | O | O | O | |
| ROOM-THR | O | O | O | O | |
| 목표 음량 | 0 dB | 0 dB | +3 dB | 0 dB | |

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

| 슬롯 | 블록 | 역할 | 시작값 [실험값] |
|---|---|---|---|
| 1 | Gray Comp | 상시 컴프 | Sustain 50 %, Level 음량 동일 |
| 2 | Para EQ | 저역 정리 | PRE-LOW (Freq1 70 Hz, 클린이라 낮게) |
| 3 | Palace OD | 살짝 거친 클린 | Type Boost, Drive 20 %, Tone 45 %, Volume 55 % |
| 4 | Octaves Up | 은은한 옥타브 겹침 | OctaveA 30 %, OctaveB 0 %, Mix 20 % (파라미터 의미 [실기확인]) |
| 5 | Amp: 65 BLACK PRINCE REV (Fender Princeton Reverb) | 작은 Fender 클린 | 게인 35 %, Treble 50 %, Bass 40 % |
| 6 | Cab: 1X12 BLACK PANEL LUX | 1x12 | Mic Ribbon 121, On-Axis Off (부드럽게) |
| 7 | Vibrato | 로파이 흔들림 | Sync Off, Rate 4 Hz, Depth 25 %, Width 50 % |
| 8 | Tape Echo | 흐린 잔향 | Sync On, Rig Tempo Fixed = 확인한 BPM, 1/4, Feedback 25, Mix 15, Wow 30, Tails On |
| 9 | AIR Reverb | 공간 | Room, Mix 22, Tails On |
| 10 | Para EQ | THR 보정 | ROOM-THR |

### 3.4 Scene

| 블록 | A1 MAIN | A2 BIG | A3 DREAM | B1~B3 |
|---|---|---|---|---|
| Gray Comp | O | O | O | A1 복사 |
| PRE-LOW | O | O | O | |
| Palace OD | O | O | X | |
| Octaves Up | X | X | O | |
| Amp / Cab | O | O | O | |
| Vibrato | O | X | O | |
| Tape Echo | O | O | O | |
| AIR Reverb | O | O | O | |
| ROOM-THR | O | O | O | |
| 목표 음량 | 0 dB | +1 dB | 0 dB | |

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

| 슬롯 | 블록 | 역할 | 시작값 [실험값] |
|---|---|---|---|
| 1 | Wham | 옥타브 업 와미 (EXP A Auto-Engage) | Mode + 1 Oct, Pitch = EXP A |
| 2 | Gray Comp | Keeley(Ross 계열) 대응 | Sustain 30 %, Level 음량 동일 |
| 3 | Para EQ | Drop D 저역 정리 | PRE-LOW (Freq1 68 Hz) |
| 4 | Round Fuzz (Dunlop Fuzz Face 계열) | 솔로용 퍼즈 (Fuzz Factory 대체 근사) | Fuzz 60 %, Volume 45 % |
| 5 | Amp: ReValver Amp 03 Herr Demon Ch3 (Diezel Herbert) | 하이게인 리프 | Gain 40 %, Bass 40 %, Mid 60 %, Treble 55 %, Out Level 기준 |
| 6 | Cab: 4X12 CLASSIC 30W | V30 4x12 | Mic Dyn 57, On-Axis On |
| 7 | Stereo Doubler | 후렴 확장 | Intensity 60, Width 70, Output Gain −1 dB |
| 8 | Graphic EQ | 솔로 음량 | LEAD+3 |
| 9 | Tape Echo | 솔로 잔향 | Sync On, Rig Tempo Fixed 125, 3/16(점8분음표, 360 ms), Feedback 25, Mix 15, Tails On |
| 10 | Eleven Reverb | 짧은 공간 | Studio, Mix 10, Tails On |
| 11 | Para EQ | THR 보정 | ROOM-THR |

### 4.4 Scene

| 블록 | A1 RIFF | A2 CHORUS | A3 SOLO | B1~B3 |
|---|---|---|---|---|
| Wham | X (EXP) | X (EXP) | X (EXP) | A1 복사 |
| Gray Comp | O | O | O | |
| PRE-LOW | O | O | O | |
| Round Fuzz | X | X | O | |
| Amp / Cab | O | O | O | |
| Stereo Doubler | X | O | X | |
| LEAD+3 | X | X | O | |
| Tape Echo | X | X | O | |
| Eleven Reverb | O | O | O | |
| ROOM-THR | O | O | O | |
| 목표 음량 | 0 dB | 0 dB | +3 dB | |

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
