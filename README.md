# flexprime-rig-system v0.35.0

Cort MBC-1 + HeadRush Flex Prime + Yamaha THR-II 조합을 위한 음색·Rig 운용 체계

- 상태: **v0.35.0** (완성본 아님, 사용자 실기 확인: 웹이 만든 .rig를 Dropbox로 기기에서 불러옴, 리모컨이 아이폰에서 뜨고 기기를 읽음, 쓰기는 사용자 "잘된다"로 항목별 확인 전) · 변경 내역 26 문서
- **휴대폰 매뉴얼 바로 열기: https://kshc11-art.github.io/investing/** (GitHub Pages, main 브랜치 기준 · 21 문서 1장)
- 도구 StemSplitter v0.4.0 (앱 버전은 그대로): 기타가 `06_other`로 빠지는 곡 보완(OTHER_AS_GUITAR), 셀 ⑤ 채보 검사: 채보를 원곡과 음 하나씩 대조해 의심 음·코드·운지 제안 (26 문서)
- v0.35.0: 홈은 늘 같은 자리의 문만 (TAB 연습 · 리모컨 · 연습 · 배우기 · 톤과 기기), 리모컨 묶음은 매뉴얼 기기 탭 한 곳에, 글자 크기는 위 막대에 · 배우기에 기타 이론 레슨 12개: 보고 듣고 쳐 보고 맞혀 보고 아는 곡에서 확인 · 연습 도구: 키와 진행 (5도권, 되풀이되는 진행 만들기), 지판의 음 찾기 (짚은 음의 코드 이름) · 구간에 로마 숫자 · 지판과 리듬의 기타 소리 음정 고침
- v0.34.2: 리모컨은 끌면 그 순간부터 바뀜: 블록을 끌어 놓으면 묻지 않고 옮기고 (취소 · 되돌리기), 값과 Scene 음량은 막대를 옆으로 · 매뉴얼과 리모컨 한 번 더 점검 (연주 화면 잠금, 음량 맞추기, 찾기, 실습, 끊긴 뒤의 리모컨) · 기기 없이 보는 리모컨 미리보기: https://kshc11-art.github.io/investing/web/remote-demo.html
- 이전 판: [26_CHANGELOG.md](26_CHANGELOG.md) · 1.0.0까지의 계획: [21 문서](21_MOBILE_WORKFLOW.md) 6.4장
- v0.5.0 (병행): 음원 분리 도구 `tools/StemSplitter.ipynb` · Colab 무료 GPU · 기타 뺀 반주·현악·피아노 등 트랙 → Practice Tool 연습 곡 (23 문서 1.1)
- 휴대폰 매뉴얼: `web/index.html`, **연주 무대**(구간마다 누를 스위치·코드·연주법, 블루투스 페이지 페달), **입력표**(옛 이름 "기기로 보내기": Dropbox 전송 준비·입력표), 기기 사용법·기능 튜토리얼·기타 이론·키와 진행·지판·이펙터 사전·Scene 미리보기·연습(시뮬레이션)·6번 현 진단 기록·통합 검색 (21 문서)
- 기준: Flex Prime 펌웨어 5.2.0, THR-II 펌웨어 1.50
- 근거 표기·문서 상태 전체 목록: [00_MASTER_INDEX.md](00_MASTER_INDEX.md)

## 1. 이 저장소가 하는 일 / 하지 않는 일

| 함 | 하지 않음 |
|---|---|
| 공식 매뉴얼·펌웨어 노트를 근거로 기능·한계 정리 | 기기 메뉴·파라미터·MIDI 명령 추측 |
| 6번 줄 과출력·저역 부밍 원인 분리 실험 설계 | 실기 측정 없이 원인 단정 |
| 곡별 Rig **설계**(rigdesign.json) + 정적 검사 도구 + 웹에서 **.rig 저장**(v0.16.0, AI가 쓴 설계 포함) | 값을 대조하지 않은 .rig를 확인된 것처럼 표기 (v0.18.0: 불러오기·블록 순서·Scene 자리는 사용자 확인, 블록 값은 HARDWARE TEST REQUIRED) |
| 공식 모델 목록 DB 380개 + 커뮤니티 파라미터 범위 | 커뮤니티 값을 공식처럼 표기 |

## 2. 지금 할 일 (순서대로)

1. **장비 정보 확인** → 웹 매뉴얼 기기 › 장비 상태 또는 00 문서 1장 표
   - Flex Prime: Global Settings > Info의 펌웨어 버전
   - THR-II: 기종(05 문서 1.1), Wireless면 하부 원형 표식(06 문서 안전 공지), 펌웨어(확인 방법 미확인, 본체 TAP 누른 채 전원 ON 시도, 1세대 THR 방법 H-22. TAP + USER MEMORY 1 = 업데이트 모드, USER MEMORY 1+3+5 = 메모리 초기화이므로 누르지 않음. 업데이트만 PC)
2. **연결**: 05 문서 방식 A (Flex PHONES → THR AUX, NEXI 케이블), 웹 배우기 F01
   - THR은 약 20분 조작이 없으면 꺼짐 → USER MEMORY [1]·[2]·[4]를 동시에 길게 눌러 Auto Power Off 해제
3. **기기 사용법 F01~F09** (웹 배우기): Global Settings → 튜닝 → 빈 Rig → 저장 → Scene 3개 → Setlist
4. **리모컨 설정** (한 번만): 매뉴얼 기기 탭 › 리모컨 안내 › 처음 설정 (Safari 확장 Userscripts, 22 문서 3.2장 · 첫 확인 H-16)
5. **진단**: 웹 기기 > 문제 해결 결정 트리 → E01~E16 측정 기록 (04 문서), E11 헤드폰 비교는 Britz 3.5 mm 입력 확인 전 보류
6. **첫 Rig 입력**: 웹 Rig 화면 "입력표"의 한 화면 표를 보며 기기에 직접 입력 (22 문서 P1): .rig 형식은 HeadRush Prime 공개 Rig로 풀림(22 문서 2.1장), v0.16.0부터 같은 화면 '파일로 보내기'에서 .rig 저장 → Dropbox 바로 전송(P2), v0.18.0에 기기에서 열림 확인 · 블록 값은 기기 화면에서 대조 (22 문서 2.2장·4.1)
   - 합주·공연: Rig 화면 "연주 시작": 구간 순서는 원곡을 들으며 "구간·딜레이"에서 고침
7. **실기 확인**: 25 문서 H-01~H-39 (X·S·N·M 항목 포함, 웹 기기 > 문제 해결 목록이 기준), 웹 기기 > 문제 해결에서 결과·측정값·환경·증거 기록 → JSON 내보내기
8. **넣은 Rig 값 비교** (v0.18.0: 웹 .rig가 기기에서 열려 TST-RT-01은 건너뜀): 블록 값·앰프·캐비넷 이름·같은 이름 덮어쓰기를 대화에 → 22 문서 4.1 · 한 변수씩 바꾼 USB 샘플 세트는 필요 없어짐

## 3. 문서 읽는 순서

| 목적 | 문서 |
|---|---|
| 아이폰으로 쓰는 법 | 21 → web/ |
| 소리 문제 해결 | 04 → 10 → 24 |
| 장비 연결·기능 | 05 → 07(12장 튜토리얼) → 08 (THR 펌웨어는 06) |
| 신호 체인·경로 | 09 |
| 앰프·캐비닛·이펙트 고르기 | 12 → 11 (웹 이펙터 사전) |
| 범용 Rig·음색 레시피 40종 | 13 → 14 (Master Rig D) |
| 곡 준비·연주 순서 | 19 (Hysteria는 5장) → rigs/ → 15 → 16 |
| Lemon 현악 | 19 문서 1.5 |
| Map of the Problematique | 20 |
| NAM·IR·Clone | 18 |
| MIDI·외장 컨트롤러 | 17 |
| 연습·음색 설계 학습 | 23 |
| 연습용 반주·현악 트랙 만들기 | 23 1.1 → tools/StemSplitter.ipynb (Colab) |
| Rig 파일 자동 생성 조사 | 22 |
| 검증 현황 | 25 → 26 |

## 4. 폴더 구조

```
00~26 *.md                      문서 (02·03 제외: 사용자 요청)
data/flexprime_models.json      공식 모델 380개 (이름·Inspired by·분류)
data/block_params_community.json 블록 136개 파라미터 키·범위 (커뮤니티, Core 기준)
data/midi_cc.json               MIDI CC 85개 (공식 매뉴얼)
data/songs.json                 곡 정보·Scene 음량 목표·큐·구간(perform)·세트리스트 (단일 원천)
data/presets.json               공통 블록 프리셋 (PRE-LOW·ROOM-THR·LEAD+3 …)
data/param_glossary.json        파라미터 뜻 + 이펙터 학습(lessons) + 원본 장비 카드(origins)
data/checks.json                체크 표 E·H·S·X·N·M 82개 (04·16·18·19·20·25 표의 원천, 목록용 짧은 제목 t)
data/troubles.json              문제 해결 35개 (24 문서 표의 원천)
data/tutorials.json             튜토리얼 24개 + 빠른 설정 (07 문서 12장·웹 배우기)
data/param_glossary.json        파라미터 의미·음향 반응·단위 (11 문서·웹)
data/tones.json                 음색 레시피 40종 (13 문서 6장·웹)
rigs/*.rigdesign.json           Rig 설계 10개 (곡 8 + 범용 CORE-ALT-LITE·-6)
tools/build.py                  단일 빌드: 문서 표·11·12 문서·web/index.html 생성, 교차 검사
tools/validate_rigdesign.py     Rig 설계 정적 검사 (단계별 판정)
tools/models_db.py              공식 모델 DB 재생성 (models·params 두 명령)
tools/StemSplitter.ipynb        음원 분리·채보 검사 Colab 노트북 (도구 v0.4.0, 엔진·검사기 포함 단일 파일)
tests/run_tests.py              전체 자동 시험 (검사기 입력 65개는 실행할 때 임시 폴더에 생성, 결과: tests/results/latest.txt)
tests/test_web.py               Chromium·WebKit 브라우저 시험
web/vendor/alphatab/           alphaTab 1.9.0 (MPL-2.0)·Bravura 글꼴 (OFL)·LICENSES.txt: 탭 연습 악보용, 그 화면에서만 불러옴
web/vendor/motion/             Motion 15.0.1 mini (MIT)·LICENSE.md: 화면 애니메이션, 빌드가 페이지에 넣음
web/template.html · app.js      휴대폰 매뉴얼 원본 (index.html은 생성물: 직접 고치지 않음, 글꼴은 기기의 Apple SD Gothic Neo)
sources/                        제3자 라이선스 고지
```

## 5. 도구 사용법

- 필요: Python 3.8 이상
  - 검사기(validate_rigdesign.py): 표준 라이브러리만
  - 빌드(build.py): `markdown-it-py` (`pip install markdown-it-py`)
  - 브라우저 시험(test_web.py): `playwright` + `python3 -m playwright install chromium webkit`
- 데이터(data/·rigs/)나 문서를 고친 뒤

```
python3 tools/build.py            # 문서 표·11·12 문서·web/index.html 다시 생성
python3 tests/run_tests.py        # 검사기·fixture·빌드 정합·브라우저 시험 전체
```

- Rig 설계만 검사: `python3 tools/validate_rigdesign.py` (Windows: `py -3 tools\validate_rigdesign.py`, `--json`, `--strict`)
- 판정 읽는 법
  - `SCHEMA` 구조·자료형·중복 키·NaN·증거 / `CATALOG` 이름·분류·파라미터·프리셋 / `RULES` Scene R2~R6·Bank·더블링·익스프레션·템포·최소 펌웨어(I-FW)
  - `STATIC PASS` = 위 세 단계 통과, `STATIC PASS WITH WARNINGS` = 기기에서 확인할 경고 있음, `FAIL` = 종료 코드 1
  - `DEVICE SUPPORT UNKNOWN`·`HARDWARE TEST REQUIRED`는 항상 표시: 정적 검사는 소리·CPU·메뉴 동작을 판정하지 못함
- 생성 구간 표시: 문서 안 `<!-- BEGIN GENERATED 이름 -->` ~ `<!-- END GENERATED 이름 -->` 사이는 build.py가 덮어씀 → data/를 고칠 것
- DB 재생성 (원본 HTML·카탈로그는 저장소에 포함하지 않음)

```
python3 -I tools/models_db.py models <공식 모델 페이지 HTML> <toolkit models.json> data/flexprime_models.json
python3 -I tools/models_db.py params <toolkit block-catalog.md> data/flexprime_models.json data/block_params_community.json
```

- 음원 분리 (Colab, PC 불필요)
  - [Colab에서 열기](https://colab.research.google.com/github/kshc11-art/investing/blob/main/tools/StemSplitter.ipynb) → 런타임 유형 T4 GPU → 셀 ①②③ 실행
  - 입력·결과: Google Drive `StemSplitter/input`·`output` · 결과 음원은 저장소에 올리지 않음 (저작권·용량)
  - 채보 검사: 곡을 분리한 뒤 채보(JSON 또는 zip)를 Drive에 올리고 셀 ⑤ 실행 → 곡 폴더 `tab_check`에 보고서·음마다 근거 CSV·판정을 붙인 JSON
  - 모델 가중치 다수가 비상업 라이선스 → 개인 연습·합주용

## 6. rigdesign.json 형식 (schema rigdesign/0.3, 프로젝트 자체 형식: 장비용 .rig 아님)

| 키 | 내용 |
|---|---|
| `path` | `Straight` / `Middle Split 3-4-3` / `5-3-3` / `7-2-3` / `Immediate Split` |
| `footswitch` | `function`(On Release/On Press), `fs2Hold`·`fs3Hold`(Bank A/B·Looper·Tuner …): 전역 설정 요구 사항 |
| `savedScene` | Rig를 저장할 때 켜 둘 Scene (R5) |
| `blocks[].slot` | 1~14 정수 |
| `blocks[].control` | `scene` / `manual`(모든 Scene `-`) / `auto-engage`(모든 Scene `X`) |
| `blocks[].model`·`modelB` / `cab`·`cabB` / `mic`·`micB` | 앰프·캐비닛·마이크 (B = Switch-Doubling 아래쪽), 분류 검사 |
| `blocks[].params` | 커뮤니티 카탈로그 키 기준 값: 자료형·범위·옵션 라벨 검사 |
| `blocks[].settings[]` | 내부 키가 확인되지 않은 화면 라벨 값: `label`·`key`·`side`·`value`·`unit`·`kind`(normalized/physical/default/unknown)·`verification`·`source`·`evidence`, `verification`이 HARDWARE VERIFIED면 `evidence`(기록 ID·파일·날짜) 필수 (E-EVIDENCE) |
| `blocks[].preset`·`overrides` | data/presets.json 이름, 프리셋과 다른 키는 overrides에 명시 |
| `blocks[].role`·`paramNotes` | 역할·파라미터 메모 (문서 표에 그대로 생성) |
| `scenes.<A1~B3 이름>.<slot>` | `O` / `X` / `-`, 그 밖에 `doubling`(A/B)·`path`(A/B)만 허용 |
| `tempo` | `mode` Current/Fixed, `bpm` 숫자 |
| `expression` | `mode`, `savedPedal`, `pedals.A·B.targets[]`(slot·param·heel·toe %), Auto-Engage `offPos`·`offDelay_ms` |
| `io` | Rig 입력·출력 화면 값 (`input`·`output` settings 목록) |
| `variant` | 다른 Rig의 변형일 때 `{of, slots, note}`: `slots`에 없는 슬롯은 블록·Scene 상태가 원본과 같아야 함 (build.py가 검사) |
| `status`·`evidence` | 상태 문자열에 HARDWARE VERIFIED를 쓰려면 최상위 `evidence` 필수 |

- 규칙 근거: 15 문서 R1~R8, 익스프레션 16 문서, 오류 코드 목록은 tools/validate_rigdesign.py의 CODES
- .rig 저장 (v0.16.0): 웹이 이 형식을 HeadRush Prime .rig로 바꿈 (`params`·`model`·Scene·tempo·expression·확인된 `settings` 키) · 바꾸는 규칙과 '기기에서 직접 넣을 것'은 22 문서 2.2장 · AI에게 받을 때는 앱 'AI 톤' 화면의 요청문이 이 형식의 일부(`rig`·`note`·`path`·`tempo`·`savedScene`·`blocks[].slot·block·params·role`·`scenes`·`expression`)만 씀
- 파일은 엄격한 JSON: 같은 키 두 번·NaN·Infinity는 E-JSON
- Switch-Doubling은 Amp·Cab·IR·NAM 블록만, Amp는 `model`, Cab은 `cab`·`mic` 필수, 익스프레션 대상은 숫자 범위 파라미터 (On/Off는 E-EXP, 옵션 목록은 W-EXP)

## 7. 버전 규칙

| 버전 | 의미 |
|---|---|
| 0.1.0 | 최초 결과물 |
| 0.x.y | 오류 수정·누락 보완·실기 결과 반영 |
| 0.x.0 | 기능·문서 추가 (0.2.0 웹 매뉴얼, 0.3.0 전문 매뉴얼 개편·단일 데이터 원천) |
| 1.0.0 | 요구 기능 구현 + 사용자 검토·실기 확인 후에만 표시 |

- 변경 이력은 [26_CHANGELOG.md](26_CHANGELOG.md) 한 곳에만 기록

## 8. GitHub 운영 (권장)

- **비공개(private) 저장소** 권장: 공식 매뉴얼 요약·개인 장비 기록 포함
- 공식 PDF·원본 HTML은 커밋하지 않음 (`.gitignore` 포함, 저작권)
- 실기 확인 결과는 Issue 1건 = 확인 항목 1개(H-xx, E-xx)로 기록 → 다음 패치에 반영
- `.rig` 샘플(기기에서 꺼낸 것·공개 팩)은 커밋하지 않음: 배포 조건이 없거나 개인 설정이 들어 있음 → 구조만 22 문서에 기록
- 반영 순서 (2026-12-02 사용자 지시): 작업 브랜치에서 버전 완성 → 자동 시험 + 코드 검토 → 지적 수정·재시험 → PR → main 병합까지 진행. 병합이 막히면 PR을 열어 두어 사용자가 GitHub에서 병합

## 9. 출처·라이선스

- 모델 이름·"Inspired by" 표기: HeadRush 공식 모델 페이지 (각 상표는 소유자 자산이며 제조사와 무관)
- 파라미터 키·범위: [headrush-core-toolkit](https://github.com/venyavekk-dev/headrush-core-toolkit) (MIT, Copyright (c) 2026 venyavekk) → [sources/LICENSE-headrush-core-toolkit.txt](sources/LICENSE-headrush-core-toolkit.txt)
- 매뉴얼 내용은 요약·재구성이며 원문 복제 아님, 세부는 01 문서 출처 목록 참조
- 애니메이션: [Motion](https://motion.dev) (MIT, Copyright (c) 2024 Motion B.V.) → web/vendor/motion/LICENSE.md
