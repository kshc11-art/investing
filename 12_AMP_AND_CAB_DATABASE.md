# 12_AMP_AND_CAB_DATABASE — 앰프·캐비닛·마이크·IR 목록 (v0.3.0)

- 문서 버전: v0.3.0 (2026-11-28, 신규), `tools/build.py`가 data/flexprime_models.json에서 생성
- 이름·Inspired by: HeadRush **Prime** 공식 모델 페이지 [공식 S07] — Flex Prime 지원은 모델별 미확인 [실기확인]
- 쓰는 Rig와 역할: rigs/*.rigdesign.json에서 자동 집계
- 고르는 순서 [추론]: ① 곡의 원래 앰프 계열(Inspired by) → ② 게인 구간(클린/크런치/하이게인) → ③ 캐비닛 크기(1x12 = 가볍고 중역, 4x12 = 저역·압력) → ④ 마이크(Dyn = 단단한 중역, Ribbon = 부드러운 고역)
- 6번 현 부풂이 있으면 4x12·저역 강한 모델보다 1x12/2x12부터 비교 (04 E09) [추론]

## HeadRush 앰프 모델 — 53개 (Amp 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| 59 DELUXE GAIN MOD | Fender® Tweed Deluxe (Gain Mod) | — |
| 59 TWEED BASS | Fender® ’59 Bassman | — |
| 59 TWEED DELUXE | Fender® Tweed Deluxe | — |
| 59 TWEED PRINCE | Fender® ’59 Princeton | — |
| 64 BLACK LUX NORM | Fender® Deluxe Reverb (Normal) | LEMON 7, LEMON-DT 7, MASTER-D 7 |
| 64 BLACK LUX VIB | Fender® Deluxe Reverb (Vibrato) | — |
| 64 BLACK VIB | Fender® Vibroverb | — |
| 65 BLACK MINI | Fender® Champ 6w | — |
| 65 BLACK PRINCE | Fender® Princeton | — |
| 65 BLACK PRINCE REV | Fender® Princeton Reverb | ANNIE 5 |
| 65 BLACK SR | Fender® Super Reverb "Blackface" | — |
| 65 J45 | Marshall® JTM45 | — |
| 66 AC Hi BOOST | Vox® AC30 Top Boost | CORE-ALT-LITE 6, CORE-ALT-LITE-6 6, YOU 5 |
| 66 AC HI BOOST MOD | Vox® AC30 Top Boost (Mod) | — |
| 66 FLIP BASS | Ampeg® Portaflex B15-N | — |
| 67 BLACK DUO | Fender® Twin Reverb "Blackface" | — |
| 67 BLACK SHIMMER | Fender® Dual Showman | — |
| 67 PLEXIGLAS VARI | Marshall® Super Lead Plexi (Variac Mod) | — |
| 68 PLEXI EL84 MOD | Marshall® Super Lead Plexi (EL34 tubes mod) | — |
| 68 PLEXIGLAS 50W | Marshall® Super Lead Plexi 50W | — |
| 69 BLUE LINE BASS | Ampeg® SVT 300w | — |
| 69 BLUE LINE SCOOP | Ampeg® SVT 300w (Scooped) | — |
| 69 PLEXIGLAS 100W | Marshall® Super Lead Plexi 100W | — |
| 82 LEAD 800 100W | Marshall® JCM800 (Normal) | MASTER-D 7, MOTP 7 |
| 82 LEAD 800 50W | Marshall® JCM800 50w | — |
| 82 LEAD 800 BASS MOD | Marshall® JCM800 (Bass Mod) | — |
| 82 LEAD 800 BRIGHT | Marshall® JCM800 (Bright) | — |
| 82 LEAD 800 TS MOD | Marshall® JCM800 (TS Mod) | — |
| 83 400R | Gallien-Krueger® 800RB | — |
| 84 J-120H | Roland® Jazz Chorus 120 (Head) | — |
| 85 M-2 LEAD | Mesa/Boogie® Mark IIc+ (Drive) | — |
| 85 M-2 LEAD CAP MOD | Mesa/Boogie® Mark IIc+ (Coupling Cap Mod) | — |
| 89 SL-100 CLEAN | Soldano® SLO-100 (Clean) | — |
| 89 SL-100 CRUNCH | Soldano® SLO-100 (Crunch) | — |
| 89 SL-100 DRIVE | Soldano® SLO-100 (Drive) | — |
| 89 SL-100 EXT RANGE | Soldano® SLO-100 (Extreme) | — |
| 92 TREADPLATE MODERN | Mesa/Boogie® Dual Rectifier (Modern) | — |
| 92 TREADPLATE RAW | Mesa/Boogie® Dual Rectifier (Raw) | — |
| 92 TREADPLATE VINTAGE | Mesa/Boogie® Dual Rectifier (Vintage) | — |
| 93 MS30 | Matchless® DC30 | — |
| 97 RB-01B BLUE | Bogner® Ecstasy 101B (Blue Channel) | — |
| 97 RB-01B GREEN | Bogner® Ecstasy 101B (Green Channel) | — |
| 97 RB-01B RED | Bogner® Ecstasy 101B (Red Channel) | — |
| 99 PV51 II CLEAN | Peavey® 5150 II (Clean) | — |
| 99 PV51 II CRUNCH | Peavey® 5150 II (Crunch) | — |
| 99 PV51 II LEAD | Peavey® 5150 II (Lead) | — |
| 05 Tangerine 30 Channel 1 | Orange® AD30HTC ® Clean Channel | — |
| 05 Tangerine 30 Channel 2 | Orange® AD30HTC ® Dirty Channel | — |
| 11 EPB II CLEAN | 2011 ENGL® Powerball II | — |
| 11 EPB II CRUNCH | 2011 ENGL® Powerball II | — |
| 11 EPB II HI-LEAD | 2011 ENGL® Powerball II | — |
| 11 EPB II LO-LEAD | 2011 ENGL® Powerball II | — |
| 17 Trace Elliot ELF | Trace Elliot® ELF | — |

## ReValver 앰프 모델 — 48개 (ReValver Amp 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| 25 ON-1 Clean (fw 5.0.0~) | HeadRush® Original | — |
| 25 ON-1 Crunch (fw 5.0.0~) | HeadRush® Original | — |
| 25 ON-1 Lead (fw 5.0.0~) | HeadRush® Original | — |
| 62 BluesMaker | Marshall® BluesBreaker | — |
| 64 Fox AC30 | Vox® AC30 | — |
| 72 Basic 100 Bass | Fender®Bassman 100 (Bass Channel) | — |
| 72 Basic 100 Both BG | Fender® Bassman 100 (Bass and Normal Channel) | — |
| 72 Basic 100 Guitar | Fender® Bassman 100 (Normal Channel) | — |
| 92 Flathill Dual Ch1 Clean | Mesa Boogie® Dual Rectifier (Channel 1 - Clean) | — |
| 92 Flathill Dual Ch1 Modern | Mesa Boogie® Dual Rectifier (Channel 1 - Modern) | — |
| 92 Flathill Dual Ch1 Normal | Mesa Boogie® Dual Rectifier (Channel 1 - Normal) | — |
| 92 Flathill Dual Ch2 Normal | Mesa Boogie® Dual Rectifier (Channel 2 - Normal) | — |
| 92 Flathill Dual Ch2 Vintage | Mesa Boogie® Dual Rectifier (Channel 2 - Vintage) | — |
| 99 Peavey Classic 30 Ch1 | Peavey® Classic 30 (Channel 1) | — |
| 99 Peavey Classic 30 Ch2 | Peavey® Classic 30 (Channel 2) | — |
| 03 Herr Demon Ch1 | Diezel® Herbert (Channel 1) | — |
| 03 Herr Demon Ch2 | Diezel® Herbert (Channel 2) | — |
| 03 Herr Demon Ch3 | Diezel® Herbert (Channel 3) | ASSASSIN 5, HYSTERIA 4 |
| 04 Hangar 18 LH1000 | Hartke® LH1000 | HYSTERIA 4 |
| 05 Peavey 6505 Clean | Peavey® 6505 (Clean Channel) | — |
| 05 Peavey 6505 Crunch | Peavey® 6505 (Crunch Channel) | — |
| 05 Peavey 6505 Lead | Peavey® 6505 (Lead Channel) | — |
| 05 Peavey 6505+ Clean | Peavey® 6505+ (Clean Channel) | — |
| 05 Peavey 6505+ Crunch | Peavey® 6505+ (Crunch Channel) | — |
| 05 Peavey 6505+ Lead | Peavey® 6505+ (Lead Channel) | — |
| 05 Redhot AD30TC Ch1 | Orange® AD30HTC (Clean Channel) | — |
| 05 Redhot AD30TC Ch2 | Orange® AD30HTC (Dirty Channel) | — |
| 09 Budda SD II Drive | Budda® Superdrive II (Drive Channel) | — |
| 09 Budda SD II Rhythm | Budda® Superdrive II (Rhythm Channel) | — |
| 09 Peavey 3120 Clean | Peavey® 3120 (Clean Channel) | — |
| 09 Peavey 3120 Lead | Peavey® 3120 (Lead Channel) | — |
| 09 Peavey 3120 Rhythm | Peavey® 3120 (Rhythm Channel) | — |
| 09 Peavey Masterpiece 50 Clean | Peavey® Masterpiece 50 (Clean Channel) | — |
| 09 Peavey Masterpiece 50 Lead | Peavey® Masterpiece 50 (Lead Channel) | — |
| 09 Peavey Sensation 20 | Peavey® Sensation 20 | — |
| 10 Budda V20 Drive | Budda® Superdrive V20 (Drive Channel) | — |
| 10 Budda V20 Rhythm | Budda® Superdrive V20 (Rhythm Channel) | — |
| 11 Angel PB II Clean | Engl® Powerball II (Clean Channel) | — |
| 11 Angel PB II Crunch | Engl® Powerball II (Crunch Channel) | — |
| 11 Angel PB II Hi-Lead | Engl® Powerball II (Hi-Lead Channel) | — |
| 11 Angel PB II Lo-Lead | Engl® Powerball II (Lo-Lead Channel) | — |
| 11 Peavey Triple XXX II Clean | Peavey® Triple XXX II (Clean Channel) | — |
| 11 Peavey Triple XXX II Lead | Peavey® Triple XXX II (Lead Channel) | — |
| 11 Peavey Triple XXX II Rhythm | Peavey® Triple XXX II (Rhythm Channel) | — |
| 13 Peavey ValveKing II Clean | Peavey® ValveKing II (Clean Channel) | — |
| 13 Peavey ValveKing II Lead | Peavey® ValveKing II (Lead Channel) | — |
| 14 Peavey Custom Lite 20 | Peavey® Custom Lite 20 | — |
| 90 ACM 900 (fw 5.1.0~) | — | — |

## HeadRush 캐비닛 — 15개 (Cab 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| 1X8 CUSTOM | Fender® Champ | — |
| 1X12 BLACK PANEL LUX | Fender® Deluxe Reverb “Blackface” (Jensen P12N) | ANNIE 6, LEMON 8, LEMON-DT 8, MASTER-D 8 |
| 1X12 TWEED LUX | Fender® Tweed Deluxe (Jensen P12Q) | — |
| 1X15 OPEN BACK | Ampeg® Reverberocket (Jensen C15N) | — |
| 2X12 AC BLUE | Vox® AC30 (Celestion Alnico Blue) | CORE-ALT-LITE 7, CORE-ALT-LITE-6 7, YOU 6 |
| 2X12 B30 | Bogner® (Celestion V30) | — |
| 2X12 BLACK PANEL DUO | Fender® Twin Reverb “Blackface” (Jensen C12N) | — |
| 2X12 SILVER CONE | Roland® JC-120 | — |
| 4X10 BLACK SR | Fender® Super Reverb “Blackface” (CTS Alnico) | — |
| 4X10 TWEED BASS | Fender® ’59 Bassman (Jensen P10Q) | — |
| 4X12 65W | Marshall® (Celestion G12-65) | — |
| 4X12 CLASSIC 30W | Marshall® 1960AV (Celestion V30) | ASSASSIN 6, HYSTERIA 5 |
| 4X12 GREEN 25W | Marshall® 1960A (Celestion G12-H “Greenback”) | MASTER-D 8, MOTP 8 |
| 4X12 GREEN 20W | Marshall® (Celestion G12- M) | — |
| 8X10 BLUE LINE | Ampeg® SVT “Blueline” (Towel Bar) | HYSTERIA 5 |

## HeadRush 캐비닛 마이크 — 10개 (Cab 블록 Mic Type)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| DYN 7 | Shure® SM7 | — |
| DYN 57 | Shure® SM57 | ASSASSIN 6, CORE-ALT-LITE 7, CORE-ALT-LITE-6 7, HYSTERIA 5, LEMON 8, LEMON-DT 8, MASTER-D 8, MOTP 8, YOU 6 |
| DYN 409 | Sennheiser® MD409 | — |
| DYN 421 | Sennheiser® MD421 | HYSTERIA 5 |
| COND 67 | Neumann® U67 | — |
| COND 87 | Neumann® U87 | — |
| COND 414 | AKG® C414 XLS | — |
| RIBBON 121 | Royer® 121 | ANNIE 6 |
| DYN 20 | Electro-Voice® RE20 | — |
| DYN 12 | AKG® D112 | — |

## ReValver 캐비닛 — 67개 (ReValver Cab 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| Angel 412 Slant | Engl® 4x12 (Slant) | — |
| Angel Classic 210 Combo | Engl® Classic 2x10 (Combo) | — |
| Angel Retro 412 Straight | Engl® Retro 4x12 (Straight) | — |
| Angel Standard 412 Straight | Engl® Standard 4x12 (Straight) | — |
| Budda 112 Closed Back | Budda® 1x12 (Closed Back) | — |
| Budda 112 Open Back | Budda® 1x12 (Open Back) | — |
| Budda 212 Closed Back | Budda® 2x12 (Closed Back) | — |
| Budda 212 Open Back | Budda® 2x12 (Open Back) | — |
| Budda 212 Open Back Combo | Budda® 2x12 (Open Back Combo) | — |
| Budda 412 | Budda® 4x12 | — |
| Budda V20 112 Open Back | Budda® V20 1x12 (Open Back) | — |
| Cali Basic 215 (B) | Fender® Bass 2x15 (Bottom Speaker) | — |
| Cali Basic 215 (T) | Fender® Bass 2x15 (Top Speaker) | — |
| Cali Basic 410 | Fender® Bass 4x10 | — |
| California Twin 212 Combo | Fender® Twin 2x12 Combo | — |
| Doc's Best 212 (B) | Thiel® Ported 2x12 (Bottom Speaker) | — |
| Doc's Best 212 (Room) | Thiel® Ported 2x12 (Room) | — |
| Doc's Best 212 (T) | Thiel® Ported 2x12 (Top Speaker) | — |
| Flathill 412 | Mesa Boogie® 4x12 | — |
| Flathill 412 Angled (BR) | Mesa Boogie® 4x12 Angled (Bottom-Right Speaker) | — |
| Flathill 412 Angled (TL) | Mesa Boogie® 4x12 Angled (Top-Left Speaker) | — |
| Flathill Studio 412 (BR) | Mesa Boogie® Studio 4x12 (Bottom-Right Speaker) | — |
| Flathill Studio 412 (TL) | Mesa Boogie® Studio 4x12 (Top-Left Speaker) | — |
| Flathill Texas 212 Combo | Mesa Boogie® Texas 2x12 (Combo) | — |
| Flathill V Mark 112 Combo | Mesa Boogie® V Mark 1x12 (Combo) | — |
| Fox AC30 212 Open Back | Vox® AC30 2x12 (Open Back) | — |
| Hangar18 Drive 410 (BR) | Hartke® 4x10 (Bottom-Right Speaker) | — |
| Hangar18 Drive 410 (TL) | Hartke® 4x10 (Top-Left Speaker) | — |
| Hangar18 XL 4.5 | Hartke® XL 4.5 | — |
| Jarnmalm 412 (BL) | Revalver® Custom 4x12 (Bottom-Left Speaker) | — |
| Jarnmalm 412 (BR) | Revalver® Custom 4x12 (Bottom-Right Speaker) | — |
| Jarnmalm 412 (TL) | Revalver® Custom 4x12 (Top-Left Speaker) | — |
| Jarnmalm 412 (TR) | Revalver® Custom 4x12 (Top-Right Speaker) | — |
| JIM Vintage 112 | Revalver® Custom 1x12 (Vintage) | — |
| Michael 1960A 412 | Marshall® 1960A 4x12 | — |
| Michael ACM800 212 Combo (L) | Marshall® JCM800 2x12 (Combo, Left Speaker) | — |
| Michael ACM800 212 Combo (R) | Marshall® JCM800 2x12 (Combo, Right Speaker) | — |
| Michael Bluesmaker 212 Open Back | Marshall® Bluesbreaker 2x12 Open Back | — |
| Peavey 430A 412 | Peavey® 430A 4x12 | — |
| Peavey 6505 112 Combo | Peavey® 6505 1x12 (Combo) | — |
| Peavey 6505 212 Combo | Peavey® 6505 2x12 (Combo) | — |
| Peavey 6505 412 | Peavey® 6505 4x12 | — |
| Peavey 6505 412 Prototype | Peavey® 6505 4x12 (Prototype) | — |
| Peavey Classic 112 Combo | Peavey® Classic 1x12 (Combo) | — |
| Peavey Classic 412 | Peavey® Classic 4x12 | — |
| Peavey Classic 50 212 Combo (L) | Peavey® Classic 50 2x12 (Combo, Left Speaker) | — |
| Peavey Classic 50 212 Combo (R) | Peavey® Classic 50 2x12 (Combo, Right Speaker) | — |
| Peavey Delta Blues 115 | Peavey® Delta Blues 1x15 | — |
| Peavey Delta Blues 210 | Peavey® Delta Blues 2x10 | — |
| Peavey Pro 410 | Peavey® Pro 4x10 | — |
| Peavey Sensation 20 112 Combo | Peavey® Sensation 20 1x12 (Combo) | — |
| Peavey TVX 410 | Peavey® TVX 410 | — |
| Peavey ValveKing 112 Combo | Peavey® ValveKing 1x12 (Combo) | — |
| Peavey ValveKing 412 (BL) | Peavey® ValveKing 4x12 (Bottom-Left Speaker) | — |
| Peavey ValveKing 412 (BR) | Peavey® ValveKing 4x12 (Bottom-Right Speaker) | — |
| Peavey ValveKing 412 (TL) | Peavey® ValveKing 4x12 (Top-Left Speaker) | — |
| Peavey ValveKing 412 (TR) | Peavey® ValveKing 4x12 (Top-Right Speaker) | — |
| Peavey Windsor 412 Straight | Peavey® Windsor 4x12 (Straight) | — |
| Randy 412 | Randall® 4x12 | — |
| Redhot PPC 112 | Orange® PPC 1x12 | — |
| Redhot PPC 212 | Orange® PPC 2x12 | — |
| Redhot PPC 412 | Orange® PPC 4x12 | — |
| Redhot Vintage 412 (BR) | Orange® Vintage 4x12 (Bottom Right Speaker) | — |
| Redhot Vintage 412 (TL) | Orange® Vintage 4x12 (Top Left Speaker) | — |
| SV810 | Ampeg® SVT 8x10 | — |
| SW Giant 410 | SWR® Giant 4x10 | — |
| VHIII 412 | EVH® 4x12 | — |

## ReValver 캐비닛 마이크 — 31개 (ReValver Cab 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| 4047 SV (LC) | Audio-Technica® AT4047/SV (Low Cut) | — |
| 4047 SC | Audio-Technica® AT4047/SC | — |
| 4060 | Audio-Technica® AT4060 | — |
| 414B (150Hz C) | AKG® C414B (Cardioid, 150Hz Bass Cut) | — |
| 414B (150Hz O) | AKG® C414B (Omnidirecitonal, 150Hz Bass Cut) | — |
| 414B (75Hz C) | AKG® C414B (Cardioid, 75Hz Bass Cut) | — |
| 414B (75Hz O) | AKG® C414B (Omnidirecitonal, 75Hz Bass Cut) | — |
| 414B (Card) | AKG® C414B (Cardioid) | — |
| 414B (Omni) | AKG® C414B (Omnidirecitonal) | — |
| C 4038 | Coles® 4038 | — |
| CMT 55 (C) | Schoeps® CMT 55 (Cardioid) | — |
| CMT 55 (O) | Schoeps® CMT 55 (Omnidirectional) | — |
| MD421 (LC1) | Sennheiser® MD421 (Bass Roll-Off Switch 1) | — |
| MD421 (LC2) | Sennheiser® MD421 (Bass Roll-Off Switch 2) | — |
| MD421 (LC3) | Sennheiser® MD421 (Bass Roll-Off Switch 3) | — |
| MD421 (LCS) | Sennheiser® MD421 (Bass Roll-Off Switch S) | — |
| MD421 (M) | Sennheiser® MD421 (Bass Roll-Off Switch M) | — |
| R121 | Royer® 121 | — |
| Rezio | Reslo® Ribbon Microphone | — |
| SM57 | Shure® SM57 | — |
| SM58 | Shure® SM58 | — |
| SM7 | Shure® SM7 | — |
| SM7 (LC MC) | Shure® SM7 (Low Cut, Mid-Range Emphasis) | — |
| SM7 (LC) | Shure® SM7 (Low Cut) | — |
| SM7 (MC) | Shure® SM7 (Mid-Range Emphasis) | — |
| U87 (C) | Neumann® U87 (Cardioid) | — |
| U87 (Fig 8) | Neumann® U87 (Figure 8) | — |
| U87 (LC C) | Neumann® U87 (Cardioid, Bass Cut) | — |
| U87 (LC Fig 8) | Neumann® U87 (Figure 8, Bass Cut) | — |
| U87 (LC O) | Neumann® U87 (Omnidirecitonal | — |
| U87 (Omni) | Neumann® U87 (Omnidirecitona) | — |

## ChopTones IR — 15개 (IR 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| CT-Bogie110CB-160.wav | Mesa Boogie® 1x10 (Closed Back) | — |
| CT-Bogie212VTY-60957.wav | Mesa Boogie® 2x12 | — |
| CT-Bogie412V30-57421.wav | Mesa Boogie® 4x12 | — |
| CT-BogieWay112-20.wav | Mesa Boogie® 1x12 (Bass Cab) | — |
| CT-Bogna412V30T75-7B.wav | Bogner® 4x12 | — |
| CT-Bogna412V30T75-57421.wav | Bogner® 4x12 | — |
| CT-Brit412G12M-421160.wav | Marshall® 4x12 | — |
| CT-Brit412V30-160121.wav | Marshall® 4x12 | — |
| CT-Brit412V30-609421.wav | Marshall® 4x12 | — |
| CT-BritJH412G12M-58421.wav | Marshall® 4x12 | — |
| CT-Fend312EMFDS-4217B.wav | Fender® 3x12 | — |
| CT-GampeSTV410-47.wav | Ampeg® 4x10 (Bass Cab) | — |
| CT-MarcoNY212-160.wav | Markbass® 2x12 (Bass Cab) | — |
| CT-Mgan112AlnG-42158.wav | Morgan® 1x12 | — |
| CT-Vocs212AlnBL-58.wav | Vox® 2x12 | — |

## HeadRush IR 묶음 — 15개 (IR 블록)

| 모델 | Inspired by | 쓰는 Rig 슬롯 |
|---|---|---|
| 60s412A | Marshall® 4x12 1960A | — |
| 60s412V | Marshall® 4x12 1960V | — |
| Birch115 | Ashdown® 1x15 (Bass Cab) | — |
| Birch410 | Ashdown® 4x10 (Bass Cab) | — |
| Blackline810 | Ampeg® 8x10 | — |
| Fawn212 | Vox® 2x12 | — |
| Jr112 | Fender® 1x12 | — |
| Mkbass212 | MarkBass® 2x12 (Bass Cab) | — |
| Tangerine212OB | Orange® 4x12 (Open Back) | — |
| Tangerine412 | Orange® 4x12 | — |
| Tread212 | Mesa Boogie® 2x12 | — |
| Tread412 | Mesa Boogie® 4x12 | — |
| Twin212OB | Fender® Twin Reverb 2x12 (Open Back) | — |
| Whitemoon112C | Blackstar® 1x12 (Closed Back) | — |
| Whitemoon112OB | Blackstar® 1x12 (Open Back) | — |

## 수량 확인 (표 행 수 vs 공식 페이지 섹션 헤더)

| 섹션 | 표 행 수 | 헤더 수 | 판정 |
|---|---|---|---|
| HeadRush 앰프 모델 | 53 | 53 | 같음 |
| ReValver 앰프 모델 | 48 | 44 | 차이 +4 — 25 문서 1장 (펌웨어 추가 모델·분류 확인) |
| HeadRush 캐비닛 | 15 | 15 | 같음 |
| HeadRush 캐비닛 마이크 | 10 | 10 | 같음 |
| ReValver 캐비닛 | 67 | 67 | 같음 |
| ReValver 캐비닛 마이크 | 31 | 31 | 같음 |
| ChopTones IR | 15 | 15 | 같음 |
| HeadRush IR 묶음 | 15 | — | 헤더에 개수 없음 |
