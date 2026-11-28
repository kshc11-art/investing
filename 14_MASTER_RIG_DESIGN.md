# 14_MASTER_RIG_DESIGN — 통합 Master Rig 설계

- 문서 버전: v0.1.0 (2026-11-28)
- v0.1.0 범위: 합주에 바로 쓰는 **Master Rig D (범용)** 상세 + A·B·C 구조 초안
- 모든 값 [실험값], 모든 Rig HARDWARE TEST REQUIRED, Scene 규칙은 15 문서

## 1. 곡별 Rig vs Master Rig

| 방식 | 장점 | 단점 | 권장 |
|---|---|---|---|
| 곡별 Rig (19 문서) | 곡에 정확히 맞춤, Scene이 단순 | Rig 수 증가, 곡 전환 시 Rig 이동 | 정해진 합주곡 |
| Master Rig | 처음 맞추는 곡·즉흥 합주에 바로 대응, 전환 끊김 걱정 없음 | 블록 수·CPU 부담, 곡별 디테일 부족 | 새 곡 연습, 잼, 예비 Rig |

## 2. Master Rig D — 범용 (밴드 커버용)

### 2.1 신호 체인 (Straight, 13블록 / 최대 14)

| 슬롯 | 블록 | 역할 | 시작값 [실험값] |
|---|---|---|---|
| 1 | Black Wah | 와우 (EXP A, Auto-Engage) | Level 기본 |
| 2 | Wham | 옥타브·다이브 (EXP B, Auto-Engage) | Mode + 1 Oct |
| 3 | Gray Comp | 상시 컴프 | COMP-ROSS |
| 4 | Para EQ | 저역 정리 | PRE-LOW |
| 5 | Palace OD | 크런치·부스트 | Type OD, Drive 35 %, Tone 50 %, Volume 55 % |
| 6 | Tri Fuzz | 퍼즈 | Sustain 65 %, Tone 45 %, Volume 45 % |
| 7 | Amp (Switch-Doubling) A: 64 BLACK LUX NORM / B: 82 LEAD 800 100W | 클린 / 하이게인 | A 게인 35 %, B 게인 55 % |
| 8 | Cab (Switch-Doubling) A: 1X12 BLACK PANEL LUX / B: 4X12 GREEN 25W | 앰프와 짝 | Mic Dyn 57 |
| 9 | Graphic EQ | 솔로 음량 | LEAD+3 |
| 10 | C2 Chorus | 클린 모듈레이션 | 얕게 |
| 11 | Tape Echo | 딜레이 | Sync On, Rig Tempo Current(탭 템포), 3/16(점8분음표), Feedback 30, Mix 18, Tails On |
| 12 | AIR Reverb | 공간 | Hall, Mix 18, Tails On |
| 13 | Para EQ | THR 보정 | ROOM-THR |

### 2.2 Scene (6개)

| 블록 | A1 CLEAN | A2 CRUNCH | A3 LEAD | B1 AMBIENT | B2 FUZZ | B3 HIGH GAIN |
|---|---|---|---|---|---|---|
| Black Wah / Wham | X (EXP) | X | X | X | X | X |
| Gray Comp | O | O | X | O | X | X |
| PRE-LOW | O | O | O | O | O | O |
| Palace OD | X | O | O | X | X | X |
| Tri Fuzz | X | X | X | X | O | X |
| Amp / Cab | A | A | B | A | A | B |
| LEAD+3 | X | X | O | X | X | X |
| C2 Chorus | O | X | X | O | X | X |
| Tape Echo | X | X | O | O | X | X |
| AIR Reverb | O | O | O | O | O | O |
| ROOM-THR | O | O | O | O | O | O |
| 목표 음량 | 0 dB | 0 dB | +3 dB | 0 dB | 0 dB | 0 dB |

- 익스프레션: Auto-Engage, A = Black Wah 위치(파라미터 이름 [실기확인] X-04, Off Pos Toe Up, Off Delay 300 ms) / B = Wham > Pitch (Off Pos Toe Up, Off Delay 200 ms) → 토 스위치로 와우/와미 선택, Auto-Engage에서는 한 번에 하나만 동작 [공식]
- 탭 템포: Rig Tempo = Current (전역 템포 사용). 6개 스위치가 모두 Scene이라 전용 Tempo 스위치 없음 → 아래 중 하나
  - FS3 길게(튜너) → 튜너 화면에서 FS2(Tempo)를 박자에 맞춰 탭 → FS3로 나가기 [공식 매뉴얼 4.13] (튜너 화면에서 기타 소리 뮤트 여부 [실기확인])
  - 메뉴 > Metronome에서 Global Tempo 입력 [공식]
  - 외장 MIDI 컨트롤러 CC#64 [공식]
  - 곡이 정해져 있으면 곡별 Rig(19 문서, Rig Tempo Fixed) 사용
- 풋스위치: Stomp 모드, FS2 Hold = Bank A/B, FS3 Hold = Tuner
- CPU: Switch-Doubling 2개 + 퍼즈 + 피치 2개 → 가장 먼저 CPU 확인, 초과 시 Wham 삭제

## 3. Master Rig A·B·C 구조 초안 (v0.2.0에서 상세화)

| Rig | FS1 | FS2 | FS3 | 핵심 블록 | 주의 |
|---|---|---|---|---|---|
| A: Alternative Rock | Ambient Clean (Chorus + Shimmer + Tape Echo) | Fuzz Drive (Tri Fuzz → Herr Demon Ch2) | Lead (LEAD+3 + BBD Delay) | Switch-Doubling 앰프, 2-State FS3(Lead / Lead+Whammy) | Shimmer CPU |
| B: British Rock | Clean (64 Fox AC30 계열 또는 66 AC HI BOOST 낮은 게인) | Crunch (68 PLEXIGLAS 50W) | High Gain Lead (82 LEAD 800 + Green JRC-OD) | Switch-Doubling, 앞단 OD 부스트 | 클린↔리드 음량 차 |
| C: Experimental Rock | Synth/Pitch (Hybrid Synth + Octaves) | Octave Fuzz (Oct Fuzz) | Ambient (Grain Delay + Shimmer) | Kill Seq·Splicer는 Rig Tempo Fixed와 함께 | 피치 추적 지연, CPU |

- 동시 사용 제한 [공식]
  - 내장 페달 A·B: Classic·Auto-Engage는 토 스위치로 하나만 동작, Advanced는 전환 시 이전 페달 값이 최대로 남음, 외장 페달 On이면 외장 페달이 B를 동시에 제어
  - C-Verb는 Rig당 1개, NAM이 있으면 Rig 전환 잔향 불가
