# flexprime-rig-system v0.2.0

Cort MBC-1 + HeadRush Flex Prime + Yamaha THR-II 조합을 위한 음색·Rig 운용 체계

- 상태: **v0.2.0** (완성본 아님, 실기 검증 0건) — 변경 내역은 26 문서
- 휴대폰 매뉴얼: `web/index.html` — 곡을 고르고 Scene 스위치를 누르면 켜지는 블록이 보임
- 기준: Flex Prime 펌웨어 5.2.0, THR-II 펌웨어 1.50
- 근거 표기·문서 상태 전체 목록: [00_MASTER_INDEX.md](00_MASTER_INDEX.md)

## 1. 이 저장소가 하는 일 / 하지 않는 일

| 함 | 하지 않음 |
|---|---|
| 공식 매뉴얼·펌웨어 노트를 근거로 기능·한계 정리 | 기기 메뉴·파라미터·MIDI 명령 추측 |
| 6번 줄 과출력·저역 부밍 원인 분리 실험 설계 | 실기 측정 없이 원인 단정 |
| 곡별 Rig **설계**(rigdesign.json) + 정적 검사 도구 | 장비에 바로 넣는 **.rig 파일** 제공 (원본 형식 미확보) |
| 공식 모델 목록 DB 380개 + 커뮤니티 파라미터 범위 | 커뮤니티 값을 공식처럼 표기 |

## 2. 지금 할 일 (순서대로)

1. **장비 정보 확인** → 00 문서 1장 표에 기록
   - Flex Prime: Global Settings > Info의 펌웨어 버전
   - THR-II: 기종(05 문서 1.1), 펌웨어(PC용 THR Remote 연결 시 확인 — 06 문서)
2. **연결**: 05 문서 방식 A (Flex PHONES → THR AUX, NEXI 케이블 사용)
   - THR은 약 20분 조작이 없으면 꺼짐 → USER MEMORY [1]·[2]·[4]를 동시에 길게 눌러 Auto Power Off 해제
3. **진단**: 04 문서 실험 E01~E16 → 기록표 작성
4. **첫 Rig 입력**: 19 문서 표를 보고 Remote Editor나 기기에서 직접 입력 (22 문서 경로 P1)
5. **실기 확인**: 25 문서 H-01~H-21 결과 기록 (휴대폰 매뉴얼 체크리스트에서 표시 가능)
6. **원본 Rig 1개 내보내기**(PC의 USB Transfer) → 생성기 개발용 (22 문서 경로 P2)

## 3. 문서 읽는 순서

| 목적 | 문서 |
|---|---|
| 소리 문제 해결 | 04 → 10 |
| 장비 연결·기능 | 05 → 07 → 08 (THR 펌웨어는 06) |
| 곡 준비 | 19 → rigs/ → 15 → 16 (합주 중에는 web/ 매뉴얼) |
| Lemon 현악 | 19 문서 1.5 |
| Map of the Problematique | 20 |
| NAM·IR·Clone | 18 |
| 연습·음색 설계 학습 | 23 |
| 문제가 생겼을 때 | 24 |
| 하나의 Rig로 합주 | 14 (Master Rig D) |
| MIDI 자동화·외장 컨트롤러 (살지 말지는 5장) | 17 |
| 파일 자동 생성 | 22 |
| 검증 현황 | 25 → 26 |

## 4. 폴더 구조

```
00~26 *.md                    문서 (02·03 제외, 일부 예정 → 00 참조)
data/flexprime_models.json    공식 모델 380개 (이름·Inspired by), 118개에 파라미터 범위
data/block_params_community.json  블록 136개 파라미터 키·범위 (커뮤니티, Core 기준)
data/midi_cc.json             MIDI CC 85개 (공식 매뉴얼)
rigs/*.rigdesign.json         곡별 Rig 설계 8개 (LEMON·LEMON-DT·YOU·ANNIE·ASSASSIN·HYSTERIA·MOTP·MASTER-D)
rigs/HYSTERIA.md              Hysteria 상세 문서 (이전 테스트본 이관)
tools/validate_rigdesign.py   설계 파일 정적 검사
tools/build_models.py         공식 모델 페이지 → data/flexprime_models.json
tools/attach_params.py        커뮤니티 카탈로그 → 파라미터 범위 부착
tools/make_effects_doc.py     data/ → 11 이펙트 사전 생성
tools/make_web_manual.py      rigs/·문서 표 → web/index.html 생성
web/index.html                휴대폰 매뉴얼 (생성물, 직접 고치지 않음)
web/template.html             휴대폰 매뉴얼 틀
sources/                      제3자 라이선스 고지
```

## 5. 도구 사용법

- 필요: Python 3.8 이상 (표준 라이브러리만 사용)
- 설계 파일 전체 검사

```
python3 tools/validate_rigdesign.py
```

- Windows: `py -3 tools\validate_rigdesign.py` (와일드카드도 스크립트가 직접 처리)
- 설계·문서를 고친 뒤 생성물 다시 만들기

```
python3 tools/make_effects_doc.py
python3 tools/make_web_manual.py
```
- 결과 해석
  - `STATIC VERIFIED`: 이름·범위·Scene 규칙 통과 — **장비 동작 보장 아님**
  - `WARN`: 커뮤니티 카탈로그에 없는 파라미터 (기기에서 확인)
  - `ERROR`: 수정 필요, 종료 코드 1
- DB 재생성 (원본 HTML·카탈로그는 저장소에 포함하지 않음)

```
python3 -I tools/build_models.py <공식 모델 페이지 HTML> <toolkit models.json> data/flexprime_models.json
python3 -I tools/attach_params.py <toolkit block-catalog.md> data/flexprime_models.json data/block_params_community.json
```

## 6. rigdesign.json 형식 (프로젝트 자체 형식)

| 키 | 내용 |
|---|---|
| `blocks[].slot` | 1~14 |
| `blocks[].control` | `scene`(Scene이 관리) / `manual`(풋스위치 직접) / `auto-engage`(익스프레션 자동 켜짐) |
| `blocks[].model`·`modelB` | 모델명, `modelB`는 Switch-Doubling B |
| `blocks[].params` | 커뮤니티 키 기준 값 [실험값] |
| `scenes.<이름>.<slot>` | `O` 켜짐 / `X` 꺼짐 / `-` 변경 없음(manual만) |
| `scenes.<이름>.doubling` | `A` / `B` |
| `tempo.mode` | `Current`(전역 템포) / `Fixed`(Rig 고정 BPM, `bpm`) |
| `expression.mode` | `Classic` / `Advanced` / `Auto-Engage` |
| `expression.pedals.A·B.targets[]` | `slot`, `param`(커뮤니티 키), `heel`·`toe`(파라미터 전체 범위 대비 %) |
| `expression.pedals.A·B.offPos`·`offDelay_ms` | Auto-Engage 전용 (Toe Up / Toe Down / Stop, 0~5000 ms) |

- 규칙 근거: 15 문서 R1~R8, 익스프레션은 16 문서
- 힐 값은 블록 기본값과 같게: 다르면 검사 도구가 경고 (페달 위치 값이 블록 값을 대신하므로)

## 7. 버전 규칙

| 버전 | 의미 |
|---|---|
| 0.1.0 | 최초 결과물 |
| 0.1.x | 오류 수정·누락 보완·실기 결과 반영 |
| 0.x.0 | 기능·문서 추가 (예: 0.2.0 웹 매뉴얼·예정 문서) |
| 1.0.0 | 요구 기능 구현 + 실기 검토 완료 |

- 변경 이력은 [26_CHANGELOG.md](26_CHANGELOG.md) 한 곳에만 기록

## 8. GitHub 운영 (권장)

- **비공개(private) 저장소** 권장: 공식 매뉴얼 요약·개인 장비 기록 포함
- 공식 PDF·원본 HTML은 커밋하지 않음 (`.gitignore` 포함, 저작권)
- 실기 확인 결과는 Issue 1건 = 확인 항목 1개(H-xx, E-xx)로 기록 → 다음 패치에 반영
- 원본 `.rig` 내보내기 파일은 `samples/` 폴더에 별도 보관 (생성기 개발 자료)

## 9. 출처·라이선스

- 모델 이름·"Inspired by" 표기: HeadRush 공식 모델 페이지 (각 상표는 소유자 자산이며 제조사와 무관)
- 파라미터 키·범위: [headrush-core-toolkit](https://github.com/venyavekk-dev/headrush-core-toolkit) (MIT, Copyright (c) 2026 venyavekk) → [sources/LICENSE-headrush-core-toolkit.txt](sources/LICENSE-headrush-core-toolkit.txt)
- 매뉴얼 내용은 요약·재구성이며 원문 복제 아님, 세부는 01 문서 출처 목록 참조
