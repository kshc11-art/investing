# 18_NAM_CLONE_IR — 외부 음색 파일 운용 (NAM·Clone·IR·C-Verb)

- 문서 버전: v0.2.0 (2026-11-28), v0.3.0 개정 (학습 구분 주석, 실험 표 N은 data/checks.json에서 생성)
- 기준: Flex Prime 펌웨어 5.2.0, 매뉴얼 4.4.2·4.17 [공식 S01], 펌웨어 노트 [공식 S02·S03·S04]
- 기본 사양 요약은 07 문서 7장, 이 문서는 "언제·어떻게 쓰나" 중심
- 학습 순서 (v0.3.0): NAM·Clone은 기본 학습과 분리 (웹 배우기 > 고급 A04) — 곡별 Rig 실기 확인이 끝난 뒤 시작
  - 캡처에 캐비닛 포함 여부는 캡처마다 다름 → 파일 설명 확인, 포함이면 Cab 블록 생략 [추론]
  - 내려받기: 기기 Wi-Fi로 TONE3000·HeadRush Cloud (PC 불필요) [공식 S03], 기기에 저장한 뒤 Wi-Fi 없이 쓰는 데 문제가 없는지 [실기확인]

## 1. 네 가지 외부 음색 파일

| 종류 | 무엇을 담나 | 구하는 곳 | 기기에 넣는 길 | 주요 제약 | 근거 |
|---|---|---|---|---|---|
| NAM 캡처 | 실제 앰프·페달·신호 체인을 머신러닝으로 복제한 파일 | TONE3000 (HeadRush Cloud 안), 제3자 | Cloud(단독·Rig 포함), USB Transfer, Dropbox (5.1.0~) | Rig당 A2 Full 2개 / A2 Lite 4개 / A1 1개, NAM이 있는 Rig는 Rig 전환 때 잔향 끊김 | [공식 S01·S02·S03] — 개수 S02, 잔향 S01, 전송 경로 S03 |
| HeadRush Clone | 내 앰프·드라이브 페달 소리를 캡처한 HeadRush 형식 | HeadRush Cloud, 직접 제작 | Cloud, USB Transfer, Dropbox | 직접 만들려면 컴퓨터용 Amp Cloner (SuperClone 조립 포함) | [공식 S01·S04] |
| 캐비닛 IR | 스피커 캐비닛 응답 (.wav) | 내장 300개 이상, 제3자 | USB Transfer, Dropbox | IR 2048(최고 품질) / IR 1024(DSP 절약) | [공식 S01] |
| C-Verb IR | 공간 잔향 응답 (.wav·.aif·.opus) | 내장 50개 이상, 제3자 | USB Transfer, Dropbox | Rig당 1개, 최대 10초, 길수록 CPU 증가, 다채널은 앞 2채널만 | [공식 S01] |

## 2. NAM 블록

| 항목 | 내용 | FW | 근거 |
|---|---|---|---|
| 파라미터 | Model, Input·Output −20~+20 dB, Calibrate Input, Output Mode(Raw/Calibrated/Normalize), Gate·Gate Threshold −100~0 dB, EQ(Bass·Middle·Treble 0~10), Mode(Full/Lite, A2만) | 5.1.0 / 보정 5.2.0 | [공식 S01·S02] |
| 개수 | A2 Full 2개 또는 A2 Lite 4개 또는 A1 1개 (Rig당) | 5.2.0 | [공식 S02] |
| 자동 Lite | 캡처 3개 이상이거나, NAM 블록 2개 앞에 스테레오 이펙트가 있으면 A2가 Lite로 바뀜 | 5.2.0 | [공식 S01: 매뉴얼 4.4.2] |
| Rig 전환 | NAM이 있는 Rig는 Rig 전환 때 잔향이 이어지지 않음 → 곡 안 음색 변화는 같은 Rig의 Switch Doubling으로 | 5.1.0 | [공식 S01: 매뉴얼 Tip] |
| TONE3000 | 메뉴 > HeadRush Cloud > 오른쪽 아래 아이콘 → QR 로그인 → 검색·미리듣기·다운로드 | 5.1.0 | [공식 S01] |

### 2.1 프로젝트 운용 규칙 [추론]

- NAM은 **앰프(+캐비닛) 캡처 1개 + 필요하면 Switch Doubling 1개**까지 → A2 Full 2개 한도 안에서 운용
- 캡처 앞에 스테레오 이펙트(Stereo Doubler·스테레오 코러스 등)를 두지 않음 → 자동 Lite 전환 방지
- 캡처마다 음량이 다름 → Output Mode = Normalize로 시작, Rig 간 음량은 Rig Vol로 맞춤 (19 문서 S-08)
- 6번 줄 부밍(04 문서)이 캡처에서 더 커지면: NAM EQ Bass를 먼저 낮추고, 그래도 크면 앞단 PRE-LOW 주파수를 올림 (75 → 90 Hz)
- 앰프만 캡처한 파일(캐비닛 없음)인지, 앰프 + 캐비닛 캡처인지 다운로드 설명에서 확인 → 앰프만이면 뒤에 Cab 또는 IR 블록 필요

### 2.2 곡별 활용 후보

| 곡 | 내장 모델의 한계 | NAM으로 보완 | 주의 |
|---|---|---|---|
| Hysteria·Assassin | Diezel VH4 모델 없음 (Herbert 계열로 대체 중) | TONE3000에서 VH4 캡처 검색 → 변형 Rig「HYSTERIA-NAM」 | 잔향 끊김 → 곡 사이 Rig 전환 위치에 주의 |
| Map of the Problematique | 신스 소리는 NAM 대상이 아님 | 퍼즈 + 앰프 체인 캡처 정도 | Hybrid Synth와 CPU 합산 확인 |
| Lemon·annie. | 클린 앰프 모델로 충분 | 필요성 낮음 | — |

- TONE3000 캡처는 만든 사람의 배포 조건을 따름 → 저장소에는 파일을 올리지 않고 이름·링크만 기록 (22 문서 5장) [커뮤니티 S14 관행]

## 3. HeadRush Clone

| 항목 | 내용 | 근거 |
|---|---|---|
| 정의 | 내 앰프나 드라이브·퍼즈 페달을 캡처해 Flex Prime 안에서 쓰는 음색 | [공식 S01] |
| 블록 설정 | Clone File 선택, 톤 스택 조절, Amp & Cab 클론은 Cab On/Off로 내장 캐비닛·IR과 교체 가능 | [공식 S01] |
| Pedal Clone 블록 | 블록 목록에 따로 분류 (4.0.0) | [공식 S04] |
| SuperClone | 게인을 달리해 찍은 여러 클론을 합쳐 게인 조절이 실제 기기처럼 반응, 공장 SuperClone 10개 (4.0.0) | [공식 S04] |
| 만드는 법 | 컴퓨터용 Amp Cloner (SuperClone 조립도 이 프로그램) → **PC 필요** | [공식 S04] |
| Flex Prime 기기 단독 캡처 | 매뉴얼에 절차 없음 | [확인불가] |

- 이 프로젝트에서는 직접 소유한 앰프·페달이 THR-II뿐이라 클론 제작 우선순위 낮음 [추론]

## 4. 캐비닛 IR

| 항목 | 내용 | 근거 |
|---|---|---|
| 블록 | Cab/IR 분류의 IR (2048 Samples) / IR (1024 Samples) | [공식 S01] |
| 품질 차이 | 1024는 잘라 낸 IR → 덜 무거워 블록을 더 넣을 수 있음 | [공식 S01] |
| 조절 | Gain, HiCut, Lo-Cut, Mix | [공식 S01] |
| 내장 | 300개 이상 + Matched Cab 48개 (4.0.0, 앰프 모델별 짝 IR) + 5.0.0·5.1.0 추가 파일 (25 ON-1, 90 ACM 900 등) | [공식 S01·S03·S04] |
| Switch Doubling | IR도 A/B 전환 가능 | [공식 S01] |

- CPU가 모자란 Rig(LEMON 14블록 등)는 Cab 모델 대신 IR 1024를 시험 [추론, CPU 차이 실기확인]

## 5. C-Verb (컨볼루션 리버브)

- Rig당 1개, 최대 10초 IR, IR이 길수록 CPU 증가, 조절: High Pass·Low Pass·Wet·Tails [공식 S01]
- LEMON 현악 홀을 Eleven Reverb 대신 C-Verb 홀 IR로 바꾸는 실험 가능 → 짧은 IR(2~3초)부터 [추론]

## 6. 파일 관리

| 항목 | 규칙 [추론] |
|---|---|
| 이름 | `곡_용도_출처` (예: `HYSTERIA_VH4_T3K.nam`) |
| 백업 | Cloud 업로드(Rig·Clone·NAM) + PC가 생기면 USB Transfer로 파일 복사 (폴더·zip 단위 전송은 안 됨, 파일 단위로 [공식 S01: 매뉴얼 4.15.1]) |
| 기록 | 저장소 `sources/`에 파일 이름·출처 링크·라이선스만 적고 파일 자체는 올리지 않음 |
| Rig와 같이 옮기기 | USB Transfer·Dropbox로 Rig만 옮기면 NAM·IR·Clone이 빠질 수 있음 → 의존 파일 목록을 Rig 설계 파일 note에 기록 (22 문서 5장) |

## 7. 검증 항목

<!-- BEGIN GENERATED checks:N -->
- 원천: `data/checks.json` 그룹 N — 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 상태 |
|---|---|---|
| N-01 | A2 Full 2개 Rig의 CPU, Lite 자동 전환 조건 재현 | HARDWARE TEST REQUIRED |
| N-02 | NAM Rig 전환 때 잔향 끊김 정도 (곡 사이 허용 여부) | HARDWARE TEST REQUIRED |
| N-03 | Dropbox로 가져온 Rig에 NAM이 같이 들어오는지 | HARDWARE TEST REQUIRED |
| N-04 | IR 1024와 2048의 CPU·소리 차이 | HARDWARE TEST REQUIRED |
| N-05 | Calibrate Input이 켜지는 캡처(보정 메타데이터 포함) 찾기 | HARDWARE TEST REQUIRED |
<!-- END GENERATED checks:N -->
