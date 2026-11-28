# 00_MASTER_INDEX — 기타·멀티이펙터·앰프 통합 운용 프로젝트

- 프로젝트 버전: **v0.2.0** (2026-11-28 — 완성본 아님, 변경 내역은 26 문서)
- 휴대폰 매뉴얼: web/index.html (곡별 Scene·신호 체인·체크리스트·문제 해결)
- 기준 펌웨어: Flex Prime 5.2.0 (2026-10), THR-II 1.50 (확인된 최신)
- 실기 검증: **0건** (모든 설계는 HARDWARE TEST REQUIRED)

## 1. 사용자 장비

| 장비 | 확인된 내용 | 확인 필요 |
|---|---|---|
| 기타 | Cort MBC-1 초기형으로 추정: 브릿지 험버커 + 넥 싱글코일, 킬 버튼, 트레몰로 없음 [리뷰] | 실물 픽업 구성(넥이 싱글코일인지), 노브 구성 |
| 멀티이펙터 | HeadRush Flex Prime | 현재 펌웨어 (Global Settings > Info) |
| 앰프 | Yamaha THR-II 시리즈 | 기종 (05 문서 1.1 식별법), 펌웨어 (PC용 THR Remote에서 확인 — 06 문서) |
| 헤드폰 | Britz ANC1000XL3 | 유선 입력 지원 여부 (04 E11 대조용) |
| 케이블 | 6.35 mm TS 기타 케이블, NEXI 3.5 mm TRS 꺾임형 2 m | — |
| 기타 장비 | 외장 MIDI·익스프레션 없음, PC·Wi-Fi 필요 시 마련 예정 | — |
| 밴드 역할 | **메인·리드 기타**, Lemon은 현악 파트도 맡을 수 있게 (2026-11-28) | 곡별 맡을 구간 |

## 2. 근거 표기

| 표기 | 지시서 분류 |
|---|---|
| [공식] | 공식 확인 사항 |
| [리뷰]·[언론]·[제3자]·[판매처]·[백과]·[출판 악보]·[음원 서비스] | 제3자 측정·전문 리뷰·매체·판매처·백과사전·출판 악보·음원 서비스 정보 (제조사 일반 가이드를 다른 제조사 기타에 적용하는 경우도 [제3자]) |
| [사용자] | 복수 사용자 경험 (단일 사례는 그 사실을 명시) |
| [커뮤니티] | 공개 저장소·탭·DB (검증 수준 낮음) |
| [추론] | 기술적 추론 |
| [실험값] | 실험용 설정값 |
| [실기확인] | 실제 장비 검증 필요 |
| [확인불가] | 확인 불가 |

## 3. 핵심 질문에 대한 현재 답 (v0.2.0)

| 질문 | 현재 답 | 문서 |
|---|---|---|
| 기타 음색 불만의 근본 원인 | 가장 유력한 가설은 넥 **싱글코일**과 저음현 쪽 픽업 높이에 따른 6번 현 과출력·자력 간섭, 그다음이 디지털 저역 누적과 THR·방 공진 → 16개 실험으로 분리 | 04 |
| 기타 교체 없이 개선 | 픽업·폴피스 높이, 새 현, 앰프 앞 하이패스·벨 컷, 병렬 컴프, THR 위치·ROOM EQ | 04·10 |
| MBC-1 vs MBM-2 | 세부 비교는 사용자 요청으로 제외, 판단 기준: 셋업 후에도 넥 싱글코일 특성이 원인일 때만 교체 의미 | 04 6장 |
| Flex Prime 최대 활용 | Scene 결정성 규칙 + Switch-Doubling + Auto-Engage + 블록 프리셋 공용화 + Rig Tempo Fixed | 07·15·16 |
| THR-II 최적 연결 | 지금은 방식 A(PHONES → AUX, 스테레오), Global EQ가 필요하면 방식 B(케이블 구매) | 05 |
| 공간계·퍼즈·와미·와우·피치 통합 | Master Rig D: Scene 6개 + EXP A 와우 / EXP B 와미(Auto-Engage, 토 스위치 선택) | 14 |
| Muse 재현 수준 | 앰프는 VH4 미수록 → Herbert·NAM 근사(18 문서), Fuzz Factory·스튜디오 다중 마이크는 재현 한계, MotP 신스 아르페지오는 Hybrid Synth·Kill Seq로 근사 | 18·19·20 |
| 기타로 현악 흉내 | Lemon Bank B: Autoswell 바이올린 선율 + Hybrid Synth 현악 패드 + 홀 리버브 | 19 1.5 |
| PC 없이 AI Rig 적용 | 지금은 기기 화면 수동 입력 (iPhone Remote Editor는 권장 화면 미달, 동작 [실기확인]), 원본 Rig 1개 확보 후 Dropbox 가져오기로 PC 없는 경로 가능성 | 22 |
| 독립적 음색 설계 학습 | 7단계 과정 (입력 레벨 → EQ → 앰프·캐비닛 → 블록 순서 → Scene → 곡 분석·설계) | 23 4장 |
| 외장 MIDI 컨트롤러 | 지금은 불필요, 필요해지면 Morningstar MC3 (3.5 mm TRS MIDI 출력, Type A 일치는 실기 확인) | 17 5장 |

## 4. 문서 목록과 상태

| 파일 | 상태 | 비고 |
|---|---|---|
| README.md | 작성 | 사용법·빠른 시작 |
| 01_RESEARCH_SOURCES.md | 작성 | 출처 S01~S61 |
| 02_CORT_MBC1_ANALYSIS.md | **제외** | 사용자 요청 (사양 심층 분석 불필요) |
| 03_MBC1_MBM2_COMPARISON.md | **제외** | 판단 기준만 04 6장 |
| 04_GUITAR_SETUP_AND_DIAGNOSTICS.md | 작성 | 핵심 과제 |
| 05_YAMAHA_THRII_MANUAL.md | 작성 | 연결 A~D |
| 06_THRII_FIRMWARE_HISTORY.md | 작성 | 공백 구간 있음 |
| 07_FLEX_PRIME_MANUAL.md | 작성 (압축 서식) | 13항목 완전 서식은 웹 매뉴얼 데이터화 단계 |
| 08_FLEX_PRIME_FIRMWARE_HISTORY.md | 작성 | 4.0.0~5.2.0 |
| 09_SIGNAL_CHAIN_ENGINEERING.md | 예정 (v0.3.0) | 배치 비교 13종 |
| 10_GAIN_STAGING_AND_EQ.md | 작성 | |
| 11_EFFECTS_ENCYCLOPEDIA.md | 작성 (자동 생성) | 이펙트 119개, tools/make_effects_doc.py |
| 12_AMP_AND_CAB_DATABASE.md | 예정 (v0.3.0) | 데이터는 data/flexprime_models.json |
| 13_CORE_RIG_LIBRARY.md | 예정 (v0.3.0) | 40개 음색 |
| 14_MASTER_RIG_DESIGN.md | 작성 (D 상세, A~C 초안) | |
| 15_SCENE_AND_FOOTSWITCH.md | 작성 | 결정성 규칙 R1~R8 |
| 16_EXPRESSION_PEDAL.md | 작성 | 16종 |
| 17_MIDI_AUTOMATION.md | 작성 | 공식 사양·설계 + 컨트롤러 조사(5장) |
| 18_NAM_CLONE_IR.md | 작성 | NAM·Clone·IR·C-Verb 운용 |
| 19_SONG_TONE_LIBRARY.md | 작성 | Lemon(현악 포함)·YOU·annie.·Assassin·Hysteria (19_MUSE_TONE_LIBRARY를 확대 대체) |
| 20_MAP_OF_THE_PROBLEMATIQUE.md | 작성 | 특별 보고서 + rigs/MOTP |
| 21_MOBILE_WORKFLOW.md | 예정 (v0.3.0) | 경로 요약은 22, 휴대폰 매뉴얼은 web/ |
| 22_RIG_FILE_SPECIFICATION.md | 작성 | 완성 Rig 파일 미제공 (원본 없음) |
| 23_PRACTICE_SYSTEM.md | 작성 | 루틴·곡별 기술·음색 설계 학습 |
| 24_TROUBLESHOOTING.md | 작성 | 증상별 표 (웹 매뉴얼에 자동 반영) |
| 25_VALIDATION_REPORT.md | 작성 | |
| 26_CHANGELOG.md | 작성 | |
| data/ | 작성 | 모델 380개, 블록 파라미터 136개, MIDI CC 85개 |
| rigs/ | 작성 | 설계 JSON 8개(LEMON·LEMON-DT·YOU·ANNIE·ASSASSIN·HYSTERIA·MOTP·MASTER-D) + HYSTERIA.md |
| tools/ | 작성 | validate_rigdesign.py 0.2.0, build_models·attach_params(DB), make_effects_doc(11 문서), make_web_manual(웹) |
| web/ | 작성 | index.html (생성물) + template.html |
| sources/ | 작성 | 제3자 라이선스 고지 |
| presets/ · setlists/ · midi/ | 예정 | 원본 Rig 파일 확보 후 |

## 5. 다음 단계

| 버전 | 내용 |
|---|---|
| v0.2.x | 사용자 실기 확인 결과(H-xx·E-xx·S-xx), 곡 청취 정보(BPM·키·맡을 구간), 밴드 편곡(현악 구간) 반영 |
| v0.3.0 | 09·12·13·21 작성, 원본 Rig 파일 분석 → Python Rig 생성기 0.1.0 (Dropbox 가져오기 경로) |
