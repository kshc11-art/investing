# 25_VALIDATION_REPORT — 검증 보고서 (v0.4.0)

- 작성일: 2026-11-28, v0.3.1·v0.4.0 개정 2026-11-29 (아래 0장)
- 검증 상태 표기 (지시서 19장)
  - DOCUMENT VERIFIED: 공식 자료와 대조 완료
  - STATIC VERIFIED: 데이터·구조를 도구로 검증
  - SIMULATION VERIFIED: 소프트웨어 모의 검증 — v0.3.0 웹 연습 모드는 매뉴얼 동작을 단순화한 모형일 뿐 장비 재현이 아니므로 이 상태를 쓰지 않음
  - HARDWARE TEST REQUIRED: 실제 기기 검증 필요
  - HARDWARE VERIFIED: 실제 기기 검증 완료 (**이번 버전 0건**)

## 0. v0.4.0 검증 상태 요약

| 대상 | 상태 | 내용 |
|---|---|---|
| 가상 Flex Prime 동작 (기기 탭) | DOCUMENT (S01 v5.2.0 원문 대조) + STATIC VERIFIED (브라우저 시험 W6·W13) | 모든 동작에 공식 절 번호·설계·개념·실기 확인·미확인 표시. **SIMULATION VERIFIED를 쓰지 않음** — 매뉴얼 동작의 모형이지 기기 재현이 아님. 매뉴얼에 없는 동작은 만들지 않고 미확인 또는 H-36~H-39 등으로 남김 |
| 원리 실험 12개·연결 진단 | 개념 | EQ 바이쿼드·잔향 곡선·드라이브 배음·게인 단계는 원리 그림 — 기기 DSP 측정값 아님. 수치 계산(BPM → ms, 반음 → 비율)만 시험으로 확인 (UI-09·UI-14) |
| INTEGRATION.md V01~V48 | 분류 완료 | 구현 39·재사용 8·실기/출처 1 (21 문서 8.6) |
| INTEGRATION.md UI-01~UI-16 | 자동 시험 대응 | W5·W6·W8·W9·W10·W13 (21 문서 8.7) — 아이폰 실기(Safari·Claude 앱)는 H-20 |
| GPT 검토 기록 결함 2.1~2.3 | 수정 + 회귀 시험 | v0.2 실제 저장 형식 이관, 6번 현 전후 비교 시각순, 합치기(초 단위 시각·변경 시각 ts·삭제 전달·읽고-합치고-쓰기) — W5·W10 |
| 새 실기 체크 | HARDWARE TEST REQUIRED | H-36 Setlist 진입 뒤 모드, H-37 경로 변경 시 블록 자리, H-38 TAIL × 블록 Tails, H-39 FS1 Momnt |
| 자동 시험 | 통과 | `python3 tests/run_tests.py` T1~T8 87/87 + test_web.py W1~W13 4,276개 확인(엔진당 2,138, Chromium 158·WebKit 26.6) 실패 0 — 결과는 tests/results/latest.txt |
| PR #3 (draft v0.1.0) | 대체 | 프로토타입·INTEGRATION.md는 가져오지 않고 21 문서 8장과 web으로 흡수 — PR은 닫는 것을 권장 |

## 0.1 v0.3.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 심층 조사 반영 (05·07·08·09·10·15·16·18·21·22·24, checks 78·troubles 35) | DOCUMENT (작성자 원문 대조) | 사실 오류 6건(A1~A6) 정정·보강 28건 — 출처 S67~S89, 독립 재검증 **미실시** (사용자 요청 "검증은 나중에") |
| 곡 정보 (19·20, songs.json perform) | 출처 표기 (S90~S99, H-S) | 코드·키·템포·크레딧은 출처를 적은 것만 사실, 구간 순서·Scene 배치·연주법은 [추론] — 사용자 청취 확인 필요 (S-09) |
| 구간 스위치 계산 (build.py·app.js) | STATIC VERIFIED | 같은 Bank → FS 번호, 다른 Bank → "FS2 길게 → Bank, FS" (Rig 풋스위치 설정 기준), 갈 수 없는 Bank 전환은 빌드 오류 — 기기에서 Hold 시간·On Release 타이밍은 HARDWARE TEST REQUIRED (H-15·HY-12) |
| 연주 화면·기기로 보내기·화면 개편 (web) | STATIC VERIFIED (브라우저 시험 W12) | Chromium·WebKit 자동 시험 — 실제 아이폰 Safari·Claude 앱 화면 켜짐 유지·블루투스 페이지 페달은 **미확인** (H-20) |
| Dropbox 바로 전송 | **미구현** (준비 중) | .rig 형식 미공개·샘플 없음 → 샘플 1개 받은 뒤 v0.4.0 후보 (22 문서 P2) |
| 파일 정리 (126 → 57개) | STATIC VERIFIED | models_db.py 출력이 기존 DB와 바이트 단위로 같음, 검사기 입력 65개는 실행 때 생성해도 T2~T5 결과 동일, `build.py --check` 생성 구간 41개 최신 |
| 자동 시험 | 통과 | `python3 tests/run_tests.py` T1~T8 + test_web.py W1~W12 (Chromium 158·WebKit 26.6) — 결과는 tests/results/latest.txt |

## 1. 문서·데이터별 상태

| 대상 | 상태 | 내용 |
|---|---|---|
| data/flexprime_models.json — 모델 이름·"Inspired by" | DOCUMENT VERIFIED | 공식 모델 페이지 파싱, 섹션 헤더 수와 대조: ReValver 44→48(5.0.0 추가 + 5.1.0 노트의 90 ACM 900 — v0.3.0에서 분류를 ReValver Amp로 정정), Overdrive 16→18, Pitch 7→8 차이는 5.0.0 추가 모델로 설명됨 / DYNAMICS/EQ는 제목 (10)이나 실제 9개, 같은 페이지 목차는 "EQ (9)" → 제목 숫자 오기로 판단 [추론] / IR은 15묶음 × 20개 = 300개로 제목과 일치 |
| data/flexprime_models.json — Flex Prime 사용 가능 여부 | HARDWARE TEST REQUIRED | 공식 페이지는 Prime 기준, FAQ는 "Prime·Core와 같은 DSP, 보컬 FX 없음"만 기재 (모델 동일 여부 미기재) |
| data/block_params_community.json | HARDWARE TEST REQUIRED | Core 기기 API 덤프(커뮤니티), 5.1.0 이후 파라미터(BBD Delay Mode 등) 누락 |
| data/midi_cc.json | DOCUMENT VERIFIED | 매뉴얼 (4.21) 표에서 85개 추출, 동작은 HARDWARE TEST REQUIRED |
| 05 THR-II | DOCUMENT VERIFIED (사양, 흐름도는 매뉴얼 19쪽 그림을 직접 확인해 순서 정정, 모드별 FLAT은 20쪽 표로 확인) / HARDWARE TEST REQUIRED (AUX에 Speaker Tuning 적용 여부, AUX 재생 중 Auto Power Off) | |
| 06 THR-II 펌웨어 | 일부 DOCUMENT VERIFIED, 공백 구간 확인불가 | Yamaha 공식 changelog 없음 |
| 07 Flex Prime 기능 | DOCUMENT VERIFIED (매뉴얼 원문 대조) | Scene 재입력·Doubling 범위·Global EQ 헤드폰 적용은 미기재 → HARDWARE TEST REQUIRED |
| 08 Flex Prime 펌웨어 | DOCUMENT VERIFIED | 4.1.1·5.0.0·5.0.1 공개일 미기재 |
| 04 진단 절차·10 EQ 설정 | HARDWARE TEST REQUIRED | 절차는 근거 기반, 수치는 실험값 |
| 14·19 Rig 설계 | STATIC VERIFIED (이름·Scene 규칙·범위) / HARDWARE TEST REQUIRED (소리·CPU·전환) | 아래 2장 |
| tools/validate_rigdesign.py 0.2.0 (이전) | 외부 검토 반례 13개 중 12개를 통과시키던 결함 → v0.3.0에서 재작성 (26 문서 R10~R13) | — |
| 11 이펙트 사전 | STATIC VERIFIED (data/에서 자동 생성) | 이름·Inspired by는 공식, 파라미터는 커뮤니티 |
| 17·18·20·23·24 (v0.2.0 신규·보강) | 공식 기능 서술: DOCUMENT VERIFIED (매뉴얼·펌웨어 노트 대조, 독립 검토에서 출처 번호 3건 정정) / 곡·제품 정보: 언론·커뮤니티·판매처 근거 (독립 검토에서 표현 강도 4건 정정) / 동작: HARDWARE TEST REQUIRED (M-·N- 항목) | |
| web/index.html (v0.3.1) | STATIC VERIFIED — tests/test_web.py: Chromium 158·WebKit 26.6에서 각 1,699개 확인 (v0.3.1 W12: 구간·연주 화면·구간 편집·보내기 화면·액세서리·한국어 상태·글꼴 포함, v0.3.0은 1,560개) (10 Rig × 전체 Scene × 블록 상태·A/B 모델·캐비닛·마이크 정합, 진단 16카드 전체 열, 검색(문서 위치·파라미터 검색어 유지), 기록 저장·내보내기·복사·가져오기(파일·붙여넣기, 틀린 항목 건너뜀)·v0.2 이관·깨진 기록 백업·저장 실패 경고, Claude 아티팩트 모의 객체로 계정 저장소 불러오기·합치기·저장과 파일 저장 기능 있음/없음, 연습 모드(스위치·페달·Off Delay 타이머), 링크 242개가 모두 #이름 주소이고 열림, 문서 뷰어·파일 보기, 펌웨어 배지·Rig별 BPM, 320/375/390/430 px·844×390 가로 넘침 없음, 버튼·선택·입력·탭 44 px 이상, 외부 요청 0, 스크립트 오류 0) | 엔진·모의 객체 시험이며 iPhone Safari·Claude 앱 실기가 아님 → H-20 |
| tools/build.py 0.3.1 | STATIC VERIFIED — `--check`로 생성 구간 41개·11·12 문서·웹이 데이터와 같음을 확인, 교차 검사(곡↔Rig, 음량 목표↔Scene, 구간 Scene·Bank 전환 가능 여부·세트리스트, 체크·프리셋·튜토리얼 참조, 레시피 모델 이름·분류, 문서 링크, 변형 Rig의 선언 안 된 차이, 화면 주소 ID 형식, 단계별 minFw 형식) + T8 반례 5개 | 데이터가 틀리면 그대로 생성됨 — 내용 정확성은 문서 대조로 판단 |
| tools/validate_rigdesign.py 0.3.0 | STATIC VERIFIED — tests/run_tests.py T1~T5: 프로젝트 Rig 10개, fixture 65개(오류 46·경고 10·정상 6·JSON 형식 오류 3 — 깨짐·중복 키·NaN), 외부 검토 반례 14개 | 기기 지원·CPU·소리는 판정 불가 |
| 09·12·13·21 (v0.3.0 신규) | 09·21: DOCUMENT(매뉴얼 4.3.2·4.3.3·4.4.2·4.19.5 대조) / 12: 자동 생성 / 13: 레시피 40종 모델 이름은 build.py가 공식 목록과 대조, 값은 [실험값] | 전부 HARDWARE TEST REQUIRED |
| data/tutorials.json (24개) | DOCUMENT — 메뉴 경로는 매뉴얼 원문 기준 | 사용자 기기에서 실행한 단계 0개 |

## 2. Rig 설계 정적 검증 결과 (tools/validate_rigdesign.py v0.3.0 — build.py가 실행 결과로 생성)

<!-- BEGIN GENERATED validation:summary -->
- 실행: `python3 tools/validate_rigdesign.py` (v0.3.0), ERROR 0건 — 모든 Rig의 DEVICE SUPPORT = UNKNOWN, HARDWARE = TEST REQUIRED
- 판정 단계: SCHEMA(구조·자료형·중복 키·증거) → CATALOG(이름·분류·파라미터·프리셋) → RULES(Scene R2~R6·Bank·더블링·익스프레션·템포·펌웨어)
- 최소 FW = 쓰는 모델·기능이 처음 들어온 펌웨어(릴리스 노트 S02~S05, I-FW 항목) — 기기 확인 아님

| Rig | 판정 | SCHEMA | CATALOG | RULES | 최소 FW | WARN |
|---|---|---|---|---|---|---|
| ANNIE | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| ASSASSIN | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| CORE-ALT-LITE-6 | STATIC PASS WITH WARNINGS | PASS | PASS | PASS WITH WARNINGS | 5.0.0 | W-EXP EXP A -> slot 1 Black Wah: parameter not in the community catalog, choose it on the device |
| CORE-ALT-LITE | STATIC PASS WITH WARNINGS | PASS | PASS | PASS WITH WARNINGS | 5.0.0 | W-EXP EXP A -> slot 1 Black Wah: parameter not in the community catalog, choose it on the device |
| HYSTERIA | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| LEMON-DT | STATIC PASS | PASS | PASS | PASS | 4.0.0 | — |
| LEMON | STATIC PASS | PASS | PASS | PASS | 4.0.0 | — |
| MASTER-D | STATIC PASS WITH WARNINGS | PASS | PASS | PASS WITH WARNINGS | 5.0.0 | W-EXP EXP A -> slot 1 Black Wah: parameter not in the community catalog, choose it on the device |
| MOTP | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| YOU | STATIC PASS WITH WARNINGS | PASS | PASS WITH WARNINGS | PASS WITH WARNINGS | 5.1.0 | W-PARAM-KEY slot 9 BBD Delay: param 'Mode' not in the community catalog (check on the device); W-BPM tempo Fixed but bpm not set yet |

- 부정 입력 fixture 시험: `python3 tests/run_tests.py` → tests/results/latest.txt
<!-- END GENERATED validation:summary -->

- (v0.2.0 이력) 첫 실행에서 점8분음표를 "1/8D"로 적은 오류 3건 검출 → Tape Echo·BBD Delay의 옵션 표기 "3/16"으로 수정 후 통과 (Grain Delay·Multi Delay는 "1/8D" 표기 — 블록마다 다름) [커뮤니티 S12, 화면 실기확인]
- 독립 검토 후 검사 항목 추가: 익스프레션 할당(대상 슬롯 존재, 모드별 개수, Auto-Engage 규칙, Off Pos·Off Delay, 힐 값과 블록 기본값 일치), Rig Tempo(Current/Fixed만), Scene 6개 이하
  - 추가 검사로 기존 설계의 오류 재현 확인: LEMON 볼륨 페달 대상 블록 없음(ERROR), YOU·ANNIE 힐 값 0 때문에 켜 둔 효과가 들리지 않음(WARN), HYSTERIA tempo "ms"(ERROR), Auto-Engage 할당 누락 3건(ERROR) → 모두 수정 후 통과
- 검증 범위: 블록·앰프·캐비닛·마이크 이름이 공식 목록에 있는지, 파라미터 키·범위·옵션, 슬롯 수 ≤ 14, Scene 규칙 R2·R3·R4·R6, 익스프레션, Rig Tempo
- 검증하지 못한 것: 앰프 블록 파라미터(모델마다 다름), 소리, CPU, 전환 끊김

## 3. 실기 검증 체크리스트 (모두 HARDWARE TEST REQUIRED)

<!-- BEGIN GENERATED checks:H -->
- 원천: `data/checks.json` 그룹 H — 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 관련 |
|---|---|---|
| H-01 | 사용자 THR-II 기종·펌웨어, Flex Prime 펌웨어 확인 | 05·06·08 |
| H-02 | Global EQ가 헤드폰 출력(방식 A)과 USB 1·2채널 녹음에도 걸리는지 — 매뉴얼은 1/4" 출력 대상만 기재 [공식 S01 4.18] | 05·07·10 |
| H-03 | 방식 A로 AUX 재생 중 THR Auto Power Off 동작 여부 (FLAT 모드 차이는 매뉴얼 표로 확인되어 항목 교체) | 05 |
| H-04 | 04 문서 E01~E16 진단 실행·기록 | 04 |
| H-05 | Para EQ Type1 "12dB" = 하이패스 여부, 블록 EQ Quality 방향 | 10 |
| H-06 | 켜진 Scene 재입력 동작 | 15 R7 |
| H-07 | Scene의 Doubling Switch만으로 앰프·캐비닛 A/B가 함께 바뀌는지, 전환 끊김 — 4.0.0 노트는 "풋스위치 또는 Scene"으로 전환 가능 [공식 S05], 매뉴얼 4.1.4는 풋스위치 할당만 기재 | 15·19 |
| H-08 | Scene 블록 Preset 로드 시 끊김 | 15 |
| H-09 | Auto-Engage와 Scene Off 우선순위 | 16 X-02 |
| H-10 | Range 최소·최대·역방향 | 16 X-01 |
| H-11 | CC#21~26과 A1~B3 대응 | 17 |
| H-12 | 곡별 Rig CPU ≤ 85 %(안전 여유값 [추론]), n×n Scene 전환 | 19 S-01~S-03 |
| H-13 | Rig Tempo Fixed + Sync 딜레이 | 19 S-04 |
| H-14 | Drop Tune Down 1 코드 지연 | 19 S-05 |
| H-15 | Hold Functions의 View가 뱅크를 바꾸지 않는지 확인만 — 문서상 On Press에서 Bank B로 가는 길은 MIDI CC#20·CC#24~26뿐 [공식 S05·S01 4.21] | 15 |
| H-16 | 컴퓨터 브라우저로 headrushflexprime.local의 /api/v1·/subtree 읽기 전용 조회 (Core에서 관찰된 API [커뮤니티 S12] — 쓰기 시험 금지) | 22 P3 |
| H-17 | Setlist 빈 칸([Empty])의 Stomp 모드 동작 | 19 7장 |
| H-18 | iPhone Safari로 Remote Editor 사용 가능 여부 (headrushflexprime.local 또는 IP로 편집·저장 — 공식 권장은 7" 이상 컴퓨터·태블릿 [공식 S01 4.22]) | 22 P1 |
| H-19 | 튜너에 들어간 직후 원음 뮤트 기본 상태 — FS1·Mute로 켜고 끄기, FS2 탭 템포는 매뉴얼 4.13에 있음 [공식 S01] | 14·15 |
| H-20 | 휴대폰 매뉴얼을 Claude 앱(아티팩트 링크)·iPhone Safari·파일 앱 미리보기에서 열어 검색·Scene·진단 기록·복사·파일로 저장·가져오기 확인, 다시 열었을 때와 다른 기기에서 기록이 이어지는지(계정 저장소), 화면 위쪽이 앱 막대에 가리지 않는지 | web/ |
| H-21 | LEMON 현악 Scene (Autoswell 어택, Hybrid Synth 화음 추적, CPU) | 19 S-10·S-11 |
| H-22 | THR-II 펌웨어 버전을 본체(TAP 누른 채 전원 ON — 1세대 THR 방법 [S63], THR-II 매뉴얼 미기재)로 확인할 수 있는지, 표시 형식 — 금지 조합: TAP + USER MEMORY 1(업데이트 모드), USER MEMORY 1+3+5(메모리 초기화), Wireless TAP/TUNER 누른 채 전원 OFF(ECO 전환) | 05·06 |
| H-23 | On Press에서 쓸 수 없는 Hold 기능의 범위(모드 메뉴·튜너·루퍼·드럼머신·Practice Tool), Stomp 모드 FS1+FS2·FS2+FS3 동시 누름(이전·다음 Rig) 동작 여부 — 동시에 밟을 때 개별 스위치(Scene)도 함께 켜지는지, Setlist 순서대로 다음 Rig로 가는지, 터치스크린·Hold Functions 할당 대체 경로 | 07·13·15 |
| H-24 | CORE-ALT-LITE(On Press 3 Scene)·CORE-ALT-LITE-6(On Release 6 Scene): CPU, 3×3 / 6×6 전환, 수동 블록 상태 유지 | 13 |
| H-25 | Britz ANC1000XL3 3.5 mm 단자가 아날로그 헤드폰 입력을 받는지 (마이크 전용이면 E11용 헤드폰 별도 확보) | 04 E11 |
| H-26 | THR-II Wireless 하부 원형 표식 유무 → 2020 안전 공지 절차 결정 | 05·06 |
| H-27 | Date & Time > Show on Rig Edit Page를 On/Off로 바꿔 메인 화면 왼쪽 위 CPU 미터가 가려지는지 [공식 S01 4.19.1] | 07·19 |
| H-28 | Scene의 블록 Preset 로드가 저장 안 됨(*) 표시를 띄우는지 — *면 다른 Rig를 부를 때 저장 대화상자로 전환이 멈춤 [공식 S01 4.3.4] | 07·15 |
| H-29 | Confirm Unsaved = Off에서 편집한 Rig를 떠나면 편집이 말없이 버려지는지 | 07 |
| H-30 | L/Mono 출력만 꽂았을 때 R로 끝까지 패닝한 소리가 L에 합쳐지는지 (모노 FOH) | 07·09 |
| H-31 | 메트로놈 Output 선택지와 클릭이 Main 출력(FOH)으로 새는지 | 07·23 |
| H-32 | 아이폰 USB 오디오 인식 — USB-C–USB-B 케이블, GarageBand 입력 장치 이름, 1·2채널(처리음)·3채널(드라이) 선택 | 21 |
| H-33 | File Browser에서 Dropbox로 내보내기(Export) 버튼이 있는지 — 있으면 아이폰만으로 .rig를 꺼내는 유일한 길 | 21·22 |
| H-34 | Switch-Doubling의 꺼진 쪽 모델도 CPU를 쓰는지 (Stereo ↔ Switch로 바꿔 CPU 미터 비교) | 09·18 |
| H-35 | 블록(OUT 등) 설정 화면 안의 Save가 Rig가 아니라 블록 프리셋을 저장하는지 — 구형 기종 문서의 경고 [공식 S74] | 07·24 |
| H-36 | Setlist 모드에서 FS1로 셋리스트에 들어간 뒤 풋스위치 모드가 무엇이 되는지(Rig·Stomp·Setlist 유지), FS1 길게(All Rigs) 뒤도 같은지 — 매뉴얼 4.5.4·4.9는 진입만 기재 [공식 S01]. 가상 기기는 Rig 모드로 표시 | 07·21 |
| H-37 | 경로 아이콘으로 Straight ↔ Middle Split 3-4-3·5-3-3·7-2-3 ↔ Immediate Split을 바꿀 때 기존 블록이 어느 칸으로 가는지, 이름 옆 * 가 뜨는지, MIX 앞뒤로 끌어 옮길 수 있는 범위 — 4.3.2는 경로 모양만 기재. 가상 기기는 칸 번호 순서 유지 | 07·21 |
| H-38 | 잔향 4조합: Rig TAIL On/Off × 블록 Tails On/Off에서 블록 Off와 Rig 전환 때 잔향이 이어지는지 (매뉴얼 4.1.3은 두 설정이 서로 영향을 주지 않는다고만 기재), FX Loop·USB Audio·NAM 있을 때 끊김 | 07·18·21 |
| H-39 | FS1을 Momnt 블록으로 지정했을 때 FS1 길게(풋스위치 모드 선택)도 막히는지 — 4.6.1은 "그 스위치의 기본 Hold 기능이 꺼짐(예: FS2 Looper)"만 기재. 막히면 모드를 바꾸는 다른 길(MIDI CC·화면) 확인 | 07·15·21 |

- Rig마다 따로 기록하는 항목 (체크 1개로 전 Rig 완료가 아님): H-12, H-24
<!-- END GENERATED checks:H -->

## 4. 독립 검토

- 별도 검토 에이전트(작성 과정을 보지 않은 에이전트)로 문서-원문 대조 검토 수행: 22건 지적 (높음 2, 중간 6, 낮음 14)
- 작성자가 원문(매뉴얼 PDF 그림·표, 펌웨어 노트, FAQ)으로 하나씩 재확인 후 반영 → 판정·반영 내역은 26_CHANGELOG
- v0.2.0 변경분 재검토(별도 에이전트): 14건 (중간 6, 낮음 8) → 원문(매뉴얼·펌웨어 노트·출처 웹페이지)으로 재확인 후 모두 반영 — 내역은 26 문서
  - 확인된 범위: LEMON·LEMON-DT·MOTP 설계 파일과 19·20 표 일치(스크립트 대조), 18·23·24·17 5장의 공식 기능·펌웨어 버전, 풋스위치·메뉴 경로, 웹 매뉴얼 문자열 이스케이프·해시 이동·체크 저장·검색, 360·400 px 가로 스크롤 없음
- v0.3.0 변경분 독립 검토(별도 에이전트, 작성 과정 미참여): 18건 지적 → 원문(매뉴얼·펌웨어 노트·THR-II 매뉴얼·아티팩트 안내)으로 재확인, 18건 모두 확정 → 반영 (26 문서 IR-01~IR-18)
  - 반영 후 재검증(다른 별도 에이전트): 사용자 요청("검증은 나중에")으로 중단 — **실시하지 않음**, 다음 버전에서 진행. 이번 반영의 근거는 작성자의 원문 재확인과 자동 시험(87/87)뿐
- v0.3.1 변경분(심층 조사 반영·곡 분석·웹 개편) 독립 검토: **실시하지 않음** (사용자 요청) — 근거는 작성자의 원문 대조와 자동 시험뿐, 다음 검토 때 26 문서 v0.3.1 1~2장 표를 대상으로
- v0.1.0 검토 에이전트가 통과로 확인한 범위: 07·10·16·17 수치·메뉴 경로, 07·08·10 펌웨어 버전 귀속, MIDI CC 85개, 14·19 Scene O/X·Doubling 값과 JSON 일치(19의 HYSTERIA 표 ROOM-THR 누락 등 3건은 별도 지적), 딜레이 계산, 출처 번호 존재, 모델 이름
