# 15_SCENE_AND_FOOTSWITCH — Scene·풋스위치 설계 규칙

- 문서 버전: v0.2.0 (2026-11-28) — 탭 템포·바로가기 정정, v0.3.0 개정 (4장 On Press, R6 근거를 [공식]/[추론]으로 분리), v0.3.1 개정 (2026-11-29, On Press의 Bank B 정정(A2), Hold 기능 목록, 7장 전환 끊김·저장 상태)
- 기능 근거는 07 문서 6장 [공식], 이 문서의 규칙은 [추론] 기반 설계 원칙

## 1. 결정성 규칙 (이전 Scene에 따라 결과가 달라지지 않게)

| 규칙 | 내용 | 이유 |
|---|---|---|
| R1 | 블록은 "Scene 관리 블록"과 "수동(Latch) 블록" 둘 중 하나로만 지정 | 섞이면 상태 추적 불가 |
| R2 | Scene 관리 블록은 **모든 Scene에서 On 또는 Off 명시** (No Change 금지) | 도착 Scene만으로 상태 결정 |
| R3 | 수동 블록은 **모든 Scene에서 No Change** | Scene이 수동 블록을 건드리지 않음 |
| R4 | Switch-Doubling·분기 경로가 있으면 모든 Scene에서 Doubling/Path Switch를 A 또는 B로 명시 | 앰프·경로 상태 고정 |
| R5 | Rig 저장 상태 = 기본 Scene(보통 FS1)과 동일 | Rig 로드 직후에도 예측 가능 |
| R6 | 익스프레션 Auto-Engage 블록은 모든 Scene에서 Off | Auto-Engage는 Off Pos에서 Off Delay 뒤 바이패스 [공식 S01 4.6.3, S03 5.0.0] — 페달을 움직이면 다시 켜진다는 동작은 매뉴얼에 없음 [추론], Scene과의 우선순위는 H-09 |
| R7 | 켜진 Scene 스위치를 다시 누르는 동작은 실기 확인 전까지 공연에서 쓰지 않음 | 매뉴얼에 "끌 때" 동작 미기재 |
| R8 | R7 확인 결과 문제가 있으면 2-State Scene으로 바꾸고 State 2를 State 1과 같게 복사 | 재입력해도 같은 상태 |

- 검증: Scene 수가 n이면 n × n 전환 조합을 모두 밟아 보고 블록 상태 표와 대조 (6개면 36개)

## 2. 음량 정합 방법

| 방법 | 장점 | 주의 |
|---|---|---|
| 앰프 Out Level 고정 + Scene별 "레벨 블록"(Graphic EQ Gain 또는 Volume 블록) On/Off | 끊김 가능성이 가장 낮을 것으로 예상 | 블록 1개 추가 |
| Scene의 블록 Preset 로드로 앰프·딜레이 값 변경 | 블록 수 증가 없음 | 프리셋 로드 시 끊김·클릭 여부 [실기확인] |
| Switch-Doubling A/B에 서로 다른 앰프 설정 | 리드·리듬 전환에 적합 | Doubling 전환 끊김 여부 [실기확인] |

## 3. 풋스위치 3개 운용 비교

| 방식 | 구성 | 장점 | 단점 | 권장 상황 |
|---|---|---|---|---|
| Scene 3+3 | Stomp 모드, Bank A 3 Scene + Bank B 3 Scene | 곡 하나를 깊게 | Bank B 진입에 Hold 필요(On Release) | 곡별 Rig (19 문서) |
| Hybrid | FS1 = Scene 또는 블록 1개, FS2/FS3 = 이전·다음 Rig | 곡 전환이 쉬움 | 곡 안 음색 변화는 1개 | 셋리스트 공연, 곡마다 음색 1~2개 |
| Rig 모드 | FS1~3 = Rig 3개 | Rig 전환이 즉각 | 곡 안 Scene 불가 (CC로만) | 짧은 곡 여러 개 |
| Scene + Latch 혼합 | Bank A Scene 3개, Bank B에 솔로 부스트·딜레이 등 Latch | 즉흥 대응 | R1·R3 준수 필수 | 잼, 즉흥 |

- 곡 전환은 Setlist + Stomp 모드의 FS1+FS2 / FS2+FS3 동시 누름 [공식]
  - 커버 공연을 가장 단순하게 [추론]: 곡별 Rig를 공연 순서대로 Setlist에 넣고, 곡 안은 Stomp 모드 Scene, 곡 사이는 FS2+FS3 — 동시에 밟을 때 개별 스위치도 함께 동작하는지는 H-23
  - Setlist에는 같은 Rig를 여러 칸에 넣을 수 있고 [Empty] 칸은 그 스위치를 끔, Setlist를 고르면 Rig 목록에 그 Setlist의 Rig만 보임 [공식 S01 4.9]

## 4. On Press / On Release 선택

| 항목 | On Release (기본) | On Press |
|---|---|---|
| 반응 | 발을 뗄 때 동작, 지연감 있음 — Hold 기능이 걸린 스위치는 발을 뗄 때 블록이 바뀌기 때문 [공식 S06·S67] | 누르는 순간 동작 ("better timing with a snappier feel" [공식 S05]) |
| Hold 기능 | 사용 가능 — FS2 Hold: Looper·Bank A/B·Drum Machine·Practice Tool, FS3 Hold: Tuner·Bank A/B·Drum Machine·Practice Tool [공식 S01 4.19.1] | 사용 불가 [공식] → Hold Functions(View·Hands-Free·Looper·Tuner)를 일반 스위치 "누름"에 할당 [공식 S05] |
| Bank B | Hold로 전환 | **MIDI CC#20(뱅크) 또는 CC#24~26(Scene 4~6 직접)뿐** — Hold Functions에는 Bank A/B가 없음 [공식 S05·S01 4.21] (v0.3.1 정정: 이전 판은 "Hold Functions(View 등)"을 대안으로 적음) |
| 권장 | 연습·Bank B를 쓰는 곡 Rig | 박자 맞춘 전환이 중요한 공연 |

- 기본값 근거: FAQ(발을 뗄 때 동작)와 4.0.0 노트(On Press 옵션 추가) [공식 S06·S05] — 5.2.0 매뉴얼에는 기본값이 직접 적혀 있지 않음
- Hold Functions는 4.0.0 노트에만 있고 5.2.0 매뉴얼에는 설명이 없음 — View가 뱅크를 바꾸지 않는지 확인만 (H-15)
- MIDI로 스위치를 누를 때는 값 127 뒤에 0을 보냄 — 127만 보내면 그 스위치의 Hold 기능이 실행 [공식 S01 4.21] (17 문서)
- Momnt로 둔 스위치는 기본 Hold 기능(FS2 루퍼 진입 등)이 꺼짐 [공식 S01 4.6.1]
- 소프트웨어 동작 시점(누름/뗌)과 스위치 물리 감도는 별개 → 박자 연습은 23 문서
- On Press에서는 Hold로 Bank B에 갈 수 없음 [공식 S01 4.6.1] → Bank A의 3 Scene만으로 완결되는 Rig 필요 → 13 문서 CORE-ALT-LITE
- On Press에서 제한되는 Hold 기능의 정확한 범위(Drum Machine·Practice Tool 진입 방식 포함)는 매뉴얼에 기능별로 정리돼 있지 않음 → [실기확인 H-23]

## 5. 튜너·탭 템포·루퍼 접근

| 기능 | 방법 | 근거 |
|---|---|---|
| 튜너 | FS3 1초 이상(Hold가 Tuner일 때) / Volume 블록 0 %에서 자동(5.1.0~) / MIDI CC#92 | [공식] |
| 탭 템포 | Hardware Assign의 Tempo 스위치 / 튜너 화면에서 FS2(Tempo) 탭 후 FS3로 나가기 / MIDI CC#64 반복 — 모두 Rig Tempo = Current일 때만 반영, Fixed는 Hardware Assign 화면에서만 설정 | [공식] |
| 루퍼 | 공장 기본은 FS2 Hold. 이 프로젝트는 FS2 Hold = Bank A/B로 쓰므로 → 메뉴 > Looper, Hardware Assign의 Hold Functions에 Looper 할당(4.0.0~), MIDI CC#91 | [공식 S01·S04] |
| 드럼머신 | FS1 길게(모드 메뉴) → FS3(두 번째 줄) → FS2 / 메뉴 > Drum Machine | [공식] |

## 6. Scene 표 서식 (모든 Rig 공통)

```
| 블록 | S1 | S2 | S3 | S4 | S5 | S6 |   ← 모든 칸은 O 또는 X (수동 블록은 "–" = No Change)
| Doubling Switch | A/B ... |
| 목표 음량(S1 대비 dB) | 0 | ... |
```

## 7. 전환 끊김·저장 상태 (공연 전, v0.3.1)

- Rig 전환: 잔향이 이어지는 "gapless preset-switching"이 공식 특징 [공식 S67], 리뷰 2건도 끊김 없음 [리뷰 S77]
- 예외 [공식 S01]: NAM 블록이 있는 Rig는 Rig 전환 때 잔향 불가(같은 Rig의 Switch Doubling으로) / FX Loop·USB Audio를 쓰면 스필오버 없음 (4.1.3) — 5.1.x의 NAM Scene·Rig 전환 지연·잡음은 5.2.0에서 수정 [공식 S02]
- 곡 안 음색 변화의 안전한 순서 [추론]: ① 같은 Rig의 Scene·Switch-Doubling ② Rig 전환 + Tail On ③ NAM Rig 사이 전환 — Rig 단위 Tail과 블록 단위 Tails가 다를 때 우선순위는 미확인
- 저장 안 됨(*): 블록 추가·삭제·이동, 블록 프리셋 변경, Hardware Assign 변경이 만듦(블록 On/Off·노브·페달 조작은 안 만듦) → * 상태에서 다른 Rig를 부르면 Cancel / Save New Rig / Save / Discard 창이 떠 전환이 멈춤 [공식 S01 4.3.4] → 공연 전 모든 Rig 저장, Scene Preset 로드의 * 여부 H-28, Confirm Unsaved Off 동작 H-29
- 풋스위치가 가볍다는 지적(서로 다른 출처 3건) [사용자 S79·리뷰 S77] → 끄면 소리가 사라지는 블록은 단독 스위치 대신 Scene 안에 (24 P-27)
- HeadRush 공식 튜토리얼 영상은 MX5·Pedalboard·Gigboard용뿐 → 2-State Scene·Bank A/B·Auto-Engage·Switch-Doubling·Block Mix는 영상 이후 기능이라 영상 절차를 그대로 옮기지 않음 [공식 S86 + 추론]

