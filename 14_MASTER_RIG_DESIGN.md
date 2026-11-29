# 14_MASTER_RIG_DESIGN — 통합 Master Rig 설계

- 문서 버전: v0.1.0 (2026-11-28), v0.3.0 개정 (R25 표현, Rig 표는 rigs/MASTER-D.rigdesign.json에서 생성)
- v0.1.0 범위: 합주에 바로 쓰는 **Master Rig D (범용)** 상세 + A·B·C 구조 초안
- 모든 값 [실험값], 모든 Rig HARDWARE TEST REQUIRED, Scene 규칙은 15 문서

## 1. 곡별 Rig vs Master Rig

| 방식 | 장점 | 단점 | 권장 |
|---|---|---|---|
| 곡별 Rig (19 문서) | 곡에 정확히 맞춤, Scene이 단순 | Rig 수 증가, 곡 전환 시 Rig 이동 | 정해진 합주곡 |
| Master Rig | 처음 맞추는 곡·즉흥 합주에 바로 대응, Rig 변경(잔향 끊김 가능)을 피할 수 있음 — Scene 변경 시 끊김 여부는 실기 확인 필요 (S-03) | 블록 수·CPU 부담, 곡별 디테일 부족 | 새 곡 연습, 잼, 예비 Rig |

## 2. Master Rig D — 범용 (밴드 커버용)

### 2.1 신호 체인 (Straight, 13블록 / 최대 14)

<!-- BEGIN GENERATED rig:MASTER-D:blocks -->
- 원천: `rigs/MASTER-D.rigdesign.json` (13 블록, 경로 Straight, 스위치 On Release) — 값은 시작값 [실험값]
- 내부 키 이름 그대로 표기 (화면 라벨과 다를 수 있음), 단위가 확인된 값만 단위 표기 — 의미는 11 문서·웹 블록 상세

| 슬롯 | 블록 (기기 표기) | 제어 | 역할 | 시작값 [실험값] |
|---|---|---|---|---|
| 1 | Black Wah (MXR® Cry Baby) | Auto-Engage (EXP A) | 와우 (EXP A, Auto-Engage) | Level 기본값 |
| 2 | Wham (Digitech® Whammy (Classic)) | Auto-Engage (EXP B) | 옥타브·다이브 (EXP B, Auto-Engage) | Mode + 1 Oct |
| 3 | Gray Comp (Ross® Compressor) | Scene | 상시 컴프 | 프리셋 COMP-ROSS |
| 4 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | 저역 정리 | 프리셋 PRE-LOW |
| 5 | Palace OD (MXR® Duke of Tone) | Scene | 크런치·부스트 | Type OD, Drive 35, Tone 50, Volume 55 |
| 6 | Tri Fuzz (EHX® Big Muff Pi) | Scene | 퍼즈 | Sustain 65, Tone 45, Volume 45 |
| 7 | Amp (Switch-Doubling) A: 64 BLACK LUX NORM / B: 82 LEAD 800 100W (Fender® Deluxe Reverb (Normal) / Marshall® JCM800 (Normal)) | Scene | 클린 / 하이게인 | Gain 35, B Gain 55, Out Level 기본값, B Out Level 기본값 |
| 8 | Cab (Switch-Doubling) A: 1X12 BLACK PANEL LUX / B: 4X12 GREEN 25W | Scene | 앰프와 짝 | Mic DYN 57 / B Mic DYN 57 |
| 9 | Graphic EQ (Avid® Custom Graphic EQ (Eleven Rack)) | Scene | 솔로 음량 | 프리셋 LEAD+3 |
| 10 | C2 Chorus (Boss® CE-2 Chorus) | Scene | 클린 모듈레이션 | Sync Off, Rate 0.8, Depth 30 |
| 11 | Tape Echo (Maestro® Echoplex EP-3) | Scene | 딜레이 | Sync On, Delay_Synced 3/16, Feedback 30, Mix 18, Tails On |
| 12 | AIR Reverb (Pro Tools® AIR Reverb (Plug-in)) | Scene | 공간 | Mode Hall, Mix 18, Tails On |
| 13 | Para EQ (Avid® Custom Parametric EQ (Eleven Rack)) | Scene | THR 보정 | 프리셋 ROOM-THR |
<!-- END GENERATED rig:MASTER-D:blocks -->

### 2.2 Scene (6개)

<!-- BEGIN GENERATED rig:MASTER-D:scenes -->
- O = On, X = Off, − = No Change(수동 블록, 이전 상태 유지), Auto-Engage 블록은 모든 Scene X (Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3], 페달을 움직이면 켜짐은 [추론])
- Rig 저장 상태 = **A1 CLEAN** (R5) · 스위치 On Release

| 블록 | A1 CLEAN | A2 CRUNCH | A3 LEAD | B1 AMBIENT | B2 FUZZ | B3 HIGH GAIN |
|---|---|---|---|---|---|---|
| 1 Black Wah (Auto) | X | X | X | X | X | X |
| 2 Wham (Auto) | X | X | X | X | X | X |
| 3 Gray Comp COMP-ROSS | O | O | X | O | X | X |
| 4 Para EQ PRE-LOW | O | O | O | O | O | O |
| 5 Palace OD | X | O | O | X | X | X |
| 6 Tri Fuzz | X | X | X | X | O | X |
| 7 Amp | O | O | O | O | O | O |
| 8 Cab | O | O | O | O | O | O |
| 9 Graphic EQ LEAD+3 | X | X | O | X | X | X |
| 10 C2 Chorus | O | X | X | O | X | X |
| 11 Tape Echo | X | X | O | O | X | X |
| 12 AIR Reverb | O | O | O | O | O | O |
| 13 Para EQ ROOM-THR | O | O | O | O | O | O |
| Doubling Switch | A | A | B | A | A | B |
| 목표 음량 (A1 CLEAN 대비, 목표값) | 0 dB | 0 dB | +3 dB | 0 dB | 0 dB | 0 dB |

- 목표 음량은 **목표값**이며 측정값이 아님 → 실측은 웹 매뉴얼 Rig 화면에 기록 (허용 ±1 dB) [추론]
<!-- END GENERATED rig:MASTER-D:scenes -->

- 익스프레션: Auto-Engage, A = Black Wah 위치(파라미터 이름 [실기확인] X-04, Off Pos Toe Up, Off Delay 300 ms) / B = Wham > Pitch (Off Pos Toe Up, Off Delay 200 ms) → 토 스위치로 와우/와미 선택, Auto-Engage에서는 한 번에 하나만 동작 [공식]
- 탭 템포: Rig Tempo = Current (전역 템포 사용). 6개 스위치가 모두 Scene이라 전용 Tempo 스위치 없음 → 아래 중 하나
  - FS3 길게(튜너) → 튜너 화면에서 FS2(Tempo)를 박자에 맞춰 탭 → FS3로 나가기 [공식 매뉴얼 4.13] (튜너 화면에서 기타 소리 뮤트 여부 [실기확인])
  - 메뉴 > Metronome에서 Global Tempo 입력 [공식]
  - 외장 MIDI 컨트롤러 CC#64 [공식]
  - 곡이 정해져 있으면 곡별 Rig(19 문서, Rig Tempo Fixed) 사용
- 풋스위치: Stomp 모드, FS2 Hold = Bank A/B, FS3 Hold = Tuner
- CPU: Switch-Doubling 2개 + 퍼즈 + 피치 2개 → 가장 먼저 CPU 확인, 초과 시 Wham 삭제

## 3. Master Rig A·B·C 구조 초안 (상세화 일정 미정 — 3 Scene 경량형은 13 문서 CORE-ALT-LITE)

| Rig | FS1 | FS2 | FS3 | 핵심 블록 | 주의 |
|---|---|---|---|---|---|
| A: Alternative Rock | Ambient Clean (Chorus + Shimmer + Tape Echo) | Fuzz Drive (Tri Fuzz → Herr Demon Ch2) | Lead (LEAD+3 + BBD Delay) | Switch-Doubling 앰프, 2-State FS3(Lead / Lead+Whammy) | Shimmer CPU |
| B: British Rock | Clean (64 Fox AC30 계열 또는 66 AC HI BOOST 낮은 게인) | Crunch (68 PLEXIGLAS 50W) | High Gain Lead (82 LEAD 800 + Green JRC-OD) | Switch-Doubling, 앞단 OD 부스트 | 클린↔리드 음량 차 |
| C: Experimental Rock | Synth/Pitch (Hybrid Synth + Octaves) | Octave Fuzz (Oct Fuzz) | Ambient (Grain Delay + Shimmer) | Kill Seq·Splicer는 Rig Tempo Fixed와 함께 | 피치 추적 지연, CPU |

- 동시 사용 제한 [공식]
  - 내장 페달 A·B: Classic·Auto-Engage는 토 스위치로 하나만 동작, Advanced는 전환 시 이전 페달 값이 최대로 남음, 외장 페달 On이면 외장 페달이 B를 동시에 제어
  - C-Verb는 Rig당 1개, NAM이 있으면 Rig 전환 잔향 불가
