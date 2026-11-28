# 25_VALIDATION_REPORT — 검증 보고서 (v0.2.0)

- 작성일: 2026-11-28
- 검증 상태 표기 (지시서 19장)
  - DOCUMENT VERIFIED: 공식 자료와 대조 완료
  - STATIC VERIFIED: 데이터·구조를 도구로 검증
  - SIMULATION VERIFIED: 소프트웨어 모의 검증 (이번 버전 해당 없음)
  - HARDWARE TEST REQUIRED: 실제 기기 검증 필요
  - HARDWARE VERIFIED: 실제 기기 검증 완료 (**이번 버전 0건**)

## 1. 문서·데이터별 상태

| 대상 | 상태 | 내용 |
|---|---|---|
| data/flexprime_models.json — 모델 이름·"Inspired by" | DOCUMENT VERIFIED | 공식 모델 페이지 파싱, 섹션 헤더 수와 대조: ReValver 44→47, Overdrive 16→18, Pitch 7→8 차이는 5.0.0 추가 모델로 설명됨 / DYNAMICS/EQ는 제목 (10)이나 실제 9개, 같은 페이지 목차는 "EQ (9)" → 제목 숫자 오기로 판단 [추론] / IR은 15묶음 × 20개 = 300개로 제목과 일치 |
| data/flexprime_models.json — Flex Prime 사용 가능 여부 | HARDWARE TEST REQUIRED | 공식 페이지는 Prime 기준, FAQ는 "Prime·Core와 같은 DSP, 보컬 FX 없음"만 기재 (모델 동일 여부 미기재) |
| data/block_params_community.json | HARDWARE TEST REQUIRED | Core 기기 API 덤프(커뮤니티), 5.1.0 이후 파라미터(BBD Delay Mode 등) 누락 |
| data/midi_cc.json | DOCUMENT VERIFIED | 매뉴얼 (4.21) 표에서 85개 추출, 동작은 HARDWARE TEST REQUIRED |
| 05 THR-II | DOCUMENT VERIFIED (사양, 흐름도는 매뉴얼 19쪽 그림을 직접 확인해 순서 정정, 모드별 FLAT은 20쪽 표로 확인) / HARDWARE TEST REQUIRED (AUX에 Speaker Tuning 적용 여부, AUX 재생 중 Auto Power Off) | |
| 06 THR-II 펌웨어 | 일부 DOCUMENT VERIFIED, 공백 구간 확인불가 | Yamaha 공식 changelog 없음 |
| 07 Flex Prime 기능 | DOCUMENT VERIFIED (매뉴얼 원문 대조) | Scene 재입력·Doubling 범위·Global EQ 헤드폰 적용은 미기재 → HARDWARE TEST REQUIRED |
| 08 Flex Prime 펌웨어 | DOCUMENT VERIFIED | 4.1.1·5.0.0·5.0.1 공개일 미기재 |
| 04 진단 절차·10 EQ 설정 | HARDWARE TEST REQUIRED | 절차는 근거 기반, 수치는 실험값 |
| 14·19 Rig 설계 | STATIC VERIFIED (이름·Scene 규칙·범위) / HARDWARE TEST REQUIRED (소리·CPU·전환) | 아래 2장 |
| tools/validate_rigdesign.py 0.2.0 | STATIC VERIFIED (8개 설계 파일 + 일부러 틀린 사본으로 실행) | .rig 파일은 다루지 않음, 공식 이름과 카탈로그 이름이 다른 블록(Hybrid Synth 등) 대응 추가 |
| 11 이펙트 사전 | STATIC VERIFIED (data/에서 자동 생성) | 이름·Inspired by는 공식, 파라미터는 커뮤니티 |
| 17·18·20·23·24 (v0.2.0 신규·보강) | 공식 기능 서술: DOCUMENT VERIFIED (매뉴얼·펌웨어 노트 대조, 독립 검토에서 출처 번호 3건 정정) / 곡·제품 정보: 언론·커뮤니티·판매처 근거 (독립 검토에서 표현 강도 4건 정정) / 동작: HARDWARE TEST REQUIRED (M-·N- 항목) | |
| web/index.html | STATIC VERIFIED (390 px·1280 px 화면으로 렌더링, 가로 스크롤 없음, 스크립트 오류 없음) | 실제 iPhone Safari 확인은 H-20 |

## 2. Rig 설계 정적 검증 결과 (tools/validate_rigdesign.py v0.2.0, 출력 요약)

```
ANNIE     - STATIC VERIFIED   WARN: tempo Fixed but bpm not set yet (사용자 확인 대기)
MOTP      - STATIC VERIFIED   (Hybrid Synth 아르페지에이터·Kill Seq 파라미터 범위 통과)
ASSASSIN  - STATIC VERIFIED
HYSTERIA  - STATIC VERIFIED
LEMON-DT  - STATIC VERIFIED   info: Engage Tuner when Vol. is at 0% = Off 알림 (14블록, Scene 6개)
LEMON     - STATIC VERIFIED   info: Engage Tuner when Vol. is at 0% = Off 알림 (14블록, Scene 6개)
          ※ 알림은 설정을 잊지 않게 하는 문구일 뿐, 도구는 기기 설정을 확인하지 못함
MASTER-D  - STATIC VERIFIED   WARN: Black Wah 위치 파라미터가 카탈로그에 없음 (X-04)
YOU       - STATIC VERIFIED   WARN: BBD Delay 'Mode' 카탈로그 없음 (5.1.0 추가), tempo bpm 미입력
```

- 첫 실행에서 점8분음표를 "1/8D"로 적은 오류 3건 검출 → Tape Echo·BBD Delay의 옵션 표기 "3/16"으로 수정 후 통과 (Grain Delay·Multi Delay는 "1/8D" 표기 — 블록마다 다름) [커뮤니티 S12, 화면 실기확인]
- 독립 검토 후 검사 항목 추가: 익스프레션 할당(대상 슬롯 존재, 모드별 개수, Auto-Engage 규칙, Off Pos·Off Delay, 힐 값과 블록 기본값 일치), Rig Tempo(Current/Fixed만), Scene 6개 이하
  - 추가 검사로 기존 설계의 오류 재현 확인: LEMON 볼륨 페달 대상 블록 없음(ERROR), YOU·ANNIE 힐 값 0 때문에 켜 둔 효과가 들리지 않음(WARN), HYSTERIA tempo "ms"(ERROR), Auto-Engage 할당 누락 3건(ERROR) → 모두 수정 후 통과
- 검증 범위: 블록·앰프·캐비닛·마이크 이름이 공식 목록에 있는지, 파라미터 키·범위·옵션, 슬롯 수 ≤ 14, Scene 규칙 R2·R3·R4·R6, 익스프레션, Rig Tempo
- 검증하지 못한 것: 앰프 블록 파라미터(모델마다 다름), 소리, CPU, 전환 끊김

## 3. 실기 검증 체크리스트 (모두 HARDWARE TEST REQUIRED)

| ID | 항목 | 관련 |
|---|---|---|
| H-01 | 사용자 THR-II 기종·펌웨어, Flex Prime 펌웨어 확인 | 05·06·08 |
| H-02 | 방식 A에서 Global EQ 적용 여부 | 05·07·10 |
| H-03 | 방식 A로 AUX 재생 중 THR Auto Power Off 동작 여부 (FLAT 모드 차이는 매뉴얼 표로 확인되어 항목 교체) | 05 |
| H-04 | 04 문서 E01~E16 진단 실행·기록 | 04 |
| H-05 | Para EQ Type1 "12dB" = 하이패스 여부, 블록 EQ Quality 방향 | 10 |
| H-06 | 켜진 Scene 재입력 동작 | 15 R7 |
| H-07 | Scene의 Doubling Switch가 앰프·캐비닛에 함께 적용되는지, 전환 끊김 | 15·19 |
| H-08 | Scene 블록 Preset 로드 시 끊김 | 15 |
| H-09 | Auto-Engage와 Scene Off 우선순위 | 16 X-02 |
| H-10 | Range 최소·최대·역방향 | 16 X-01 |
| H-11 | CC#21~26과 A1~B3 대응 | 17 |
| H-12 | 곡별 Rig CPU ≤ 85 %(안전 여유값 [추론]), n×n Scene 전환 | 19 S-01~S-03 |
| H-13 | Rig Tempo Fixed + Sync 딜레이 | 19 S-04 |
| H-14 | Drop Tune Down 1 코드 지연 | 19 S-05 |
| H-17 | Setlist 빈 칸([Empty])의 Stomp 모드 동작 | 19 7장 |
| H-18 | iPhone Safari로 Remote Editor 사용 가능 여부 | 22 P1 |
| H-19 | 튜너 화면 FS2 탭 템포, 튜너 진입 시 기타 뮤트 여부 | 14·15 |
| H-20 | 휴대폰 매뉴얼(web/)을 iPhone Safari에서 열어 곡·Scene 전환, 체크 저장 확인 | web/ |
| H-21 | LEMON 현악 Scene (Autoswell 어택, Hybrid Synth 화음 추적, CPU) | 19 S-10·S-11 |
| H-15 | Hold Functions "View" = Bank A/B 여부 | 15 |
| H-16 | headrushflexprime.local의 /api/v1 존재 | 22 P3 |

## 4. 독립 검토

- 별도 검토 에이전트(작성 과정을 보지 않은 에이전트)로 문서-원문 대조 검토 수행: 22건 지적 (높음 2, 중간 6, 낮음 14)
- 작성자가 원문(매뉴얼 PDF 그림·표, 펌웨어 노트, FAQ)으로 하나씩 재확인 후 반영 → 판정·반영 내역은 26_CHANGELOG
- v0.2.0 변경분 재검토(별도 에이전트): 14건 (중간 6, 낮음 8) → 원문(매뉴얼·펌웨어 노트·출처 웹페이지)으로 재확인 후 모두 반영 — 내역은 26 문서
  - 확인된 범위: LEMON·LEMON-DT·MOTP 설계 파일과 19·20 표 일치(스크립트 대조), 18·23·24·17 5장의 공식 기능·펌웨어 버전, 풋스위치·메뉴 경로, 웹 매뉴얼 문자열 이스케이프·해시 이동·체크 저장·검색, 360·400 px 가로 스크롤 없음
- v0.1.0 검토 에이전트가 통과로 확인한 범위: 07·10·16·17 수치·메뉴 경로, 07·08·10 펌웨어 버전 귀속, MIDI CC 85개, 14·19 Scene O/X·Doubling 값과 JSON 일치(19의 HYSTERIA 표 ROOM-THR 누락 등 3건은 별도 지적), 딜레이 계산, 출처 번호 존재, 모델 이름
