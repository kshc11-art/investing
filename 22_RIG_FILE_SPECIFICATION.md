# 22_RIG_FILE_SPECIFICATION: Rig 파일 구조·전송 경로 조사

- 문서 버전: v0.1.0 (2026-11-28), v0.23.0 개정 (2026-12-10, 3.2장 Scene 판: 기기 API Scene 키 [S166], Scene 보기·부르기·켬/끔·앰프 A/B, 하나 더 자동화는 H-41 뒤, 6.5장 이어받음), v0.22.1 개정 (2026-12-10, 6.1장 rigpatch `side`), v0.22.0 개정 (2026-12-09, 3.2장 새 이름으로 저장·복사본 이름 입력, 실기 Rig 목록 모양, 저장은 TST Rig에 덮어씀), v0.21.5 개정 (2026-12-09, 2.2장 Scene 더블링 A/B를 파일에), v0.21.4 개정 (2026-12-08, 6.5장 리모컨에 넘길 요구: Scene 단위 조작), v0.21.0 개정 (2026-12-08, 6장 원곡 비교 결과를 Rig에 넣는 형식: rigpatch/0.1, TST 사본, 음색 지문, 리앰핑), v0.20.2 개정 (2026-12-08, 3.2장 첫 실기: JSON 주소에서 뜸, Safari ≡ 메뉴, Slt 키는 블록 공통), v0.20.1 개정 (2026-12-08, 3.2장 리모컨 다듬기·JSON 주소·HTTPS 우선), v0.20.0 개정 (2026-12-08, 3.2장 첫 판: 아이리모컨, 3.1장 점검 은퇴), v0.18.0 개정 (2026-12-07, 4.1장 실기 결과: 웹 .rig가 기기에서 열림, 2.2장 앰프 Gain → GainA), v0.17.1 개정 (2026-12-07, 3.1장 점검 보강: 이미 열린 연결·단계 표시·가벼운 페이지, 3.2장 리모컨 설계), v0.17.0 개정 (2026-12-07, 3.1장 Wi-Fi 점검 책갈피), v0.16.0 개정 (2026-12-07, 2.2장 웹 생성기 규칙, TST-RT-02, 스위치 6개 정정), v0.15.8 개정 (2026-12-07, 2.1장 Prime .rig 실제 구조, TST-RT-01), v0.3.0 개정 (4.1 원본 샘플 세트 TST-00~10, 4.2 PC 없는 경로 구분, 설계 JSON 형식은 README 6장), v0.3.1 개정 (2026-11-29, 심층 조사: Cloud 공개(A3)·Core/Prime 호환(A4)·Gigboard 키 순서(A6) 정정, USB-A·백업 범위·파일 위치, Wi-Fi API 커뮤니티 도구, Dropbox 전송 목표 경로, TST-11·12) · v0.36.0 개정 (2027-01-02, 3.2장 시작값)
- 결론: **실제 Flex Prime에서 내보낸 원본 .rig 파일이 아직 없어 완성 Rig 파일은 만들지 않음**
- 대신 이 저장소의 `rigs/*.rigdesign.json`(설계 파일)과 `tools/validate_rigdesign.py`(정적 검증)를 먼저 구축
- v0.15.8 개정 (2026-12-07): HeadRush **Prime**에서 만든 공개 .rig 2개 [S163]로 형식을 풀었음 → 2.1장. Flex Prime이 같은 파일을 Dropbox로 받는지는 기기 시험 1번(TST-RT-01)으로 확인
- v0.16.0 개정 (2026-12-07): 웹 매뉴얼이 rigdesign(저장소 Rig 10개와 AI가 쓴 설계)을 .rig로 저장함 → 2.2장
- v0.18.0 개정 (2026-12-07): 웹이 만든 .rig가 Dropbox로 기기에서 열림 [실기확인 사용자, LEMON-DT, 1번 블록 Drop Tune 보임] → 4.1장. 값·Scene 대조는 아직 · YOU에서 클린·리드가 비슷하다는 보고로 앰프 Gain이 파일에 빠진 것을 찾아 `GainA`로 넣음 (2.2장, 원인이라는 것은 [추론])

## 1. 공식으로 확인된 파일 경로

| 경로 | 가져오기(기기로) | 내보내기(기기에서) | PC 필요 | 근거 |
|---|---|---|---|---|
| USB Transfer | Rig·Setlist·Block Preset·Loop·Clone·IR·Practice Tool 곡·잠금 화면 그림(LockScreenLogo) 복사 후 꺼내기 → Sync, NAM 파일(5.1.0~) | 같은 방식으로 컴퓨터에 복사: **기기 파일 전체에 닿는 유일한 길** | 필요 (Windows 10 / macOS 11 이상, USB 2.0 [공식 S02]) | [공식 S01·S03] |
| Dropbox (File Browser) | Rig·Clone·IR·곡을 연결된 Dropbox에서 불러오기, NAM 파일(5.1.0~): 복원은 한 파일씩(지원팀 답변 전언 [사용자 S80]) | 매뉴얼 기재 없음, 지원팀 답변 전언은 "기기 → Dropbox 저장 불가" → Export 버튼 유무 H-33 | 불필요 (iPhone 파일 앱·Dropbox 앱) | [공식 S01·S03·S68], [사용자 S80] |
| HeadRush Cloud | Rig·Clone·NAM(5.1.0~) 다운로드, My Content에서 내가 올린 것 다시 받기 | Rig·Clone 업로드: **올리는 즉시 커뮤니티에 공개**(비공개 옵션 미확인) → 비공개 백업이 아님, NAM은 단독 파일 또는 Rig에 포함해 공유(5.1.0~) | 불필요 (기기 Wi-Fi) | [공식 S01·S03·S68] (v0.3.1 정정) |
| Cloud 웹에서 외부 파일 직접 업로드 | 기재 없음 | — | — | [확인불가] |
| Remote Editor (브라우저) | 새 Rig 만들기(Create new rig)·불러오기·저장, 블록 순서·설정·프리셋, Hardware Assign, Setlist, Cloud, Global Settings, 드럼머신(5.1.0) | 파일 가져오기·내보내기 기능 기재 없음 | 불필요: 단 매뉴얼 권장은 7" 이상 컴퓨터·태블릿, 휴대폰은 권장 목록에 없음 [공식 S01 4.22·리뷰 S78], iPhone Safari 동작 H-18 | [공식 S01] |
| 다른 HeadRush 기기 Rig | Core·Prime Rig는 그대로 불러옴(보컬 경로·블록만 빠짐), Pedalboard·Gigboard·MX5 Rig는 14블록 구조로 변환(풋스위치 할당이 바뀔 수 있음 [공식 S69]), Prime·Core 클론 호환 | Flex Prime에서 저장한 Rig는 구형 기기로 되돌릴 수 없음 | 경로에 따라 | [공식 S06·S69] (v0.3.1 정정) |
| USB 메모리 | 불가: USB-A 단자 없음 (매뉴얼 4.8·4.14의 USB-A 문장은 다른 기종 문구로 판단) | 불가 | — | [공식 S06·S01 5.1] + [추론] |

- USB Transfer 제약: 폴더·zip 전송 불가, 지원하지 않는 파일은 무시, 기기와 같은 폴더 구조 유지 권장, 변경은 즉시 반영·취소 불가, 끝나면 꺼내기(eject) 후 기기에서 Sync, 꺼내지 않으면 파일 손상 가능 [공식 S01 4.15.1]
- 가져오기와 내보내기를 혼동하지 않을 것: Dropbox는 공식 문서상 **가져오기만** 확인됨
- 백업의 실제 [공식 + 추론]: 단일 백업 파일·"전체 백업" 기능은 없음, 펌웨어 노트의 업데이트 전 백업 목록(rig·setlist·model preset·clone·loop·IR)에 **NAM이 빠져 있음** → NAM 파일도 직접 복사 [공식 S02], Global Settings·Global EQ를 파일로 백업하는 방법은 문서에 없음, 공장 Rig는 40개, 저장 용량·최대 Rig 수·이름 글자 수는 미공개(Remaining Storage 미터만)
- 공장 초기화(FS2+FS3를 누른 채 전원)는 Loop·Rig·Setlist·IR·Clone·프리셋·설정을 모두 지우고 Cloud·Dropbox에서 로그아웃 [공식 S06] → 초기화·캘리브레이션(인코더 + FS2) 전에 백업
- 파일 위치 (알려진 것): IR = `Impulse Responses > User`(WAV·AIFF, 최대 192 kHz·32-bit [공식 S06]) / Loop = `/LOOPS/`(WAV·MP3) / 드럼 킷 = `/Drum Machine/Kits`(Activations) / 잠금 화면 그림 = 루트 `LockScreenLogo`(png·bmp·jpg·jpeg, 800×400 권장) [공식 S01] / Rig = `Rigs`(.rig) [커뮤니티 S89, Core·Prime] / Amp Clone = `Amp Clones > User`(.ac) [판매처 S85] / SuperClone = .sc [공식 S05] / NAM = .nam(JSON [S76]), TONE3000에서 받은 파일은 Flex Prime에서 `Neural Amp Modeler/Tone 3000` [커뮤니티 S88] / Setlist·Block 폴더 이름은 원본 확보 후 기록

## 2. 커뮤니티 자료에서 본 파일 구조 (Flex Prime 5.2와 일치 여부 미확인)

| 항목 | 관찰 내용 | 출처 |
|---|---|---|
| 블록 프리셋(.block, Gigboard) | 바깥 JSON의 `content`에 문자열로 된 JSON이 들어 있음 → 안쪽에 `data.{모델명}.childorder`(파라미터 순서), `children.{파라미터}.{type,value}`, `info.version` "1.0.9" | [커뮤니티 S13, MPL-2.0: **Gigboard 전용**] |
| Rig(.rig, Gigboard) | 한 줄 평문 JSON(압축·base64·체크섬 없음), 바깥 키 `author`·`color`·`content`·`created_at`·`id`(UUID)·`order`·`prog_num`·`readonly` → `content` 안에 `FootSwitch`·`Pedal1`·`Pedal2`(각 `{data, info}`), Rig의 `info.version` "2.0.3"(블록 프리셋 "1.0.9"와 다름), `Chain`(`Routing` "S"/"SPS-1"/"PS-1", `Tails`, `ModuleType1`~`ModuleType11`, 빈 칸 "Empty Slot"), `Rig`(`PresetName`·`Tempo`·`TempoFromMaster`·`ExtAmp`·`RigCurPedalAB`) / Scene 키는 **풋스위치 번호가 앞**: `Scene5Slot1Preset`~`Scene8Slot11Preset`(슬롯 상태 0 = No Change, 1 = On, 2 = Off), `State2Scene5Slot1Preset`, `SceneNumberOfStates5`, `ModeNew5`(FS5~8) / IR은 파일을 넣지 않고 `"[directory](폴더)[name](파일)"` 문자열로 참조 / `.setlist` = `rig_names`·`rigs`(Rig id 목록)·`version` "1.0.0", 세트리스트 이름은 파일 이름 | [커뮤니티 S13], v0.3.1 정정: 이전 판의 `Scene1Slot5Preset`은 순서가 틀림 |
| 로컬 API (Core_750, 앱 5.0.1에서 관찰) | `http://headrushcore.local/api/v1`, REST `GET /subtree`·`GET|PUT /object-properties`·`POST /object-method`·`POST /api/auth`, WebSocket, 블록 경로 `/Evil/Engine/Patch/{블록}`, 신호 체인 `/Evil/Engine/Patch/Chain`의 `ModuleType1~14` = `/Evil/API/Blocks.ModuleTypes`의 **정수 인덱스**, 풋스위치 키 `ModeNewN`(0 = Toggle, 1 = Hold, 2 = Scene)·`SceneNumberOfStatesN`·`State2SceneN_SLOT_Mode`, 메서드 `makeNewRig`·`saveRigAs`·`setModuleTypeInternal`·`createNewSceneState`, IR·클론·C-Verb는 `IR`/`IRName`·`LoadedClone`/`CloneName`·`ReverbFile` 문자열 키, 136개 블록 파라미터 (NAM 블록 없음) | [커뮤니티 S12, MIT] |
| 로컬 API (Flex Prime 5.1.0·5.2.0에서 확인) | 같은 반사(reflection) 프로토콜 `/api/v1/subtree`·`object-meta`·`object-properties`(GET/PUT, JSON 속성 맵)·`object-method`(`{"arguments": [...]}`), 5.2에서 `/Evil/Engine/Patch/Neural_Amp_Modeler_2` 추가, `number` 형식 값은 **정규화된 값(0~1)** 으로 보냄(화면 % 나 dB를 그대로 보내면 안 됨), 모듈 번호는 실시간 표에서 조회, 쓰기 뒤에는 결과를 다시 읽어 확인, 브라우저 판은 모의 동작이고 실제 기기 통신은 네이티브 앱(Tauri)이 맡음 | [커뮤니티 S88, MIT] |
| HeadRush Rig Builder | 무료 데스크톱 도구(macOS 14+·Windows 10/11·Linux, 라이선스 미표기): 기기 호스트명으로 접속해 블록을 하나씩 조립 → **새 프리셋으로 저장한 뒤 모든 파라미터를 다시 읽어 확인**, 저장 안 된 편집이 있으면 보내지 않음, 기기 웹 에디터를 닫아야 함(동시 연결 1개), AI 백엔드 필요, 0.9.7(2026-10)에서 펌웨어 5.2·NAM 2개 인식, 주로 Core에서 시험, 개발자는 "API에 인증 없음"이라고 씀 | [커뮤니티 S81] |
| Flex Prime 호스트 이름 | `headrushflexprime.local` (Remote Editor 주소) | [공식 S01] |

- 해석 (v0.15.8에 2.1장으로 확인): Gigboard 파일의 풋스위치 키와 Core API 키가 거의 같음 → Prime 계열 `.rig`도 같은 내부 객체 트리를 평문 JSON으로 저장함. 슬롯 수는 14, 모듈은 문자열, 버전 필드는 다름. "rigsmith는 바이너리로 봄"이라고 적었던 이전 판의 짐작은 틀림
- Rig Builder 0.9.7의 "예전에 가져온 Rig의 노브 값을 잘못된 곡선으로 읽었을 수 있다"는 경고 [커뮤니티 S81]는 API의 0~1 값 이야기: **파일은 화면 값 그대로**라 TST-02의 내부 값/화면 값 문제는 파일 경로에서는 생기지 않음 (2.1장)

## 2.1 Prime .rig 실제 구조 (v0.15.8, 공개 샘플 2개로 확인)

- 자료: HeadRush Prime용 무료 팩의 .rig 2개 [S163] (사용자 업로드, 배포 조건 표기 없음 → 파일은 저장소에 넣지 않고 구조만 기록), `info.version` "8.0.2", 팩 안내문은 "펌웨어 4.1 필요"
- 이 장의 내용은 Prime 파일 기준 [실측]. Flex Prime에 맞는지는 [공식 S06·S69] "Prime Rig는 그대로 불러옴" · v0.18.0: 웹이 이 형식으로 만든 파일이 Flex Prime에서 열림 [실기확인 사용자], 값 대응은 HARDWARE TEST REQUIRED (4.1)

| 층 | 실제 모습 | 생성기에서 할 일 |
|---|---|---|
| 파일 | 한 줄 평문 JSON(UTF-8, 압축·체크섬·서명 없음), 바깥 키 `author`·`color`(정수)·`content`·`id`(UUID)·`order`·`prog_num`(-1)·`readonly` (Gigboard와 달리 `created_at` 없음) | 새 Rig마다 새 UUID |
| `content` | 문자열로 된 JSON: `FootSwitch`·`Pedal1`·`Pedal2`(각 `{data, info}`)·`data.Patch`·`info.version` | 문자열로 한 번 더 감쌈 |
| 저장 방식 | 키는 가나다(ABC) 정렬, 구분자 공백 없음 → 파이썬 `json.dumps(…, separators=(',',':'), sort_keys=True)`로 두 파일 모두 **바이트까지 똑같이** 다시 만들어짐 | 같은 방식으로 저장 |
| 노드 | `{"childorder":[화면 순서], "children":{…}, "type":"Node"}`: 순서는 `childorder`가 정함 | 순서는 childorder로 |
| 값 형식 (`type`) | 0 = 숫자 `value` (**화면 단위 그대로**: dB·Hz·ms·0~100, float32 반올림 흔적 예 -47.20000076293945) · 1 = 켜짐/꺼짐 `state` · 4 = 선택지 `string`(**선택지 이름 글자**, 예 `"Type":"Boost"`, `"Mode":"Studio"`) · 8 = 글자 `string` · 10 = 정수 `value` · 24 = 압축 이진 `state` | 화면 값 그대로 기록, 범위 검사 |
| `Patch.Chain` | `Routing`("S" 등)·`Tails`·`DoubleSwitch`·`ModuleType1`~`ModuleType14`(블록 이름 글자, 빈칸 "Empty Slot")·`Para1Level`·`Para2Level`·`Para1Pan`·`Para2Pan`·`ParaDelay`·`ParaXFade` | rigdesign의 slot 1~14 |
| `Patch.Rig` | `PresetName`(Rig 이름)·`Tempo`·`TempoFromMaster`·`MIDIOut`·`RigCurPedalAB` | 이름·템포 |
| `Patch.Input`·`Output`·`Mix` | 입력 게이트(`GateThresh` dB·`GateRelease`)·`InputGain`·`PPT…`(피치 추적) / `RigVolume`(dB)·`RigWidth` / 병렬 믹스 | 기본값 유지 |
| 블록 노드 | 이름이 블록 이름(같은 블록 두 번째는 `"Amp Clone 2"`·`"Eleven Reverb 2"`), 자기 파라미터 + 공통 `PresetName`·`On`·`Colour`·`PreGain`·`PostGain`·`SltEQOn`·`SltEQHP`·`SltEQLP`·`SltEQF`·`SltEQG`·`SltEQQ`·`SltMix`, X2 블록은 `PresetName2`·`Doubling`·`DoubleMode`·`Width`·`Balance`와 B쪽 `…2` 값 | S12 목록 + 공통 키 |
| 파일 참조 | 클론 `LoadedClone` "Amp Clones/User/{폴더}/{이름}.ac" + `CloneName` · IR `IR` "Impulse Responses/User/{폴더}/{이름}.wav" + `IRName` (공장 클론은 "Amp Clones/{팩 폴더}/…", 비면 "NO FILES") | 파일 이름·폴더 안내 (5장) |
| `FootSwitch` | 스위치 1~6마다 (샘플 2개 모두 6개: 1~3 Toggle, 4~6 Scene 'CLEAN·RYTHM·LEAD') `ModuleN`·`OperationN`·`ModeNewN`("Toggle"·"Scene")·`SceneNumberOfStatesN`(1·2)·`SceneN`/`State2SceneN`(이진)·`MacroColourN`·`UserFootSwitchTextN`(스위치 글자, 예 "CLEAN")·`SceneNSlot1Preset`~`Slot14Preset`("No Preset" = 블록 프리셋 안 바꿈)·`SceneDoubleSwitchN`·`ScenePathSwitchN`("No Change")·`SceneMIDIOutN`, 그 밖 `LastScene`·`LastSceneState`·색 키 (스위치마다 43키 + 공통 8키) | Flex Prime은 FS1~3 × Bank A/B = 6칸 → A1~A3 = 1~3번, B1~B3 = 4~6번 [추론 → v0.18.0 YOU의 B1(4번)이 Bank B 첫 스위치에 옴, 실기확인 사용자] |
| Scene 이진 (type 24) | base64 → 앞 4바이트 = 풀었을 때 길이(빅엔디언) + zlib (Qt qCompress 형식) → 504바이트 = **슬롯 14개 × 36바이트**: 4바이트 상태(리틀엔디언 정수 **0 = No Change, 1 = On, 2 = Off**) + 블록 이름 32바이트(0으로 채움) | rigdesign scenes의 O/X → 1/2 |
| `Pedal1`·`Pedal2` | `Module1~4`·`Param1~4`·`Min1~4`·`Max1~4`(0~100)·`AutoEngageMode`("TOE UP")·`AutoEngageDelay`·`PedalMode`("Classic", Pedal1만) | rigdesign expression |

- Scene 해석 확인: 샘플의 'CLEAN' Scene은 클린 클론 = 1·하이게인 클론 = 2, 'LEAD'는 하이게인 클론·오버드라이브 = 1 → 상태 값의 뜻이 Gigboard 자료 [S13]와 같음
- 파라미터 이름 대조: 샘플의 블록 13종이 S12 목록(`data/block_params_community.json`, Core API)과 이름이 모두 같음. S12에만 있는 것은 기기 실행 중 값(`In-Bus`, `…_Synced`)뿐, 파일에만 있는 것은 공통 키와 `PresetName2` → **S12의 136블록으로 나머지 블록 노드도 만들 수 있음** [추론], S12 최소·최대도 화면 단위라 파일 값과 범위가 맞음
- 이 저장소 설계 파일 10개와 대조: 블록 119개 중 114개·파라미터 324개 중 323개가 S12 이름과 바로 맞음. 남은 것은 이름 차이 `Hybrid Synth`(S12 `Hybrid`)·`Autoswell`(S12 `Auto Swell`)과 `BBD Delay.Mode` 선택지 1건
- 아직 모르는 것: 샘플 이름이 모두 영문이라 한글 Rig 이름을 `\uXXXX`로 적는지 UTF-8 그대로 적는지, Flex Prime 5.2가 저장하는 `info.version`·새 키(NAM 블록 2개, Drop Tune `Legacy` 등 Prime 샘플에 없는 블록), 값을 빼면 기기가 기본값으로 채우는지, 같은 `id`·`order`를 받으면 덮어쓰는지, 박자 맞춤 값(`Delay_Synced` 등: 샘플은 Sync Off라 키가 없음)을 어떻게 적는지
- 도구 신뢰도 [추론]: RushLink(Flex Prime 5.2.0 실기 기록, MIT) ≥ guitar-modeler-mcp(왕복 시험 있음, Gigboard 전용) > toolkit(Core 실측) > Rig Builder(소스·라이선스 미공개), MIT는 표기를 유지하면 재사용, MPL은 구조만 참고, 라이선스가 없는 도구는 사용만
- 이 저장소는 S12의 파라미터 목록을 `data/block_params_community.json`으로 가공해 사용 (MIT 라이선스 표기 포함)
- S13은 MPL-2.0 파일이라 저장소에 복사하지 않고 구조만 인용

## 2.2 웹 생성기 규칙 (v0.16.0)

- 어디서: Rig › 기기로 보내기 › 파일로 보내기 (저장소 Rig 10개), Rig 목록 › AI 톤 (AI가 쓴 설계를 붙여 넣은 것). 같은 함수(`rigPlan`, web/app.js)가 2.1장 형식으로 한 줄 JSON을 만들고, 화면에 **파일로 못 만듦**(오류) · **기기에서 직접 넣을 것** · **추정으로 넣은 것** 세 목록을 보여 줌
- 모든 규칙은 2.1장 샘플에서 끌어낸 [추론] · v0.18.0: 만든 파일이 기기에서 열리고 블록 순서·Scene 자리·스위치 글자·켜짐이 맞음 [실기확인 사용자, 4.1] · 값과 '빠진 키 = 기본값' 규칙은 아직 HARDWARE TEST REQUIRED

| 항목 | 규칙 | 근거 |
|---|---|---|
| 값 | 설계에 적힌 값만 기록, 나머지 키는 빼서 기기 기본값에 맡김 | [추론] 기기가 빠진 키를 기본값으로 채운다고 가정 (TST-RT-02 ②) |
| 값 형식 | 숫자 = type 0 화면 단위, 켜짐/꺼짐 = type 1 (선택지 2개짜리는 0번 = false, 예 `CabOff` On/Off), 선택지 = type 4 선택지 이름, 글자 = type 8 | 2.1장 표 |
| 범위·이름 검사 | 블록 이름·키·선택지·범위를 S12 목록과 대조. 범위 밖·없는 선택지는 오류(파일 안 만듦). S12에 없는 키는 저장소 설계면 "직접 넣을 것"(Prime 5.x 키일 수 있음), AI 설계면 오류 · v0.23.1 (GPT 검토 V01·V02): AI 설계는 목록에 없는 블록·키·프리셋·모델·설정 이름도 오류, 넣을 블록이 없으면 파일 안 만듦, Scene이 없거나 savedScene이 없으면 오류, 모든 설계에서 tempo.mode(Current·Fixed)·control·Scene마다 모든 칸 적기(`-` 허용)·페달 모드·대상 개수(넘으면 오류, 예전에는 말없이 잘라냄)·Off Pos 검사, 오류는 한 번에 모두 보임 · v0.23.2 (GPT 검토 v0.2.0 V03·V04): AI 설계는 Scene으로 켜고 끄는 블록(control scene)의 `-`가 오류(검사기 E-R2와 같음), manual·auto-engage 블록의 `-`는 통과 · 저장소 설계는 손으로 고칠 목록 · `params`·`advanced`가 객체가 아니거나 `settings`가 목록이 아니면 AI 설계는 오류(예전에는 말없이 빼고 파일을 만듦) | S12는 Core에서 뽑은 목록 · 검사기 코드(E-TEMPO-MODE·E-CONTROL·E-R2·E-R3·E-SCENE-KEY·E-EXP)와 맞춤 |
| 블록 | slot 1~14 → `ModuleType1~14`, 같은 블록 두 번째는 "이름 2", S12에 없는 블록(NAM 등)은 빈칸 + "직접 넣을 것" | 2.1장 블록 노드 |
| 경로 | Straight(한 줄)만. 다른 경로는 오류 | 병렬 키(`Para…`)는 기본값만 확인 |
| Scene | 이름 "A1~A3 …" → 스위치 1~3, "B1~B3 …" → 4~6, O = 1(On) · X = 2(Off) · - = 0(No Change), 스위치 글자는 이름 뒤쪽 영문 대문자 16자, 안 쓰는 스위치는 Toggle | 2.1장 Scene 이진, [추론] 뱅크 배치 |
| 블록 켜짐 | 저장 Scene(`savedScene`)의 O/X를 따름. '-'와 Auto-Engage 블록은 꺼진 채 저장 (추정 목록에 표시) | [추론] |
| Rig 이름 | 영문·숫자·기호 24자까지, 한글은 지우고 비면 "AI TONE" | 한글 저장 방식 미확인 (2.1장) |
| Advanced Gain | `OutputGain_dB` → `PostGain`, `InputGain_dB` → `PreGain` | [추론] 공통 키 이름 |
| 앰프 Gain | 설계의 `Gain` 설정(키 미확인) → `GainA`, Switch 더블링 B쪽 → `GainA2` (Amp·ReValver Amp), 추정 목록에 "앰프 화면에서 게인 노브(모델에 따라 Volume 등)가 설계 값인지 확인" (B쪽은 앰프를 B로 바꿔서). 숫자가 아니거나 범위 밖이면, 또는 설계가 `GainA`를 직접 적었으면 그 값이 이기고 Gain 설정은 "직접 넣을 것" | [추론] S12의 게인 키 · v0.17.x까지는 파일에서 빠져 기기 자체 게인으로 남음. 사용자가 YOU에서 클린·리드가 비슷하다고 보고 (2026-12-07), 그 원인이라는 것은 [추론] |
| B쪽 설정 | Switch 더블링 블록의 B쪽 설정은 `…2` 키로 (설계가 `Bass`로 적든 `Bass2`로 적든), 더블링이 아니면 "직접 넣을 것" | 2.1장 X2 블록 · v0.17.x까지는 `Bass2`처럼 적은 HYSTERIA B쪽 4개가 "직접 넣을 것"으로 빠졌음 |
| 입력 | `Input Gain` → `InputGain`, `Gate Thrsh` → `GateThresh`, 나머지 입출력 값은 "직접 넣을 것" | [추론] |
| 페달 | A = `Pedal1`, B = `Pedal2`, 대상 4개까지 Min/Max = heel/toe %, Off Pos → `AutoEngageMode` 대문자, 모드 → `PedalMode` | [추론] 샘플은 "TOE UP"·"Classic"만 |
| 박자 | `Delay_Synced` 등은 선택지 이름(예 "1/8")으로 기록 | [추론] 샘플에 없음 (2.1장) |
| Scene 더블링 (v0.21.5) | Scene의 doubling A/B → `SceneDoubleSwitchN` 선택지 이름 "A"/"B" (없으면 "No Change"), 추정 목록에 기기 확인 방법 | [추론] 샘플은 "No Change"만, Scene Editor 표시가 A / B / No Change [공식 S01 4.6.2] · GPT 검토 지적 |
| 직접 넣을 것 | 경로 전환, 키가 미확인인 설정(`key` 없음, 앰프 Gain 빼고), S12에 없는 블록 | 형식 미확인 |
| 바깥 | 새 UUID, `color` 4, `order` 0, `prog_num` -1, `author` "", `info.version` "8.0.2" | 2.1장 샘플 |
| 저장 | 휴대폰: 파일로 저장(다운로드) 또는 공유 → Dropbox 앱 → 기기 Browse › Dropbox › Load | 3장 P2 |

- AI 톤 흐름: 원하는 소리 → **요청문 복사**(규칙 + 예시 JSON + S12 블록 목록, 보컬·클론·IR 제외, 약 3만 4천 자) → AI 전달 → 답(설명 섞여도 됨)을 붙여넣거나 JSON 파일 고르기 → **검사하고 저장**: 오류가 있으면 저장하지 않고 "AI에게 다시 보낼 글"을 만들어 줌, 통과하면 이 브라우저(localStorage `flexrig.aitones`)에 저장하고 .rig 저장 화면으로 감
- 시험: W32 (tests/test_web.py)가 저장소 Rig 10개의 .rig를 내려받아 2.1장 방식으로 풀고 키 정렬·스위치 6개 × 43키·Scene 상태·블록 켜짐을 설계와 대조

## 3. AI 설계 Rig를 기기에 넣는 경로 (단계별)

| 단계 | 방법 | 현재 가능 여부 |
|---|---|---|
| P1 (임시) | 웹 매뉴얼 Rig > 기기로 보내기 > 입력표(슬롯 순서대로 블록·모델·값, Scene On/Off, 스위치·페달·템포·저장) → 기기 화면에서 직접 입력 → 저장 | 가능 (수동 입력: 형식이 풀릴 때까지만) |
| **P2 (목표: Dropbox 바로 전송)** | 원본 샘플(4.1) 분석 → 생성기(rigdesign.json → .rig) → 웹 매뉴얼에서 **.rig 파일로 저장 → 아이폰 Dropbox 폴더 → 기기 File Browser > Dropbox > Load → Save**: 사용자가 값을 하나하나 넣지 않음 | v0.15.8: Prime 공개 샘플로 형식 풀림(2.1장) · v0.16.0: 웹에서 .rig 저장 가능(2.2장) → v0.18.0: 기기에서 열림 확인 (4.1), 블록 값 대조 전까지 입력표(P1)도 함께 씀 |
| P3 (대안: Wi-Fi API) | Flex Prime 5.2.0에서 확인된 반사 API(S88)로 기기에 Rig를 조립시키고 **기기가 저장**: 파일 형식을 몰라도 되고 펌웨어 호환 위험이 작음. 브라우저는 다른 출처(아티팩트)에서 기기 API를 부를 수 없으므로 아이폰에서는 기기 편집기 페이지(같은 출처)에서 도우미를 실행하는 방식만 가능성이 있음 [추론] | v0.17.0: 읽기 전용 점검 책갈피(3.1장, H-16) → 결과로 2단계 리모컨 화면 설계 · 쓰기는 백업 뒤 TST 이름의 새 Rig로만 |

- 권장 순서 [추론]: H-33(Dropbox Export 버튼) 확인 → 있으면 아이폰만으로 TST 샘플을 꺼내 Claude에게 전달 / 없으면 PC로 한 번 USB Transfer → P2 생성기 → 이후 모든 Rig는 Dropbox 전송
- 형식이 바이너리이거나 풀리지 않으면 P3(Wi-Fi API)로 전환: rigdesign.json은 모듈 이름·파라미터·IR/NAM/클론 파일 이름과 폴더를 담아 두 경로 모두에 쓸 수 있게 유지 [추론]
- P2 생성기 요구사항 (지시서 반영): 원본 파일 보존, 스키마 검증, 모델 존재 검증, 의존 파일(NAM·IR·Clone) 검증, 백업, 오류 복구

## 3.1 Wi-Fi 점검 책갈피 (P3 1단계, v0.17.0~v0.19.0, v0.20.0에서 은퇴)

- 한 일: 공식 편집기 위에 읽기 전용 판을 띄워 편집기 요청·인증·경로·속도를 기록, 결과 JSON을 대화로 (책갈피 `web/flexrig-probe.js`, 시험 W33) · 내용은 git 기록 v0.17.0~v0.19.0
- 은퇴 이유: 사용자가 책갈피 만들기부터 8단계 기록까지 "다 어려웠음" (2026-12-08), PC와 기기를 함께 쓸 수 없는 환경 → 점검 없이 공개 문서의 API 설명(headrush-mcp `docs/api.md` [S166], Flex Prime 5.2 관찰)으로 리모컨을 바로 만듦 (3.2장 첫 판)
- 남은 것: 웹 매뉴얼과 기기 주소가 달라(https → http, CORS 없음) 기기 주소의 페이지 안에서 돌아야 한다는 결론, 책갈피 글자 규칙(ASCII, %·# 이스케이프, `tools/build.py` `bookmarklet()`)

## 3.2 Wi-Fi 리모컨 설계 (P3 2단계, 설계안: 방향 승인 2026-12-07, Fable 검토 2회 반영)

### 첫 판 (v0.20.0, 2026-12-08): 아이리모컨

- 사용자: 점검 절차가 너무 어려움, PC 없이 "아이폰 위주로" → 점검 결과를 기다리지 않고 공개 API 문서로 만들고 첫 실기(H-16)로 맞춤
- 전달: `web/flexrig.user.js` 한 파일 (ES5, 의존성 없음) · 사파리 확장 **Userscripts**가 `http://headrushflexprime.local/*`에서 자동 실행 (설치 링크 = GitHub Pages의 그 파일, 업데이트는 `flexrig.meta.js`의 `@version` [S169]) · 대안: 같은 파일을 불러오는 짧은 책갈피 (긴 책갈피 없음) · 웹 Rig › **리모컨**(`#remote`)이 설정 안내
- 뜨는 곳: 가벼운 주소 `http://headrushflexprime.local/api/v1`에서 바로 판 · 공식 편집기(`/`)에서는 오른쪽 아래 '리모컨' 단추만 (편집기를 가리지 않음) · 매일 쓰기는 Safari 즐겨찾기 (홈 화면 웹 앱에서는 확장이 돌지 않음 [추론])
- 기기 API [S166, Flex Prime 5.2.0.2a405ee 관찰; S167·S168 보조]

| 항목 | 내용 |
|---|---|
| 주소 | `GET`·`PUT /api/v1/object-properties<경로>` (PUT 본문 = 속성 JSON), `GET /api/v1/object-meta<경로>`, `POST /api/v1/object-method<경로>/<메서드>` 본문 `{"arguments":[...]}` → `{"methodReturnValue":...}` · 인증 없음(기본), 401 = Authorize with PIN 켜짐, 403 = HeadRush Remote 꺼짐, 504 = 메서드 인자 틀림, 404 = 객체 없음 · CORS 없음 |
| 객체 | `/Evil/Gui`(`DeviceName`·`AppVersion`), `/Evil/API/Rigs`(`loadedName`·`dirty`·Rig 목록), `/Evil/API/Blocks`(`ModuleTypes`), `/Evil/Engine/Patch/Chain`(`ModuleType1~14` = ModuleTypes 번호), 블록 `/Evil/Engine/Patch/<이름, 공백은 _>` (같은 블록 두 번째는 `<이름> 2`, 2.1장 [추론]) |
| 값 | 숫자는 0~1 · 곡선 `x-options.normalizeAlgo`: 없음/0 직선 `min+(max-min)v`, 5 제곱 `min+(max-min)v²`, 6 지수 `min·(max/min)^v`, 10 리버브 시간 `(0.45+v)/(1-v)` (0.99 넘으면 무한) · `x-options.grid` = 화면 단위 한 단계 · 선택지는 `x-options.strings` 번호(정규화 안 함) · 켜짐/꺼짐은 true/false |
| 주의 | 블록을 넣은 직후 값이 기본값으로 바뀔 수 있음 → 잠시 뒤 다시 읽음 · `dirty`는 일부만 잡음 · `loadRigConfirm`은 저장 안 한 변경을 말없이 버릴 수 있음 · `ReValver Amp 2`·`C-Verb 2`는 객체가 없음(404), 넣으면 소리 엔진이 멈춘 사례(Core) |

- 리모컨이 하는 일: Rig 이름·기기 이름·응답 시간 · 14칸 (빈 칸 `+`) · 블록 값(곡선을 알면 기기 단위, 모르면 위치 %) + 한글 뜻(param_glossary) · 켜짐/꺼짐 · 슬라이더·−/+ 한 단계(grid)·숫자 입력 · 모델(Type 목록) · 빈 칸에 블록 넣기(A~Z 목록·찾기)·빼기 · 저장
- 안전 규칙 (W36이 확인)
  - 쓰기는 지금 Rig 이름이 `TST-`로 시작할 때만 (화면·API 감싸개·메서드 허용 목록 세 곳) · 곡 Rig에서는 '복사본 만들기': 이름 입력(겹치지 않는 `TST-<이름>`이 채워져 있음, 이미 있으면 -2, -3… · v0.22.0부터 이름을 바꿀 수 있음: `TST-`를 붙이고 뒤는 ASCII 20자, 목록에 있는 이름은 대소문자 무시하고 막음) → `saveRigAs [이름, -1]` → 다시 읽어 `loadedName`이 글자 하나까지 같을 때만 풀림 · Rig 목록을 못 읽으면 복사도 막음
  - 메서드는 `saveRigAs`(새 TST 이름, -1)·`saveRig []`(TST Rig, 확인 뒤)만 (v0.26.0부터 `loadRigConfirm`은 아래 '리모컨 기기 앱' 소절의 조건에서) · Rig 불러오기·새 Rig·지우기·이름 바꾸기·Scene·설정·클라우드는 부르지 않음 · `Patch/Rig`(이름) 쓰기 금지 · 체인 쓰기는 칸 1~14 하나와 알려진 블록 번호 하나만 (v0.27.0 사이에 넣기·같은 블록 하나 더도 한 칸씩, 쓰기마다 Rig·체인 다시 읽기)
  - 쓰기는 지금 Rig를 읽어 확인한 뒤에만: v0.23.1부터 누름·선택·블록 넣기/빼기·Scene·저장은 쓰기마다 바로 앞에서 Rig를 다시 읽음, 슬라이더를 끄는 동안만 2초 창 (값마다 읽으면 1초에 10번 넘게 Rig 목록 전체를 받음) · 읽기가 실패하거나 늦게 온 옛 응답이면 쓰기 멈춤, 다음 다시 읽기가 성공할 때까지 · 저장은 보내는 값과 다른 쓰기(선택·블록·Scene)가 다 끝난 뒤, 그사이 값 바꾸기는 막음 · 한계: 기기 API에 'Rig가 같을 때만 쓰기'가 없어 [S166], 읽은 뒤 쓰기 사이에 기기나 공식 편집기에서 Rig를 바꾸면 막지 못함 (같은 시간에 두 곳에서 고치지 않기) · v0.23.2 (GPT 검토 v0.2.0 R04): 기다리는 값은 넣은 Rig 것, 다시 읽은 Rig가 다르면 보내지 않고 '다른 Rig라 안 보냄' · 닫기·블록 넣기/빼기 전에 기다리는 값은 버림(블록 넣기/빼기는 '기다리던 값 안 보냄') · 같은 Rig를 다시 읽으면 기다리는 값은 보내고 행은 기기 값으로 · 저장은 닫기 뒤에도 이미 보낸 값의 응답을 기다림 · 기기에서 Rig를 바꿨으면 멈추고, 보내지 못한 값은 버리고, 화면을 다시 읽음 · 404 블록은 체인을 다시 읽은 뒤에도 같은 칸에 있을 때만 넣기 목록에서 뺌 · 요청은 8초에 끊음 · 값은 키마다 요청 하나만, 가장 새 값이 이김(80 ms 간격), 손을 떼면 기기 값을 다시 읽고 늦게 온 옛 응답은 버림 · 화면으로 돌아오면, **다시 읽기** 단추로 다시 읽음 (WebSocket 안 씀)
  - 요청은 같은 주소의 `/api/v1/`만 · 전역 이름 하나(`__flexrigRemote`), 화면은 shadow DOM
- v0.20.1 다듬기 (검토 작은 지적, W36이 확인)
  - 기기가 거절한 값·모델은 기기 값을 다시 읽어 표시 · 저장은 보내는 중인 값이 다 나간 뒤(최대 10초, '저장 중' 표시), 그사이 다른 TST Rig로 바뀌었으면 저장 안 함 · 체인 다시 읽기가 실패하면 'DSP 부족' 대신 실패 문구
  - 블록 목록(`ModuleTypes`)을 못 읽으면 칸을 `#번호`로만 보이고 열지·쓰지 않음 · 목록에 빈 칸 이름이 없으면 빼기 못 함을 알림
  - 판 안의 키 입력은 밑 페이지(공식 편집기 단축키)로 가지 않음 · 확장이 다른 실행 환경이라 전역 이름이 안 보여도 판은 하나 (있는 판을 엶)
  - 숫자 입력이 범위 밖이면(grid 반 칸 넘게) 범위를 알리고 보내지 않음 · 블록 이름의 `?` `#`은 주소에서 `%3F` `%23`으로
  - 지금 Rig가 목록에 없으면 '저장 안 한 새 Rig'로 알림 · 판을 닫아도 리모컨이 더한 viewport는 남김 (WebKit은 되돌려도 배율이 그대로)
- 주소와 Safari [v0.20.1 조사]
  - JSON 주소(`/api/v1`)에서 도는지: Userscripts는 모든 주소에 문서 종류 검사 없이 들어가고, WebKit은 JSON을 `<pre>`가 든 글자 문서로 그림 → 돌 것 [S171 추론] · Safari 확장 층은 비공개 → H-16에서 확인, 안 뜨면 공식 편집기(`/`)의 리모컨 단추 → v0.20.2 실기에서 뜸 (아래)
  - iOS 18.2 이후 Safari는 https를 먼저 시도하고 실패하면 http로 [S170] · `.local`도 예외가 아님 [S170 추론] → 안내 주소는 `http://`로 시작, 처음 몇 초 걸릴 수 있음 · 기기가 https로 답하는 경우를 위해 `@match`에 https도 넣음 (그때 API도 같은 주소라 그대로 됨 [추론])
  - IP 주소로 열면 `@match`(이름 주소만)에 안 걸림 → 책갈피로
  - 앱 안 창·홈 화면 웹 앱에서 Safari로 넘기기 (실기 2026-12-15): `x-safari-http://기기 주소`는 "주소가 유효하지 않기 때문에 Safari가 해당 페이지를 열 수 없습니다" → v0.26.0부터 `x-safari-https://`로 매뉴얼을 Safari에서 다시 연 뒤 기기 주소로 넘김 (아래 소절)
- 첫 실기 (v0.20.2, 2026-12-08, 아이폰 Safari + Userscripts, 기기 이름 `HeadRush Flex Prime_0000`) [실기확인 사용자 화면]
  - 설치: 이 Safari에는 가가(AA) 단추가 없고 주소창 왼쪽 **≡** 단추가 그 자리 · ≡ → 확장 프로그램 관리 → Userscripts 켜기 · 설치 링크(글자 화면)에서 ≡ → Userscripts → 설치 → 목록에 `Flex Rig Remote` · 확장이 꺼져 있으면 ≡ 메뉴에 Userscripts 항목이 없고 공식 편집기에 리모컨 단추도 없음
  - `/api/v1`은 기기가 `404` JSON `{"desc":"Not found","reason":"Not Found","status":404}`로 답함 (모의 기기는 v0.20.1까지 200) → 그 글자 화면 위에 리모컨이 뜸: S171 추론이 맞음 · 공식 편집기(`/`)는 열림
  - 읽기: Rig 이름(Hot Fuzz Pie)·기기 이름·응답 16 ms·칸(빈 칸, AIR Filter, Tri Fuzz, 빈 칸…)·Tri Fuzz Sustain 60·한글 뜻 · 곡 Rig 잠금 문구와 '블록 넣기는 TST 복사본에서'
  - 블록 키 목록 맨 앞에 `SltPhase`·`SltPhaseR`(켜짐/꺼짐)이 옴 → Advanced Block Edit 공통 설정(Phase Invert, 5.1.0 [공식 S03])으로 보고 `Slt…`·`PreGain`·`PostGain`을 판 아래 '블록 공통'으로, 한글 뜻은 param_glossary [키 대응 추론]
  - 복사본·값·켜기·넣기/빼기·저장: 사용자 "잘된다" (항목별 결과 전) → Scene·풋스위치 영향, 다시 불러와 남는지는 H-16에 남김
- 실기 둘째 날 (v0.22.0, 2026-12-08~09) [실기확인 사용자]
  - 리모컨 **저장**(`saveRig []`)은 동작하고 지금 열린 TST Rig 파일에 덮어씀 (새 파일 없음) · 사용자: "저장 되는데 기존 파일에 덧씌어지는듯" → 판을 남기는 **새 이름으로 저장**을 더함 (사용자 선택: 새 이름, 이름은 바꿀 수 있게)
  - `/Evil/API/Rigs` 실제 모양: `RigNames`·`AllRigNames`(이름순 글자 배열, 같은 내용), 같은 순서의 `RigIds`·`AllRigIds`(UUID 글자)·`RigColors`·`AllRigColors`·`RigSrIds`, `loadedName`, `loadedID`(UUID 글자, 숫자 아님), `loadedColor`, `dirty`, `product`(`HG12`), `availableProgMIDICC`, `has…` 설정값 · 복사본 3개(TST-Classic 90 Lead·TST-Squeaky MS-30 Clean·TST-Vibrato Surf Vibes)는 원본과 ID가 다르고 원본은 목록에 그대로, `loadedID`는 열린 복사본의 ID → 저장이 원본이 아닌 복사본에 간다는 근거 · 원본 내용이 그대로인지는 기기에서 불러와 볼 것 (H-16)
  - 모의 기기를 이 모양으로도 시험 (W36: 이름 배열 앞에 색 번호·ID 배열이 와도 `loadedName`이 든 배열을 찾음)
- 새 이름으로 저장 (v0.22.0): TST Rig에서 상태 줄 아래 '저장: 이 Rig에 덮어씀 · **새 이름으로 저장**' → 이름 입력(`TST-<이름>-2`가 채워져 있음, 끝의 -숫자는 떼고 다음 번호) → 보내는 값이 다 나간 뒤 지금 Rig를 다시 읽어 같은 Rig인지, 이름이 목록에 없는지 확인 → `saveRigAs [새 이름, -1]` → 다시 읽어 새 이름이 열렸을 때만 계속 고침 · 기기가 지금 Rig를 그대로 열어 두면 잠그지 않고 '새 이름 Rig가 열리지 않음 · 기기 목록에 있음/없음'으로 알림 (복사본도 같음), 다른 Rig가 열리면 잠금 · 기다린 뒤 Rig 목록을 못 읽으면 막음 · 이름에 `/ \ : * ? " < > |`는 막음 (기기 파일 이름 규칙 미확인) · 이전 TST Rig는 마지막 저장 그대로 [추론: 기기 Save As 동작] · 기존 Rig 이름 바꾸기(`renameRig`)는 하지 않음 (안전 규칙)
- 이 판에서 정한 것 (틀리면 H-16에서 고침): 블록 넣기·빼기는 `PUT Chain ModuleType<n>` [S166] (설계 5번의 '공식 편집기와 같은 메서드'는 점검 은퇴로 알 수 없음 → TST 복사본에서만, Scene·풋스위치 배정이 어긋나는지 H-16) · 블록 켜짐 = `On` [추론: .rig 블록 노드] · Rig 목록 = `/Evil/API/Rigs`에서 `loadedName`이 든 글자 배열 (실기: `RigNames`·`AllRigNames`) · `saveRig` 인자 없음 (실기: 동작, 열린 Rig에 덮어씀) · 빈 칸 번호 = ModuleTypes의 빈 이름(`Empty Slot`) [추론] · object-meta는 JSON 스키마 꼴(`properties`·`minimum`·`maximum`·`x-options`), 단위는 `x-options.unit`이 있을 때만 [추론]
- 아래 '설계'는 v0.17.1 계획: 바뀐 것은 전달(점검 책갈피 → Userscripts), 첫 화면(가벼운 주소), Rig 불러오기·새 Rig(이번 판 밖), 복사본 이름 겹침(묻지 않고 -2)

### Scene 판 (v0.23.0 설계, 2026-12-10)

- 사용자 (6.5장): "씬마다의 음량, 톤, 같은 이펙터지만 설정을 다 다르게" · "리모컨에 잘 반영" → 처음 설계의 (가) 'Scene은 발로'를 넓힘 · "씬별 조작 리모컨 작업 진행해줘" (2026-12-10)
- 기기 API: `/Evil/Engine/FootSwitch` 한 객체, 스위치 n = 1~6 (1~3 Bank A, 4~6 Bank B) [S166 Flex Prime 5.2 관찰, S12 Core 5.0.1]

| 키 | 뜻 |
|---|---|
| `ModeNew<n>` | 0 Toggle · 1 Hold · 2 Scene |
| `UserFootSwitchText<n>` | 스위치 글자 |
| `Scene<n>_<칸>_Mode` | 0 그대로 · 1 켬 · 2 끔 (칸 번호가 0부터인지 1부터인지는 문서에 없음) |
| `Scene<n>_<칸>_Effect` | 그 칸의 블록 이름 (읽기만) |
| `SceneDoubleSwitch<n>` | 앰프 A/B: 0 그대로 · 1 A · 2 B |
| `Scene<n>Slot<칸>Preset` | Scene이 불러올 블록 프리셋 이름, `No Preset` = 안 바꿈 |
| `SceneActive<n>` | true를 쓰면 그 Scene을 부름 |
| `LastScene` | 지금 Scene (0부터) |
| `SceneNumberOfStates<n>`·`SceneState<n>`·`State2…` | 두 상태 Scene |

- 주의 [S166]: Scene 내용은 Rig 저장 뒤에 남음 · 값 쓰기는 `dirty`를 켜지 않음 · 지금 뱅크(A/B)를 알려 주는 키 없음 · Flex Prime에서 두 상태 Scene을 부르면 둘째 상태가 안 걸린 기록 · 블록 프리셋 메서드(`blockPresets`·`loadBlockPreset`·`createPreset` 등, `/Evil/API/Blocks`)는 Core 5.0.1 기록뿐 [S12]
- 블록 값은 Scene마다 따로 저장되지 않음 [공식 S01, 15 문서] → Scene마다 같은 이펙터를 다르게 하는 길은 둘: 기기 방식인 블록 프리셋(6.5장), 또는 같은 블록을 하나 더 두고 Scene마다 하나만 켬 (저장소 Rig가 이미 쓰는 방식: ANNIE A3에서만 켜는 Graphic EQ +1 dB, 15 문서 2장)

| 방식 | 장점 | 단점 | 판단 |
|---|---|---|---|
| 같은 블록 하나 더 (Scene마다 하나만 켬) | 값이 모두 Rig 안 · 켜고 끄기라 프리셋 불러올 때의 끊김(H-08) 없음 · 이미 동작하는 블록 넣기·값 쓰기에 Scene 켬/끔만 더함 | DSP를 더 씀 · 바로 옆 칸이 비어야 함 | **선택** (이번 판은 블록 넣기 + Scene 표로 손으로, 자동화는 H-41 뒤) |
| 블록 프리셋 (Scene이 프리셋을 불러옴) | 기기 Scene Editor 방식, DSP 그대로 | 프리셋 저장은 Rig 밖 기기 프리셋 목록에 씀(새 쓰기 종류) · Flex Prime에서 메서드 미확인 · 끊김 H-08·* 표시 H-28 | 이번에는 불러올 프리셋 이름만 보임, 고르기·저장은 실기 확인 뒤 |
| Scene 표 보기만 | 위험 없음 | 요구(고치기)를 못 채움 | 곡 Rig에서만 |

```
┌ Flex Rig 리모컨           저장 ┐
│ TST-YOU · 연결됨 30ms           │
│ [Gate][Comp][Amp][Cab][+]       │ ← 칸
│ [A1 CLEAN][A2 DRIVE •][A3 LEAD] │ ← • 지금 Scene
├────────────────────────────────┤
│ A2 DRIVE · 지금 Scene   [부르기] │
│ 앰프 A/B    [그대로][A][B]        │
│ 1 Noise Gate [켬][끔][그대로]     │
│ 3 Amp        [켬][끔][그대로]     │
│   불러올 프리셋: Crunch           │
└────────────────────────────────┘
```

- 읽기 (모든 Rig): 처음 읽을 때·다시 읽기 때 FootSwitch도 읽음 · Scene 스위치(`ModeNew` 2)만 단추로, 이름 = 뱅크(A/B)·번호 + 스위치 글자 · 지금 Scene = `LastScene` + 1 · Scene 스위치가 없으면 'Scene 스위치 없음' 한 줄 · FootSwitch를 못 읽으면 Scene 줄 없이 지금처럼
- 칸 대응: `_Effect` 이름과 체인 칸의 블록 종류를 0부터·1부터 두 가지로 맞춰 블록이 있는 칸이 모두 맞는 쪽 하나 · 둘 다 맞거나 둘 다 틀리거나 이름 키가 없으면 'Scene 칸 대응 확인 못 함' 읽기만 · 상태 값이 숫자 0·1·2가 아니면(파일처럼 글자) 읽기만 · 빈 칸은 표에서 뺌
- Scene 단추 = 그 Scene 표 보기 (부르지 않음) · TST Rig에서는 표 머리의 **부르기** 단추로 그 Scene을 부름(`SceneActive<n>` true, 발로 누른 것과 같음: 손으로 켠 블록·불러올 프리셋도 Scene대로 돌아감)
- TST Rig: 켬/끔/그대로·앰프 A/B를 누르면 체인과 FootSwitch를 다시 읽어 칸 대응과 그 칸의 블록이 그대로인지 확인한 뒤 그 키 하나만 씀 → FootSwitch 다시 읽음 · 지금 Scene을 고쳐도 소리는 다시 부를 때 바뀜 (저절로 다시 부르지 않음: 손으로 바꾼 값이 프리셋으로 덮일 수 있음) · 리모컨이 'Scene 바꿈 · 기기에 남기려면 저장'을 저장·다른 Rig까지 표시 (기기는 `dirty`를 켜지 않음)
- 곡 Rig: 보기만 (부르기·고치기 단추 없음) · 두 상태 Scene: 첫 상태 보기만, 부르기·고치기 없음
- 블록 판 한 줄: 'Scene: A1 켬 · A2 끔 · A3 그대로 · 값은 모든 Scene에 같이 바뀜'
- Scene마다 다른 값 (이번 판은 손으로): 빈 칸에 같은 블록을 하나 더 넣고(블록 넣기) 값을 맞춘 뒤 Scene 표에서 Scene마다 하나만 켬 · Scene마다 음량: 그 Scene에서만 켜는 EQ·Volume 블록 (15 문서 2장) · '그대로'는 앞 Scene의 켜짐을 이어받아 순서에 따라 소리가 달라짐 (15 문서 1장) → 표 아래 안내
- 안전 (W38): FootSwitch 쓰기도 TST Rig·2초 관문·8초 끊기 그대로, 리모컨 안에 따로 둔 쓰기 길(블록 값 길과 섞지 않음) · 키는 `Scene<n>_<칸>_Mode`(0·1·2)·`SceneDoubleSwitch<n>`(0·1·2)·`SceneActive<n>`(true, 혼자)만, n은 마지막으로 읽은 한 상태 Scene 스위치, 칸은 읽은 키에 있는 번호 · `ModeNew`·`SceneNumberOfStates`·`SceneState`·`State2…`·스위치 글자·프리셋·`LastScene`·Scene 메서드(`createNewSceneState` 등)는 쓰지 않음 (스위치 모드는 건드리지 않음: Scene 단추를 다시 누르면 Scene이 지워진 H-40)
- 실기 확인 (H-41): Scene 부르기·켬/끔·앰프 A/B가 기기 화면과 맞는지, 칸 번호(0부터·1부터), Bank A에서 Bank B Scene을 부를 때, Scene만 고친 뒤 저장해도 남는지(`dirty`가 꺼져 있어 저장을 건너뛰는지), 블록 넣은 직후 `_Effect`가 바로 바뀌는지
- 설계 검토 (2026-12-10, 별도 검토자) 반영: 누르면 보기·부르기 따로, 고친 뒤 저절로 다시 부르지 않음, 쓰기 전 칸 대응 다시 확인, 두 상태 Scene 보기만, 리모컨이 저장 안 한 Scene 변경을 기억
- 코드 검토 반영 (v0.23.0): 쓰기(부르기 포함) 바로 앞 순서 = 체인·FootSwitch 다시 읽기 → Rig 마지막으로 다시 읽기 → 키 하나 · `SceneNumberOfStates`가 1이 아니면 보기만 · 기기가 받은 즉시 '저장해야 남음'을 기억 (뒤의 확인 읽기가 실패해도)
- v0.24.1 (GPT 검토 v0.3.0 R05~R09): Rig 열쇠 = 이름 + `loadedID` (두 읽기 모두 ID가 있을 때만 비교) · 기다리는 값은 넣은 Rig와 칸의 블록이 그대로일 때만 보냄 · Rig 이름 없는 응답, ModuleType 칸이 하나도 없는 체인 응답은 읽기 실패(쓰기 멈춤), 칸 일부만 없으면 그 칸만 모름 · 늦게 온 되읽기는 버림 · 저장을 기다리는 동안 실패한 쓰기가 있으면 저장 안 함 · 저장 뒤 같은 Rig가 읽힐 때만 '저장함' · 앱 안 Safari 창(SFSafariViewController)에서는 Userscripts가 돌지 않음 [추론] → 매뉴얼에 Safari로 열기(`x-safari-http`, 비공식)·주소 복사·나침반 안내 · 실기 H-16
- 리모컨을 한 앱으로 (2026-12-11 판단, GPT 검토 v0.2.0 6장과 같음): 웹 매뉴얼(https, github.io)에서 기기(http, .local)를 직접 읽고 쓰기는 브라우저가 막음 → 같은 화면 합치기는 Safari 확장 앱이나 아이폰 앱(앱 서명·배포, 실기 시험)이 있어야 함 · 단계: A 들어가는 곳 하나 (웹 매뉴얼 첫 화면 [리모컨 열기], 같은 출처 표시, v0.24.0) → B 리모컨 Scene 음량 손잡이 → C 읽기만 하는 다리 시험 (보류, 사용자 결정) → D 쓰기까지 (C와 H-16·H-41 뒤)
- v0.25.0 리모컨 새 화면: 블록 × Scene 표 (칸 누름 = `Scene<n>_<칸>_Mode` 하나, 앰프 줄 = `SceneDoubleSwitch<n>` 하나), Scene 창 (보기만, 기기에서 부르기 = `SceneActive<n>`), 묶음 쓰기 `sceneBatch` (모든 Scene·복사·자리 바꾸기: 키 하나씩, 쓰기 전 Rig 읽기, 같은 값 안 보냄, 실패·Rig·칸 바뀜이면 멈춤, 되읽어 대조, `UserFootSwitchText`·`ModeNew`·색·프리셋 키는 쓰지 않음) · Scene 음량 (그 Scene에서만 켜진 앰프 뒤 블록, dB 메타가 있는 키: Gain → Level → Volume → OutGain → PostGain, Volume·Amp·Cab·프리셋 불러오기 칸 제외) · 블록 옮기기 (시험 기능: 값·Scene 상태 읽기 → 칸 하나씩 빼고 넣기 → 값·상태 다시 쓰기 → 대조, 같은 종류 둘·프리셋·파일 블록·직렬 아님·두 상태 Scene은 막음, 실기 H-43) · 권한은 `canDo(edit·save·saveas·copy)` 한 곳
- v0.25.1 (GPT 검토 v0.5.0): 저장 보류가 값 쓰기와 같은 규칙으로 Scene 쓰기에도: 칸 하나·모든 Scene·복사가 되읽어 다르거나 되읽지 못했거나 멈췄으면 첫 저장(saveRig·saveRigAs)은 요청 없이 멈추고 무엇이 확인 안 됐는지 말함, 다음 누름은 그 목록을 붙여 물음, 다시 읽어 맞으면 풀림 (`S.hd`, `hdPut/hdStop/hdKeep/hdDone`) · 멈추거나 대조가 안 된 자리 바꾸기는 다시 읽어도 남고 (`SW.pend`, 원래 값 보존) 이어서·처음대로·**지금대로** (기기 값을 두고 처음 값을 잊음) 셋으로 정리 · Rig가 바뀌면 누르는 범위는 '이 Scene만' · 저장 응답에 `dirty`가 없으면 '저장 보냄 · 결과 확인 못 함' · Scene 음량은 보내기 전에 FootSwitch·블록·체인을 같이 읽어 기기 값이 바뀌었거나(자기가 보낸 값은 제외) 경로가 `S`가 아니거나 칸의 블록이 바뀌었으면 안 보냄, 1 dB가 눈금 칸 수로 맞지 않는 키는 손잡이 없음, 프리셋 불러오기는 글자·숫자 모두 · 블록 옮기기는 meta가 쓸 수 있다고 적은 키가 값 읽기에 빠지면 쓰기 전에 멈춤, 옮긴 뒤 다르거나 확인 못 한 것은 `MV.diff`로 남아 첫 저장을 멈추고 다시 읽기로 다시 비교 (`GUARD.done`은 기기가 저장을 확인했을 때)
- v0.25.2 (GPT 검토 v0.6.0): 멈춘 자리 바꾸기는 시작할 때의 칸 지문(14칸 블록 경로·칸 번호 기준·두 Scene 프리셋)을 `SW.pend.chk`로 들고, 이어서·처음대로 전에 지금 읽은 것과 견줌 (다르면 0 PUT, '<k>번 칸의 블록이 바뀜 · 안 보냄 · 지금대로 뒤에 새로') · 멈춘 자리 바꾸기가 있는 동안 다른 자리 바꾸기는 막음, 비교 안 된 옮기기(`MV.diff`)가 있는 동안 새 옮기기는 막음 (풀리는 길: 이어서·처음대로·지금대로, 다시 읽기로 맞음, 기기가 확인한 저장) · 기기가 확인한 저장(dirty false)은 멈춘 자리 바꾸기도 정리 · 접속 사이 표식: 기기 주소의 localStorage `flexrig.remote.hold.v1` 한 건 (TST Rig 이름·ID, 멈춘 자리 바꾸기의 키·보낸 값·원래 값·칸 지문, 확인 안 된 Scene 키, 옮기기·보내던 중 닫힘의 글), 블록 값은 적지 않음, 되살릴 때 키 이름·값 0/1/2·TST 이름을 확인하고 요청은 보내지 않음, 확인된 저장·지금대로·맞는 읽기·편집 탭의 끝나지 않은 작업 지우기로 지움 · Scene 음량은 보내기 전에 체인을 다시 읽어 마지막 앰프·Cab 자리를 다시 셈 (손잡이 블록 뒤에 앰프·Cab이 들어오면 안 보냄) · 리모컨 메뉴는 읽기가 성공하기 전에는 '연결 확인 안 됨'
- v0.27.0에서 시험 기능으로 넣음: **같은 블록 하나 더** (아래 '편집 탭 (v0.27.0)' 소절) · 검토에서 나온 조건: 오른쪽 옆 칸만(왼쪽에 넣으면 같은 종류 둘째 이름 `… 2`가 원래 블록을 가리킬 수 있음), 직렬 경로(`Routing` S)만, 원래 블록이 모든 Scene에서 켬/끔으로 정해져 있을 때만('그대로'가 있으면 다른 Scene이 깨짐), 넣은 즉시 새 블록 끔 → 값 복사(meta의 숫자·선택지·켜짐 키, `On`·`PresetName` 빼고, 더블링 블록은 B쪽 `…2`와 `Doubling`까지) → 다시 읽어 다른 키 알림 → Scene 상태, 파일 블록(IR·클론·C-Verb)·`DENY` 종류는 막음, 토글 스위치·페달 배정은 원래 블록만 가리킨다는 알림, 중간 실패 시 멈춘 단계와 남은 일을 알림

### 리모컨 기기 앱 (v0.26.0~, 2026-12-15 사용자 결정: 범위 C)

- 사용자: "레이아웃 전체 개선이 필요해" · "리모콘으로 플렉스 프라임 화면 모사가 되면 좋겠다 (모사보다 더 좋은 기능)" · "내부 매뉴얼에서는 설명을 위한 것이어야 하고 리모컨은 실제 수행을 위한 것" · 가상 기기(`#dev`) 코드·배치는 가져오지 않음
- 역할: **리모컨 = 실제 기기 앱** (기기를 읽고 바꾸는 일은 모두 여기) · **매뉴얼 = 배우기·설계·연습** (조작은 모두 '설명용 · 기기에 안 보냄', 배치는 v0.28.0에서 리모컨에 맞춤)
- 화면 뼈대 (폰 세로, 한 손): 위 = Rig 이름·표식(TST · 고칠 수 있음 / 곡 Rig · 읽기만 / 멈춤)·연결, 가운데 = 탭 내용, 아래 = 방금 한 일 한 줄 + 다시 읽기 + **탭 4개** (연주 · 편집 · Rig · 기기) · 누르는 것은 44 px 이상, 320·375·390 px에서 가로로 밀리지 않음 · 처음 뜨는 탭은 연주

```
┌────────────────────────────┐
│ YOU                  [메뉴] │ Rig 이름 · 표식 · 연결
│ 곡 Rig · 읽기만 · 연결됨 16ms │
│                            │
│ ‹ TST-YOU    4/4     (끝) › │ 이전·다음 Rig (길게 눌러 불러오기)
│                            │
│ 지금 A2 DRIVE               │
│ ┌──────┐ ┌──────┐ ┌──────┐ │ Scene 단추: 엄지 닿는 아래쪽,
│ │ A1   │ │ A2   │ │ A3   │ │ 높이 88 px 이상
│ │CLEAN │ │DRIVE │ │LEAD  │ │
│ └──────┘ └──────┘ └──────┘ │
│ [Bank A] [Bank B]          │ Scene이 넷 이상일 때만
├────────────────────────────┤
│ 방금 A2 DRIVE 부름 · 21:04  │
│ [다시 읽기]                 │ 편집 탭에서는 블록 넣기·저장도
│ 연주 │ 편집 │ Rig │ 기기    │
└────────────────────────────┘
```

| 탭 | v0.26.0에서 보이는 것 | 기기에 보내는 것 |
|---|---|---|
| 연주 | 이전·다음 Rig (기기 목록 순서, 길게 눌러 불러오기, v0.31.0부터 Rig 불러오기를 켰을 때만: 꺼져 있으면 'Rig 2/3 · Rig 목록' 한 줄), 지금 Scene, Scene 단추 (지금 표시는 글자와 테두리), Bank A/B · 값·블록 조작 없음 (편집 잠금) | Scene 부르기 (`SceneActive<n>` 하나), Rig 불러오기 |
| 편집 | v0.25.2 화면 그대로: 블록 × Scene 표, 블록 창, Scene 창, Scene 음량, 블록 넣기·빼기·옮기기, 저장 | 지금과 같음, TST Rig에서만 |
| Rig | 기기 Rig 목록 (찾기, 지금·TST 표시), 줄을 누르면 펼쳐져 **불러오기**, 지금 Rig의 복사본 만들기·새 이름으로 저장, '시험 기능: Rig 불러오기' 스위치 | Rig 불러오기, 복사·새 이름 저장 (지금과 같은 `saveRigAs`) |
| 기기 | 연결·기기 이름·펌웨어·리모컨 판, **API 확인** (읽기만)과 보고서 복사, 매뉴얼 링크, 리모컨 닫기 | 읽기만 |

- 메뉴 단추(새 이름으로 저장·기록·시험 기능·닫기)는 v0.26.0에서 그대로 두고 v0.27.0에서 탭으로 나눠 옮김
- **안전 규칙이 바뀌는 곳 (범위 C)**: 연주 동작은 곡 Rig에서도 됨 (저장된 파일을 바꾸지 않음), 고치기는 그대로 TST Rig에서만
  - Scene 부르기: `canDo('play')` = 마지막 읽기가 됐고 Rig 이름과 Scene 정보를 읽은 화면 · 보내기 전에 체인·FootSwitch·Rig를 다시 읽어 같은 Rig·같은 Scene 스위치일 때만 `PUT FootSwitch {SceneActive<n>: true}` 하나 → FootSwitch를 되읽어 `LastScene`과 대조 (GET 4, PUT 1) · 두 상태 Scene은 부르지 않음 · 곡 Rig에서 그 밖의 FootSwitch 키·블록 값·체인·저장은 지금처럼 막힘
  - Rig 불러오기: `POST /Evil/API/Rigs/loadRigConfirm {"arguments":[<하나>]}` · 인자는 누른 Rig의 ID (`RigIds`에서 `RigNames`와 같은 자리의 값), ID 목록이 없는 기기 응답이면 이름 · 감싸개는 그 누름이 방금 준비한 인자 하나와 글자까지 같을 때만 내보냄 (다른 Rig·다른 메서드는 막힘)
  - 불러오기 전 (순서대로, 하나라도 걸리면 요청 없음): ① 스위치 켜짐 ② 보내는 중인 것 없음 (쓰기·저장·기다리는 값·여러 키 쓰기) ③ 지금 Rig에 확인 안 된 것 없음 (되읽지 못한 값, 확인 안 된 Scene 키, 멈춘 자리 바꾸기, 멈춘·비교 안 된 옮기기, 이전 접속의 끝나지 않은 작업) → 있으면 **막음** ('확인 안 된 값이 남아 불러오기 막음') ④ Rig 목록을 다시 읽음 (GET 1): 화면의 Rig가 기기의 지금 Rig와 같고, 누른 Rig가 목록에 같은 ID로 있고, 지금 Rig가 목록에 있으면 그 자리의 ID가 `loadedID`와 같을 것 ⑤ 저장 안 한 변경 (`dirty`, 리모컨이 기억한 Scene 바꿈, 이 페이지에서 그 Rig에 보낸 값·블록 쓰기) → **물음** ('<지금 Rig>에 저장 안 한 변경이 있음 · 버리고 <새 Rig> 불러오기'), 취소하면 요청 없음
  - 불러온 뒤: 1.5초 뒤 화면 전체를 다시 읽음 (그대로면 1.5초 뒤 한 번 더) → 이름과 ID가 요청과 같으면 '<이름> 불러옴' · 기기가 그대로면 '불러오기 보냄 · 기기는 그대로 <이름> · 기기에서 확인' · 다른 Rig가 열렸으면 '열린 Rig <이름> (요청 <이름>와 다름)'이고 화면은 읽은 Rig를 따름 (쓰기 잠금은 언제나 읽은 이름으로 정함) · 504(인자 틀림)면 아무것도 바뀌지 않았고 '한 번 더 누르면 이름 형식' → 다음 누름에 이름으로 한 번 · 저절로 다시 보내지 않음, 누름 하나에 POST 하나
  - 문: 메서드 인자가 실기로 확인되지 않았으므로 '시험 기능: Rig 불러오기' 스위치 뒤 (처음은 꺼짐, H-45) · 블록 옮기기 스위치와 달리 **켠 상태와 통한 형식은 이 폰에 남김** (`flexrig.remote.load.v1`, 기기 주소의 저장소): 리모컨 연주 탭의 이전·다음이 이 기능이라 페이지를 열 때마다 켜게 하면 연주에 못 씀. 잘못돼도 504이거나 다른 Rig가 열릴 뿐 저장된 파일은 바뀌지 않고, 저장 안 한 변경은 ③·⑤가 지킴
  - 그대로 막는 것: Rig 지우기·이름 바꾸기·새 Rig·클라우드·공장 초기화·펌웨어 메서드, Setlist 쓰기, `Patch/Rig` 이름 쓰기, FootSwitch의 허용 목록 밖 키
- **기기 API 확인** (리모컨 기기 탭, 읽기만): 튜너·루퍼·Setlist·전역 설정은 기기 API에 있는 것만 만들기 위한 첫 단계
  - 요청 33건, 한 번에 하나씩, 모두 GET: `object-meta` 30건 (아래 목록 순서) → `subtree` 3건 (`/Evil/API`, `/Evil/Gui`, `/Evil/Engine`; Core 문서 [S12]의 `GET /subtree`, Flex Prime에 없으면 404로 끝) · `object-properties`는 부르지 않음 (값을 읽지 않음: 전역 설정에 Wi-Fi 정보가 있을 수 있음) · 쓰기 0
  - 목록: `/Evil/Gui` · `/Evil/API` · `/Evil/API/Rigs` · `/Evil/API/Blocks` · `/Evil/API/Setlists` · `/Evil/API/Setlist` · `/Evil/API/Tuner` · `/Evil/API/Looper` · `/Evil/API/Settings` · `/Evil/API/GlobalSettings` · `/Evil/API/Presets` · `/Evil/Engine` · `/Evil/Engine/Patch` · `/Evil/Engine/Patch/Chain` · `/Evil/Engine/Patch/Rig` · `/Evil/Engine/Patch/Tempo` · `/Evil/Engine/FootSwitch` · `/Evil/Engine/Pedal1` · `/Evil/Engine/Pedal2` · `/Evil/Engine/Tuner` · `/Evil/Engine/Looper` · `/Evil/Engine/Metronome` · `/Evil/Engine/Tempo` · `/Evil/Engine/Setlist` · `/Evil/Engine/Global` · `/Evil/Engine/GlobalEQ` · `/Evil/Engine/Settings` · `/Evil/Engine/Input` · `/Evil/Engine/Output` · `/Evil/Gui/Tuner` (앞의 6개만 있다고 알려진 것, 나머지는 이름 짐작 · 클라우드 경로는 넣지 않음)
  - 보고서: 글자 줄 (16,000자까지). 경로마다 상태 번호, 있으면 키 이름과 종류 글자(s n i b a o), 메서드로 보이는 항목의 이름과 인자 꼴 · subtree는 두 단계까지의 이름과 개수, 크기(B) · **값은 하나도 담지 않음** (Rig 이름·기기 이름·블록 값 없음, 블록은 이름만) · 공식 편집기 위에서 돌리면 그 페이지가 부른 `/api/v1` 주소 이름도 한 줄 (요청 없이 브라우저 기록에서) · Rig 불러오기 형식 결과 한 줄
  - 화면: **API 확인** 단추 → '확인 중 12/33'과 **멈춤** → 요약 한 줄 ('33건 · 있음 7 · 없음 26 · 그 밖 0') + 보고서 글상자 + **보고서 복사** ('복사함 · 전달', 안 되면 글상자를 골라 두고 '복사 못 함 · 글자를 길게 눌러 복사') · 401·403이나 연결 끊김 3번이면 멈추고 그때까지의 보고서
- **Safari로 열기 고침** (매뉴얼, H-16 화면 2026-12-15: 홈 화면 아이콘에서 `x-safari-http://…`는 "주소가 유효하지 않기 때문에 Safari가 해당 페이지를 열 수 없습니다")
  - `x-safari-https:`만 통한다는 사용자 보고 (iOS 15·17·18, 16은 안 됨), 기기는 http만 → 단추는 `x-safari-https://kshc11-art.github.io/investing/web/index.html?go=remote` (매뉴얼을 Safari에서 다시 엶) → 그 매뉴얼이 다 뜬 뒤 기기 주소 `http://headrushflexprime.local/api/v1`로 넘어감 (`goRemote`, 홈 화면 앱이면 안 넘어감, 뒤로 가기는 매뉴얼) · v0.32.3: 전에는 머리의 스크립트가 본문을 받기 전에 넘어가서, 기기가 답하지 않으면 (LTE, 다른 Wi-Fi) Safari가 매뉴얼을 버리고 흰 화면으로 남았고 새로 고침해도 같았음 [Safari 엔진에서 확인] · 단추가 누른 시각 (`&t=`)을 붙이고 1분 안의 주소만 넘어감: 방문 기록·즐겨찾기에 남은 주소는 매뉴얼 · 주소는 코드에 박힌 한 곳뿐 (매개변수는 주소를 싣지 않음)
  - 안 될 때: 단추를 누르고 1.5초 뒤에도 매뉴얼이 그대로 보이면 그 자리에 'Safari가 안 열렸으면 주소 복사 → Safari 주소창에 붙여넣기'와 주소 칸 · 넘어가지 못하고 매뉴얼에 남았으면 매뉴얼 기기 탭에 (v0.34.2까지 홈 위) '기기 주소로 가는 중 · 안 열리면 아래 리모컨 열기' · 인터넷이 없으면 Safari가 매뉴얼을 못 받으므로 주소 복사나 아이콘으로
  - 리모컨 아이콘 한 줄 (`#remote` 매일 쓰기): "Safari에서 기기 주소를 연 채 공유 → 홈 화면에 추가 → '웹 앱으로 열기' 끄기 (항목이 없는 iOS는 그대로 추가) · 또는 단축어 앱의 'URL 열기' 단축어를 홈 화면에" [추론: Userscripts는 Safari 앱에서만 돎, H-45에서 확인]
- 남은 것 (편집 탭 다시 짓기와 메뉴 항목을 탭으로는 v0.27.0, 아래 소절): 리모컨 기기 탭 도구 (API 보고서에 나온 것만: 튜너·루퍼·탭 템포·전역 설정 읽기), Setlist 읽기와 그 순서로 넘기기, 저장 상태로 되돌리기 (같은 Rig 다시 불러오기) · 그 뒤: 쓰기 되돌리기 기록, 스냅샷 A/B 듣기, 매뉴얼 설계 값과 비교, 무대 잠금, Scene 이름 쓰기 (H-44) · v0.28.0: 매뉴얼 탭 (홈 · 배우기 · 설계 · 연습 · 기기)

### 편집 탭 (v0.27.0, 2026-12-18)

- v0.34.0에서 바뀐 것: 보기 전환 (체인 | Scene 표), 노브 모양, 아래 줄의 다시 읽기 · 블록 넣기 · 저장, 시험 기능 스위치가 있어야 보이던 단추 → 아래 '새 화면 (v0.34.0)' 소절 · 이 소절의 요청 수, 되쓰기, 막는 경우는 그대로
- 사용자: "이펙터 추가나 위치 이동도 편리하게" · "신 편집 등 복잡한 설정들 여기저기 들어가지 않고" 한곳에서 · "신별로 다르게 하는거도 간단하게 하고 다 통일시키는거도 간단히" · "지금 dev에 있는거 그대로 쓸 생각은 하지마" → 매뉴얼의 가상 기기 코드·배치는 쓰지 않고 폰 한 손 조작에 맞춰 새로 지음
- 기기와 닮은 점, 다른 점: 기기 메인 화면은 블록을 가로로 늘어놓고 탭 = 켜고 끄기, 두 번 탭 = 설정, 끌기 = 순서 [공식 4.1.2] · 폰 320 px에서 14칸을 가로로 놓으면 이름이 잘리고 사이에 넣을 자리가 없음 → 신호 순서를 **위에서 아래로** 세운 줄, 한 줄에 블록 이름 전체·지금 켜짐·Scene별 상태 · 끌어 옮기기 대신 단추 (끌기는 화면 넘김과 겹침) · 줄에서 켜고 끄기는 이번 판에 없음 (블록 화면의 켜짐 단추, 다음 판 검토)

```
┌ TST-YOU                  TST · 고칠 수 있음 ┐
│ [ 체인 ][ Scene 표 ]                         │ ← 보기 전환 (처음은 체인)
│ (확인할 것: 멈춘 옮기기 · 이전 접속의 끝나지 않은 작업)      │ ← 있을 때만
│ 지금 A3 LEAD            Scene 음량 [−1][+1]   │
│ IN                                           │
│ 1  Gray Comp                           켜짐  │ ← 줄 전체가 단추 (56 px), 누르면 블록 화면
│    A1 켬 · A2 켬 · A3 켬                      │
│ 2  Para EQ                             켜짐  │
│ …                                            │
│ 8  Graphic EQ                          꺼짐  │
│    A1 끔 · A2 끔 · A3 켬                      │
│ 빈 칸  [+12] [+13] [+14]                      │ ← 잇단 빈 칸은 한 줄에
│ OUT                                          │
│ 시험 기능 … [꺼짐]                          │
├──────────────────────────────────────────────┤
│ 방금 …                                        │
│ [다시 읽기] [블록 넣기] [저장]                  │
│ [연주] [편집] [Rig] [기기]                     │
└──────────────────────────────────────────────┘
```

- **체인 보기**
  - 줄: 칸 번호 · 블록 이름 (한 줄, 넘치면 줄임) · 아래 작은 줄에 Scene별 상태 (지금 뱅크의 Scene 셋까지, 지금 Scene은 굵게) · 오른쪽에 지금 **켜짐/꺼짐** (글자, 색만으로 구분하지 않음) · 줄 높이 56 px 이상, 줄 전체가 누름 대상
  - 지금 켜짐·꺼짐은 화면을 읽은 뒤 체인 보기가 0.25초 넘게 보일 때 블록마다 한 번 읽음 (GET, 한 번에 하나씩, 많아야 14건) · Scene 표 보기와 다른 탭에서는 읽지 않음 · 보내는 중이거나 API 확인 중이면 읽지 않음 · 블록 화면을 닫으면 그 블록만 다시 읽음 (1건) · 못 읽은 블록은 `?`
  - 빈 칸: 잇단 빈 칸을 한 줄에 `+12 +13 +14` (각 64×44 px 이상), 누르면 지금의 블록 넣기 창 · 번호만 읽힌 블록은 `#번호`, 열 수 없음 (그대로)
  - 위아래에 `IN` · `OUT` 글자 (신호 방향)
  - 폭: 320·375·390 px 모두 한 열, 가로 넘김 없음 · 아래 줄 (다시 읽기 · 블록 넣기 · 저장/복사본 만들기)과 탭은 엄지 자리에 그대로
- **Scene 표로 가기**: 편집 탭 맨 위 `체인 | Scene 표` 두 칸 단추 (48 px) · 표 보기는 v0.25.0의 블록 × Scene 표·Scene 창 그대로 · 누르는 범위는 표 왼쪽 위 칸의 단추 하나 (이 Scene만 / 모든 Scene, 내려도 보임), 다른 탭이나 체인 보기로 가면 이 Scene만 (v0.30.0) · 고른 보기는 이 페이지 동안 남고 저장하지 않음 (다시 열면 체인) · 보기 전환은 요청을 보내지 않음
- **블록 화면** (체인 줄이나 표의 블록 이름을 누름, 아래에서 올라오는 창 그대로)

```
┌ 4번 칸  Amp                    [켜짐] [닫기] ┐
│ [‹ 3 Palace OD]            [5 Cab ›]         │ ← 앞·뒤 블록으로
│ 모델 [Brit 800            ▾]                 │
│ 값 1/2                                [‹][›] │
│ ┌ GainA ─────────┐ ┌ Bass ──────────┐        │
│ │ 앰프 게인 계열…  │ │ 저역 EQ        │        │
│ │ [−]  (◔ 30)  [+] │ │ [−]  (◑ 60)  [+] │        │ ← 가운데: 끌어 돌리기 · 눌러 숫자
│ └────────────────┘ └────────────────┘        │
│ ┌ Bright ────────┐ …  (한 쪽에 6개: 2열 × 3줄) │
│ Scene 상태: A1 켬 · A2 켬 · A3 켬 · [모든 Scene …] │
│ 자리 [↑ 앞 칸][↓ 뒤 칸][같은 블록 하나 더][빼기] │
└──────────────────────────────────────────────┘
```

  - 쪽 나누기: `Type`은 쪽 위의 **모델** 줄 (기기에서도 모델은 값과 다른 자리에서 고름) · 블록 고유 키를 6개씩 (v0.34.2부터 자주 돌리는 차례, 아래 '값 차례') · `PreGain`·`PostGain`·`Slt…` (기기의 Advanced Block Edit)는 새 쪽에서 시작하는 '블록 공통' 쪽 · 쪽 머리 `값 1/3` · `블록 공통 3/3`, 쪽은 옆으로 밀거나 `‹ ›` (44 px) · 쪽은 모두 한 번에 그려 두고 옆으로 넘김 (화면을 다시 읽어도 보던 쪽 그대로) · 기기 화면의 쪽당 개수는 모름 → 6개는 폰 기준
  - 노브 한 칸 (320 px에서 폭 140 px 이상): 이름 · 한글 뜻 한 줄 · `−` · 가운데 둥근 눈금과 값 · `+` (각 44×44 px 이상)
  - 돌리는 법 셋: ① `−` `+` = 기기 단위 한 단계 (`x-options.grid`, 없으면 1 %) ② 눈금 막대나 숫자를 옆으로 끌기 = 막대 폭에 전체 범위, 단계에 맞춰 끊어 보냄 (v0.34.2: 아래 '값 끌기' · 그 전에는 0.15초 누른 뒤 위아래로 200 px · 끄는 동안 2초 창, 손을 떼면 기기 값 되읽기: 슬라이더와 같은 길) ③ 가운데를 누르기만 하면 숫자 입력 (지금과 같은 창)
  - 선택지 (`x-options.strings`)는 고르기 칸, 켜짐/꺼짐 키는 누름 단추, 글자 값은 읽기만 · v0.25의 슬라이더는 화면 낭독기용으로 칸 안에 남음 (보이지 않음, 같은 값·같은 쓰기 길)
  - 값 쓰기 규칙은 하나도 바뀌지 않음: 키마다 요청 하나, 가장 새 값이 이김, 쓰기 전 Rig 확인, 되읽어 대조, 확인 안 된 값은 저장을 멈춤
  - 아래쪽: Scene 배정: Scene마다 한 줄 (켬 · 끔 · 그대로, 뱅크 순서, 두 상태 Scene은 까닭만) · 지금 Scene에서만 켬 · 모든 Scene 켬/끔/그대로 · 지금 Scene을 고치면 '부르면 들림'과 A3 다시 부르기 (저절로 부르지 않음, v0.30.0) · 자리: ↑ 앞 칸 · ↓ 뒤 칸 · 같은 블록 하나 더 · 빼기
- **블록 넣기와 사이에 넣기**
  - 아래 줄 **블록 넣기** (체인 보기): 시험 기능이 꺼져 있으면 첫 빈 칸의 넣기 창이 열림 (빈 칸이 없으면 '빈 칸 없음 · 블록을 빼면 넣을 수 있음', v0.30.0) · 켜져 있으면 체인이 '넣을 자리 고르기'가 됨 · 빈 칸의 `+n` (지금과 같음: 그 칸에 넣기 창) · 두 블록 사이 (그리고 1번 칸 앞, 14번 칸 뒤)에 `+ 여기에 넣기` 줄 (44 px) · 한 번 더 누르거나 자리를 고르거나 탭·보기를 바꾸면 끝남 · 표 보기에서는 지금처럼 넣기 창이 열림
  - 사이의 `+`는 시험 기능 스위치를 켰을 때만 보임
  - 사이에 넣기 창: 새 블록의 칸과 밀리는 블록, 걸리는 시간 한 줄 ('새 블록은 9번 칸 · 밀림: BBD Delay 9→10, AIR Reverb 10→11 · 약 3초') · 블록 목록과 찾기 · **자리만 비우기** · v0.34.2: 계획과 실행이 끌어 놓기와 같음 (`gpPlan` → `ordPlan` · `ordGo`): 자리를 바꾸는 블록이 가장 적은 쪽, 6개까지, 같은 종류 둘은 하나만 움직임 · `뒤로 밀기 | 앞으로 당기기`와 누를 때마다의 물음은 없어짐 (이 페이지 처음 한 번만 물음) · 안 되는 자리에는 단추가 없고, 되는 자리가 하나도 없으면 '사이에 넣기' 줄이 단추 대신 까닭을 말함
  - 하는 일: 자리 만들기는 블록 옮기기 (v0.25.0)의 길 그대로: 미는 블록들의 값과 모든 Scene의 그 칸 상태를 읽음 → 빈 칸에 가까운 블록부터 하나씩 [칸 비우기 → 옆 칸에 넣기] (체인 쓰기 블록당 2번, 한 번에 한 칸, 쓰기 전 체인·Rig 다시 읽기, 칸이 읽히면 다음 · v0.33.0부터 값과 배정은 다른 것만, 아래 '빠른 옮기기') → 화면 다시 읽기 → 블록마다 값 되쓰기 (키 하나씩) → Scene 상태 되쓰기 (다른 키만) → 되읽어 대조 → **대조가 다 맞을 때만** 비운 칸에 새 블록 넣기 (체인 쓰기 1번, 지금의 블록 넣기와 같은 길) → 새 블록 화면이 열림
  - 새 블록의 값은 기기 기본값, Scene 상태는 쓰지 않음 (그 칸에 남아 있던 상태를 그대로 보여 주고 블록 화면의 모든 Scene 켬/끔/그대로로 정함: 15 문서의 '그대로 금지' 원칙은 사용자가 고름)
  - 막는 경우 (요청 없이 이유 한 줄): 빈 칸 없음 · 밀 블록이 7개 이상 (6개까지) · 밀 블록이 옮기기를 못 하는 블록 (같은 종류 둘, 파일 블록 IR·클론·C-Verb·NAM, 넣지 않는 블록, 번호만 읽힌 블록) · 두 상태 Scene · 닿는 칸에 프리셋 불러오기 · 경로가 직렬 S가 아님 · 멈춘 옮기기나 비교 안 된 옮기기가 남음 · 곡 Rig
  - 값 읽기에 meta가 적은 키가 빠지면 시작하지 않음 (M01·M02), 대조가 다르거나 못 읽으면 `MV.diff`로 남아 첫 저장을 멈추고 새 블록은 넣지 않음 (M03·M04), 중간에 멈추면 빠진 블록·값을 못 되쓴 블록이 편집 탭 위 '확인할 것'의 **이어서**(새 블록까지)와 **처음대로**로 (옮기기와 같은 표식, 접속 사이 표식에도 글로 남음)
- **같은 블록 하나 더** (블록 화면 자리 줄, 시험 기능)
  - 쓰임: Scene마다 같은 이펙터를 다른 값으로 (블록 값은 Scene마다 저장되지 않음: 둘째 블록을 두고 Scene마다 하나만 켬, Scene 판 표의 '선택' 방식)
  - 조건 (v0.25.2 검토 그대로): 새 블록은 원래 블록의 뒤 칸에 (앞에 넣으면 둘째 이름 `… 2`가 원래 블록을 가리킬 수 있음) · 경로 직렬 S · 같은 종류가 체인에 하나뿐 · 파일 블록·넣지 않는 블록 아님 · 두 상태 Scene 없음, 두 칸에 프리셋 불러오기 없음 · 원래 블록이 모든 Scene에서 켬이나 끔 ('그대로'가 있으면 그 Scene 이름을 대고 막음) · 멈춘 옮기기·비교 안 된 옮기기 없음 · v0.34.2: 뒤 칸이 차 있으면 옆의 블록이 먼저 밀림 (사이에 넣기와 같은 계획, `dpMake`), 자리를 못 만들면 까닭을 블록 화면에
  - 창: '8번 Graphic EQ → 9번 칸에 같은 값으로' · **새 블록을 쓸 Scene** 고르기 (한 상태 Scene들, 처음은 지금 Scene) · 결과 미리 보기 ('A3: 새 블록 켬, 원래 블록 끔 · A1·A2: 새 블록 끔, 원래 블록 그대로') · '토글 스위치·페달 배정은 원래 블록만 가리킴' · **하나 더 넣기**
  - 하는 일: 원래 블록의 값·meta, 경로, 체인·FootSwitch·Rig를 읽어 조건을 다시 봄 → 뒤 칸에 같은 종류 넣기 (체인 쓰기 1번) → 1.5초 뒤 체인 확인, 화면 다시 읽기, 둘째 이름이 `<이름> 2`이고 원래 이름이 그대로인지 확인 → 새 블록 `On` 끔 (값을 맞추기 전에 소리가 겹치지 않게) → 값 복사 (meta가 적은 숫자·선택지·켜짐 키, `On`·`PresetName` 빼고, 모델 → 다른 키를 바꾸는 키 → 나머지 순서; 더블링 블록의 B쪽 키와 `Doubling`도 같은 길) → Scene 상태: 새 블록은 고른 Scene 켬·나머지 끔, 원래 블록은 고른 Scene만 끔 (다른 키만 보냄) → 되읽어 대조 (v0.27.1: 넣은 뒤 두 블록을 읽어 원래 블록 값·On 확인 → On 끔 되읽기 → 값 대조 → Scene 상태는 칸마다 조건 다시 확인 → 대조 → 원래 블록 끔, 아래 '쓰기 길 다듬기' · GPT 검토 v0.8.0: 고른 Scene에서 새 블록을 켜기 전·원래 블록을 끄기 전 값 다시 비교, 쓰기마다 경로 S)
  - 결과 한 줄: '하나 더 넣음: Graphic EQ 8번 → 9번 칸 (Graphic EQ 2) · 값 4개 맞음 · Scene 상태 3개 맞음 · 토글 스위치·페달 배정은 원래 블록만 가리킴 · 기기에 남기려면 저장' · 다르거나 못 읽은 키는 이름을 대고 `MV.diff`로 남김 (첫 저장 멈춤, 다시 읽기로 다시 비교)
  - 중간에 멈추면: 더 보내지 않고 멈춘 단계와 남은 일 ('9번 칸의 새 블록: 꺼짐, 값 일부만 복사 · 빼거나 값을 맞춘 뒤 저장')을 알림, 새 블록이 들어가 있으면 같은 표식으로 첫 저장을 멈춤 · Scene이 없는 Rig에서는 새 블록을 꺼 둔 채 값만 복사 · v0.27.2: 새 블록이 안 읽히면 보낸 것·안 보낸 것·읽은 칸을, 다른 블록이 읽히면 그 이름을 적고 첫 저장을 멈춤 ('바뀐 것 없음'은 아무것도 안 보냈을 때만)
- **시험 기능 스위치 하나** (편집 탭 아래, 처음은 꺼짐, 이 페이지 동안만): 블록 옮기기 (v0.34.2부터 스위치 없이) · 사이에 넣기 (자리 만들기) · 같은 블록 하나 더 · 실기 H-43 전 (넣은 블록이 그 칸의 Scene 상태를 이어받는지, 둘째 블록 이름, 토글 스위치·페달 배정이 따라오는지) · 빈 칸에 넣기·빼기·값·Scene 표는 스위치와 상관없이 지금처럼
- **메뉴가 가던 곳** (머리 줄의 메뉴 단추는 없어짐)

| 항목 | 새 자리 |
|---|---|
| 새 이름으로 저장 | Rig 탭 '지금 Rig' (복사본 만들기 옆, 저장과의 차이 한 줄) |
| 시험 기능: Rig 불러오기 | Rig 탭 (v0.26.0부터 있음, 메뉴 쪽 사본만 없앰) |
| 시험 기능: 블록 옮기기·사이에 넣기·하나 더 | 편집 탭 아래 |
| 옮기기 멈춤 · 다시 넣기 | 편집 탭 위 '확인할 것' (멈추면 편집 탭이 열림) |
| 이전 접속의 끝나지 않은 작업 · 끝나지 않은 작업 지우기 | 편집 탭 위 '확인할 것' |
| 기록 (최근 5개) | 리모컨 기기 탭 |
| 리모컨 매뉴얼 · 리모컨 닫기 · 판 번호 | 리모컨 기기 탭 (v0.26.0부터 있음) |

- **보내는 것** (모의 기기 기준, 읽기 수는 시험이 잼)

| 동작 | PUT·POST | 읽기 |
|---|---|---|
| 보기 전환, 탭, 쪽 넘김, 자리 고르기 켜고 끄기, 창 열기 | 0 | 0 (사이에 넣기·하나 더 창은 경로 읽기 1건, 화면 읽기당 한 번) |
| 체인 보기의 켜짐 표시 | 0 | 블록당 GET 1 (화면 읽기당 한 번, 많아야 14), 블록 화면 닫은 뒤 1 |
| 노브 −/+ · 켜짐 · 숫자 · 끌기 | 값 PUT (키 하나, 끌기는 80 ms에 하나까지) · v0.30.0: 먼저 읽은 값이 화면과 다르면 0 | 쓰기 전 Rig 1 (끌기는 2초 창), 손 뗀 뒤 값 1 · v0.30.0: −/+ · 켜짐 · 끌기는 블록을 읽은 지 2초가 지났으면 그 블록 1을 먼저, 값이 화면과 다르면 Rig 1까지만 (숫자 입력은 전과 같음) |
| 사이에 넣기 (블록 N개 밀기, N ≤ 6, v0.34.2) | 체인 PUT 2N + 값 PUT (v0.33.0: 다르게 읽힌 키만) + FootSwitch PUT (달라지는 키만, 많아야 N × Scene 수) + 체인 PUT 1 (새 블록) · POST 0 | 블록당 meta·값, 체인, FootSwitch, 쓰기마다 Rig (v0.33.0: 쓰기 4개까지 한 번, 끝날 때까지 체인·FootSwitch·블록 값을 0.25초마다) |
| 자리만 비우기 | 위에서 새 블록의 체인 PUT 1을 뺀 것 | 같음 |
| 같은 블록 하나 더 | 체인 PUT 1 + 값 PUT (1 + 복사할 키 수) + FootSwitch PUT (많아야 Scene 수 + 1) · POST 0 | meta·값, 체인, FootSwitch, 쓰기마다 Rig, 끝에 새 블록 값 1 (모의 기기: GET 47 · PUT 9) |
| 저장·새 이름으로 저장 (사이에 넣기 표식이 있을 때, v0.27.2) | 물음 때와 배치가 같을 때만 POST 1 | 물음 뒤 체인 GET 1 + Rig (표식이 없으면 전과 같음) |
| 끝나지 않은 작업 지우기, 스위치 | 0 | 0 |
| 기기 따라가기 (스위치, 리모컨 연주 탭, v0.32.0 · v0.34.2부터 켠 상태가 이 폰에 남음) | 0 | GET Rigs 1 + GET FootSwitch 1, 3초마다 (답이 1초를 넘거나 없으면 6초, 12초까지) · 누르거나 보내는 동안 0 · 못 읽으면 아무것도 안 바꿈 · 다른 Rig면 화면 읽기 한 번 |

- **Rig 불러오기 다듬기** (v0.26.0 검토의 남은 지적)
  - 고침: ① 지난 접속 표식만 남았을 때의 거절 문구 → '이전 접속의 끝나지 않은 작업이 남아 불러오기 막음 · 편집 탭에서 지우기 또는 저장' ② 응답에 ID 목록은 있고 `loadedID`가 없으면 ID 순서를 확인할 수 없으므로 이름 형식으로 (늘 막히던 것) ③ ID 목록의 빈 자리 (null·빈 글자)는 그 Rig만 이름 형식으로, 이름 형식이 504였으면 'ID 목록에 빈 자리가 있어 불러오기 막음' ④ 504가 아닌 실패 (응답 없음·오류)도 1.5초 기다린 뒤 읽어 '기기는 X 열림 / 그대로 / 요청과 다름'을 말함 ⑤ 저장 안 한 변경을 물은 뒤에는 Rig 목록을 한 번 더 읽어 지금 Rig·대상이 그대로일 때만 보냄 ⑥ 길게 누름 600 ms가 찼을 때 단추가 그대로인지 (화면에 있고, 켜져 있고, 같은 Rig를 가리키는지) 다시 봄
  - 기록만: 3초 넘게 걸리는 기기는 '기기는 그대로'로 보임 (H-45에서 걸리는 시간을 본 뒤 정함, 지금은 다시 읽기로 확인) · 리모컨 기기 탭의 응답 시간과 머리 줄의 응답 시간이 다를 수 있음 (마지막 요청과 마지막 화면 읽기의 차이)
- 이번 판에 없는 것: 튜너·루퍼·Setlist·전역 설정 (API 보고서 H-45 ③ 뒤) · Scene 이름 (H-44 뒤) · 체인 줄에서 켜고 끄기 · 뒤 칸이 찼을 때 자리 만들기와 하나 더를 한 번에 · 더블링 B쪽 키만 묶은 쪽 (키 이름 확인 뒤) · 매뉴얼 탭 (v0.28.0)
- 만들며 정한 것 (시험 W45 chain·knob·load·ins·dup·menu, 25 문서 §0)
  - 노브: 보이지 않는 슬라이더는 칸 위에 겹쳐 둠 (화면 낭독기·같은 쓰기 길) · 눈금은 `touch-action: pan-y` (v0.34.2: 옆으로 끌면 값, 위아래로 밀면 창이 넘어가고 아무것도 보내지 않음) · 손을 뗐을 때 값이 그대로면 보내지 않음
  - 체인 보기: 켜짐 읽기 수는 Scene 음량의 읽기와 나눠 셈 (시험) · Scene을 부르면 켜짐 글자를 다시 읽음 · 다시 읽을 블록은 모아 두고 한 번에 하나씩
  - 사이에 넣기: 체인 끝 (14번 칸 뒤) 자리는 '뒤에 빈 칸 없음'처럼 막는 까닭 한 줄 · 막는 까닭은 블록 옮기기의 `moveOk` 문구를 그대로 씀
  - 하나 더: 대조가 다르면 원래 블록 상태를 담은 `MV.diff`로 첫 저장을 멈춤 · 블록 옮기기 쪽 문구는 고치지 않음 · 페이블 검토: 블록 이름은 리모컨이 체인 순서로 붙이므로 이름끼리 견주는 확인은 늘 맞음 → 새 블록에 쓰기 전에 원래 블록 (`<이름>`) 값을 읽어 넣기 전과 견주고, 다르면 기기가 이름을 반대로 붙인 것으로 보고 어느 블록에도 쓰지 않음 (원래 값이 기본값과 같으면 구별되지 않지만 두 블록 값이 같아 소리는 같음, H-43)
  - 리모컨 닫기: 사이에 넣기 끝의 새 블록과 블록 넣기의 체인 쓰기는 닫은 뒤에 보내지 않음 (페이블 검토)
  - Rig 불러오기: 이름 형식으로 물러날 때 그 형식을 기억하지 않음 (다음 불러오기는 ID 형식부터) · 저장 안 한 변경을 물은 뒤의 다시 확인은 지금 Rig와 대상 이름·ID 모두 · 응답 없는 실패도 1.5초 뒤 읽음

### 쓰기 길 다듬기 (v0.27.1, 2026-12-21, GPT 검토 v0.7.0)

- 닫은 뒤 쓰기 0: 쓰기 직전 Rig 읽기 (`gate`, `fresh`) 뒤와 복사본 만들기·Scene 부르기 (`playFire`)·Rig 불러오기 (`rigLoad`)의 읽기 뒤에 리모컨 닫기 (`S.off`)를 다시 봄 → 닫혔으면 보내지 않고 조용히 멈춤 (`offErr`, `S.busy` 풀림) · 이미 나간 요청은 그대로 · 다시 열면 '리모컨을 닫아 멈춤' · 저장·새 이름으로 저장은 누른 때의 닫기 상태를 기억해, 값이 나가기를 기다리는 사이에 닫아도 보내지 않음 (최종 검토)
- 변경 여부 미확인: 체인을 바꾼 뒤 화면을 못 읽으면 블록 옮기기 (`MV.pend.unk`)·하나 더 (`MV.diff.unk`)는 '바뀐 것 없음'이라 하지 않고 표식으로 남겨 첫 저장을 멈춤 · 다시 읽기가 칸을 보고 표식을 바꿈 (옮기기: 빠진 블록과 다시 넣기, 하나 더: 새 블록이 없으면 표식 지움, 있으면 대조)
- 하나 더 순서와 구분 규칙
  - 시작 전: On이 bool이 아닌 블록 (meta·값, 읽기만 포함)은 시작 안 함
  - 넣은 뒤 '두 블록 확인': Scene이 있으면 Scene 칸 대응 (`S.scn.ok`)이 확인돼야 함 → 원래 블록 (`<이름>`)을 읽어 복사할 키와 On이 넣기 전과 같아야 함 (다르면 이름이 반대거나 기기에서 바꾼 것, 어느 블록에도 쓰지 않음)
  - 구분 근거: FootSwitch `Scene<n>_<i>_Effect`가 둘째 칸을 '<이름> 2'로 적음 → 기기가 구분 · 아니면 두 블록 값이 다름 → 값으로 구분 · 둘 다 아니면 (값·On이 같고 칸 이름이 종류만) 알림 '두 블록 값이 같아 이름으로 구분 못 함 · 새 블록 값을 바꾼 뒤 소리로 확인'을 달고 진행
  - 쓰기마다 되읽기: On 끔 → 꺼졌는지 · 값 → `mvCmp` · Scene 상태 → 칸마다 `dpScene` 다시 (프리셋 불러오기·두 상태·그대로가 생기면 멈춤) → 새 블록 Scene 상태가 보낸 대로일 때만 원래 블록 끔 · 첫 읽기가 다르면 0.5초 뒤 한 번 더 읽고, 그래도 다르면 멈춤 (다시 보내지 않음)
- 표식 저장 실패: `flexrig.remote.hold.v1` 쓰기가 실패하면 `HOLD.fail` · 상태 줄 '끝나지 않은 작업을 이 폰에 못 적음 · 닫기 전에 확인하거나 저장' · '확인할 것' 안내 (`#frr-hf`) · 다음 상태 표시마다 다시 시도 · 여러 단계 작업 (옮기기·사이에 넣기·하나 더·자리 바꾸기)의 물음 끝에 '이 폰에 끝나지 않은 작업을 못 적음: 도중에 페이지를 닫으면 다음 접속에서 알리지 못함' (`holdWarn`) · 저장 공간이 아예 없으면 상태 줄은 그대로
- Rig 불러오기 ID 검사: 누른 뒤 읽은 Rigs에서 ID가 서로 다르고, 대상 ID가 고를 때 이름 옆에 있던 ID와 같아야 보냄 · 아니면 POST 0 ('같은 ID가 둘이라 불러오기 막음' / 'ID가 고를 때와 다름 · 다시 읽음')
- 사이에 넣기 실패 표식 (`IN.left`): 옮기기는 맞았는데 새 블록이 안 들어가면 '블록 n개 옮김 · 새 블록 넣기 실패' · '확인할 것'에 빈 칸에 다시 넣기 (체인 PUT 1) · 이대로 두기 (요청 0) · 첫 저장을 멈추고 둘째 저장은 '새 블록 없이 저장'으로 물음 · 표식이 있는 동안 다른 사이에 넣기와 Rig 불러오기는 막음
- Scene 음량의 체인 응답 조건: ModuleType1~14 중 하나라도 없으면 보류 ('체인 응답에 칸이 빠짐 (n번) · Scene 음량 보류 · 다시 읽기') · Routing 키가 없는 응답은 v0.25.1 정책대로 보냄 (있고 S가 아니면 보류) · 블록 옮기기·사이에 넣기·하나 더는 그대로 Routing S가 있어야 함
- 가로 배치: `@media (orientation:landscape) and (max-height:500px)`에서 리모컨 연주 탭은 왼쪽 Rig 36 % · 오른쪽 Scene 64 %, 아래 줄은 한 줄 (편집 탭은 단추 왼쪽 · 탭 오른쪽) · 긴 Scene 이름은 단추 안에서 줄임 · 세로는 그대로
- 창 포커스: 창을 열면 연 단추를 기억하고 (`S.back`, iPhone은 누름에 포커스가 없어 고른 칸·Scene으로) 창에 포커스, 뒤 화면은 inert·aria-hidden (상태 줄 `#frr-st`는 남김) · Tab/Shift+Tab은 창과 아래 줄 안에서 돎 · Esc는 닫기와 같음 (한글 조합을 끝내는 Esc는 입력 칸 몫) · 닫으면 연 단추로 · inert는 Safari 15.5 이후
- Scene 창 순서: 부르기 → Scene 음량 → 앰프 A/B → 칸마다 켬·끔·그대로 → 켬·끔 복사 · 자리 바꾸기 (멈춘 자리 바꾸기가 있으면 그 상자는 칸 위) · 블록·Scene 창 끝에 '아래 줄의 저장: … Rig 전체를 기기에 저장', 아래 저장 단추 이름 'Rig 전체 저장'
- GPT 검토 v0.8.0 (병합 전)
  - Rig 불러오기: 저장 안 한 변경을 물은 뒤 다시 읽은 목록도 ID 중복을 봄 (ID로 부르는 누름만), 중복이면 '물음 사이에 Rig 목록이 바뀜 (같은 ID가 둘) · 불러오기 안 보냄 · 다시 읽음'
  - 사이에 넣기 표식 (`IN.left`) 세 상태: 빈 칸 · 다른 블록 (`블록 #n`도) · 못 읽음 · 요청한 블록이 읽힐 때만 풀림 · 다른 블록이면 첫 저장을 멈추고 다음 저장은 그 블록 이름으로 물음 · 다시 넣기 직전 확인 (`gpSet`): 시험 기능 스위치 · 경로 S (`fresh`가 Routing을 줌) · 옮긴 직후 배치 (`l.ref`, 14칸 모두) · 다르면 PUT 0과 보류 줄 · 이유를 이미 알면 단추 대신 까닭
  - 하나 더: 준비의 체인 읽기 1회 줄임 (경로는 `fresh`에서) · 체인 쓰기 (`op.pre(sl, f)`)와 Scene 키 (`dpKey`)마다 경로 S · 고른 Scene에서 새 블록을 켜기 전과 원래 블록을 끄기 전에 새 블록 값 다시 비교 (`mvCmp`, 원래 블록 끄기 전에는 On을 뺌: 새 블록을 그 Scene에서 켠 뒤라 기기가 On에 비출 수 있음, 최종 검토) · 멈춘 뒤 고른 Scene의 두 칸 상태와 '둘 다 켬: A3 부르기 전에 Scene 표에서 한쪽 끔' (`MV.diff.words`, 확인할 것의 '하나 더 확인 필요'), 역쓰기 없음 · 블록 옮기기는 경로를 보지 않음 (그대로)
- 실기로 볼 것: H-41 (가로), H-42 (Chain 응답 키, 직렬 Rig의 Routing 'S'), H-43 (On 끔·칸 이름·같은 값 알림·넣기 실패·다른 블록이 들어가는지·도중에 바뀐 값), H-45 (RigIds, 닫은 뒤 쓰기)

### 쓰기 길 다듬기 (v0.27.2, 2026-12-22, GPT 검토 v0.9.0)

- 하나 더 (`dpKey`): Scene 키를 쓰기 전마다 두 칸이 원래 블록 (`<종류>`)과 '<종류> 2'로 읽히고 같은 종류가 2개인지 봄 (아니면 '칸이 바뀌어 있음'으로 멈춤) · 조건 확인 (`check`) 뒤 한 상태 Scene 구성이 시작할 때 고른 것과 같은지 ('Scene 구성이 시작할 때와 다름') · 보낸 Scene 키 수를 셈 (`m.sk`)
- 하나 더가 멈춘 뒤 (`dupStop`): 새 블록 칸에 다른 블록 (또는 키 없음) → '9번 칸에 Graphic EQ 대신 Para EQ 2 읽음 · 체인 보기에서 지금 배치 확인 뒤 저장' · 빈 칸이고 새 블록을 꺼 둔 뒤 → '… 지금 안 읽힘 (빈 칸) · 보낸 것: … · 안 보낸 것: … · 체인 보기와 Scene 표 확인 뒤 저장' · 둘 다 `MV.diff`로 첫 저장을 멈춤 · '바뀐 것 없음'은 체인 쓰기를 안 보냈거나, 빈 칸이고 새 블록을 끄기 전일 때만
- 하나 더 끝 줄: 마지막 대조가 다르면 '하나 더 넣음 … · 비교 안 된 것이 있어 첫 저장은 멈춤 · 다시 읽기로 비교' · 켜짐(On) 검사는 그대로 (원래 블록 끄기 전 다시 비교에서만 뺌, v0.27.1)
- 저장·새 이름으로 저장 (`layGate`, [T9] `GUARD.lay`): 사이에 넣기 표식이 있으면 물음 전에 배치를 적어 두고, 값이 다 나간 뒤 (`settled`) 리모컨 닫기를 먼저 보고 (`off0`) 체인을 읽어 14칸 모두 견줌 (이름 없는 블록 '#k'는 번호로) · 다르면 POST 0, 화면은 못 읽은 것으로 (다시 읽기) · 표식이 없으면 전과 같이 `gate()`만
- Rig 불러오기: ID로 부르는 누름은 물음 뒤 목록에서 loadedID가 남아 있고 지금 Rig의 이름과 그 ID가 같은 줄에 있어야 보냄 (아니면 '물음 사이에 Rig 목록이 바뀜 (지금 Rig의 ID가 목록과 다름) · 불러오기 안 보냄 · 다시 읽음')
- 되돌려 쓰기·다시 보내기 없음 (검토의 경계 줄) · 실기로 볼 것: H-43 (새 블록이 도중에 체인에서 사라지는지, 지금 Scene에 켠 뒤 On)

### 쓰기 길 다듬기 (v0.29.0, 2026-12-22, GPT 검토 v0.10.0)

- Scene 복사·자리 바꾸기 (A10): 누른 때 화면이 보여 준 두 Scene (모든 Scene이면 전부)의 이름·상태 수·칸 번호 기준·14칸 켬/끔/그대로·불러올 프리셋·앰프 A/B를 적어 두고, 첫 쓰기 전에 이미 하던 다시 읽기와 견줌 · 다르면 PUT 0, 무엇이 바뀌었는지 적고 '안 보냄 · 다시 고르기' (전에는 A1 이름이 바뀌어도 10건을 옛 이름으로 보냄) · 읽기는 늘지 않음, 정상일 때 요청은 v0.28.0과 같음 · 첫 쓰기 뒤에 기기에서 바꾸는 것까지는 막지 못함
- Scene 창: 블록 줄을 한 줄로 (이름 왼쪽, 켬·끔·그대로 오른쪽) · 부르기 아래 '켬·끔 복사'·'자리 바꾸기' 이동 단추 (요청 0)
- 말 나누기: 켬·끔·그대로 = Scene에 적힌 것 ('Scene 배정', 앞 절들의 'Scene 상태'), 켜짐·꺼짐 = 기기에서 지금 읽은 것 ('지금'), 저장은 다시 읽은 뒤에만 '저장함' (v0.30.0, 저장 전에도 기기의 dirty가 꺼져 있던 변경은 '저장 보냄 · 기기 응답 정상')
- 실기로 볼 것: H-41 (Scene 복사·자리 바꾸기), H-43

### 사실대로 말하기와 멈춘 작업 (v0.30.0, 2026-12-23)

- 방금 줄: 값·켜짐·모델은 되읽은 뒤 한 키에 한 줄 (마지막 값) · 되읽은 값이 다르면 '기기 값 다름 · … 보냄 … · 읽음 …' · 요청은 늘지 않음
- 저장 안 한 변경: 기기의 dirty, 저장 안 한 Scene 변경, 이 페이지가 보낸 값 가운데 하나라도 있으면 표시 · Rig 이름·ID와 함께 이 주소의 저장소에 남아 다시 열어도 보임 · 저장 확인, 다른 Rig, 불러오기로 지워짐
- 낡은 값: 블록을 읽은 지 2초가 지난 뒤의 −/+·켜짐·노브는 그 블록을 먼저 읽음 (GET 1회 추가) · 다르면 PUT 0, 기기 값을 보여 줌 · 숫자 입력과 목록 고르기는 값 전체를 보내므로 그대로
- 멈춤과 '확인할 것 n' (v0.32.0): 긴 작업 (켬·끔 복사 · 모든 Scene · 자리 바꾸기 · 블록 옮기기 · 사이에 넣기 · 하나 더) 동안 아래 줄 첫 단추가 '멈춤' · 누르면 다음 쓰기부터 안 보냄, 이미 나간 요청은 답까지 받음, 다시 보내기·되돌리기 없음 · 마지막 쓰기가 나가면 꺼짐 (v0.33.0 옮기기는 1.5초 기다림이 끝날 때까지 켜져 있음, 아래 '빠른 옮기기') · 하나 더에서 둘째 쓰기까지 나가는 두 곳: 새 블록 넣기와 끄기, 고른 Scene의 새 블록 켬과 원래 블록 끔 · 남은 것은 편집 탭의 '확인할 것' 상자에 두고, 나머지 탭은 제목 줄에 그 줄 수를 '확인할 것 n'으로 보여 줌 (누르면 상자로, 쓰기 0) · 정상으로 끝난 작업의 요청은 v0.31.0과 같음 (v0.33.0의 옮기기와 사이에 넣기는 다름)
- Scene 음량: 지금 줄의 단추는 화면이 보여 준 Scene과 기기의 LastScene이 다르면 PUT 0, 이어지는 빠른 누름도 안 보냄 (1초)
- 멈춘 켬·끔 복사·모든 Scene: 남은 키를 멈춘 자리 바꾸기와 같은 기록 (`flexrig.remote.hold.v1`의 `cp`)에 둠 · 이어서 = 체인·FootSwitch·Rig를 읽고 하나라도 바뀌었으면 PUT 0 · 지금대로 = 기록만 지움 · 끝날 때까지 다른 복사·자리 바꾸기·Rig 불러오기는 기다림 · 첫 저장은 멈추고 다음 저장은 그 사실을 넣어 물음
- 화면을 다시 보았을 때의 읽기는 긴 작업 (`S.job`)이 끝난 뒤에 · 응답 없음(status 0) 뒤 1·2·4초 다시 읽기는 GET만, 누르거나 닫으면 그만둠, 401·403은 다시 안 함
- 기기나 연결이 바뀌었을 때 (v0.34.2): 읽은 Rig가 화면의 Rig와 다르면, 또는 열린 창의 칸에 다른 블록이 있으면 창을 닫고 한 줄로 알림 (`S.made`: 창을 연 때의 Rig와 칸 · 여기서 한 체인 쓰기는 창이 그대로) · 누른 것에 답이 없거나 5xx면 화면을 한 번 읽음 (`reread`, GET만) · 연결 끊김 동안에도 멈춘 작업의 기록은 고쳐 쓰고 지우지는 않음 · 아직 아무것도 못 읽었으면 연주 · 편집 · Rig에 까닭 전체와 다시 읽기 단추
- 지금 Scene에서만 켬: 지금 Scene은 켬, 나머지는 끔을 키 하나씩 보내고 되읽음 · 지금 Scene이 그 사이 바뀌었으면 PUT 0 · A3 다시 부르기는 사용자가 누를 때만 SceneActive 하나
- 실기로 볼 것: 값·블록·Scene을 쓴 뒤 dirty가 켜지는지 (H-16), 발로 바꾼 Scene이 LastScene에 언제 나타나는지, 켬으로 바꾼 칸이 부른 뒤에 들리는지 (H-41)

### 덜어내기 (v0.31.0, 2026-12-23)

- 말: 확인 전 기능 = 시험 기능, 표식 = 끝나지 않은 작업, 대조 = 비교 (이 문서의 앞 절에 남은 '대조'는 일하는 방식을 적은 말) · 논리와 요청은 그대로 (글자만 바뀜)
- 묻는 창 (저장 · 빼기 · 복사 · 자리 바꾸기 · 지금대로)은 `window.confirm` 그대로, 글은 Rig 이름 먼저 한 줄에 한 가지 · 저장은 '기기에 저장된 TST-YOU를 지금 값으로 덮어씀'과 확인 안 된 값·멈춘 작업을 한 줄씩
- 낮은 화면 (600 px 이하): 지금 Scene 상자 한 줄 · 가로 (500 px 이하): 머리글은 들어갈 때만 한 줄, 상태 글은 자르지 않음 · 곡 Rig의 '읽기만' 띠는 이름표와 겹쳐 뺌 (다른 까닭은 그대로)
- 리모컨 연주 탭: Rig 불러오기가 꺼져 있으면 'Rig 2/3 · Rig 목록' (요청 0), 켜면 이전·다음
- 복사본 이름: 한글이 빠지면 '한글은 못 씀: 영문 이름으로 고쳐 적기', 끝나면 '레몬' → TST-RIG 복사함 (saveRigAs 인자는 그대로)

### 빠른 옮기기 (조사와 결정 2026-12-30 · v0.33.0에서 만듦 · 끌어 놓기는 v0.34.0)

사용자: "플렉스프라임 기기에서는 이팩터 이동이 빠르고 바로 되는데 리모컨은 느린 이유?" · "버튼 누르지 않고 바로 이동은 어려운건가"

- 까닭: 기기는 안에서 순서만 바꿈 · 기기 API에는 옮기기 메서드가 공개된 것이 없어 [S12·S88·S166·S167] 리모컨은 빼기 → 넣기 → 값과 Scene 상태 되쓰기 · 걸리는 시간의 절반쯤은 체인 쓰기마다 기다리는 1.5초 (`SETTLE_MS`)
- 만들기 전 시험판에서 잰 시간 (모의 기기, 요청 하나 45 ms, 기기의 체인 쓰기 50 ms로 둠, 실물 미확인) · v0.33.0을 만든 뒤 잰 것: 한 칸 2.1초, 사이에 넣기로 블록 3개 밀기 2.5초, 블록 넣기 · 빼기 0.2초 (v0.32.3은 8.4 · 14.0 · 1.7초)

| 옮기기 | v0.32.3 | 고친 시험판 |
|---|---|---|
| 한 칸 (블록 2개) | 9.3초 | 2.6초 |
| 블록 셋을 넘어 | 18.6초 | 3.6초 |
| 앰프와 캐비닛 자리 바꾸기 | 14.5초 | 2.6초 |
| 앰프와 캐비닛이 든 넷 | 23.8초 | 3.6초 |
| 기기의 체인 쓰기가 0.9초면 | | 5.7~9.8초 |

- 공개 자료에서 새로 안 것 [커뮤니티, 우리 기기 미확인]
  - 넣은 블록은 잠시 뒤 값이 기본값으로 돌아감 ('조금 기다려 읽고, 안 남은 것을 다시 쓰기') [S166] · 1.5초는 S166의 확인 간격이지 잰 값이 아님, S88은 0.09~1초 간격으로 체인을 읽어 두 번 같으면 넘어감
  - 블록 값은 PUT 하나에 키 여러 개가 됨 (S88·S166·S167이 Flex Prime 5.2에서 씀), 체인 칸 여러 개를 한 PUT에 넣은 예는 없음
  - 같은 종류의 둘째 블록은 목록에서 다른 항목 ('Para EQ 2', 번호와 경로가 다름) [S167] → 기기가 그렇게 읽으면 옮길 때 섞이지 않음
  - 이미 있는 종류의 번호를 다른 칸에 쓰면 기기가 그 블록을 옮김 (NAM에서 관찰 [S88], 값이 남는지는 없음) → 쓰기 한 번으로 옮기는 길일 수 있음, 시험 전에는 안 씀
  - 공식 편집기에서도 블록을 끌어 순서를 바꿈 [공식 5.2 설명서 4.22.1], 그때 보내는 요청은 공개된 것 없음
- 빠른 옮기기 (v0.33.0, 리모컨 [T3] `mvGo`: ↑ 앞 칸 / ↓ 뒤 칸 · 사이에 넣기 · 다시 넣기가 함께 씀)
  1. 체인 (`mvChain`): 체인과 Rig를 함께 읽어 (`mvLook`) 14칸 번호와 경로 (Routing)가 기대와 같을 때만 한 칸 쓰기 → 0.06초마다 다시 읽어 칸이 바뀌면 다음 단계로, 길어도 1.5초 (`mvPoll`) · 1.5초 기다림은 마지막 블록이 읽힌 때부터 한 번, 값 쓰기와 함께 흐름
  2. 값과 Scene 배정 (`mvConv`): 체인 · Rig · FootSwitch · 옮긴 블록들을 함께 읽고 다른 것만 씀 · 0.15초 넘게 떨어진 두 읽기가 같을 때만 · 순서는 모델 (Type) → Doubling · Mode · Sync → 나머지 → 켜짐 → Scene 배정 · 한 번에 4개까지, 요청 하나에 키 하나, 1초 안에 보낸 Rig 읽기 뒤에만
  3. 한 번 더 쓰기: 옮기기 한 번 안에서, 우리가 쓰기 전 값으로 되돌아간 키만 (켜짐은 그 블록의 다른 키도 되돌아갔을 때만), 세 번째 없음 · 그 밖의 다른 값 (손으로 바꾼 값)은 '다름'으로 알림 · 작업이 끝난 뒤 · 멈춤 · 닫기 뒤의 되쓰기는 전처럼 없음
  4. 끝: 마지막 블록이 들어간 뒤, 그리고 기기가 스스로 바꾼 값이 있으면 그 뒤로 1.5초 동안 조용하면 화면을 읽어 비교 · 계속 바뀌면 마지막 쓰기 6초 뒤 비교
  5. 멈춤: 기다림이 끝날 때까지 됨 · 쓸 것이 남았으면 멈춘 옮기기 (다시 넣기, 다 맞던 블록도 함께: 뒤늦게 기본값으로 돌아갈 수 있음), 다 쓴 뒤면 더 쓰지 않고 비교한 뒤 끝남 · 이미 나간 쓰기는 많아야 두 묶음 (8개) · 답을 못 받았거나 닫기 직전에 나간 체인 쓰기는 1.5초가 지난 뒤 체인을 읽고 멈춘 것을 적음 (늦게 빠지는 블록도 이름이 남음)
  6. 도중에 Rig가 바뀜: 다음 쓰기 없음 · 그 Rig에 들어갔을 수 있는 것을 멈춘 줄 맨 앞에 적고 (`S.went` → `S.wentAt`) 그 Rig의 첫 저장이 멈춤 · 블록 넣기 · 빼기 (`chainSet`)도 같음
  7. 도중에 Scene이 바뀜: 옮긴 블록의 켜짐은 그 Scene 배정 (켬 · 끔, 그대로면 처음 읽은 값) · 끝 줄 'Scene 바뀜 · 켜짐은 A2 배정대로'
  8. 체인 쓰기가 1.5초 안에 안 읽히면 멈추고 블록 이름을 적음 · 그 페이지에서는 칸마다 1.5초 (`MV.slow`)
  9. 끝난 뒤 읽기 (`mvOwed`): 3초 뒤, 또는 다음 옮기기 · 저장 · 새 이름으로 저장 앞에서 옮긴 블록 값을 한 번 읽음 (켜짐과 그 사이 여기서 바꾼 키는 뺌) · 다르면 `MV.diff`: 첫 저장이 멈춤 · 답이 없으면 그 저장 (옮기기)만 한 번 멈추고 읽을 것은 남음
  10. 둘째 블록 (`twinWhy`): 목록에 '<이름> 2'가 있으면 이미 있는 종류의 번호를 다른 칸에 쓰지 않음, 0건 · 블록 넣기 · 사이에 넣기의 새 블록 · 빈 칸에 다시 넣기 · 하나 더 · 'Para EQ: 2번 칸에 있음 · 둘째는 Para EQ 2 고르기' · 옮기는 동안 기기가 둘째의 이름을 바꾸면 멈추고 '어느 블록인지 모름 · 기기에서 Rig 다시 불러오기' (다시 넣기 없음)
  11. 블록 넣기 · 빼기 (`chainSet`): 칸이 바뀐 것이 읽히면 화면을 읽음 · 새 블록의 값과 모델은 넣고 1.5초 뒤 보냄, 그때 체인을 한 번 더 읽어 블록이 없으면 '넣지 않음' · 1.5초 안의 저장은 이 읽기를 먼저 함 (`hotHeld`), 블록이 없으면 '저장 안 함' · 하나 더는 두 블록을 보기 전 1.5초 그대로
  12. API 확인 보고서의 두 줄 (요청 0): `mv | runs 1 | pace fast | step ms 40/52/61 (4) | self 0 | again 0 | lost 0 | late 0` (작업 수, 체인 쓰기가 읽히기까지 최소/중간/최대, 기기가 스스로 바꾼 값, 두 번째 쓰기, 사라진 체인 쓰기, 끝난 뒤 다름) · `twin | list2 40 | chain Para EQ 2@11 own` (목록의 둘째 항목 수, 체인의 둘째 블록이 자기 번호 `own`인지 첫째와 같은 번호 `same`인지)
- 끌어 놓기 (v0.34.0, 리모컨 [DG], v0.34.2부터 묻지 않고 시작): 아래 '새 화면' 소절
- 기기에서 확인할 것 (H-43): 끌어 놓은 뒤와 되돌리기 뒤의 리모컨 화면 → 짝 블록 하나를 옮긴 뒤 두 블록의 값 → 같은 페이지의 API 확인 화면 (걸린 시간, 'Para EQ 2'의 번호) → 기기 화면 사진

### 새 화면 (v0.34.0, 2027-01-01): 한 화면 · 종류 · 고르기 · 끌어 놓기

사용자 (2026-12-29): "이펙터 설정하는거도 이름순이 아니라 종류별로 묶어서 선택할 수 있으면 좋고 · 씬이나 여러 묶는거도 되었으면 함 · 순서도 여전히 드래그 안되고 · 인터페이스가 전반적으로 허접함"

- 바뀐 앞 소절: '편집 탭 (v0.27.0)'의 보기 전환 (체인 | Scene 표), 아래 줄의 다시 읽기 · 블록 넣기 · 저장, 시험 기능 스위치를 켜야 보이던 단추는 이 소절로 바뀜 · 요청, 되쓰기, 확인할 것, 안전 규칙은 그대로
- 틀
  - 위 줄 (52 px): Rig 이름 · 연결 점 · 고르기 (편집 탭, TST Rig) · 다시 읽기 · 저장 (곡 Rig는 복사본 만들기) · 긴 작업 동안은 멈춤 · 고칠 것이 있을 때만 저장이 강조색
  - 아래: 방금 한 줄 · 탭 넷 · 가로 (높이 500 px 이하)는 탭이 왼쪽 세로줄, 신호 길은 가로
  - 편집 탭: 앰프 A/B · IN · 블록 줄 · 블록 넣기 (빈 칸 +n) · 사이에 넣기 · OUT · 블록 줄마다 종류의 판 (켜짐은 채움, 꺼짐은 테두리), 이름, 칸 번호와 종류, Scene 칸 ● ○ –, 손잡이 · 지금 Scene은 세로 띠
  - '배정과 다름 Amp 외 1': 지금 켜짐이 지금 Scene 배정과 다른 블록의 이름과 나머지 수 (v0.34.2), 블록을 다 읽은 뒤에만 · 그때 'A3 다시 부르기'도 나옴 · 요청 0 추가
  - 켬·끔 복사 뒤 되돌리기 (v0.34.2): 다음 쓰기 · 탭 · 다른 Rig나 체인까지, 복사 전에 읽은 값을 같은 길 (`sceneBatch`)로 · 빼기는 되돌리기가 없고 물음에 그 길을 적음
  - 리모컨 연주 탭: 지금 Scene을 크게, Scene 단추마다 Scene끼리 다른 블록과 앰프 A/B
  - 새 색은 종류 13가지 (와우·필터부터 그 밖까지) · 그림과 이름이 함께 나와 색만으로 알리는 곳 없음 · 기기의 블록 색은 모름
- 종류 (`var KD`, tools/build.py `remote_kinds`)
  - data/block_params_community.json의 136개를 종류 12개에 한 번씩, 드라이브 · 모듈레이션 · 보컬·신스는 소제목 · 개수가 안 맞으면 빌드가 멈춤
  - 기기 목록이 기준, 표는 순서만: 표에 없는 이름은 낱말로 종류를 정하고 안 되면 그 밖 · '<이름> 2'는 첫째 다음
  - 블록 넣기 · 사이에 넣기가 같은 목록 · 종류나 찾기는 숨기기만 함 (요청 0) · 고르면 전과 같은 요청
- 모델 고르기 (`var MD`, `remote_models`): Amp · ReValver Amp의 Type · Type2, Cab · ReValver Cab의 CabType · MicType (둘째 키 포함) · data/flexprime_models.json의 원본 이름, 제조사별 · 12개가 안 되는 목록은 한 줄로 · 기기가 준 목록의 번호를 보냄 · 표에 없는 이름은 그 밖 · 다른 선택 값은 전과 같은 목록
- 고르기 (리모컨 [SL])
  - 켬 · 끔 · 그대로, 고른 Scene에서만 켬: `sceneBatch` 하나 · 다른 키만 하나씩 · 키 하나마다 Rig 읽기, 세 개마다 체인 읽기 · 두 상태 Scene은 건너뛰고 끝 줄에 적음
  - 고른 Scene에서만 켬은 지금 Scene이 화면과 다르면 0건
  - 빼기: 한 번 묻고 뒤 칸부터 `chainSet` 하나씩 · Rig와 블록은 누른 때의 것, 쓰기 직전 체인에서 다르면 멈추고 '남음'에 이름 · 답을 못 받으면 1.5초 뒤 다시 읽어 빠진 것만 '뺌', 그 읽기도 안 되면 '확인 못 함 · 다시 읽기'
  - 도중에는 다른 단추가 막힘 (멈춤만 됨) · 끝 · 탭 · 창 · 다른 체인이나 다른 Rig · 닫기에 풀림
- 끌어 놓기 (리모컨 [DG])
  1. 손잡이는 8 px부터, 줄의 다른 곳은 4 px 안에서 0.4초 누르고 있으면 들림 (`DG_REST` · `DG_STILL`, 가로에서는 블록 기둥) · 짧게 누르면 블록 화면, 밀면 목록 넘김 · v0.34.2 (사용자 결정 2027-01-01 "바꾸기 버튼 누르지 않아도"): 놓으면 물음 · 기다림 · 단추 없이 시작, 키보드와 위로 · 아래로, 블록 화면의 앞 칸 · 뒤 칸도 같음 (시험 기능 스위치와 상관없음) · 첫 쓰기 전에 Rig · 체인 · 값을 읽어 확인하는 것은 그대로
  2. 옮기는 동안 아래 줄에 취소 (다음 쓰기 전에 멈춤), 끝나면 그 자리에 되돌리기: 여기서 이 Rig에 다시 쓰거나, 다른 탭 · 다른 체인 · 다른 Rig가 될 때까지 · 옮기기 단추가 나오는 것은 시작하지 못한 순서뿐 (화면이 가려짐, 쓰기 전에 멈춤)
  3. 옮기는 동안 또 놓으면 다음 순서 하나로 모임 (`DG.next`): 지금 것이 끝났을 때의 체인으로 계획하고, 다 맞게 읽힌 뒤 시작 · 취소는 기다리는 순서부터 · 멈추거나 Rig가 바뀌거나 비교가 다르면 기다리던 순서는 버리고 끝 줄에 '기다리던 순서 취소'
  4. 사이에 넣기와 하나 더는 페이지마다 처음 한 번 물음 (`gateAsk`, 저장하지 않음, 묻는 동안 다른 Rig가 읽히면 닫힘) · 편집 탭 맨 아래 시험 기능 스위치는 둘의 것 (켜면 묻지 않음, 블록 넣기가 자리 고르기로)
  5. 계획 (`ordSlots`): 자리를 바꾸는 블록이 가장 적은 배치 · 빠져 있는 블록은 많아야 둘 · 자리 하나에 체인 쓰기 2번 · 값과 Scene 배정은 빠른 옮기기 그대로
  6. 안 보냄: 자리 바뀌는 블록 6개 초과 (`ORD_MAX`), 약 90초 초과 (`ORD_CAP_S`), 같은 목록 번호가 두 칸에 (어느 쪽인지 기기가 적어 주지 않음: 들려 있는 동안 까닭을 적음), 파일을 쓰는 블록, 두 상태 Scene이나 프리셋을 부르는 칸, 갈라지는 경로, 확인할 것이 남은 때 · 까닭을 방금 줄에
  7. 끝나면 순서 · 값 · Scene 배정을 비교 · 끝 줄에 토글 스위치 · 페달 배정은 기기에서 확인, 저장 전에는 Rig를 다시 부르면 처음 상태 · 멈추면 확인할 것의 이어서 (새 순서까지)와 처음대로 · 순서의 블록이 체인에 없으면 둘 다 시작하지 않고 이름을 적음
- 짝 블록 (v0.34.2, 리모컨 [T3] `pairOf` · `mate`): 목록에 '<이름>'과 '<이름> 2'가 저마다 번호가 있는 두 블록 (YOU의 Para EQ 2번 칸, Para EQ 2 11번 칸)
  - 모르는 것: 하나가 빠지거나 들어올 때 기기가 두 이름을 어떻게 다시 붙이는지 (쓴 대로 · 체인 순서 · 먼저 들어온 순서 · 나중 순서) · v0.34.1까지는 이름이 바뀌면 블록이 빠진 채 멈춤
  - 그래서 이름으로 알지 않음: 한 번에 둘 가운데 하나만 옮기고 (계획이 남는 쪽을 고름), 블록은 칸으로 알며, 넣을 때는 남은 쪽이 지금 갖지 않은 번호를 쓰고, 값은 그때 체인이 그 칸에 적은 이름의 것에만 씀
  - 확인: 남는 쪽의 값과 Scene 배정을 처음에 읽고 쓰기 전마다 · 끝에 다시 대조 (켜짐은 빼고), 다르면 쓰지 않고 멈춤 '같은 종류의 다른 블록 값이 전과 다름' → 기기에서 Rig 다시 불러오기 (이어서 · 처음대로도 멈추기 전 값과 대조한 뒤라 보내지 않음)
  - 남는 쪽 값이 새 블록과 같으면 옮기지 않음: 다시 넣은 직후 둘이 똑같이 읽혀, 체인이 이름을 틀리게 적는 기기라면 남의 값이 바뀌어도 모름 (`mvSame`) · 새 블록 값은 기기가 알려 주지 않아 이 페이지에서 하나 넣어 본 뒤부터 앎 (`S.nw`): 알면 들려 있는 동안 까닭을 적고, 모르면 값을 보내기 전에 멈춤 '둘의 값이 같아 어느 쪽인지 모름'
  - 모의 기기 시험: 네 규칙 · 체인에는 쓴 번호가 남고 이름은 순서대로인 경우 · 늦게 붙는 이름 · 도중에 손으로 바뀐 값 · 체인이 두 이름을 바꿔 적는 경우 (`w53_pair`)
  - 짝이 나란히 있으면 블록 화면의 앞 칸 · 뒤 칸은 없음 (둘이 함께 빠지면 어느 칸이 어느 블록인지 모름) · 목록에서 끌면 하나가 다른 하나를 넘어감
  - 기기가 둘을 같은 번호로 적으면 옮기지 않음 · 기기에 물을 것 하나 (H-43): API 확인 보고서의 `twin` 줄이 `own`인지 `same`인지
- 값 끌기 (v0.34.2, 리모컨 [KN]의 `trGo` · `trAt`, [T2]의 `gainMove`)
  1. 막대나 그 숫자를 옆으로 끌면 그 순간부터 값이 따라감 · 손가락 자리로 뛰지 않고 움직인 만큼 · 4 px까지는 누름 (숫자 입력), 위아래가 더 크면 창 넘김이고 안 보냄 · 쪽은 막대 밖을 밀거나 `‹ ›`
  2. 끄는 동안 막대가 칸 폭으로 넓어지고 그 폭이 전체 범위, 숫자는 손가락 위에 크게 · 범위가 0을 지나면 0에서 8 px 머묾 (건너뛰는 값 없음) · 끝을 지나치면 돌아오는 움직임부터 셈
  3. 보내는 규칙은 그대로: 80 ms에 하나, 가장 새 값, Rig 확인 2초 창, 손 뗀 뒤 되읽기 1 · 다른 쓰기 중이면 그 끌기는 그만
  4. Scene 음량 (지금 줄, Scene 창): 같은 손짓, 규칙은 `−1` `+1`과 같음 (1 dB씩, 0은 지나치지 않음, 보내기 전 FootSwitch · 블록 · 체인 · Rig 읽기) · 첫 값은 기다리지 않고, 그 뒤로 0.25초마다 가장 새 값, 결과 줄은 손 뗄 때 하나 · 기기에서 Scene이나 값이 바뀌어 있으면 안 보내고 그 끌기는 끝
  5. 막대가 없는 값: 고르는 값 (모델, 박자 등: 목록), 켜짐 · 꺼짐 (스위치), 글자와 읽기만 되는 값
- 값 차례와 앰프 A/B (v0.34.2, [KN]의 `KO` · `knPages` · `knSides`, [MC]의 `VIEW.models`)
  1. 앰프: GainA · GainB · GainSwitch · Bass · Mid · Treble, Presence · Resonance · Master · Level, 나머지 노브, 스위치, 더블링, 트레몰로 · 코러스 · JCDistortion · Para EQ는 밴드마다 Gain과 Freq, 그 뒤 Q · 그 밖의 블록은 노브 (기기 순서), 스위치, 이름이 같은 묶음 (드로바, 탭, 아르페지오 등)
  2. 표에 없는 키는 그 묶음 끝에 기기 순서로 · 빠지는 키 없음 (시험) · 쪽 머리는 담긴 것의 이름 (게인 · 톤, 스위치, 앰프 B, 블록 공통) · `PreGain` · `PostGain` · `Slt…` · `In-Bus` · `Out-Bus`는 끝의 블록 공통 쪽
  3. 더블링을 켠 블록: 모델 줄이 A와 B 둘, 그 쪽을 쓰는 Scene 이름이 옆에 · 지금 Scene이 쓰는 쪽에 '지금', 그 모델과 값 쪽이 먼저 · 쪽은 Scene의 `SceneDoubleSwitch<n>` (1 A, 2 B, 0은 표시 없음) · DoubleMode가 꺼짐 (Stereo)이면 둘 다 울리는 것으로 보고 표시 없음 [추론] · 캐비닛은 마이크와 나란히
  4. 더블링이 꺼져 있으면 `2`로 끝나는 키는 안 보임 · 켜면 나타남 · 고르는 화면과 결과 줄은 `Type2` 대신 '앰프 B' · B 쪽 값의 이름은 `2` 없이 (쪽 머리가 앰프 B), 화면 읽기와 결과 줄은 '앰프 B GainA'
- 숫자 읽기 (v0.34.2, `rd` · `rdCell` · `unitGuess`, 보이는 글자만)
  1. 10부터 소수 한 자리, 그 아래 두 자리까지 · 끝의 0 없음 (dB는 한 자리 남김: 돌릴 때 폭이 안 바뀜) · 1000 Hz부터 kHz (10.1 kHz)
  2. `−` `+`로 바꾼 값과 숫자로 넣은 값은 그 단계의 소수까지 (10100.1 Hz): 단계가 보임 · 끌거나 블록을 닫았다 열면 다시 짧게
  3. 단위: 기기 메타의 것, 없으면 용어 표의 dB · Hz · ms 가운데 범위가 그 단위다운 것 (dB는 음수부터, ms는 최대 100~5000, Hz는 10~250 이상이거나 0~12 이하), 이름이 Freq · Cut인 키, EQ의 Gain · 그 밖은 단위 없음 · 용어 표의 단위는 대부분 범위에서 미룬 것 [추론]
  4. 숫자 입력 창은 보이는 글자로 열림 · 10.1 kHz, 10.1k, 10100 모두 받음 (kHz로 열린 창의 범위보다 작은 수는 kHz) · 그대로 누르면 값도 그대로
  5. 보내는 값, 비교, 기록, 결과 줄은 전과 같은 자릿수
  6. 이름 옆 뜻은 `data/param_glossary.json`의 `short`가 있으면 그것 ('' 없음), 없으면 `meaning`의 앞부분
- 미리보기: `web/remote-demo.html` (tools/build.py가 tools/remote_demo.html · remote_demo.py로 만듦) · 배포하는 리모컨을 그대로 넣고 요청은 페이지 안의 가상 기기가 답함 · 밖으로 나가는 요청 0 · 맨 위에 '가상 미리보기 · 기기 아님' · 시간과 소리는 기기와 다름
- 설계와 시안은 v0.34.1에서 저장소에서 뺌 (`sources/remote_v0330/` · v0.34.0의 git 기록 38107d7에 있음)
- 실물 미확인: 끌어 놓기와 되돌리기 (H-43), 고르기의 빼기 뒤 남은 블록 이름, 기기 목록의 이름이 종류 표와 맞는지

### 목적 (사용자, 2026-12-07)

- "이펙터 추가 및 세밀하게 조정하는 것 등을 모바일에서 바로바로 쉽게" · 기기는 바닥에 두니까 폰으로 바로 설정하고 톤을 만들고 싶음
- 공식 편집기의 문제: 모바일용이 아니고 매우 느림 · 기기 터치스크린은 바닥에 있어 불편
- 범위 선택: **A 기기 중심 리모컨부터, B(웹 매뉴얼 설계와 연결)의 연결 고리(블록 표)는 같이**
- Scene: **(가) Scene은 발로, 폰은 소리 조정**: 지금 Scene을 화면에 표시, 블록 켜기/끄기는 기기 화면에서 누른 것과 같은 동작(기기가 Scene에 기록하는 방식 그대로), Scene 바꾸기는 바닥의 풋스위치로 · 제 판단 정리(아래 표)도 "일단 그렇게"

### 목표 · 목표 아님 · 실패 조건

| 구분 | 내용 |
|---|---|
| 목표 | ① 지금 Rig의 신호 체인과 블록 켜짐/꺼짐 보기·바꾸기 ② 이펙터 추가(빈 칸에 블록 넣기)·모델 바꾸기·빼기 ③ 값 세밀 조정: 슬라이더 + −/+ 한 단계 + 숫자 입력, 화면 단위(0~100·Hz·ms·선택지 이름) ④ 기기에 저장은 두 경우만: 저장 버튼, 첫 쓰기 전 `TST-` 복사(확인 뒤) ⑤ B 연결 고리: 블록 표(기기 모듈 번호 ↔ 블록 이름 ↔ 키·범위·단계·단위·한글 이름) |
| 목표 아님 (이번) | 폰에서 Scene 바꾸기·Scene별 켜짐 정리 화면 · 곡 Rig·AI 톤 값을 기기에 적용(B 본편, 다음 단계) · IR·NAM·클론 파일 올리기 · 기기 설정(Wi-Fi·시스템·펌웨어·클라우드) · Rig 삭제·이름 바꾸기·정리 · 공연 중 풋스위치 대신 쓰기 |
| 실패 조건 (작동해도 실패) | 곡 Rig를 실수로 덮어씀 · 기기 설정을 건드림 · 공식 편집기보다 느림 · 토큰·Wi-Fi 정보를 바깥으로 보냄 · 화면 값과 기기 값이 다름(곡선 오해) · 공식 편집기를 망가뜨림 |

### 제약

- 아이폰 사파리 · 기기 페이지(http)와 같은 주소에서만 API를 부를 수 있음 → 3.1장과 같은 책갈피 방식
- 인증·경로 꼴·WebSocket 모양은 점검 결과(H-16) 뒤 확정 → 기기 통신은 한 곳(어댑터)에 모아, 결과가 오면 그 부분만 맞춤
- 값: API는 0~1 정규화 [S88], 파일과 화면은 화면 단위 (2.1장) → 키마다 변환 곡선이 다를 수 있음 (Rig Builder 곡선 경고 [S81]) · 쓰기 뒤 다시 읽어 확인 [S88]
- 동시 연결 1개 [S81] → 공식 편집기와 리모컨을 동시에 따로 열지 않음 (리모컨은 같은 주소의 한 탭에서만)
- 프로젝트 방식: 의존성 없는 ES5 스타일, 웹 매뉴얼 색(warm black + champagne), 비밀 값은 결과·기록에 남기지 않음

### 고려한 방식

| 방식 | 장점 | 단점 | 판단 |
|---|---|---|---|
| 책갈피로 공식 편집기 위에 전체 화면 리모컨 | 설치 없음 · 같은 주소라 API 호출 가능 · 점검 책갈피와 같은 길 | 매번 책갈피를 눌러야 뜸 | **선택** |
| 사파리 확장 Userscripts | 기기 페이지를 열면 자동으로 뜸 | 앱 설치·권한 설정 | 책갈피가 막히면 대안 |
| 네이티브 앱 (RushLink처럼) | 브라우저 제약 없음 | 앱 개발·배포, 프로젝트 범위 밖 | 제외 |
| 컴퓨터 중계 | 브라우저 제약 우회 | 켜진 컴퓨터가 늘 필요, "폰만으로 바로"와 어긋남 | 제외 |

### 설계 (제 판단: 고칠 수 있음)

1. **전달**: 지금 책갈피(Flex Rig 점검)가 불러오는 스크립트가 리모컨으로 자람 · 점검은 리모컨 안의 메뉴 하나 · 짧은 책갈피는 다시 만들 필요 없음 (긴 책갈피는 판마다 새로)
2. **화면** (세로 폰, 엄지 한 손 기준, 주요 조작은 화면 아래 절반):

```
┌ Flex Rig 리모컨      저장 ┐
│ CLEAN-01 · 연결됨 40ms     │
│ [Gate][Comp][AMP][Cab][Dly][+] ← 가로로 밀기
├───────────────────────────┤
│ AMP  US Double Nrm  [켜짐] │
│      [모델 바꾸기]  [빼기]  │
│ Gain   ━━━●━━━━   55 [−][+] │
│ Bass   ━━━━●━━━   60 [−][+] │
│ MidFreq ━●━━━━━  31%  [−][+]│ ← 곡선 미확인: 위치만
└───────────────────────────┘
```

3. **조작**: 블록 누름 → 값 목록 · `+` → 종류(Drive·Delay…) → 모델(검색) → 빈 칸에 넣음 · 켜기/끄기 한 번 누름 · 빼기는 확인 뒤 · 값: 슬라이더(굵게), −/+ (블록 표의 단계, 길게 누르면 반복), 숫자를 누르면 숫자판, 선택지는 목록
4. **통신·속도**: 열 때 체인과 Rig 이름만 읽음 → 고른 블록 값만 읽음 · 바꾼 값은 화면에 먼저 반영, 끄는 동안은 마지막 값만 짧은 간격으로 보냄, 손을 떼면 한 번 더 보내고 다시 읽어 확인 · 기기에서 직접 돌린 값은 WebSocket 알림이 있으면 반영(점검 결과에 따라) · 상태 줄에 응답 시간
5. **저장·안전**: **H-16 결과로 saveRigAs 동작(같은 이름 저장 시 덮어쓰기 여부, 저장 뒤 지금 Rig가 복사본인지)이 확인되기 전에는 모든 쓰기를 끔** · 쓰기는 허용 목록만 (`/Evil/Engine/Patch/` 아래 블록 값, 블록 넣기·바꾸기·빼기는 공식 편집기와 같은 메서드, 그 밖의 메서드는 saveRigAs·Rig 불러오기·makeNewRig만 · 체인의 모듈 번호를 속성으로 직접 쓰지 않음) · 저장은 `TST-` Rig에만, 곡 Rig 덮어쓰기는 막음 (아래 정리 표) · 이번 연결에서 바꾼 값 목록 → 블록마다 '처음 값으로' · 저장 안 한 변경이 있으면 닫을 때 알림
6. **B 연결 고리 (블록 표)**: 빌드가 `block_params_community.json`(키·범위·단계·선택지) + `param_glossary.json`(한글 이름·단위) + 별칭 표로 만들고, 기기 모듈 번호표(`/Evil/API/Blocks.ModuleTypes`)는 실행 중 읽어 이름으로 맞춤 · 0~1 ↔ 화면 값 곡선은 키마다 기록, 모르면 화면 단위 숫자 대신 위치(%)만 → 실기 체크로 공식 편집기 숫자와 대조
7. **시험**: 상태를 기억하는 모의 기기(쓴 값이 다시 읽힘, 곡선 적용) · 새 W 시험: 허용 목록 밖 쓰기 0, saveRigAs는 첫 쓰기 전 `TST-` 복사(확인 뒤)와 저장 버튼 두 경우뿐, H-16 확인 전 쓰기 0, 복사본 이름 다시 읽기 불일치 시 쓰기 0, 끄는 동안 요청 수 제한, 다시 읽기 확인, 단위 변환 왕복, 덮어쓰기 차단, 공식 편집기 동작 유지 · 실기: 새 H 체크 (TST Rig에서)
8. **순서**: 점검 결과 전에 가능한 것: 블록 표, 화면, 모의 기기와 시험 → 결과 뒤: 통신 어댑터 맞춤, 곡선 확인 → TST Rig로 실기 → main

### 검토 질문에 대한 정리 (제 판단: 고칠 수 있음)

| 질문 | 정리 |
|---|---|
| 저장 전 어느 Rig를 고치나, 백업 | **Fable 검토로 바꿈 → 먼저 복사**: `TST-`가 아닌 Rig에 첫 쓰기 전에 `TST-<이름>`으로 saveRigAs, 다시 읽어 지금 Rig가 복사본이고 **이름이 글자 하나까지 같을 때만** 고침 (기기의 저장 버튼을 눌러도 곡 Rig는 그대로) · 복사본 이름은 ASCII, 2.2장의 Rig 이름 길이 안에서 줄임 · `TST-<이름>`이 이미 있으면 묻기: **이어서**(복사본 불러오기) / **새로**(덮어쓰기), 말없이 덮어쓰지 않음 · Rig 목록을 못 읽으면(이름 겹침 확인 불가) 쓰기 금지 · 연결마다 첫 복사 전에 "기기 백업을 했나요" 한 번 확인 (3장 '백업 뒤' 규칙) |
| Rig 불러오기 | 포함: 기기 Rig 목록 → 불러오기 (저장 안 한 변경이 있으면 먼저 알림) · 빈 Rig로 시작(makeNewRig)도 포함 → 허용 메서드에 Rig 불러오기·makeNewRig 추가 |
| 값 곡선 기준 | **Fable 검토로 바꿈**: 곡선 미확인 키는 화면 단위 숫자를 보이지 않고 위치(%)만, object-meta가 값을 알려 주면 그 값 · −/+ 단계도 미확인 키는 위치 단위 · 귀로 맞추는 조정은 그대로 가능 · 곡선은 object-meta와 공식 편집기 코드에서 먼저 찾음 · main 기준: 프로젝트 Rig 10개가 쓰는 블록의 대표 값(0~100형·Hz·ms 각 1개 이상)을 공식 편집기 숫자와 실기 대조 · 화면 값을 기기에 정확히 넣는 일(B 본편)은 곡선 확인이 끝난 키만 |
| 어느 페이지에서 뜨나, 속도 기준 | **Fable 검토로 바꿈**: 같은 주소의 가벼운 페이지(예: `/api/v1`)를 첫째 후보로 (느린 편집기가 밑에서 돌지 않고, 편집기가 옛 값을 되밀지 않음) · 점검을 그 페이지에서도 돌려 책갈피가 뜨는지·API가 편집기 없이 답하는지 확인 → 안 되면 공식 편집기 위 · 기준선은 점검이 잰 공식 편집기 시간(페이지 불러오기·값 하나 바꿀 때 요청 시간) · 기준: 책갈피에서 조작 가능까지 2초 안, 값 바꿈은 화면에 바로(기기 반영은 응답 시간 표시) |
| 파일 블록 (IR·클론·NAM·C-Verb) | 올리기는 제외 · 기기에 이미 있는 파일 목록을 읽을 수 있으면 고르기 포함, 못 읽으면 지금 파일 이름만 표시 |
| 긴 책갈피 크기 | 짧은 책갈피가 기본 · 긴 책갈피는 줄인 블록 표(숫자 키·범위·단계·선택지만)로 리모컨 전체를 담음 · 사파리가 받아주지 않을 만큼 길면 Userscripts로 |

### Fable 검토 반영 (2026-12-07)

| # | 지적 | 바꾼 것 |
|---|---|---|
| 1 (막힘) | 점검이 쓰기 방식을 못 잡음: 이미 열린 WebSocket을 못 보고, H-16 안내에 쓰기 동작이 없음 → 블록 추가·모델 바꾸기·저장의 인자 모양이 Core 추측으로 남음 | **v0.17.1 점검 (반영됨)**: WebSocket.prototype.send를 감싸 이미 열린 연결도 기록(보낼 때 그 연결에 받기 기록도 붙임) · H-16 순서에 공식 편집기에서 직접 해 보기 추가: 블록 추가 → 모델 바꾸기 → 블록 빼기 → 켜기/끄기 → 노브 → Rig 불러오기 → `TST-PROBE`로 다른 이름 저장을 **두 번** (같은 이름 덮어쓰기 동작·저장 뒤 지금 Rig 확인) (점검은 여전히 GET만, 쓰기는 사용자가 공식 편집기에서) · 가벼운 페이지(`/api/v1`)에서 한 번 더 점검 |
| 2 (막힘) | 'TST에만 저장'은 리모컨 저장만 막음: 기기의 저장 버튼은 곡 Rig에 저장 | 먼저 복사 (위 표) · saveRigAs가 같은 이름을 덮어쓰는지는 H-16 결과로 확인 |
| 3 | Scene 상태는 FootSwitch 쪽에 블록 이름과 함께 있음(2.1장): 값을 바로 쓰면 화면 누름과 다를 수 있음, 블록을 빼면 스위치 배정이 어긋날 수 있음 | 블록 넣기·바꾸기·빼기는 공식 편집기와 같은 메서드로만 (모듈 번호를 속성으로 직접 쓰지 않음) · 켜기/끄기도 H-16에서 본 공식 편집기 방식 그대로 · Scene 왕복 H 체크가 실패하면 켜기/끄기를 '지금 소리만'으로 표시하고 Scene에 남기는 일은 기기에서 · WebSocket 알림이 없으면 LastScene·체인을 짧게 다시 읽고 열린 블록 값 새로 읽기 · 새 H 체크: 폰에서 켜고 → 발로 Scene 바꾸고 → 돌아와 유지 확인, 블록 뺀 뒤 스위치 동작 |
| 4 | 밑에서 도는 편집기와 '같은 연결' 주장 | 가벼운 페이지가 첫째 후보 (위 표) · 편집기 위에서 쓸 때는 편집기가 되미는 값을 기기 값으로 다시 읽어 판정 |
| 5 | 곡선 미확인 '≈' 값이 실패 조건과 모순 · 1000단계 넘는 키 103개 | 위치(%) 표시 (위 표) · 1000단계 넘는 키는 슬라이더 대신 끌어서 바꾸기(상대) + 세밀 모드 · 다시 읽기 비교는 float32 오차 허용 |
| 6 | 즉시 반영·간격 보내기·다시 읽기의 순서 규칙 없음 | 키마다 보내는 요청 1개, 가장 새 값이 이김, 다시 읽기에 순번을 붙여 늦게 온 옛 결과는 버림, 손을 뗀 뒤에도 다르면 기기 값을 따르고 표시 |
| 7 | 아이폰 세부 | 띄울 때 viewport를 폰 폭으로, 닫을 때 되돌림 · 리모컨 스크립트를 기기 주소의 저장소에 보관해 인터넷 없이도 뜨게(버전 확인) · 화면 잠금·앱 전환 뒤 돌아오면 기기 값 다시 읽기 · 바꾼 값 목록은 sessionStorage · 숫자판에 −(dB)와 소수점 · 가장자리 밀기 뒤로가기·키보드 가림 대비 · 긴 책갈피 크기는 실제 크기로 사파리 시험 |
| 8 | 시험이 실패 조건을 다 못 덮음 | 모의 기기에 지연·순서 뒤바뀜·오류·중간 401·기기 쪽 변경·저장 이름 겹침·Scene 전환 · 허용 목록은 경로를 정규화한 뒤 비교(`..`·인코딩), `Patch/Rig`의 이름(PresetName) 쓰기는 금지 · WebKit 자동 시험이 없으니 H 체크에 손동작마다 항목 |
| 9 | 처음 10분에 부딪힐 것 | 블록 넣을 때 자리 고르기(앰프 앞 드라이브) · DSP 부족으로 거절되면 알림 · X2 블록의 '…2' 키는 블록 표에서 짝으로 · Rig 불러오기·새 Rig 전에는 항상 확인 (기기에서 바꾼 것은 리모컨이 모름) |

- Fable 재검토: 1·4 해결, 2·3과 새 지적 4건(복사본 말없이 덮어쓰기, 본문·표 모순, 쓰기 관문, 이름 길이)은 위에 반영 → "계획으로 넘어가도 됨"
- 기기 통신 경계는 낮은 단계(GET/PUT)가 아니라 일 단위로: `읽기(블록)`, `값 바꾸기`, `블록 넣기/바꾸기/빼기`, `복사 저장`, `Rig 목록`, `Rig 불러오기` → 점검 결과가 오면 이 안쪽만 채움
- 점검 결과 전에 만들어도 되는 것: 블록 표(B 연결 고리), 화면, 상태를 기억하는 모의 기기와 시험 · 결과 뒤: 통신 안쪽, 곡선, 복사 저장 확인

### 만드는 사람에게 맡김

- 화면 세부(간격·글꼴은 웹 매뉴얼 값 따름), 끄는 동안 보내는 간격 숫자, 스크립트 내부 구조


### 시작값 (v0.36.0, 2027-01-02)

- 사용자: "원래 의도는 이펙터는 매뉴얼 학습 부분에서 말한건데 리모컨에도 있으면 좋아"
- 편집 탭 › 블록 화면, 노브 위 한 줄: 이 모델의 용도별 시작값 (자료는 매뉴얼의 이펙터 학습과 같은 `lessons.cats[*].uses`, `also` = 같은 일을 하는 다른 블록)
- 보내기: 체인 · Rig · 블록을 읽음 → 값마다 Rig 읽기 → PUT 하나 → 블록 다시 읽기 · 실패, 멈춤, 리모컨 닫기, 다른 Rig, 옮겨졌거나 모델이 바뀐 블록이면 그 자리에서 그침, 다시 보내지 않음 · 줄에 들어간 것과 안 들어간 것
- 되돌리기: 첫 칩 전에 기기가 갖고 있던 값으로, 같은 길로 하나씩
- TST- 아닌 Rig: 복사본 묻기만 열리고 보내는 것 없음
- 박자 값: Sync와 나눔으로 (기기가 박자를 지킴), ms와 BPM은 Rig가 템포를 말할 때만 적음 · 새로 읽는 곳 `GET /api/v1/object-properties/Evil/Engine/Patch/Rig` (Tempo, TempoFromMaster) [실기확인: H-46]
- 노브 이름을 누르면 `turn`의 한 줄 · 모든 키에 낱말 (`words`)

### 세부 창 (v0.38.0, 2027-01-02)

- 블록 · 모델 · 넣기 · Scene 창은 안전 영역 안에서 화면 전체, 탭과 위 줄은 그리지 않음 · 짧은 물음은 글만큼의 높이
- 머리 (늘 보임): 닫기 · 이름과 들리는 Scene · 켬 끔 · 바뀐 것이 있으면 저장, 작업 중이면 멈춤 → 체인 순서의 아이콘 줄 (Scene 창: Scene) → 값 묶음의 이름
- 노브 먼저: 앰프는 쪽 (B | A)과 모델을 한 줄에, 시작값 한 줄, 그 아래 모든 값 (쪽 넘기기를 없앰, 읽기는 전과 같음)
- 되돌리기 (값): 끌기 하나나 이어 누른 것이 한 걸음, 마지막 열 걸음 · 누르면 블록을 먼저 읽고 기기의 값이 그 뒤 바뀌었으면 보내지 않음 · 다른 Rig, 체인, 모델이면 비움 · 새로운 쓰기 종류 없음
- Scene 음량: 앰프 뒤 빈 칸에 Graphic EQ (넣기의 물음은 전과 같음) → 읽어 확인 → 그 Scene 켬, 나머지 끔 · 이미 있는 것은 밴드가 모두 0일 때만 씀
- 누르고 있는 − · +: 0.5 dB나 범위의 100분의 1씩, 떼기 · 취소 · 화면 가림 · 창 닫기에서 그침
- Sync가 있는 값: 한 칸에 박자 | ms, 바꾸면 Sync 자체를 씀 [실기확인: H-46]

## 4. 사용자에게 받을 자료 (P2 시작 조건)

| 자료 | 방법 | 용도 |
|---|---|---|
| 직접 만든 Rig 1개 (.rig) | USB Transfer로 복사 | 구조·Scene·Hardware Assign 저장 방식 분석 |
| 같은 Rig의 블록 프리셋 2~3개 | USB Transfer | 프리셋 참조 방식 확인 (시작점: 완료 기준은 4.1 샘플 세트) |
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
| TST-11-CLONE | Amp Clone 블록 1개 (Clone 분류에서 선택) | 클론 파일 참조 방식 |
| TST-12-NAM2 | NAM 블록 2개 (5.2.0, A2 Full) | 5.2 전용 기능이 파일에 어떻게 남는지 |
| (선택) /subtree 읽기 | v0.20.0: 웹 Rig › 리모컨이 기기 API로 Rig·블록 값을 읽음 (3.2장, H-16) | 파일 필드와 기기 객체 트리 대응: 계정·서비스 정보가 들어 있을 수 있어 공유 전 가림 [S88] |

- v0.15.8 대체 경로 (USB 없이): 위 세트 대신 Prime 공개 샘플 [S163]로 형식을 풀었으므로 아래 시험 1번으로 TST-00~04·07·09·11을 갈음, 나머지(05 Doubling B쪽·06 페달·08 Setlist·10 템포·12 NAM)는 생성기 결과를 기기에서 열어 화면 값을 대조
  - **TST-RT-01**: 샘플 Rig에서 이름 `TST-RT-01`·새 `id`·Greener Drive 0 → 37·Tempo 125 → 123만 바꾼 파일 (사용자에게만 전달, 저장소에 넣지 않음) → 아이폰 Dropbox → File Browser > Dropbox > Load
  - 확인할 것: ① 불러와지는지(Prime 파일 + 손으로 고친 파일) ② Greener Drive가 37, Tempo가 123으로 보이는지(파일 = 화면 값) ③ 파일의 스위치 4~6 'CLEAN·RYTHM·LEAD' Scene이 Bank B FS1~3에 오는지(파일 스위치 6개 → Flex Prime 3 × 2뱅크) ④ 클론·IR 파일이 없을 때 표시(빨간 "?" 예상 [공식 S74]) ⑤ 기존 Rig가 덮어써지지 않는지
  - **TST-RT-02** (v0.16.0): 웹 생성기가 만든 파일 (AI 톤 예시: Gray Comp · Amp 65 Black SR · Cab 2x12 Black Panel Duo · Spring Reverb, Scene A1 CLEAN·A2 DRY, 대화로 전달) → 같은 경로로 Load
  - 확인할 것: ① 불러와지는지(키를 다 적지 않은 파일) ② 적은 값(Sustain 40·GainA 30·Treble 60·Mix 20 등)이 보이고, 안 적은 값이 기본값으로 차는지 ③ A1 = FS1(Bank A), A2 = FS2에서 Spring Reverb만 꺼지는지 ④ FS 글자 CLEAN·DRY ⑤ Amp 모델·캐비닛·마이크 이름
  - **실기 결과 (2026-12-07, 사용자)**: 웹 Rig 화면에서 저장한 .rig를 Dropbox로 넣어 기기에서 불러옴 [실기확인 사용자]
    - LEMON-DT: 1번 블록 Drop Tune이 보임
    - YOU (기기 화면 사진, Bank B): 블록 11개의 순서와 종류가 설계와 같음 (그림에 이름이 보이는 것: Gray Comp·Para EQ·C2 Chorus·Graphic EQ·BBD Delay·AIR Reverb·Para EQ, 드라이브 2개·앰프·캐비넷은 그림만이라 모델 이름은 못 봄) · B1 AMBI가 Bank B 첫 스위치에 'AMBI' 글자로 옴 · 그 Scene의 켜짐·꺼짐이 설계와 같음 (BBD Delay는 사진으로 못 가림)
    - 위는 TST-RT-02의 ①(불러오기)·③(Scene 자리·켜짐)·④(스위치 글자)에 해당 → TST-RT-01(Prime 샘플 고친 것)은 건너뜀
    - 남은 것: ② 적은 값·안 적은 값(기본값), ⑤ 앰프 모델·캐비닛·마이크 이름, 같은 이름 Rig를 다시 넣을 때 덮어쓰는지 (TST-RT-01 ⑤)
    - FS2 길게가 루퍼를 엶 (사용자): 파일 문제가 아니라 전역 설정 Assign Looper Footswitch의 기본값 → Bank A/B로 바꿔야 Bank B로 감 (07 문서, 배우기 F02) · 파일에 들어가지 않으므로 웹 파일 카드 '기기에 넣기' 첫 줄로 안내 (v0.18.0)
- 비교 방법: 두 파일을 바이트·텍스트로 비교해 바뀐 부분만 기록 (어느 필드가 무엇인지 추정은 [추론]으로 표기)
- round-trip: 분석으로 만든 생성기 결과를 다른 이름(TST-RT-xx)으로 가져와 기기 화면 값이 같은지 확인 → 같을 때만 HARDWARE VERIFIED
- 펌웨어별 호환: 샘플마다 기기 펌웨어 버전을 파일명 옆에 기록, 업데이트 후 같은 파일을 다시 불러와 비교
- 의존 파일 누락 처리: IR·NAM 파일을 지운 상태로 Rig를 불러와 오류 표시·대체 동작 기록
- **임의 포맷으로 .rig를 만들지 않음**: 샘플 분석 전에는 생성기를 쓰지 않음 (v0.15.8: Prime 샘플 분석은 끝남 · v0.16.0: 사용자 요청(AI로 만든 톤을 기기에)으로 생성기를 먼저 만들고 TST-RT-01·02로 확인)

## 4.2 PC 없는 경로 구분

| 경로 | 지금 가능 | 파일을 꺼낼 수 있나 |
|---|---|---|
| 기기 화면 직접 입력 (P1) | 가능 | 아니오 |
| HeadRush Remote (iPhone Safari) | 동작 [실기확인 H-18] | 아니오: 편집 화면일 뿐, 파일 내보내기와 다름 |
| Dropbox 가져오기 | Wi-Fi·계정 필요, 한 파일씩 [사용자 S80] | 기기 → Dropbox 저장은 없다는 지원팀 답변 전언 [사용자 S80] → Export 버튼 유무 H-33 |
| HeadRush Cloud 업로드 | Wi-Fi·계정 필요 | **올리는 즉시 공개** [공식 S68]: My Content에서 다시 받을 수는 있으나 파일 꺼내기는 아님, IR·전역 설정은 보존 안 됨 [추론] |
| USB Transfer | PC 필요 | 예 [공식 S01 4.15.1] |

## 5. 파일 의존성 주의

- NAM·IR·Clone 파일은 Rig 안에 들어가지 않고 이름(경로)으로 참조됨, Gigboard 파일의 IR 문자열, Core API의 `IRName`·`CloneName`·`ReverbFile` [커뮤니티 S12·S13] → Rig만 옮기면 소리가 달라짐: IR이 없으면 IR 블록에 빨간 "?"가 뜨고 기본 IR로 대체되지 않음 → `Impulse Responses > User`에 넣고 블록에서 다시 고른 뒤 Rig 저장 [공식 S74], Cloud·포럼에 Rig를 올린 사람에게 IR 배포 권한이 없을 수 있음 [공식 S74]
- Cloud는 5.1.0부터 NAM을 Rig에 포함해 공유 가능 [공식 S03] → Cloud 경로는 NAM 누락 위험이 상대적으로 낮음 [추론], IR·클론이 함께 묶이는지는 문서에 없음
- TONE3000 캡처는 제작자 배포 조건이 있으므로 저장소에 올리지 않고 이름·링크만 기록 [커뮤니티 S14 관행 참고]

## 6. 원곡 비교 결과를 Rig에 넣는 형식 (v0.21.0)

- 흐름: 웹 Rig 화면 "원곡과 비교"(10 문서 3.5) → 파라미터 후보 → **일부 보정 JSON** 또는 **시험용 .rig** → 기기에서 원래 Rig와 바꿔 들어 봄 → 좋으면 사람이 rigdesign을 고치고 버전을 올림
- 원래 Rig 파일과 rigdesign은 자동으로 바뀌지 않음: 모든 후보는 `UNVERIFIED`, 파일 전체는 `HARDWARE TEST REQUIRED`

### 6.1 rigpatch/0.1 (일부 보정 JSON)

| 키 | 내용 |
|---|---|
| schema | `"rigpatch/0.1"` |
| rig · rigdesignVersion | 대상 Rig와 그때 rigdesign 버전: 버전이 다르면 적용하지 않음 (from 값이 달라졌을 수 있음) |
| scene · strength | 비교한 Scene, 바꾸는 폭 0.3 / 0.5 / 1 (후보 폭에 곱함) |
| created · app | 만든 시각(ISO), 웹 매뉴얼 버전 |
| basis.reference | 원곡 파일 `{name, start_s, length_s, channels}` 또는 곡 목표값 `{target, src}` |
| basis.recording · align | 내 녹음 `{name, start_s, length_s, channels}`, 맞춘 시차 `{lag, score, used}` (원곡 파일일 때, v0.23.1: score는 겹친 부분의 상관 −1~1, 두 파일 전체로 비교했으면 used null과 `whole` 이유, 사용자가 같은 구간이라고 확인했으면 `confirmed: "user"`) |
| basis.features | 차이가 난 항목만 `{reference, mine}` (centroid, rolloff, flat, attack, decay, tail, punch, even, width, corr, mono: 좌우를 합칠 때 줄어드는 dB) · 한쪽이 좌우 상쇄면 width·corr 없음 |
| changes[] | 파라미터: `{slot, block, side, param, from, to, unit, reason, affectsScenes, verification}` (`side`는 Switch 더블링 블록만: 그 Scene이 쓰는 "A"/"B", v0.22.1) · Scene 상태: `{slot, block, scene, state: {from, to}, reason, affectsScenes, verification}` |
| notes · status | Rig 값으로 못 맞추는 차이(연주·픽업·녹음 방식) 안내, `"HARDWARE TEST REQUIRED"` |

- affectsScenes: 같은 블록을 쓰는 다른 Scene 이름 (더블링 블록은 같은 쪽 A/B를 쓰는 Scene만, v0.22.1) · v0.23.1: 그 블록이 유지(`-`)인 Scene은 켜짐이 앞 Scene에 달려 `affectsScenesUncertain`으로 따로, 고르는 Scene에서 유지인 블록은 후보에서 뺌 · 바꾸기 전 값은 저장소 설계 버전 기준 (기기에서 바꾼 값은 들어가지 않음). 블록 파라미터는 Scene마다 따로 저장되지 않으므로 한 Scene을 맞추면 다른 Scene도 바뀜 [공식 S01, 15 문서]
- 리모컨(3.2장)이 이 파일을 받을 때 지킬 것 [설계안]: 기기 현재 값이 from과 같을 때만 보냄, 다르면 멈춤 · 되돌리기용으로 from을 남김 · Scene 상태는 해당 Scene에서만 · 보낸 뒤 사용자가 기기에서 저장

### 6.2 시험용 .rig (TST 사본)

- 웹이 rigdesign을 복사해 changes를 적용하고 이름을 `TST-<Rig>`로 바꿔 2.2장 생성기로 저장 (예: TST-LEMON.rig)
- 원래 Rig 이름을 덮지 않으므로 기기에 두 Rig를 나란히 두고 번갈아 들어 볼 수 있음, toneTargets는 사본에서 뺌
- 판정: S-09(원곡과 청취), S-03(Scene 전환), CPU (H-21 등 Rig별 점검)

### 6.3 음색 지문 (설계만, 데이터 파일은 만들지 않음)

- 지금은 rigdesign의 `toneTargets`가 곡별 지문 역할 (19 문서 1.7): Scene 이름 → `{src, section, length_s, use, bands, features, note}`
  - bands: 22칸(80 Hz~10 kHz, 1/3옥타브, 250 Hz~2 kHz 중앙값 기준 dB), features: 10 문서 3.5와 같은 항목, use: 비교에 쓸 항목
  - 검사: `tools/validate_rigdesign.py` E-TONE (Scene이 있는지, 22칸, 항목 이름)
- 규칙: 같은 분석기(`FLEXAPP.tone.spec`)로 잰 숫자만, 원곡·분리 음원 파일과 스펙트럼 원본은 넣지 않음 (저작권), src에 분리 도구·구간·채널·날짜
- 곡이 늘어 지문끼리 비교할 일이 생기면 그때 따로 파일로 뺌 [추론: 대역 거리로 비슷한 원곡 Scene 찾기]

### 6.4 리앰핑 (가능성 검토)

- 기기 기능: USB Audio에서 Flex → 컴퓨터 3·4채널은 효과 없는 기타, 컴퓨터 → Flex 3채널이 리앰프 입력, USB Mode = Reamp [공식 S01 4.15.2, 07 문서]
- 할 수 있는 것: PC·DAW로 한 번 연주를 DI(3채널)와 처리음(1·2채널)으로 같이 녹음 → 같은 DI를 원래 Rig와 TST 사본에 다시 넣어 처리음끼리 비교 → 연주 차이 없이 Rig 차이만 들림
- 하지 않는 것: 웹에서 리앰프를 자동으로 되풀이하는 기능. PC가 필요하고, 브라우저에서 USB 출력 3채널을 고르는 방법과 기기 제어가 확인되지 않음 [추론], 아이폰 USB 오디오는 H-32

### 6.5 리모컨에 넘길 요구: Scene 단위 조작 (사용자, 2026-12-08)

- 사용자: "원하는건 씬마다의 음량, 톤, 같은 이펙터지만 설정을 다 다르게 할 수 있는지?" · "이 부분이 특히 리모컨에 잘 반영이 되어야겠네" → 3.2장 리모컨 작업이 이어받을 요구 (이 장은 요구만 적고 리모컨 코드는 고치지 않음)

| 요구 | 기기 기능 | 지금 아는 것 |
|---|---|---|
| Scene마다 같은 블록을 다른 값으로 | Scene Editor 블록 칸의 Preset: Scene이 켜질 때 블록 프리셋(모델·값 전체)을 불러옴 [공식 S01 4.6.2] | 끊김 H-08, 불러온 뒤 저장 안 됨(*) 표시 H-28 · .rig에는 프리셋 이름만 적힘(`SceneNSlotKPreset`, 2.1장), 프리셋 자체는 기기에 먼저 저장 |
| Scene마다 음량 | 앰프 프리셋의 Out Level, 또는 그 Scene에서만 켜는 음량 블록(Graphic EQ Gain 등) | 15 문서 2장 |
| Scene마다 앰프 A/B | Scene Editor의 Doubling Switch (A/B/No Change) | .rig 형식 미확인 → 지금은 기기에서 직접 (2.2장), Scene만으로 바뀌는지 H-07 |
| Scene 내용 고치기 | Hardware Assign › 스위치 › Edit | 이미 Scene인 스위치의 Scene 단추를 다시 누르면 Scene이 지워짐 [실기확인 사용자, H-40] → 리모컨은 스위치 모드를 다시 지정하지 않고 Edit에 해당하는 값만 바꿔야 함 |
| 스위치가 3개보다 많이 | Bank A/B로 Scene 6개, 외장 MIDI 컨트롤러 CC#21~26으로 6개 바로 [공식 S01 4.21, 17 문서] | 리모컨 화면에서 Scene 6개를 바로 누르는 단추가 필요한지는 사용자와 정할 일 |

- 리모컨에서 바라는 화면 [추론: 사용자 요구를 옮긴 것]: Scene을 고르면 그 Scene의 블록 켜짐·앰프 A/B·불러올 프리셋·음량을 한 화면에서 보고 고침 → 저장 전 미리 듣기 → TST 사본에 저장 (곡 Rig는 읽기만, 3.2장 원칙 그대로)
- 먼저 할 실기 확인: H-08(프리셋 로드 끊김), H-28(* 표시), H-40(Scene 단추 범위), 기기 API로 Scene의 블록 상태·Doubling·Preset 칸을 읽고 쓸 수 있는지
- v0.23.0: 3.2장 **Scene 판**으로 이어받음 (기기 API의 Scene 키 [S166], Scene마다 다른 값은 같은 블록 하나 더, 블록 프리셋은 보기만)

