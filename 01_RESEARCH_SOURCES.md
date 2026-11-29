# 01_RESEARCH_SOURCES — 출처 등록부

- 문서 버전: v0.2.0 (2026-11-28, 모든 자료 이 날짜에 확인), v0.3.0 개정 (S62~S66 추가, S08 인용 위치)
- 분류: [공식] 제조사 문서 / [리뷰] 전문지·제3자 측정·리뷰 / [언론] 매체 기사 / [사용자] 커뮤니티·복수 사용자 경험 / [커뮤니티] 공개 저장소·탭·DB
- 원문 보관: 공식 PDF는 저장소 `sources/`에 넣지 않고 URL만 기록 (저작권) — 필요 시 사용자가 직접 내려받기
- `rigs/HYSTERIA.md`는 이전 테스트 문서의 자체 출처 번호(S01~S28)를 그대로 사용 → 이 등록부와 번호가 겹치므로 "H-S번호"로 읽음

## HeadRush Flex Prime

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S01 | [공식] | HeadRush Flex Prime User Guide v5.2.0 (75쪽, 2026-09 수정) | https://cdn.inmusicbrands.com/Software/SGEE/52/HeadRush%20Flex%20Prime%20-%20User%20Guide%20-%20v5.2.0.pdf | 05·07·10·15·16·17·18·22·23·24 |
| S02 | [공식] | Firmware 5.2.0 릴리스 노트 (2026-10) | https://cdn.inmusicbrands.com/Software/SGEE/52/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.2.0.pdf | 08·18·24 |
| S03 | [공식] | Firmware 5.1.0 릴리스 노트 (2026-08, 5.0.1·5.0.0·4.1.1 포함) | https://cdn.inmusicbrands.com/Software/SGEE/51/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v5.1.0.pdf | 08·10·18·22 |
| S04 | [공식] | Firmware 4.1.0 릴리스 노트 (2025-07, 4.0.0 포함) | https://cdn.inmusicbrands.com/Software/SGEE/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v4.1.0.pdf | 08·15·18·20 |
| S05 | [공식] | Firmware 4.0.0 릴리스 노트 (2024-11) | https://cdn.inmusicbrands.com/HeadRush/FW/4/Finalized%20Update%20Guide%20and%20Change%20Notes%20PDFs/READ%20ME%20-%20HeadRush%20Flex%20Prime%20Firmware%20Update%20Instructions%20v4.0.0.pdf | 08 |
| S06 | [공식] | HeadRush Flex Prime FAQ | https://support.headrushfx.com/en/support/solutions/articles/69000862403-headrush-flex-prime-frequently-asked-questions | 07·15·22 |
| S07 | [공식] | HeadRush 모델 목록 페이지 (Prime 제품 페이지) — FAQ(S06)는 "Prime·Core와 같은 DSP, 보컬 FX 없음"만 밝힘 → Flex Prime에 모델이 모두 있는지는 [실기확인] | https://imb-web-headrush.s3.amazonaws.com/products/prime/index.html | data/flexprime_models.json |
| S08 | [공식] | HeadRush Effect and Control List | https://support.headrushfx.com/en/support/solutions/articles/69000801099-headrush-effect-and-control-list |  11·data/param_glossary.json 화면명 (rigs/HYSTERIA.md의 S05) |
| S09 | [언론] | Flex Prime·v4.0 발표 (Sound On Sound, Sonicstate 2024-11-15) | https://www.soundonsound.com/news/headrush-flex-prime-frfr-go-revalver-amp-cloner · https://sonicstate.com/amped/2024/11/15/headrush-expands-its-lineup/ | 08 |
| S10 | [언론] | Mixdown — 5.2 펌웨어 | https://mixdownmag.com.au/news/new-firmware-update-from-headrush/ | 참고 (본문 미인용, 08은 공식 노트 S02 사용) |
| S11 | [언론] | Sweetwater — 5.1 공개일 (2026-08-01) | https://www.sweetwater.com/sweetcare/articles/headrush-firmware-update-instructions/ | 08 |
| S12 | [커뮤니티] | headrush-core-toolkit (MIT) — Core 로컬 API 기반 136개 블록 파라미터 목록 | https://github.com/venyavekk-dev/headrush-core-toolkit | data/block_params_community.json, 10·11·16·20·22 |
| S13 | [커뮤니티] | guitar-modeler-mcp (MPL-2.0) — 구형 HeadRush 블록 프리셋·Rig 템플릿 | https://github.com/d-led/guitar-modeler-mcp | 22 |
| S14 | [커뮤니티] | headrush-songs — Flex Prime 곡 Rig 문서화 관행 | https://github.com/sud0n1m/headrush-songs | 18·22 |

## Yamaha THR-II

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S20 | [공식] | THR30II Wireless / THR10II Wireless / THR10II Reference Manual (F0, 2025-03) — 신호 흐름도·사양·앰프 목록 | https://usa.yamaha.com/files/download/other_assets/7/1287107/THR30II_Wireless_reference_manual_En_F0.pdf | 05·06·24 |
| S21 | [공식] | THR Remote V1.7.0 for Win (펌웨어 1.50) | https://usa.yamaha.com/support/updates/thr-remote-win.html | 06 |
| S22 | [공식] | THR Remote V1.3.2 for Mac (펌웨어 1.44) | https://usa.yamaha.com/support/updates/thr_remote_mac.html | 06 |
| S23 | [사용자] | Yamaha Musicians 포럼 — 펌웨어 1.40.0.a, changelog 미공개 의견 | https://yamahamusicians.com/forum/threads/new-firmware-remote-app-for-thrii-series.16546/ · https://yamahamusicians.com/forum/threads/where-are-firmware-changelogs.20485/latest | 05·06 |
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
| S34 | [리뷰] | Premier Guitar — 험버커 높이 | https://www.premierguitar.com/diy/mod-garage/humbucker-pickup-height | 참고 (본문 미인용) |
| S35 | [제3자] (픽업 제조사 일반 가이드) | Fralin — 저음현 쪽 낮게, 반대면 울렁임 | https://www.fralinpickups.com/2019/02/17/how-to-properly-set-pickup-height/ | 04 |

## 곡

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S41 | [커뮤니티]·[제3자] | Lemon — ChordWiki(87 BPM, 키, 편곡 협력), Karaoke Version(87 BPM, 트랙 구성) | https://ja.chordwiki.org/wiki/Lemon · https://www.karaoke-version.com/custombackingtrack/kenshi-yonezu/lemon.html | 19 |
| S42 | [공식 음원 사이트]·[커뮤니티] | Lacuna「YOU」— 벅스 곡 정보, Deezer 소개, 멜론 매거진 | https://music.bugs.co.kr/track/32474163 · https://www.deezer.com/en/artist/55770272 · http://m.melon.com/musicstory/detail.htm?mstorySeq=12182 | 19 |
| S43 | [제3자]·[커뮤니티] | wave to earth「annie.」— Shazam 크레딧, 코드 사이트, Equipboard | https://www.shazam.com/song/1770520299/annie · https://www.guitartabsexplorer.com/wave-to-earth/annie-chords · https://equipboard.com/daniel-kim1 | 19 |
| S44 | [출판 악보]·[커뮤니티]·[언론]·[백과] | Assassin — Musicnotes, Ultimate Guitar 탭, Total Guitar, Wikipedia | https://www.musicnotes.com/sheetmusic/muse/assassin/MN0092247 · https://tabs.ultimate-guitar.com/tab/muse/assassin-tabs-1423752 · https://www.pressreader.com/australia/total-guitar/20220701/282411287996441 · https://en.wikipedia.org/wiki/Black_Holes_and_Revelations | 19 |
| S45 | [언론] | Mixdown — Matt Bellamy 장비 | https://mixdownmag.com.au/features/columns/gear-rundown-matt-bellamy/ | 19 |
| S46 | [커뮤니티] | Lemon — pixiv 백과사전 (「ウェッ」은 사람 목소리 샘플) | https://dic.pixiv.net/a/lemon | 19 |
| S47 | [출판 악보] | 일본 국립국회도서관 서지 — Lemon 밴드 스코어 (BAND SCORE PIECE No.1997, フェアリー, 2018-03) | https://ndlsearch.ndl.go.jp/en/books/R100000002-I028860279 | 19 |
| S50 | [백과]·[제3자] | Map of the Problematique — Wikipedia (발매·키·템포·장르), songbpm (125 BPM) | https://en.wikipedia.org/wiki/Map_of_the_Problematique · https://songbpm.com/@muse/map-of-the-problematique | 20 |
| S51 | [커뮤니티] | MuseWiki — 곡 페이지 (Costey Instagram 인용, 리프 화음), Rip It Up 2007 Chris 인터뷰 | https://www.musewiki.org/Map_of_the_Problematique_(song) · https://www.musewiki.org/Tales_of_the_Tracks_(20071203_Rip_It_Up_article) | 20 |
| S52 | [커뮤니티] | MotP 기타 탭 (Drop C 표기) — Ultimate Guitar, e-chords, guitartabs.cc | https://pt.ultimate-guitar.com/tab/muse/map-of-the-problematique-tabs-477609 · https://www.e-chords.com/tabs/muse/map-of-the-problematique · https://www.guitartabs.cc/tabs/m/muse/map_of_the_problematique_tab_ver_7.html | 20 |
| S53 | [언론] | Total Guitar 2022-08-26 (PressReader) MotP 녹음 방식, Guitar World Matt Bellamy 기타 명장면 | https://www.pressreader.com/australia/total-guitar/20220826/282157885038760 · https://www.guitarworld.com/features/matt-bellamys-10-greatest-muse-guitar-moments | 20 |
| S54 | [언론] | Premier Guitar — Matt Bellamy 인터뷰 (탭핑 + 와미 옥타브, MotP 언급) | https://www.premierguitar.com/artists/guitarists/muse?rebelltitem=4 | 20 |
| S55 | [언론] | Computer Music (MusicRadar) — MotP 스타일 기타 소리 만들기 (2009) | https://www.musicradar.com/tuition/guitars/how-to-make-a-muse-map-of-the-problematique-style-guitar-sound-215249 | 20 |

## 장비 구매 후보

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S60 | [공식] | Morningstar MC3 — 공식 쇼핑몰(가격·구성), 제품 페이지(I/O), 제조사 소개 글(TRS 출력 기본값) | https://shop.morningstar.io/products/MC3-p236003113 · https://www.morningstar.io/mc3 · https://www.morningstar.io/post/the-new-mc3-midi-controller-the-big-deal-about-this-small-controller | 17 |
| S61 | [판매처] | Morningstar MC6 MkII — Andertons | https://www.andertons.co.uk/morningstar-mc6-mkii-midi-controller | 17 |

## v0.3.0 추가 (외부 검토 대조)

| ID | 분류 | 자료 | URL | 쓰인 곳 |
|---|---|---|---|---|
| S62 | [공식-재인용] | Yamaha FAQ 000001214 — THR-II 펌웨어 버전 확인 (외부 검토보고서가 검색 결과로 확인, 본문 페이지는 검토자·Claude 모두 열람 실패 → 원문 미대조) | https://faq.yamaha.com/kr/s/article/000001214 | 05·06 |
| S63 | [공식 문서 사본] | Yamaha THR10/THR5 Owner's Manual (1세대, manualslib 사본) — TAP 누른 채 전원 ON 시 3자리 버전 표시 | https://www.manualslib.com/manual/2566603/Yamaha-Thr10.html?page=34 | 06 |
| S64 | [공식 판매 사양] | Yamaha Singapore 공식 쇼핑몰 THR10II Wireless 사양표 (THR10II·THR10II Wireless 8 cm × 2, THR30II Wireless 9 cm × 2) | https://shop.sg.yamaha.com/products/amplifier/thr10ii-wireless.html | 05 |
| S65 | [사용자]·[판매처] | Britz ANC1000XL3 — 사용자 사진(3.5 mm 단자 마이크 아이콘, USB-C USB Audio 표시)과 판매 사양(USB-C 유선 오디오)을 외부 검토보고서가 보고, Claude 직접 미확인 | https://prod.danawa.com/info/?pcode=75073829 | 04·24 |
| S66 | [외부 검토] | Flex Rig 검토보고서 v0.1.0 (2026-11-28, 대상 v0.2.0, R01~R25) — 사용자 제공 | (첨부 파일) | 26 |
