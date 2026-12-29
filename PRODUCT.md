# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Flex Prime 사용자 (사용자 결정 2026-12-21)
  - 저장소 주인의 장비와 곡이 들어 있음: Cort MBC-1 + HeadRush Flex Prime + Yamaha THR-II, 곡 Rig 10개
  - 공개된 GitHub Pages로 다른 Flex Prime 사용자도 쓸 수 있게 둠
  - 개인 장비·곡은 예시로 두고, 일반 설명을 앞에 둠
- 상황: 집에서 연습할 때, 기기 옆에서 아이폰을 한 손에 들고 씀 (합주·공연 현장은 지금 주 대상이 아님)
- 하는 일:
  - 블록·Scene·풋스위치를 배움
  - 곡에 맞는 Rig를 설계함
  - 리모컨으로 실제 기기의 Rig·Scene·블록 값을 바꿈
  - 곡 구간을 연습함

## Product Purpose

- 휴대폰 한 대로 HeadRush Flex Prime을 배우고 (매뉴얼) 실제로 조작하는 (리모컨) 한국어 도구
- 두 화면의 역할 (사용자 결정 2026-12-15, 범위 C)
  - 리모컨 = 실제 기기 앱: 기기를 읽고 바꾸는 일은 모두 리모컨에서
  - 매뉴얼 = 배우기·설계·연습: 조작이 실제와 비슷해도 설명용, 기기에 보내지 않음
- 성공:
  - 이펙터 넣기·위치 이동, Scene별로 다르게 하기와 모든 Scene 통일을 기기 화면을 일일이 누르지 않고 폰에서 간단히 함
  - 결과를 곡 Rig를 해치지 않고 기기에 남김
- 사용자 요청 (GPT 검토 v0.7.0 인계)
  - 하나의 앱처럼 이동
  - 실제 조작과 가상·설계·설명의 구별
  - 합주 음량과 페달 문제 해결

## Positioning

- 기기 화면을 그대로 본뜨지 않고 폰 한 손 조작에 맞춰 새로 지은 리모컨
  - 신호 순서 세로 체인, 노브 쪽, 블록 × Scene 표
  - 목표는 "모사보다 더 좋은 기능" (사용자)
- 기기 자신의 주소 (`http://headrushflexprime.local/api/v1`) 안에서 Safari Userscripts로 돌아, 바깥 서버 없이 기기와 직접 주고받음
- 곡 Rig 보호와 확인 표시
  - 고치기는 TST 복사본에서만
  - 보낸 값은 되읽어 대조하고, 확인 안 된 것은 저장 전에 멈춤
  - 실기 확인과 모의 시험과 추측을 글로 나눠 표시

## Operating Context

- 아이폰 Safari
  - 매뉴얼: GitHub Pages (https), 여는 데 인터넷 필요 (인터넷 없이 열기는 v0.32.2에서 끔), 열어 둔 화면은 그대로 쓸 수 있음
  - 리모컨: 기기 주소를 Safari 앱에서 열 때만 뜸 (홈 화면 웹 앱·다른 앱 창에서는 안 됨)
  - 폰과 기기가 같은 Wi-Fi
- 화면 폭 320~390 px 기준, 아이패드 배치 있음
- 기기 실기 확인 목록 (`data/checks.json`의 H 항목)으로 사용자가 결과를 알려 줌

## Capabilities and Constraints

- 매뉴얼: 레슨·튜토리얼, 가상 기기 (연습용), 톤 만들기 (곡 Rig·AI 톤·원곡과 비교·음량 맞추기·.rig 파일), Rig 라이브러리, 탭 연습, 문제 해결
- 리모컨:
  - 아래 탭: 연주 · 편집 · Rig · 기기
  - 기기 조작: Scene 부르기, Rig 불러오기, 블록 값·넣기·빼기·옮기기, Scene 켬/끔, 저장
  - 기기 API 확인 (읽기만)
- 안전 규칙 (바꾸지 않음)
  - 고치기는 이름이 `TST-`로 시작하는 Rig에서만
  - 메서드는 saveRig·saveRigAs·loadRigConfirm만
  - 지우기·이름 바꾸기·클라우드·초기화·Setlist 쓰기는 하지 않음
  - 쓰기 직전에 Rig를 다시 읽고, 키마다 요청 하나, 체인 쓰기는 한 칸씩
  - 시험 기능 (기기에서 확인 전)은 스위치 뒤 (처음은 꺼짐)
- 구조
  - 매뉴얼은 `data/`·`rigs/`에서 `tools/build.py`가 `web/index.html` 한 파일로 만듦
  - 리모컨은 ES5 유저스크립트 한 파일 (`web/flexrig.user.js`, shadow DOM)
- 정해지지 않은 것
  - 튜너·루퍼·Setlist·전역 설정: 기기 API 보고서 (H-45 ③) 뒤
  - Scene 이름 쓰기: H-44 뒤
  - 매뉴얼 탭 재편 (v0.28.0 계획: 홈 · 배우기 · 설계 · 연습 · 기기)

## Brand Commitments

- 이름: Flex Rig (리모컨은 Flex Rig Remote)
- 글: 한국어
  - 개조식
  - 단추 이름은 명사
  - 줄표(em dash) 쓰지 않음
  - '꼭·바로·따로·보통' 쓰지 않음
  - 장비 용어는 기기 표기 그대로 (Rig, Scene, Bank, 블록 모델 이름)
- 출처는 글자로 구분 (색만으로 구분하지 않음): 실제 기기 · 내가 확인 · 설계·파일 · 가상 실습
- HeadRush·Yamaha·Cort의 이름과 모델명은 쓰되, 로고나 공식처럼 보이는 표시는 만들지 않음

## Evidence on Hand

- 공식 자료 요약: `07_FLEX_PRIME_MANUAL.md`, 펌웨어 `08_FLEX_PRIME_FIRMWARE_HISTORY.md`, 출처 `01_RESEARCH_SOURCES.md`
- 곡 Rig 설계 `rigs/*.rigdesign.json` 10개, 모델·톤·곡 자료 `data/*.json`
- 없는 것 (만들어 넣지 않음)
  - 실기 검증 0건: 모든 설계는 HARDWARE TEST REQUIRED
  - 사용자 후기, 사용량 자료
  - 타사 팩 파일과 사용자 녹음·채보 파일은 저장소에 넣지 않음

## Product Principles

1. 리모컨은 실제 수행, 매뉴얼은 설명: 기기에 보내는 조작은 리모컨에만 둠
2. 곡 Rig를 지킴: 고치기는 복사본에서, 확인 안 된 변경은 저장 전에 멈춤
3. 폰 한 손으로 집에서: 자주 쓰는 조작은 엄지 닿는 자리, 320 px에서도 잘리지 않음
4. 확인한 것과 추측을 나눔: 실기·모의·추측을 글로 표시
5. 다른 Flex Prime 사용자도 쓸 수 있게: 개인 장비·곡은 예시, 일반 설명이 먼저

## Accessibility & Inclusion

- 누름 대상 44 px 이상
- 상태는 색만으로 구분하지 않음 (켜짐/꺼짐, 켬·끔·그대로를 글자로)
- 리모컨 노브에 화면 낭독기용 슬라이더를 남김
- 매뉴얼 글자 크기 조절
