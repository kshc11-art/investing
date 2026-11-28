# 22_RIG_FILE_SPECIFICATION — Rig 파일 구조·전송 경로 조사

- 문서 버전: v0.1.0 (2026-11-28)
- 결론: **실제 Flex Prime에서 내보낸 원본 .rig 파일이 아직 없어 완성 Rig 파일은 만들지 않음**
- 대신 이 저장소의 `rigs/*.rigdesign.json`(설계 파일)과 `tools/validate_rigdesign.py`(정적 검증)를 먼저 구축

## 1. 공식으로 확인된 파일 경로

| 경로 | 가져오기(기기로) | 내보내기(기기에서) | PC 필요 | 근거 |
|---|---|---|---|---|
| USB Transfer | Rig·Setlist·Block Preset·Loop·Clone·IR 복사 후 꺼내기 → Sync, NAM 파일(5.1.0~) | 같은 방식으로 컴퓨터에 복사 | 필요 | [공식 S01·S03] |
| Dropbox (File Browser) | Rig·Clone·IR·곡을 연결된 Dropbox에서 불러오기, NAM 파일(5.1.0~) | 기재 없음 | 불필요 (iPhone 파일 앱·Dropbox 앱) | [공식 S01·S03], 내보내기 [확인불가] |
| HeadRush Cloud | Rig·Clone·NAM(5.1.0~) 다운로드 | Rig·Clone 업로드(백업·공유), NAM은 단독 파일 또는 Rig에 포함해 공유(5.1.0~) | 불필요 (기기 Wi-Fi) | [공식 S01·S03] |
| Cloud 웹에서 외부 파일 직접 업로드 | 기재 없음 | — | — | [확인불가] |
| Remote Editor (브라우저) | Rig·Setlist 편집·저장 | 파일 다운로드 기능 기재 없음 | 불필요 — 단 매뉴얼 권장은 컴퓨터·7" 이상 태블릿 [공식 S01], iPhone Safari로 쓸 수 있는지 [실기확인] | [공식 S01] |
| 다른 HeadRush 기기 Rig | Pedalboard·Gigboard·MX5·Core·Prime Rig를 14블록 구조로 변환 | — | 경로에 따라 | [공식 S06] |

- USB Transfer 제약: 폴더·zip 전송 불가, 지원하지 않는 파일은 무시, 기기와 같은 폴더 구조 유지 권장 [공식]
- 가져오기와 내보내기를 혼동하지 않을 것: Dropbox는 공식 문서상 **가져오기만** 확인됨

## 2. 커뮤니티 자료에서 본 파일 구조 (Flex Prime 5.2와 일치 여부 미확인)

| 항목 | 관찰 내용 | 출처 |
|---|---|---|
| 블록 프리셋(.block) | 바깥 JSON의 `content`에 문자열로 된 JSON이 들어 있음 → 안쪽에 `data.{모델명}.childorder`(파라미터 순서), `children.{파라미터}.{type,value}`, `info.version`("1.0.9", 구형 기기) | [커뮤니티 S13, MPL-2.0] |
| Rig 템플릿(.rig) | `FootSwitch` 아래 `Scene1Slot5Preset`, `SceneNumberOfStates5`, `State2Scene5…` 같은 키 → Scene별 슬롯 프리셋·2-State 정보 저장 구조로 보임 | [커뮤니티 S13] |
| 로컬 API | Core/Prime: `http://headrushcore.local/api/v1`, 블록 경로 `/Evil/Engine/Patch/{블록}`, 136개 블록의 파라미터 키·범위·옵션 | [커뮤니티 S12, MIT] |
| Flex Prime 호스트 이름 | `headrushflexprime.local` (Remote Editor 주소) | [공식 S01] |

- 이 저장소는 S12의 파라미터 목록을 `data/block_params_community.json`으로 가공해 사용 (MIT 라이선스 표기 포함)
- S13은 MPL-2.0 파일이라 저장소에 복사하지 않고 구조만 인용

## 3. AI 설계 Rig를 기기에 넣는 경로 (단계별)

| 단계 | 방법 | 현재 가능 여부 |
|---|---|---|
| P1 (지금) | 이 저장소 설계서(19 문서 + rigdesign.json) → 기기 화면에서 직접 입력 → 저장 (iPhone Safari Remote Editor는 화면 크기 권장 미달, 동작 [실기확인]) | 가능 (수동 입력) |
| P2 (원본 파일 1개 확보 후) | 직접 만든 Rig 1개 + 블록 프리셋 몇 개를 USB Transfer로 내보냄 → 구조 분석 → Python 생성기 0.1.0(rigdesign.json → .rig) → **Dropbox로 가져오기**(PC 없이) 또는 USB Transfer | 원본 파일 필요 |
| P3 (실험) | `headrushflexprime.local`에 Core와 같은 `/api/v1`이 있는지 확인 → 있으면 브라우저 페이지·스크립트로 블록 값 자동 입력 후 기기에서 저장 | PC 브라우저 개발자 도구로 확인 필요 [실기확인] |

- 권장 순서 [추론]: P1로 HYSTERIA 또는 LEMON 하나를 만들어 소리 확인 → 그 Rig를 USB Transfer로 내보내기(PC 1회) → P2 진행
- P2 생성기 요구사항 (지시서 반영): 원본 파일 보존, 스키마 검증, 모델 존재 검증, 의존 파일(NAM·IR·Clone) 검증, 백업, 오류 복구

## 4. 사용자에게 받을 자료 (P2 시작 조건)

| 자료 | 방법 | 용도 |
|---|---|---|
| 직접 만든 Rig 1개 (.rig) | USB Transfer로 복사 | 구조·Scene·Hardware Assign 저장 방식 분석 |
| 같은 Rig의 블록 프리셋 2~3개 | USB Transfer | 프리셋 참조 방식 확인 |
| Setlist 1개 | USB Transfer | Setlist 구조 |
| 기기 펌웨어 버전 | Global Settings > Info | 버전 호환성 기록 |
| (선택) Dropbox 폴더 구조 사진 | File Browser 화면 | 가져오기 경로 |

## 5. 파일 의존성 주의

- NAM·IR·Clone 파일은 Rig와 별도 파일 → USB Transfer·Dropbox로 Rig만 옮기면 소리가 달라질 수 있음 [추론], Rig 파일 안에 포함되는지 [실기확인]
- Cloud는 5.1.0부터 NAM을 Rig에 포함해 공유 가능 [공식 S03] → Cloud 경로는 NAM 누락 위험이 상대적으로 낮음 [추론]
- TONE3000 캡처는 제작자 배포 조건이 있으므로 저장소에 올리지 않고 이름·링크만 기록 [커뮤니티 S14 관행 참고]
