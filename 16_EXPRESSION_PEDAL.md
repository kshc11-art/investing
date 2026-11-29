# 16_EXPRESSION_PEDAL — 내장 익스프레션 페달 활용 설계

- 문서 버전: v0.1.0 (2026-11-28), v0.3.0 개정 (실험 표 X는 data/checks.json에서 생성), v0.3.1 개정 (2026-11-29, 0장 캘리브레이션·튜너 진입·드럼 Intensity, X-06)
- 모드 사양 [공식 S01]
  - Classic: 페달 A·B에 각 1개 파라미터, 토 스위치로 A↔B 전환 시 다른 쪽 파라미터는 바이패스, 할당 파라미터는 다른 화면에서 편집 잠김
  - Advanced: A·B에 각 최대 4개, 함께 움직임, 토 스위치 전환 시 이전 페달 파라미터는 **최대값으로 유지**
  - Auto-Engage: A·B에 각 최대 2개, Off Pos(Toe Up / Toe Down / Stop)에 두면 바이패스, Off Delay 0~5000 ms, 토 스위치 전환 시 이전 쪽 바이패스
  - Range: 각 파라미터 전체 범위 대비 %로 설정, 최소·최대를 따로 지정하는지·역방향(힐에서 최대) 가능한지 [실기확인]
  - 토 스위치: 페달 앞끝을 본체에 닿게 한 뒤 눌러야 동작, A/B 선택 상태는 Rig와 함께 저장
  - 외장 페달 On(Global Settings > Expression Pedal): 외장 페달이 B 담당, 내장 토 스위치는 Classic에서 A 블록 On/Off만, Advanced에서는 동작 없음
- 파라미터 키는 커뮤니티 기기 덤프 [S12] 기준 → 화면 라벨 [실기확인]
- Heel = 발뒤꿈치 쪽(앞끝이 올라간 상태), Toe = 앞끝을 누른 상태

## 0. 캘리브레이션 (공연 전·가동 범위가 줄었을 때) [공식 S71]

1. 인코더와 FS2를 누른 채 전원을 켬 → FS1이 초록으로 켜짐
2. 페달을 끝까지 올리고(toe-up) FS1
3. 페달을 끝까지 내리고(toe-down) FS2
4. 페달을 가운데에 두고 FS3 → 정상 부팅

- **FS2 + FS3를 누른 채 전원 = 공장 초기화** (Loop·Rig·Setlist·IR·Clone·설정 삭제 [공식 S06]) — 두 조합 모두 FS2가 들어가므로 손이 미끄러지면 Rig가 지워질 수 있음 → 캘리브레이션 전에도 USB Transfer 백업 [추론]
- Prime용 캘리브레이션 문서는 절차가 다름 → 섞어 쓰지 않음 [공식 S71]
- 끝까지 올려도 Auto-Engage가 바이패스되지 않으면 Off Delay보다 캘리브레이션부터 의심 [추론] (X-06)
- 페달이 "very stiff"해 와우를 섬세하게 다루기 어렵고 육각 렌치로 조절할 수 있다는 리뷰가 있으나 공식 절차·나사 위치는 없음 → 임의로 조이지 않음 [리뷰 S77]
- 튜너 자동 진입: 페달이 Volume 블록에 할당된 Rig에서 toe-up 0 %가 되면 튜너로 들어감 (Engage Tuner when Vol is at 0%, 5.1.0) [공식 S01 4.19.9] — 볼륨 스웰을 쓰는 곡은 Off, FS3 Hold를 Bank A/B에 내준 Rig에서 튜너 진입로가 필요하면 On [추론]
- 드럼머신 화면: "Intensity" on Drum Mach. Page = On이면 페달이 Rig 할당 대신 드럼 Intensity를 조절 [공식 S01 4.19.9]

## 1. 활용 설계 16종

| # | 이름 | 모드 | 블록 > 파라미터 | Heel | Toe | 메모 |
|---|---|---|---|---|---|---|
| 1 | Ambient Morph | Advanced | Eleven Reverb > Mix / Tape Echo > Mix / Tape Echo > Feedback | 10 / 0 / 20 | 45 / 35 / 55 | 드라이 연주 → 공간 확장 |
| 2 | Gain Morph | Advanced | Amp > Gain(덤프 키 GainA·GainB, 화면 라벨 [실기확인]) / Amp > Out Level | 30 / 기준 | 70 / 기준보다 낮게 | 역방향 Range 가능 여부 [실기확인] |
| 3 | Clean-to-Drive Morph | Classic | Mix > A <Crossfade> B (분기 경로: A 클린, B 드라이브) | A 100 % | B 100 % | 공식 할당 항목 [공식] |
| 4 | Delay Feedback | Classic | Tape Echo > Feedback | 20 | 85 | 끝에서 자기 발진, 음량 주의 |
| 5 | Reverb Swell | Classic | Shimmer > Mix | 0 | 60 | 코드 뒤 밀려오는 잔향 |
| 6 | Volume Swell | Advanced (Classic도 가능) | Volume > Volume | 0 | 100 | **Engage Tuner when Vol. is at 0% = Off 필수** — On이면 힐(0 %)에서 튜너 화면이 열려 FS2·FS3 기능이 바뀜 [공식], Classic은 토 스위치가 Volume 블록을 바이패스 |
| 7 | Pitch Dive | Auto-Engage | Wham(Mode = Dive) > Pitch | 원음(바이패스) | 최대 하강 | Off Pos = Toe Up |
| 8 | Octave Sweep | Auto-Engage | Wham(Mode = + 1 Oct) > Pitch | 원음 | +1옥타브 | Muse식 와미 솔로 |
| 9 | Filter Sweep (와우) | Auto-Engage | Black Wah 위치 파라미터 | 저역 | 고역 | 덤프에 위치 키 없음 [실기확인], Bud Wah는 Pedal 키 존재 |
| 10 | Tremolo Depth | Classic | Tremolo > Depth | 0 | 100 | |
| 11 | Modulation Speed | Classic | Chorus > Rate | 0.5 Hz | 6 Hz | |
| 12 | Synth Resonance | Advanced | Hybrid Synth > Cutoff / Reso | 20 / 10 | 90 / 60 | 필터 개폐 |
| 13 | Parallel A/B Blend | Classic | Mix > A <Crossfade> B | A | B | 3번과 같은 기능, 경로 구성만 다름 |
| 14 | 듀얼 앰프 블렌딩 | Classic | Middle Split: A = 클린 앰프, B = 크런치 앰프 → Crossfade | 클린 | 크런치 | 두 앰프 동시 처리 → CPU 확인 |
| 15 | 퍼즈·클린 혼합 | Classic | 분기: A = 클린, B = Tri Fuzz → Crossfade | 클린 | 퍼즈 | 저역 유지형 퍼즈 |
| 16 | 피드백성 음색 | Auto-Engage | Feedback > Mix (Mode = Octave) | 바이패스 | 100 | 앰프 피드백 흉내 |

## 2. 조합 규칙 [추론]

- 와미 피치 곡: Auto-Engage(Off Pos = Toe Up) + Wham 또는 Up Tune(+1~+12반음)·Drop Tune(−12반음까지, 5.0.1부터 Legacy/Refined) [리뷰 S77·공식 S03]
- 그 밖의 곡: Classic의 A = Volume(튜너 자동 진입 경로), 토 스위치 B = 와우 → FS3 Hold를 Bank A/B에 내줘도 튜너로 들어갈 길이 남음
- Auto-Engage 블록은 15 문서 R6에 따라 모든 Scene에서 Off
- 와우(A)와 와미(B)를 한 Rig에 둘 때: Auto-Engage + 토 스위치로 A/B 전환 → 한 번에 하나만 동작
- 볼륨과 와우를 함께 쓰려면 Classic(A = 와우, B = 볼륨), 단 와우 사용 중 볼륨은 바이패스됨 [공식]
- Morph(Advanced)에서 토 스위치를 밟으면 이전 페달 값이 최대로 고정됨 [공식] → B를 비워 둬도 A는 최대로 남으므로, 피하려면 끝까지 세게 밟지 않기(X-03) / 공간계를 최대로 남기는 효과로 일부러 활용 가능
- 힐 값은 블록 기본값과 같게: 페달이 할당된 파라미터는 페달 위치 값으로 바뀌므로, 힐을 0으로 두면 Scene 표에서 켜 둔 효과가 들리지 않음 → `tools/validate_rigdesign.py`가 경고
- 외장 페달 추가 시: 내장 = 와우·와미(A), 외장 = 볼륨·Morph(B)로 역할 분리

## 3. 검증 항목

<!-- BEGIN GENERATED checks:X -->
- 원천: `data/checks.json` 그룹 X — 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 상태 |
|---|---|---|
| X-01 | Range 최소·최대 지정, 역방향 가능 여부 | HARDWARE TEST REQUIRED |
| X-02 | Auto-Engage 블록과 Scene Off 지정의 우선순위 | HARDWARE TEST REQUIRED |
| X-03 | 토 스위치 오작동 빈도 (깊게 밟을 때) | HARDWARE TEST REQUIRED |
| X-04 | 와우 위치 파라미터 화면 이름 | HARDWARE TEST REQUIRED |
| X-05 | Chord Wham·Wham 지연과 음질 | HARDWARE TEST REQUIRED |
| X-06 | 캘리브레이션(16 문서 0장) 전후 Auto-Engage Off Pos = Toe Up에서 끝까지 올렸을 때 바이패스되는지 | HARDWARE TEST REQUIRED |
<!-- END GENERATED checks:X -->
