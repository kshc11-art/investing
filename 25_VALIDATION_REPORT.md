# 25_VALIDATION_REPORT: 검증 보고서 (v0.20.2)

- 작성일: 2026-11-28, v0.3.1·v0.4.0·v0.4.1·v0.4.2 개정 2026-11-29, v0.5.0~v0.6.1 개정 2026-11-30, v0.6.2~v0.10.1 개정 2026-12-01, v0.10.2~v0.15.2 개정 2026-12-02, v0.15.3·v0.15.4 개정 2026-12-03, v0.15.5~v0.19.0 개정 2026-12-07, v0.20.0~v0.20.2 개정 2026-12-08 (아래 0장)
- 검증 상태 표기 (지시서 19장)
  - DOCUMENT VERIFIED: 공식 자료와 대조 완료
  - STATIC VERIFIED: 데이터·구조를 도구로 검증
  - SIMULATION VERIFIED: 소프트웨어 모의 검증, v0.3.0 웹 연습 모드는 매뉴얼 동작을 단순화한 모형일 뿐 장비 재현이 아니므로 이 상태를 쓰지 않음
  - HARDWARE TEST REQUIRED: 실제 기기 검증 필요
  - HARDWARE VERIFIED: 실제 기기 검증 완료 (**이번 버전 0건**: 웹 .rig 불러오기·블록 순서·Scene 자리는 사용자 부분 확인 [실기확인 사용자], 값 대조 전이라 이 상태를 쓰지 않음 · 폰 리모컨 읽기·JSON 주소도 사용자 화면으로 부분 확인, 쓰기 항목별 결과 전)

## 0. v0.20.2 검증 상태 요약

| 대상 | 상태 | 내용 |
|---|---|---|
| 폰 리모컨 첫 실기 (H-16 일부) | 사용자 화면으로 부분 확인 [실기확인 사용자] · 쓰기 항목별 HARDWARE TEST REQUIRED | Userscripts 설치(≡ 메뉴), `/api/v1` 404 JSON 위에 뜸, Rig·기기 이름·16 ms·칸·Sustain 60 읽기, 곡 Rig 잠금 · 복사·값·켜기·넣기/빼기·저장은 사용자 "잘된다"(항목별 전) · Scene·풋스위치·다시 불러와 남는지 남음 |
| 블록 공통 묶음, 한글 뜻 | 모의 기기 자동 시험 (W36) | 실기 순서(SltPhase·SltPhaseR 먼저)의 모의 Tri Fuzz에서 Slt·Pre/PostGain이 '블록 공통' 아래 · 키 대응은 [추론] |
| 설정 화면 문구 | 자동 시험 (W36) | ≡ 단추·확장 프로그램 관리·설정 → (앱 →) Safari, 가가는 다른 모양으로만 |
| 자동 시험 | 88/88 PASS | Chromium 3151개 확인 0 failed (W36 120개) · WebKit은 이 환경에 설치되지 않음 |

### v0.20.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 폰 리모컨 다듬기 (검토 작은 지적 11건 + 2차 검토 3건) | 모의 기기 자동 시험 (W36) · HARDWARE TEST REQUIRED (H-16) | 거절된 값·모델 되읽기, 저장은 보내는 값 뒤·확인한 Rig에만, 체인 다시 읽기 실패 문구, 블록 목록 없음·빈 목록·빈 칸 이름 없음, 판 안 키 입력, 판 하나, 범위 밖 숫자(직선·지수·위치 %), `?` `#` 블록 이름, 저장 안 한 새 Rig, viewport |
| JSON 주소에서 도는지, HTTPS 우선 | 자료 조사 [S170 공식, S171 소스 읽기 추론] · 실기 전 | Userscripts·WebKit 소스상 JSON 글자 문서에도 들어감 [추론] · iOS 18.2 Safari는 https 먼저, 실패하면 http → 안내 주소 `http://`, `@match`에 https도 |
| AI 톤 B쪽 Gain (v0.18.0부터 미룬 지적) | 자동 시험 (W32) | 더블링 없는 앰프의 B쪽 Gain은 GainA를 덮지 않고 손 목록, Switch 더블링이면 GainA2 · 규칙을 일부러 깨면 시험이 잡음 |
| 자동 시험 | 88/88 PASS | Chromium 3144개 확인 0 failed (W36 113개, W32 +4) · WebKit은 이 환경에 설치되지 않음 |

### v0.20.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 폰 리모컨 (web/flexrig.user.js, 웹 Rig › 폰 리모컨) | 상태를 기억하는 모의 기기로 자동 시험 (W36) · HARDWARE TEST REQUIRED (H-16) | 읽기(Rig·14칸·곡선 0/5/6/10 값·위치 %·한글 뜻), 곡 Rig에서 쓰기 0(화면·API·메서드), TST 복사(이름 겹침 -2·이름이 다르면 잠금 유지·목록 없으면 막음), 값 요청 수·늦은 응답·다시 읽기, 켜짐·저장 확인, 블록 넣기·빼기·모델, 기기에서 Rig를 바꾸면 멈춤(계속 누르는 중·저장 직전·다른 TST Rig로 바뀜 포함, 병합 전 검토 4건), 404 다시 읽기, 8초 요청 제한, 다시 읽기, 403·401 문구, 공식 편집기 위 단추 (22 문서 3.2) |
| 기기 API 모양 (경로·값 곡선·메서드 인자) | 공개 문서 [S166, Flex Prime 5.2 관찰] · 일부 [추론] | `On` 켜짐, Rig 목록 속성, `saveRig` 인자, 빈 칸 번호, object-meta 꼴, 블록 넣기 방식(Chain PUT)과 Scene·풋스위치 영향은 H-16에서 확인 |
| Userscripts 설치·업데이트 | 문서 확인 [S169] · 실기 전 | 설치 안내 위치(AA 단추), `.meta.js` 업데이트, `*.local` 주소에서 도는지는 H-16 |
| Wi-Fi 점검 책갈피 | 은퇴 | 사용자: 절차가 너무 어려움 → 파일·W33·안내 삭제 (git 기록), 책갈피 글자 규칙 시험은 W36으로 |
| 자동 시험 | 88/88 PASS | Chromium 3116개 확인 0 failed (W36 89개 추가, W33 삭제) · WebKit은 이 환경에 설치되지 않음 |

### v0.19.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| LEMON-DT 소리 | 사용자 청취 [실기확인 사용자, 2026-12-07] | 벌스·후렴까지 신디사이저 소리처럼 들림: Drop Tune(Mix 100)이 모든 Scene에서 피치 변환 → Lemon은 표준 튜닝 LEMON으로 바꿈, Drop Tune을 끈 소리는 기기에서 확인 (19 문서 1.2) |
| 원곡과 비교 (Rig › 점검) | 합성 음으로 자동 시험 (W35) · 실제 녹음은 사용자 확인 전 | 2 kHz를 올린 원곡 → 밴드 3 Peak 2 kHz 근처, 더 밝은 원곡 → 밴드 4 Shelf · 실제 곡 스템과 기기 녹음에서 맞는지는 S-09로 귀 확인 |
| 탭 연습: 저장이 막힌 브라우저 | 자동 시험 (W34, Chromium·WebKit) | 불러오는 사이 재생을 누르면 오류(`d.time_signature`)로 멈추던 것 수정, 이번 화면에서는 계속 사용 (가드를 빼면 W34가 실패하는 것 확인) |
| Safari(WebKit) 시험 조건 | 수정 | Playwright WebKit 기본 창은 개인정보 보호 모드처럼 파일 저장을 막아 v0.15.6 이후 기능 13곳이 시험에서만 실패 → 창마다 프로필 폴더(보통 Safari 탭), 저장이 막힌 경우는 W34가 따로 확인 · 병합본(v0.18.0) 기록은 Chromium만 있었음 |
| 디자인 스킬 폴더 | 저장소에서 뺌 | 파일 2,474개 (프로젝트 파일 67개), skills-lock.json과 .gitignore 유지, 다시 설치는 21 문서 7장 |
| 자동 시험 | 88/88 PASS | Chromium 158·WebKit 26.6에서 각 3067개 확인 0 failed (W34 저장이 막힌 탭 연습, W35 원곡과 비교 추가) |

### v0.18.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 웹이 만든 .rig를 Dropbox로 기기에 넣기 | 부분 확인 [실기확인 사용자, 2026-12-07] | Lemon·YOU가 기기에서 열림, LEMON-DT 1번 블록 Drop Tune 보임, YOU는 블록 11개 순서·종류·B1 AMBI의 스위치 자리·글자·켜짐이 설계와 같음 (사진) · 블록 값·기본값, 앰프·캐비넷·마이크 이름, 덮어쓰기는 HARDWARE TEST REQUIRED (22 문서 4.1) |
| Lemon B2 현악 패드: 앰프·캐비넷 끔 | HARDWARE TEST REQUIRED (S-10) | 신스가 기타 앰프·캐비넷을 건너뛰게 한 [추론] 변경, 밝기·폭·음량은 기기 청취로, 기기에 넣은 0.2.0 파일은 다시 저장해 Load (19 문서 1.5) |
| YOU 앰프 드라이브 (Switch-Doubling A 66 AC Hi BOOST Gain 30 / B 82 LEAD 800 Gain 50, 솔로 Palace OD Boost) | HARDWARE TEST REQUIRED | "리드의 오버드라이브가 약함"(v0.18.0) → Jimmy OD로도 약함 → v0.21.2 RAT 계열 → v0.21.3 사용자 "앰프로 드라이브 주고 싶긴해": 드라이브를 앰프 B로, Scene별 A/B는 기기 Scene Editor에서 지정 [실험값] · 기기 청취로 A2 크런치·A3 솔로·음량(+2·+5 dB) 확인 (19 문서 2.3) |
| 앰프 Gain → `GainA` (클린·리드가 비슷하다는 보고) | 간접 근거 [사용자 청취: "아까보다 나음"] · 화면 값은 HARDWARE TEST REQUIRED | 앰프 Gain이 파일에서 빠져 기기 자체 값으로 남았음 → `GainA`/`GainA2`로 넣음 [추론, 보고의 원인이라는 것도 추론], HYSTERIA B쪽 EQ·Master도 파일에 · 모든 Rig 다시 저장해 Load한 뒤 앰프 화면 게인 노브 값과 A1·A3 소리 차이 확인 (22 문서 2.2장, W32) |
| FS2 길게 = Bank A/B | 사용자 겪음 → 안내 보강 | 기본값은 루퍼: 전역 설정이라 .rig에 안 들어감 → 웹 파일 카드 '기기에 넣기' 첫 줄 (W12) |
| 자동 시험 | 88/88 PASS | Chromium 3062 assertions 0 failed (W32: Rig마다 앰프 Gain·B쪽 설정 대조, 숫자가 아닌 Gain, 설계가 적은 GainA 우선 · W12: 다시 저장 안내·FS2 전역 설정·Lemon B2·YOU 리드 드라이브), 병합 전 검토 2회 반영 · WebKit은 이 환경에 없음 |

### v0.17.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 점검 보강 (이미 열린 WebSocket, 단계 표시, 가벼운 페이지) | 모의 기기로 자동 시험 (W33) | 판보다 먼저 열린 연결을 전역·보낼 때 찾음, 완료로 8단계 표시·단계마다 40건(한 단계 폭주가 다음 단계를 밀어내지 않음)·경로·질의·프로토콜 토큰 가림, /api/v1 JSON 페이지에서 저장소 토큰으로 읽기 (22 문서 3.1장) |
| 실제 기기에서 쓰기 모양·saveRigAs 동작·가벼운 페이지 | HARDWARE TEST REQUIRED | H-16: 순서 8단계 + /api/v1 한 번 더 |
| 자동 시험 | 88/88 PASS | Chromium 3035 assertions 0 failed (W33 40개: 단계마다 기록 한도, 페이지 전역 연결 찾기, 경로·질의·프로토콜 가림, 닫았다 다시 열기 포함), 병합 전 Fable 검토 지적 6건 반영 · WebKit은 이 환경에 없음 |

### v0.17.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| Wi-Fi 점검 책갈피 (web/flexrig-probe.js, 웹 Rig › Wi-Fi 점검) | 모의 기기로 자동 시험 (W33) | GET만 보냄·비밀 값 가림·편집기 요청 기록·401 뒤 편집기 헤더로 재시도·바깥 스크립트 차단 알림 (22 문서 3.1장) |
| 실제 Remote Editor 위에서 동작, 인증·경로·값 모양 | HARDWARE TEST REQUIRED | H-16: 사용자가 아이폰 사파리에서 점검 → 결과 JSON |
| 자동 시험 | 88/88 PASS | Chromium 3027 assertions 0 failed (W33 32개: 모의 편집기·API·WebSocket, 시험 계획 G2~G7 포함), 병합 전 코드 검토 5건 반영 · WebKit은 이 환경에 없음 |

### v0.16.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 웹 .rig 생성 (저장소 Rig 10개, AI 톤) | STATIC VERIFIED (파일 구조) | 내려받은 파일을 2.1장 방식으로 풀어 키 정렬·스위치 6개 × 43키·Scene 상태·블록 켜짐을 설계와 대조, Prime 샘플과 키·순서 대조 (22 문서 2.2장, W32) |
| 만든 .rig가 Flex Prime 5.2에서 열리고 값·Scene이 맞는지 | HARDWARE TEST REQUIRED | TST-RT-01(샘플 고친 것)·TST-RT-02(생성기 파일) · 생성 규칙 중 [추론]: 빠진 키 = 기본값, A/B 스위치 배치, 박자 값, Advanced Gain·입력 키, 페달 모드 |
| AI 톤 흐름 (요청문·붙여넣기·검사·저장·지우기) | 자동 시험 (W32) | 실제 AI 답의 품질(소리)은 시험 대상 아님 · 아이폰 사파리 공유(Dropbox)는 미확인 |
| 자동 시험 | 88/88 PASS | Chromium 2993 assertions 0 failed (W32 추가: Rig 10개 .rig 풀어 대조 + AI 흐름), 병합 전 코드 검토 9건 반영 · WebKit은 이 환경에 없음 |

### v0.15.8 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| .rig 형식 (HeadRush Prime 공개 샘플 2개, S163) | STATIC VERIFIED (Prime 파일) | 평문 JSON·화면 값·Scene 압축 블록 구조, 바이트 단위 다시 만들기 확인 (22 문서 2.1장) |
| 같은 형식이 Flex Prime 5.2에서 열리는지 | HARDWARE TEST REQUIRED | 기기 시험 TST-RT-01 (Dropbox Load, USB 필요 없음) |
| 자동 시험 | 88/88 PASS | Chromium 2903 assertions 0 failed (파일로 보내기 카드 1줄 추가), 기능 변화 없음, 병합 전 코드 검토 5건 반영 |

### v0.15.7 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 외부 검토 보고서 v0.2.0 (웹 v0.15.6 기준) | 지적별 대조·재현 | R01~R08과 6.3·6.4·7.4·8.2·4.1·13.2 수정, 9.5는 안내만(WebKit 없음), 기능 제안은 26 문서 후속 표 |
| 접근성 (axe-core 4.10.2 실험 규칙 label-content-name-mismatch, 390 px 17화면) | 0건 | v0.15.6의 '재현 안 됨'은 기본 규칙만 돌린 탓이었음 · VoiceOver 실제 낭독은 미확인 |
| 시간에 걸린 동작 (파일 읽기 지연, 화면 켜짐 응답 순서, 시트 닫기 중 Tab) | 자동 시험 (W31) | 아이폰 사파리에서 같은 시차는 미확인 |
| 자동 시험 | 88/88 PASS | Chromium 2902 assertions 0 failed, W31 추가, 병합 전 코드 검토 3건 반영 |

### v0.15.6 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 외부 검토 보고서 v0.1.0 (웹 v0.15.4 기준) | 지적별 대조·재현 | 맞은 오류 16건 수정, 확대 제한 1건은 사용자 선택이라 선택지로, 재현 안 됨 1건, 기능 제안은 26 문서 후속 표 |
| 접근성 (axe-core 4.10.2, 390 px 6화면) | 대비·링크 지적 해소 | 남은 것: 기본 확대 제한(선택지 있음), h1 권고 · VoiceOver·실제 아이폰 확대는 미확인 |
| 자동 시험 | 88/88 PASS | Chromium 2869 assertions 0 failed, W30 추가, 브라우저 0개 실행은 이제 실패 |

### v0.15.5 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| Motion 애니메이션 | 자동 시험 통과 (Chromium) | 아이폰 사파리의 스프링(linear() 가속 곡선, iOS 17.2+) 실기 미확인: 지원하지 않으면 보통 가속으로 |
| 자동 시험 | 88/88 PASS | Chromium 2842 assertions 0 failed, 병합 전 코드 검토 4건 반영 |

### v0.15.4 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 연주 화면 코드 줄 제거 · 박자 커서 | 자동 시험 통과 | 실제 아이폰 재생 중 커서 움직임은 미확인 |
| 자동 시험 | 88/88 PASS | Chromium 2833 assertions 0 failed, 병합 전 코드 검토 5건 (1건 오탐) |

### v0.15.3 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 이음줄 소리·표시 | 자동 시험 통과 · YOU v0.1.9 형식 기준 | tie start·stop·continuation·tie_in_strings |
| 글줄 | 측정 · 자동 시험 | 작은 회색 글씨 35 % → 20 %, 실제 아이폰 글꼴 렌더링은 미확인 |
| 자동 시험 | 88/88 PASS | Chromium 2828 assertions 0 failed, 병합 전 코드 검토 4건 반영 |

### v0.15.2 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 앱처럼 고정 | 자동 시험 통과 (Chromium) | 아이폰 사파리의 핀치 차단·홈 화면 앱 열기는 실기 미확인 |
| 채보 표기 | 사용자 YOU v0.1.9로 확인 | JSON 표기를 악보·간단 탭에 표시, 악보 보기에서 빠지는 마디(리드 69·70) 알림 · 채보 자체의 정확도는 원곡 대조 필요 |
| 자동 시험 | 88/88 PASS | Chromium 2817 assertions 0 failed, 병합 전 코드 검토 9건 반영 |

### v0.15.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 디자인 점검 | 자동 측정 · 자동 시험 | 57개 경로 측정, 색 상자 글자 대비 4.5:1 이상을 W25가 계속 확인 · 실제 아이폰 화면·햇빛 아래 가독성은 미확인 |
| 리듬 스트로크 | 자동 시험 통과 | 교육용 패턴, 손 흐름 규칙 확인 · 소리는 합성 |
| 자동 시험 | 88/88 PASS | Chromium 2795 assertions 0 failed, 병합 전 코드 검토 7건 반영 |

### v0.15.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 지판·이론 | 자동 시험 통과 | 알려진 답(구성음·7음 코드·기본 운지)과 대조, 일반 화성 이론 |
| 다른 튜닝의 운지 | [추론] | 같은 음이 나는 자리로 옮긴 것, 그 튜닝에서 흔히 쓰는 운지와 다를 수 있음 |
| 자동 시험 | 88/88 PASS | Chromium 2751 assertions 0 failed, 병합 전 코드 검토 10건 반영 |

### v0.14.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| Tone Lab | 자동 시험 통과 (Chromium) · [추론] 원리 | 시연 엔진으로 만든 개념 소리, Flex Prime 블록 측정 아님, 아이폰·WebKit 미확인 |
| 음량 맞춤 | 자동 시험 통과 | RMS 기준(귀의 크기 감각과 다를 수 있음) [추론] |
| 자동 시험 | 88/88 PASS | Chromium 2711 assertions 0 failed, 병합 전 코드 검토 7건 반영 |

### v0.13.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 채보 검토 화면 | 자동 시험 통과 · 코드 검토 9건 반영 | 만든 검사 결과로 확인, 실제 tab_check 출력 파일로는 미확인(이 환경에 없음) |
| 검사 판정 자체 | 26 문서 StemSplitter v0.4.0 | 오류 심기 시험 결과·한계 그대로 |
| 자동 시험 | 88/88 PASS | Chromium 2628 assertions 0 failed |

### v0.12.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 이펙터 원리 그림 | 자동 시험 통과 · [추론] 원리 | 시연 엔진의 숫자로 그린 개념 그림, 기기 측정 아님 |
| 자동 시험 | 88/88 PASS | Chromium 2609 assertions 0 failed |

### v0.11.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| Scene 안내 | 자동 시험 통과 | 구간 데이터의 마디 범위로 대응, Scene 배치 자체는 [추론] (19 문서) |
| 파형 타임라인 | 자동 시험 통과 | 아이폰에서 긴 음원 해석 시간·메모리 미확인 |
| 자동 시험 | 88/88 PASS | Chromium 2605 assertions 0 failed |

### v0.10.2 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 외부 검토 C01~C10 | 10개 모두 코드에서 확인, 9개 수정 + 1개 보완 | 26 문서 v0.10.2 표 |
| 시험 기록 추적 | 원본 해시 추가 | `python3 tests/run_tests.py --hash`로 커밋과 대조 |
| 자동 시험 | 88/88 PASS | Chromium 2597 assertions 0 failed, 아이폰 실기 미확인 |

### v0.10.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 아이폰 소리 (시연음·박자) | 고침 · **실기 필요** | 'interrupted' 장치 재시작·교체, 무음 스위치 대비, 누르는 순간에만 시작. Chromium에서 상황 흉내(W18)로만 확인 |
| 음원 재생 위치·카운트인 | 고침 · 자동 시험 통과 | 정보 읽기 전 이동 기억, 한 마디 앞 재생, 곡 처음 카운트인, 멈춤 위치 |
| 자동 시험 | 88/88 PASS | Chromium 2587 assertions 0 failed |

### v0.10.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 이펙터 학습 내용 | DOCUMENT + [추론] | Flex Prime 사항은 07·09·15·16·18 문서 근거, 원리·시작값·조합은 [추론], 소리는 실기 필요 |
| 원본 장비 카드 | 본문 14 · 검색 요약 49 · 일반 지식 4 | 카드마다 확인 수준 표시, 검색 요약은 반영 전 본문 확인이 원칙이나 사이트 차단·개편으로 일부만 가능 |
| 시연음 | 자동 확인 | 36개 오프라인 렌더링 음량·무음·NaN 검사, 아이폰 소리는 실기 필요 (무음 모드: iOS 17+ 대응) |
| 자동 시험 | 88/88 PASS | Chromium 2576 assertions 0 failed |

### v0.9.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| alphaTab 악보 | 자동 시험 통과 | 예제 MusicXML(W16)과 사용자 채보로 그리기·커서·오선보·리듬 확인, file://에서도 글꼴까지 불러옴 |
| 아이폰 Safari | **실기 필요** | 96마디 그리기 속도, 커서 위치, 글꼴 |
| 자동 시험 | 88/88 PASS | Chromium 2426 assertions 0 failed |

### v0.8.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| Rig 하위 탭 5개 | 자동 시험 통과 | 옛 주소 3개는 합친 탭의 해당 부분으로 열림 (시험 경로 그대로 통과) |
| 넓은 화면 배치 | 헤드리스 Chromium 820×1180·1180×820 화면 확인 | 실제 아이패드 Safari 미확인 (WebKit 없음) |
| 자동 시험 | 88/88 PASS | Chromium 2414 assertions 0 failed |

### v0.7.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 화면 문구 정리 | 자동 시험 통과 | 실기 체크 제목 66개(데이터 `t`), 블록 값 목록, 홈 장비 상태 접기, 입력표 목록. 내용·값은 그대로, 보이는 방식만 |
| 체크 제목 | [추론] 요약 | 원문을 줄인 것, 판단은 항목 화면의 원문 기준 |
| 자동 시험 | 88/88 PASS | Chromium 2428 assertions 0 failed, 이 환경에 WebKit 없음 |

### v0.6.2 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 문장 속 줄표 | STATIC VERIFIED | run_tests.py T9: 프로젝트 파일(스킬 폴더·생성된 웹 제외)에서 문장 속 줄표 0곳, 남은 줄표는 표 빈 값·빈 풋스위치 칸·영문 코드 주석 |
| 문서 고리 | STATIC VERIFIED | 제목이 바뀐 뒤 앱의 문서 고리 15개가 모두 문서 제목과 맞음, build.py 교차 검사 통과 |
| 자동 시험 | 88/88 PASS | T9 줄표 검사 추가, Chromium 158·WebKit 26.6에서 각 2428개 확인 0 failed (Safari 엔진 포함) |

### v0.6.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 탭 연습 소리 | 자동 시험 통과 · **아이폰 실기 필요** | 시작 전 한 마디·오디오 시계 예약 박자·무음 스위치(iOS 17+)·음원 재생 허용 처리: 헤드리스 Chromium은 소리를 들을 수 없어 박자 정확도·무음 모드는 실제 아이폰에서 확인 |
| 화면 꺼짐 방지 | 실기 필요 | Wake Lock 지원 브라우저만 (iOS 16.4+ Safari) |
| 페달·키보드 | 자동 시험 통과 | Space·방향키·PageUp/Down: 블루투스 페달 실물은 미확인 |
| 자동 시험 | 87/87 PASS | Chromium 2428 assertions 0 failed: WebKit 없음 |

### v0.6.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 탭 연습 화면 | 자동 시험 통과 | 만든 예제 채보(W15)와 사용자 YOU zip(이 세션에서만, 저장소에 없음)으로 확인: 96마디·9구간, 재생·구간·반복·속도·리드/리듬, 390×844·1024×768 |
| 음원과 탭 맞춤 | **실기(귀) 확인 필요** | 채보의 격자 시작 시각(근사)과 템포로 계산: 어긋나면 설정의 음원 맞춤 ±0.05초, 템포가 흔들리는 곡은 맞지 않을 수 있음 |
| 소리·파일 안내 | DOCUMENT | 매뉴얼 v5.2.0 원문 대조: Practice Tool 6뱅크·NAM·Clone·IR·USB 절차 모두 HARDWARE TEST REQUIRED, Practice Tool 지원 파일 형식은 매뉴얼에 없음 |
| 자동 시험 | 87/87 PASS | Chromium 2420 assertions 0 failed: WebKit 없음 |

### v0.5.6 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| YOU 구간·코드·템포 | 사용자 채보 반영 [잠정] | Lacuna_YOU_full v0.1.9(S109): JSON 마디별 구간·코드 이름을 그대로 묶음, 9구간·96마디, 시각은 110 BPM 격자 계산. 채보의 재검토 마디·트레몰로 바 딥(MBC-1 없음)은 연주법 줄에 표시 |
| 다른 곡 | v0.5.5 그대로 | Lemon·annie.·Muse는 검색 요약 기준: 사용자 자료가 생기면 같은 방식으로 반영 |
| 자동 시험 | 87/87 PASS | Chromium 2300 assertions 0 failed: WebKit 없음 |

### v0.5.5 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 연습곡 정확도 1차 | **진행 중** | 검색 결과 요약 기준(사이트 본문 접속 차단): Lemon 구간 순서 바로잡음 [중상], annie. 키·템포·튜닝 확인 [상], YOU 키 E♭ [중상]·BPM 111 [낮음]·구간 [추론], Hysteria 일치, Assassin 홀수 박·코드 [중하], MotP 튜닝 [낮음], 사용자가 보낼 악보와 대조·청취 확인 남음 |
| 독립 검수 2차 (화면 20장) | 일부 반영 | 반영: Rig 머리 한 줄, 근거 꼬리표 작게, 목록 반복 제거, 내보내기 접기, 튜토리얼 번호 고리 / 남음: Rig 하위 탭 8개 정리, 검사 탭 쉬운 말, 파라미터 표 → 목록, 음량·비교 탭 단순화, 기기 입력표 순서, 기기 상태 표 접기, EQ 그림 이름표 |
| 자동 시험 | 87/87 PASS | Chromium 2300 assertions 0 failed (LEMON-DT 코드 단언은 새 코드로 갱신): WebKit 없음 |

### v0.5.4 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 튜토리얼 화면 (사용자 아이폰 캡처 IMG_1724 지적) | 반영 | 이름표 제거·조작 그림 이름표·누를 곳 글자: F02 화면으로 확인 |
| 안전 경고 노출 | 확인 | 자동 시험 A03이 접힌 '안 될 때' 안의 USER MEMORY 1+3+5(메모리 초기화) 경고가 안 보이는 것을 잡음 → 금지·초기화·위험·주의가 든 내용은 펼친 채 '주의' |
| 연습곡 정확도 | **미해결 · 사용자 지적** | "연습곡도 정확하지 않은 것 같다" (2026-11-30): 곡 구간·코드·Scene 배치(data/songs.json, 19 문서) 재검토는 다음 작업 |
| 자동 시험 | 87/87 PASS | Chromium 2300 assertions 0 failed: WebKit 없음 → Safari 엔진 미실행 |

### v0.5.3 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| GitHub Pages 바로 열기 | 파일 준비 | 루트 index.html → web/index.html (주소 # 유지), `.nojekyll` · 실제 Pages 응답은 이 환경에서 github.io 접속이 막혀 미확인, main에 합친 뒤 반영 |
| 기기 화면 CPU·STEREO? 제거 | 확인 | 스테레오 판정 시험(C10)은 상태 표에서 확인하도록 바꿈 |
| 자동 시험 | 87/87 PASS | Chromium 2300 assertions 0 failed: WebKit 없음 → Safari 엔진 미실행 |

### v0.5.2 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 연주 화면 비율 | 확인 | 390×844·320×568·844×390에서 구간·풋스위치 줄·코드·다음·단추가 겹치거나 잘리지 않음 (320×568은 연주법 줄이 아래로 흐려지며 스크롤) |
| 가로 기기 화면 | 수정 | 보기 전환 단추가 주 분할 단추(원리·연결)를 덮던 기존 문제 해결 |
| 독립 검수 | 반영 | 별도 검토 에이전트가 화면 16장(3 크기)을 보고 지적한 항목: 26 문서 v0.5.2 |
| 자동 시험 | 87/87 PASS | Chromium 2300 assertions 0 failed: WebKit 없음 → Safari 엔진 미실행 |

### v0.5.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 실기 외관 대조 (S104 사진 22장, S01 v5.2.0 3.1·4.1·4.5·4.6 그림·캡처) | 반영: 시각 방향 **사용자 확인 대기** | 색·재질·배치를 사진에서 직접 측정 (07 문서 6.5 외관·화면 색) |
| 대비 | 통과 | 본문 7:1·라벨 4.5:1·샴페인 단추 글자 10.8:1, consistency.mjs 글자 대비 FAIL 0 |
| 좁은 화면 | 확인 | 320·390 px 8개 화면 가로 넘침 0 |
| 자동 시험 | 87/87 PASS | Chromium 2300 assertions 0 failed (바탕색 단언 #0e0d0c로 갱신): WebKit 없음 → Safari 엔진 미실행 |

### v0.5.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 디자인 시스템 정리 (design-taste-frontend·Stageshow 규칙 중 앱에 맞는 것) | 반영: 시각 방향 **사용자 확인 대기** | 21 문서 7장 |
| consistency.mjs (390 px 홈, 앱 해당 항목) | 개선 | 글자 대비 FAIL 5→0, 잘린 글자 2→0, 제목 단계 2→1 (화면 제목이 h2, 구조 변경 보류), 단추 종류 3→2 (남은 것: Rig 색 풋스위치 칸·장비 카드, 내용·카드라 유지). 전체 77→68 FAIL에는 마케팅 사이트용 항목(해시 링크·히어로·한 화면 한 구획) 포함 |
| 좁은 화면 | 확인 | 320·390 px 10개 화면 가로 넘침 0 |
| 자동 시험 | 87/87 PASS | test_web.py Chromium 2300 assertions 0 failed: 이 환경에 WebKit 없음 → Safari 엔진 미실행 (v0.4.2는 Chromium+WebKit 4600), iPhone 실기 H-20 |

### v0.4.2 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 화면 재설계 (실기 사진 IMG_1694, GPT 시안 비교) | 반영: 시각 방향 **사용자 확인 대기** | 가상 기기 화면·본체를 실기 배치로, 디자인 감사(한쪽 색 선 상자·밑줄 탭 제거), 문구 명사형·한 줄 (21 문서 8.0) |
| 새 가정 | [미확인] 표시 | 블록 선택 중 TAIL·경로 아이콘 숨김(사진), 빈 곳 탭 = 선택 해제 (매뉴얼 미기재) |
| 자동 시험 | 아래 v0.4.1 표의 자동 시험 행과 같은 방식 | 결과는 26 문서 v0.4.2·tests/results/latest.txt |

### v0.4.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| GPT 심층 검토 (v0.4.0 검토보고서 v0.3.0, main 064063e) C01~C24 | 반영 21 · 부분 2(C02·C13) · 반박 1(C22) | 0.0 표: 항목마다 반례·결과·시험 |
| 화면 개편 D01~D08 + 사용자 피드백 "글래스모피즘 폐기" | 반영: 시각 방향은 **사용자 확인 대기** | 유리·캡슐·알약·광택 제거, Visual Lab 팔레트, 목적별 홈, 기기 보기 3종, 스포트라이트, 주제별 그림 (21 문서 8.0) |
| 매뉴얼 반영 점검 (S01 v5.2.0 목차 48절) | DOCUMENT (원문 대조) | 기기 모형 20 · 일부 모형 8 · 그림·실험 4 · 문서 16 · 미반영 0, 웹 배우기 > 매뉴얼 지도. 4.6.3 재대조: Classic 토 스위치 [미확인] → [공식], 저장 때 페달 A/B 기억 [공식], RANGE 확정 조작, Classic 잠금·페달 아이콘 (07 문서 6.3) |
| 가상 기기 새 동작 | DOCUMENT + STATIC VERIFIED (W14) | 외부 MIDI 수신(CC 33종·Program Change) 모형, 신호 흐름 그래프, 바뀐 블록·No Change 표시, Scene 전환표, 풋스위치·TAIL 시간축: 스테레오가 되는 자리·잔향 곡선은 개념 그림 |
| 새 미확인 (체크 ID 추가 없음) | 미확인 표시 | CC#14가 토 스위치와 같은지, CC#18/19의 "Bank", Bank 길게 설정 없이 CC#20, CC#49~51을 127만 보냈을 때 길게가 실행되는 시점: 실기에서 보면 체크로 올림 |
| 자동 시험 | 통과 | `python3 tests/run_tests.py` 결과는 26 문서 v0.4.1과 tests/results/latest.txt (로그에 커밋·web/index.html sha256): **시험 통과는 실기 검증이 아님**(C23) |
| 파일 수 | 59 → 57 | prototypes/ 2개 제거 (내용은 web·21 문서로 흡수, 원본은 커밋 1a811d7) |

### 0.0 GPT 검토 대응표 (C01~C24, D01~D08)

| 항목 | 대응 | 반례 → 결과 | 시험 |
|---|---|---|---|
| C01 삭제한 측정 기록 부활 | 반영 | 측정마다 내용 해시 id, 삭제는 묘비(ts['diag.id']) → 옛 백업을 가져와도 지운 측정이 돌아오지 않음. "모든 기록 지우기"는 resetAt 시각: 옛 기록은 어느 기기에서도 되살아나지 않고, 백업을 일부러 되살릴 때만 "초기화 이전 기록도 되살리기"(restoreAt) | W14 C01, W5 |
| C02 읽기-병합-쓰기 경쟁 | 부분 (구조 한계 명시) | 계정 저장소에 트랜잭션이 없음 → 모든 기기가 같은 병합 규칙 + 다른 기기 쓰기 실시간 수신(onSnapshot) + 상대에게 없는 것을 다시 씀 + rev 번호 → 같은 기록으로 수렴. 같은 순간 두 쓰기의 원자성은 보장 못 함 | W10 C02 |
| C03 v0.3 이관 실패 복구 | 반영 | flexrig.v1이 남아 있으면 기록 화면에 "v0.2 체크 다시 가져오기": 비었거나 미실시인 항목만 채움 | W14 C03 |
| C04 충돌 정책·동기화 범위 | 반영 | 새 시각 우선, 같은 시각이면 JSON이 큰 쪽(어느 기기에서 합쳐도 같은 결과). ts 대상 steps·env·bpm·perf·diag, ui(열어 둔 Rig·전역 설정)는 기기별로 둠 | W5, W14 C04 |
| C05 전후 비교 조건 | 반영 | 같은 픽업·연결 경로·THR 위치끼리만 비교, 아니면 "비교하지 않음"과 이유 | W14 C05 |
| C06 Advanced 값 누락 | 반영 | Rig 설계 advanced(Output Gain 등) → 블록 Advanced 화면, 그리지 않는 값은 따로 표시 | W14 C06 |
| C07 Tails 이중 원천 | 반영 | 블록 Tails는 파라미터 하나: 설계값 Off도 반영, 토글하면 파라미터와 함께 | W14 C07 |
| C08 저장 Scene·페달 | 반영 | 저장 때 Scene·페달 A/B를 저장 상태로 (페달은 [공식 4.6.3], Scene은 [미확인] 표시) | W14 C08 |
| C09 Advanced 유지가 로그뿐 | 반영 | 토 스위치 때 이전 페달 대상 값을 실제로 최대로, 상태 줄·신호 흐름에 "최대값 유지" | W14 C09 |
| C10 꺼진 Stereo Doubler | 반영 | 꺼진 스테레오 블록만 있으면 STEREO?(판정 불가) | W14 C10 |
| C11 OUT·MAIN·청취 | 반영 | Rig 출력(MAIN 앞)과 듣는 소리(MAIN·케이블·THR AUDIO)를 나눠 표시 | W14 C11 |
| C12 실습 시작 시 편집 손실 | 반영 | * 가 있으면 Cancel/Save/Discard 창을 먼저: 실습은 고른 뒤 시작 | W14 C12 |
| C13 가상 Rig 저장 보존 | 부분 (범위 명시) | 이 브라우저(localStorage)에 보관 + JSON 내보내기·가져오기 + 설계값으로 되돌리기. 계정 저장소 동기화는 크기 때문에 하지 않음, 기기 .rig 파일 아님 | W14 C13 |
| C14 실험과 블록 값 | 반영 | 블록 값을 단위와 함께 읽고, 0~100 눈금은 물리 단위로 바꾸지 않는다고 표시 | W14 C14 |
| C15 새 블록 옵션·기본값 | 반영 | 파라미터 전부(12개 제한 없앰, 접어서), 기본값을 모르는 값은 * + "개념값" 설명 | W14 C15 |
| C16 페달 단위 | 반영 | 단위(dB·ms·Hz·%) 또는 "(0~100 눈금)", 페달 위치 파라미터 구분 | W14 C16 |
| C17 블록 교체 참조 | 반영 | 모델을 바꾸면 없어진 파라미터의 페달 할당을 지우고 알림 | W14 C17 |
| C18 공연 큐와 전역 설정 | 반영 | 가상 기기에 넣은 전역 설정 기준으로 스위치 안내, 설계와 다르면 배너 | W14 C18 |
| C19 실습 자동 통과 | 반영 | 단계가 이미 참이어도 그 단계에서 조작한 뒤에만 넘어감(보기만 하는 단계 제외) | W14 C19 |
| C20 기능과 검증 범위 구분 | 반영 | 모든 동작에 공식·설계·개념·실기 확인·미확인, 매뉴얼 지도 상태, 21 문서 8.6 상태·시험 열 | W14, W13 UI-15 |
| C21 "기기로 보내기" 명명 | 반영 | "기기 입력표": 직접 전송처럼 읽히지 않게 | W12 |
| C22 모놀리식 구조 | **반박** | 사용자 지침 "파일 수를 늘리지 말 것, 비슷한 성격은 하나로" → app.js를 여러 파일로 나누지 않음. 구역 주석·단일 빌드·시험 W1~W14로 보완 | — |
| C23 시험 수와 품질 | 반영 | 로그에 커밋·index.html sha256, 문서에 "시험 통과 ≠ 실기" | run_tests |
| C24 문서 일관성 | 반영 | README H-01~H-39·.rig 샘플은 "구조 분석 시작 조건", 00 색인·26 이력·21 문서 명칭 정리 | T6 |
| D01 디자인 원본 대체 | 반영 | Visual Lab 팔레트·기술 도형으로 복귀, 프로토타입 파일은 흡수 후 제거 | 캡처 |
| D02 앱 셸 우선 | 반영 | 유리 탭·액세서리 막대·축소 모드 제거, 가로 기기·연주는 전체 화면 | W8·W12 |
| D03 카드·알약 반복 | 반영 | 가는 선 구역, 점+글자 상태, 근거 표시도 사각+글자 | 캡처 |
| D04 화면별 시각 언어 | 반영 | 연결 포트·끊김, 신호 그래프, Scene 전환표, EQ, TAIL·풋스위치 시간축, MIDI 흐름 | W14 |
| D05 외관과 사용 분리 | 반영 | 기기 전체 · 화면 확대 · 신호 흐름 | W14 |
| D06 흐름 안의 시각화 | 반영 | 선택한 블록의 원리 그림이 기기 옆에, 전체 실험은 원리 탭 | W13 |
| D07 목표 먼저 | 반영 | 지금 단계를 크게 + 스포트라이트, 로그는 접음 | W14 |
| D08 용어·카피 | 반영 | 목적별 홈("무엇을 할까요"), 동작 중심 제목, 프로젝트 수치는 아래 | W14 |

## 0.1 v0.4.0 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 가상 Flex Prime 동작 (기기 탭) | DOCUMENT (S01 v5.2.0 원문 대조) + STATIC VERIFIED (브라우저 시험 W6·W13) | 모든 동작에 공식 절 번호·설계·개념·실기 확인·미확인 표시. **SIMULATION VERIFIED를 쓰지 않음**: 매뉴얼 동작의 모형이지 기기 재현이 아님. 매뉴얼에 없는 동작은 만들지 않고 미확인 또는 H-36~H-39 등으로 남김 |
| 원리 실험 12개·연결 진단 | 개념 | EQ 바이쿼드·잔향 곡선·드라이브 배음·게인 단계는 원리 그림: 기기 DSP 측정값 아님. 수치 계산(BPM → ms, 반음 → 비율)만 시험으로 확인 (UI-09·UI-14) |
| INTEGRATION.md V01~V48 | 분류 완료 | 구현 39·재사용 8·실기/출처 1 (21 문서 8.6) |
| INTEGRATION.md UI-01~UI-16 | 자동 시험 대응 | W5·W6·W8·W9·W10·W13 (21 문서 8.7): 아이폰 실기(Safari·Claude 앱)는 H-20 |
| GPT 검토 기록 결함 2.1~2.3 | 수정 + 회귀 시험 | v0.2 실제 저장 형식 이관, 6번 현 전후 비교 시각순, 합치기(초 단위 시각·변경 시각 ts·삭제 전달·읽고-합치고-쓰기): W5·W10 |
| 새 실기 체크 | HARDWARE TEST REQUIRED | H-36 Setlist 진입 뒤 모드, H-37 경로 변경 시 블록 자리, H-38 TAIL × 블록 Tails, H-39 FS1 Momnt |
| 자동 시험 | 통과 | `python3 tests/run_tests.py` T1~T8 87/87 + test_web.py W1~W13 4,276개 확인(엔진당 2,138, Chromium 158·WebKit 26.6) 실패 0: 결과는 tests/results/latest.txt |
| PR #3 (draft v0.1.0) | 대체 | 프로토타입·INTEGRATION.md는 가져오지 않고 21 문서 8장과 web으로 흡수: PR은 닫는 것을 권장 |

## 0.2 v0.3.1 검증 상태 요약 (이전)

| 대상 | 상태 | 내용 |
|---|---|---|
| 심층 조사 반영 (05·07·08·09·10·15·16·18·21·22·24, checks 78·troubles 35) | DOCUMENT (작성자 원문 대조) | 사실 오류 6건(A1~A6) 정정·보강 28건: 출처 S67~S89, 독립 재검증 **미실시** (사용자 요청 "검증은 나중에") |
| 곡 정보 (19·20, songs.json perform) | 출처 표기 (S90~S99, H-S) | 코드·키·템포·크레딧은 출처를 적은 것만 사실, 구간 순서·Scene 배치·연주법은 [추론]: 사용자 청취 확인 필요 (S-09) |
| 구간 스위치 계산 (build.py·app.js) | STATIC VERIFIED | 같은 Bank → FS 번호, 다른 Bank → "FS2 길게 → Bank, FS" (Rig 풋스위치 설정 기준), 갈 수 없는 Bank 전환은 빌드 오류: 기기에서 Hold 시간·On Release 타이밍은 HARDWARE TEST REQUIRED (H-15·HY-12) |
| 연주 화면·기기로 보내기·화면 개편 (web) | STATIC VERIFIED (브라우저 시험 W12) | Chromium·WebKit 자동 시험: 실제 아이폰 Safari·Claude 앱 화면 켜짐 유지·블루투스 페이지 페달은 **미확인** (H-20) |
| Dropbox 바로 전송 | **미구현** (준비 중) | .rig 형식 미공개·샘플 없음 → 샘플 1개 받은 뒤 v0.4.0 후보 (22 문서 P2) |
| 파일 정리 (126 → 57개) | STATIC VERIFIED | models_db.py 출력이 기존 DB와 바이트 단위로 같음, 검사기 입력 65개는 실행 때 생성해도 T2~T5 결과 동일, `build.py --check` 생성 구간 41개 최신 |
| 자동 시험 | 통과 | `python3 tests/run_tests.py` T1~T8 + test_web.py W1~W12 (Chromium 158·WebKit 26.6): 결과는 tests/results/latest.txt |

## 1. 문서·데이터별 상태

| 대상 | 상태 | 내용 |
|---|---|---|
| data/flexprime_models.json: 모델 이름·"Inspired by" | DOCUMENT VERIFIED | 공식 모델 페이지 파싱, 섹션 헤더 수와 대조: ReValver 44→48(5.0.0 추가 + 5.1.0 노트의 90 ACM 900, v0.3.0에서 분류를 ReValver Amp로 정정), Overdrive 16→18, Pitch 7→8 차이는 5.0.0 추가 모델로 설명됨 / DYNAMICS/EQ는 제목 (10)이나 실제 9개, 같은 페이지 목차는 "EQ (9)" → 제목 숫자 오기로 판단 [추론] / IR은 15묶음 × 20개 = 300개로 제목과 일치 |
| data/flexprime_models.json: Flex Prime 사용 가능 여부 | HARDWARE TEST REQUIRED | 공식 페이지는 Prime 기준, FAQ는 "Prime·Core와 같은 DSP, 보컬 FX 없음"만 기재 (모델 동일 여부 미기재) |
| data/block_params_community.json | HARDWARE TEST REQUIRED | Core 기기 API 덤프(커뮤니티), 5.1.0 이후 파라미터(BBD Delay Mode 등) 누락 |
| data/midi_cc.json | DOCUMENT VERIFIED | 매뉴얼 (4.21) 표에서 85개 추출, 동작은 HARDWARE TEST REQUIRED |
| 05 THR-II | DOCUMENT VERIFIED (사양, 흐름도는 매뉴얼 19쪽 그림을 직접 확인해 순서 정정, 모드별 FLAT은 20쪽 표로 확인) / HARDWARE TEST REQUIRED (AUX에 Speaker Tuning 적용 여부, AUX 재생 중 Auto Power Off) | |
| 06 THR-II 펌웨어 | 일부 DOCUMENT VERIFIED, 공백 구간 확인불가 | Yamaha 공식 changelog 없음 |
| 07 Flex Prime 기능 | DOCUMENT VERIFIED (매뉴얼 원문 대조) | Scene 재입력·Doubling 범위·Global EQ 헤드폰 적용은 미기재 → HARDWARE TEST REQUIRED |
| 08 Flex Prime 펌웨어 | DOCUMENT VERIFIED | 4.1.1·5.0.0·5.0.1 공개일 미기재 |
| 04 진단 절차·10 EQ 설정 | HARDWARE TEST REQUIRED | 절차는 근거 기반, 수치는 실험값 |
| 14·19 Rig 설계 | STATIC VERIFIED (이름·Scene 규칙·범위) / HARDWARE TEST REQUIRED (소리·CPU·전환) | 아래 2장 |
| tools/validate_rigdesign.py 0.2.0 (이전) | 외부 검토 반례 13개 중 12개를 통과시키던 결함 → v0.3.0에서 재작성 (26 문서 R10~R13) | — |
| 11 이펙트 사전 | STATIC VERIFIED (data/에서 자동 생성) | 이름·Inspired by는 공식, 파라미터는 커뮤니티 |
| 17·18·20·23·24 (v0.2.0 신규·보강) | 공식 기능 서술: DOCUMENT VERIFIED (매뉴얼·펌웨어 노트 대조, 독립 검토에서 출처 번호 3건 정정) / 곡·제품 정보: 언론·커뮤니티·판매처 근거 (독립 검토에서 표현 강도 4건 정정) / 동작: HARDWARE TEST REQUIRED (M-·N- 항목) | |
| web/index.html (v0.3.1) | STATIC VERIFIED, tests/test_web.py: Chromium 158·WebKit 26.6에서 각 1,699개 확인 (v0.3.1 W12: 구간·연주 화면·구간 편집·보내기 화면·액세서리·한국어 상태·글꼴 포함, v0.3.0은 1,560개) (10 Rig × 전체 Scene × 블록 상태·A/B 모델·캐비닛·마이크 정합, 진단 16카드 전체 열, 검색(문서 위치·파라미터 검색어 유지), 기록 저장·내보내기·복사·가져오기(파일·붙여넣기, 틀린 항목 건너뜀)·v0.2 이관·깨진 기록 백업·저장 실패 경고, Claude 아티팩트 모의 객체로 계정 저장소 불러오기·합치기·저장과 파일 저장 기능 있음/없음, 연습 모드(스위치·페달·Off Delay 타이머), 링크 242개가 모두 #이름 주소이고 열림, 문서 뷰어·파일 보기, 펌웨어 배지·Rig별 BPM, 320/375/390/430 px·844×390 가로 넘침 없음, 버튼·선택·입력·탭 44 px 이상, 외부 요청 0, 스크립트 오류 0) | 엔진·모의 객체 시험이며 iPhone Safari·Claude 앱 실기가 아님 → H-20 |
| tools/build.py 0.3.1 | STATIC VERIFIED: `--check`로 생성 구간 41개·11·12 문서·웹이 데이터와 같음을 확인, 교차 검사(곡↔Rig, 음량 목표↔Scene, 구간 Scene·Bank 전환 가능 여부·세트리스트, 체크·프리셋·튜토리얼 참조, 레시피 모델 이름·분류, 문서 링크, 변형 Rig의 선언 안 된 차이, 화면 주소 ID 형식, 단계별 minFw 형식) + T8 반례 5개 | 데이터가 틀리면 그대로 생성됨: 내용 정확성은 문서 대조로 판단 |
| tools/validate_rigdesign.py 0.3.0 | STATIC VERIFIED, tests/run_tests.py T1~T5: 프로젝트 Rig 10개, fixture 65개(오류 46·경고 10·정상 6·JSON 형식 오류 3, 깨짐·중복 키·NaN), 외부 검토 반례 14개 | 기기 지원·CPU·소리는 판정 불가 |
| 09·12·13·21 (v0.3.0 신규) | 09·21: DOCUMENT(매뉴얼 4.3.2·4.3.3·4.4.2·4.19.5 대조) / 12: 자동 생성 / 13: 레시피 40종 모델 이름은 build.py가 공식 목록과 대조, 값은 [실험값] | 전부 HARDWARE TEST REQUIRED |
| data/tutorials.json (24개) | DOCUMENT: 메뉴 경로는 매뉴얼 원문 기준 | 사용자 기기에서 실행한 단계 0개 |

## 2. Rig 설계 정적 검증 결과 (tools/validate_rigdesign.py v0.3.0: build.py가 실행 결과로 생성)

<!-- BEGIN GENERATED validation:summary -->
- 실행: `python3 tools/validate_rigdesign.py` (v0.3.1), ERROR 0건, 모든 Rig의 DEVICE SUPPORT = UNKNOWN, HARDWARE = TEST REQUIRED
- 판정 단계: SCHEMA(구조·자료형·중복 키·증거) → CATALOG(이름·분류·파라미터·프리셋) → RULES(Scene R2~R6·Bank·더블링·익스프레션·템포·펌웨어)
- 최소 FW = 쓰는 모델·기능이 처음 들어온 펌웨어(릴리스 노트 S02~S05, I-FW 항목): 기기 확인 아님

| Rig | 판정 | SCHEMA | CATALOG | RULES | 최소 FW | WARN |
|---|---|---|---|---|---|---|
| ANNIE | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| ASSASSIN | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| CORE-ALT-LITE-6 | STATIC PASS WITH WARNINGS | PASS | PASS | PASS WITH WARNINGS | 5.0.0 | W-EXP EXP A -> slot 1 Black Wah: parameter not in the community catalog, choose it on the device |
| CORE-ALT-LITE | STATIC PASS WITH WARNINGS | PASS | PASS | PASS WITH WARNINGS | 5.0.0 | W-EXP EXP A -> slot 1 Black Wah: parameter not in the community catalog, choose it on the device |
| HYSTERIA | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| LEMON-DT | STATIC PASS | PASS | PASS | PASS | 4.0.0 | — |
| LEMON | STATIC PASS | PASS | PASS | PASS | 4.0.0 | — |
| MASTER-D | STATIC PASS WITH WARNINGS | PASS | PASS | PASS WITH WARNINGS | 5.0.0 | W-EXP EXP A -> slot 1 Black Wah: parameter not in the community catalog, choose it on the device |
| MOTP | STATIC PASS | PASS | PASS | PASS | 5.0.0 | — |
| YOU | STATIC PASS WITH WARNINGS | PASS | PASS WITH WARNINGS | PASS | 5.1.0 | W-PARAM-KEY slot 9 BBD Delay: param 'Mode' not in the community catalog (check on the device) |

- 부정 입력 fixture 시험: `python3 tests/run_tests.py` → tests/results/latest.txt
<!-- END GENERATED validation:summary -->

- (v0.2.0 이력) 첫 실행에서 점8분음표를 "1/8D"로 적은 오류 3건 검출 → Tape Echo·BBD Delay의 옵션 표기 "3/16"으로 수정 후 통과 (Grain Delay·Multi Delay는 "1/8D" 표기: 블록마다 다름) [커뮤니티 S12, 화면 실기확인]
- 독립 검토 후 검사 항목 추가: 익스프레션 할당(대상 슬롯 존재, 모드별 개수, Auto-Engage 규칙, Off Pos·Off Delay, 힐 값과 블록 기본값 일치), Rig Tempo(Current/Fixed만), Scene 6개 이하
  - 추가 검사로 기존 설계의 오류 재현 확인: LEMON 볼륨 페달 대상 블록 없음(ERROR), YOU·ANNIE 힐 값 0 때문에 켜 둔 효과가 들리지 않음(WARN), HYSTERIA tempo "ms"(ERROR), Auto-Engage 할당 누락 3건(ERROR) → 모두 수정 후 통과
- 검증 범위: 블록·앰프·캐비닛·마이크 이름이 공식 목록에 있는지, 파라미터 키·범위·옵션, 슬롯 수 ≤ 14, Scene 규칙 R2·R3·R4·R6, 익스프레션, Rig Tempo
- 검증하지 못한 것: 앰프 블록 파라미터(모델마다 다름), 소리, CPU, 전환 끊김

## 3. 실기 검증 체크리스트 (모두 HARDWARE TEST REQUIRED)

<!-- BEGIN GENERATED checks:H -->
- 원천: `data/checks.json` 그룹 H, 결과(통과·실패·측정값·환경·증거)는 웹 매뉴얼에서 기록해 내보냄

| ID | 항목 | 관련 |
|---|---|---|
| H-01 | 사용자 THR-II 기종·펌웨어, Flex Prime 펌웨어 확인 | 05·06·08 |
| H-02 | Global EQ가 헤드폰 출력(방식 A)과 USB 1·2채널 녹음에도 걸리는지 · 매뉴얼은 1/4" 출력 대상만 기재 [공식 S01 4.18] | 05·07·10 |
| H-03 | 방식 A로 AUX 재생 중 THR Auto Power Off 동작 여부 (FLAT 모드 차이는 매뉴얼 표로 확인되어 항목 교체) | 05 |
| H-04 | 04 문서 E01~E16 진단 실행·기록 | 04 |
| H-05 | Para EQ Type1 "12dB" = 하이패스 여부, 블록 EQ Quality 방향 | 10 |
| H-06 | 켜진 Scene 재입력 동작 | 15 R7 |
| H-07 | Scene의 Doubling Switch만으로 앰프·캐비닛 A/B가 함께 바뀌는지, 전환 끊김 · 4.0.0 노트는 "풋스위치 또는 Scene"으로 전환 가능 [공식 S05], 매뉴얼 4.1.4는 풋스위치 할당만 기재 · YOU(v0.21.3): Scene Editor에서 A1 = A, A2·A3·B1 = B로 지정한 뒤 FS1→FS2에서 앰프가 82 LEAD 800으로 바뀌는지 | 15·19 |
| H-08 | Scene 블록 Preset 로드 시 끊김 | 15 |
| H-09 | Auto-Engage와 Scene Off 우선순위 | 16 X-02 |
| H-10 | Range 최소·최대·역방향 | 16 X-01 |
| H-11 | CC#21~26과 A1~B3 대응 | 17 |
| H-12 | 곡별 Rig CPU ≤ 85 %(안전 여유값 [추론]), n×n Scene 전환 | 19 S-01~S-03 |
| H-13 | Rig Tempo Fixed + Sync 딜레이 | 19 S-04 |
| H-14 | Drop Tune Down 1 코드 지연 | 19 S-05 |
| H-15 | Hold Functions의 View가 뱅크를 바꾸지 않는지 확인만 · 문서상 On Press에서 Bank B로 가는 길은 MIDI CC#20·CC#24~26뿐 [공식 S05·S01 4.21] | 15 |
| H-16 | 아이폰 Safari: 웹 Rig › 폰 리모컨대로 Userscripts 설정 (v0.20.2 첫 실기: ≡ 메뉴로 설치, http://headrushflexprime.local/api/v1의 404 JSON 위에 뜸, Rig 이름·칸·값 읽기 확인 [실기확인 사용자]) · 주소창이 https로 바뀌거나 몇 초 걸리는지 [S170] · 블록 하나의 값(ms·Hz·%)이 기기 화면 숫자와 같은지 → 복사본 만들기 → 기기에 TST-이름 Rig가 생겨 지금 Rig가 되는지 → 값 하나·켜기/끄기·빈 칸에 블록 넣기·빼기를 기기 소리·화면이 따라오는지 → 저장 → 다시 불러와 남았는지 · Scene을 바꾼 뒤 켜짐, 블록을 넣고 뺀 뒤 풋스위치 동작 · 결과를 대화에 한 줄씩 [커뮤니티 S166] | 22 3.2 |
| H-17 | Setlist 빈 칸([Empty])의 Stomp 모드 동작 | 19 7장 |
| H-18 | iPhone Safari로 Remote Editor 사용 가능 여부 (headrushflexprime.local 또는 IP로 편집·저장 · 공식 권장은 7" 이상 컴퓨터·태블릿 [공식 S01 4.22]) | 22 P1 |
| H-19 | 튜너에 들어간 직후 원음 뮤트 기본 상태 · FS1·Mute로 켜고 끄기, FS2 탭 템포는 매뉴얼 4.13에 있음 [공식 S01] | 14·15 |
| H-20 | 휴대폰 매뉴얼 동작: Claude 앱(아티팩트)·Safari·파일 앱 미리보기에서 검색·Scene·진단 기록·복사·저장·가져오기 · 재실행·다른 기기에서 기록 유지(계정 저장소) · 상단 가림 여부 | web/ |
| H-21 | LEMON A2 LEAD·A3 SOLO 리드 톤 (옥타브 선율이 끊기지 않고 이어지는지, 홀·딜레이 양, A1과 음량), CPU | 19 S-10·S-11 |
| H-22 | THR-II 펌웨어 버전을 본체(TAP 누른 채 전원 ON · 1세대 THR 방법 [S63], THR-II 매뉴얼 미기재)로 확인할 수 있는지, 표시 형식 · 금지 조합: TAP + USER MEMORY 1(업데이트 모드), USER MEMORY 1+3+5(메모리 초기화), Wireless TAP/TUNER 누른 채 전원 OFF(ECO 전환) | 05·06 |
| H-23 | On Press에서 불가한 Hold 기능 범위(모드 메뉴·튜너·루퍼·드럼머신·Practice Tool) · Stomp FS1+FS2·FS2+FS3 동시 누름(이전·다음 Rig) 동작 · 동시 누름 시 개별 스위치(Scene) 동작 · Setlist 순서 이동 · 대체 경로 | 07·13·15 |
| H-24 | CORE-ALT-LITE(On Press 3 Scene)·CORE-ALT-LITE-6(On Release 6 Scene): CPU, 3×3 / 6×6 전환, 수동 블록 상태 유지 | 13 |
| H-25 | Britz ANC1000XL3 3.5 mm 단자가 아날로그 헤드폰 입력을 받는지 (마이크 전용이면 E11용 헤드폰 별도 확보) | 04 E11 |
| H-26 | THR-II Wireless 하부 원형 표식 유무 → 2020 안전 공지 절차 결정 | 05·06 |
| H-27 | Date & Time > Show on Rig Edit Page를 On/Off로 바꿔 메인 화면 왼쪽 위 CPU 미터가 가려지는지 [공식 S01 4.19.1] | 07·19 |
| H-28 | Scene의 블록 Preset 로드가 저장 안 됨(*) 표시를 띄우는지 · *면 다른 Rig를 부를 때 저장 대화상자로 전환이 멈춤 [공식 S01 4.3.4] | 07·15 |
| H-29 | Confirm Unsaved = Off에서 편집한 Rig를 떠나면 편집이 말없이 버려지는지 | 07 |
| H-30 | L/Mono 출력만 꽂았을 때 R로 끝까지 패닝한 소리가 L에 합쳐지는지 (모노 FOH) | 07·09 |
| H-31 | 메트로놈 Output 선택지와 클릭이 Main 출력(FOH)으로 새는지 | 07·23 |
| H-32 | 아이폰 USB 오디오 인식 · USB-C–USB-B 케이블, GarageBand 입력 장치 이름, 1·2채널(처리음)·3채널(드라이) 선택 | 21 |
| H-33 | File Browser에서 Dropbox로 내보내기(Export) 버튼이 있는지 · 있으면 아이폰만으로 .rig를 꺼내는 유일한 길 | 21·22 |
| H-34 | Switch-Doubling의 꺼진 쪽 모델도 CPU를 쓰는지 (Stereo ↔ Switch로 바꿔 CPU 미터 비교) | 09·18 |
| H-35 | 블록(OUT 등) 설정 화면 안의 Save가 Rig가 아니라 블록 프리셋을 저장하는지 · 구형 기종 문서의 경고 [공식 S74] | 07·24 |
| H-36 | Setlist 진입(FS1) 뒤 풋스위치 모드(Rig·Stomp·Setlist 유지) · FS1 길게(All Rigs) 뒤도 동일 여부 · 4.5.4·4.9는 진입만 기재 [공식 S01] · 가상 기기는 Rig 모드 표시 | 07·21 |
| H-37 | 경로 변경(Straight ↔ Middle Split ↔ Immediate Split) 시 블록 위치 · * 표시 · MIX 앞뒤 이동 범위 · 4.3.2는 경로 모양만 기재 · 가상 기기는 칸 번호 유지 | 07·21 |
| H-38 | 잔향 4조합: Rig TAIL On/Off × 블록 Tails On/Off에서 블록 Off·Rig 전환 시 잔향 유지 여부 (4.1.3은 상호 영향 없음만 기재) · FX Loop·USB Audio·NAM 사용 시 끊김 | 07·18·21 |
| H-39 | FS1 Momnt 지정 시 FS1 길게(모드 선택) 차단 여부 · 4.6.1은 기본 Hold 기능 꺼짐만 기재 (예: FS2 Looper) · 차단 시 다른 경로(MIDI CC·화면) 확인 | 07·15·21 |
| H-40 | 사용자 실기 (2026-12-08): Hardware Assign에서 Scene이라고 써 있는 단추를 누르니 설정이 다 지워짐 · 남은 확인: 누른 스위치의 Scene만인지 Rig의 Scene 전체인지, 저장 전 Discard로 돌아오는지 · 고칠 때는 Edit만 누름 | 07·15·19 |

- Rig마다 따로 기록하는 항목 (체크 1개로 전 Rig 완료가 아님): H-12, H-24
<!-- END GENERATED checks:H -->

## 4. 독립 검토

- 별도 검토 에이전트(작성 과정을 보지 않은 에이전트)로 문서-원문 대조 검토 수행: 22건 지적 (높음 2, 중간 6, 낮음 14)
- 작성자가 원문(매뉴얼 PDF 그림·표, 펌웨어 노트, FAQ)으로 하나씩 재확인 후 반영 → 판정·반영 내역은 26_CHANGELOG
- v0.2.0 변경분 재검토(별도 에이전트): 14건 (중간 6, 낮음 8) → 원문(매뉴얼·펌웨어 노트·출처 웹페이지)으로 재확인 후 모두 반영, 내역은 26 문서
  - 확인된 범위: LEMON·LEMON-DT·MOTP 설계 파일과 19·20 표 일치(스크립트 대조), 18·23·24·17 5장의 공식 기능·펌웨어 버전, 풋스위치·메뉴 경로, 웹 매뉴얼 문자열 이스케이프·해시 이동·체크 저장·검색, 360·400 px 가로 스크롤 없음
- v0.3.0 변경분 독립 검토(별도 에이전트, 작성 과정 미참여): 18건 지적 → 원문(매뉴얼·펌웨어 노트·THR-II 매뉴얼·아티팩트 안내)으로 재확인, 18건 모두 확정 → 반영 (26 문서 IR-01~IR-18)
  - 반영 후 재검증(다른 별도 에이전트): 사용자 요청("검증은 나중에")으로 중단: **실시하지 않음**, 다음 버전에서 진행. 이번 반영의 근거는 작성자의 원문 재확인과 자동 시험(87/87)뿐
- v0.3.1 변경분(심층 조사 반영·곡 분석·웹 개편) 독립 검토: **실시하지 않음** (사용자 요청), 근거는 작성자의 원문 대조와 자동 시험뿐, 다음 검토 때 26 문서 v0.3.1 1~2장 표를 대상으로
- v0.1.0 검토 에이전트가 통과로 확인한 범위: 07·10·16·17 수치·메뉴 경로, 07·08·10 펌웨어 버전 귀속, MIDI CC 85개, 14·19 Scene O/X·Doubling 값과 JSON 일치(19의 HYSTERIA 표 ROOM-THR 누락 등 3건은 별도 지적), 딜레이 계산, 출처 번호 존재, 모델 이름
