# 24_TROUBLESHOOTING — 문제 해결

- 문서 버전: v0.2.0 (2026-11-28), v0.3.0 개정 (P-01~P-26 표는 data/troubles.json에서 생성), v0.3.1 개정 (2026-11-29, P-27~P-35 추가, P-10·P-19·P-22·P-23 정정)
- 읽는 법: 증상 → 먼저 볼 것(빠른 순) → 해결, 근거 표기는 00 문서 2장
- 6번 줄 과출력·저역 부밍은 별도 진단 절차가 있으므로 04 문서부터

- v0.3.0: 표는 data/troubles.json에서 생성, 행마다 P-ID 부여 (웹 진단 > 문제 해결과 같은 번호)

## 1. 소리·음량

<!-- BEGIN GENERATED troubles:1 -->
| ID | 증상 | 먼저 볼 것 | 해결 | 근거 |
|---|---|---|---|---|
| P-01 | 소리가 안 남 | ① 볼륨 페달이 힐(0 %)인지 ② 튜너 화면이 떠 있는지 ③ THR AUDIO 노브·전원 | 페달을 토 쪽으로, 튜너는 FS3로 나가기, THR이 꺼졌으면 전원 버튼 | [공식 S01·S20] |
| P-02 | THR이 연습 중 꺼짐 | Auto Power Off (약 20분 무조작) | USER MEMORY [1]·[2]·[4] 동시 길게 → 해제 | [공식 S20] |
| P-03 | 6번 줄이 너무 크고 저역이 부풂 | 기타 → Flex → THR 중 어디서 생기는지 | 04 문서 E01~E16 순서대로 | [추론] |
| P-04 | AUX 연결에서 거친 찌그러짐 | Flex Main 노브가 너무 높은지 | Main을 낮추고 THR AUDIO를 올림 | [추론] |
| P-05 | Scene을 바꾸면 음량이 튐 | Scene별 목표 음량 ±1 dB | 레벨 블록(Graphic EQ Gain) 또는 앰프 Out Level로 맞춤 | [추론, 15 문서 2장] |
| P-06 | 볼륨 페달을 끝까지 내리면 튜너가 뜸 | Engage Tuner when Vol. is at 0% | Global Settings > Expression Pedal에서 Off | [공식 S01] |
| P-07 | 켜 둔 딜레이·비브라토가 안 들림 | 그 파라미터에 페달이 할당돼 있고 힐 값이 0인지 | 페달 Range 최소값 = 블록 기본값으로 (검사 도구가 경고) | [공식 동작 기반 추론] |
<!-- END GENERATED troubles:1 -->

## 2. Scene·풋스위치·페달

<!-- BEGIN GENERATED troubles:2 -->
| ID | 증상 | 먼저 볼 것 | 해결 | 근거 |
|---|---|---|---|---|
| P-08 | Scene 결과가 매번 다름 | 어떤 블록이 "No Change"로 남아 있는지 | 모든 Scene에서 O/X 명시 (규칙 R2), 수동 블록만 No Change | [추론, 15 문서] |
| P-09 | 켜진 Scene을 다시 누르면 이상함 | R7: 재입력 동작은 미기재 | 공연에서 재입력하지 않기, 필요하면 2-State Scene | [추론] |
| P-10 | Bank B로 안 넘어감 | Footswitch Function이 On Press인지 | On Release로 바꿈 — On Press에서는 Hold Functions에도 Bank A/B가 없어 MIDI CC#20(뱅크)·CC#24~26(Scene 4~6 직접)만 가능 | [공식 S01 4.21·S05] |
| P-11 | 페달이 아무 효과 없음 | ① 페달 모드(Classic·Advanced·Auto-Engage) ② 외장 페달 On이면 내장 페달은 A만 담당 ③ 토 스위치로 B가 선택됐는지 | Hardware Assign에서 모드·할당 확인, A/B 선택은 Rig에 저장됨 | [공식 S01] |
| P-12 | Auto-Engage 블록이 안 꺼짐 | Off Pos·Off Delay 값 | Off Pos = Toe Up, Off Delay를 줄임 → 그래도 안 꺼지면 페달 캘리브레이션 (P-28) | [공식 S01·S71] |
| P-13 | 페달 할당 파라미터를 다른 화면에서 못 고침 | Classic 모드 잠금 | Advanced 또는 Auto-Engage로 | [공식 S01] |
| P-14 | 탭 템포가 반영되지 않음 / 탭 스위치가 없음 | Rig Tempo가 Fixed인지 (곡별 Rig는 모두 Fixed) | Fixed는 Hardware Assign 화면에서 BPM 입력, Current Rig(MASTER-D)는 튜너 화면 FS2(Tempo) 탭 → FS3로 나가기 | [공식 S01] |
| P-27 | 풋스위치가 의도치 않게 눌림 | 가벼운 스위치라는 지적 3건 [사용자 S79·리뷰 S77] — 끄면 소리가 사라지는 블록(앰프·볼륨 등)이 단독 스위치에 있는지 | 위험한 블록은 단독 Latch 대신 Scene 안에 묶음, 발을 스위치 위에 올려 두지 않기 (감도 설정은 없음) | [사용자 S79]·[리뷰 S77]·[추론] |
| P-28 | 페달을 끝까지 밟아도 값이 덜 움직임 / Toe Up에서 Auto-Engage가 안 꺼짐 | 내장 페달 가동 범위 보정(캘리브레이션) | 인코더 + FS2를 누른 채 전원 ON → FS1 초록 → toe-up에서 FS1 → toe-down에서 FS2 → 가운데에서 FS3 (16 문서 0장) — FS2+FS3 전원 조합(공장 초기화)과 혼동 금지, 먼저 백업 | [공식 S71·S06] |
| P-29 | 페달이 너무 뻑뻑해 와우가 거칢 | 페달 장력 | 리뷰어는 육각 렌치로 조절할 수 있다고 썼으나 공식 절차·나사 위치는 없음 → 임의로 조이지 않고 판매처·제조사에 문의 | [리뷰 S77] |
<!-- END GENERATED troubles:2 -->

## 3. 처리·CPU·전환

<!-- BEGIN GENERATED troubles:3 -->
| ID | 증상 | 먼저 볼 것 | 해결 | 근거 |
|---|---|---|---|---|
| P-15 | CPU 경고·블록 추가 안 됨 | CPU 미터(메인 화면 왼쪽 위 — Date & Time > Show on Rig Edit Page가 On이면 시계에 가려짐), 신스·피치·NAM·리버브 수 | 무거운 블록부터 제거(LEMON: STR-HALL → Stereo Doubler) [추론], IR은 2048 대신 1024, NAM은 A2 Lite, C-Verb는 짧은 IR, Stereo-Doubling은 단일 또는 Switch로 [공식 S01·S72], Cab 모델을 IR 1024로 바꾸는 효과 [추론] | [공식 S01]·[추론] |
| P-16 | Rig를 바꾸면 잔향이 끊김 | NAM 블록이 있는지, FX Loop·USB Audio 사용 여부 | 곡 안 변화는 Scene·Switch Doubling으로 | [공식 S01] |
| P-17 | 신스 음이 늦거나 엉뚱함 | 화음 보이싱, 앞단 Drop Tune | 고음 줄 3~4음 짧은 보이싱, 현악은 표준 튜닝 Rig(LEMON)로 | [추론] |
| P-18 | NAM 블록이 Lite로 바뀜 | 캡처 3개 이상 / NAM 블록 2개 앞의 스테레오 이펙트 | 캡처 2개 이하, 스테레오 이펙트는 NAM 뒤로 | [공식 S01] |
| P-30 | 새 NAM 캡처를 불러오자 갑자기 큼 | 캡처마다 레벨이 크게 다름 [리뷰 S77], 보정 메타데이터 유무 | 불러오기 전에 Main 노브부터 내림 → 메타데이터가 있으면 Calibrate Input On + Output Mode = Calibrated, 없으면 Normalize(피크 기준이라 체감 음량은 다를 수 있음) → NAM Output으로 맞춤 | [공식 S01·S02]·[리뷰 S77] |
| P-31 | 기기가 멈추거나 느려짐 | 압축(zip)을 풀지 않은 IR·Rig, 꺼내기 없이 Sync해 깨진 Loop, 여러 폴더에 흩어진 파일, IR 폴더에 든 IR이 아닌 큰 WAV | 백업 → Tails 켜기 → 공장 Rig로 재현 → 펌웨어 재설치 → 하나씩 복원 | [공식, 구형 기종 문서 S74] |
| P-32 | 저장했는데 Rig가 안 바뀜 | 블록(OUT 등) 설정 화면 안에서 Save를 눌러 블록 프리셋으로 저장됐는지 | 메인 화면으로 나와 오른쪽 위 Save — 블록 화면의 Save는 Block Preset [공식 S01 4.4.3], OUT 블록 경고는 구형 문서라 Flex 화면은 H-35 | [공식 S01·S74] |
<!-- END GENERATED troubles:3 -->

## 4. 연결·파일·업데이트

<!-- BEGIN GENERATED troubles:4 -->
| ID | 증상 | 먼저 볼 것 | 해결 | 근거 |
|---|---|---|---|---|
| P-19 | Remote 편집기가 안 열림 | ① 편집 기기의 VPN 끔 ② 같은 네트워크인지 (이름이 비슷한 "-5g" 대역 주의) ③ HeadRush Remote On — 메뉴 위치 표현이 문서마다 다름(Wi-Fi 화면 쪽) [실기확인] ④ 컴퓨터는 이더넷 대신 Wi-Fi | Global Settings > Wi-Fi에서 IP를 확인해 직접 입력 → 처음 연결에서 "not found"면 공유기 재시작 → 기기가 Cloud·Dropbox에 접속되는지 확인, 안 되면 휴대폰 핫스팟 → 방화벽 → 메시·중계기 대신 메인 공유기 근처 | [공식 S01·S70] |
| P-20 | iPhone에서 Remote 화면이 불편함 | 권장 화면 7인치 이상 | 기기 화면에서 직접 입력 (웹 Rig > 입력 모드, 25 문서 H-18) — 공식 권장 환경에 휴대폰은 없음 [공식 S01 4.22] | [공식 S01] |
| P-21 | USB Transfer로 넣은 파일이 안 보임 | 컴퓨터에서 꺼내기 후 기기에서 Sync를 눌렀는지, 폴더·zip은 안 됨 | 꺼내기 → Sync (USB Transfer의 변경은 즉시 반영되고 취소할 수 없음) | [공식 S01] |
| P-22 | Dropbox로 가져온 Rig 소리가 다름 | NAM·IR·Clone 파일이 함께 왔는지 — IR이 없으면 IR 블록에 빨간 "?"가 뜨고 기본 IR로 바뀌지 않음 [공식 S74] | 빠진 파일을 Impulse Responses > User 등에 넣고 블록에서 다시 고른 뒤 Rig 저장(새 위치 기록) [공식 S74] (18 문서 6장) | [공식 S74]·[추론] |
| P-23 | 펌웨어 USB 업데이트가 안 됨 | 기기에서 Firmware Update → YES로 업데이트 대기 상태("Update" 표시)인지 — 파일 복사는 되는데 업데이트만 안 되면 USB Transfer 모드로 들어간 것 (컴퓨터를 꽂기 전에 Firmware Update 선택) [공식, 타 기종 S74] | 08 문서 3장 순서대로 | [공식 S02] |
| P-24 | THR 펌웨어를 iPhone으로 못 올림 | iPhone 앱은 업데이트 불가 | PC용 THR Remote 필요 | [공식 S26] |
| P-25 | MIDI 컨트롤러 명령이 안 먹음 | ① MIDI Channel(Omni/1~16) ② 3.5 mm TRS가 Type A인지 ③ Prog Change Recv | Global Settings > MIDI 확인, Type B 장비는 변환 필요 | [공식 S01] |
| P-26 | Bluetooth로 음악이 안 나옴 | 블루투스는 오디오 수신 전용, In Level | Bluetooth In Level 확인, 4.1.1 이후로 업데이트했다면 기기를 다시 페어링 (끊김 방지) [공식 S02] | [공식 S01] |
| P-33 | 합주실·공연장에 Wi-Fi가 없음 | Remote·Cloud·TONE3000은 Wi-Fi 필요 | 휴대폰 핫스팟에 기기와 편집 기기를 함께 연결 [공식 S70] — 아이폰 한 대로 핫스팟과 Remote 편집을 동시에 할 수 있는지는 미확인 (사용자 1명은 기기 2대가 필요했다고 씀 [사용자 S80]) | [공식 S70]·[사용자 S80] |
| P-34 | Wi-Fi를 못 찾거나 Cloud에 접속 안 됨 | 공유기·대역, 펌웨어 업데이트 직후인지 | Global Settings > Wi-Fi > Reset Wi-Fi Settings(4.1.1~) → 휴대폰 핫스팟으로 시험 → 그래도 안 되면 하드웨어 점검 (업데이트 뒤 고장 사례 1건) | [공식 S01 4.19.4·S02]·[사용자 S79·S80] |
| P-35 | 아이폰만으로 Rig를 백업하고 싶음 | Cloud 업로드는 올리는 즉시 공개 [공식 S68], Dropbox는 한 파일씩 가져오기 전용으로 봄 [사용자 S80] | 비공개 전체 백업은 컴퓨터 USB Transfer뿐(Windows 10 / macOS 11, USB 2.0) — 공식 백업 목록에 없는 NAM 파일도 따로 복사, 공장 초기화·캘리브레이션 전에도 같음 (22 문서 1장) | [공식 S01·S02·S68]·[추론] |
<!-- END GENERATED troubles:4 -->

## 5. 그래도 안 될 때

1. 같은 증상을 공장 Rig에서 재현 → 재현되면 기기·설정 문제, 안 되면 Rig 설계 문제
2. `python3 tools/validate_rigdesign.py`로 설계 파일 재검사
3. 증상·재현 순서·펌웨어 버전을 GitHub Issue로 기록 → 다음 수정판에서 원인 반영
