# 11_EFFECTS_ENCYCLOPEDIA — 이펙트 사전 (v0.2.0)

- 문서 버전: v0.2.0 (2026-11-28), `tools/make_effects_doc.py`로 생성 — 손으로 고치지 말고 스크립트를 고친 뒤 다시 생성
- 모델 이름·Inspired by: 공식 모델 페이지 [공식 S07] — Flex Prime에 모두 있는지는 [실기확인]
- 주요 파라미터: 커뮤니티 덤프(Core 기준) 내부 키 [커뮤니티 S12] — 화면 라벨과 다를 수 있음 [실기확인]
- 쓰는 곳: rigs/*.rigdesign.json에서 자동 집계, 메모: 프로젝트 사용 조언 [추론]
- 앰프·캐비닛·마이크·IR 목록은 data/flexprime_models.json 참조 (12 문서 예정)
- 수록 모델: 119개 (이펙트 분류만)

## OVERDRIVE (16)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Jimmy OD | MXR® Timmy | Gain 0~100, Treble 0~100, Bass 0~100, Volume 0~100, SoftClip(1·2·3) | YOU | 투명한 OD, 리드 추가 게인 (5.0.0~) |
| Palace OD | MXR® Duke of Tone | Drive 0~100, Tone 0~100, Volume 0~100, Type(OD·Boost·Dist) | ANNIE, MASTER-D, YOU | 부스트·OD 겸용, 리듬 드라이브 (5.0.0~) |
| Anxiety OD | Fulltone® OCD | Level 0~100, Drive 0~100, Tone 0~100, Hi-Lo(Low·High) |  |  |
| Anxiety OD V2 | Fulltone® OCD (HeadRush® Mod) | Level 0~100, Drive 0~100, Tone 0~100, Hi-Lo(Low·High) |  |  |
| B2 Drive | Boss® BD-2 Blues Driver | Level 0~100, Gain 0~100, Tone 0~100 |  |  |
| Budda OM OD | Budda® OM OD | Gain 0~100, Level 0~100, Tone 0~100 |  |  |
| Budda ZenMan | Budda ® ZenMan | Tone 0~100, Gain 0~100, Boost 0~100, Level 0~100, EQ(Phat·Vintage), ToggleBoost, … |  |  |
| D250 Drive | DOD® Overdrive Preamp 250 | Level 0~100, Gain 0~100 |  |  |
| Green JRC-OD | Ibanez® TS808 | Drive 0~100, Tone 0~100, Level 0~100 |  |  |
| Greener | Maxon®/Ibanez® Tube Screamer (Revalver® Mod) | Drive 0~100, Tone 0~100, Level 0~100 |  |  |
| Greener Lite | Maxon®/Ibanez® Tube Screamer (Revalver® Mod) | Drive 0~100, Level 0~100 |  |  |
| Grinder Bass OD | Revalver® Original (Plug-in) | Drive 0~100, Clarity 0~100, Level 0~100 |  |  |
| K Drive | Klon® Centaur | Level 0~100, Drive 0~100, Tone 0~100 | LEMON, LEMON-DT | 가벼운 크런치·부스트 |
| S1 Drive | Boss® SD-1 Super Overdrive | Level 0~100, Drive 0~100, Tone 0~100 |  |  |
| Sher'ff | Marshall® Guv'nor | Gain 0~100, Bass 0~100, Middle 0~100, Treble 0~100, Level 0~100 |  |  |
| Treble Booster | Dallas® Rangemaster Treble Booster | Boost 0~100 |  |  |
| White Boost | Xotic® RC Booster | Gain 0~100, Treble 0~100, Bass 0~100, Volume 0~100 |  |  |
| Glorious Drive | JHS® Morning Glory | Drive 0~100, Level 0~100, Tone 0~100, Gain(Low·High), Hi-Cut |  |  |

## DISTORTION/FUZZ (11)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| 8-BIT CRUSH | OTO® Biscuit | Freq 20~20000, Q 0~100, Drive 0~12, FXOut -24~0, Mix 0~100, ThresholdExp -60~0, … |  |  |
| B DIST 7000 | Darkglass® Microtubes B7K Ultra V2 Bass Preamp | DistLev 0~100, Drive 0~100, Blend 0~100, Master 0~100, Bass -12~12, LoMids -12~12, … |  |  |
| Black Death | ProCo® Rat | Distortion 0~100, Filter 0~100, Volume 0~100 |  |  |
| BLACK OP | ProCo® Rat | Distortion 0~100, Cutoff 0~100, Volume 0~100 |  |  |
| D1 Distortion | Boss® DS-1 | Level 0~100, Dist 0~100, Tone 0~100 |  |  |
| DC DISTORT | Avid® Custom Distortion (Eleven Rack) | Gain 0~100, Treble 0~100, Bass 0~100, Volume 0~100 |  |  |
| MX Dist | MXR® Distortion | Output 0~100, Dist 0~100 |  |  |
| OCT FUZZ | Dunlop® JH-OC1 Octavio | Volume 0~100, Drive 0~100 |  | 옥타브 업 퍼즈 — 옥타브 느낌이 필요한 리프 |
| Round Fuzz | Dunlop® Fuzz Face | Volume 0~100, Fuzz 0~100 | ASSASSIN | 빈티지 퍼즈, 솔로용 |
| Slab O Meat | Revalver® Original (Plug-in) | Drive 0~100, Tone 0~100, Level 0~100 |  |  |
| TRI FUZZ | EHX® Big Muff Pi | Volume 0~100, Sustain 0~100, Tone 0~100 | HYSTERIA, MASTER-D, MOTP | 두꺼운 퍼즈 — Muse 계열 퍼즈 근사(Fuzz Factory 모델 없음) |

## DYNAMICS/EQ (10)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Acoustic Sim | Boss® Acoustic Simulator | Level 0~100, Body 0~100, Tone 0~100, Mode(Standard·Jumbo·Enhance·Piezo) |  |  |
| Acoustic Pre | HeadRush® Original | Low -12~12, Mid -12~12, High -12~12, Phase(Norm·Inv) |  |  |
| Auto Q 8 Band EQ | Revalver® Original (Plug-in) | UseAutoQ, LowShelfFrequency 35~450, LowShelfGain -10~10, LowShelfQ 0.25~2.5, LowFrequency 50~200, LowGain -15~15, … |  |  |
| BASS EQ | Avid® Custom EQ (Eleven Rack) | Level -20~6, Frequency 1~10, Q(Shallow·Deep) |  |  |
| G EQ | Revalver® Original (Plug-in) | Gain60Hz -15~15, Gain100Hz -15~15, Gain200Hz -15~15, Gain400Hz -15~15, Gain800Hz -15~15, Gain1_6kHz -15~15, … |  |  |
| GRAPHIC EQ | Avid® Custom Graphic EQ (Eleven Rack) | LoGain -12~12, LoMidGain -18~18, MidGain -18~18, HiMidGain -18~18, HiGain -12~12, Gain -20~6, … | ASSASSIN, HYSTERIA, MASTER-D, YOU | LEAD+3 (솔로 음량 +3 dB) 공통 프리셋 |
| PARA EQ | Avid® Custom Parametric EQ (Eleven Rack) | Type1(Shelf·Peak·6dB·12dB·…), Type4(Shelf·Peak·6dB·12dB·…), Gain1 -24~12, Gain2 -18~18, Gain3 -18~18, Gain4 -24~12, … | ANNIE, ASSASSIN, HYSTERIA, LEMON, LEMON-DT, MASTER-D, MOTP, YOU | PRE-LOW·ROOM-THR·ROOM-FLAT 공통 프리셋, Band1·Band4만 형식 선택, Band2·3은 Peak 고정 |
| Promise EQ | Providence® DBS-1 Bass EQ | Bass A -14~14, Mid A -14~14, Mid Freq A 150~1000, Treble A -14~14, Master A 0~100, Bass B -14~14, … |  |  |
| 10 Freq EQ | MXR® M108 Ten Band EQ | Gain31 -12~12, Gain62 -12~12, Gain125 -12~12, Gain250 -12~12, Gain500 -12~12, Gain1k -12~12, … |  |  |

## COMPRESSOR (6)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Budda Comp | Budda® Chakra Compessor | Gain 0~100, Level 0~100, Compression 0~100, Attack 0~100 |  |  |
| DynIII Comp | Avid® Dynamic III Comp (Plug-in) | Threshold -60~0, Attack 0.01~300, Release 5~4000, Ratio 1~100, Knee 0~30, Gain 0~40, … |  | 수치형 컴프 (Threshold·Ratio·Attack) — 6번 줄 피크 다듬기 실험(10 문서 3.3) |
| Gray Comp | Ross® Compressor | Sustain 0~100, Level 0~100 | ANNIE, ASSASSIN, LEMON, LEMON-DT, MASTER-D, YOU | 상시 컴프의 기본값, 클린 아르페지오 균일화 (공통 프리셋 COMP-ROSS) |
| Pressor | Revalver® Original (Plug-in) | Gain 0~100, Sensitivity 0~100 |  |  |
| Side Comp | HeadRush® Original | Threshold -60~0, Attack 0.01~300, Release 5~4000, Ratio 1~100, Knee 0~30, Gain 0~40, … |  |  |
| Slammer | Revalver® Original (Plug-in) | Gain 0~100, Attack 2~50, Compression 0~100 |  |  |

## DELAY (14)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Again Delay | Revalver® Original (Plug-in) | Sync, AmbOn, AmbLevel -6~18, AmbRoomSize 35~150, ChorusRate 0.1~1, ChorusDepth 0~100, … |  |  |
| AIR DELAY | Pro Tools® AIR Delay (Plug-in) | Sync, Delay 1~4000, Feedback 0~100, Ratio -100~100, Width 0~100, FdbkHighCut 1000~20000, … |  |  |
| BBD DELAY | EHX® Deluxe Memory Man | Sync, Delay 32~1520, Feedback 0~100, InputGain 0~100, Mix 0~100, LFOSpeed 0.5~5, … | YOU | 모듈레이션 딜레이, Mode는 5.1.0 추가(카탈로그에 없음) |
| Budda Samsara Delay | Budda® Samsara Delay | Sync, Level 0~100, Time 140~640, Feedback 0~100, Tone 0~100, Tails, … |  |  |
| DYN DELAY | Pro Tools® AIR Dynamic Delay (Plug-in) | Sync, Delay 1~4000, Feedback 0~100, Ratio -100~100, Width 0~100, Stereo, … |  |  |
| M104 Analog Delay | Moog® Moogerfooger MF104M Analog Delay | Sync, LFORate 0~100, LFODepth 0~100, Drive 0~100, DelayTime 20~800, DelayFdbk 0~90, … |  |  |
| PITCH DELAY | Boss® PS-3 | Sync, Mode(+13 Semi·+12 Semi·+11 Semi·+10 Semi·…), Detune -50~50, Mix 0~100, Delay 1~2000, Fdbk 0~65, … |  |  |
| RESO DELAY | RESO DELAY (HeadRush® Original) | Threshold 0~100, Attack 5~2000, Range(Bass·Low·Mid·High), Feedback 0~100, Mix 0~100, LPFreq 500~20000, … |  |  |
| REVERSE DELAY | Boss® DD-5 | Sync, Delay 5~5000, Feedback 0~100, LowCut 20~500, HighCut 500~20000, Mix 0~100, … |  |  |
| STEREO DOUBLER | Stereo Doubler (HeadRush® Original) | Intensity 0~100, Separation 0.01~200, Width 0~100 | ASSASSIN, HYSTERIA, LEMON, LEMON-DT | 좌우 더블링 — 원곡 L/R 두 기타 대체, 모노 출력에서는 위상 주의 |
| TAPE ECHO | Maestro® Echoplex EP-3 | Sync, Delay 20~2400, Feedback 0~100, RecordLevel 0~100, Mix 0~100, HeadTilt 0~100, … | ANNIE, ASSASSIN, HYSTERIA, LEMON, LEMON-DT, MASTER-D, MOTP | 기본 딜레이, Sync 시 점8분음표는 3/16 표기 |
| Time Warp | Digitech® Space Station (Warp Mode) | Sync, Delay 200~2400, Feedback 0~100, Mix 0~100, Warp 0~100, Tails, … |  |  |
| Multi Delay | HeadRush® Original | Sync, Delay 10~4000, Feedback 0~100, Mix 0~100, Routing(Tap 4->Input·Tap 4->Tap 1·Tap 4->Tap 2·Tap 4->Tap 3·…), TapMode(Ratio 1/8·Ratio 1/6·Ratio 1/16·Ratio 1/12·…), … |  |  |
| Grain Delay | HeadRush® Original | Sync, PreDelay 0~2000, Delay 10~2000, Rate 2~100, Length 10~1000, Smooth 0~100, … |  |  |

## REVERB (7)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| AIR REVERB | Pro Tools® AIR Reverb (Plug-in) | Mode(Room·Hall·Chamber·Studio·…), Time 0.45~144, Size 0~100, Mix 0~100, Color 20~20000, Tails, … | ANNIE, LEMON, LEMON-DT, MASTER-D, MOTP, YOU | 기본 리버브 (Room·Hall 등 8모드) |
| ELEVEN REVERB | Avid® Reverb One (Eleven Rack) | Mode(Echo Room Short·Studio·Small Room·Jazz Club·…), Decay 0~100, Tone 0~100, Pre-Delay 0~200, Mix 0~100, Tails, … | ASSASSIN, HYSTERIA, LEMON, LEMON-DT | 모드가 많은 리버브 (Concert Hall 등) — LEMON 현악 홀 |
| Party Verb | HeadRush® Original (Particle Reverb) | Time 0~100, Mode(Pure Verb·Minor Third·Major Third·Fourth·…), Gain 0~100, Width 0~100, Damp 0~100, Mix 0~100, … |  |  |
| SHIMMER | Shimmer Reverb (Headrush® Original) | Sync, Interval(- 2 Oct·- 1 Oct·+ 1 Oct·+ 2 Oct), Delay 0~4000, ReverbTime 0~100, Mix 0~100, Tone 0~100, … |  | 옥타브 잔향 패드, CPU 확인 |
| SPRING REVERB | Fender® Spring Reverb | Decay 1~5.4, Tone 3.2~17, Mix 0~100, DiffusionOn, Width 0~100, Tails, … |  |  |
| Spring Guru | HeadRush® Original | Decay 0.2~20, Tone 3.2~17, Clip 0~100, Twang 0~100, Springs(Single: A-Type·Single: B-Type·Double: A-Type·Double: B-Type·…), Mix 0~100, … |  |  |
| C Verb | HeadRush® Original | HighPassFrequency 25~500, LowPassFrequency 1000~10000, Mix -30~6, Dry -128~0, ReverbFile, IRName, … |  | 컨볼루션 리버브 — Rig당 1개만 |

## CHORUS (7)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Budda Karma Chorus | Budda® Karma Chorus | Sync, Speed 0.01~10, Level 0~100, VibratoMix 0~100, Depth 0~100, VToggle, … |  |  |
| C2 Bass Chorus | Boss® CE-2B Bass Chorus | Sync, Rate 0.01~10, Depth 0.01~100, Level 0~100 |  |  |
| C2 Chorus | Boss® CE-2 Chorus | Sync, Rate 0.01~10, Depth 0.01~100 | MASTER-D, YOU | 얕은 클린 코러스 |
| Chorus | Boss® CE-1 (Chorus Mode) | Sync, Rate 0.1~10, Depth 0~100, Feedback 0~100, Mix 0~100 |  |  |
| Detune | HeadRush® Original | Detune1 -50~50, Detune2 -50~50, Mix 0~100, Delay1 1~300, Delay2 1~300, LowCut 20~500, … |  | 듀얼 디튠 — 현악 합주 같은 두께 |
| Dim Chorus | Boss® Waza Craft Dimension-C Chorus | One, Two, Three, Four, Mode(Stomp·Rack), Width 0~100, … |  |  |
| Multi Chorus | AIR® Multichorus (Plug-in) | Sync, Rate 0.1~10, Depth 0~100, Mix 0~100, Width 0~100, PreDelay 0~100, … |  |  |

## PHASER/FLANGER (10)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Air Flanger | AIR® Flanger (Plug-in) | Sync, Rate 0.1~10, Depth 0~100, Feedback 0~100, Mix 0~100, Width 0~100, … |  |  |
| Analog Flanger | Revalver® Original (Plug-in) | Sync, Rate 0.01~10, Feedback -0.5~0.5, Wet 0~100, Depth 0~100 |  |  |
| Digital Flanger | Revalver® Original (Plug-in) | Sync, Rate 0.01~10, Feedback -0.5~0.5, Wet 0~100, Depth 0~100, Stereo 0~100, … |  |  |
| Flanger | Avid® Eleven Rack Flanger | Sync, Rate 0.01~10, Depth 0~100, Feedback -100~100, PreDelay 0~12, Stereo 0~180, … | MOTP | Map of the Problematique 플랜징 |
| Orange Phaser | MXR® Phase 90 | Sync, Rate 0.15~11, Stereo |  |  |
| Ring Mod | HeadRush® Original | Rate 200~2000, Mix 0~100, Tone 0~100 |  |  |
| Square-Phase | MXR® Phase 90 | Sync, Speed 0.2~10 |  |  |
| Stone Phaser | EHX® Small Stone | Sync, Rate 0.1~10, Depth 0~100, Feedback 0~100, Stereo, Mix 0~100, … |  |  |
| Tron Phaser | Mu-Tron® Phasor II | Sync, Rate 0.1~10, Depth 0~100, Feedback 0~100, Stereo, Mix 0~100, … |  |  |
| Vibe Phaser | Shin-ei® Uni-Vibe | Sync, Rate 1~8.6, Volume 0~100, Depth 0~100, Mode(Chorus·Vibrato) |  |  |

## VIB/TREM/ROTARY (6)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| AIR Vibrato | AIR® Vibrato (Plug-in) | Sync, Rate 0.1~12, Shape 0~100, Depth 0~100, Offset 0~360 |  | 모양(Shape)·오프셋까지 조절되는 비브라토 |
| Panner | Avid® Panner (Eleven Rack) | Sync, Pan -100~100, Delay -30000~30000, Rate 0.1~12, Shape 0~100, Depth 0~100, … |  |  |
| Rotary | AIR® Rotary Module (Plug-in) | Cabinet(120·122·21H·Foam Drum·…), Move(Stop·Start), Speed(Slow·Fast), StopMode(Thru·Brake), Balance -100~100, Mix 0~100, … |  |  |
| Tremolo | Boss® TR-2 Tremolo | Sync, Rate 0.1~12, Shape 0~100, Depth 0~100, Offset 0~360 |  |  |
| Tube Tremolo | Revalver™ Original (Plug-in) | Sync, Rate 0.01~10, Depth 0~100, Saturation 0~100 |  |  |
| Vibrato | Boss® CE-1 (Vibrato Mode) | Sync, Rate 3.2~12, Depth 0~100, Width 0~100 | ANNIE | 피치 비브라토 — annie. 로파이 흔들림 |

## WAH/FILTER (8)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Air Filter | AIR® Filter (Plug-in) | LFOSync, Freq 20~20000, Reso 0~100, Fat 0~100, Mode(24dB·18dB·12dB·BP·…), LFORate 0.1~10, … |  |  |
| Black Wah | MXR® Cry Baby | Level 0~100, MakeUp -3~6 | MASTER-D | 와우 — 위치 파라미터 이름은 덤프에 없음(16 문서 X-04) |
| Budda BudWah | Budda® BudWah | Pedal 0~100 |  |  |
| Env Filter | DOD® FX25 Envelope Filter | Range 0~100, Sensitivity 0~100 |  |  |
| More Wah | Morley® Wah | Level 0~100, MakeUp 0~100 |  |  |
| Shine Wah | Vox® V486 | Level 0~100, MakeUp -3~6 |  |  |
| Tron Filter | Mu-Tron® III Envelope Filter | Freq 20~1000, Reso 0~100, Fat 0~100, Mode(24dB·18dB·12dB·BP·…), LFODepth 0~100, Mix 0~100, … |  |  |
| White Bass Wah | Dunlop® Cry Baby 105Q Bass Wah | Level 0~100, MakeUp -3~6, Q 0~100 |  |  |

## PITCH (7)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Up Tune | Headrush® Original | Mode(Up 1·Up 2·Up 3·Up 4·…), Mix 0~100, Level -60~6 |  |  |
| Chord Wham | Digitech® Whammy (Poliphonic) | Sync, Mode(+ 2 Oct·+ 1 Oct·+ 5th·+ 4th·…), Pitch 0~100, Offset 0~100, Mix 0~100, Delay 0~2000, … | HYSTERIA | 폴리포닉 와미 — Hysteria 코러스 피치 흔들기 |
| Drop Tune | Digitech® Drop | Mode(Down 1·Down 2·Down 3·Down 4·…), Mix 0~100, Level -60~6, Legacy(Refined·Legacy) | LEMON, LEMON-DT | 가상 다운 튜닝 (모든 줄 함께), Refined/Legacy는 5.0.1~ |
| Harm | Digitech® Whammy (Harmony) | Mode(+/- Oct·- 5th / 4th·- 4th / 3rd·+ 5th / 7th·…), Pitch 0~100, Mix 0~100, Offset 0~100 |  |  |
| Octaves | Boss® OC-2 Octave | OctaveA 0~100, OctaveB 0~100, Mix 0~100 | HYSTERIA, MOTP | 옥타브 아래 (OC-2) — 베이스 리프·저음 보강 |
| Octaves Up | HeadRush® Original | OctaveA 0~100, OctaveB 0~100, Mix 0~100 | ANNIE | 옥타브 위 겹침 |
| Smart Harm | HeadRush® Original | Scale(Maj·Min·Mel Mn·Harm Mn·…), Key(E·F·F#·G·…), Learn, Mix 0~100, Detune1 -50~50, Pitch2Vol -60~6, … |  | 키·스케일 기반 화음 — 2성부 선율 |
| Wham | Digitech® Whammy (Classic) | Mode(+ 2 Oct·+ 1 Oct·+ 5th·+ 4th·…), Pitch 0~100, Offset 0~100 | ASSASSIN, MASTER-D, MOTP | 와미 (+1 Oct·Dive 등) — Auto-Engage로 페달 움직일 때만 |

## SYNTH (4)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| AMBI VERB | HeadRush® Original | Attack 0~100, Release 0~100, Tone 0~100, Mod 0~100, Mix 0~100, Tails, … |  |  |
| Hybrid Synth | HeadRush® Original | Octave(-2·-1·+/-0·+1·…), VolTrack 0~100, MaxNoteVol 50~100, Attack 0~100, Release 0~100, DryVol 0~100, … | LEMON, LEMON-DT, MOTP | 기타 → 신스, 아르페지에이터(4.0.0~) — LEMON 현악 패드, MOTP 아르페지오 |
| Electric Piano | HeadRush® Original | Octave(-1·+/-0·+1·+2), VolTrack 0~100, MaxNoteVol 50~100, Attack 0~100, Release 0~100, DryVol 0~100, … |  |  |
| DB-33 Organ | HeadRush® Original | Octave(-1·+/-0·+1·+2), VolTrack 0~100, MaxNoteVol 50~100, Attack 0~100, Release 0~100, DryVol 0~100, … |  |  |

## RHYTHMIC (2)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Kill Seq | HeadRush® Original | PedalOn, Pedal 0~100, PattA(None·Straight·Quarters·1 And 3·…), PattB(None·Straight·Quarters·1 And 3·…), PattC(None·Straight·Quarters·1 And 3·…), PattD(None·Straight·Quarters·1 And 3·…), … | MOTP | 리듬 게이트 + 피치 모듈레이션(Toggle +12 등) — MOTP 옥타브 토글 |
| Splicer | HeadRush® Original | Category(Simple 1·Simple 2·Tremolo·Polymetric·…), Pattern(1·2·3·4·…), Channels(Dual·Single A·Single B·L/R), SFXOn, BPFOn, Attack 0~100, … |  | 리듬 슬라이스 효과 |

## VOLUME/DYNAMICS (5)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Autoswell | Digitech® Crescendo | Threshold 0~100, Attack 5~2000, Mode(Fast·Slow) | LEMON, LEMON-DT | 자동 볼륨 스웰 — 바이올린처럼 어택 제거 (LEMON B1) |
| Feedback | HeadRush® Original | Mode(Unity·4th·5th·Octave), Volume 0~100, Mix 0~100, Range 160~580, Attack 200~5000, Release 200~10000, … |  | 앰프 피드백 흉내 (Unity·4th·5th·Octave) |
| Hold | Electro-Harmonix® Freeze | Mix 0~100, Level -60~6, Attack(200 ms·400 ms·800 ms), Release(0 ms·400 ms·1.0 s·3.2 s) |  | 프리즈 — 화음을 붙잡아 패드처럼 |
| Volume | HeadRush® Original | Volume 0~100, MinVolume 0~90, Linear | LEMON, LEMON-DT | 볼륨 페달 블록 — Engage Tuner when Vol. is at 0% 설정 주의 |
| Sustain | HeadRush® Original | Mix 0~100, Filter 1.2~40, Attack 250~1000, Release 1~360 |  |  |

## UTILITY (3)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Gate | Rocktron® Hush | Threshold -120~0, Release 1~3000, FilterThreshhold -120~-60 |  | 노이즈 게이트 |
| Kaften Gate | Revalver® Original (Plug-in) | Thresh -110~-32, Attack 0.1~30, Sidechain, Link |  |  |
| Noise Filter | HeadRush® Original | Hi_Thresh -60~0, Lo_Thresh -60~0, Attack 0.01~300, Release 5~4000 |  |  |

## EQ (fw 5.1.0 addition)

| 모델 | Inspired by | 주요 파라미터 | 쓰는 곳 | 메모 |
|---|---|---|---|---|
| Graphic Bass EQ (fw 5.1.0) | — | 카탈로그 없음 |  |  |
