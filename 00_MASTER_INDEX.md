# 00_MASTER_INDEX: 기타·멀티이펙터·앰프 통합 운용 프로젝트

- 프로젝트 버전: **v0.15.1** (2026-12-02, 디자인 점검 · 리듬 스트로크 · 이전 v0.15.0: 지판·이론(스케일·코드·운지) · 이전 v0.14.0: Tone Lab(블록 조합·순서·직렬과 병렬 듣기) · 이전 v0.13.1: 채보 검토(StemSplitter 검사 결과), 코드 검토 반영 · 이전 v0.12.0: 이펙터 원리 그림 · 이전 v0.11.0: 탭 연습 Scene 안내·A-B 반복·파형 타임라인 · 이전 v0.10.2: 외부 검토 C01~C10 수정 · 이전 v0.10.1: 아이폰 소리·재생 감사 · 이전 v0.10.0: 이펙터 학습 18종류·시연음·원본 장비 카드 67개 · 이전 v0.9.0: 탭 연습 악보를 alphaTab으로, 오선보는 켜고 끔 · 이전 v0.8.0: Rig 하위 탭 5개·음색 레시피 분류·아이패드 두 열 배치 · 이전 v0.7.0: 줄글 정리: 실기 체크 짧은 제목·블록 값 목록·홈 장비 상태 접기·입력표 목록 · 이전 v0.6.2: 문장 속 줄표를 콜론·쉼표로 정리, E11 표시 오류 수정 · 이전 v0.6.1: 탭 연습 다듬기: 시작 전 한 마디·오디오 시계 박자·무음 모드·화면 꺼짐 방지·페달 키 · 이전 v0.6.0: 탭 연습 화면(채보 zip·음원을 휴대폰에 넣어 탭이 소리에 맞춰 움직임)·소리·파일 안내(Practice Tool·NAM·Clone·IR·USB) · 이전 v0.5.6: YOU를 사용자 채보 v0.1.9로 다시 구성: 110 BPM·96마디 구간·코드·리드 구간, 01 문서 S109 · 이전 v0.5.5: 연습곡 정확도 1차(Lemon 구조 바로잡음·annie.·YOU·Muse 보강, 01 문서 S105~S108), 튜토리얼 단계 상자 제거, 근거 꼬리표 작게, Rig 머리 한 줄 · 이전 v0.5.4: 튜토리얼 화면 다시 구성(무엇·왜 이름표 제거, 조작 그림 이름표·누를 곳 글자), 엔코더 ‹ Enter ›, 쪽 머리 안내 줄 줄임 · 이전 v0.5.3: GitHub Pages 바로 열기(루트 index.html), 기기 화면 CPU·STEREO? 제거, 튜토리얼 그림·구간 출처 접기 · 이전 v0.5.2: 후속 정리: 연주 화면 비율·가로 두 열·실기 화면식 풋스위치 줄, 하단 탭 막대·상단 막대, 세로 페달, 엔코더 글자 제거, 21 문서 7장 · v0.5.0 병행: 음원 분리 도구 tools/StemSplitter.ipynb 추가 · 이전 v0.5.1: 실제 Flex Prime 외관 기준 재디자인: 따뜻한 검정·샴페인 골드 강조색·크롬 풋스위치·줄무늬 LED 띠, 07 문서 6.5·21 문서 7장 · 이전 v0.5.0: 디자인 시스템 정리: 강조색 하나·보라 제거·글자 대비·크기 단계·단추 한 쌍·움직임, 21 문서 7장 · 이전 v0.4.2: 화면 재설계: 실기 사진 기준 가상 기기·디자인 감사·명사형 문구 · 이전 v0.4.1: 완성본 아님, GPT 심층 검토 C01~C24·D01~D08 반영: 기록 삭제·동시 기록·초기화 복원·전후 비교 조건, 가상 기기 초기값·저장·페달·스테레오·출력 수정, 화면 개편, 유리 효과 폐기, 목적별 홈, 기기 보기 3종(기기 전체·화면 확대·신호 흐름), 실습 스포트라이트, 풋스위치·TAIL 시간축, MIDI 실험, 매뉴얼 지도. 디자인 방향 사용자 확인 대기. 변경 내역은 26 문서)
- 휴대폰 매뉴얼: web/index.html, 홈·학습(처음 사용·튜토리얼·음색 레시피·이펙터 사전)·Rig(Scene 미리보기·비교·연습·페달·음량)·진단(결정 트리·기록·내보내기)·찾기(통합 검색·문서 뷰어), 사용법은 21 문서
- 데이터 원천: data/·rigs/ → tools/build.py가 문서 표·웹을 생성 (문서 안 GENERATED 구간은 직접 수정 금지)
- 기준 펌웨어: Flex Prime 5.2.0 (2026-10), THR-II 1.50 (확인된 최신)
- 실기 검증: **0건** (모든 설계는 HARDWARE TEST REQUIRED)

## 1. 사용자 장비

| 장비 | 확인된 내용 | 확인 필요 |
|---|---|---|
| 기타 | Cort MBC-1 초기형으로 추정: 브릿지 험버커 + 넥 싱글코일, 킬 버튼, 트레몰로 없음 [리뷰] | 실물 픽업 구성(넥이 싱글코일인지), 노브 구성 |
| 멀티이펙터 | HeadRush Flex Prime | 현재 펌웨어 (Global Settings > Info) |
| 앰프 | Yamaha THR-II 시리즈 | 기종 (05 문서 1.1 식별법), Wireless면 하부 원형 표식, 펌웨어 (본체 버튼 확인 우선, 업데이트만 PC: 06 문서) |
| 헤드폰 | Britz ANC1000XL3 | 3.5 mm 단자는 마이크 아이콘·USB-C는 USB Audio 표시 [사용자 S65] → 아날로그 유선 입력 미확인, E11 보류 |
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

## 3. 핵심 질문에 대한 현재 답 (v0.3.1)

| 질문 | 현재 답 | 문서 |
|---|---|---|
| 기타 음색 불만의 근본 원인 | 실측 전이라 원인 확률은 미정. 검사 순서는 ① 저음현 쪽 픽업 높이·넥 **싱글코일** 자력 간섭(검사가 쉬운 항목) ② 디지털 저역 누적 ③ THR·방 공진 ④ 현·데드 스폿 → 16개 실험으로 분리 | 04 |
| 기타 교체 없이 개선 | 픽업·폴피스 높이, 새 현, 앰프 앞 하이패스·벨 컷, 병렬 컴프, THR 위치·ROOM EQ | 04·10 |
| MBC-1 vs MBM-2 | 세부 비교는 사용자 요청으로 제외, 판단 기준: 셋업 후에도 넥 싱글코일 특성이 원인일 때만 교체 의미 | 04 6장 |
| Flex Prime 최대 활용 | Scene 결정성 규칙 + Switch-Doubling + Auto-Engage + 블록 프리셋 공용화 + Rig Tempo Fixed | 07·15·16 |
| THR-II 최적 연결 | 지금은 방식 A(PHONES → AUX, 스테레오), Global EQ가 필요하면 방식 B(케이블 구매) | 05 |
| 공간계·퍼즈·와미·와우·피치 통합 | Master Rig D: Scene 6개 + EXP A 와우 / EXP B 와미(Auto-Engage, 토 스위치 선택) | 14 |
| Muse 재현 수준 | 앰프는 VH4 미수록 → Herbert·NAM 근사(18 문서), Fuzz Factory·스튜디오 다중 마이크는 재현 한계, MotP 신스 아르페지오는 Hybrid Synth·Kill Seq로 근사 | 18·19·20 |
| 기타로 현악 흉내 | Lemon Bank B: Autoswell 바이올린 선율 + Hybrid Synth 현악 패드 + 홀 리버브 | 19 1.5 |
| PC 없이 AI Rig 적용 | 목표는 **Dropbox 바로 전송** (웹에서 .rig 생성 → 아이폰 Dropbox → 기기 Browse > Dropbox > Load). 지금은 .rig 형식이 공개되지 않아 웹 "기기 입력표"(옛 이름 기기로 보내기)의 한 화면 표로 입력 → 기기에서 만든 .rig 샘플 1개(Dropbox Export H-33 또는 PC USB Transfer 한 번)를 받으면 변환기 제작 | 21 5.1·22 3장 |
| 휴대폰만 보고 연주 | 웹 "연주 시작": 구간마다 누를 스위치(Bank 전환 포함 자동 계산)·코드·연주법·다음 구간, 블루투스 페이지 페달, 화면 켜짐 유지, 세트리스트 다음 곡 | 19·21 5.2 |
| 독립적 음색 설계 학습 | 7단계 과정 (입력 레벨 → EQ → 앰프·캐비닛 → 블록 순서 → Scene → 곡 분석·설계) | 23 4장 |
| 외장 MIDI 컨트롤러 | 지금은 불필요, 필요해지면 Morningstar MC3 (3.5 mm TRS MIDI 출력, Type A 일치는 실기 확인) | 17 5장 |

## 4. 문서 목록과 상태

| 파일 | 상태 | 비고 |
|---|---|---|
| README.md | 작성 | 사용법·빠른 시작 |
| 01_RESEARCH_SOURCES.md | 작성 (v0.8.0 개정) | 출처 S01~S162 + Hysteria H-S01~H-S28 (v0.3.1: Flex Prime 심층 조사·곡 구간·코드·크레딧·화면 디자인) |
| 02_CORT_MBC1_ANALYSIS.md | **제외** | 사용자 요청 (사양 심층 분석 불필요) |
| 03_MBC1_MBM2_COMPARISON.md | **제외** | 판단 기준만 04 6장 |
| 04_GUITAR_SETUP_AND_DIAGNOSTICS.md | 작성 (v0.3.0 개정) | 검사 순서 ≠ 원인 확률, E11 보류, E 표는 data/checks.json에서 생성 |
| 05_YAMAHA_THRII_MANUAL.md | 작성 (v0.3.1 개정) | 연결 A~D, 스피커 사양, 본체 조작·앰프 24종, 레벨·접지·켜는 순서 |
| 06_THRII_FIRMWARE_HISTORY.md | 작성 (v0.3.0 개정) | 안전 공지 적용 대상 정정, PC 없는 버전 확인, 공백 구간 있음 |
| 07_FLEX_PRIME_MANUAL.md | 작성 (v0.4.1 개정) | 1~11장 압축 참조(심층 조사 정정 A1~A6 반영, 6.3 익스프레션 모드·RANGE·MIDI Out 원문 보강, 6.5 가상 기기 대조 노트, 8장 외부 MIDI 값 규칙, 11.1 공식 문서끼리 어긋나는 곳) + 12장 튜토리얼 24개 (생성) |
| 08_FLEX_PRIME_FIRMWARE_HISTORY.md | 작성 (v0.3.1 개정) | 4.0.0~5.2.0, 1.1 운용 영향 표, 백업 범위 |
| 09_SIGNAL_CHAIN_ENGINEERING.md | 작성 (v0.3.1 개정) | 경로 5종·모노/스테레오·배치 원칙·Mix·전환 방법 비교, 출력별 다른 신호·분기 없는 병렬 |
| 10_GAIN_STAGING_AND_EQ.md | 작성 (v0.3.1 개정) | 미터 3곳, 음량 순서, Global EQ, NAM 보정 |
| 11_EFFECTS_ENCYCLOPEDIA.md | 작성 (자동 생성) | 이펙트 119개 + 파라미터별 내부 키·범위·단위·의미·반응, Flex 지원 별도 필드 (tools/build.py) |
| 12_AMP_AND_CAB_DATABASE.md | 작성 (자동 생성, v0.3.0 신규) | 앰프 101(HeadRush 53 + ReValver 48)·캐비닛 82·마이크 41·IR, 쓰는 Rig 슬롯, 수량 대조 |
| 13_CORE_RIG_LIBRARY.md | 작성 (v0.3.0 신규) | 범용 Rig CORE-ALT-LITE(On Press 3 Scene)·-6 상세 + 음색 레시피 40종(요약 서식) |
| 14_MASTER_RIG_DESIGN.md | 작성 (D 상세, A~C 초안) | |
| 15_SCENE_AND_FOOTSWITCH.md | 작성 (v0.3.1 개정) | 결정성 규칙 R1~R8, Bank B는 Hold 또는 MIDI만(정정), 7장 전환 끊김·저장 상태 |
| 16_EXPRESSION_PEDAL.md | 작성 (v0.3.1 개정) | 16종 + 0장 캘리브레이션 |
| 17_MIDI_AUTOMATION.md | 작성 | 공식 사양·설계 + 컨트롤러 조사(5장) |
| 18_NAM_CLONE_IR.md | 작성 (v0.3.1 개정) | NAM·Clone·IR·C-Verb 운용, 개수 한도·파일·백업 정정 |
| 19_SONG_TONE_LIBRARY.md | 작성 (v0.3.1 개정) | Lemon(현악 포함)·YOU·annie.·Assassin·Hysteria(5장, 이전 상세 문서 통합): 곡마다 구간·연주 표(생성), 세트리스트(생성) |
| 20_MAP_OF_THE_PROBLEMATIQUE.md | 작성 | 특별 보고서 + rigs/MOTP, 구간·연주 표(생성, 배치 [추론]) |
| 21_MOBILE_WORKFLOW.md | 작성 (v0.5.5 개정) | 여는 방법·오프라인·기록 백업·아이폰 기기 작업·기기 입력표·연주 화면·화면 디자인·가상 Flex Prime(8장: v0.4.1 화면 개편 8.0, 보기 3종, V01~V48 구현 상태·시험, UI-01~16 시험) |
| 22_RIG_FILE_SPECIFICATION.md | 작성 (v0.3.1 개정) | 완성 Rig 파일 미제공 (원본 없음): 경로 P1 입력표·P2 Dropbox 바로 전송(목표)·P3 Wi-Fi API |
| 23_PRACTICE_SYSTEM.md | 작성 | 루틴·곡별 기술·음색 설계 학습 |
| 24_TROUBLESHOOTING.md | 작성 (v0.3.1 개정) | 증상별 표 35개 P-ID (data/troubles.json에서 생성) |
| 25_VALIDATION_REPORT.md | 작성 | |
| 26_CHANGELOG.md | 작성 | |
| data/ | 작성 | 모델 380·블록 파라미터 136·MIDI CC 85 + songs(구간·세트리스트 포함)·presets·checks 78·troubles 35·tutorials·param_glossary·tones (단일 원천) |
| rigs/ | 작성 | 설계 JSON 10개 (곡 8 + CORE-ALT-LITE·-6), schema rigdesign/0.3 (Hysteria 설명은 19 문서 5장) |
| tools/ | 작성 | build.py 0.3.1(단일 빌드, 구간·세트리스트 생성·검사), validate_rigdesign.py 0.3.0, models_db.py(DB 재생성), StemSplitter.ipynb 0.4.0(음원 분리·채보 검사, Colab GPU) |
| tests/ | 작성 | run_tests.py(T1~T8, 검사기 입력 65개는 실행 때 임시 생성, 로그에 커밋·index.html sha256), test_web.py(Chromium·WebKit, W1~W14), results/latest.txt |
| web/ | 작성 (v0.4.2 재설계) | index.html (생성물) + template.html + app.js: 실기 사진 기준 가상 기기, 어두운 무대 팔레트, 장비·Rig 중심 홈, 가상 Flex Prime 보기 3종, 연주 화면·기기 입력표, 매뉴얼 지도, Apple SD Gothic Neo |
| sources/ | 작성 | 제3자 라이선스 고지 |
| presets/ · setlists/ · midi/ | 예정 | 원본 Rig 파일 확보 후 |

## 5. 다음 단계

| 버전 | 내용 |
|---|---|
| v0.3.x | 사용자 검토 의견, 실기 결과(웹에서 내보낸 JSON: H·E·S·X·N·M), 곡 청취로 구간 순서 확정(웹에서 고친 구간을 songs.json에 반영), 밴드 편곡 반영, .rig 샘플 1개 수령 |
| 다음 후보 | 디자인 방향 사용자 확인 → 확정 반영, .rig 샘플 구조 분석(생성기·Dropbox 전송은 분석 결과를 보고 판단), 실기 결과를 반영한 가상 기기 보정, MIDI Out·Scene Preset 칸 |
| 1.0.0 | 사용자 검토·실기 확인 후에만 |
