# 22_RIG_FILE_SPECIFICATION — Rig 파일 구조·전송 경로 조사

- 문서 버전: v0.1.0 (2026-11-28), v0.3.0 개정 (4.1 원본 샘플 세트 TST-00~10, 4.2 PC 없는 경로 구분 — 설계 JSON 형식은 README 6장)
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
| 같은 Rig의 블록 프리셋 2~3개 | USB Transfer | 프리셋 참조 방식 확인 (시작점 — 완료 기준은 4.1 샘플 세트) |
| Setlist 1개 | USB Transfer | Setlist 구조 |
| 기기 펌웨어 버전 | Global Settings > Info | 버전 호환성 기록 |
| (선택) Dropbox 폴더 구조 사진 | File Browser 화면 | 가져오기 경로 |

## 4.1 한 변수씩 바꾼 원본 샘플 세트 (포맷 규명 완료 기준, v0.3.0 R24)

- 원본 1개 + 프리셋 2~3개는 **시작점**일 뿐 포맷 규명 완료 기준으로는 부족 → 아래 샘플을 한 번에 하나의 변수만 바꿔 만들고 각각 저장·내보냄
- 이름 규칙: `TST-00-EMPTY`, `TST-01-ONEBLOCK` … (실제 곡 Rig와 섞이지 않게 TST 접두어), 만들기 전 전체 백업(USB Transfer로 Rig·Setlist·Preset 폴더의 파일 복사)

| 샘플 | 바꾸는 것 하나 | 알아낼 것 |
|---|---|---|
| TST-00-EMPTY | 새 Rig 저장 (블록 없음) | 파일 머리·기본 필드 |
| TST-01-ONEBLOCK | Gray Comp 1개 추가 | 블록 표현, 슬롯 번호 |
| TST-02-VALUE | TST-01에서 Sustain 40 → 41 | 파라미터 값 저장 형식 (내부 값 / 화면 값) |
| TST-03-ORDER | 블록 2개 순서 바꿈 | 슬롯·순서 표현 |
| TST-04-SCENE | Scene 1개 추가 (On/Off/No Change 각각 포함) | Scene·No Change 표현 |
| TST-05-DOUBLING | 앰프 X2 Switch-Doubling, B 모델 지정 | A/B 모델·마이크 저장 |
| TST-06-EXP | 익스프레션 할당 전/후, 모드 변경 | 페달 할당·Range·모드 |
| TST-07-PRESET | 같은 Rig에서 블록 프리셋 불러온 뒤 저장 | 프리셋 참조인지 값 복사인지 |
| TST-08-SETLIST | Setlist 1개에 TST Rig 2개 + [Empty] | Setlist가 Rig를 가리키는 방식 |
| TST-09-IR / NAM | IR 또는 NAM 블록 추가 | 의존 파일 참조 방식, 파일 누락 시 동작 |
| TST-10-TEMPO | Rig Tempo Current ↔ Fixed 120 | Hardware Assign 필드 |

- 비교 방법: 두 파일을 바이트·텍스트로 비교해 바뀐 부분만 기록 (어느 필드가 무엇인지 추정은 [추론]으로 표기)
- round-trip: 분석으로 만든 생성기 결과를 다른 이름(TST-RT-xx)으로 가져와 기기 화면 값이 같은지 확인 → 같을 때만 HARDWARE VERIFIED
- 펌웨어별 호환: 샘플마다 기기 펌웨어 버전을 파일명 옆에 기록, 업데이트 후 같은 파일을 다시 불러와 비교
- 의존 파일 누락 처리: IR·NAM 파일을 지운 상태로 Rig를 불러와 오류 표시·대체 동작 기록
- **임의 포맷으로 .rig를 만들지 않음** — 샘플 분석 전에는 생성기를 쓰지 않음

## 4.2 PC 없는 경로 구분

| 경로 | 지금 가능 | 파일을 꺼낼 수 있나 |
|---|---|---|
| 기기 화면 직접 입력 (P1) | 가능 | 아니오 |
| HeadRush Remote (iPhone Safari) | 동작 [실기확인 H-18] | 아니오 — 편집 화면일 뿐, 파일 내보내기와 다름 |
| Dropbox 가져오기 | Wi-Fi·계정 필요 | 기기 → Dropbox 내보내기 기능은 매뉴얼에서 확인 못 함 [확인불가] |
| HeadRush Cloud 업로드 | Wi-Fi·계정 필요 | 업로드한 Rig 파일을 내려받을 수 있는지 [실기확인] |
| USB Transfer | PC 필요 | 예 [공식 S01 4.15.1] |

## 5. 파일 의존성 주의

- NAM·IR·Clone 파일은 Rig와 별도 파일 → USB Transfer·Dropbox로 Rig만 옮기면 소리가 달라질 수 있음 [추론], Rig 파일 안에 포함되는지 [실기확인]
- Cloud는 5.1.0부터 NAM을 Rig에 포함해 공유 가능 [공식 S03] → Cloud 경로는 NAM 누락 위험이 상대적으로 낮음 [추론]
- TONE3000 캡처는 제작자 배포 조건이 있으므로 저장소에 올리지 않고 이름·링크만 기록 [커뮤니티 S14 관행 참고]
