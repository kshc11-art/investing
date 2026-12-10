# 01_RESEARCH_SOURCES: 출처 등록부

- 문서 버전: v0.2.0 (2026-11-28, 모든 자료 이 날짜에 확인), v0.15.8 개정 (2026-12-07, S163: Prime .rig 공개 샘플), v0.3.0 개정 (S62~S66 추가, S08 인용 위치), v0.3.1 개정 (2026-11-29, S67~S89: 심층 조사 출처·커뮤니티 Wi-Fi API 도구, 조사 보고서 자체는 저장소에 넣지 않고 내용을 각 문서에 반영, S90~S99: 곡 구간·코드·크레딧, S100~S103: 화면 디자인·연주 화면, H-S01~H-S28: Hysteria 문서 통합)
- 분류: [공식] 제조사 문서 / [리뷰] 전문지·제3자 측정·리뷰 / [언론] 매체 기사 / [사용자] 커뮤니티·복수 사용자 경험 / [커뮤니티] 공개 저장소·탭·DB
- 원문 보관: 공식 PDF는 저장소 `sources/`에 넣지 않고 URL만 기록 (저작권), 필요 시 사용자가 직접 내려받기
- Hysteria 이전 테스트 문서(v0.1.0)의 자체 출처 번호 S01~S28은 맨 아래 "Hysteria 출처 (H-S)" 표의 H-S01~H-S28: 문서 본문은 v0.3.1에서 19 문서 5장으로 합침

## HeadRush Flex Prime

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S01 | [공식] | HeadRush Flex Prime User Guide v5.2.0 (75쪽, 2026-09 수정) | https://cdn.inmusicbrands.com/Software/SGEE/52/HeadRush%20Flex%20Prime%20-%20User%20Guide%20-%20v5.2.0.pdf | 05·07·10·15·16·17·18·22·23·24 |
| S02 | [공식] | Firmware 5.2.0 릴리스 노트 (2026-10) | https://cdn.inmusicbrands.com/Software/SGEE/52/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.2.0.pdf | 08·18·24 |
| S03 | [공식] | Firmware 5.1.0 릴리스 노트 (2026-08, 5.0.1·5.0.0·4.1.1 포함) | https://cdn.inmusicbrands.com/Software/SGEE/51/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.1.0.pdf | 08·10·18·22 |
| S04 | [공식] | Firmware 4.1.0 릴리스 노트 (2025-07, 4.0.0 포함) | https://cdn.inmusicbrands.com/Software/SGEE/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v4.1.0.pdf | 08·15·18·20 |
| S05 | [공식] | Firmware 4.0.0 릴리스 노트 (2024-11) | https://cdn.inmusicbrands.com/HeadRush/FW/4/Finalized%20Update%20Guide%20and%20Change%20Notes%20PDFs/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v4.0.0.pdf | 08 |
| S06 | [공식] | HeadRush Flex Prime FAQ | https://support.headrushfx.com/en/support/solutions/articles/69000862403-headrush-flex-prime-frequently-asked-questions | 07·15·22 |
| S07 | [공식] | HeadRush 모델 목록 페이지 (Prime 제품 페이지): FAQ(S06)는 "Prime·Core와 같은 DSP, 보컬 FX 없음"만 밝힘 → Flex Prime에 모델이 모두 있는지는 [실기확인] | https://imb-web-headrush.s3.amazonaws.com/products/prime/index.html | data/flexprime_models.json |
| S08 | [공식] | HeadRush Effect and Control List | https://support.headrushfx.com/en/support/solutions/articles/69000801099-headrush-effect-and-control-list |  11·data/param_glossary.json 화면명 (Hysteria 출처의 H-S05) |
| S09 | [언론] | Flex Prime·v4.0 발표 (Sound On Sound, Sonicstate 2024-11-15) | https://www.soundonsound.com/news/headrush-flex-prime-frfr-go-revalver-amp-cloner · https://sonicstate.com/amped/2024/11/15/headrush-expands-its-lineup/ | 08 |
| S10 | [언론] | Mixdown: 5.2 펌웨어 | https://mixdownmag.com.au/news/new-firmware-update-from-headrush/ | 참고 (본문 미인용, 08은 공식 노트 S02 사용) |
| S11 | [언론] | Sweetwater: 5.1 공개일 (2026-08-01) | https://www.sweetwater.com/sweetcare/articles/headrush-firmware-update-instructions/ | 08 |
| S12 | [커뮤니티] | headrush-core-toolkit (MIT): Core 로컬 API 기반 136개 블록 파라미터 목록 · API 참고 문서(v0.23.0에서 읽음): `/Evil/Engine/FootSwitch`의 같은 Scene 키, `/Evil/API/Blocks`의 블록 프리셋 메서드 `blockPresets`·`loadBlockPreset`·`createPreset`·`renamePreset`·`deletePreset` (Core 5.0.1, Flex Prime 미확인) | https://github.com/venyavekk-dev/headrush-core-toolkit | data/block_params_community.json, 10·11·16·20·22 |
| S13 | [커뮤니티] | guitar-modeler-mcp (MPL-2.0): 구형 HeadRush 블록 프리셋·Rig 템플릿 | https://github.com/d-led/guitar-modeler-mcp | 22 |
| S14 | [커뮤니티] | headrush-songs: Flex Prime 곡 Rig 문서화 관행 | https://github.com/sud0n1m/headrush-songs | 18·22 |

## Yamaha THR-II

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S20 | [공식] | THR30II Wireless / THR10II Wireless / THR10II Reference Manual (F0, 2025-03): 신호 흐름도·사양·앰프 목록 | https://usa.yamaha.com/files/download/other_assets/7/1287107/THR30II_Wireless_reference_manual_En_F0.pdf | 05·06·24 |
| S21 | [공식] | THR Remote V1.7.0 for Win (펌웨어 1.50) | https://usa.yamaha.com/support/updates/thr-remote-win.html | 06 |
| S22 | [공식] | THR Remote V1.3.2 for Mac (펌웨어 1.44) | https://usa.yamaha.com/support/updates/thr_remote_mac.html | 06 |
| S23 | [사용자] | Yamaha Musicians 포럼: 펌웨어 1.40.0.a, changelog 미공개 의견 | https://yamahamusicians.com/forum/threads/new-firmware-remote-app-for-thrii-series.16546/ · https://yamahamusicians.com/forum/threads/where-are-firmware-changelogs.20485/latest | 05·06 |
| S24 | [공식] | 2020 THR-II Wireless 안전 펌웨어 공지 | https://usa.yamaha.com/news_events/2020/0200_thr_caution.html | 06 |
| S25 | [공식] | THR Remote V1.6.0 for Mac | https://ch.yamaha.com/support/updates/thr-remote-mac.html | 06 |
| S26 | [공식] | App Store THR Remote (Yamaha 작성 릴리스 노트 1.3.2·1.4.0·1.5.0) | https://apps.apple.com/us/app/thr-remote/id1477269655 | 06·24 |
| S27 | [제3자] | 148Apps THR Remote 버전 날짜 목록 | https://www.148apps.com/app/1477269655/ | 06 |

## 기타·셋업

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S30 | [리뷰] | Cort MBC-1: MusicRadar 리뷰, Guitar World 리뷰, Premier Guitar 리뷰, MusicRadar 발표, Musician's Friend 사양 | https://musicradar.com/reviews/guitars/cort-manson-mbc-1-matthew-bellamy-signature-616212 · https://guitarworld.com/gear/review-cort-mbc-1-matthew-bellamy-signature-guitar-video · https://www.premierguitar.com/articles/23228-cort-mbc-1-matt-bellamy-review · https://musicradar.com/news/guitars/manson-guitar-works-and-cort-announce-affordable-mbc-1-matt-bellamy-signature-model-611451 · https://musiciansfriend.com/guitars/cort-mbc-1-matthew-bellamy-signature-electric-guitar | 04 |
| S31 | [판매처] | Cort MBM-1 사양 | https://www.musiciansfriend.com/guitars/cort-meta-series-mbm-1-matthew-bellamy-signature-guitar · https://api.reverb.com/item/73025122-cort-mbm-1-sblk-matt-bellamy-signature-guitar-matte-black-new-with-full-warranty | 04 |
| S32 | [제3자] (픽업 제조사 일반 가이드, MBC-1 공식값 아님) | Seymour Duncan 픽업 높이 | https://www.seymourduncan.com/?p=5132 | 04 |
| S33 | [제3자] (다른 제조사 출고 사양, Cort 공식값 아님) | Fender·Jackson 출고 셋업 사양 | https://support.fender.com/hc/en-gb/articles/42507226762651-What-are-factory-setup-specs · https://support.jacksonguitars.com/hc/en-us/articles/43744518699291-Jackson-Factory-Setup-Specifications | 04 |
| S34 | [리뷰] | Premier Guitar: 험버커 높이 | https://www.premierguitar.com/diy/mod-garage/humbucker-pickup-height | 참고 (본문 미인용) |
| S35 | [제3자] (픽업 제조사 일반 가이드) | Fralin: 저음현 쪽 낮게, 반대면 울렁임 | https://www.fralinpickups.com/2019/02/17/how-to-properly-set-pickup-height/ | 04 |

## 곡

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S41 | [커뮤니티]·[제3자] | Lemon: ChordWiki(87 BPM, 키, 편곡 협력), Karaoke Version(87 BPM, 트랙 구성) | https://ja.chordwiki.org/wiki/Lemon · https://www.karaoke-version.com/custombackingtrack/kenshi-yonezu/lemon.html | 19 |
| S42 | [공식 음원 사이트]·[커뮤니티] | Lacuna「YOU」: 벅스 곡 정보, Deezer 소개, 멜론 매거진 | https://music.bugs.co.kr/track/32474163 · https://www.deezer.com/en/artist/55770272 · http://m.melon.com/musicstory/detail.htm?mstorySeq=12182 | 19 |
| S43 | [제3자]·[커뮤니티] | wave to earth「annie.」: Shazam 크레딧, 코드 사이트, Equipboard | https://www.shazam.com/song/1770520299/annie · https://www.guitartabsexplorer.com/wave-to-earth/annie-chords · https://equipboard.com/daniel-kim1 | 19 |
| S44 | [출판 악보]·[커뮤니티]·[언론]·[백과] | Assassin: Musicnotes, Ultimate Guitar 탭, Total Guitar, Wikipedia | https://www.musicnotes.com/sheetmusic/muse/assassin/MN0092247 · https://tabs.ultimate-guitar.com/tab/muse/assassin-tabs-1423752 · https://www.pressreader.com/australia/total-guitar/20220701/282411287996441 · https://en.wikipedia.org/wiki/Black_Holes_and_Revelations | 19 |
| S45 | [언론] | Mixdown: Matt Bellamy 장비 | https://mixdownmag.com.au/features/columns/gear-rundown-matt-bellamy/ | 19 |
| S46 | [커뮤니티] | Lemon: pixiv 백과사전 (「ウェッ」은 사람 목소리 샘플) | https://dic.pixiv.net/a/lemon | 19 |
| S47 | [출판 악보] | 일본 국립국회도서관 서지: Lemon 밴드 스코어 (BAND SCORE PIECE No.1997, フェアリー, 2018-03) | https://ndlsearch.ndl.go.jp/en/books/R100000002-I028860279 | 19 |
| S50 | [백과]·[제3자] | Map of the Problematique: Wikipedia (발매·키·템포·장르), songbpm (125 BPM) | https://en.wikipedia.org/wiki/Map_of_the_Problematique · https://songbpm.com/@muse/map-of-the-problematique | 20 |
| S51 | [커뮤니티] | MuseWiki: 곡 페이지 (Costey Instagram 인용, 리프 화음), Rip It Up 2007 Chris 인터뷰 | https://www.musewiki.org/Map_of_the_Problematique_(song) · https://www.musewiki.org/Tales_of_the_Tracks_(20071203_Rip_It_Up_article) | 20 |
| S52 | [커뮤니티] | MotP 기타 탭 (Drop C 표기): Ultimate Guitar, e-chords, guitartabs.cc | https://pt.ultimate-guitar.com/tab/muse/map-of-the-problematique-tabs-477609 · https://www.e-chords.com/tabs/muse/map-of-the-problematique · https://www.guitartabs.cc/tabs/m/muse/map_of_the_problematique_tab_ver_7.html | 20 |
| S53 | [언론] | Total Guitar 2022-08-26 (PressReader) MotP 녹음 방식, Guitar World Matt Bellamy 기타 명장면 | https://www.pressreader.com/australia/total-guitar/20220826/282157885038760 · https://www.guitarworld.com/features/matt-bellamys-10-greatest-muse-guitar-moments | 20 |
| S54 | [언론] | Premier Guitar: Matt Bellamy 인터뷰 (탭핑 + 와미 옥타브, MotP 언급) | https://www.premierguitar.com/artists/guitarists/muse?rebelltitem=4 | 20 |
| S55 | [언론] | Computer Music (MusicRadar): MotP 스타일 기타 소리 만들기 (2009) | https://www.musicradar.com/tuition/guitars/how-to-make-a-muse-map-of-the-problematique-style-guitar-sound-215249 | 20 |

## 장비 구매 후보

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S60 | [공식] | Morningstar MC3: 공식 쇼핑몰(가격·구성), 제품 페이지(I/O), 제조사 소개 글(TRS 출력 기본값) | https://shop.morningstar.io/products/MC3-p236003113 · https://www.morningstar.io/mc3 · https://www.morningstar.io/post/the-new-mc3-midi-controller-the-big-deal-about-this-small-controller | 17 |
| S61 | [판매처] | Morningstar MC6 MkII: Andertons | https://www.andertons.co.uk/morningstar-mc6-mkii-midi-controller | 17 |

## v0.3.0 추가 (외부 검토 대조)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S62 | [공식-재인용] | Yamaha FAQ 000001214: THR-II 펌웨어 버전 확인 (외부 검토보고서가 검색 결과로 확인, 본문 페이지는 검토자·Claude 모두 열람 실패 → 원문 미대조) | https://faq.yamaha.com/kr/s/article/000001214 | 05·06 |
| S63 | [공식 문서 사본] | Yamaha THR10/THR5 Owner's Manual (1세대, manualslib 사본): TAP 누른 채 전원 ON 시 3자리 버전 표시 | https://www.manualslib.com/manual/2566603/Yamaha-Thr10.html?page=34 | 06 |
| S64 | [공식 판매 사양] | Yamaha Singapore 공식 쇼핑몰 THR10II Wireless 사양표 (THR10II·THR10II Wireless 8 cm × 2, THR30II Wireless 9 cm × 2) | https://shop.sg.yamaha.com/products/amplifier/thr10ii-wireless.html | 05 |
| S65 | [사용자]·[판매처] | Britz ANC1000XL3: 사용자 사진(3.5 mm 단자 마이크 아이콘, USB-C USB Audio 표시)과 판매 사양(USB-C 유선 오디오)을 외부 검토보고서가 보고, Claude 직접 미확인 | https://prod.danawa.com/info/?pcode=75073829 | 04·24 |
| S66 | [외부 검토] | Flex Rig 검토보고서 v0.1.0 (2026-11-28, 대상 v0.2.0, R01~R25): 사용자 제공 | (첨부 파일) | 26 |

## v0.3.1 추가 (Flex Prime 심층 조사, 2026-11-29 확인)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S67 | [공식] | HeadRush Flex Prime FAQ (두 번째 문서 …402: 분기 + 하드 팬으로 출력별 앰프·캐비닛, gapless 전환, On Release 지연 이유, USB "6 in" 표기) | https://support.headrushfx.com/en/support/solutions/articles/69000862402-headrush-flex-prime-frequently-asked-questions | 05·07·09·15 |
| S68 | [공식] | HeadRush Prime·Core: New ways to back up your unit (Cloud 업로드는 즉시 공개, Dropbox 연결) | https://support.headrushfx.com/en/support/solutions/articles/69000835659-headrush-prime-and-core-new-ways-to-back-up-your-unit | 07·08·18·22·24 |
| S69 | [공식] | HeadRush Prime: Will my rig backups work with the Prime? (구형 Rig 변환, 풋스위치 배치 변경) | https://support.headrushfx.com/en/support/solutions/articles/69000834915-headrush-prime-will-my-rig-backups-work-with-the-prime- | 07·22 |
| S70 | [공식] | HeadRush FX: Cannot connect to the HeadRush Remote (VPN·대역·IP·핫스팟·방화벽·메시 점검 순서) | https://support.headrushfx.com/en/support/solutions/articles/69000865767-headrush-fx-cannot-connect-to-the-headrush-remote | 07·24 |
| S71 | [공식] | Flex Prime Expression Pedal Calibration Guide (Prime용 절차 문서 …69000851456은 다른 기종: 섞지 말 것) | https://support.headrushfx.com/en/support/solutions/articles/69000881730-flex-prime-expression-pedal-calibration-guide | 07·16·24 |
| S72 | [공식] | HeadRush 5.1 NAM FAQ (natively 로드, 풀 캡처 표시, Cab/IR 위치, "A2만" 문구) | https://support.headrushfx.com/en/support/solutions/articles/69000882231-headrush-5-1-nam-frequently-asked-questions | 07·18 |
| S73 | [공식, 타 기종] | HeadRush Pedalboard: Assigning alternative outputs and the four cable method | https://support.headrushfx.com/en/support/solutions/articles/69000801168-headrush-pedalboard-assigning-alternative-outputs-and-the-four-cable-method | 05 |
| S74 | [공식, 구형·공통 기종] | HeadRush 지원 문서: IR 빨간 "?" (…69000849643), 멈춤·지연 (…69000820988), USB 전송은 되는데 업데이트 안 됨 (…69000862214), Rig 음량 맞추기·OUT 블록 저장 주의 (…69000842366), Clone을 Browse에서 못 불러옴 (…69000863355) | https://support.headrushfx.com/en/support/solutions/articles/69000849643-headrush-fx-faq-why-are-there-red-on-my-ir-s · https://support.headrushfx.com/en/support/solutions/articles/69000820988-headrush-fx-what-to-do-if-your-board-is-freezing-or-lagging · https://support.headrushfx.com/en/support/solutions/articles/69000862214-why-can-i-transfer-files-on-my-headrush-board-but-i-can-t-update-the-firmware- · https://support.headrushfx.com/en/support/solutions/articles/69000842366-headrush-fx-how-do-i-get-my-rigs-the-same-volume- · https://support.headrushfx.com/en/support/solutions/articles/69000863355-headrush-core-and-prime-why-can-t-i-load-my-clone-from-the-browse-menu- | 07·08·10·18·22·24 |
| S75 | [공식·파트너] | TONE3000: HeadRush NAM 연동 블로그, NAM A2 소개 (2026-06-02, A2-Full은 A1보다 CPU 30~40 % 적음) | https://www.tone3000.com/blog/headrush-nam-tone3000 · https://tone3000.com/blog/introducing-neural-amp-modeler-nam-architecture-2-a2 | 18 |
| S76 | [공식·NAM] | Neural Amp Modeler: model file (.nam) 사양 (JSON, metadata.input_level_dbu·output_level_dbu) | https://neural-amp-modeler.readthedocs.io/en/latest/model-file.html | 10·18·22 |
| S77 | [리뷰] | Guitar World Flex Prime 리뷰(펌웨어 5.0) · guitar.com Flex Prime 리뷰 · guitar.com HeadRush × TONE3000 리뷰 · bonedo 테스트 | https://www.guitarworld.com/gear/multi-effect-pedals/headrush-flex-prime-review · https://guitar.com/reviews/effects-pedal/the-big-review-headrush-flex-prime/ · https://guitar.com/reviews/effects-pedal/headrush-x-tone3000-review/ · https://www.bonedo.de/artikel/headrush-flex-prime-test/ | 07·10·15·16·18·24 |
| S78 | [리뷰·판매처 해설] | Sweetwater: Flex Prime Quickstart · Remote Editor Quickstart · HeadRush Setup Guide(구형 기종) | https://www.sweetwater.com/sweetcare/articles/headrush-flex-prime-quickstart-guide/ · https://www.sweetwater.com/sweetcare/articles/headrush-remote-editor-quickstart-guide/ · https://www.sweetwater.com/sweetcare/articles/headrush-setup-guide/ | 05·07·22 |
| S79 | [사용자] | 구매 후기: Sweetwater 19건(평균 4.5), Thomann 49건(평균 4.6) | https://www.sweetwater.com/store/detail/HeadrushFlxP--headrush-flex-prime-guitar-multi-effects-amp-modeler/reviews · https://www.thomann.co.uk/headrush_flex_prime_reviews.htm | 15·18·24 |
| S80 | [사용자] | The Gear Forum: Flex Prime 스레드(6990), Just ordered(11956), HeadRush and Dropbox(9689, 지원팀 답변 전언), Prime 스레드(1817) | https://thegearforum.com/threads/headrush-flex-prime.6990/ · https://thegearforum.com/threads/just-ordered-the-headrush-flex-prime.11956/ · https://thegearforum.com/threads/headrush-and-dropbox.9689 · https://thegearforum.com/threads/new-headrush-pedalboard-headrush-prime.1817/page-33 | 07·18·22·24 |
| S81 | [커뮤니티] | HeadRush Rig Builder (무료, 라이선스 미표기, macOS 14+·Windows 10/11·Linux, 주로 Core에서 시험): The Gear Forum 11922 | https://thegearforum.com/threads/free-headrush-rig-builder-for-mac-windows-and-linux.11922/ | 07·22 |
| S82 | [사용자] | THR-II를 모델러 스피커로 쓰기: Kemper 포럼, Neural DSP 포럼 | https://forum.kemper-amps.com/forum/thread/55847-q-can-i-use-a-yamaha-thr-ii-as-the-speaker-for-a-kemper · https://unity.neuraldsp.com/t/quad-cortex-out-to-yamaha-thr-amp/18084 | 05 |
| S83 | [공식] | Yamaha THR II Series Reference Manual (83913, Full Compass 사본) · THR30II Wireless 레퍼런스 매뉴얼 한국어 F0 | https://www.fullcompass.com/common/files/83913-THRIISeriesReferenceManual.pdf · https://kr.yamaha.com/files/download/other_assets/2/1287112/THR30II_Wireless_reference_manual_Ko_F0.pdf | 05 |
| S84 | [리뷰, 타 기종] | Sound On Sound: HX Stomp가 편집 프로그램을 켠 컴퓨터에 연결되면 험이 나는 이유 (USB 그라운드 루프·아이솔레이터) | https://www.soundonsound.com/sound-advice/q-why-does-my-hx-stomp-pedal-hum-if-connected-computer-running-its-editing-software | 05 |
| S85 | [판매처] | Choptones: HeadRush 기기에 프리셋·Amp Clone·IR 넣기 (Rigs·Impulse Responses > User·Amp Clones 폴더) | https://www.choptones.com/blogs/tutorials/how-to-import-presets-amp-clones-and-impulse-responses-on-headrush-devices | 18·22 |
| S86 | [공식] | HeadRush Video Tutorials (MX5·Pedalboard·Gigboard용뿐: 이후 기능은 영상 절차를 옮기지 않음) · Downloads | https://www.headrushfx.com/video-tutorials · https://www.headrushfx.com/downloads | 15 |
| S87 | [조사 보고서] | 「플렉스 프라임 고급 운용과 Rig 파일」 (2026-11-29, Claude 작성, 출처 50개, 사용자에게 전달): 저장소에는 넣지 않고 사실 오류 6건·보강 28건을 07·08·09·10·15·16·18·21·22·24에 반영 (26 문서 v0.3.1) | (대화 첨부) | 26 |
| S88 | [커뮤니티] | RushLink (Cygma Audio, MIT), HeadRush Prime 계열 비공식 편집 앱, **Flex Prime 5.1.0·5.2.0에서 Wi-Fi API 동작 확인**: `/api/v1/subtree`·`object-meta`·`object-properties`(GET/PUT)·`object-method`, 5.2의 두 번째 NAM 호스트, 정규화된 값(0~1) 전송, 휴대폰 화면·공연 화면(StageHand), iOS 빌드는 개발자 서명 필요 | https://github.com/Rush-Link/RushLink-App | 22 |
| S89 | [커뮤니티] | rigsmith (PolyForm Noncommercial, Core·Prime: "편집기가 Rig를 만들 수 있으므로 기기가 .rig를 직접 저장, 형식을 풀 필요 없음", USB 폴더 구조) · ToneCommand (Core 위주, Flex Prime 미검증) · headrush-remote-buttons | https://github.com/Gavinboley/rigsmith · https://github.com/monzta1/ToneCommand · https://github.com/thomasborgogno/headrush-remote-buttons | 22 |
| S165 | [커뮤니티] | NAM-EQ-Match (GitHub SD456, 2026-11-26 갱신, 별 16): 완성곡에서 기타 톤을 복제, NAM(비선형 앰프 특성) + EQ 매칭 조합 · 저장소 설명만 확인(본문은 이 환경에서 읽지 못함), 외부 분석(사용자 첨부, 2026-12-07)이 소개 | https://github.com/SD456/NAM-EQ-Match |
| S166 | [커뮤니티] | headrush-mcp (GitHub Haervwe, MIT) `docs/api.md`: HeadRush 기기 Remote API를 **Flex Prime 5.2.0.2a405ee에서 관찰**한 문서 · `object-properties` GET/PUT·`object-meta`·`object-method`(`{"arguments":[...]}`), 인증 없음·401 PIN·403 Remote 꺼짐·504 인자 틀림, 값 0~1과 곡선 `normalizeAlgo` 0/5/6/10·`grid`·`strings`, Rig 만들기 순서(`makeNewRigConfirm` → Chain `ModuleType` 번호 → 값 → `saveRigAs [이름,-1]`), 블록 넣은 뒤 기본값으로 돌아감, `ReValver Amp 2`·`C-Verb 2` 404 · Scene (v0.23.0에서 읽음): `/Evil/Engine/FootSwitch`의 `ModeNew<n>`(2 = Scene)·`Scene<n>_<칸>_Mode`(0 그대로·1 켬·2 끔)·`_Effect`(읽기만)·`SceneDoubleSwitch<n>`(0/1/2)·`Scene<n>Slot<칸>Preset`·`SceneActive<n>`(true = 부름)·`LastScene`(0부터), Scene 내용은 Rig 저장 뒤 남음, 값 쓰기는 `dirty`를 켜지 않음, 지금 뱅크를 알리는 키 없음, Flex Prime에서 두 상태 Scene의 둘째 상태가 안 걸린 기록 · 코드는 옮기지 않음 (문서 근거만) | https://github.com/Haervwe/headrush-mcp | 22 (3.2장 첫 판) |
| S167 | [커뮤니티] | fhu144098/headrush (README, 라이선스 표기 없음): HeadRush API 명령줄 도구 · 같은 경로 꼴·0~1 값 (`set /Evil/Engine/Patch/Env_Filter On=true`) | https://github.com/fhu144098/headrush | 22 (3.2장) |
| S168 | [커뮤니티] | kokizzu/headrushprimectrl (README, 라이선스 표기 없음): Prime 조작 앱 · 브라우저판은 기기 API를 직접 부르지 못해 로컬 중계(loopback proxy)를 씀 → CORS 없음의 간접 근거 | https://github.com/kokizzu/headrushprimectrl | 22 (3.2장) |
| S169 | [커뮤니티] | Userscripts (Safari 확장, GitHub quoid/userscripts README, GPL-3.0, App Store): iOS 15.1 이상, 설정 > Safari > 확장 프로그램에서 켬, `.user.js` 주소를 열고 확장 창(AA 단추, 사용자 아이폰 Safari에서는 주소창 왼쪽 ≡ 단추 [실기확인 사용자 v0.20.2])의 설치 안내, `@match`(http/https)·`@run-at`·`@noframes`·`@inject-into`(기본 auto), `@updateURL`은 `.meta.js`·`@downloadURL`은 `.user.js`이고 `@version`이 클 때 업데이트로 보임 (업데이트 과정이 완전하지 않다는 공지 #248), 가격은 README에 없음 | https://github.com/quoid/userscripts | 22 (3.2장), 웹 #remote |
| S170 | [공식] | Apple Safari 18.2 Release Notes: "prefer HTTPS navigations by default", HTTPS 연결이나 요청이 실패하면 HTTP로 자동 되돌아감, 안전하지 않은 연결 경고 추가 · WebKit 소스(CachedResourceLoader·ResourceRequestBase)상 localhost·IP 주소만 예외라 `.local` 이름은 https를 먼저 시도(약 3초) 뒤 http [추론: 소스 읽기] | https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes | 22 (3.2장), 웹 #remote |
| S171 | [커뮤니티] | Userscripts 소스 (quoid/userscripts main·v4.8.6): 콘텐츠 스크립트 `matches ["<all_urls>"]`·`document_start`·`all_frames`, 문서 종류 검사 없음, 주소 짝은 http/https만 · WebKit은 JSON을 text/plain으로 그려 `<pre>`가 든 문서(head·body 있음)를 만들고, 사용자 스크립트 주입에 문서 종류 검사 없음 → JSON 주소(`/api/v1`)에서도 돌 것 [추론: 소스 읽기] · Safari 확장 층은 비공개라 확인 못 함 → v0.20.2 실기: 기기의 404 JSON 화면 위에 리모컨이 뜸 [실기확인 사용자] | https://github.com/quoid/userscripts/blob/main/public/ext/safari-16.4/manifest.json | 22 (3.2장), H-16 |
| S164 | [사용자] | VGuitarForums: Headrush Prime Firmware 5.0 글타래 (Hybrid Synth 패드를 붙잡아 두기(hold) 불편, 서스테인 블록을 뒤에 두면 모노가 되고 LFO 움직임이 사라진다는 사용자 글, 2026-12-07 확인) | https://www.vguitarforums.com/smf/index.php?topic=39295.0 |
| S163 | [판매처] | Komposition101(K101) 무료 HeadRush Prime 샘플 팩 V2 (사용자가 받아 업로드, 2026-12-07): Rig 2개(`info.version` 8.0.2)·Amp Clone(.ac)·IR(.wav)·설치 안내(USB Transfer로 `Rigs`·`Amp Clones`·`Impulse Responses` 폴더에 복사 후 Sync, 펌웨어 4.1 필요). 배포 조건 표기 없음 → 파일은 저장소에 넣지 않고 구조만 기록 | https://www.komposition101.com | 22 (2.1장) |

## v0.3.1 추가 (곡 구간·코드·크레딧, 2026-11-29 확인)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S90 | [커뮤니티] | Hooktheory TheoryTab: Lemon (구간 4곳 모두 87 BPM 4/4, B장조, 브리지만 A♭장조, 구간별 로마 숫자 화음) | https://hooktheory.com/theorytab/view/kenshi-yonezu/lemon | 19·songs.json |
| S91 | [음원 서비스] | Shazam 크레딧: Lemon (기타 米津玄師, 현악 편곡 室屋光一郎, 현악 室屋光一郎ストリングス) · annie. (신스·작곡·프로듀서 Kim Daniel, 베이스 John Cha, 드럼 Dong Q, 피아노 Jonggeun Cho, 74 BPM) | https://www.shazam.com/song/1538265741/lemon · https://www.shazam.com/song/1770520299/annie | 19 |
| S92 | [커뮤니티] | GuitarTabsExplorer: annie. 코드 (키 F, 구간·코드, 후렴 반복부터 G♭), 1곳뿐, 신뢰도 낮음 | https://www.guitartabsexplorer.com/wave-to-earth/annie-chords | 19·songs.json |
| S93 | [출판 악보] | Musicnotes: Assassin 기타 TAB (♩ = 125, D단조) · 피아노·보컬·기타 (D단조, Fast Rock) | https://www.musicnotes.com/sheetmusic/muse/assassin/MN0057226 · https://www.musicnotes.com/sheetmusic/muse/assassin/MN0092247 | 19 |
| S94 | [제3자] | songbpm (Spotify 데이터): Assassin 125 BPM·G단조·3:31, Hysteria 93 BPM | https://songbpm.com/@muse/assassin · https://songbpm.com/@muse/hysteria | 19 |
| S95 | [커뮤니티] | Assassin 탭: UG (Drop D, 인트로 1부 클린 표기·2부 리프), guitartabs.cc 베이스 탭 (구간 순서) | https://tabs.ultimate-guitar.com/tab/muse/assassin-tabs-380871 · https://www.guitartabs.cc/tabs/m/muse/assassin_btab_ver_2.html | 19·songs.json |
| S96 | [제3자] | klang.io: Hysteria 구조 (intro–verse–chorus–verse–chorus–solo–solo–chorus–outro), 94 BPM, Am | https://songs.klang.io/en/s/Muse/Hysteria/3dm_5qWWDV8 | 19·songs.json |
| S97 | [커뮤니티] | Ultimate Guitar, Hysteria 코드 (조회 수가 많은 판: 인트로·벌스·후렴·솔로 화음) | https://tabs.ultimate-guitar.com/tab/muse/hysteria-chords-117949 | 19·songs.json |
| S98 | [판매처] | Karaoke Version: Hysteria 반주 음원 (원곡 템포 93.15 BPM, Am) | https://www.karaoke-version.com/custombackingtrack/muse/hysteria.html | 19 |
| S99 | [커뮤니티] | Ultimate Guitar: Lemon 코드 (표준 튜닝 키 B, 코드 목록에 브리지 Fm·D♭·E♭·A♭) | https://tabs.ultimate-guitar.com/tab/3010928 | 19 |

## v0.3.1 추가 (웹 화면 디자인·연주 화면, 2026-11-29 확인)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S100 | [공식] | Apple, iOS 26 새 디자인(Liquid Glass): 스크롤하면 탭 막대가 줄고 위로 스크롤하면 펼쳐짐 · WWDC25 「Build a UIKit app with the new design」: 탭 막대가 줄면 하단 액세서리가 탭 막대 옆으로 내려옴 | https://www.apple.com/ma/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/ · https://developer.apple.com/videos/play/wwdc2025/284/ | 21·web |
| S101 | [공식] | Apple WWDC25 「Build a SwiftUI app with the new design」: tabBarMinimizeBehavior(onScrollDown), tabViewBottomAccessory | https://developer.apple.com/videos/play/wwdc2025/323/ | 21·web |
| S102 | [제조사] | 블루투스 페이지 넘김 페달 키: AirTurn BT-200(모드 2 위·아래 방향키, 모드 3 PageUp·Down), PEDpro(기본 모드 = 위·아래 방향키), OnSong 페달 모드(AirTurn 기본 위·아래, Coda 기본 좌·우) | https://www.mcgill.ca/library/files/library/bt200_manual.pdf · https://cdn.shopify.com/s/files/1/1109/4160/files/apps_PEDpro-Manual-English.pdf · https://www.onsongapp.com/docs/2026/interface/menubar/utilities-menu/editors/actions/pedals/mode-chooser | 21·web |
| S103 | [제품] | 공연용 세트리스트 앱의 무대 화면: BandHelper "Big Fields"(무대에서 읽는 큰 필드), Easy Set List(높은 대비·큰 글씨), 공연 모드(아주 큰 곡 제목, 좌우로 밀어 이전·다음 곡) | https://bandhelper.com/tutorials/changing_layouts.html · https://apps.apple.com/app/id6769354734 · https://apps.apple.com/app/id1453232689 | 21·web |

## v0.5.1 추가 (실기 외관, 2026-11-30 확인)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S104 | [리뷰] | bonedo.de 「Headrush Flex Prime Test」, 제품 사진 22장(상판 정면·각도·노브·풋스위치·LED 띠·화면·뒷면·페달 옆면): 무광 검정 본체, 샴페인 골드 로고·줄무늬 띠·노브 캡, 크롬 스톰프 스위치, 알약 LED | https://www.bonedo.de/artikel/headrush-flex-prime-test/ | 07 6.5·21 7장·web |

## v0.5.5 추가 (연습곡 정확도 1차, 2026-11-30: 검색 결과 요약만, 이 환경에서 악보·코드 사이트 본문 접속 차단)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S105 | [커뮤니티] | Lemon 구조·코드: er-music.jp·chordkaiseki·kasakashige·ChorD-ON·hatsukoiclub·chordwiki·Karaoke-Version (인트로 없음, 1절 A·A′, 후렴 1 뒤 4마디 간주, 2절 A 한 번, 후렴 2 → 브리지, E로 끝, 16분 셔플) | 검색 결과 요약 | data/songs.json LEMON·19 |
| S106 | [커뮤니티] | annie. (wave to earth): Ultimate Guitar 5416323·Chordify·GuitarTuna·e-chords·악보바다 94377 (F→G♭, 74 BPM, 표준 튜닝, 인트로 D♭6, 간주 솔로) | 검색 결과 요약 | ANNIE·19 |
| S107 | [커뮤니티] | YOU (라쿠나, Summer Tales 2022-02-24): 악보바다 86926(E♭ 원키)·Chordify(약 111 BPM·코드 자동)·나무위키·IZM 인터뷰(기타 2대) | 검색 결과 요약 | YOU·19 |
| S109 | [사용자] | 사용자 채보 Lacuna_YOU_full v0.1.9 (2026-11-29): 원곡 you.mp3 214.8초 + 커버 영상 2개 대조, 110 BPM 격자, Lead·Rhythm 각 96마디(JSON·MusicXML·PDF·탭), 구간·코드·재검토 마디 표시, 저장소에는 올리지 않음(공개 저장소·저작권), 구조·코드만 반영 | 사용자 업로드 (로컬) | YOU·19·rigs/YOU |
| S108 | [커뮤니티] | Muse: Musicnotes(Hysteria Am ♩94, Assassin Dm ♩125)·SongBPM·MuseWiki·UG 탭(Assassin Drop D·홀수 박 마디, MotP 6번 줄 C) | 검색 결과 요약 | HYSTERIA·ASSASSIN·MOTP·19·20 |

## v0.8.0 추가 (원본 장비·소리 원리 후보, 2026-12-01: 검색 결과 요약만, 이 환경에서 본문 접속 차단)

- 아직 문서·앱에 반영하지 않은 후보 목록. 반영할 때 본문을 열어 확인하고, 글·그림·회로도·그래프·설정표는 옮기지 않고 출처 ID와 우리 말 요약만 씀 (저장소 공개)
- 라이선스는 검색으로 본 표기만: ElectroSmash CC BY-NC, 나머지는 각 회사·저자 저작권
- 곡별 장비: Lemon·YOU·annie.는 1차 자료(인터뷰·리그 영상)를 찾지 못함, Equipboard(S43)는 팬 제보 기반

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S110 | [커뮤니티] | ElectroSmash 드라이브·퍼즈 회로 분석 (TS808·Klon·RAT·Big Muff·Fuzz Face·DS-1·Guv'nor·Rangemaster): 단계별 이득(TS 약 41 dB, RAT 약 67 dB), 클리핑 방식, EQ 모양(Muff 1 kHz 골), 입력 임피던스 · 라이선스 CC BY-NC (/rights 3.0·4.0 표기, 출처 표시·비상업) | https://www.electrosmash.com/tube-screamer-analysis 외 같은 사이트 /klon-centaur-analysis /proco-rat /big-muff-pi-analysis /fuzz-face /boss-ds1-analysis | 후보: 11·12·param_glossary 원본 장비 |
| S111 | [커뮤니티] | ElectroSmash 모듈레이션·컴프·와우 분석 (Phase 90·Dyna Comp·CE-2·Vox V847·Crybaby GCB-95): LFO가 훑는 노치, OTA 컴프, BBD 코러스 Depth, 와우 범위 약 450 Hz~1.6 kHz | https://www.electrosmash.com/mxr-phase90 외 /mxr-dyna-comp-analysis /boss-ce-2-analysis /vox-v847-analysis /crybaby-gcb-95 | 후보: 11·12·param_glossary 원본 장비 |
| S112 | [공식] | BOSS 사용 설명서(DS-1·SD-1·BD-2 Sample Settings, CE-2W) · BOSS Guitar Effects GuideBook Vol.17·20: 노브 뜻과 시작값 | https://www.roland.com/global/support/by_product/rc_boss_effects_pedals/owners_manuals/ · https://static.roland.com/assets/media/pdf/BOSS_GuitarEffects_GuideBook_Vol17.pdf | 후보: 11·12·param_glossary 원본 장비 |
| S113 | [공식] | Electro-Harmonix 설명서: Big Muff Pi, Deluxe Memory Man (아날로그 딜레이의 코러스·비브라토) | https://archive.ehx.com/assets/instructions/deluxe-memory-man.pdf · https://archive.ehx.com/assets/instructions/big-muff-pi.pdf | 후보: 11·12·param_glossary 원본 장비 |
| S114 | [공식] | ZVEX Fuzz Factory 7 설명서: Gate·Comp·Drive·Stab의 실제 동작, 예시 설정 (레시피 D11·Muse) | https://www.zvex.com/s/ZVEX-Fuzz-Factory-7-Instructions-HP-2023.pdf | 후보: 11·12·param_glossary 원본 장비 |
| S115 | [커뮤니티] | Kit Rae, The Big Muff π Page: 판(version)별 차이와 역사 | https://www.bigmuffpage.com/Big_Muff_Pi_versions_schematics_part1.html | 후보: 11·12·param_glossary 원본 장비 |
| S116 | [공식] | Vox AC30C2·AC30HW 설명서: Top Boost Treble·Bass가 서로 영향, Tone Cut은 파워앰프 쪽 | https://voxamps.com/wp-content/uploads/2019/11/AC_C1_C2_V212C_OM_EFGSJ10.pdf | 후보: 11·12·param_glossary 원본 장비 |
| S117 | [공식] | Diezel Herbert 설명서 (Thomann 사본): 3채널 성격, Mid Cut, Deep(약 120 Hz, 파워앰프) | https://im.static-thomann.de/pics/atg/atgdata/document/manual/herbert_manual_25102016.pdf | 후보: 11·12·param_glossary 원본 장비 |
| S118 | [공식] | Marshall JCM800 2203 재발매 페이지(설정 예, Presence·Master) · Fender '65 Deluxe Reverb·설명서 목록(Mid 노브 없음) | https://www.marshall.com/au/en/product/jcm800-2203-vintage-reissue-head · https://support.fender.com/en-us/knowledgebase/article/KA-01962 | 후보: 11·12·param_glossary 원본 장비 |
| S119 | [커뮤니티] | Rob Robinette: AB763 Deluxe Reverb 동작, TMB 톤 스택, 스프링 리버브 | https://robrobinette.com/How_The_AB763_Deluxe_Reverb_Works.htm | 후보: 11·12·param_glossary 원본 장비 |
| S120 | [학술] | Duncan Tone Stack Calculator · Yeh & Smith (DAFx-06): Fender·Marshall·Vox 톤 스택은 같은 회로, 노브끼리 독립이 아니고 깎기만 함 | https://ccrma.stanford.edu/~dtyeh/tonestack | 후보: 11·12·param_glossary 원본 장비 |
| S121 | [공식] | Celestion 데이터시트(V30·Greenback) · Jensen P12N/C12N/P12Q: 공진 주파수(Fs), 감도, 주파수 응답 그래프 | https://celestion.com/productpdf.php?id=888 · https://jensentone.com/vintage-alnico/p12n-no-bell | 후보: 11·12·param_glossary 원본 장비 |
| S122 | [공식] | Celestion 블로그 'Speaker IR, The Difference a Mic Makes': SM57·R-121·MD421을 같은 6자리에서 비교 | https://celestion.com/blog/celestion-speaker-ir-the-difference-a-mic-makes/ | 후보: 11·12·param_glossary 원본 장비 |
| S123 | [공식] | 마이크 사양: Sennheiser MD 421-II 사양서 v1.1, Shure 주파수 응답 그래프 읽는 법, Royer R-121 | https://sennheiser.com/globalassets/digizuite/47848-en-md-421-ii-product-specification-v1.1-en.pdf · https://www.shure.com/en-us/insights/how-to-read-a-microphone-frequency-response-chart | 후보: 11·12·param_glossary 원본 장비 |
| S124 | [공식] | Fractal Audio Blocks Guide: 블록 종류마다 파라미터 정의 (HeadRush 설명이 없는 파라미터의 뜻 대조용, 저작권 Fractal) | https://www.fractalaudio.com/downloads/manuals/fas-guides/Fractal-Audio-Blocks-Guide.pdf | 후보: 11·12·param_glossary 원본 장비 |
| S125 | [커뮤니티] | Fractal Wiki 모델 목록 · Line 6 Helix 모델 목록: 다른 회사의 '원본 장비' 목록으로 inspiredBy 교차 확인 | https://wiki.fractalaudio.com/wiki/index.php?title=Amp_models · https://line6.com/helix-models | 후보: 11·12·param_glossary 원본 장비 |
| S126 | [언론] | Sound On Sound 'What do all those knobs do'(컴프·EQ·리버브)·'Modulation effects' · Valhalla DSP 블로그: 노브 뜻, 기타 컴프 시작값 예 | https://www.soundonsound.com/techniques/reverb-what-do-all-those-knobs-do · https://valhalladsp.com/?p=585 | 후보: 11·12·param_glossary 원본 장비 |
| S127 | [언론] | Universal Audio 'Echoplex, Space Echo, and the History of Delay': 테이프 에코 원리(헤드 간격, 워우·플러터, EP-3 프리앰프) | https://uaudio.com/blog/echoplex-space-echo-and-delay-history | 후보: 11·12·param_glossary 원본 장비 |
| S128 | [언론] | Premier Guitar Rig Rundown: Muse (2026-09, 영상): Bellamy가 지금은 앰프 약 35대 캡처를 담은 Axe-Fx III 사용 | https://www.premierguitar.com/videos/rig-rundown/muse | 후보: 11·12·param_glossary 원본 장비 |
| S129 | [공식] | alphaTab 1.9.0 (npm @coderline/alphatab, 2026-10-31, MPL-2.0): MusicXML·Guitar Pro 읽기, 오선보 + 탭, SoundFont 재생, 외부 음원 동기화(PlayerMode.EnabledExternalMedia, 1.6.0~), 'alphaTab.net' 표시는 지워선 안 됨(README Attribution) · 패키지를 받아 사용자 채보 MusicXML로 헤드리스 시험 | https://www.npmjs.com/package/@coderline/alphatab | web/vendor/alphatab · 21 5.3 (v0.9.0) |

## v0.10.0 추가 (원본 장비 카드, 2026-12-01: 일부 본문 확인)

- 본문을 연 것: BOSS 설명서(static.roland.com, S112·S130), Kit Rae Big Muff 페이지(S115), Line 6 모델 목록(S125), Fractal Blocks Guide(S124). 나머지는 검색 결과 요약
- 막힌 곳: ElectroSmash 분석 페이지는 2026-11-27 사이트 개편 뒤 404(S110·S111은 검색 요약 기준), archive.ehx.com은 프록시 502, wiki.fractalaudio.com은 Cloudflare 403
- HeadRush 공식 목록(S07)의 원본 표기 문제: Shine Wah 'Vox V486'은 V846(원판)·V847(재발매)의 오타로 보임, Black Wah 'MXR Cry Baby'는 Dunlop 제품, Autoswell 'Digitech Crescendo'는 TC Electronic 제품명, Promise EQ 'DBS-1 Bass EQ'는 DBS-1 Dual Bass Station(프리앰프), 'Compessor'·'Poliphonic' 철자, Black Death·BLACK OP(둘 다 RAT)와 Orange Phaser·Square-Phase(둘 다 Phase 90)는 판 구분 없음 [추론]
- 카드마다 확인 수준: page(본문) 14 · snippet(검색 요약) 49 · none(일반 지식) 4, 웹 모델 화면에 표시

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S130 | [공식] | BOSS 구형 컴팩트 페달 설명서 PDF (CE-1·CE-2·CE-2B·TR-2·DD-5·PS-3·AC-2·DC-2W): 노브 뜻, 모드표, 사양 (DS-1·SD-1·BD-2는 S112, 같은 경로 DS-1_OM.pdf·SD-1_OM.pdf·BD-2_OM.pdf) | https://static.roland.com/assets/media/pdf/CE-1_OM.pdf · https://static.roland.com/assets/media/pdf/CE-2_OM.pdf · https://static.roland.com/assets/media/pdf/CE-2B_OM.pdf · https://static.roland.com/assets/media/pdf/TR-2_OM.pdf · https://static.roland.com/assets/media/pdf/DD-5_OM.pdf · https://static.roland.com/assets/media/pdf/PS-3_OM.pdf · https://static.roland.com/assets/media/pdf/AC-2_OM.pdf · https://static.roland.com/assets/media/pdf/DC-2W_eng03_W.pdf | 원본 장비 카드 (param_glossary origins) |
| S131 | [공식] | Guitar World: MXR Timmy Overdrive 리뷰 (Bass는 드라이브 앞, Treble은 뒤에서 깎는 컷 전용 EQ, 3단 클리핑 스위치) | https://guitarworld.com/reviews/mxr-timmy-overdrive-review | 원본 장비 카드 (param_glossary origins) |
| S132 | [공식] | Guitar World: MXR × Analog Man Duke of Tone 발표 (Prince/King of Tone 계열, Boost·OD·Distortion 스위치) | https://guitarworld.com/news/mxr-analog-man-duke-of-tone | 원본 장비 카드 (param_glossary origins) |
| S133 | [공식] | MusicRadar: The FX files: Fulltone OCD (HP/LP는 톤 쉘빙 기준 주파수 선택) | https://www.musicradar.com/how-to/the-fx-files-fulltone-ocd | 원본 장비 카드 (param_glossary origins) |
| S134 | [공식] | Reverb: The Legacy of the DOD 250 (MXR Distortion+와 같은 741 회로, 실리콘·게르마늄 다이오드 차이) | https://reverb.com/news/the-legacy-of-the-dod-250-which-250-is-right-for-you | 원본 장비 카드 (param_glossary origins) |
| S135 | [공식] | Xotic RC Booster 판매처 사양 (약 20 dB 부스트, Treble·Bass 약 ±15 dB) | https://guitarcenter.com/Xotic-Effects/RC-Booster-Classic-Effects-Pedal.gc | 원본 장비 카드 (param_glossary origins) |
| S136 | [공식] | Budda 페달 라인 (2013 NAMM: Samsara·OM·Karma·Chakra·ZenMan) 발표 기사·ZenMan 리뷰 | https://www.premierguitar.com/articles/Budda_Amplification_Introduces_Five_New_Boutique_Guitar_Effects_Pedals · https://guitarworld.com/magazine/review-budda-zenman-odboost-pedal · https://www.sweetwater.com/insync/?p=220093 | 원본 장비 카드 (param_glossary origins) |
| S137 | [공식] | Darkglass Microtubes B7K Ultra v2 판매처 사양 (Blend·Grunt·Attack, 중역 주파수 선택) | https://www.thomann.de/ie/darkglass_microtubes_b7k_ultra_v2_aux.htm | 원본 장비 카드 (param_glossary origins) |
| S138 | [언론·커뮤니티] | Sound On Sound: OTO Machines Biscuit 리뷰 (8비트 스위치, 샘플레이트, 아날로그 필터) | https://www.soundonsound.com/reviews/oto-machines-biscuit | 원본 장비 카드 (param_glossary origins) |
| S139 | [언론·커뮤니티] | Guitar Player: Classic Gear: Roger Mayer's Octavia (1967, 넥 픽업 고음역에서 옥타브가 또렷) | https://www.guitarplayer.com/gear/classic-gear-roger-mayers-octavia-pedal | 원본 장비 카드 (param_glossary origins) |
| S140 | [공식] | MusicRadar: Providence DBS-1 Dual Bass Station 리뷰 (2채널 3밴드 EQ, 중역 주파수, 내부 24 V) | https://www.musicradar.com/reviews/guitars/providence-dbs-1-dual-bass-station-587646 | 원본 장비 카드 (param_glossary origins) |
| S141 | [공식] | MXR M108 Ten Band EQ 설명서 (판매처 사본: 10밴드 ±12 dB, Gain·Volume 슬라이더) | https://jam.ua/files/files/M108_man_web.pdf | 원본 장비 카드 (param_glossary origins) |
| S142 | [공식] | Mu-Tron III 역사 페이지·Guitar World 기사 (1972, LP/BP/HP·Peak·Gain·Range·Drive) | https://mu-tron.com/vintage-musitronics/mu-tron-iii/ · https://www.guitarworld.com/gear/guitar-pedals/mu-tron-iii | 원본 장비 카드 (param_glossary origins) |
| S143 | [언론·커뮤니티] | Effects Database: DOD FX25 Envelope Filter (1982~1997, 약 50 Hz~2.5 kHz) | https://www.effectsdatabase.com/model/dod/fx/fx25 | 원본 장비 카드 (param_glossary origins) |
| S144 | [공식] | Morley 역사·옵티컬 와우 원리 (LED·셔터·광센서) | https://morleyproducts.com/?p=3014 | 원본 장비 카드 (param_glossary origins) |
| S145 | [공식] | Dunlop 105Q Cry Baby Bass Wah 설명서 (사본: Variable Q, 최대 20 dB 부스트) | https://img.audiomania.ru/data/dunlop_105q_cry_baby_bass_wah.pdf | 원본 장비 카드 (param_glossary origins) |
| S146 | [공식] | MusicRadar: The FX files: DigiTech Whammy (WH-1 1989, 2옥타브, 5세대 Classic·Chords) | https://www.musicradar.com/news/the-fx-files-digitech-whammy | 원본 장비 카드 (param_glossary origins) |
| S147 | [공식] | Guitar World: DigiTech Introduces Drop (Whammy DT 알고리즘, 반음~1옥타브 드롭) | https://www.guitarworld.com/gear/digitech-introduces-drop-pedal-instant-drop-tuning | 원본 장비 카드 (param_glossary origins) |
| S148 | [공식] | Electro-Harmonix Small Stone 제품 페이지 (1974, Rate·Color) | https://shop.ehx.com/item/nsmall | 원본 장비 카드 (param_glossary origins) |
| S149 | [공식] | Effects Database: Mu-Tron Phasor II (재발매판 Rate·Depth·Feedback·4/6단) | https://www.effectsdatabase.com/model/mutron/phasor/2 | 원본 장비 카드 (param_glossary origins) |
| S150 | [언론·커뮤니티] | Premier Guitar: Stompbox Classics: Uni-Vibe (전구·광센서 4단, Chorus/Vibrato) | https://www.premierguitar.com/stompbox-classics-univibe | 원본 장비 카드 (param_glossary origins) |
| S151 | [공식] | Guitar World: EHX Deluxe Memory Man 역사 (BBD, 5노브 판 약 550 ms, Chorus/Vibrato) | https://www.guitarworld.com/gear/guitar-pedals/ehx-deluxe-memory-man | 원본 장비 카드 (param_glossary origins) |
| S152 | [공식] | Synthtopia: Moog MF-104M Analog Delay 발표 (2012, MN3008 ×4, 800 ms, 6파형 LFO) | https://www.synthtopia.com/content/2012/06/22/moog-intros-moogerfooger-mf-104m-analog-delay/ | 원본 장비 카드 (param_glossary origins) |
| S153 | [언론·커뮤니티] | Guitar World: Maestro Echoplex EP-3 (약 80~800 ms, 헤드 이동식, 프리앰프) | https://www.guitarworld.com/features/maestro-echoplex-ep3 | 원본 장비 카드 (param_glossary origins) |
| S154 | [공식] | Guitar World: Classic gear: DigiTech Space Station (Synth·Warp·Alien·Sonic 뱅크) | https://www.guitarworld.com/features/classic-gear-digitech-space-station | 원본 장비 카드 (param_glossary origins) |
| S155 | [언론·커뮤니티] | Premier Guitar: Fender 6G15 Reverb Unit (1961, Dwell·Mix·Tone, 진공관 구동) | https://www.premierguitar.com/pro-advice/on-the-bench/fender-6g15-reverb-unit | 원본 장비 카드 (param_glossary origins) |
| S156 | [공식] | TC Electronic Crescendo Auto Swell 제품 페이지 (Sensitivity·Attack) | https://www.tcelectronic.com/en/products/0709-AHO | 원본 장비 카드 (param_glossary origins) |
| S157 | [언론·커뮤니티] | Sound On Sound: Electro-Harmonix Freeze 리뷰 (Fast·Slow·Latch, Effect Level) | https://www.soundonsound.com/reviews/electro-harmonix-freeze | 원본 장비 카드 (param_glossary origins) |
| S158 | [공식] | Sound On Sound: Rocktron Hush 리뷰 (다운워드 익스팬더 + 동적 필터, 히스만 줄임) | https://www.soundonsound.com/node/4925051 | 원본 장비 카드 (param_glossary origins) |
| S159 | [공식] | JHS Morning Glory 제품 설명 모음 (Reverb 제품 페이지: Bluesbreaker 계열, V3 Hi-Cut, V4 Gain) | https://reverb.com/p/jhs-morning-glory | 원본 장비 카드 (param_glossary origins) |
| S160 | [언론·커뮤니티] | MusicRadar: The FX files: Klon Centaur · Andertons Klon 역사 (18 V 차지 펌프, 1N34A, 1994년 말) | https://www.musicradar.com/how-to/the-fx-files-klon-centaur · https://blog.andertons.co.uk/learn/klon-centaur-the-worlds-most-expensive-pedal | 원본 장비 카드 (param_glossary origins) |
| S161 | [언론·커뮤니티] | Ross Compressor 역사 (Reverb 기사 · Analog Man 개조 페이지: Dyna Comp 개량형, Era 2 회색 케이스) | https://reverb.com/news/ross-effects-pedals-the-history-and-the-comeback-of-a-legendary-line · https://www.analogman.com/rossmod.htm | 원본 장비 카드 (param_glossary origins) |
| S162 | [언론·커뮤니티] | Reverb: Inside Marshall's The Guv'nor with Analog Mike (1988년 말 발매, 1991년 단종) | https://reverb.com/news/inside-marshalls-the-guvnor-with-analog-mike | 원본 장비 카드 (param_glossary origins) |

## Hysteria 출처 (H-S)

- 이전 Hysteria 테스트 문서(v0.1.0)의 출처 번호 그대로 (H-S01 = 그 문서의 S01): 위 등록부 번호와 겹치는 자료가 있음 (H-S01 = S01 등)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| H-S01 | [공식] | HeadRush Flex Prime User Guide v5.2.0 | https://cdn.inmusicbrands.com/Software/SGEE/52/HeadRush%20Flex%20Prime%20-%20User%20Guide%20-%20v5.2.0.pdf | 19 (5장) |
| H-S02 | [공식] | Flex Prime Firmware Update Instructions v5.2.0 | https://cdn.inmusicbrands.com/Software/SGEE/52/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.2.0.pdf | 19 (5장) |
| H-S03 | [공식] | Flex Prime Firmware v4.1.0 안내 (HeadRush Remote) | https://cdn.inmusicbrands.com/Software/SGEE/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v4.1.0.pdf | 19 (5장) |
| H-S04 | [공식] | HeadRush Prime 모델 목록 ("Inspired by") | https://www.headrushfx.com/jp/prime | 19 (5장) |
| H-S05 | [공식] | HeadRush Effect and Control List | https://support.headrushfx.com/en/support/solutions/articles/69000801099-headrush-effect-and-control-list | 19 (5장) |
| H-S06 | [언론] | Mixdown: HeadRush 5.2 펌웨어 | https://mixdownmag.com.au/news/new-firmware-update-from-headrush/ | 19 (5장) |
| H-S07 | [판매사] | Sweetwater: HeadRush 5.1 (NAM A2) | https://www.sweetwater.com/sweetcare/articles/headrush-firmware-update-instructions/ | 19 (5장) |
| H-S08 | [공식] | Yamaha THR30II/THR10II Reference Manual / THR30IIA 일본어 매뉴얼 | https://fi.yamaha.com/files/download/other_assets/7/1287107/THR30II_Wireless_reference_manual_En_F0.pdf · https://jp.yamaha.com/files/download/other_assets/7/1368287/THR30IIA_Wireless_reference_manual_Ja_F0.pdf | 19 (5장) |
| H-S09 | [1차] | Total Guitar 2003년 12월호 Matt Bellamy 인터뷰 (재게시) | https://whenlifewasloud.blogspot.com/2026/04/muse-matt-bellamy-only-guitar-interview.html | 19 (5장) |
| H-S10 | [1차] | Rich Costey Gearspace Q&A (2024) | https://gearspace.com/board/showthread.php?p=17263037 | 19 (5장) |
| H-S11 | [언론] | Sound on Sound, Rich Costey: Recording Muse's Absolution (2003, S12·S13이 인용한 원문: 본문 직접 대조는 미실시) | https://www.soundonsound.com/people/rich-costey-producer | 19 (5장) |
| H-S12 | [백과] | Wikipedia: Hysteria (Muse song) | https://en.wikipedia.org/wiki/Hysteria_(Muse_song) | 19 (5장) |
| H-S13 | [언론] | Mixdown, Gear Rundown: Muse Absolution | https://mixdownmag.com.au/features/gear-rundown-muses-absolution/ | 19 (5장) |
| H-S14 | [언론] | Mixdown, Gear Rundown: Matt Bellamy | https://mixdownmag.com.au/features/columns/gear-rundown-matt-bellamy/ | 19 (5장) |
| H-S15 | [언론] | Guitar World: Matt Bellamy's 10 greatest Muse guitar moments | https://www.guitarworld.com/features/matt-bellamys-10-greatest-muse-guitar-moments | 19 (5장) |
| H-S16 | [언론] | Guitar World: Isle of Wight 2022 공연 | https://www.guitarworld.com/news/matt-bellamy-robot-glove | 19 (5장) |
| H-S17 | [출판 악보] | Musicnotes: Hysteria Guitar TAB | https://www.musicnotes.com/sheetmusic/muse/hysteria/MN0114380 | 19 (5장) |
| H-S18 | [블로그] | Guitar FX Depot: Matt Bellamy 리그 | https://guitarfxdepot.com/?p=100 | 19 (5장) |
| H-S19 | [언론] | Guitar.com: Bellamy Axe-Fx 캡처 (2026) | https://guitar.com/news/gear-news/matt-bellamy-axe-fx-captures-chris-whitemyer/ | 19 (5장) |
| H-S20 | [커뮤니티] | Equipboard: Muse Absolution 장비 | https://equipboard.com/albums/muse-absolution | 19 (5장) |
| H-S21 | [커뮤니티] | Fractal Audio Forum: Muse bass tones | https://forum.fractalaudio.com/threads/muse-bass-tones.109557/post-1311144 | 19 (5장) |
| H-S22 | [제조사 블로그] | Kuassa: Hysteria Tone Recreation | https://www.kuassa.com/?p=7991 | 19 (5장) |
| H-S23 | [커뮤니티] | TONE3000: Diezel VH4 캡처 | https://tone3000.com/tones/diezel-vh4-2001-18dbu-2793 · https://www.tone3000.com/tones/diezel-vh4-18dbu-57838 | 19 (5장) |
| H-S24 | [커뮤니티] | GitHub d-led/guitar-modeler-mcp (구형 블록 프리셋·Rig 템플릿) | https://github.com/d-led/guitar-modeler-mcp | 19 (5장) |
| H-S25 | [커뮤니티] | GitHub venyavekk-dev/headrush-core-toolkit (Core/Prime API 블록 목록) | https://github.com/venyavekk-dev/headrush-core-toolkit | 19 (5장) |
| H-S26 | [커뮤니티] | Ultimate Guitar: Hysteria Live Tab | https://tabs.ultimate-guitar.com/tab/muse/hysteria-tabs-1495785 | 19 (5장) |
| H-S27 | [커뮤니티] | chords-and-tabs: Hysteria 탭 | https://www.chords-and-tabs.net/song/name/muse-hysteria-24 | 19 (5장) |
| H-S28 | [언론] | Guitar World: Matt Bellamy 기타 레슨 | https://guitarworld.com/lessons/matt-bellamy-muse-guitar-lessons | 19 (5장) |
