# 26_CHANGELOG — 변경 이력 (이 파일 한 곳에만 기록)

## v0.6.0 — 2026-11-30 (탭 연습 화면, 소리·파일 안내)

사용자: "탭이 시간에 따라 움직이게 (사진 정도 크기로), 소리를 어떻게 구현할지가 더 중요, Flex Prime 소리 따는 기능도 자세히, 실제 파일 바로 넣을 수 있게, 아이패드도 자연스럽게(급하지 않음), 여전히 줄글로 중얼중얼"

### 탭 연습 (`#tab--Rig`, 새 화면)
- 채보 파일을 휴대폰에서 바로 넣기: zip(안의 JSON을 브라우저에서 풀어 읽음) 또는 JSON, 음원(원곡·StemSplitter 반주 MP3 등) — 이 브라우저(IndexedDB)에만 저장, 저장소·인터넷에 올리지 않음
- 전체 화면: 한 마디 한 줄(휴대폰) · 두 마디 한 줄(아이패드 가로 등 넓은 화면), 프렛 숫자 17 px, 코드 이름, P.M.·하모닉스·붙임줄, 지금 박자 위 샴페인 캡슐 커서, 지금 마디 줄이 화면 위에서 약 1/5 자리에 오도록 자동 스크롤
- 소리: 음원이 있으면 음원 시계로 커서 이동(채보의 격자 시작 시각 + 템포), 없으면 박자 소리(또는 탭 음)로 진행 · 음원 맞춤 ±0.05초
- 조작: 처음으로 · 재생/멈춤(스페이스) · 구간 칩(인트로·벌스·후렴…, 지금 구간 표시) · 구간 반복 · 속도 100/90/75/60 %(음정 유지) · 리드/리듬 · 설정(박자 소리·탭 음·따라 넘기기·음원 바꾸기·지우기)
- 들어가는 곳: 홈 '탭 연습' 타일(옛 '곡 연습'), Rig 화면 '탭 연습' 단추(연주 시작은 한 줄 전체)

### 소리·파일 안내 (`#learn--sound`, 학습 > 고급 맨 위)
- 카드 6장(아이콘 + 제목 + 한 줄, 펼치면 단계·표): Practice Tool(여는 법, 곡 넣기 USB·Dropbox·TIDAL, 화면 Track·Loop·Tempo·Pitch, 풋스위치 6뱅크 표), NAM(TONE3000 기기에서 받기 4단계·값·주의), Clone(기기 단독 캡처 불가 → 컴퓨터 ReValver 준비물·순서, Cloud·SuperClone), IR(파일·블록·한도), USB Transfer(5단계·옮길 수 있는 것·주의), USB Audio(채널 표·모드·리앰프 3단계)
- 근거: 공식 매뉴얼 v5.2.0 4.4.2·4.14·4.15·4.17.1 원문 다시 대조 — Practice Tool 풋스위치 뱅크별 기능은 07 문서 9장·23 문서 1장에 새로 기록

### 고침
- 리드/리듬을 바꾸면 탭은 바뀌는데 단추 선택 표시가 그대로이던 문제 (자동 시험 W15가 찾음) → 단추 표시와 구간 칩도 같이 갱신

### 시험
- test_web.py W15 추가(만든 8마디 예제 채보 사용, 사용자 파일 아님): 곡 목록·잘못된 JSON 안내·마디 8·구간 칩·재생 2.6초 뒤 2마디·구간 이동·반복·속도·리듬·다시 열어도 유지·지우기·전체 화면 해제·안내 카드 6장과 링크 / W8 배치 검사에 #learn--sound·#tab·#tab--YOU 추가
- run_tests.py 87/87 PASS, Chromium 2420 assertions 0 failed — WebKit 없음


## v0.5.6 — 2026-11-30 (YOU: 사용자 채보 반영)

사용자 업로드 Lacuna_YOU_full_v0.1.9.zip (JSON·MusicXML·PDF·탭 Lead/Rhythm, 검토 노트, 근거 CSV, 파이썬 스크립트 2개 — 스크립트는 실행하지 않음) 분석.

### 반영
- YOU 구간 9개로 다시 구성 (예전 일반형 [추론] 10개 대체): 벌스 1(1–8, 인트로 없음)·프리코러스(9–16)·후렴 1(17–28)·벌스 2(29–36)·프리코러스 2(37–44)·후렴 2(45–54)·간주(55–70)·솔로(71–78)·훅·끝(79–96) — 구간 이름에 마디·시작 시각
- 코드: 벌스·간주·훅 E♭ B♭m A♭ A♭m, 프리코러스 Gm A♭ Fm A♭m(2마디씩), 후렴 반 마디 진행 + Gm A♭ Gm A♭m, 솔로 끝 B♭m B D♭, 곡 끝 D♭ D → E♭
- 템포 110 BPM: 노래 데이터·Rig 설계(rigs/YOU, Fixed 110 — 3/16 딜레이도 이 템포 기준), 세트리스트 튜닝 '표준 (채보 가정)'
- 연주법 줄: 리드가 많은·적은 곳(채보 음 수), 37–40마디 G5 운지(2번 줄 20프렛), 69–70마디 하모닉스, 채보 재검토 마디, 트레몰로 바 딥은 MBC-1에 바가 없어 생략·벤드로 대신 [추론]
- 19 문서 2.1 확인된 정보 표·확인할 항목, 01 문서 S109
- 구간 데이터에 짧은 보조 줄(sub) 추가: 마디·시각(YOU), A·A′·E로 끝 등(Lemon)을 이름에서 분리 — 연주 화면 큰 제목은 짧게, 보조 줄은 '지금 · 1–8마디 · 0:01'로 작게 (구간 목록·19 문서 표에도 표시)
- 곡 단위 튜닝 표시도 YOU '표준 (채보 가정)', annie. '표준'으로 (연주 화면 위 줄)

### 반영하지 않음
- 채보 파일 자체(악보·탭)는 저장소에 올리지 않음 — 저장소가 공개이고 원곡 채보라서. 구조·코드·마디 번호만 기록
- Scene 배치(A1 CLEAN·A2 DRIVE·B1 AMBI·A3 LEAD)는 여전히 [추론]

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed — WebKit 없음


## v0.5.5 — 2026-11-30 (연습곡 정확도 1차, 튜토리얼 단계 상자 제거, 화면 정리 계속)

사용자: "완료·건너뜀·안 됨 상자 의미가 있나, 디자인 진단·고도화 계속, 연습곡 정확도 작업 시작 (첨부 악보와 함께)" — 첨부 악보는 이 세션에 도착하지 않음(다시 보내 달라고 요청).

### 연습곡 (data/songs.json → 19 문서·연주 화면)
- 조사: 곡별 검색 3갈래(Lemon / annie.·YOU / Muse 3곡), 악보·코드 사이트 본문은 이 환경에서 막혀 검색 결과 요약만 — 출처 01 문서 S105~S108
- Lemon: 인트로 없음(피아노 4마디 뒤 노래), 1절 A·A′, 프리코러스 4마디 C#m G#m | F# B, 후렴 1 뒤 4마디 간주(벌스 코드 위 현악) — 예전 '후렴 2 뒤 간주' 바로잡음, 2절 A 한 번, 후렴 2 → 바로 브리지(A♭장조, E♭ A♭로 끝), 마지막 후렴은 E에서 끝(따로 된 엔딩 없음), 벌스 E B | Ddim D#7·후렴 D#7 추가, 16분 셔플
- annie.: 키 F(→G♭)·74 BPM·표준 튜닝 여러 곳 일치, 인트로 D♭6, 간주 F E♭ Dm B♭m · F E♭ B♭ + 기타 솔로 자리, 세트리스트 튜닝 '확인 필요' 해제
- YOU: Summer Tales 타이틀곡, 키 E♭ [중상]·BPM 약 111 [낮음, 메트로놈 확인]·기타 2대·솔로 있음 추정 — 구간은 여전히 [추론]
- Hysteria 끝 E 유지 · Assassin 벌스 코드 Dm C Gm Dm [중하]·홀수 박 마디 주의 · MotP 튜닝 6번 줄 C [낮음]·프리코러스 추정
- 남은 일: 사용자 악보와 대조, 원곡 청취로 마디·위치 확인 (사이트 접속을 허용하면 본문 대조 가능)

### 화면
- 튜토리얼: 단계마다 있던 완료/건너뜀/안 됨 상자 제거 → 번호 고리를 누르면 ✓, 누를 때 화면이 맨 위로 튀던 문제 수정(화면 위치 유지), 맨 아래 '이 튜토리얼 완료' 하나 + '안 됨' 글자 단추(누르면 해제)
- 독립 검수 2차(화면 20장) 일부 반영: Rig 머리 한 줄 접기(상태·파일은 펼치면), Scene 탭 경고 띠 → 회색 한 줄, [공식]·[추론] 등 근거 꼬리표 작게, 이펙터 사전 반복 문구·음색 DSP 표시(낮음) 제거, 기록 내보내기 JSON 접기, S01 목차 → 매뉴얼 목차, 실습 제목 (*) 제거
- 자동 시험이 지킨 것: Rig 화면의 '실기 확인 필요'·최소 펌웨어(YOU 5.1.0)는 접기 밖 요약 줄에 남김

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed (LEMON-DT 반음 위 코드 단언을 새 Lemon 코드로 갱신) — WebKit 없음


## v0.5.4 — 2026-11-30 (튜토리얼 화면 다시 구성, 엔코더 ‹ Enter ›)

사용자 아이폰 캡처(F02 튜토리얼)와 지적: "무엇·왜 같은 용어 이상함, 그림이 뭘 나타내는지 모름, 푸시 투 엔터는 화살표·엔터로 또는 없애도, 직관적이지 않음, 잔 설명 때문에 구성 이상" — 화면을 바로잡은 수정이라 패치 버전.

### 튜토리얼
- 무엇·왜·실제 메뉴 이름표 표 → 굵은 한 문장 + 회색 한 문장 + 메뉴 경로 상자 (데이터 앞의 '메뉴 >' 중복 제거)
- 단계: 번호 원·할 일(= 뒤 값 강조)·✓ 확인 한 줄·'안 될 때' 접기·완료/건너뜀/안 됨 분할 단추 (했음 → 완료, 실패 → 안 됨), 완료 수 표시
- 경고가 든 '안 될 때'(금지·초기화·위험·주의)는 펼친 채 '주의' — 자동 시험 A03이 USER MEMORY 1+3+5 경고가 접혀 안 보이는 것을 잡아서 고침
- 조작 그림: 이름 없는 네모·동그라미 → 이름표 달린 상판(화면·MAIN·엔코더·FS1~3·페달·토) + '누를 곳 · FS2 · 1초 이상 길게' 글자, 화면만 쓰는 단계에는 그림 없음
- 단계별 조작 → 순서, 예상 결과 → 끝나면, 값의 의미 → 설정값 뜻, 다른 기능과 충돌·주의 → 주의, 출처·검증은 접기

### 그 밖
- 엔코더: 노브 그림 → ‹ Enter › 단추 (누르기·돌리기 동작 그대로)
- 학습·Rig 목록 맨 위 안내 문장 제거, 진단 결정 트리 경고 띠 → 카드 안 한 줄
- 사용자 지적 '연습곡 정확도' → 25 문서 0장 미해결 항목 (다음 작업)

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed — WebKit 없음


## v0.5.3 — 2026-11-30 (GitHub Pages 바로 열기, 기기 화면 정리)

사용자 요청 "CPU -%·STEREO? 없어도 됨, 가로 모드는 안 해도 되고 다른 디자인 작업, GitHub Pages로 index 바로 보기".

### 병합
- main의 v0.5.0(음원 분리 도구, PR #6, 다른 세션)을 디자인 브랜치에 합침 — v0.5.0 항목 둘을 함께 두고 번호는 이 브랜치 기준 유지

### GitHub Pages
- 저장소 루트 `index.html`: 열면 `web/index.html`로 바로 이동, 주소의 # 뒤 화면(#rig--LEMON 등) 유지
- `.nojekyll`: Jekyll 변환 없이 파일 그대로 제공 (문서 안 {{ }} 등으로 빌드가 깨질 위험 제거)
- 주소: https://kshc11-art.github.io/investing/ — main 브랜치에 합친 내용만 보임, 저장소가 공개라 링크를 아는 누구나 열 수 있음, 기록은 그 브라우저 저장소에만

### 화면
- 가상 기기 화면: CPU 미터·STEREO? 표시 제거 (스테레오 판정은 상태 표 '출력'·신호 흐름에 그대로, 시험 C10도 상태 표 기준으로)
- 튜토리얼: 조작 그림 전체 폭·따뜻한 색·아래 여백, 내용 없는 '성공: —'·'안 되면: —' 숨김
- 구간·딜레이: 긴 출처 문장을 '출처' 접기로, 고치기 = 글자 단추
- 넘치는 분할 단추 줄: 밀고 나면 단추 하나가 온전히 보이도록 스냅
- 가로 화면 작업은 사용자 요청으로 하지 않음

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed — WebKit 없음


## v0.5.2 — 2026-11-30 (v0.5.1 후속: 연주 화면 비율, 탭 막대, 세로 페달)

사용자 요청 "v0.5.2는 후속 작업, 엔코더 PUSH 글자 불필요, 잘 검수, 연주 화면 전반 비율, 매뉴얼 사용 편의, 하단바 등 세련되게".

### 연주 화면
- 크기를 화면 높이에 맞춘 한 비율: 구간 이름 > 코드 > 할 일 (390×844 약 55·43·20 px, 작은 화면에서 함께 줄어듦)
- 풋스위치 줄: 작은 FS 칩 3개 → 실기 화면 아래처럼 FS1~3 칸 전체 폭 + Scene 이름, 누를 칸 = 색 채움·흰 테, 지금 Scene = 색 칸
- 320×568에서 코드 줄이 잘리던 문제 → 넘치면 아래 끝 흐림 + 스크롤, 가로 화면은 지금 / 다음·단추 두 열 (다음 카드가 내용을 덮던 문제 해결)
- 무대 색도 따뜻한 검정·회색으로 통일

### 화면 전체
- 하단 탭 막대: 지금 탭 = 아이콘 뒤 샴페인 알약 + 굵은 글자, 아이콘 선 1.8, 누를 때 아이콘 축소, 높이 58 px
- 상단 막대: 버전 숫자 제거(홈 아래 데이터 줄로), 실기 기록 수를 조용한 칩으로
- 기기 탭 보기 전환: 주 분할 단추보다 가벼운 테두리 알약, 가로 화면에서 주 분할 단추를 덮던 기존 문제 해결
- Rig 목록: 상태 표시를 첫 줄에 맞춤

### 가상 기기
- 엔코더 캡의 PUSH 글자 제거 (누르기 동작은 유지)
- 익스프레션 페달 세로형: 아래 HEEL·위 TOE, 위아래로 끌기, 위치 선은 패드 안에서만

### 독립 검수 반영 (별도 에이전트, 화면 16장 · 3 크기)
- 연주 화면: 할 일 줄 19~28 px로 키움, 누르지 않는 풋스위치 칸 더 어둡게, 코드 약 48 px, 머리줄에 템포를 먼저(말줄임에 잘리지 않게), 640 px 이하 높이에서 다음 카드 한 줄·안내 문구 숨김, 가로 화면은 다음 카드를 오른쪽 위로·글자 키움
- 홈 Rig 보드가 블록 12개까지만 보여 주던 문제 → 전체(Lemon 14개), 마지막 줄 연결선은 마지막 블록에서 끝
- Rig 목록 상태 표시가 줄마다 다른 위치 → 오른쪽 열에 맞춤 + 화살표, 카드 아래 제목 간격 28 px, 키·값 표 이름 열 좁힘
- 진단 결정 트리: 예/아니오 같은 폭·48 px, 처음부터 = 글자 링크, 들여쓰기 제거 · 튜토리얼 '안 되면: —' 빈칸 숨김
- 상단 막대 불투명, 실기 칩은 0건이면 빈 원(빨간 점 제거)·기록이 생기면 초록, 찾기 화면에서 돋보기 강조, 탭 막대 지금 탭 글자도 샴페인
- 홈 바로가기(S01 목차·실습·원리 실험) 링크 색 + › · 구간 목록의 Scene 동작 글자를 중립색으로(코드 색과 겹침 방지)
- 가상 기기: ▽·△ 에 실기처럼 (RIG/BANK) 글자, 화면 블록 줄 오른쪽 흐림(넘침 표시), 기기 탭 좌우 여백 16 px로 다른 탭과 맞춤, 가로 화면 풋스위치 열 압축
- 반영 안 함 (이유): CPU -%·STEREO? 는 '모름'을 뜻하는 의도된 표시 / 가로 화면 기기 전체를 한 화면에 맞추는 재배치는 큰 작업이라 다음으로 (지금은 FS3·화면 아래가 스크롤) / 보기 전환을 기기 안 아이콘으로 접기는 보류 / 분할 단추 줄 스냅은 가장자리 흐림으로 대신
- 자동 시험이 잡은 회귀: 가로 화면 ▽·△ 단추를 28 px로 줄였다가 44 px 기준 위반 → 44 px로 되돌림

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed — WebKit 없음


## v0.5.1 — 2026-11-30 (실제 Flex Prime 외관 기준 재디자인)

사용자 피드백 "청록·메인 색감 별로, 풋스위치 등 디자인 별로, 실제 Flex Prime 여러 가지 잘 볼 것" — v0.5.0 색·풋스위치 판단을 실기 기준으로 바로잡은 수정이라 패치 버전 (사용자 지정, 처음 v0.6.0으로 올렸던 것을 v0.5.1로 정정). 1.0.0 아님.

### 조사
- 공식 사용 설명서 v5.2.0(S01) 3.1 상판 그림·4.1·4.5·4.6 화면 캡처, bonedo 리뷰 사진 22장(S104)을 직접 보고 색을 측정 — 결과는 07 문서 6.5 외관·화면 색
- 결론: 실기의 정체성은 청록이 아니라 **무광 검정 + 샴페인 골드**(로고·줄무늬 띠·노브 캡), 민트는 터치스크린 안의 시스템 색일 뿐

### 화면 (web/template.html·app.js)
- 강조색: 청록 → 샴페인 골드 #d8c8a2 (주 동작·링크·포커스·선택), 바탕·면을 따뜻한 검정으로, 회색 글자도 따뜻한 회색 (대비 유지)
- 가상 기기 터치스크린 안은 실제 화면처럼 민트 유지 (CSS 변수를 화면 안에서 덮어씀)
- 풋스위치: 광택 원판 → 육각 너트 크롬 스톰프 스위치, 위 숫자 1·2·3, 아래 –STOMP/RIG·–LOOPER·–TUNER, ▽·△ 를 잇는 가는 선 (기기 탭·Rig 화면 Scene 보드 같은 그림)
- LED 띠: 회색 홈 → 샴페인 사선 줄무늬, 알약 LED를 스위치 열에 정렬 (켜짐 = 흰빛 중심 + 색 번짐, 꺼짐 = 흐린 색)
- 노브: 검은 널링 + 브러시드 샴페인 캡, 엔코더 PUSH 캡도 같은 재질 · 페달: 사포 질감 · 본체 모서리 작게
- Rig 화면 Scene 보드: 색 칸 → 알약 LED → 크롬 스위치 → FS 번호

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed (W 바탕색 단언 #0c0c0e → #0e0d0c) — WebKit 없음

### 저장소·환경
- 조사용 네트워크: 클라우드 환경 "investing"(개인)에 HeadRush·리뷰 사이트 주소만 허용 추가 — 저장소 파일 변화 없음
- UI UX Pro Max 스킬 7종 설치(`.claude/skills/`, 커밋 81ce9ab) — 이번 변경에는 쓰지 않음

## v0.5.0 — 2026-11-30 (디자인 시스템 정리: design-taste-frontend·Stageshow 규칙 적용)

사용자 요청 "설치한 스킬 바탕으로 기존 매뉴얼 디자인 고도화" — 화면 전체의 의미 있는 변경이라 0.x.0 (사용자 규칙). 1.0.0 아님 — 실기 검증 0건, 시각 방향 사용자 확인 대기.

### 적용 기준
- 설치: `.agents/skills/design-taste-frontend` (Leonxlnx/taste-skill 952435f)·`.agents/skills/stageshow` (benjitaylor/skills 299140f), 출처 고정은 skills-lock.json
- 앱에 맞는 규칙만 적용, 마케팅 사이트 규칙(한 화면 한 구획·히어로·사진·스크롤 연출)은 제외
- 점검: consistency.mjs (390 px 홈) 전후 비교 — 25 문서 0장

### 화면 (web/template.html·app.js)
- 강조색 하나: 청록 = 주 동작 단추·링크·포커스·선택 (울트라마린 주 동작·하늘색 링크 폐지, 공식 문서 표시만 파랑 유지)
- 보라 계열 제거: 주 동작 단추 → 청록, 세트리스트 재생 단추 → 회색 원 + 청록 기호, 기기 '파랑' LED #3b22e6 → #2563eb (Rig 데이터의 '보라' LED는 내용이라 유지)
- 만든 로고(3색 사각형) 제거 → "Flex Rig" 글자만
- 회색 글자 대비: 본문 7:1·라벨 4.5:1 (탭 이름·버전·세트리스트 번호 포함)
- 크기 단계: 반 픽셀 크기 64곳 정리, 제목 30/22/18/16, 섹션 머리("작업")가 h2보다 크던 문제 수정
- 단추 한 쌍 (청록 채움·회색 채움, 44 px·16 px), 마우스에서만 떠오름·누르면 내려감, 카드 링크 2 px 떠오름, 동작 줄이기 설정이면 정지
- Scene 색 칸: 필터로 글자까지 어둡게 하던 것 → 바탕만 어둡게 (보라 칸 FS 글자 대비 4.0 → 4.9)
- 발스위치: 광택 흰 공 → 무광 금속 (Rig 화면·가상 기기 같은 재질)
- Rig 보드 모델 이름: 말줄임 → 2줄 (360 px 이하 3줄), 연결선은 행 높이 변수로 계산
- 넘치는 분할 단추 줄 가장자리 흐림, 고정 막대 아래 포커스 가림 방지 (scroll-padding), 좁은 화면에서 장비 카드 이름 줄바꿈·홈 단추 세로 배치

### 시험
- run_tests.py 87/87 PASS, test_web.py Chromium 2300 assertions 0 failed — 이 환경에 WebKit 없음 (Safari 엔진 미실행)
- 320·390 px 10개 화면 가로 넘침 0

### 저장소
- `.gitignore`에 `.taste-skill/` (점검 도구 작업 폴더)

## v0.5.0 (병행) — 2026-11-30 (음원 분리 도구 추가: tools/StemSplitter.ipynb)

같은 v0.5.0 번호로 다른 세션에서 병행한 작업 (main PR #6) — 디자인 작업 브랜치에 합치면서 v0.5.0 항목 둘을 함께 둠.

새 도구 추가라 마이너 버전. 1.0.0 아님 · Colab GPU 실행과 곡 전체 처리 미확인.

### 사용자 요구
- LALAL.AI처럼 음원을 트랙별로 분리, 공개 GitHub 모델 단독보다 나은 품질
- 실행은 클라우드 GPU(Google Colab), 저장소 연계는 선택 → 노트북 파일 1개로 추가

### 도구 구성 (노트북 1개에 엔진 포함 · 도구 버전 v0.3.0)
- 엔진: audio-separator 0.48.0(PyPI) + 공개 모델
- 단계: 보컬/반주(커뮤니티 앙상블 instrumental_full) → BS-Roformer SW 6트랙 → 현악(MVSep Mega 53 bowed_strings, SW other에서) → 기타 전용 모델(becruily, SW 기타 + 현악 뺀 other에서, SW 70 : 전용 30 평균) → 전자피아노(옵션)
- 결과: 보컬·기타·베이스·드럼·피아노·현악·그 밖의 악기, 원곡 − 기타 반주, 반주 − 기타
- 입력 여유: 피크 0.5로 낮춰 분리 후 복원 → 트랙별 정규화 없음, 원곡 − 기타 = 반주 (FLAC 시험 SDR 124.5 dB)
- 저장: FLAC(기본)·MP3·WAV, 4분 곡 약 370 MB·110 MB·930 MB (Lemon 트랙 실측), 클리핑 방지 공통 배율(MP3는 −1 dBFS)
- 옵션: 품질 강화(좌우·위상 반전 재분리 평균, 시간 약 2배), 바이올린·첼로, 기타 가운데/좌우, 전자피아노
- 점수 셀: 정답 기타가 있을 때 SDR 비교(앙상블·SW만·전용 모델만)
- 입력 형식: WAV·FLAC·MP3·M4A·MP4 등(ffmpeg 해독)

### 개발 중 발견·수정 (도구 0.1.0 → 0.3.0)

| 도구 버전 | 내용 | 근거 |
|---|---|---|
| 0.1.0 | audio-separator 0.48.0이 MelBand-Roformer의 mlp_expansion_factor 무시 → 기타 전용 모델 로드 실패, 우회 패치 | 로드 오류 재현 |
| 0.1.1 | 기타 전용 모델이 annie. 전자피아노 인트로를 기타로 끌어옴 → SW 기타 + other만 입력 | 인트로 피아노 혼입 −11.5 dB → −98.5 dB |
| 0.1.1 | SW 비중 0.5 → 0.7 | SW만 피아노·기타 구분, 밴드 구간 기타를 더 잡음 |
| 0.2.0 | 현악 추가, 반주 전체 입력은 현악 대부분 놓침 → SW other 입력 | Lemon 현악 −32.7 dB → −12.8 dB |
| 0.2.0 | 기타 전용 모델이 Lemon 현악을 기타로 끌어옴 → 현악 먼저 분리 | 기타 결과·현악 상관 0.58 → 0.23 |
| 0.2.0 | 전자피아노 전용 모델 기본 끔 | annie. 인트로 SW 피아노 SDR 28.2 dB, 전용 모델 4.6 dB |
| 0.3.0 | 저장 형식·클리핑 방지·품질 강화 옵션, 가운데/좌우 기본 끔 | WAV 용량, annie. 기타가 넓은 스테레오 한 파트 |
| 0.3.0 | M4A·MP4 입력 로드 실패 수정 | librosa의 audioread 대체 경로 제거, ffmpeg 해독으로 재현·확인 |

### 확인 범위
- 확인: CPU로 전 단계 실행(합성 시험곡, annie. 0:00~0:30, Lemon 0:58~1:28), 노트북 엔진 = 시험 코드, 노트북 셀 시뮬레이션
- 미확인: Colab GPU 설치·실행, 곡 전체 처리 시간, 정답 기타 기준 점수(공개 다중트랙 데이터 미확보)
- 라이선스: 모델 가중치 다수 비상업(CC-BY-NC-SA 등) → 개인 연습·합주용

### 문서
- README: 상태·문서 표·폴더 구조·도구 사용법(Colab 링크)
- 00: 버전·tools 행 · 23: 1.1 연습용 반주 만들기

### 시험
- `python3 tests/run_tests.py`: 87/87 PASS, 웹 4,600 단언 0 실패 (Chromium 159 · WebKit 27.2) · 로그 tests/results/latest.txt
- 노트북은 저장소 시험 대상 아님 → 위 확인 범위 참고
- 같은 환경 v0.4.2 기준선에서 웹 시간 단언 1개(Toe Up 0 % 300 ms 바이패스)가 한 번 실패, 이후 실행은 통과 → 느린 환경의 시간 의존 단언 [관찰]

## v0.4.2 — 2026-11-29 (화면 전면 재설계: 실기 사진 기준 가상 기기, 디자인·문구 감사)

v0.4.1 화면 요구의 연속이라 패치 버전 (사용자 규칙). 1.0.0 아님 — 실기 검증 0건.

### 사용자 요구
- 실기 화면 사진(IMG_1694) 기준 가상 기기, GPT 시안 수준 이상의 상업적 디자인
- 모든 디자인 감사: 텍스트·상자·AI 기본형·한쪽 색 선 상자 교체
- 문구: NRND 기준(명사형 제목, 질문형 금지, 짧은 한 줄, 줄표 뒤 부연설명 삭제)

### 가상 Flex Prime (web/app.js·template.html)
- 화면: 회색 머리줄(메뉴·CPU·BT/Wi-Fi·Rig 이름·+·풋스위치·저장), 흰 끌기 막대, 회색 보드, 검은 케이블, IN 패널(잠금)·OUT 패널(스테레오 고리·미터)·MIX 상자
- 블록 = 종류별 페달 그림(노브 2·LED·발스위치 / 앰프 헤드·캐비닛·로커 페달·EQ 슬라이더), 꺼짐 = 회색, 선택 = 청록 테두리, X2 쪽 = 흰 글자표
- 선택 시 오른쪽 위 파란 ON 단추(TAIL·경로 아이콘 대신), 빈 곳 탭 = 선택 해제 [미확인 — 매뉴얼 미기재]
- 화면 아래 풋스위치 칸 = Rig 색 그대로, 글자색은 밝기로 자동(주황 위 검정, 파랑 위 흰색)
- 본체: 검은 금속·육각 나사, 사선 홈 띠 + LED 막대(켜짐 = 빛 번짐), 금속 발스위치, 홈 노브
- 직선 경로 = 1줄 → 되돌림 케이블 → 2줄, 분할 경로 = 갈림·두 줄·MIX 합류

### 화면 전체
- 어두운 무대 팔레트 하나(바탕 #0c0c0e·면 #1b1b1e), 청록 = 선택·현재, 울트라마린 = ON·주 동작, 블록 색 = 종류별 중간 톤, LED·Scene 색 = Rig 데이터
- 제거: 한쪽 색 선 상자(배너·실습 안내·MIDI 출력·신호 흐름 노드·Scene 칩), 밑줄 탭, 회색 상자 위 테두리 → 둥근 면, 막대형 분할 단추, 단계 진행 막대
- 홈: 장비 3종 → 불러온 Rig(페달 체인·Scene 색 블록·기기에서 열기·연주 시작) → 작업 타일 8개(아이콘) → 다음 단계
- 연주 화면: 풋스위치 3칸을 Scene 색 블록으로, 큰 구간명
- 글꼴: Apple SD Gothic Neo + 기기 인쇄 글자용 Barlow Condensed(OFL, 라틴 부분만 내장)

### 문구
- 제목 명사형: "무엇을 할까요" → 작업, "배우기" → 학습, 실습 제목 질문형·서술형 정리(P01 "Hardware Assign 위치" 등), 진단 질문 3개 → 조건형
- 설명 단락·배너·기기 화면 주석을 한 줄로, 줄표(—) 부연 200여 곳 → "·" 나열 또는 삭제 (앱 + 데이터 9종 + Rig 10종)
- 긴 데이터 문구 39곳 재작성(튜토리얼·체크·문제 해결) — 사실·근거 표시는 유지
- 문서: 09 4.2 제목 명사형, 문서 목록은 번호 + 한글 제목

### 시험
- W11 바탕색 단언을 새 팔레트로, 버전 문자열 0.4.2
- `python3 tests/run_tests.py`: 87/87 PASS, 웹 4,600 단언 0 실패 (Chromium 158 · WebKit 26.6) · 로그 tests/results/latest.txt (커밋·index.html sha256) · 시험 통과는 실기 검증 아님

## v0.4.1 — 2026-11-29 (GPT 심층 검토 C01~C24·D01~D08 반영, 유리 효과 폐기·화면 개편, 매뉴얼 활용)

v0.4.0의 요구사항(인터랙티브 매뉴얼)을 이어 고친 작업이라 패치 버전 하나로 묶음 (사용자 규칙: 시안 반영·기존 요구사항의 연속 = 0.0.1, 큰 작업을 여러 버전으로 쪼개지 않음). 1.0.0 아님 — 실기 0건, 디자인 방향 사용자 확인 대기.

### 수정: 기록 (web/app.js)
- C01 지운 측정이 옛 백업·다른 기기에서 되살아남 → 측정마다 내용 해시 id + 삭제 묘비(ts), "모든 기록 지우기"는 resetAt 시각으로 어느 기기에서도 옛 기록을 막고, 백업을 일부러 되살릴 때만 "초기화 이전 기록도 되살리기"(restoreAt)
- C02 동시 기록: 트랜잭션이 없는 저장소 → 같은 병합 규칙 + 다른 기기 쓰기 실시간 수신(onSnapshot) + 상대에게 없는 것 다시 쓰기 + rev 번호 (원자성은 보장 못 한다고 문서에 명시)
- C03 v0.2 체크 다시 가져오기(빈 항목만), C04 같은 시각 충돌은 어느 기기에서나 같은 승자, C05 같은 조건(픽업·경로·THR 위치)끼리만 전후 비교

### 수정: 가상 Flex Prime
- C06 Rig 설계의 Advanced 값, C07 블록 Tails 설계값, C08 저장 때 Scene·페달 A/B(페달은 공식 4.6.3), C09 Advanced 토 스위치 뒤 이전 페달 값을 실제 최대로, C10 꺼진 스테레오 블록 = STEREO?, C11 Rig 출력과 듣는 소리 분리, C12 * 가 있으면 실습 전에 확인 창, C13 가상 Rig를 이 브라우저에 보관·JSON 내보내기/가져오기/되돌리기, C14·C15·C16 값·단위·기본값 표시, C17 모델 교체 때 사라진 파라미터의 페달 할당 정리, C18 공연 큐가 가상 기기 전역 설정을 따름, C19 실습 단계는 조작 뒤에만 통과
- Classic 토 스위치 동작을 [미확인] → [공식 4.6.3]으로, Classic 할당 파라미터 잠금·Advanced/Auto 페달 표시, Hardware Assign RANGE(값 탭 → 엔코더·±5)와 범위 막대
- 손가락이 벗어난 Momnt 스위치가 켜진 채 남던 문제 수정

### 개편: 화면 (web/template.html — 유리 효과 폐기, D01~D08)
- 유리 탭 막대·떠 있는 캡슐·미니 플레이어(액세서리 막대)·흐림·광택·알약 표시 제거 → 단색 머리줄, 바닥에 붙은 탭 막대, 가는 선 구역, 밑줄 탭, 점+글자 상태, 8 px 사각 단추. 스크롤 때 탭 막대가 줄던 동작과 그 때문에 첫 탭이 먹히던 문제도 없앰
- Visual Lab 팔레트(다크 #101419·#161c23·#36404a·#edf1f4·#b4c0ca, 민트 #5eead4 = 지금·켜짐, 앰버 #f1b66b = 방금 바뀜·주의), 한글 줄바꿈 단어 단위
- 홈: "무엇을 할까요" 목적 8개 → 최근 Rig 줄(기기에서·연주) → 다음 단계 → 나머지, 프로젝트 수치는 맨 아래 (기기 소개 카드 제거)
- 기기: 보기 3종 — 기기 전체(무광 본체·고리형 풋스위치) · 화면 확대 · 신호 흐름(분기·합류·꺼진 블록·Path Mix 무음·스테레오 시작·FS/페달 대상·방금 바뀐 블록·No Change 점선·Scene 전환표). 실습은 지금 단계를 크게 + 누를 곳 스포트라이트, "방금 일어난 일"은 접음, 풋스위치 누름·뗌·길게 시간축, 탭 이름 "기기" → "조작"
- 원리: TAIL 시간축(사건 블록 Off / Rig 전환 → 원음·이전 잔향), 두 값 설정은 스위치, **MIDI 실험(V42)** — 받는 CC를 가상 기기로(Scene 1~6·Bank·Rig·FS 127/0·페달·탭·화면·모드·블록 1~14·Program Change) + 받은 순서, 보내는 MIDI Out 흐름
- 배우기 > **매뉴얼 지도**: S01 v5.2.0 목차 48절 → 익히는 곳·07 절·반영 상태 (기기 모형 20·일부 8·그림 4·문서 16). 공식 S01 표시는 07 문서 해당 절로 바로 열림
- "기기로 보내기" → "기기 입력표" (C21)

### 데이터·문서·시험
- 07: 6.3 익스프레션 모드·토 스위치·잠금/페달 아이콘·ASSIGN/RANGE·저장되는 페달·MIDI Out 절차, 6.5 v0.4.1 대조 노트, 8장 CC 값 규칙 / 21: 8.0 화면 개편, 8.4 원리 13개, 8.6 V01~V48 상태·시험 열 / 25: 0장 v0.4.1 요약·C/D 대응표 / 00·README: 버전·명칭·H 범위(H-01~H-39)·.rig 샘플 = 구조 분석 시작 조건 (C24)
- prototypes/ 2개 제거 (59 → 57개, 원본은 커밋 1a811d7) — 파일 수 규칙
- 시험: W14 신설(C01~C19 반례·보기 3종·신호 흐름·시간축·MIDI·TAIL·매뉴얼 지도·홈), W5 초기화 뒤 복원, W10 실시간 병합(onSnapshot 모의), W12 액세서리 막대 → 홈 최근 Rig, W11 다크 바탕색, 경로 W8 추가(#learn--map·#dev--lab--tail·#dev--lab--midi). run_tests 로그에 커밋·index.html sha256 (C23)
- 반박: C22 app.js 모듈 분리 — 사용자 파일 수 지침과 충돌, 단일 소스·시험으로 유지

## v0.4.0 — 2026-11-29 (가상 Flex Prime 인터랙티브 매뉴얼 + GPT 검토 기록 결함 수정)

기능 추가가 분명한 큰 작업 하나라 0.4.0 (PR #3 draft/interactive-manual-lab-v0.1.0의 10개 데모·V01~V48·UI-01~UI-16을 검토해 기존 매뉴얼에 통합). 1.0.0 아님 — 실기 검증 0건.

### 추가: 기기 탭 (`#dev`) — 가상 Flex Prime (web/app.js·template.html, 파일 추가 없음)
- 한 상태(DV)로 화면·풋스위치·페달·Hardware Assign·Scene·Bank·Rig·Setlist·전역 설정을 묶음 — 한 곳의 변화가 화면, LED, 상태 줄, "방금 일어난 일"에 함께 나타남
- 본체: 화면(2×7 = 14칸, IN/OUT, TAIL, 경로 아이콘, 화면 아래 풋스위치 이름 3칸), MAIN 노브, 엔코더(돌리기·누르기), LED 막대 3개, 풋스위치 3개(짧게·1초 넘게·동시 ▽△), 익스프레션 페달(힐 0~토 100 %)과 토 스위치 — 상판 배치는 S01 3.1, 그림은 CSS로 새로 그림
- 화면: 메인, 블록 설정(모델 바꾸기·노브·↺·블록 프리셋·Advanced: Input/Output Gain·4밴드 EQ 끌기·Shelf/Cut·Zoom·Block Mix·Phase Invert), 블록 추가(종류 → 모델 DB 380개), Hardware Assign(Rig 색·Tempo Current/Fixed·MIDI PROG·FS 3칸×Bank A/B·Latch/Momnt/Scene·EXP A/B 4칸·MODE·ASSIGN·RANGE·Off Pos/Delay), Scene Editor(On/Off/No Change·Doubling/Path Switch·색·상태 2), Input/Output/Mix 설정, Menu, Global Settings, Rig·Setlist 목록(검색·정렬·삭제 FS3/FS2 확인·셋리스트 빼기·[Empty]), 튜너, 루퍼, 모드 선택 두 묶음, Hands-Free·Drum Machine·Practice Tool(열기·나가기), Lock Screen, 저장 확인 창(Cancel·Save New Rig·Save·Discard), 이름 바꾸기
- 동작 엔진: 4.5 모드(Stomp·Rig·Hybrid·Setlist), 4.6.1 Latch/Momnt(누르는 동안만, Hold 소실)/Scene, 4.19.1 On Release/On Press(Hold 없음), FS2·FS3 길게 기능(Looper·Bank A/B·Drum·Practice / Tuner·Bank A/B·Drum·Practice), 4.6.2 Scene 적용(No Change·Doubling·Path·2-State 토글), 4.6.3 페달(Classic 1·Advanced 4·Auto-Engage 2, 토 스위치는 100 %에서만, Off Pos·Off Delay 타이머), 4.3.4 * 규칙과 확인 창, 4.1.3 잔향(Rig 전환·블록 Off, NAM·FX Loop 제약), 4.3.2 5경로와 Path Mix, 4.3.3 Stereo/Mono 표시, 탭 템포 3~8번, 튜너 FS1 Mute·FS2 Tempo·FS3 Exit, 루퍼 START·RECORD/OVERDUB·More…(X2·1/2·Peel·Unpeel)
- 모든 동작에 출처 표시: 공식(S01 절 번호) · 설계(R 규칙) · 개념 · 실기 확인(체크 ID 링크) · 미확인 — 매뉴얼에 없는 동작은 만들지 않음
- 실습 P01~P15: 사용자의 질문(Hardware Assign 위치, 탭/두 번 탭, TAIL·경로, 풋스위치 조합·Hold·모드, Scene vs Rig, Wham 할당·볼륨 0 무음, 저장 *, Bank B, Setlist 빈 칸, Momnt, 탭 템포)을 기기 순서대로 — 단계마다 상태를 확인해 넘어가고 완료는 기록(prac)에 저장
- 원리 실험 12개(EQ·딜레이·리버브·모듈레이션·피치/Wham·와우·컴프·드라이브·게인 스테이징·템포·TAIL 4조합·볼륨 페달): 블록을 선택하면 그 블록의 설계값으로 같은 그림 [개념]
- 연결: 포트 지도(뒷면 11개), 소리가 끊기는 곳 8단계(가상 기기 상태 사용)
- 전역 설정 충돌 경고: 전역 설정은 하나 → 설계가 다른 Rig(CORE-ALT-LITE = On Press)를 Global Settings·Rig 목록·Rig 탭에 표시 (GPT 검토 제안 반영)
- 아이폰: 세로 = 화면 → LED → 풋스위치 → 노브·페달, 분할 경로는 화면 안에서 옆으로; 가로 = 상단·탭 막대를 숨긴 전체 화면, 왼쪽 노브·페달 / 가운데 화면 / 오른쪽 풋스위치 세로 줄; 1200 px 이상은 옆 패널
- 대체: Rig 탭의 v0.3 "연습(시뮬레이션)" → "기기 연습"(이 Rig를 가상 기기로 열기 + 관련 실습), 탭 막대 "찾기" → 상단 돋보기, 탭 막대에 "기기"
- 홈 맨 위에 가상 기기 카드(지금 Rig의 풋스위치 3칸)

### 수정: GPT 검토(v0.3.0, main 9792793) 기록 결함 — 3건 모두 재현 확인 후 수정
- 2.1 v0.2 기록 이관 실패: v0.2 저장 형식은 `{checks: {ID: 1}, scene: {...}}`(git bf0d2dd)인데 최상위 `true`만 찾았음 → `checks`를 읽고 예전 평면 형식도 읽음, 옮긴 건수 표시. 시험도 실제 형식으로 교체 (기존 시험은 틀린 형식으로 통과하고 있었음)
- 2.2 6번 현 전후 비교 부호 오류: 배열 처음·끝을 비교 → 합치기로 순서가 섞이면 −8.0이 +4.0으로 보임 → 시각순 정렬, 기준 = 마지막 "조정 전"(없으면 가장 오래된 것), 비교 = 그 뒤 마지막 "조정 후"(없으면 최신), 비교한 두 기록의 시각·단계를 표시
- 2.3 여러 기기 합치기: (a) 시각이 분 단위라 같은 분의 변경이 무시됨 → 기록 시각을 초 단위로, 같은 시각·다른 내용은 들어온 쪽, (b) env·bpm·steps는 "없을 때만 채움"이라 펌웨어 4.0.0→5.2.0, BPM 87→90이 안 넘어옴 → 변경 시각(ts)을 남겨 최신이 이김, 지운 것도 전달, (c) 계정 저장소에 통째로 덮어씀 → 쓰기 전에 읽어 합친 뒤 씀(읽을 수 없는 형식이면 덮어쓰지 않음)

### 데이터·문서
- data/checks.json: H-36(Setlist 진입 뒤 모드), H-37(경로 바꿀 때 블록 자리·*·끌기 범위), H-38(TAIL × 블록 Tails 4조합), H-39(FS1 Momnt와 모드 메뉴) 추가 → 실기 체크 H 39개
- 21 문서 8장(가상 기기·표시 규칙·실습·원리·연결·V01~V48 분류표·UI-01~16 시험 대응), 7장 디자인 보강; 25 문서 0장 v0.4.0 요약; 07 문서 6.5 가상 기기 대조 노트; 00·README 버전
- 기록 형식 v3 유지(새 칸 prac·ts는 예전 기록에 없어도 읽음)

### 시험
- test_web.py W13 신설(UI-02~UI-15), W6을 가상 기기 풋스위치 시험으로 교체, W5에 v0.2 실제 형식·전후 비교 정렬·합치기 규칙, W10에 읽고-합치고-쓰기, W8 크기 8개(375×812·812×375·1024×768 추가)와 기기 경로 8개
- 결과: 25 문서 0장·tests/results/latest.txt

### 파일 수
- 57개 그대로 (새 파일 없음, PR #3의 prototypes/·INTEGRATION.md는 가져오지 않음 — 내용은 21 문서 8장으로 흡수)

## v0.3.1 — 2026-11-29 (Flex Prime 심층 조사 반영 + 곡 분석 보강 + 연주 화면·기기로 보내기 + 화면 개편 + 파일 정리)

### 요청과 버전 결정

- 요청 (요약): ① 다음 작업 — 플렉스 프라임 잘 쓰는 법과 Rig 등 파일을 더 깊게, 프론트엔드를 세련되게 + 글래스모피즘(하단은 리퀴드) ② 절대 지침 — 저장소 파일 수를 늘리지 말고 비슷한 성격은 하나로, AI 기본 디자인이 아닌 상업적 디자인, 기타·이펙터 사용과 곡 분석은 정확하고 다채롭게 ③ 글꼴 Apple SD Gothic Neo ④ 휴대폰만으로 기기에 설정값을 넣고 휴대폰만 보고 연주 ⑤ 입력은 Dropbox처럼 바로 전송 (하나하나 세팅하는 방식이 아님)
- 버전: 기능 추가가 있지만 사용자가 "0.3.0이나 0.3.1로 진행"을 지정 → **v0.3.1** 하나로 합침 (작업 중 붙였던 0.4.0 표기는 모두 0.3.1로 바꿈, 00 문서 다음 단계의 "v0.4.0 (후보)"만 미래 후보로 남김)
- 독립 재검증은 사용자 요청("검증은 나중에 해")에 따라 이번에 하지 않음 → 25 문서에 미실시로 기록

### 1. Flex Prime 심층 조사 반영 (출처 S67~S89)

- 조사 보고서 「플렉스 프라임 고급 운용과 Rig 파일」(출처 50개, S87)은 사용자에게 따로 전달하고 저장소에는 넣지 않음 (파일 수 지침) — 내용은 아래 문서에 나눠 반영

| ID | 구분 | 내용 | 위치 |
|---|---|---|---|
| A1 | 사실 오류 정정 | In 미터는 Input Gain **앞** 신호 — 이전 판은 뒤로 서술 | 07 표, 10 1.1 미터 표, data/tones.json common.input |
| A2 | 사실 오류 정정 | On Press에서 Bank B는 Hold로 갈 수 없고 MIDI(CC#20·CC#24~26)로만 — 이전 판은 Bank B 사용 불가로만 서술 | 15 4장, 07 Hold Functions 행, troubles P-10, tutorials T01 |
| A3 | 사실 오류 정정 | HeadRush Cloud 업로드는 **공개** — 백업으로 쓰면 안 됨 (이전 판은 백업 경로로 안내) | 07·08·18·22, troubles P-35, checks H-33 |
| A4 | 사실 오류 정정 | Core·Prime에서 만든 Rig를 Flex Prime으로 옮길 때의 호환 범위 | 07 "다른 기기 Rig" 행, 22 1장 |
| A5 | 근거 정정 | THR-II Extended Stereo 2구역 흐름은 매뉴얼 그림으로 확인 안 됨 → [실기확인] | 05 흐름도 메모·6.2 |
| A6 | 사실 오류 정정 | Gigboard .rig 키 순서 (커뮤니티 자료 재대조) | 22 2장 |
| 보강 | 운용법 28건 | CPU 미터와 시계 겹침(H-27), Scene Preset 로드의 *(H-28), Confirm Unsaved(H-29), L만 연결 시 합산(H-30), 메트로놈 출력(H-31), 아이폰 USB 오디오(H-32), Dropbox Export 버튼(H-33), Switch-Doubling CPU(H-34), OUT 블록 저장(H-35), 캘리브레이션과 Auto-Engage Toe Up(X-06), 출력별 다른 신호·분기 없는 병렬, 접지 잡음·켜는 순서·4케이블, NAM 보정·파일·백업, 공장 초기화(FS2+FS3)·캘리브레이션(인코더 + FS2), USB Transfer와 펌웨어 모드, 핫스팟 합주실 | 05·07·08·09·10·15·16·18·21·22·24, data/checks.json(+10 → 78개), data/troubles.json(+9 → 35개), data/tutorials.json |

### 2. 곡 분석 보강 (정확성·다양성, 출처 S90~S99)

| 곡 | 바뀐 것 | 근거 |
|---|---|---|
| Lemon | 구간별 화음(벌스 vi–V–IV–I–IV, 프리코러스 ii–vi–V–I–ii, 후렴 IV–I–V–vi–IV), **브리지만 A♭장조** (vi–IV–V–I–IV), 기타는 米津玄師 본인, **현악 편곡 室屋光一郎**·연주 室屋光一郎ストリングス — 이전 판 "현악 편곡자 확인불가" 정정 | Hooktheory S90, Shazam 크레딧 S91, UG S99 |
| LEMON-DT | Drop Tune Down 1에 맞춘 **손 모양 코드**를 생성기가 반음 위로 계산 (C장조·브리지 A장조 모양) | 계산 |
| annie. | **크레딧 정정** (이전 판은 악기 배정이 한 칸씩 어긋남: 신스 Kim Daniel, 베이스 John Cha, 드럼 Dong Q, 피아노 Jonggeun Cho), 74 BPM → Rig Tempo Fixed 74 (rigs/ANNIE 0.2.1), 키 F·인트로 베이스 반음계 하강·후렴 반복 G♭ 전조(1곳, 신뢰도 낮음) | Shazam S91, 코드 사이트 S92 |
| Assassin | 출판 악보 D단조 ♩=125 vs 음원 분석 G단조 충돌을 표기, 3:31, 구간 순서, 인트로 1부 클린(기타 볼륨으로 클린업 [추론]) | Musicnotes S93, songbpm S94, 탭 S95 |
| Hysteria | 구간(klang.io), 화음(UG), 93.15 BPM(반주 판매처) 추가, 이전 상세 문서를 19 문서 5장으로 통합 | S96·S97·S98, H-S01~H-S28 |
| YOU | 재조사에서도 BPM·키·코드 자료 없음 → 구간 배치는 장르 일반형 [추론]으로 명시 | — |
| 전 곡 | **구간·연주 표** 신설: 구간 → 누를 스위치(풋스위치 설정에서 자동 계산, Bank 전환 포함) → Scene, 코드(로마 숫자), 연주법·픽업(MBC-1 3단 셀렉터)·페달, 근거 태그 | data/songs.json perform → 19·20 문서 표, 웹 |

### 3. 휴대폰만으로 넣고 연주하기 (21 문서 5장)

- **연주 화면** (`#play--Rig`): 한 화면에 한 구간 — 구간 이름, 누를 풋스위치 그림(길게 누를 스위치 별도 표시), 코드, 연주법·픽업·페달, 다음 구간, 진행 막대
  - 넘기기: 화면 오른쪽 2/3·왼쪽 1/3, 좌우로 밀기, 단추, **블루투스 페이지 페달**(→ ↓ PageDown Space Enter / ← ↑ PageUp — AirTurn·PEDpro 기본 위·아래 방향키 S102)
  - 잠금(길게 눌러 풀기, 페달은 동작), 화면 켜짐 유지(Wake Lock, 안 되면 안내), 박자 점멸(동작 줄이기면 끔), 마지막 구간 뒤 세트리스트 다음 곡과 튜닝
  - 구간 고치기: Rig 화면 "구간·딜레이"에서 이름·Scene·코드·연주법·픽업·페달, 순서·추가·삭제 → 기록(REC.perf)에만 저장, "처음 순서로"로 복귀
- **기기로 보내기** (`#send--Rig`): 목표 = Dropbox 바로 전송(웹에서 .rig 생성 → 아이폰 Dropbox → 기기 Browse > Dropbox > Load)
  - 지금은 .rig 형식 미공개·샘플 없음 → 바로 전송 **준비 중** 표시, 샘플 1개 보내는 방법(H-33 Export 확인 → Dropbox 또는 PC 한 번), **한 화면 입력표**(블록·모델·값과 프리셋 내용, Scene O/X, 페달, Tempo, 저장 Scene, 텍스트 복사), Wi-Fi API 실험 경로(S88)
  - 단계별 입력 마법사는 사용자 요청("하나하나 세팅하는 게 아님")에 따라 만들지 않음
- 세트리스트: data/songs.json setlist가 원천 (19 문서 7장 표 생성, 홈 세트리스트, 연주 화면 다음 곡)

### 4. 화면 개편 (21 문서 6~7장, 출처 S100~S103)

- 글꼴: **Apple SD Gothic Neo** (페이지 전체) — 내장했던 Barlow Condensed와 web/fonts/ 삭제, 외부 요청 0 유지
- 유리는 탐색 층에만 (iOS 26 Liquid Glass 원칙): 스크롤한 뒤 상단 막대·하단 탭 막대·액세서리 막대·시트 / 읽는 화면은 불투명 그룹 패널 — v0.3.0의 "모든 카드 유리 + 무대 조명 배경"은 대비가 낮고 흔한 AI 화면 같아 철회
- 하단 리퀴드 탭 막대: 아래로 스크롤하면 선택한 탭 하나로 줄고 **액세서리 막대**(마지막 Rig·저장 Scene·템포·연주 단추)가 옆으로 내려옴, 위로 스크롤하면 펼쳐짐
- 큰 제목(32 px) → 스크롤하면 상단 가운데 작은 제목, 뒤로 가기 링크를 iOS식으로
- 색: 호박색 파일럿 램프 = 지금·여기, 빨강 = 켜진 LED만, 파랑 = 링크만
- 상태 표시를 한국어 캡슐로 (실기 확인 필요·기기 지원 미확인·정적 검사 통과 등, 영어 상태 이름은 툴팁) — 문서·검사기는 영어 상태 이름 유지
- Rig 화면에 연주 시작·기기로 보내기 단추, "큐·딜레이" 탭 → "구간·딜레이"

### 5. 파일 정리 (저장소 126개 → 57개)

| 없앤 파일 | 옮긴 곳 |
|---|---|
| tests/fixtures/ 65개 + tests/make_fixtures.py | tests/run_tests.py가 실행할 때 임시 폴더에 같은 입력을 만들고 지움 |
| tests/results/repro_v020.txt | 이 문서 v0.3.0 끝 "R10~R13 재현 기록" |
| tools/build_models.py · attach_params.py | tools/models_db.py (models·params 두 명령, 출력은 기존 DB와 바이트 단위로 같음을 확인) |
| rigs/HYSTERIA.md | 19 문서 5장 (확인된 정보·장비·Rig·Scene·스위치·페달·구간·NAM 대체·한계·HY 실기 기록), 출처 표는 01 문서 "Hysteria 출처 (H-S)" — 블록별 파라미터 전체 표는 웹 블록 화면·11 문서로 대체, THR 연결·Rig 파일 조사·실기 구축 공통 단계는 05·22·07 문서로 대체, rigs/HYSTERIA.rigdesign.json 설정 13곳의 출처 표기를 "19 문서 5장 (v0.1.0 시작값)"으로 (값은 그대로) |
| web/fonts/ 3개 | 없앰 (기기 글꼴 사용) |

### 6. 빌드·시험

- tools/build.py 0.3.1: 구간 표(perform:곡) 6개·세트리스트 생성, 구간 검사(Scene 존재, 필수 칸, 풋스위치 설정으로 갈 수 없는 Bank 전환은 빌드 오류, 변형곡 from/shift), 세트리스트 검사, Hysteria 전용 생성기(chain·params·cues)와 글꼴 삽입 제거 → 생성 구간 41개
- tests/test_web.py: **W12** 신설 (구간 표 = songs.json, 스위치 계산·Bank 왕복, LEMON-DT 손 모양, 연주 화면 단추·방향키·PageUp·위아래 방향키·잠금·다음 곡, 범용 Rig, 구간 편집 저장·새로고침 유지·복귀, 보내기 화면 입력표 = 블록·Scene, 액세서리, 한국어 상태, 글꼴), W3 문제 해결 개수를 데이터에서 읽음, W7 Hysteria 확인을 19 문서로, W9 경로에 play·send 추가, 풋스위치 누르기 전 화면 가운데로 스크롤(떠 있는 막대에 가리지 않게)
- 결과: tests/results/latest.txt (25 문서 1장)

## v0.3.0 — 2026-11-28 (외부 검토 R01~R25 반영 + 전문 매뉴얼 개편)

### 요청과 버전 결정

- 요청: 외부 검토보고서 v0.1.0(대상 v0.2.0, S66) 9장 — R01~R25를 하나씩 재현·검증, 확정 오류/추가 조사 필요/개선 제안 구분, 02·03 제외 유지, 웹을 아이폰만으로 설정·학습·Rig 작성·진단까지 끝내는 전문 매뉴얼로 개편, 모든 데이터 단일 원천, 미검증 표시, ID별 기록과 테스트 원문 제출, 1.0.0 표시 금지
- 보고서는 v0.2.1(오류 수정) → v0.3.0(개편)으로 나누자고 제안 → 사용자 규칙("한 번의 대규모 작업을 여러 버전으로 쪼개지 않음")에 따라 **v0.3.0 하나로 합침**, 순서는 보고서대로 오류 수정(R01~R13)을 먼저 진행
- 02·03 제외 유지 (되돌리지 않음)

### R01~R25 판정과 조치

| ID | 우선 | 판정 | 재현·확인 결과 | 조치 (위치) |
|---|---|---|---|---|
| R01 | P0 | **확정 오류** | Yamaha 2020 공지 원문(검색 결과)으로 확인: 원형 표식 없는 THR10II/30II Wireless 본체는 ②·③ 본체 업데이트 — G10T 보유와 무관 [S24] | 06 1장 표·3장 정정, 05 1장 표식 행·식별법, 웹 홈 경고, H-26 |
| R02 | P1 | **확정(구분) + 추가 조사 필요(방법)** | FAQ 000001214 본문은 검토자·Claude 모두 열람 실패 → 방법 자체는 미대조. 1세대 THR 매뉴얼은 TAP + 전원으로 버전 표시 [S63], 안전 공지는 TAP + USER MEMORY 1 + 전원 = 업데이트 모드 [S24] | 06 머리말·3장, 05 1.1·6.2, README·00·웹 빠른 설정·홈·튜토리얼 A03: "확인은 본체 시도(H-22), 업데이트만 PC", 업데이트 모드 경고 |
| R03 | P2 | **확정 오류** | Yamaha 공식 판매 사양: THR10II·THR10II Wireless 8 cm × 2, THR30II Wireless 9 cm × 2 [S64] | 05 1장 표 (인클로저·응답 곡선 미공개는 별도 행) |
| R04 | P1 | **확정 + 확인 필요** | 마이크 아이콘·USB Audio 표시는 검토보고서가 본 사용자 사진 근거, Claude는 판매 페이지 직접 대조 실패 → 보수적으로 수용 | 04 E11 보류(BLOCKED, 대체 순서 E08·E12), 00 장비 표, H-25, 웹 홈 항목 |
| R05 | P1 | **확정 오류 (재현)** | v0.2.0 template.html `if (b.mic)`가 B 쪽에서도 mic A 표시 — 코드 확인 | build.py side_view + app.js resolve: 모델·캐비닛·마이크·파라미터를 A/B별로 함께 해석, B 미설정 표시. 시험 W1(569 블록 상태)·W2(HYSTERIA B1 = 8X10 BLUE LINE/DYN 421, A1 = 4X12 CLASSIC 30W/DYN 57, MASTER-D A/B) Chromium·WebKit 통과 |
| R06 | P1 | **확정** | 스위치 모양으로 목표 상태를 보여 주면서 Bank·재입력·Hold를 구현하지 않음 | "Scene 목표 상태 미리보기"로 명칭·고지, 별도 연습 모드(시뮬레이션): On Press/On Release, 1초 Hold, Bank, 재입력·Auto-Engage 우선순위 UNKNOWN 로그 |
| R07 | P1 | **확정** | `-`가 OFF로 표시될 구조 확인 | `-` = "유지(No Change)" 표시, 검사기 R3가 `-` 명시 요구 |
| R08 | P1 | **확정** | 앰프 값이 note 문자열, C2 Chorus 빈 params | settings 구조(label·key·side·value·unit·kind·verification·source), 앰프 7개 Rig 값 구조화, C2 Chorus·Black Wah 값 명시, A/B 분리, 웹 블록 상세 표 |
| R09 | P1 | **확정** | 목표 dB가 측정값처럼 표시 | 문서 표 "목표 음량 (… 대비, 목표값)", 웹 음량 탭 실측 입력·차이(±1 dB), LEAD+3 설명 보완 |
| R10 | P1 | **확정 오류 (재현)** | v0.2.0 실행 결과: "999"·null·true 통과, 123은 범위로만 잡히고 범위 안 숫자 3은 통과 (재현 원문: 이 문서 v0.3.0 끝 "R10~R13 재현 기록") | 자료형 엄격 검사(E-PARAM-TYPE/OPTION/RANGE), 옵션 값은 라벨만 허용 |
| R11 | P1 | **확정 오류 (재현)** | slot 99·mic=앰프명 통과 | 슬롯 정수 1~14(E-SLOT-*), 앰프·캐비닛·마이크 분류 검사(E-CATEGORY), 필드 위치(E-FIELD-PLACE) |
| R12 | P1 | **확정 오류 (재현)** | control 오타, 잉여 Scene 키, BPM −10·true, 수동 상태 누락, 분기 경로 Path Switch 누락, 경로 오타 모두 통과 | E-CONTROL·E-SCENE-KEY·E-BPM-*·E-R3·E-R4·E-PATH 추가 + Bank B/On Press(E-BANK), savedScene(R5), 프리셋 일치(E-PRESET-*), Switch-Doubling 풋스위치 요건(W-DOUBLING → 독립 검토 IR-14에서 I-INFO로 낮춤) |
| R13 | P1 | **확정 오류 (재현)** | WARN이 있어도 STATIC VERIFIED, 종료 0 | SCHEMA·CATALOG·RULES 단계 판정 + DEVICE SUPPORT UNKNOWN·HARDWARE TEST REQUIRED, 판정 3종, `--strict`(경고 시 종료 2), `--json`, fixture 50개·시험 T1~T5 |
| R14 | P2 | **확정** | 체크만 저장 | 상태 5종·측정값·환경·증거·메모·시각, E 측정 이력·전후 비교, Rig별 기록, JSON/CSV/Markdown 내보내기, JSON 가져오기(최근 기록 우선 합치기), v0.2 기록 이관, 저장 실패 경고 |
| R15 | P2 | **확정** | 정규식으로 ID·제목만 추출 | data/checks.json이 원천, 웹에 전체 열 (W3: E01~E16 6열 확인) |
| R16 | P2 | **확정** | 본문·모델 검색 불가 | 통합 검색: 문서 절·모델 380·체크·문제·튜토리얼·레시피·Rig·파라미터·MIDI |
| R17 | P2 | **확정** | SONGS·QUICK가 Python 상수 | data/songs·presets·checks·troubles·tutorials·param_glossary·tones.json, build.py 교차 검사·`--check`, make_web_manual.py·make_effects_doc.py 삭제(build.py로 통합) |
| R18 | P2 | **확정** | 문서 번호가 텍스트뿐 | 문서 뷰어(모든 MD, 목차·앵커·문서 간 링크), "NN 문서"·체크·문제·튜토리얼 ID 자동 링크 |
| R19 | P2 | **확정** | 외부 글꼴 요청 | 시스템 글꼴, 외부 요청 0건(시험), 저장 실패 알림, 21 문서 배포 경로·Pages 공개 범위 주의. 서비스워커 오프라인 캐시는 파일 1개 구조라 미구현 (한 번 연 탭은 오프라인 동작) |
| R20 | P1 | **개선 제안 → 수용** | MASTER-D는 AMBIENT↔LEAD에 Bank 전환 필요 | CORE-ALT-LITE(On Press 3 Scene)·CORE-ALT-LITE-6(On Release) 추가, 13 문서 — Footswitch Function이 전역 설정이라 On Press는 모든 Rig에 영향함을 명시 |
| R21 | P2 | **개선 제안 → 수용** | 가설 순위가 측정 근거 없음 | 04 0장 "검사 순서(원인 확률 아님)", 00 답변 수정, 측정 원칙 추가 |
| R22 | P2 | **확정** | 주요 파라미터 목록뿐 | 11 문서 파라미터별 내부 키·화면명·범위·단위·의미·반응, Prime 목록/Flex 지원 분리, 제목 개수를 행 수에서 계산 |
| R23 | P2 | **확정** | 내장 근사만 상세 | 20 문서: 튜닝 "6번 현만 C" 표기, 7.1 외부 MIDI·아이폰 실험 X1~X6, 125 BPM 120 ms는 계산값 표기 |
| R24 | P2 | **개선 제안 → 수용** | 원본 1개로는 부족 | 22 문서 4.1 한 변수 샘플 세트 TST-00~10, round-trip·백업·호환, 4.2 PC 없는 경로 구분 |
| R25 | P3 | **확정** | 문구 | 14 1장("Scene 변경 끊김은 실기 확인"), 14 3장 제목, 15 4장("23 문서 예정" → 23 문서) |

### 보고서 7장 메모 반영

| 문서 | 반영 |
|---|---|
| 04 | E04 상대 피크 비교 명시, E10 어택/여운 구간 구분, 측정 원칙(3회·픽업별·전후), 트러스로드·너트는 수리점 |
| 05 | +18 dBu / −10 dBu는 최대 출력과 공칭 입력 비교 — 헤드룸과 다름, NEXI 2 m = 방식 A·낮은 음량에서 시작, 6장 본체 조작·앰프 24종·입력 경로 차이 |
| 06 | 공식 버전 확인 경로(FAQ 재인용), 모바일/데스크톱 앱 버전 구분 유지, 안전 공지 범위 정정 |
| 07 | 같은 종류 블록 무제한의 예외(C-Verb·NAM·CPU), On Press Hold 제한 범위(H-23), Switch-Doubling 풋스위치 요건, 12장 튜토리얼 |
| 08 | 웹이 설치 펌웨어보다 높은 기능을 표시로 구분, 미확인이면 강제하지 않음 |
| 10 | 12dB = 하이패스 추정 [실험값], Q 내부 값 미확인 |
| 14~16 | 14 문구 수정, R5·2-State·Auto-Engage 우선순위는 실기 항목 유지 |
| 17·18 | 외장 MIDI·NAM을 기본 학습에서 분리, 단자·PC 없는 설정·캡처의 캐비닛 포함·내려받기 조건 |
| 19 | 시작값과 음색 검증 분리, 같은 프리셋 이름의 다른 값 → 변형 프리셋(PRE-LOW-70·-68·-60), 목표/실측 구분 |
| 23~25 | 기록과 시험 증거 연결, S-01~S-04·S-11·H-12를 Rig별 기록 항목으로 |

### Claude가 추가로 찾은 문제 (보고서 밖)

| 번호 | 내용 | 조치 |
|---|---|---|
| A1 | 매뉴얼 4.1.4: Switch-Doubling은 풋스위치를 Signal Chain > Doubling: A <Switch> B에 할당해야 한다고 기재 → HYSTERIA·MASTER-D는 6개 위치를 모두 Scene으로 써 남는 스위치가 없음 | 초안: 검사기 W-DOUBLING 경고 → **정정(IR-14)**: 4.6.2 5단계(Scene Editor Doubling Switch)와 4.0.0 노트("footswitch or scene")가 Scene 전환을 기재 → I-INFO 안내로 낮춤, H-07(Scene만으로 되는지) 유지, 07·09 문서·튜토리얼 T02·F07 문구 정정 |
| A2 | 문서와 JSON 불일치 (데이터 이전 중 발견): YOU·MASTER-D Gray Comp에 COMP-ROSS 누락, LEMON·ASSASSIN Stereo Doubler Output Gain −1 dB가 JSON에 없음, HYSTERIA 5.2 표에 슬롯 10(ROOM-THR) 누락, HYSTERIA 5.3 값 일부가 JSON에 없음, PRE-LOW 한 이름에 Freq1 4가지 | JSON에 반영 후 문서 표를 JSON에서 생성, 변형 프리셋 |
| A3 | Footswitch Function은 Rig별이 아니라 전역 설정 → CORE-ALT-LITE(On Press)를 쓰면 다른 Rig의 Bank B 접근이 막힘 | 13 문서 1·4장 |
| A4 | 원래 요구서 10장의 음색 40종이 13 문서 예정으로 남아 있었음 | data/tones.json 40종(요약 서식), 모델 이름은 build.py가 공식 목록과 대조 |
| A5 | 모델 DB의 90 ACM 900(5.1.0 추가)이 HeadRush 앰프 분류로 들어가 있었음 — 펌웨어 노트는 ReValver Amp 분류 [공식 S03] | data/flexprime_models.json 분류 정정 (검사기 분류 검사에 영향) |
| A6 | 05 6.2 THR 탭 템포 노브 이름, 튜토리얼 T05 경로 아이콘 위치 | 매뉴얼 원문대로 정정 |

### v0.3.0 변경분 독립 검토 (IR-01~IR-18)

- 방법: v0.3.0 초안을 작성 과정을 보지 않은 별도 검토 에이전트가 원문(매뉴얼·펌웨어 노트·THR-II 매뉴얼·아티팩트 안내)과 대조 → 18건 지적 → 작성자가 원문으로 하나씩 재확인 후 판정·반영
- 판정 기호: 확정 = 원문으로 오류 확인 / 일부 = 지적 일부만 맞음 / 제안 = 개선 제안

| ID | 지적 | 판정 | 조치 (파일) |
|---|---|---|---|
| IR-01 | 연습 모드에서 페달을 움직여도 블록 타일이 안 바뀜 | 확정 | 타일·로그·상태 줄만 다시 그림(슬라이더 유지), W6에 페달 시험 추가 (web/app.js, tests/test_web.py) |
| IR-02 | T03 Auto-Engage 예상 결과가 틀림 | 확정 | Toe Up = 0 %(힐) [공식 S01 4.13, S03 5.1.0 "0% (heel down/toe up)"], Off Pos 도달 후 Off Delay 뒤 바이패스로 정정 (data/tutorials.json → 07 문서 12장) |
| IR-03 | LEMON-DT 앰프 시작값 누락, 블록 메모 미표시, MOTP Gain "낮게 시작"은 입력 불가 | 확정 | LEMON-DT 슬롯 7에 LEMON 값 복사, `variant` 선언 + build.py가 선언 안 된 차이를 오류로 처리(check_variants, T8 반례), 웹에 블록 메모 표시, MOTP Gain 30 [실험값] (rigs/, tools/build.py, web/app.js) |
| IR-04 | 일반 앰프 FX Return 안내가 반대, 13 문서 공통 항목 라벨 중복 | 확정 | FX Return = Amp 켜고 Cab(또는 IR)만 끔 [추론], 기타 INPUT = Amp·Cab 끔 [공식 S01], 라벨 중복 제거 (data/tones.json) |
| IR-05 | THR-II 버전 확인(TAP + 전원)을 THR-II 공식 방법처럼 표기 | 확정 | 1세대 THR 방법 [S63], THR-II 매뉴얼 미기재 → "시도(미확인, H-22)"로 통일, USER MEMORY 1+3+5 = 메모리 초기화·Wireless TAP/TUNER + 전원 OFF = ECO 전환 경고 [공식 S20], A03 "다시 켜면 일반 모드"는 [추론] (05·06·21 문서, README, tutorials A03·빠른 설정, 웹 홈, checks H-22) |
| IR-06 | 아티팩트 화면 제약 미반영 | 확정 | 주소를 `#rig--LEMON--diff` 같은 #이름으로 전환(문서 위치·검색어는 화면 메모리), 다운로드 링크 대신 복사 버튼 + downloads 기능(허용 시만 "파일로 저장"), 상·좌·우 safe-area, 테마 버튼 제거, 21 문서 1.1절 제약 표 (web/, tools/build.py 문서 링크, tests/test_web.py W9) |
| IR-07 | 검사기 빈틈 | 확정 | Switch-Doubling은 Amp·Cab·IR·NAM만(E-DOUBLING), Amp model·Cab cab/mic 필수(E-FIELD-MISSING), 중복 키·NaN(E-JSON), On/Off 파라미터 익스프레션(E-EXP)·옵션 파라미터(W-EXP), B = A(W-DOUBLING), savedPedal B 빈 페달(W-EXP), Current + bpm(W-BPM), fixture 15개 추가 (tools/validate_rigdesign.py, tests/make_fixtures.py) |
| IR-08 | Auto-Engage "움직이면 켜짐"을 [공식]으로 표기 | 확정 | 매뉴얼·노트는 바이패스 조건만 기재 → [추론]으로 표기 (웹 연습 모드 로그·툴팁, 15 문서 R6, CORE Rig 역할, songs.json 큐, 생성 Scene 범례, rigs/HYSTERIA.md) |
| IR-09 | HARDWARE VERIFIED를 증거 없이 선언 가능 | 확정 | settings·최상위 status 모두 evidence 필수(E-EVIDENCE), 웹은 증거가 있을 때만 초록 배지 |
| IR-10 | 가져오기 항목 검사 없음(null 1개로 CSV·MD 실패), 깨진 저장 기록 처리 | 확정 | 항목별 정리(cleanRec)·건너뛴 개수 표시, 깨진 기록·v2 기록은 flexrig.v3.bak에 보관 후 이유 표시, 붙여넣기 가져오기 추가 |
| IR-11 | 펌웨어 게이팅이 튜토리얼 단위뿐 | 확정 | 단계·값별 minFw(F02 Engage Tuner 5.1.0, T03 Auto-Engage 5.0.0, T01 CC#20 4.1.0 [추론]·A01 PIN 5.0.0), 모델 13종 addedInFirmware(노트 대조), Rig별 최소 펌웨어(검사기 I-FW, 09·25 표, 웹 Rig 머리) |
| IR-12 | build_models.py가 90 ACM 900을 HeadRush 앰프 분류로 씀 | 확정 | revalver-amp-models, FW_ADDED 표 추가 (tools/build_models.py v0.1.1) |
| IR-13 | 13 문서 On Press 표현이 근거보다 강함 | 확정 | 4.6.1 "not accessible"·4.0.0 노트 "disables"·4.19.1 "some" 함께 표기, H-23에 Stomp 동시 누름 추가, Hold Functions 대안 (13·07 문서, checks H-23) |
| IR-14 | W-DOUBLING이 근거보다 강함 | 확정 | I-INFO + H-07, 4.6.2 5단계·4.0.0 노트 인용 (검사기, 07·09 문서, T02·F07, 위 A1 정정) |
| IR-15 | `#/file/` 링크 깨짐 | 확정 | 파일 보기 화면(#file--…) + 라이선스 원문 내장 (tools/build.py, web/app.js) |
| IR-16 | 소규모 문서 오류 | 확정 | 09 블록 순서 표 근거 분리·7-2-3 문구 충돌 주(4.0.0 노트 "7 – 2/2 – 3" 표기), 10 Phase Invert = Advanced Block Edit 페이지 5.1.0~, E08 AUX는 Main 노브 무관 → 휴대폰 볼륨 낮게, 빠른 설정 "Rig 넘기기"(Stomp/Rig/Setlist 모드별), A01 PIN은 Authorize with PIN On일 때만, 06 공지 ④ 단계 [공식]·"본체 대응 완료"는 [추론]·G10T 연결 전 업데이트, 웹 "B 미설정" 문구, MOTP 역할 "6번 현 C 튜닝" |
| IR-17 | 웹 버그 | 확정 | BPM Rig별 저장, 연습 모드에 스위치 방식 = Global Settings 표시, "08·06 문서" 두 링크, data-cat 이스케이프, Off Delay 타이머가 다른 Rig 화면을 다시 그리던 문제 |
| IR-18 | 정리 누락 | 확정 | tests/results/latest.txt 재생성, 21 문서 오프라인 표현(Claude 앱 동작은 미확인), 바뀐 문서 머리 버전, Rig 비교의 잘린 JSON → 읽기 쉬운 한 줄 |

- 검토 중 작성자가 추가로 확인한 것: 4.0.0 노트가 7-2-3을 "7 – 2/2 – 3"으로 표기 → 09 문서 2 + 2 해석의 근거 보강, 노트의 "two-slot" 문구와 충돌은 그대로 기록
- 반영 후 재검증: 별도 검증 에이전트를 시작했으나 사용자 요청("검증은 나중에")으로 중단 — 재검증 결과 없음, 다음 버전에서 진행

### 새 파일·도구

| 파일 | 내용 |
|---|---|
| 09·12·13·21 문서 | 신호 체인, 앰프·캐비닛 DB(생성), 범용 Rig·레시피 40종, 모바일 운용 |
| data/songs·presets·checks·troubles·tutorials·param_glossary·tones.json | 단일 데이터 원천 |
| rigs/CORE-ALT-LITE·CORE-ALT-LITE-6 | 범용 경량 Rig (rig 설계 v0.1.0) |
| rigs/*.rigdesign.json | schema rigdesign/0.3, 기존 8개는 설계 v0.2.0 (footswitch·savedScene·role·settings·presets 정리) |
| tools/build.py 0.3.0 | 단일 빌드·교차 검사·`--check` |
| tools/validate_rigdesign.py 0.3.0 | 재작성 (오류 코드·단계 판정, 엄격 JSON, 증거·변형·최소 펌웨어 I-FW) |
| tools/build_models.py 0.1.1 | 90 ACM 900 분류 정정, 펌웨어별 추가 모델 표(FW_ADDED) |
| tests/ | run_tests.py(T1~T8), test_web.py(Chromium 158·WebKit 26.6, W1~W11), make_fixtures.py·fixtures 65개, results/latest.txt·repro_v020.txt (v0.3.1에서 fixture 생성기는 run_tests.py로, repro 원문은 이 문서로 합침) |
| web/app.js · template.html | 웹 매뉴얼 전면 개편 (홈·배우기·Rig·진단·찾기) |

### 시험 결과 (원문: tests/results/latest.txt)

- `python3 tests/run_tests.py` → 87개 검사 87 통과 (T1 Rig 10개 ERROR 0, T2 오류 fixture 49, T3 경고 10, T4 정상 6, T5 외부 검토 반례 14, T6 build --check, T7 브라우저 3,120개 확인 Chromium 158·WebKit 26.6 각 1,560, T8 교차 검사 반례 5)
- 마지막 전체 시험 뒤에 바뀐 것: 25·26 문서의 재검증 중단 문구만 (코드·데이터 동일), 다시 생성 후 `build.py --check` stale 0
- 범위: 정적·문서·브라우저 시험만 — 사용자 장비 실기 검증 0건 (HARDWARE VERIFIED 0)

### 하드웨어 시험 요청 (사용자)

- 우선: H-26(THR 하부 원형 표식) → H-22(THR 버전 확인) → H-01(펌웨어 기록) → H-25(헤드폰 3.5 mm) → H-04(E01~E16) → H-07(Switch-Doubling) → H-24(CORE-ALT-LITE) → H-20(웹 매뉴얼 iPhone Safari)
- 결과는 웹 진단 탭에 기록 → 복사해서 Claude 대화에 붙여 넣기 (Claude 앱에서 연 경우 계정 저장소 기록을 Claude가 직접 읽을 수도 있음)

### R10~R13 재현 기록 (v0.2.0 검사기 실행 원문 — v0.3.1에서 tests/results/repro_v020.txt를 이 문서로 옮김)

```
R10a num param "999"                       exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R10b num param null                        exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R10c option param 123                      exit=1 errors=1 - ERROR: slot 9 Eleven Reverb: Mode=123 out of range 0..24
R10d num param true                        exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R11a slot 99 consistent                    exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R11b mic = amp model                       exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12a control typo                          exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12b extra scene key                       exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12c Fixed bpm -10                         exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12d Fixed bpm true                        exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12e manual state missing                  exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12f split path, no Path Switch in scenes  exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R12g path value typo                       exit=0 errors=0 -> NOT DETECTED (bug reproduced)
R13 all rigs: exit=0, WARN lines=4, status lines: ['STATIC VERIFIED (names/ranges/scenes/expression)']
```

## v0.2.0 — 2026-11-28 (사용자 요청 기능 추가)

### 사용자 요청

- 밴드 역할 = 메인·리드 기타 → 00 장비 표에 역할 행, 19 YOU·annie. 파트 메모, 23 연습 체계 전제
- Lemon 현악 파트도 맡을 수 있게 → LEMON·LEMON-DT를 14블록·Scene 6개로 확장
  - 추가 블록: Hybrid Synth(현악 패드, 슬롯 4), Autoswell(바이올린 선율, 슬롯 5), Eleven Reverb(현악 홀, 슬롯 13) → 이후 슬롯 번호 이동
  - Bank B: B1 STR-LINE, B2 STR-PAD, B3 GTR-CLEAN(A1과 같음, Bank 전환 없이 기타로 복귀)
  - 19 문서 1.5 현악 파트 절(근거·연주법·한계), 검증 S-10·S-11·H-21
- "다음 진행" → v0.1.0 끝에 예고한 다음 단계 수행 (아래)
- GitHub: 기존 저장소 investing이 공개(public) 상태임을 확인 → 이름 변경 + 비공개 전환 권장, 업로드는 사용자 확인 후

### 새 문서·설계

| 파일 | 내용 |
|---|---|
| 11_EFFECTS_ENCYCLOPEDIA.md | 이펙트 119개: 공식 이름·Inspired by, 커뮤니티 파라미터, 쓰는 Rig, 사용 메모 — `tools/make_effects_doc.py`로 생성 |
| 18_NAM_CLONE_IR.md | NAM·Clone·SuperClone·IR·C-Verb 운용, 곡별 NAM 후보, 파일 관리, 검증 N-01~N-05 |
| 20_MAP_OF_THE_PROBLEMATIQUE.md + rigs/MOTP | 녹음·라이브 방식 근거, 재현 전략 2가지(Hybrid Synth 아르페지에이터 / Kill Seq 옥타브 토글), Rig 12블록·Scene 4개, 튜닝 선택, 검증 M-01~M-05 |
| 23_PRACTICE_SYSTEM.md | 연습 도구, 하루 루틴, 곡별 기술 연습, 음색 설계 학습 7단계, 기록 서식 |
| 24_TROUBLESHOOTING.md | 증상 → 먼저 볼 것 → 해결 표 4개 분야 |
| 17 문서 5장 | 외장 MIDI 컨트롤러 조사: 지금은 불필요, 필요 시 Morningstar MC3(3.5 mm TRS 직결), 6스위치는 MC6 MkII, 외장 익스프레션 대안 |
| web/ | 휴대폰 매뉴얼: 곡 선택 → Scene 스위치 → 켜지는 블록·시작값, 익스프레션, 체크리스트(브라우저 저장), 빠른 설정, 문제 해결 검색 — `tools/make_web_manual.py`로 생성 |

### 도구

| 도구 | 변경 |
|---|---|
| validate_rigdesign.py 0.2.0 | 공식 이름과 커뮤니티 카탈로그 이름이 다른 블록 8개 매핑(Hybrid Synth → Hybrid 등), 카탈로그가 없는 블록에 값이 있으면 경고 — 이전에는 Hybrid Synth 값이 검사되지 않고 지나감 |
| make_effects_doc.py 0.2.0 | 신규 |
| make_web_manual.py 0.2.0 | 신규 (rigs·문서 표에서 데이터 추출, 문자열은 모두 이스케이프) |

### 그 밖의 갱신

- 01: 출처 S46~S61 추가 (Lemon 2, Map of the Problematique 6, 컨트롤러 2)
- 00·README·25: 문서 상태, 폴더 구조, 생성 도구 사용법, 검증 상태(H-20·H-21 추가)
- 00 다음 단계: 09·12·13·21은 v0.3.0으로 이동 (원본 Rig 파일 분석·생성기와 함께)
- 08(백업 절차)·15(탭 템포·바로가기)·rigs/HYSTERIA.md(백업·CPU 표기): 검토 반영으로 함께 정정, 설계 파일 8개 앰프 블록에 시작값 메모 추가

### 검증

- 설계 파일 8개 정적 검사 통과 (경고: BPM 미입력 2, 카탈로그에 없는 파라미터 2)
- 일부러 틀린 사본: Hybrid Synth ArpRate·FiltAtt, Kill Seq ModPreset, Autoswell Attack 범위 오류를 모두 ERROR로 검출
- 웹 매뉴얼: 390 px·1280 px 화면 렌더링, 가로 스크롤 없음, 스크립트 오류 없음

### 독립 검토 (v0.2.0 변경분)

- 작성에 관여하지 않은 별도 검토 에이전트가 v0.2.0 신규·변경 파일을 원문·출처 웹페이지와 대조 → 14건
- 작성자가 매뉴얼·펌웨어 노트·출처 페이지를 다시 확인한 뒤 반영 (반려 0건)

| # | 등급 | 지적 | 판정 (원문 재확인) | 반영 |
|---|---|---|---|---|
| 1 | 중간 | 웹 매뉴얼이 25 문서 수정 전 데이터 (H-20·H-21 누락), 생성 도구가 글자 수를 바이트로 표시 | 확인 | 마지막 단계에서 다시 생성(체크 63개), 바이트 계산 수정 |
| 2 | 중간 | 곡별 Rig는 Rig Tempo Fixed라 탭 템포가 반영되지 않음, CC#64를 길게 누르기에 배치 | 확인 — 매뉴얼 4.6 "Fixed는 Hardware Assign 화면에서만 설정" | 17·15·24·웹 매뉴얼에 "탭은 Current Rig만", MC3 배치에서 CC#64 제거 |
| 3 | 중간 | MC3 연결을 단정, 따옴표 인용이 출처에 없음, 가격·재고 바뀜 | 확인 — 쇼핑몰 현재 US$170.10 예약 판매 | 연결은 [추론]·Type A는 실기 확인, 인용부호 제거, 가격에 확인 날짜, S60에 제조사 글 추가 |
| 4 | 중간 | Lemon 편곡 크레딧 과장(공동 편곡 → 편곡 협력), S46에 크레딧 없음, "공식 밴드 스코어" | 확인 | 19 표 수정, S46은 「ウェッ」만, S47 분류 [출판 악보] |
| 5 | 중간 | 18 문서가 권하는 IR 1024·NAM 블록 이름을 검사 도구가 오류 처리, 불리언 값 검사 없음 | 확인 | IR 이름 매핑, NAM·Graphic Bass EQ는 경고로 허용, 불리언 검사 추가 |
| 6 | 중간 | 25 문서 과장 (도구 버전 표기, "Off 확인", DOCUMENT VERIFIED 범위) | 확인 | 0.2.0 표기, "알림"으로 수정, 공식 기능·웹 출처 상태 분리 |
| 7 | 낮음 | NAM 자동 Lite·잔향 끊김의 출처 번호, IR 1024 대체 효과를 [공식]으로 표기 | 확인 — 매뉴얼 4.4.2·Tip | 18·24 출처를 S01로, 대체 효과는 [추론] |
| 8 | 낮음 | MotP 인용 귀속 과장 (첫 와미는 기사 서술, 탭핑 인용은 다른 곡, Rip It Up 내용) | 확인 — 출처 재열람 | 20 문서 행 분리·문구 정정, 23 연습을 "파워코드 + 옥타브 토글"로 |
| 9 | 낮음 | Sync "BPM"의 의미를 Rig Tempo 동기로 단정 | 확인 | [확인불가] 표기, 블록 BPM 값도 125, M-02에 Beat 시험 추가 |
| 10 | 낮음 | 웹 매뉴얼 내용 누락 (LEMON-DT 큐, annie. 역할, 고급 출력값·앰프 시작값) | 확인 | 큐·역할 보강, 칸에 고급 값 표시, 설계 파일 앰프 블록에 시작값 메모 |
| 11 | 낮음 | 오래된 Safari에서 선택 표시 사라짐, noscript 없음, 360 px 라벨 줄바꿈 | 확인 | color-mix 제거, noscript 추가, 라벨 한 줄 고정 — 360 px 8개 Rig 모두 잘림·가로 스크롤 없음 확인 |
| 12 | 낮음 | 보이싱 음 수 불일치, "드라이브 전체 복사"와 "폴더 전송 불가" 충돌 | 확인 — 매뉴얼 4.15.1 | 3~4음으로 통일, 08·18·HYSTERIA 백업을 파일 단위로 |
| 13 | 낮음 | README H-01~H-16·중복 행, 19 "v0.1.x", 01 "쓰인 곳" 누락 | 확인 | 모두 갱신 |
| 14 | 낮음 | "CPU 85 %" 출처 없음 | 확인 — 매뉴얼은 100 %에서 경고 | 프로젝트 안전 여유값 [추론]으로 표기 |

## v0.1.0 — 2026-11-28 (최초 결과물)

### 범위

- 사용자 조건 반영
  - 기타 사양 심층 분석 제외 → 02·03 미작성, 교체 판단 기준만 04 6장
  - PC·Wi-Fi는 필요 시 마련 → PC 필요 작업은 별도 표시 (22·06)
  - 곡: Lemon(米津玄師), YOU(LACUNA), annie.(wave to earth), Assassin·Hysteria(Muse)
  - GitHub는 필요 시 구축 → README 8장 운영안
- 작성 문서: README, 00, 01, 04, 05, 06, 07, 08, 10, 14, 15, 16, 17, 19, 22, 25, 26
- 데이터: 공식 모델 380개, 블록 파라미터 136개, MIDI CC 85개
- Rig 설계: LEMON·LEMON-DT·YOU·ANNIE·ASSASSIN·HYSTERIA·MASTER-D (rigdesign.json 7개, 익스프레션 할당 포함)
- 도구: validate_rigdesign.py, build_models.py, attach_params.py (모두 0.1.0)
- 이전 Hysteria 테스트 문서(10_MUSE_TONE_LIBRARY)는 rigs/HYSTERIA.md로 이관, 요약은 19

### 릴리스 전 자체 검증에서 고친 것

| 구분 | 내용 | 대상 |
|---|---|---|
| 오류 수정 | 점8분음표 지연 값을 `1/8D`로 적었으나 Tape Echo·BBD Delay의 옵션 표기는 `3/16` (Grain·Multi Delay는 `1/8D` — 블록마다 다름, 커뮤니티 카탈로그 기준) → 해당 블록 값 교체 | rigs/ YOU·ASSASSIN·MASTER-D, 14, 19 |
| 오류 수정 | Master Rig D 블록 수 "12블록" → "13블록 / 최대 14" | 14 |
| 근거 보강 | THR-II 펌웨어 1.45 추가 (iOS THR Remote 1.4.0 노트), iOS 앱 버전 이력 추가 | 06, 01 (S26·S27 신설) |
| 근거 수정 | "iPhone 앱으로 펌웨어 확인" → 앱 표시 여부 [확인불가], PC 앱에서 확인으로 변경 | 06, 00, README |
| 근거 격상 | "iPhone으로 펌웨어 업데이트 불가" [추론] → [공식] (iOS 노트에 Win/Mac 사용 명시) | 06 |
| 기능 보완 | 검사 도구: 인자 없이 실행 시 rigs/ 전체 검사, Windows용 와일드카드 직접 처리 | tools/validate_rigdesign.py |
| 재현성 | DB 생성 스크립트를 tools/로 이동, 재생성 결과가 배포본과 바이트 단위 동일함 확인 | tools/, data/ |
| 라이선스 | 커뮤니티 카탈로그(MIT) 라이선스 전문 동봉 | sources/ |
| 오류 수정 | Hysteria 문서의 Remote 메뉴 경로(HeadRush Remote는 Wi-Fi 아래가 아닌 별도 탭), General 항목 이름(Assign Looper/Tuner Footswitch) | rigs/HYSTERIA.md |
| 오류 수정 | "Advanced에서 B를 비워 두면 A 최대 고정을 피할 수 있다" → 피할 수 없음, 토 스위치를 밟지 않는 것이 유일한 방법 | 16 |

### 독립 검토

- 작성에 관여하지 않은 별도 검토 에이전트에 25 문서 검증 범위(공식 표기 대조, Scene 표 일치, 내부 모순, 출처 번호, 임의 명칭)를 맡김
- 결과와 반영 내역: 아래 표

| # | 등급 | 지적 | 판정 (원문 재확인) | 반영 |
|---|---|---|---|---|
| 1 | 높음 | THR 내부 신호 순서 오류 (게이트·모듈레이션 위치) | 확인 — 매뉴얼 19쪽 그림 직접 확인 | 05 흐름도 재작성, "게이트·모듈레이션은 캐비닛 뒤" 주의 추가, 25 상태 문구 |
| 2 | 높음 | LEMON 볼륨 페달 대상 Volume 블록 없음 | 확인 | Volume 블록(슬롯 8) 추가·슬롯 번호 이동, JSON에 익스프레션 할당 기록, 검사 도구가 대상 슬롯 확인 |
| 3 | 중간 | YOU·ANNIE 페달 힐 값 0 → 켜 둔 효과가 안 들림 | 확인 | 힐 = 블록 기본값(18·25), ANNIE는 Advanced로 변경, 검사 도구에 경고 추가 |
| 4 | 중간 | Global EQ "1/4" 출력만" 과장 | 확인 | 07: 1/4" 적용 [공식], 헤드폰 적용 [실기확인] |
| 5 | 중간 | FLAT 모드 대응은 매뉴얼 표로 확정 가능 | 확인 — 20쪽 표 | 05·HYSTERIA·25: Classic = 중립, Boutique = 저역 증가, Modern = 중역 감소 → 방식 C는 Classic FLAT |
| 6 | 중간 | Master Rig D 탭 템포 수단 없음 | 확인 | 14·15: 튜너 화면 FS2 탭, Metronome Global Tempo, CC#64, 곡별 Rig Fixed |
| 7 | 중간 | 방식 A에서 THR Auto Power Off 미언급 | 확인 | 05 방식 A 주의 + 해제 방법(USER MEMORY 1·2·4), 25 H-03 교체 |
| 8 | 중간 | HYSTERIA.md 9장이 05와 불일치 (5초, 방식 이름, FLAT 모드) | 확인 | 3초, 05 기준 방식 C, Classic FLAT, 이관 메모에 최신 설계와 차이 명시 |
| 9 | 낮음 | LED 색으로 Wireless 구분 불가 (충전 완료 시 빨강) | 확인 | 05: 배터리 잔량 표시(Wireless 전용)로 구분 |
| 10 | 낮음 | iPhone Safari Remote Editor와 7" 권장 충돌 | 확인 | 22·00: iPhone 사용 [실기확인], 기기 화면 입력이 기본, 25 H-18 |
| 11 | 낮음 | 15 드럼머신·루퍼 바로가기 불완전 | 확인 | 드럼머신 FS1 길게 → FS3 → FS2, 루퍼는 메뉴·Hold Functions·CC#91 |
| 12 | 낮음 | 볼륨 스웰에 튜너 자동 실행 경고 누락 | 부분 수용 — 매뉴얼에 "뮤트" 기재는 없음 | 16 #6·19 LEMON: Engage Tuner when Vol. is at 0% = Off 필수 (튜너 화면이 열려 스위치 기능이 바뀜) |
| 13 | 낮음 | 14 "페달 A·B 동시 불가" 과일반화 | 확인 | 14: 모드별(Classic·Auto-Engage / Advanced / 외장 페달)로 구분 |
| 14 | 낮음 | 19와 JSON 불일치 (ROOM-THR, A3 이름, tempo "ms", LEMON-DT 파일 없음) | 확인 | 19 표 수정, HYSTERIA tempo = Fixed 94, rigs/LEMON-DT.rigdesign.json 추가 |
| 15 | 낮음 | 01 등록부: 미인용 3건, 분류 불일치 | 확인 | S08·S10·S34 "참고(본문 미인용)", S32·S33·S35는 04와 같게 [제3자], 22의 S14는 [커뮤니티] |
| 16 | 낮음 | S07·DB 출처가 FAQ를 과장 ("모델 동일") | 확인 — FAQ 재확인 | 01·data 출처 문구 수정(스크립트로 재생성), 07 충돌표에 보컬 FX 불일치 추가 |
| 17 | 낮음 | Cloud 경로에 NAM 누락 | 확인 — 5.1.0 노트 | 22 경로표·의존성, 07 Cloud 행, 08 백업 문구 |
| 18 | 낮음 | Band2 "Peak" 선택·Amp "Gain" 키 불일치 | 확인 | 10·19: Band2 Peak 고정, 16: GainA·GainB [실기확인] |
| 19 | 낮음 | Cloud 진입 경로 두 가지 | 부분 수용 — 매뉴얼 4.17 본문이 실제로 "Browser icon" 표기 | 07: "메뉴 > HeadRush Cloud" + 본문 표기 병기, File Browser(Browse)와 구분 주의 |
| 20 | 낮음 | Setlist 빈 칸을 튜닝 표시로 쓰는 것을 [공식]으로 표기 | 확인 | 19: [실기확인]으로 변경, 25 H-17 |
| 21 | 낮음 | 25 섹션 수 대조 누락 (DYNAMICS/EQ) | 확인 | 25: 제목 (10)·실제 9개·목차 EQ (9), IR 300개 설명 |
| 22 | 낮음 | 08 USB 업데이트 기기 쪽 단계 누락 | 확인 — 5.2.0 노트 3~4단계 | 08: Firmware Update → YES → 재시작 "Update" 표시 → 업데이터 실행 |

- 22건 모두 원문으로 재확인, 반려 0건 (부분 수용 2건: 12·19)
- 이번 수정은 사용자에게 전달하기 전이라 버전을 올리지 않고 v0.1.0에 포함
