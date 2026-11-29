# 15_SCENE_AND_FOOTSWITCH — Scene·풋스위치 설계 규칙

- 문서 버전: v0.2.0 (2026-11-28) — 탭 템포·바로가기 정정, v0.3.0 개정 (4장 On Press, R6 근거를 [공식]/[추론]으로 분리)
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

## 4. On Press / On Release 선택

| 항목 | On Release (기본) | On Press |
|---|---|---|
| 반응 | 발을 뗄 때 동작, 지연감 있음 [공식 S06] | 누르는 순간 동작 |
| Hold 기능 | 사용 가능 (Bank A/B, Looper, Tuner 등) | 사용 불가 [공식] |
| Bank B | Hold로 전환 | Hold 불가 → Hardware Assign의 Hold Functions(View 등) 또는 MIDI CC#20 |
| 권장 | 연습·Bank B를 쓰는 곡 Rig | 박자 맞춘 전환이 중요한 공연 |

- Hold Functions의 "View"가 Bank A/B 전환 역할을 하는지 [실기확인]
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
