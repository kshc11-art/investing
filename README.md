# flexprime-rig-system v0.30.0

Cort MBC-1 + HeadRush Flex Prime + Yamaha THR-II 조합을 위한 음색·Rig 운용 체계

- 상태: **v0.30.0** (완성본 아님, 사용자 실기 확인: 웹이 만든 .rig를 Dropbox로 기기에서 불러옴, 폰 리모컨이 아이폰에서 뜨고 기기를 읽음, 쓰기는 사용자 "잘된다"로 항목별 확인 전) · 변경 내역 26 문서
- **휴대폰 매뉴얼 바로 열기: https://kshc11-art.github.io/investing/** (GitHub Pages, main 브랜치 기준 · 21 문서 1장)
- 도구 StemSplitter v0.4.0 (앱 버전은 그대로): 기타가 `06_other`로 빠지는 곡 보완(OTHER_AS_GUITAR), 셀 ⑤ 채보 검사: 채보를 원곡과 음 하나씩 대조해 의심 음·코드·운지 제안 (26 문서)
- v0.30.0: 리모컨이 보낸 것과 저장 안 한 것을 말함, 낡은 값과 다른 Scene에 안 보냄, 멈춘 복사는 이어서·지금대로, 블록 화면에서 Scene별 켬·끔, 음량 맞추기 결과 줄, 기기 확인을 한 줄에 한 동작으로, 처음 온 사람의 홈과 찾기 순서 · 1.0.0까지의 계획은 21 문서 6.4장 · 폰에서 Userscripts 업데이트 확인 필요
- v0.29.0: 디자인·문구 다듬기 (Impeccable·unslop 점검)와 GPT 검토 v0.10.0 반영: 리모컨 안내를 카드로, Scene 복사·자리 바꾸기는 묻는 사이 기기가 바뀌면 멈춤, Scene 창 줄이기와 이동 단추, 찾기는 누른 줄로 돌아옴 · 폰에서 Userscripts 업데이트 확인 필요
- v0.28.0: 매뉴얼 탭 구조 개편: 하단 탭이 홈 · 배우기 · 설계 · 연습 · 기기 (주소 그대로) · 홈 맨 위에 '기기 조작 열기'와 '최근 설계 이어서' · 리모컨 안내를 절 화면으로 나누고 검색이 그 절로 감 · 리모컨 Scene 창이 복사·자리 바꾸기 중 두 Scene과 적용 범위를 맨 위에 보여 줌 · 폰에서 Userscripts 업데이트 확인 필요
- v0.27.2: GPT 검토 v0.9.0 반영: 하나 더는 Scene 쓰기마다 두 칸·Scene 구성을 확인하고 멈춘 뒤 보낸 것·안 보낸 것을 알림 · 사이에 넣기 표식이 있을 때 저장 물음 뒤 배치를 다시 봄 · Rig 불러오기 물음 뒤 지금 Rig의 ID 확인 · 검색이 곡 이름 표기·볼륨페달·블록 복사를 알아들음 · 폰에서 Userscripts 업데이트 확인 필요
- v0.27.1: GPT 검토 v0.7.0 반영: 리모컨을 닫은 뒤 쓰기 0 · 화면을 못 읽으면 '변경 여부 미확인'으로 저장 멈춤 · 하나 더는 단계마다 되읽어 대조 · Rig ID 검사 · 사이에 넣기 실패 표식 · 가로 연주 배치 · 창 Esc·포커스 · 검색 증상어 · 폰에서 Userscripts 업데이트 확인 필요
- v0.27.0: **리모컨 편집 탭 다시 짓기**: 체인 보기 (신호 순서대로 위에서 아래로, 켜짐/꺼짐·Scene별 상태) · 블록 화면 노브 쪽 (모델, 한 쪽에 노브 6개) · 블록 사이에 넣기·같은 블록 하나 더 (편집 탭 아래 확인 전 기능, 실기 H-43 전) · 메뉴 단추를 없애고 항목을 탭으로 · Rig 불러오기 다듬기 · 폰에서 Userscripts 업데이트 확인 필요
- v0.26.0: **리모컨 = 실제 기기 앱** (사용자 결정 범위 C): 아래 탭 연주 · 편집 · Rig · 기기 · 리모컨 연주 탭 Scene 부르기 (곡 Rig에서도) · Rig 탭 불러오기 (확인 전 기능) · 기기 API 확인 (읽기만, 보고서 복사) · Safari로 열기 고침 (x-safari-https로 매뉴얼을 거쳐 기기 주소로) · 폰에서 Userscripts 업데이트 확인 필요
- v0.25.2: GPT 검토 v0.6.0 반영: 멈춘 자리 바꾸기는 이어서·처음대로 전에 칸·프리셋을 다시 견줌, 미결 중 새 자리 바꾸기·옮기기는 막음, 리모컨을 닫았다 열어도 미결 표식이 남음, Scene 음량은 보내기 전에 앰프·Cab 자리를 다시 셈 · 가상 기기 저장 실패 알림·깨진 저장 자료 · 같은 설정 두 번·악보 파트 이름·약한 음 시작 표시 · 검색이 증상 문장을 알아들음 · 폰에서 Userscripts 업데이트 확인 필요
- v0.25.1: GPT 검토 v0.5.0 반영: 리모컨 Scene 쓰기·자리 바꾸기·블록 옮기기가 대조 안 되면 첫 저장을 한 번 멈춤, 멈춘 자리 바꾸기는 다시 읽어도 남음 (이어서·처음대로·지금대로), Scene 음량은 보내기 전에 기기 값 대조 · 검색 '리모컨 안됨'·'404' → 리모컨 · 가상 기기의 깨진 저장 자료 · 악보 파트·마디 시각·AI 설계 io·같은 설정 두 번 검사 · 폰에서 Userscripts 업데이트 확인 필요
- v0.25.0: **리모컨 새 화면** (컨셉 '샴페인 패널'): 블록 × Scene 표에서 누르면 켬·끔·앰프 A/B, 모든 Scene 맞추기, Scene 복사·자리 바꾸기, **Scene 음량 ±1 dB** (YOU A3 = 8번 Graphic EQ Gain), 블록 옮기기 (메뉴의 확인 전 기능) · 저장 확인 강화 · GPT 검토 v0.4.0 반영 (`.claude/GPT_REVIEW.md`) · 폰에서 Userscripts 업데이트 확인 필요
- v0.24.1: 앱 안 Safari 창에서 리모컨이 안 뜨던 것 (Userscripts는 Safari에서만): Safari로 열기·주소 복사·나침반 안내 · GPT 검토 v0.3.0 반례 14개 고침 (리모컨 같은 이름 다른 Rig·읽기 실패·늦은 되읽기·실패한 쓰기 뒤 저장·저장 확인, AI 설계 형식, 악보 본문·마디 시각·마디 범위, 유지(-) 블록 후보) · 폰에서 Userscripts 업데이트 확인 필요
- v0.24.0: **첫 화면 재구성** (사용자: "뭐가 실제고 뭐가 매뉴얼인지 헷갈림"): 맨 위 실제 기기 카드(리모컨 열기·설정 방법, 이 앱은 기기를 읽지 못함), 작업 단추 6개(톤 만들기·연습·레슨·합주 준비·가상 기기·문제 해결), 새 **톤 만들기** 화면(앱에서 설계 / 기기에 반영), 하단 탭 홈·레슨·가상 기기·톤·Rig·문제 해결, 화면 위 출처 한 줄, 머리 칩 기기 확인 N/M (21 문서 6장)
- v0.23.2: GPT v0.23.1 검토(v0.2.0) 반영 · 합주 문제: 연주 안내의 스위치 설정은 홈 장비 상태에서 고른 내 기기 설정(미확인이면 Rig 설계값, 가상 기기 설정은 가상 기기만) · YOU 리드 음량 목표 +5 → +3 dB · 볼륨 페달 힐 0 → 40 %(YOU·ANNIE·LEMON·LEMON-DT, 무음은 기기 볼륨·튜너·기타 볼륨) · 리모컨 기다리는 값은 넣은 Rig에만 · AI 설계 Scene 제어 블록 `-` 오류 · 채보 BPM·박자·튜닝 형식 · 기능 점검표(data/features.json → 25 문서 5장)
- v0.23.1: GPT v0.23.0 검토 반영: 리모컨 쓰기 바로 앞 Rig 확인·읽기 실패 시 멈춤·저장 전 모든 쓰기 기다림, 원곡 비교 정렬 점수·비교 구간·귀로 확인 전 보정 파일 없음·좌우 상쇄, AI 설계 엄격 검사, 채보 가져오기 검사·이스케이프·두 보표 악보, '가상 기기에서 열기' · 반영하지 않은 제안과 이유는 26 문서
- v0.23.0: 폰 리모컨 **Scene 줄**: Scene 단추 → 그 Scene 표(블록마다 켬·끔·그대로, 앰프 A/B, 불러올 프리셋) · TST 복사본에서 바꾸고 부르기로 듣기 · 기기 API의 Scene 키는 공개 문서 기준이라 실기 확인 H-41 · Scene마다 다른 값은 같은 블록 하나 더 (자동화는 H-41 뒤)
- v0.22.1: 병합본 검토: 원곡과 비교가 앰프 더블링 B쪽 값을 씀 (YOU A2 DRIVE) · 없어진 YOU B1 문구 정리
- v0.22.0: 폰 리모컨 **새 이름으로 저장** (TST Rig를 새 TST 이름으로 남김, 이름 입력) · 복사본 만들기도 이름 입력 · 저장은 열린 TST Rig에 덮어씀(실기 확인)
- v0.21.7: ANNIE에 볼륨 페달(A), 옥타브 뺌, 비브라토는 벌스에만, 간주·아웃트로 음량 +1 dB 블록 (GPT ANNIE v0.2.0 검토 반영) · 흔들림 수치를 위아래 합으로 통일
- v0.21.6: YOU를 Bank A 스위치 3개로 (간주 앞 클린 → 간주 뒤 드라이브 → 솔로, 분리 음원으로 간주를 반으로 나눠 잼)
- v0.21.5: GPT .rig 검토 반영: .rig가 Scene별 앰프 A/B를 적음(선택지 이름은 추정), ANNIE 후렴·아웃트로에 드라이브(벌스는 깨끗하게)·컴프·테이프 흔들림 줄임, LEMON 모노 출력 주의 · 반영하지 않은 지적과 이유는 26 문서
- v0.21.4: 이미 Scene인 스위치의 Scene 단추를 다시 누르면 Scene이 지워짐(사용자 실기) → 고칠 때는 Edit만 (튜토리얼 F07·기기로 보내기·H-40)
- v0.21.3: YOU 드라이브를 앰프로: Scene마다 앰프 A(클린)·B(82 LEAD 800 드라이브)를 고르고 솔로는 부스트를 더함, 페달 A = 볼륨·B = 엔딩 공간 (기기 Scene Editor에서 Doubling A/B 지정)
- v0.21.2: YOU 솔로를 RAT 계열 Black Death로 강하게, 후렴·간주 크런치(Palace OD Drive 50, 간주에서도 켬) (사용자 기기 청취)
- v0.21.1: YOU·ANNIE를 원곡 분리 음원 측정으로 보정: Scene별 목표 음색(웹 원곡과 비교의 곡 목표값), 목표 음량(YOU A2 +2·A3 +5 → v0.23.2 +3, ANNIE A2 +2·A3 +3 dB), YOU 고역을 줄임(Treble 45·마이크 축 밖), ANNIE 로파이 고역 차단·비브라토 3.2 Hz, annie. 구간·화음을 분리 음원으로 다시 (인트로는 피아노만) (19 문서 2.5·3.6)
- v0.21.0: **원곡 음원 기반 Rig 보정** (Rig › 점검 › 원곡과 비교): 어택·감쇠·잔향·첫 타격·음량 흔들림·좌우 폭까지 비교, 두 파일 시차 자동 맞춤, Scene에 맞춘 파라미터 후보(다른 Scene에도 걸리는지 표시) → 일부 보정 JSON(rigpatch/0.1)·시험용 TST-이름.rig, 원곡 파일 없이 곡 목표값과 비교 (10 문서 3.5, 22 문서 6장) · LEMON을 두 기타 편곡의 리드 파트로 다시 설계: Bank A만 A1 ARP·A2 LEAD·A3 SOLO, 현악 패드·오토스웰 뺌, Eb 튜닝 권장 (19 문서 1장)
- v0.20.2: 폰 리모컨 첫 실기 반영: 설정 화면을 Safari ≡ 메뉴로, SltPhase 등 블록 공통 키를 판 아래 '블록 공통'으로, 모의 기기 `/api/v1` 404
- v0.20.1: 폰 리모컨 다듬기 (병합 전 검토의 작은 지적 11건): 기기가 거절한 값은 기기 값으로 되돌림, 저장은 보내는 중인 값 뒤에, 블록 목록을 못 읽으면 칸을 번호로, 범위 밖 숫자 알림, 편집기 단축키 막음 · 설정 화면에 IP 주소·리모컨 단추 안내 · AI 톤의 B쪽 Gain 시험
- v0.20.0: **폰 리모컨** (Rig 목록 › 폰 리모컨): 아이폰 Safari에서 기기 주소(`headrushflexprime.local/api/v1`)를 열면 뜨는 리모컨 · 블록 켜기/끄기, 값 조정(슬라이더·한 단계·숫자), 빈 칸에 블록 넣기·빼기, 모델 바꾸기 · 곡 Rig는 읽기만, 복사본(TST-이름)에서 바꾸고 저장 · 설정은 사파리 확장 Userscripts 한 번 (점검 책갈피는 은퇴, 22 문서 3.2장 · 첫 실기 H-16)
- v0.19.0: **원곡과 비교**(Rig › 점검: 원곡 기타 파일과 내 녹음의 주파수 차이 → 끝 EQ 시작값, 10 문서 3.5) · Lemon은 표준 튜닝 LEMON으로 (LEMON-DT는 벌스·후렴까지 신스처럼 들린다는 기기 청취) · 저장이 막힌 브라우저에서 탭 연습 오류 수정, 시험에 Safari 조건 · 디자인 스킬 폴더(2,474개)를 저장소에서 뺌 (21 문서 7장에 설치 방법)
- v0.18.0: **웹이 만든 .rig가 기기에서 열림** (사용자, Dropbox · LEMON-DT의 Drop Tune 확인) → 웹 안내를 '기기에서 열림 확인'으로, 남은 것은 값·Scene 대조 · Lemon 현악 패드(B2)는 앰프·캐비넷을 거치지 않게 (19 문서 1.5) · 앰프 Gain이 파일에서 빠져 있던 것(YOU 클린·리드가 비슷하다는 보고의 원인으로 추정) → `GainA`로 넣음 [추론], v0.18.0 전에 저장한 .rig는 다시 저장 (22 문서 2.2장) · Wi-Fi 리모컨은 순서가 어려워 미룸
- v0.17.1: 점검 보강 (리모컨 설계 22 문서 3.2장의 첫 작업): 판보다 먼저 열린 WebSocket도 기록, 판 머리 '다음: … 완료'로 공식 편집기에서 8단계(블록 추가·모델 바꾸기·빼기·켜기/끄기·노브·TST-PROBE 저장 두 번·Rig 불러오기)를 하며 요청에 단계 이름, `/api/v1` 가벼운 페이지에서 한 번 더
- v0.17.0: **Wi-Fi 점검 책갈피** (Rig 목록 › Wi-Fi 점검): 공식 편집기(headrushflexprime.local) 위에 판을 띄워 기기 API·인증 방식·느린 곳을 읽기만 → 결과를 대화에 붙이면 다음 단계에서 휴대폰용 리모컨 화면 (22 문서 3.1장)
- v0.16.0: **.rig 파일 저장**(Rig › 기기 입력표 › 파일로 보내기) + **AI 톤**(원하는 소리 → AI 요청문 복사 → 답 붙여넣기 → 검사 → .rig 저장 → 아이폰 Dropbox → 기기 Load), 기기에서 열리는지는 TST-RT-01·02 전 (22 문서 2.2장)
- v0.15.8: Rig 파일(.rig) 형식 풀림: HeadRush Prime 공개 Rig 2개로 확인한 결과 평문 JSON·화면 값 그대로·Scene 압축 블록, 기기 시험 TST-RT-01 뒤 생성기 (22 문서 2.1장)
- v0.15.7: 외부 검토 보고서 v0.2.0 검증·수정(탭 연습 뒤로 가기 정지, 마지막 고른 파일 우선, zip 한 번에 저장, 다음 곡 박자, 닫히는 시트 초점, 내보내기 형식별 범위, 화면 읽기 이름, 검색 바로 가기) (26 문서)
- v0.15.6: 외부 검토 보고서 검증·수정(연주 화면 스위치 설명, 시트 키보드 초점, 채보 오류 안내·zip 순서, 짧은 음원 반복, 검색 말 바꿈, 감7화음, 두 손가락 확대 선택) (26 문서)
- v0.15.5: Motion 애니메이션(화면 이동·시트 스프링·탭 칸·Tone Lab 블록 이동), vercel agent-skills 9개 (26 문서)
- v0.15.4: 연주 화면 코드 줄 뺌, 탭 커서가 음표 사이 빈 박자에서도 이어서 움직임 (26 문서)
- v0.15.3: 이음줄 첫 음이 무음이던 문제 수정, 글줄 검토(목록 설명색·코드 줄 ♭·최소 14px·넓은 화면 줄 폭) (26 문서)
- v0.15.2: 앱처럼 고정된 화면(확대·밀림 없음, 글자 크기 설정), 긴 화면을 탭·접기로 정리, 경로·위치 그림, 채보 표기(팜 뮤트·렛 링·피킹 방향)와 JSON·악보 불일치 알림 (26 문서)
- v0.15.1: 전체 디자인 점검(색 상자 글자 대비·작은 글자·제목 단계) · 리듬 스트로크 화면(패턴 7개, 다운·업·뮤트·헛손질, 재생) (26 문서)
- v0.15.0: 지판·이론: 스케일 10종·코드 11종을 지판에, 음정·음 이름, 튜닝 4가지, 7음 코드, 코드 기본 운지 두 가지, 코드 위 스케일, 듣기 (21 문서 7장)
- v0.14.0: Tone Lab: 블록을 골라 순서·직렬·병렬로 잇고 바로 듣기, 내 기타 파일, 음량 맞춤, 주파수 분석, 예시 체인 7개, Flex Prime 경로·블록 예 (21 문서 7장)
- v0.13.1: 채보 검토 코드 검토 9건 반영(고친 채보에 이전 결정이 남던 문제, alphaTab 색 위치 등, 26 문서)
- v0.13.0: 채보 검토: StemSplitter 검사 결과(`*_checked.json`)를 탭 연습에 넣으면 의심 음 색 표시, 검토 목록(제안 음·운지·근거), 채보 맞음·고칠 것·보류 결정 저장과 내보내기 (21 문서 5.3)
- v0.12.0: 이펙터 시연 카드마다 원리 그림(딜레이 박자 환산, 주파수 곡선, 클리핑 곡선, 컴프 곡선, LFO, 잔향 감쇠 등), 슬라이더를 따라 바뀜 (26 문서)
- v0.11.0: 탭 연습에 Scene·풋스위치 안내 줄, A-B 반복, 파형 타임라인(구간·재검토 마디·반복 표시, 눌러서 이동) (21 문서 5.3)
- v0.10.2: 외부 검토 C01~C10 확인·수정(악보 파일 정합성, 반복 중 이동, 마디별 시각 입력, 채보 검사, 저장 실패 안내, 튜닝), 설정에 '채보 바꾸기' (26 문서)
- v0.10.1: 아이폰 소리·재생 감사: 멈춘 오디오 장치(interrupted) 재시작, 무음 스위치 대비, 음원 구간 재생 위치, 시작 전 한 마디 고침 (26 문서)
- v0.10.0: 이펙터 학습 18종류(원리·노브·조합·Flex Prime 적용·순서·직렬과 병렬) + 휴대폰 합성 시연음, 모델 67개 원본 장비 카드 (11 문서, 21 문서 6장)
- v0.9.0: 탭 연습 악보를 alphaTab으로(채보 zip의 MusicXML, 리듬·벤딩·슬라이드 표시), 오선보는 기본 끔·설정에서 켬 (21 문서 5.3)
- v0.8.0: Rig 하위 탭 8개 → 5개(Scene·블록·구간·페달·음량·점검), 음색 레시피 분류 단추와 신호 순서 한 줄, 아이패드 가로에서 두 열 배치 (21 문서 6·7장)
- v0.7.0: 줄글 정리. 실기 체크 66개 짧은 제목, Rig 블록 탭 값 목록(이름·값·뜻 한 줄씩), 홈 장비 상태 접기, 기기 입력표 목록·파일 전송 설명 접기 (21 문서 7장)
- v0.6.2: 문장 속 줄표(—)를 콜론·쉼표로 정리(앱·데이터·문서 885곳), E11 체크 이름의 별표 표시 오류 수정
- v0.6.1: 탭 연습 다듬기, 시작 전 한 마디, 흔들림 없는 박자, 아이폰 무음 모드에서도 소리(iOS 17+), 화면 꺼짐 방지, 페이지 넘김 페달로 구간 이동
- v0.6.0: 탭 연습 화면, 채보 zip·음원을 휴대폰에서 바로 넣으면 탭이 소리에 맞춰 넘어감(구간 반복·속도·리드/리듬), 레슨 > 고급 '소리·파일': Practice Tool 풋스위치 6뱅크·NAM(TONE3000)·Clone(컴퓨터 ReValver 필요)·IR·USB 전송·녹음 (21 문서 5.3, 23 문서 1장)
- v0.5.6: YOU 구간·코드·템포를 사용자 채보(Lacuna_YOU_full v0.1.9, 110 BPM·96마디)로 다시 구성, 인트로 없이 벌스부터, 간주 16마디·솔로 8마디·훅 18마디 (19 문서 2장)
- v0.5.5: 연습곡 정확도 1차, Lemon 구간 순서·코드 바로잡음(간주는 후렴 1 뒤, 인트로·엔딩 없음), annie.·YOU·Muse 보강 (19 문서, 01 S105~S108) · 튜토리얼 단계 상자 제거, 근거 꼬리표 작게, Rig 머리 한 줄
- v0.5.4: 튜토리얼 화면 다시 구성, 무엇·왜 이름표 대신 문장, 메뉴 경로 상자, 단계별 ✓ 확인·'안 될 때' 접기·완료 분할 단추, 조작 그림에 이름표와 '누를 곳' 글자, 엔코더 ‹ Enter ›
- v0.5.3: GitHub Pages 바로 열기, 기기 화면 CPU·STEREO? 제거, 튜토리얼 조작 그림 전체 폭·빈 '성공/안 되면' 숨김, 구간 출처 접기, 분할 단추 스냅
- v0.5.2: 후속 정리, 연주 화면 비율(화면 높이 기준)·가로 두 열·실기 화면식 풋스위치 줄, 하단 탭 막대·상단 막대 정리, 세로 익스프레션 페달, 엔코더 PUSH 글자 제거 (21 문서 7장)
- v0.5.1: 실제 Flex Prime 외관(리뷰 사진·매뉴얼 화면) 기준 재디자인, 따뜻한 검정 + 샴페인 골드 강조색(청록 폐기), 크롬 육각 풋스위치, 샴페인 줄무늬 LED 띠, 샴페인 노브 캡 (07 문서 6.5, 21 문서 7장)
- v0.5.0 (병행): 음원 분리 도구 `tools/StemSplitter.ipynb` · Colab 무료 GPU · 기타 뺀 반주·현악·피아노 등 트랙 → Practice Tool 연습 곡 (23 문서 1.1)
- v0.5.0: 디자인 시스템 정리, 설치한 디자인 규칙(design-taste-frontend·Stageshow, `.agents/skills/`) 중 앱에 맞는 것만: 청록 강조색 하나, 보라 제거, 글자 대비, 크기 단계, 단추 한 쌍, 누름·떠오름 움직임 (21 문서 7장)
- v0.4.2: 화면 재설계, 실기 사진 기준 가상 기기(페달 그림·케이블·IN/OUT/MIX·파란 ON·Rig 색 풋스위치 칸·금속 본체·LED 띠), 어두운 무대 팔레트, 한쪽 색 선 상자 제거, 명사형·한 줄 문구 (21 문서 8.0)
- v0.4.1: GPT 심층 검토(C01~C24·D01~D08) 반영, 기록 삭제·동시 기록·초기화 복원, 가상 기기 초기값·저장·페달·스테레오·출력 판정 수정, 화면 개편(유리 효과 폐기 → 평평한 작업면, 목적별 홈, 기기 보기 3종 기기 전체·화면 확대·신호 흐름, 실습 스포트라이트, 풋스위치·TAIL 시간축, MIDI 실험, 매뉴얼 지도), 디자인 방향은 사용자 확인 대기
- v0.4.0: 웹 매뉴얼에 **가상 Flex Prime**(가상 기기 화면), 화면·풋스위치·페달·Hardware Assign·Scene·Bank·Rig가 한 상태로 움직이고, 동작마다 공식(S01 절)·설계·개념·실기 확인을 표시. 실습 15개·원리 실험 12개·연결 진단 (21 문서 8장)
- 휴대폰 매뉴얼: `web/index.html`, **연주 화면**(구간마다 누를 스위치·코드·연주법, 블루투스 페이지 페달), **기기 입력표**(옛 이름 "기기로 보내기": Dropbox 전송 준비·한 화면 입력표), 처음 사용 마법사·기능 튜토리얼·이펙터 사전·Scene 미리보기·연습(시뮬레이션)·6번 현 진단 기록·통합 검색 (21 문서)
- 기준: Flex Prime 펌웨어 5.2.0, THR-II 펌웨어 1.50
- 근거 표기·문서 상태 전체 목록: [00_MASTER_INDEX.md](00_MASTER_INDEX.md)

## 1. 이 저장소가 하는 일 / 하지 않는 일

| 함 | 하지 않음 |
|---|---|
| 공식 매뉴얼·펌웨어 노트를 근거로 기능·한계 정리 | 기기 메뉴·파라미터·MIDI 명령 추측 |
| 6번 줄 과출력·저역 부밍 원인 분리 실험 설계 | 실기 측정 없이 원인 단정 |
| 곡별 Rig **설계**(rigdesign.json) + 정적 검사 도구 + 웹에서 **.rig 저장**(v0.16.0, AI가 쓴 설계 포함) | 값을 대조하지 않은 .rig를 확인된 것처럼 표기 (v0.18.0: 불러오기·블록 순서·Scene 자리는 사용자 확인, 블록 값은 HARDWARE TEST REQUIRED) |
| 공식 모델 목록 DB 380개 + 커뮤니티 파라미터 범위 | 커뮤니티 값을 공식처럼 표기 |

## 2. 지금 할 일 (순서대로)

1. **장비 정보 확인** → 웹 매뉴얼 홈 또는 00 문서 1장 표
   - Flex Prime: Global Settings > Info의 펌웨어 버전
   - THR-II: 기종(05 문서 1.1), Wireless면 하부 원형 표식(06 문서 안전 공지), 펌웨어(확인 방법 미확인, 본체 TAP 누른 채 전원 ON 시도, 1세대 THR 방법 H-22. TAP + USER MEMORY 1 = 업데이트 모드, USER MEMORY 1+3+5 = 메모리 초기화이므로 누르지 않음. 업데이트만 PC)
2. **연결**: 05 문서 방식 A (Flex PHONES → THR AUX, NEXI 케이블), 웹 배우기 F01
   - THR은 약 20분 조작이 없으면 꺼짐 → USER MEMORY [1]·[2]·[4]를 동시에 길게 눌러 Auto Power Off 해제
3. **처음 사용 F01~F09** (웹 배우기): Global Settings → 튜닝 → 빈 Rig → 저장 → Scene 3개 → Setlist
4. **진단**: 웹 기기 > 문제 해결 결정 트리 → E01~E16 측정 기록 (04 문서), E11 헤드폰 비교는 Britz 3.5 mm 입력 확인 전 보류
5. **첫 Rig 입력**: 웹 Rig 화면 "기기 입력표"의 한 화면 표를 보며 기기에 직접 입력 (22 문서 P1): .rig 형식은 HeadRush Prime 공개 Rig로 풀림(22 문서 2.1장), v0.16.0부터 같은 화면 '파일로 보내기'에서 .rig 저장 → Dropbox 바로 전송(P2), v0.18.0에 기기에서 열림 확인 · 블록 값은 기기 화면에서 대조 (22 문서 2.2장·4.1)
   - 합주·공연: Rig 화면 "연주 시작": 구간 순서는 원곡을 들으며 "구간·딜레이"에서 고침
6. **실기 확인**: 25 문서 H-01~H-39 (X·S·N·M 항목 포함, 웹 기기 > 문제 해결 목록이 기준), 웹 기기 > 문제 해결에서 결과·측정값·환경·증거 기록 → JSON 내보내기
7. **넣은 Rig 값 대조** (v0.18.0: 웹 .rig가 기기에서 열려 TST-RT-01은 건너뜀): 블록 값·앰프·캐비넷 이름·같은 이름 덮어쓰기를 대화에 → 22 문서 4.1 · 한 변수씩 바꾼 USB 샘플 세트는 필요 없어짐

## 3. 문서 읽는 순서

| 목적 | 문서 |
|---|---|
| 아이폰으로 쓰는 법 | 21 → web/ |
| 소리 문제 해결 | 04 → 10 → 24 |
| 장비 연결·기능 | 05 → 07(12장 튜토리얼) → 08 (THR 펌웨어는 06) |
| 신호 체인·경로 | 09 |
| 앰프·캐비닛·이펙트 고르기 | 12 → 11 (웹 이펙터 사전) |
| 범용 Rig·음색 레시피 40종 | 13 → 14 (Master Rig D) |
| 곡 준비·연주 순서 | 19 (Hysteria는 5장) → rigs/ → 15 → 16 |
| Lemon 현악 | 19 문서 1.5 |
| Map of the Problematique | 20 |
| NAM·IR·Clone | 18 |
| MIDI·외장 컨트롤러 | 17 |
| 연습·음색 설계 학습 | 23 |
| 연습용 반주·현악 트랙 만들기 | 23 1.1 → tools/StemSplitter.ipynb (Colab) |
| Rig 파일 자동 생성 조사 | 22 |
| 검증 현황 | 25 → 26 |

## 4. 폴더 구조

```
00~26 *.md                      문서 (02·03 제외: 사용자 요청)
data/flexprime_models.json      공식 모델 380개 (이름·Inspired by·분류)
data/block_params_community.json 블록 136개 파라미터 키·범위 (커뮤니티, Core 기준)
data/midi_cc.json               MIDI CC 85개 (공식 매뉴얼)
data/songs.json                 곡 정보·Scene 음량 목표·큐·구간(perform)·세트리스트 (단일 원천)
data/presets.json               공통 블록 프리셋 (PRE-LOW·ROOM-THR·LEAD+3 …)
data/param_glossary.json        파라미터 뜻 + 이펙터 학습(lessons) + 원본 장비 카드(origins)
data/checks.json                체크 표 E·H·S·X·N·M 82개 (04·16·18·19·20·25 표의 원천, 목록용 짧은 제목 t)
data/troubles.json              문제 해결 35개 (24 문서 표의 원천)
data/tutorials.json             튜토리얼 24개 + 빠른 설정 (07 문서 12장·웹 배우기)
data/param_glossary.json        파라미터 의미·음향 반응·단위 (11 문서·웹)
data/tones.json                 음색 레시피 40종 (13 문서 6장·웹)
rigs/*.rigdesign.json           Rig 설계 10개 (곡 8 + 범용 CORE-ALT-LITE·-6)
tools/build.py                  단일 빌드: 문서 표·11·12 문서·web/index.html 생성, 교차 검사
tools/validate_rigdesign.py     Rig 설계 정적 검사 (단계별 판정)
tools/models_db.py              공식 모델 DB 재생성 (models·params 두 명령)
tools/StemSplitter.ipynb        음원 분리·채보 검사 Colab 노트북 (도구 v0.4.0, 엔진·검사기 포함 단일 파일)
tests/run_tests.py              전체 자동 시험 (검사기 입력 65개는 실행할 때 임시 폴더에 생성, 결과: tests/results/latest.txt)
tests/test_web.py               Chromium·WebKit 브라우저 시험
web/vendor/alphatab/           alphaTab 1.9.0 (MPL-2.0)·Bravura 글꼴 (OFL)·LICENSES.txt: 탭 연습 악보용, 그 화면에서만 불러옴
web/vendor/motion/             Motion 15.0.1 mini (MIT)·LICENSE.md: 화면 애니메이션, 빌드가 페이지에 넣음
web/template.html · app.js      휴대폰 매뉴얼 원본 (index.html은 생성물: 직접 고치지 않음, 글꼴은 기기의 Apple SD Gothic Neo)
sources/                        제3자 라이선스 고지
```

## 5. 도구 사용법

- 필요: Python 3.8 이상
  - 검사기(validate_rigdesign.py): 표준 라이브러리만
  - 빌드(build.py): `markdown-it-py` (`pip install markdown-it-py`)
  - 브라우저 시험(test_web.py): `playwright` + `python3 -m playwright install chromium webkit`
- 데이터(data/·rigs/)나 문서를 고친 뒤

```
python3 tools/build.py            # 문서 표·11·12 문서·web/index.html 다시 생성
python3 tests/run_tests.py        # 검사기·fixture·빌드 정합·브라우저 시험 전체
```

- Rig 설계만 검사: `python3 tools/validate_rigdesign.py` (Windows: `py -3 tools\validate_rigdesign.py`, `--json`, `--strict`)
- 판정 읽는 법
  - `SCHEMA` 구조·자료형·중복 키·NaN·증거 / `CATALOG` 이름·분류·파라미터·프리셋 / `RULES` Scene R2~R6·Bank·더블링·익스프레션·템포·최소 펌웨어(I-FW)
  - `STATIC PASS` = 위 세 단계 통과, `STATIC PASS WITH WARNINGS` = 기기에서 확인할 경고 있음, `FAIL` = 종료 코드 1
  - `DEVICE SUPPORT UNKNOWN`·`HARDWARE TEST REQUIRED`는 항상 표시: 정적 검사는 소리·CPU·메뉴 동작을 판정하지 못함
- 생성 구간 표시: 문서 안 `<!-- BEGIN GENERATED 이름 -->` ~ `<!-- END GENERATED 이름 -->` 사이는 build.py가 덮어씀 → data/를 고칠 것
- DB 재생성 (원본 HTML·카탈로그는 저장소에 포함하지 않음)

```
python3 -I tools/models_db.py models <공식 모델 페이지 HTML> <toolkit models.json> data/flexprime_models.json
python3 -I tools/models_db.py params <toolkit block-catalog.md> data/flexprime_models.json data/block_params_community.json
```

- 음원 분리 (Colab, PC 불필요)
  - [Colab에서 열기](https://colab.research.google.com/github/kshc11-art/investing/blob/main/tools/StemSplitter.ipynb) → 런타임 유형 T4 GPU → 셀 ①②③ 실행
  - 입력·결과: Google Drive `StemSplitter/input`·`output` · 결과 음원은 저장소에 올리지 않음 (저작권·용량)
  - 채보 검사: 곡을 분리한 뒤 채보(JSON 또는 zip)를 Drive에 올리고 셀 ⑤ 실행 → 곡 폴더 `tab_check`에 보고서·음마다 근거 CSV·판정을 붙인 JSON
  - 모델 가중치 다수가 비상업 라이선스 → 개인 연습·합주용

## 6. rigdesign.json 형식 (schema rigdesign/0.3, 프로젝트 자체 형식: 장비용 .rig 아님)

| 키 | 내용 |
|---|---|
| `path` | `Straight` / `Middle Split 3-4-3` / `5-3-3` / `7-2-3` / `Immediate Split` |
| `footswitch` | `function`(On Release/On Press), `fs2Hold`·`fs3Hold`(Bank A/B·Looper·Tuner …): 전역 설정 요구 사항 |
| `savedScene` | Rig를 저장할 때 켜 둘 Scene (R5) |
| `blocks[].slot` | 1~14 정수 |
| `blocks[].control` | `scene` / `manual`(모든 Scene `-`) / `auto-engage`(모든 Scene `X`) |
| `blocks[].model`·`modelB` / `cab`·`cabB` / `mic`·`micB` | 앰프·캐비닛·마이크 (B = Switch-Doubling 아래쪽), 분류 검사 |
| `blocks[].params` | 커뮤니티 카탈로그 키 기준 값: 자료형·범위·옵션 라벨 검사 |
| `blocks[].settings[]` | 내부 키가 확인되지 않은 화면 라벨 값: `label`·`key`·`side`·`value`·`unit`·`kind`(normalized/physical/default/unknown)·`verification`·`source`·`evidence`, `verification`이 HARDWARE VERIFIED면 `evidence`(기록 ID·파일·날짜) 필수 (E-EVIDENCE) |
| `blocks[].preset`·`overrides` | data/presets.json 이름, 프리셋과 다른 키는 overrides에 명시 |
| `blocks[].role`·`paramNotes` | 역할·파라미터 메모 (문서 표에 그대로 생성) |
| `scenes.<A1~B3 이름>.<slot>` | `O` / `X` / `-`, 그 밖에 `doubling`(A/B)·`path`(A/B)만 허용 |
| `tempo` | `mode` Current/Fixed, `bpm` 숫자 |
| `expression` | `mode`, `savedPedal`, `pedals.A·B.targets[]`(slot·param·heel·toe %), Auto-Engage `offPos`·`offDelay_ms` |
| `io` | Rig 입력·출력 화면 값 (`input`·`output` settings 목록) |
| `variant` | 다른 Rig의 변형일 때 `{of, slots, note}`: `slots`에 없는 슬롯은 블록·Scene 상태가 원본과 같아야 함 (build.py가 검사) |
| `status`·`evidence` | 상태 문자열에 HARDWARE VERIFIED를 쓰려면 최상위 `evidence` 필수 |

- 규칙 근거: 15 문서 R1~R8, 익스프레션 16 문서, 오류 코드 목록은 tools/validate_rigdesign.py의 CODES
- .rig 저장 (v0.16.0): 웹이 이 형식을 HeadRush Prime .rig로 바꿈 (`params`·`model`·Scene·tempo·expression·확인된 `settings` 키) · 바꾸는 규칙과 '기기에서 직접 넣을 것'은 22 문서 2.2장 · AI에게 받을 때는 앱 'AI 톤' 화면의 요청문이 이 형식의 일부(`rig`·`note`·`path`·`tempo`·`savedScene`·`blocks[].slot·block·params·role`·`scenes`·`expression`)만 씀
- 파일은 엄격한 JSON: 같은 키 두 번·NaN·Infinity는 E-JSON
- Switch-Doubling은 Amp·Cab·IR·NAM 블록만, Amp는 `model`, Cab은 `cab`·`mic` 필수, 익스프레션 대상은 숫자 범위 파라미터 (On/Off는 E-EXP, 옵션 목록은 W-EXP)

## 7. 버전 규칙

| 버전 | 의미 |
|---|---|
| 0.1.0 | 최초 결과물 |
| 0.x.y | 오류 수정·누락 보완·실기 결과 반영 |
| 0.x.0 | 기능·문서 추가 (0.2.0 웹 매뉴얼, 0.3.0 전문 매뉴얼 개편·단일 데이터 원천) |
| 1.0.0 | 요구 기능 구현 + 사용자 검토·실기 확인 후에만 표시 |

- 변경 이력은 [26_CHANGELOG.md](26_CHANGELOG.md) 한 곳에만 기록

## 8. GitHub 운영 (권장)

- **비공개(private) 저장소** 권장: 공식 매뉴얼 요약·개인 장비 기록 포함
- 공식 PDF·원본 HTML은 커밋하지 않음 (`.gitignore` 포함, 저작권)
- 실기 확인 결과는 Issue 1건 = 확인 항목 1개(H-xx, E-xx)로 기록 → 다음 패치에 반영
- `.rig` 샘플(기기에서 꺼낸 것·공개 팩)은 커밋하지 않음: 배포 조건이 없거나 개인 설정이 들어 있음 → 구조만 22 문서에 기록
- 반영 순서 (2026-12-02 사용자 지시): 작업 브랜치에서 버전 완성 → 자동 시험 + 코드 검토 → 지적 수정·재시험 → PR → main 병합까지 진행. 병합이 막히면 PR을 열어 두어 사용자가 GitHub에서 병합

## 9. 출처·라이선스

- 모델 이름·"Inspired by" 표기: HeadRush 공식 모델 페이지 (각 상표는 소유자 자산이며 제조사와 무관)
- 파라미터 키·범위: [headrush-core-toolkit](https://github.com/venyavekk-dev/headrush-core-toolkit) (MIT, Copyright (c) 2026 venyavekk) → [sources/LICENSE-headrush-core-toolkit.txt](sources/LICENSE-headrush-core-toolkit.txt)
- 매뉴얼 내용은 요약·재구성이며 원문 복제 아님, 세부는 01 문서 출처 목록 참조
- 애니메이션: [Motion](https://motion.dev) (MIT, Copyright (c) 2024 Motion B.V.) → web/vendor/motion/LICENSE.md
