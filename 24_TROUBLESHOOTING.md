# 24_TROUBLESHOOTING — 문제 해결

- 문서 버전: v0.2.0 (2026-11-28), v0.3.0 개정 (P-01~P-26 표는 data/troubles.json에서 생성)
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
| P-10 | Bank B로 안 넘어감 | Footswitch Function이 On Press인지 | On Release로 바꾸거나 Hold Functions·MIDI CC#20 사용 | [공식 S01·S04] |
| P-11 | 페달이 아무 효과 없음 | ① 페달 모드(Classic·Advanced·Auto-Engage) ② 외장 페달 On이면 내장 페달은 A만 담당 ③ 토 스위치로 B가 선택됐는지 | Hardware Assign에서 모드·할당 확인, A/B 선택은 Rig에 저장됨 | [공식 S01] |
| P-12 | Auto-Engage 블록이 안 꺼짐 | Off Pos·Off Delay 값 | Off Pos = Toe Up, Off Delay를 줄임 | [공식 S01] |
| P-13 | 페달 할당 파라미터를 다른 화면에서 못 고침 | Classic 모드 잠금 | Advanced 또는 Auto-Engage로 | [공식 S01] |
| P-14 | 탭 템포가 반영되지 않음 / 탭 스위치가 없음 | Rig Tempo가 Fixed인지 (곡별 Rig는 모두 Fixed) | Fixed는 Hardware Assign 화면에서 BPM 입력, Current Rig(MASTER-D)는 튜너 화면 FS2(Tempo) 탭 → FS3로 나가기 | [공식 S01] |
<!-- END GENERATED troubles:2 -->

## 3. 처리·CPU·전환

<!-- BEGIN GENERATED troubles:3 -->
| ID | 증상 | 먼저 볼 것 | 해결 | 근거 |
|---|---|---|---|---|
| P-15 | CPU 경고·블록 추가 안 됨 | CPU 미터, 신스·피치·NAM·리버브 수 | 무거운 블록부터 제거(LEMON: STR-HALL → Stereo Doubler) [추론], IR은 2048 대신 1024 [공식 S01], Cab 모델을 IR 1024로 바꾸는 효과 [추론] | [공식 S01]·[추론] |
| P-16 | Rig를 바꾸면 잔향이 끊김 | NAM 블록이 있는지, FX Loop·USB Audio 사용 여부 | 곡 안 변화는 Scene·Switch Doubling으로 | [공식 S01] |
| P-17 | 신스 음이 늦거나 엉뚱함 | 화음 보이싱, 앞단 Drop Tune | 고음 줄 3~4음 짧은 보이싱, 현악은 표준 튜닝 Rig(LEMON)로 | [추론] |
| P-18 | NAM 블록이 Lite로 바뀜 | 캡처 3개 이상 / NAM 블록 2개 앞의 스테레오 이펙트 | 캡처 2개 이하, 스테레오 이펙트는 NAM 뒤로 | [공식 S01] |
<!-- END GENERATED troubles:3 -->

## 4. 연결·파일·업데이트

<!-- BEGIN GENERATED troubles:4 -->
| ID | 증상 | 먼저 볼 것 | 해결 | 근거 |
|---|---|---|---|---|
| P-19 | Remote 편집기가 안 열림 | ① 같은 Wi-Fi ② Global Settings > HeadRush Remote = On ③ 주소 headrushflexprime.local 또는 화면의 IP | IP 주소로 접속, 처음 연결에서 "not found"면 Wi-Fi 공유기 재시작 | [공식 S01·S04] |
| P-20 | iPhone에서 Remote 화면이 불편함 | 권장 화면 7인치 이상 | 기기 화면에서 직접 입력 (25 문서 H-18) | [공식 S01] |
| P-21 | USB Transfer로 넣은 파일이 안 보임 | 컴퓨터에서 꺼내기 후 기기에서 Sync를 눌렀는지, 폴더·zip은 안 됨 | 꺼내기 → Sync | [공식 S01] |
| P-22 | Dropbox로 가져온 Rig 소리가 다름 | NAM·IR·Clone 파일이 함께 왔는지 | 의존 파일을 따로 가져오기 (18 문서 6장) | [추론] |
| P-23 | 펌웨어 USB 업데이트가 안 됨 | 기기에서 Firmware Update → YES로 업데이트 대기 상태("Update" 표시)인지 | 08 문서 3장 순서대로 | [공식 S02] |
| P-24 | THR 펌웨어를 iPhone으로 못 올림 | iPhone 앱은 업데이트 불가 | PC용 THR Remote 필요 | [공식 S26] |
| P-25 | MIDI 컨트롤러 명령이 안 먹음 | ① MIDI Channel(Omni/1~16) ② 3.5 mm TRS가 Type A인지 ③ Prog Change Recv | Global Settings > MIDI 확인, Type B 장비는 변환 필요 | [공식 S01] |
| P-26 | Bluetooth로 음악이 안 나옴 | 블루투스는 오디오 수신 전용, In Level | Bluetooth In Level 확인 | [공식 S01] |
<!-- END GENERATED troubles:4 -->

## 5. 그래도 안 될 때

1. 같은 증상을 공장 Rig에서 재현 → 재현되면 기기·설정 문제, 안 되면 Rig 설계 문제
2. `python3 tools/validate_rigdesign.py`로 설계 파일 재검사
3. 증상·재현 순서·펌웨어 버전을 GitHub Issue로 기록 → 다음 수정판에서 원인 반영
