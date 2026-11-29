# 08_FLEX_PRIME_FIRMWARE_HISTORY — Flex Prime 펌웨어 이력

- 문서 버전: v0.2.0 (2026-11-28) — 백업 절차 정정, v0.3.0 개정 (펌웨어별 기능 게이팅 주석 — 모델·기능 최소 버전은 웹·검증 도구 I-FW에 반영)
- 근거: 공식 릴리스 노트 PDF 4.0.0 [S05], 4.1.0 [S04], 5.1.0 [S03], 5.2.0 [S02] (각 PDF에 이전 버전 내용 포함)
- 출시: Flex Prime는 2024년 11월 v4.0 업데이트와 함께 발표 [언론 S09] — 출고 시 펌웨어 버전 [확인불가]
- 사용자 기기 현재 버전: Global Settings > Info에서 확인 후 아래 표의 "현재 버전에서 가능?" 판단
- 웹 매뉴얼(v0.3.0): 홈에서 고른 설치 버전보다 높은 펌웨어가 필요한 튜토리얼·모델에 "이 기능 없음", 버전 미확인이면 "확인 후 사용"을 표시 — 최신 버전 전용 조작을 강제하지 않음

## 1. 버전별 변경

| 버전 | 공개 | 주요 변경 | 이 프로젝트 영향 |
|---|---|---|---|
| 4.0.0 | 2024-11 | HeadRush Remote(웹 편집), SuperClone + 공장 SuperClone 10종, Kill Seq·Splicer(Rhythmic), Spring Guru, Matched Cab IR 48개, Hybrid Synth·DB-33·Electric Piano 아르페지에이터, Pedal Clone 블록, Rig·블록 출력 미터, 분기 경로 5-3/3-3·7-2/2-3 추가, Advanced Edit 페이지(Input/Output Gain, Touch EQ), 전체 On Press 옵션, Hold Functions 할당, Switch Doubling·Path Switch 할당, A/B Mix 익스프레션, MOMNT, Cloud에서 Amp Clone 데모, Looper Unpeel·Threshold·Quantize | Scene·EQ 설계의 기반 기능 대부분 |
| 4.1.0 | 2025-07 | C-Verb·Multi Delay·Grain Delay, MIDI 명령(PC·CC·Note 최대 5개)과 프리셋, 외부 CC 제어 확대(Rig·Bank·Scene·모드 등), Amp Cloner 저역 개선, **모든 앰프에 Output Level**, 튜너 Range, 메트로놈 박자 0, Practice Tool 배치 개선, Remote에서 Tuner·Global Settings | Scene 음량 정합(Out Level), MIDI 자동화 |
| 4.1.1 | 미기재 | Bluetooth·Wi-Fi Reset 버튼, Bluetooth In Level, Looper·MIDI·Remote 버그 수정(Scene MIDI Out 복사 실패, MIDI 프리셋 15개 표시 제한 등), DB-33 Rotary 수정 | 블루투스 반주 음량 조절 |
| 5.0.0 | 미기재 | Drum Machine(16키트·134스타일), TIDAL 연동, ReValver 25 ON-1 Clean/Crunch/Lead, Jimmy OD·Palace OD, Up Tune, Drop Tune·Vocal Harmony 개선, Remote에서 Cloud, Remote PIN 인증, **Block Mix**, **Auto-Engage** 익스프레션 모드 | 병렬 처리, 와우·와미 자동 바이패스 |
| 5.0.1 | 미기재 | Drop Tune 클린 Rig 잡음 수정, Mode(Legacy/Refined) 추가 | 가상 다운튜닝 품질 |
| 5.1.0 | 2026-08 (판매사 기준 8월 1일 [S11]) | **NAM**(A2 Full/Lite 또는 A1 1개), TONE3000 연동, 90 ACM 900 앰프 + IR, Graphic Bass EQ, 컴프 Gain Reduction Meter, **Phase Invert**, BBD Delay Mode(CLASSIC/MOD), Remote로 Drum Machine, Clock·Timer·Stopwatch, Volume 0 %에서 튜너 | NAM 기반 Rig, 병렬 위상 보정 |
| 5.2.0 | 2026-10 | NAM A2 Full 2개 / Lite 4개, Stereo·Switch Doubling NAM, A2 보정 메타데이터, NAM 미리듣기 EQ 오류·A1 필터 오류·**NAM 포함 Scene/Rig 전환 시 지연·노이즈** 수정, USB Audio 노이즈 수정, NAM CPU 표시 수정 | 7장(07) NAM 설계, Scene 전환 안정성 |

## 2. 현재 버전별로 할 수 있는 것

| 기능 | 필요한 최소 버전 | 업데이트 전 대안 |
|---|---|---|
| HeadRush Remote, Switch Doubling, On Press, Advanced Edit EQ | 4.0.0 | — |
| 앰프 Out Level, MIDI OUT 명령, Scene CC(21~26) | 4.1.0 | 앰프 Master·Output Gain으로 대체 |
| Block Mix(병렬), Auto-Engage, Palace OD·Jimmy OD, Up Tune | 5.0.0 | 분기 경로로 병렬, Classic 모드 |
| Drop Tune Refined/Legacy 선택 | 5.0.1 | — |
| NAM·TONE3000, Phase Invert, BBD Mode | 5.1.0 | 내장 모델 |
| NAM 2개·NAM Switch Doubling·보정 메타데이터 | 5.2.0 | NAM 1개 + 내장 앰프 |

## 3. 업데이트 절차 요약 [공식 S02]

1. 백업: 메뉴 > USB Transfer → HeadRush 드라이브의 파일을 컴퓨터로 복사 (매뉴얼: 폴더·zip 단위 전송 불가 → 파일 단위로, 컴퓨터 쪽 폴더 구조는 기기와 같게) → 꺼내기 → Sync
2. Wi-Fi: Global Settings > Wi-Fi 연결 → 메뉴 > Firmware Update → Via Wi-Fi
3. USB: 업데이터(Windows 10 / macOS 11 이상) 내려받기 → USB-B 연결 → 기기 메뉴 > Firmware Update(화면에 Cancel / Via USB / Via Wi-Fi) → 종료·업데이트 안내에 YES → 재시작 후 화면 아래에 "Update" 표시 → 컴퓨터에서 업데이터 실행 → Update HeadRush Flex Prime → Done
4. 완료 후 Global Settings > Info에서 버전 확인

- PC가 없을 때: Wi-Fi 업데이트는 가능, 단 업데이트 전 백업은 USB Transfer(컴퓨터) 또는 Cloud 업로드(Rig·Clone, 5.1.0부터 NAM도 공유 가능 [공식 S03])로 → 블록 프리셋·IR·Setlist 백업은 컴퓨터 필요 [공식 기반 추론]
