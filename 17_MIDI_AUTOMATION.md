# 17_MIDI_AUTOMATION — MIDI 제어와 자동화

- 문서 버전: v0.2.0 (2026-11-28) — 5장 외장 컨트롤러 조사 추가, v0.3.0 개정 (학습 순서: 외장 MIDI는 기본 학습과 분리, 20 문서 7.1 실험 먼저)
- 근거: User Guide v5.2.0 (4.6.4) MIDI Out Messages, (4.19.8) MIDI, (4.21) External MIDI Control [S01]
- 전체 CC 표: data/midi_cc.json (85개 항목, 매뉴얼 표에서 추출, DOCUMENT VERIFIED)
- 외장 컨트롤러 조사 결과: 5장
- 학습 순서 (v0.3.0): 외장 MIDI는 미보유 → 기본 학습(웹 배우기 처음 사용·기능)과 분리, 구매 전에 20 문서 7.1 실험(X1~X6)으로 필요성부터 확인
  - 단자: Flex MIDI In/Out = 3.5 mm TRS **Type A**(어댑터 별매), USB-B = 클래스 컴플라이언트 USB-MIDI [공식 S01]
  - PC 없이 컨트롤러를 설정할 수 있는지는 제품마다 다름(앱·웹 편집기 유무) → 구매 전 제품 페이지 확인 [제품별 확인]

## 1. Flex Prime MIDI 사양 요약 [공식]

| 항목 | 내용 |
|---|---|
| 단자 | MIDI In, MIDI Out/Thru — 3.5 mm TRS, **Type A** 규격 어댑터로 5핀 DIN |
| USB | USB-B에 클래스 컴플라이언트 USB-MIDI 장치 연결 문구 있음 → 실제 연결 구조 [실기확인] |
| Bluetooth | 오디오 수신 전용 (Bluetooth MIDI 언급 없음) |
| 수신 | PC(Rig 선택, Rig별 MIDI PROG 1~128), CC 85개, MIDI Clock |
| 송신 | PC(Prog Change Send On일 때), Rig 로드·Scene·풋스위치별 최대 5개 메시지(PC·CC·Note On/Off), Thru |
| 클럭 송신 | 없음 (내부 클럭은 밖으로 나가지 않음) |
| 채널 | Global Settings > MIDI > MIDI Channel: Omni 또는 1~16 |

## 2. 자주 쓸 CC

| CC# | 동작 | 값 | 비고 |
|---|---|---|---|
| 1 / 2 | 내장 / 외장 익스프레션 | 0~127 정밀 지정 | 페달에 할당한 파라미터를 외부에서 연속 제어 |
| 14 | 내장 페달 A/B 전환 | 아무 값 | |
| 16 / 17 | 이전 / 다음 Rig | 아무 값 | |
| 20 | 풋스위치 Bank A/B | 아무 값 | On Press에서도 뱅크 전환 가능 [추론] |
| 21~26 | Scene 1~6 | 아무 값 | Scene 번호와 A1~B3 대응 [실기확인] |
| 49~51 | 풋스위치 1~3 | 127 누름 → 0 뗌 | 누름만 보내면 Hold 기능 실행 |
| 64 | 탭 템포 | 여러 번 전송 | |
| 75~88 | 블록 1~14 On/Off 토글 | 아무 값 | 토글이라 상태 의존 → Scene 대신 쓰지 않음 (15 문서 R1) |
| 92 | 튜너 열기/닫기 | 아무 값 | |

## 3. 자동화 설계

| 목표 | 방법 | 한계 |
|---|---|---|
| 곡 구간별 자동 Scene | 외장 시퀀서·DAW가 정해진 마디에 CC#21~26 전송 | 시작점 동기화 필요 |
| 연속 CC로 와미 자동화 | Wham > Pitch를 EXP A에 할당(Classic 또는 Advanced) → 외부에서 CC#1 값을 박자에 맞춰 전송 | 계단 값 사이 글리치, 와미 처리 지연 [실기확인] |
| 피치 스텝 시퀀싱 | CC#1에 0/32/64/96/127 같은 값 패턴 → Wham 음정 단계 (모드별 음정 대응표 필요) | 값-음정 대응은 실측 필요 |
| 앰프·드라이브 자동 전환 | Scene에 Switch-Doubling A/B 포함 → CC#21~26 | Doubling 전환 끊김 [실기확인] |
| 딜레이 시간 자동화 | 외부 MIDI Clock 수신(Receive MIDI Clock On) + 딜레이 Sync On | Flex가 클럭을 보내지는 못함 |
| BPM 동기화 | 드럼머신·DAW를 마스터 클럭으로, Flex는 수신 | Rig Tempo Fixed와의 우선순위 [실기확인] |
| 외부 장비 제어 | Scene MIDI OUT으로 외부 와미·신스에 PC/CC 전송 | 메시지 5개 제한 |
| 리듬 게이팅 | 내장 Kill Seq·Splicer + Rig Tempo Fixed 또는 클럭 수신 | 패턴 시작점 맞추기 |

- Map of the Problematique 같은 피치 시퀀싱은 20 문서 (내장 Kill Seq·Hybrid Synth 아르페지에이터로 MIDI 없이 근사)

## 4. 외장 컨트롤러 선택 기준 (구매 전 확인)

| 확인 항목 | 이유 |
|---|---|
| 출력 단자: 5핀 DIN 또는 3.5 mm TRS **Type A** 지원 | Flex 입력은 3.5 mm Type A |
| TRS Type A/B 전환 가능 여부 | Type B 전용이면 변환 필요 |
| 버튼별 CC 번호·값·토글/모멘터리 지정 | CC#49~51은 127→0 순서 필요 |
| CC 값을 0~127로 연속 전송(익스프레션 입력) | CC#1·#2 활용 |
| iPhone 앱만으로 설정 가능 여부 | 사용자 환경 (PC 없음) |
| 전원·배터리 | 페달보드 전원 구성 |
| 클럭 송신·시퀀서 기능 | 와미 자동화·BPM 동기화 |

- 물리적으로 꽂힌다는 것만으로 기능 호환을 판단하지 않음 → 구매 전 위 표를 제품 매뉴얼로 대조

## 5. 외장 컨트롤러 조사 (v0.2.0)

### 5.1 결론 [추론]

- **지금은 사지 않아도 됨**: 곡별 Rig가 Scene 6개(3 × Bank 2) 안에 들어가고, 곡별 Rig는 Rig Tempo = Fixed라 탭 템포가 필요 없음 (Fixed 템포는 Hardware Assign 화면에서만 바뀜 [공식 S01]), 페달은 내장으로 충분
  - 탭 템포가 필요한 Rig는 MASTER-D(Current)뿐 → 튜너 화면 FS2 탭으로 해결 [공식 S01]
- 사야 할 때: ① Bank 전환 없이 Scene 6개를 바로 밟고 싶을 때 ② 공연에서 탭 템포·루퍼를 전용 스위치로 쓰고 싶을 때
- 그때 1순위: **Morningstar MC3** — 3.5 mm TRS MIDI 출력이 있어 Flex Prime MIDI In(3.5 mm TRS)에 TRS 케이블로 연결 가능할 것으로 판단 [추론], Type A 일치는 실기 확인, 3스위치 × 2페이지
- Scene 6개를 한 번에 펼치려면: **Morningstar MC6 MkII** (스위치 6개) — 5핀 DIN 출력 → Flex용 Type A 변환 어댑터 필요

### 5.2 후보 비교

| 제품 | Flex 연결 | 스위치 | 기타 | 가격(조사 시점) | 근거 |
|---|---|---|---|---|---|
| Morningstar MC3 | 3.5 mm TRS MIDI Out 4개 — 3·4번은 팁/링 전환 가능(판매처 사양), 제조사 글에는 기본값이 TRS MIDI 표준이라는 설명 → Type A로 판단 [추론], 1·2번 배선 방식 [확인불가], 5핀 DIN Out도 있음 | 3개 × 2페이지 × 30뱅크 | Omniport(익스프레션·보조 스위치·MIDI Out), USB-B, 9~12 V | US$170.10 예약 판매, 12-04 출고 예정 (정가 US$189, 2026-11-28 공식 쇼핑몰 확인) | [공식 S60] |
| Morningstar MC6 MkII | 5핀 MIDI Out/Thru + In, Omniport 2개(MIDI Out 가능, TRS 여부 미기재) | 6개 × 30뱅크 | USB-B, 9~12 V | £229 (영국 판매처) | [판매처 S61] |
| 기타 저가 제품 (MIDI Captain 등) | 3.5 mm TRS MIDI 출력 유무가 모델별로 다름 | 다양 | — | — | 구매 전 4장 표로 확인 [확인불가] |

- Type A 규격 일치 여부는 케이블 연결 후 CC#21(Scene 1) 하나로 먼저 시험 → 반응 없으면 컨트롤러의 TRS 설정(팁/링)을 바꿈 [실기확인]
- Flex Prime 상자에는 MIDI 변환 어댑터가 없음 (구성품: 본체·전원 어댑터·안내서) [공식 S01] → 5핀 출력 컨트롤러는 Type A 어댑터 별도 구매

### 5.3 MC3로 할 수 있는 배치 예 [추론]

| 페이지 | 스위치 1 | 스위치 2 | 스위치 3 |
|---|---|---|---|
| 1 | CC#21 (Scene 1) | CC#22 (Scene 2) | CC#23 (Scene 3) |
| 2 | CC#24 (Scene 4) | CC#25 (Scene 5) | CC#26 (Scene 6) |
| 길게 누르기 | CC#92 튜너 | CC#91 루퍼 열기 | — |

- Flex 본체 스위치 3개는 그대로 Stomp 모드로 두고, MC3는 Scene 전용 → 본체 Bank 전환(FS2 길게)이 필요 없어짐
- 탭 템포 CC#64는 박자에 맞춰 여러 번 보내야 하므로 길게 누르기에 두지 않음 [공식 S01], 쓰더라도 Current Rig(MASTER-D)에서만 의미
- CC#21~26과 A1~B3 순서 대응은 25 문서 H-11에서 확인

### 5.4 MIDI 대신 외장 익스프레션 페달

- Flex Prime 뒷면 EXPR 입력 + Global Settings > Expression Pedal > External Pedal = On → 외장 페달이 B 세트 담당 [공식 S01]
- 쓰임: 내장 페달 = 와우·와미, 외장 페달 = 볼륨 → Lemon 현악 스웰과 와우를 동시에 쓸 때 [추론]
- 주의: 외장 페달 On이면 내장 토 스위치는 Classic에서 A 블록 On/Off만, Advanced에서는 동작 없음 [공식 S01]

