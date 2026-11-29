# Flex Prime 시각화·인터랙티브 매뉴얼 통합 명세 v0.1.0

- 작성일: 2026-11-29
- 상태: 독립 프로토타입, Claude 검토 및 병합 대상. 기존 v0.3.0 파일 변경 없음.
- 실행: 같은 디렉터리의 index.html을 로컬 브라우저로 열기. 외부 라이브러리·네트워크·장비 불필요.
- 목표: 공식 매뉴얼 내용을 요약한 텍스트를 더 늘리는 것이 아니라, 사용자가 화면을 보며 조작하고 결과를 확인해 스스로 실제 기기를 설정할 수 있도록 한다.
- 입력 근거: S01 공식 v5.2.0(01_RESEARCH_SOURCES.md), 05·07·09·10·15·16·17·21·23·24·25 문서, data/tutorials.json, data/checks.json. 사용자 사진에서 확인한 메인 화면 아이콘과 무음 원인(볼륨 페달 0) 및 실제 질문을 반영.
- [공식] / [설계] / [개념 시뮬레이션] / [실기확인] / [공식 미기재]를 구별한다. 기존 문서의 근거 ID를 유지한다.

## 1. 사용자 피드백 (별도 구분)

1. Hardware Assign이 실제로 어디 있는지 그림으로 보고 싶다.
2. 한 번 눌렀을 때와 더블탭했을 때의 차이, ON/OFF와 세부 항목 진입 조건을 이해하고 싶다.
3. TAIL 및 아이콘, 신호 경로의 종류와 역할을 알고 싶다.
4. 3개 풋스위치를 어떤 조합으로 사용할 수 있는지, Hold와 모드를 실제처럼 연습하고 싶다.
5. 한 Rig 안에서 세 가지 사전 설정을 배치하는 것과, 곡 중간에 상단 Rig 자체를 바꾸는 것이 어떻게 다른지 알고 싶다.
6. Wham을 내장 페달에 할당하고 기존 Volume 때문에 소리가 안 나는 현상을 해결하고 싶다.
7. 기존 공식 매뉴얼의 줄글을 조작형 시각화로 바꿔 달라. Claude가 현재 초안을 재사용하고 충분히 응용할 수 있도록 여러 실제 구현 예제를 남겨 달라.

## 2. 제공한 독립 데모 및 개선 범위

| 데모 | 현재 동작 | 반드시 확장할 항목 | 기존 원천 |
|---|---|---|---|
| 01 연결 | 단자 클릭, 볼륨 0~100 및 무음 상태 | 포트 실제 배열, 입력/출력 방향, 헤드폰 분리 진단, THR AUDIO/MAIN 단계 | 05, 24, F01/F05 |
| 02 터치스크린 | 선택, 더블탭, 상세 버튼, ON/OFF, 할당 진입 안내 | 실제 14슬롯·레이아웃·단일 탭과 더블탭·드래그·추가/삭제·상단 메뉴·Save/Save New Rig | 07 §1–3 |
| 03 Routing | 직렬/분기/더블링 선택, 믹스 슬라이더, 흐름 애니메이션 | Straight / Middle Split 3-4-3, 5-3-3, 7-2-3 / Immediate Split 10+4; 14슬롯 정확히 표현; X2는 경로 종류가 아니라 블록 내부 더블링 별도 UI | 07 §3–4 |
| 04 Tail | Rig TAIL/Block Tails 분리, 이벤트·제약 토글 | 원래 신호와 잔향 분리, NAM 제약 및 FX Loop/USB Audio 조건 검증, 이벤트 타임라인 | 07 §11, T08 |
| 05 Expression | 3모드, A/B, ASSIGN/RANGE, 페달 토 스위치, Off Pos/Delay | 선택 탭과 실제 페달 활성 A/B 분리, 전체 대상 목록, 실제 화면 범위 확인, Off Delay 시간 모델 | 16, T03, X-01~05 |
| 06 Wham | 위치·음정·주파수 비율 | 데이터의 실제 모델/모드·피치 표시, Wham/Chord Wham 비교, Dry/Wet 경로, 실기검증 항목 | 11, 16 |
| 07 Foot control | Stomp/Rig/Hybrid/Setlist, 조합, Hold/Bank, On Press 제약 | 실제 메뉴 2페이지, Hold 시간 제스처, Setlist 선택→Rig 표시, Momnt 예외, FS2 Hold 재할당 | 07 §6, 15, T01/T07 |
| 08 Scene | 상태 행렬 편집, A/B, State1/2, ON/OFF/NO CHANGE 및 수동 토글 | 블록 프리셋 변경, Doubling/Path Switch, MIDI OUT, 저장 기본 상태, n×n 전환 테스트 | 15 R1~R8, F07 |
| 09 Tempo | BPM 및 음표 길이 ms 계산 | Current/Fixed, 탭 템포, 실제 음표 옵션, 타임라인/리듬 연습 연계 | 07, T04 |
| 10 Hierarchy | Setlist/Rig/Scene 탐색 | 동일 Rig 재사용·순서 변경·삭제/제외 차이, Block Preset 실제 저장/불러오기 | 07 §1–3, F08 |

독립 데모는 서로 다른 개념을 보여주는 것이 목적이며 10개 상태가 하나의 Rig로 연동되지 않는다. 통합 시 단일 상태 모델로 연결할 것. 더블링 그림의 분기 표현, 음정 선형 보간, RANGE 양 끝 입력, 임의 Rig 이름, Hold 버튼 및 Scene State 직접 선택은 개념 단순화다. 실기 사양으로 그대로 옮기지 말 것.

## 3. 반드시 구현할 상호작용 48종 (추가 시안)

| ID | 기능·주제 | 시각화 / 사용자 조작 / 결과 |
|---|---|---|
| V01 | 포트 위치 | 전면·후면 탭, 클릭 가능한 포트 맵, 입력/출력 방향 강조, 잘못 연결하면 이유 표시 |
| V02 | 신호 단절 | Guitar→Input→Rig→Phones→AUX 노드별 레벨 상태, 무음 분기 선택, 다음 검사 지시 |
| V03 | 볼륨 | 기타 볼륨·페달·MAIN·THR AUDIO를 각각 바꾸는 정규화 미터, 0 지점 강조 |
| V04 | 입력 튜닝 | Tuner 모형에서 현별 음정·센트·무음 여부, 연결 테스트 안내(실측 아님) |
| V05 | 터치스크린 | 상단/하단/블록 hit area SVG 또는 HTML; 눌러서 설명 펼치기 |
| V06 | 탭 제스처 | 단일 선택/더블탭 편집/드래그 순서 이동/선택 해제; 모바일 상세 버튼 제공 |
| V07 | 모델 추가 | 빈 슬롯 → 카테고리 → 모델 → 프리셋 3단계; 실제 DB에서 선택 |
| V08 | 블록 편집 | 모델 노브·슬라이더, 설정값과 의미 동시 표시; 원래값 복원 |
| V09 | Advanced edit | Input/Output Gain, EQ, Mix, Phase Invert; 블록 내부 신호 흐름과 전후 차이 |
| V10 | 저장 | Rig 이름의 * 동작 조건, Save vs Save New Rig, Block Preset 저장 별도 |
| V11 | 경로 토폴로지 | 공식 슬롯 수가 맞는 5개 신호 경로, 실제 선택과 드래그 제한 반영 |
| V12 | 병렬 Mix | A/B 레벨·Pan·Crossfade·Delay; 방향/단위/합류 시각화 |
| V13 | Stereo | 좌우 채널 분리·Mono 조건; 스테레오 블록 제거 시 경로 변화 |
| V14 | X2 | Stereo-Doubling과 Switch-Doubling을 앰프·캐비닛 슬롯 안에서 시각화 |
| V15 | Path Switch | 실제 Scene/풋스위치 제어 대상 A/B, Crossfade와 차이 |
| V16 | Tail | Rig 전환 이벤트와 블록 OFF 이벤트 분리, 잔향 envelope, 제약 표시 |
| V17 | Hardware Assign | 공식 화면의 좌/우 역할, 각 영역 클릭→할당 마법사 |
| V18 | Latch | 스위치 누름/뗌 타임라인과 활성 상태 변환 |
| V19 | Momnt | pointerdown/up/cancel, 누르는 동안만 ON, 해당 Hold 기능 소실 표시 |
| V20 | Scene | 상태 행렬/프리셋/Doubling/Path/MIDI 설정; 현재 실제 모형 상태에 적용 |
| V21 | 2-State | 두 개 상태 별도 편집/색상, 재입력 시 미확인 동작 표시 |
| V22 | No Change | A→C와 B→C 결과가 다를 때 이전 상태에 의존하는 블록 강조 |
| V23 | Scene 검사 | n×n 전환 결과 행렬, R1~R8 위반 표시, 자동 결과와 실기 측정 분리 |
| V24 | 뱅크 | Bank A/B 탭, FS2/FS3 Hold에 설정 시에만 뱅크 접근 |
| V25 | 모드 선택 | FS1 Hold→1/2페이지, 짧게/길게 구분; 실제 메뉴 단계 트레이스 |
| V26 | Stomp | 블록/Scene 할당, 이전/다음 Rig 동시 입력 |
| V27 | Rig | 3개 Rig 목록과 bank 이동, Rig 로드 후 기본 상태 복원 |
| V28 | Hybrid | FS1 제어, FS2/3 이전/다음 Rig |
| V29 | Setlist | 목록 선택·탐색 및 All Rigs 복귀, 삭제 vs 목록 제외 |
| V30 | Press/Release | 이벤트 타임라인으로 지연감과 Hold 제한 설명, 조합별 지원 범위 표시 |
| V31 | Expression Classic | A/B별 한 파라미터, toe 전환·바이패스·편집 잠김 |
| V32 | Expression Advanced | 최대 4개 변화 그래프, 이전 쪽 최대 유지 |
| V33 | Auto-Engage | A/B 최대 2개, Off Pos/Delay 상태 타임라인, 확인 불가 동작은 추정 금지 |
| V34 | Wham | 음정 반음/Hz/비율, 발 움직임 SVG, 전체 음정 변환과 병렬 원음 혼합 차이 |
| V35 | Wah | 위치에 따른 필터 응답 그래프(개념), 실제 모델 파라미터와 분리 |
| V36 | EQ | 주파수 응답, 6번 현 기음/배음, gain·Q·shelf/cut, 실제 DSP와 분리 |
| V37 | Gain staging | 각 블록 입력/출력 dB·클리핑 가능 구간, 디지털 레벨 모델 가정 명시 |
| V38 | Delay | 음표 길이/BPM 계산, Feedback별 반복 개념 그래프, 점8분 예시 |
| V39 | Modulation | Rate/Depth 슬라이더와 시간 파형, Chorus/Tremolo 차이 |
| V40 | Amp/Cab/IR | 실제 모델 DB 검색→AMP·CAB·MIC·IR 비교, 마이크 거리 개념 |
| V41 | NAM | A1/A2 Full/Lite 개수 제약, Stereo 앞뒤 배치 경고, CPU 수치 예측 금지 |
| V42 | MIDI | PC/CC/Note 이벤트 흐름, MIDI 포트 Type A와 3.5mm 오디오 구분, DB 연동 |
| V43 | Looper | 레이어 타임라인/Peel/Unpeel, 정식 한도와 제한 표시 |
| V44 | Practice | A/B 구간 루프, 템포 조절, 연습 기록; 기존 연습 모듈 재사용 |
| V45 | Mobile Remote | 기기 Wi-Fi/브라우저 접근 단계 스크린 맵, 연결 실패 진단 |
| V46 | Firmware | 현재 버전 선택 → 기능 가용 여부 표시; 기존 08 및 출처 기반 |
| V47 | Rig recipe | 곡 선택 → 해당 Rig·Scene·파라미터, 사용자 직접 입력 체크리스트 |
| V48 | 검증 | 실기 체크 ID 선택, 측정값·환경·증거 입력과 export; 기존 data/checks.json·진단 연동 |

## 4. UI 설계 및 상호작용 패턴

- 화면 상단의 장비 모형을 장식이 아니라 조작 인터페이스로 쓴다. 공식 실제 스크린과 구조/라벨을 비교하고 복제 여부와 저작권을 검토한다. 사진 원본은 이번 PR에 포함하지 않는다.
- Hotspot Overlay: 번호가 붙은 각 요소를 터치하면 해당 UI가 강조되고 오른쪽 또는 아래 설명이 펼쳐짐. 다음 단계가 어디인지 화살표와 스크롤 위치로 유도.
- Guided Walkthrough: 단계별 완료/되돌리기/초기화. 각 단계는 실제 UI 경로·예상 표시·실패 시 분기·근거. 마법사는 정답 맞히기가 아니라 조작 지원.
- State Transition Diagram + Event Timeline: 풋스위치 Press/Hold/Release, Scene 활성화, A/B 토 스위치·Auto-Engage 이벤트를 시간 축에 표시.
- Animated SVG Signal Flow: 활성 경로만 dash-offset 애니메이션, OFF 블록은 bypass 경로, Stereo는 L/R 색 및 텍스트 모두로 구분.
- Before/After Slider: Rig 변경 전후, Tail on/off, 클린/퍼즈 전환, EQ 응답을 동일 축에 비교.
- Linked highlighting: Scene 행렬의 셀을 클릭하면 해당 블록과 풋스위치를 강조. 흐름과 상세 정보가 단일 상태에서 동시에 갱신.
- Morph: 페달 위치에 따라 한 개 이상 파라미터 그래프 갱신. 단계적 임계점과 연속값을 구분.
- Small multiples: Wham vs Chord Wham, Latch vs Momnt, Classic vs Advanced vs Auto-Engage, 5개 경로를 나란히 비교.
- Disclosure: 공식 확인된 조작을 항상 먼저 보여주고 제약/원리/실기 확인은 접을 수 있게. 중요 경고는 숨기지 않는다.
- Reduced motion: prefers-reduced-motion 지원. 애니메이션 없이도 상태 전달. 스크린리더 aria-live, 키보드 포커스, 44px 터치 목표, 색만으로 상태 표현 금지.
- 모바일 375px~430px에서 가로 스크롤 금지(큰 행렬은 독립 스크롤/세로 모드), landscape 지원. 고정 하단 탭과 safe area 유지.
- 사용자에게 연주 중 조작하는 경우에는 큰 버튼·짧은 문구·오조작 방지. 연습/설계 화면에는 자세한 수치와 근거를 보여준다.

## 5. 실제 기기와 맞춰야 하는 중요 정정·보류

- 07 §1: 블록 On/Off·노브 조작·페달 조작은 이름 옆 *를 띄우지 않지만 Save 하면 저장된다. * 표시만으로 미저장 여부를 판단하지 않도록 문구를 수정한다.
- 07 §2: 상단 +는 New Rig 메뉴 진입. 이름 더블탭은 이름 변경. 이름 아래 막대로 목록에 접근. 프로토타입 제목 클릭은 설명용 단순화.
- 07 §4: X2는 앰프/캐비닛 등의 블록 내부 더블링이다. 신호 경로 종류와 별도 개념으로 구현할 것. 14슬롯 제한 및 예외는 실제 DB/공식 근거 사용.
- 16: RANGE는 전체 파라미터 범위 대비 %. 최소/최대 따로 지정, 역방향 설정은 X-01 실기검증 전 확정 금지. 프로토타입 두 숫자 입력은 정규화 개념 모형.
- 16: Auto-Engage Off Pos 조건과 Off Delay는 공식. 다시 움직이면 자동 재활성화되는 세부 조건과 Scene 우선순위는 실기확인 X-02/H-09. 단정하지 말 것.
- 15: R6는 프로젝트 설계 원칙이다. 공식 제약과 분리하고 X-02/H-09 결과로 갱신.
- 07 §6: Footswitch Function=On Press에서 Hold 비활성. Momnt 할당 스위치도 Hold 사용 불가. On Release 기본 동작과 별개로 MIDI·View 우회는 검증 필요.
- 07 §6: Scene Preset은 기존 블록에 프리셋을 불러오는 기능. 완전히 다른 Rig와 동일시하지 말 것. 이미 활성 Scene 재입력 시 반환 상태는 H 항목 검증 필요.
- 07 §7: NAM Rig의 전환 시 잔향 제한 포함. Rig TAIL과 개별 Tails 분리.
- 05: THR AUX 경로에 Guitar Gain/EQ를 적용하는 것처럼 보여주지 말 것. HeadRush Global EQ도 1/4인치 출력 대상이라는 07 §5 근거를 유지.
- Wham 및 Chord Wham 프리셋 이름·실제 파라미터·정확한 페달 곡선은 S01 및 data/flexprime_models.json과 커뮤니티 덤프를 구분하여 검증. +1 Oct 선형 음정 예시는 수학 모형이지 DSP 보증이 아니다.

## 6. 기존 코드 통합 전략

1. web/index.html은 생성물이며 직접 수정 금지. web/template.html, web/app.js, tools/build.py, data/tutorials.json 및 tests/test_web.py를 읽은 후 통합할 것.
2. 우선 기존 배우기 탭에 Visual Lab의 링크/라우트 또는 튜토리얼별 인라인 widget을 제공. 기존 튜토리얼 문구·단계·근거를 단일 원천으로 유지. 프로토타입 HTML의 하드코딩한 임의 데이터는 실제 원천으로 교체.
3. Widget registry 개념: id, tutorial_id, title, firmware_min(확인된 경우), source_ids, evidence_level, initial_state, render, reducer, reset, validation_refs. 실제 스키마 변경 시 빌더 및 테스트 갱신.
4. 단일 state에 rigId, activeSetlist, topology, blocks(슬롯/모델/프리셋/enable/params), selectedBlock, fsMode, fsBank, pressTiming, footswitchAssignments, sceneState, expMode, expAssignedSide, expActiveSide, expPosition, tail, tempo를 명시. Rig 저장 스냅샷과 라이브 상태 분리.
5. 상태 변경은 순수 reducer 중심: SELECT_BLOCK, OPEN_EDITOR, TOGGLE_BLOCK, MOVE_BLOCK, APPLY_SCENE, LOAD_RIG, CHANGE_BANK, FS_PRESS, FS_RELEASE, EXP_MOVE, TOE_SWITCH, SET_TAIL, SET_TEMPO, SAVE_DRAFT. 모형에서 발생한 이벤트로 로그와 시각화를 함께 갱신.
6. 15 문서 규칙 검사는 교육 상태에서도 선택적으로 수행. No Change 자체를 전역 오류로 처리하지 말고 관리 블록과 수동 블록 분리, R2/R3 위반 구분.
7. 실제 장비 제어를 제공하지 않는 한 CONNECTED, SYNCED, REAL DSP 같은 표기를 사용 금지. .rig 파일 생성 기능으로 확장하지 말 것.
8. 모바일 오프라인 빌드가 깨지지 않도록 외부 CDN과 폰트에 의존하지 말 것. CSS와 SVG는 기존 스타일을 재사용하고 다른 탭에 전역 스타일이 누수되지 않도록 스코프.
9. 변경 후 tools/build.py로 웹·문서 재생성, 기존 fixtures 및 tests/run_tests.py, tests/test_web.py 실행. 결과를 25·26 문서 형식에 따라 구분해 기록.

## 7. 테스트 체크리스트

| ID | 기대 결과 |
|---|---|
| UI-01 | 375×812 및 812×375, 430×932, 1024px에서 페이지 가로 넘침 없음; 행렬 독립 스크롤 가능 |
| UI-02 | 실제 키보드·터치로 모든 버튼 접근, 설명과 제어의 이름이 일치, reduced motion에서도 동일 정보 |
| UI-03 | 한 번 탭은 선택, 빠른 더블탭은 상세. DOM을 첫 클릭에서 교체해 doubleclick이 사라지는 회귀 금지 |
| UI-04 | 볼륨 0은 무음 가능, Volume bypass는 해당 차단 해제. 기타 입력·MAIN·AUX 별도 진단 |
| UI-05 | 5종 경로 실제 슬롯 수 및 합류 위치 검사, 전체 피치 변환과 한 경로만 변환 구분 |
| UI-06 | Rig Tail ON/OFF 및 block Tails ON/OFF 네 조합 각각 검사, NAM/FX Loop/USB 제한 |
| UI-07 | Classic/Advanced/Auto-Engage 슬롯 수 1/4/2, A/B 선택 상태와 활성 상태 분리 |
| UI-08 | Toe 위치 0/50/100, 100에서만 toe-switch 모의 가능, 이전 측 유지/바이패스 구분 |
| UI-09 | -2,-1,+1,+2옥타브 및 0/50/100 정규화 수학값 비교 |
| UI-10 | Bank A/B 전환과 3개 할당; On Press일 때 Hold 차단; Momnt 예외 |
| UI-11 | Stomp/Rig/Hybrid/Setlist에서 같은 조작의 결과가 각각 맞는지 |
| UI-12 | No Change는 직전 값 유지, 모든 Scene 간 n×n 조합에서 명시된 관리 블록 상태 같음 |
| UI-13 | Rig 로드 후 저장 상태, Scene 적용 후 현재 Rig 유지; 설정 미저장 상태 표시 공식 근거와 일치 |
| UI-14 | BPM120에서 4분 500ms, 점8분 375ms, 8분 셋잇단 166.7ms |
| UI-15 | 모델·튜토리얼·검증 레퍼런스 존재 여부, 링크 확인 |
| UI-16 | Chromium/WebKit 콘솔 오류, 오프라인 실행, 기존 기능 회귀 모두 검사 |

이번 초안은 GitHub 업로드 성공과 소스 검토만 확인했으며 브라우저 자동 실행/실기 검증은 하지 않았다. 특히 터치 이벤트, 모바일 레이아웃, 실제 메뉴 라벨, 전체 데모 연동은 병합 전 필수 검사다.

## 8. Claude에 전달할 작업 지시문

> 이 브랜치의 prototypes/visual-manual-v0.1.0/index.html과 본 명세를 모두 정독하라. 기존 v0.3.0 매뉴얼은 데이터·검증 구조를 유지하고 시각화 경험을 전면 개선하라. 단순히 제목을 바꾸거나 카드를 더 만드는 것은 완료가 아니다. 공식 v5.2.0을 기능별로 대조하고 V01~V48를 각각 평가하여 1) 즉시 구현, 2) 기존 기능 재사용, 3) 실기/출처 검증 필요로 구분하라. 우선 실제 사용자의 5개 질문과 볼륨 무음, Wham 할당을 화면 조작 그대로 학습할 수 있도록 구현하라. Hardware Assign, Scene, Bank, Rig 전환을 하나의 상태로 연동하고 변경 전후를 눈으로 확인 가능하게 하라. 근거 없는 실제 기기 동작을 창작하지 말고 공식/설계/개념/실기확인 표기를 유지하라. 웹 생성물 직접 편집 금지. 기존 빌더·검사기·브라우저 시험 및 본 명세의 UI-01~16을 검증하고 변경 범위·미완료·실기 미확인 항목을 명시한 후 병합 검토를 요청하라. 신규 기능의 버전 번호는 프로젝트의 버전 규칙에 따르고 독립 초안 v0.1.0을 프로젝트 완성본으로 간주하지 마라.

## 9. 출처

- S01: https://cdn.inmusicbrands.com/Software/SGEE/52/HeadRush%20Flex%20Prime%20-%20User%20Guide%20-%20v5.2.0.pdf
- S02: https://cdn.inmusicbrands.com/Software/SGEE/52/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.2.0.pdf
- 기존 저장소: 01_RESEARCH_SOURCES.md 및 05/07/09/10/15/16/17/21/23/24/25 문서. 개별 데모의 페이지/절 표기는 Claude가 PDF 페이지와 재대조할 것.
