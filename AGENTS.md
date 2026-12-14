# AGENTS.md — 포트폴리오 개편 시안 (portfolio-preview)

포폴 사이트를 OTT(넷플릭스·티빙)형으로 바꾸기 위한 **시안 사이트**. 다른 사람들에게 의견을 묻는 용도이고, 다 만든 뒤 **한 번에** 실제 포폴 사이트로 옮긴다.

- 시안 주소: https://rlaalswo4942.github.io/portfolio-preview/ (이 저장소 `main` → GitHub Pages, 공개 저장소, `noindex`)
- 실제 포폴: https://rlaalswo4942.github.io/portfolio-site/ (저장소 `rlaalswo4942/portfolio-site`)
- 시작: 2026-12-14 (서브 PC). 이 문서가 인계 문서다 — 메인 PC에서는 이것부터 읽는다.

## ⚠ 절대 규칙

1. **실제 포폴 사이트(portfolio-site)는 이관 전까지 건드리지 않는다.** 명함 QR(`mkim.vercel.app` → portfolio-site)이 실제로 쓰이고 있다. 개편 작업은 전부 이 저장소에서만 한다.
2. 작업 시작 전 `git pull` (서브·메인 PC 둘 다에서 작업함). 끝나면 커밋·push = 백업.
3. 공개 저장소다. 비밀값·개인 정보를 넣지 않는다. 예시로 만든 화면은 "예시·임시"라고 밝힌다.

## 구조

```
index.html            시안 전체 (CSS·JS 한 파일)
study-frame.png       스터디 프레임 포스터용 캡처 (2026-12-14 ai-hackathon-notes 첫 화면)
tools/shots.mjs       화면 확인: 상태별 8장면 PNG
tools/record.mjs      시연 영상 녹화 (프레임 + list.txt)
demo/preview-demo.mp4 시연 영상 (약 25초, 1920×1080)
```

- **내용은 실제 포폴에서 불러온다.** `BASE = 'https://rlaalswo4942.github.io/portfolio-site/'`에서
  - `index.html`의 `section.category`·`a.card` → 아래 카테고리 목록(제목·설명·상태)
  - `projects/<slug>.html`의 `.wrap` → 상세 창 본문(헤더·hook은 창 머리로 옮기고, 상대 경로는 절대 경로로 바꿈)
  - `assets/img/…`, `assets/video/…` → 포스터·인트로
  그래서 포폴 내용을 고치면 시안에도 바로 반영된다. 같은 내용을 시안에 다시 적지 않는다.
- **1차 라인업**은 `index.html`의 `LINEUP` 배열 하나만 고치면 바뀐다: `slug`·`title`·`sub`·`poster`·`tint`·`intro`.
  - `intro.video` = 실제 영상, `intro.slides` = 사진을 천천히 넘김(Ken Burns), 없으면 제목 애니메이션 + 노란 "임시 — 인트로 영상 제작 예정" 표시.
- 상세 창 주소는 `#p/<slug>` (링크 공유·뒤로 가기 됨). Esc·✕·바깥 누르기로 닫힘.
- 움직임: 포스터 마우스 올림 = 1.09배 + 흰 테두리, 나머지는 어두워짐, 위 큰 화면(빌보드)이 그 작품으로 바뀜. 누르면 카드 자리에서 창으로 커짐. `prefers-reduced-motion`이면 움직임 끔. 휴대폰은 포스터를 옆으로 밀어 넘김.

## 현재 상태 (2026-12-14)

| 라인업 | 작품 | 포스터 | 인트로 |
|---|---|---|---|
| 01 | Pia (`pia`) | 실제 화면 | 실제 영상 hud-demo.mp4 |
| 02 | 삐봇 (`bbibot`) | **임시**(색+글씨) | **임시**(제목 애니메이션) |
| 03 | 잃어버린 조각 (`escape-room`) | 실제 화면 | 사진 5장 넘김 |
| 04 | 스터디 프레임 (`study-frame`) | 사이트 캡처 | 캡처 1장 |
| 05 | 시선 마우스 (`eye-mouse`) | **임시**(색+글씨) | **임시**(제목 애니메이션) |

- 라인업 5개는 Claude가 제안한 안이고 **사용자 확정 전**이다(의견 수렴 중).
- 사용자 결정 대기: ① 라인업 구성 ② 어두운 극장풍(지금) vs 지금 포폴 같은 흰 바탕 ③ 인트로 영상 없는 작품을 임시 화면으로 낼지, 영상을 다 만든 뒤 낼지.
- 반영된 수정: "1차 라인업" 제목 삭제(인트로 보기 버튼과 겹침), 빌보드 아래 여백 9vh(라인업 줄이 -6vh 겹쳐 올라가므로 여백이 겹침보다 커야 버튼을 안 덮음).

## 남은 일

- [ ] 사용자 결정 ①②③ 받기
- [ ] 삐봇·시선 마우스 세로 포스터 이미지, 인트로 영상(15~30초 화면 녹화)
- [ ] 잃어버린 조각·스터디 프레임 인트로 영상(지금은 사진 넘김)
- [ ] 이미지·영상 규칙은 portfolio-site AGENTS.md와 같게: webp, mp4(ffmpeg H.264 `-crf 28 -movflags +faststart -an`, 가로 1280), 표지 `*-poster.webp`
- [ ] 다 되면 아래 '이관 절차'

## 이관 절차 (한 번에)

1. portfolio-site에서 `git fetch && git log HEAD..origin/main` 확인(다른 기기 커밋).
2. 시안 `index.html`을 portfolio-site `index.html`로 옮긴다. 이때 반드시:
   - `BASE`를 빈 문자열(같은 사이트)로 — 경로는 `assets/…`, `projects/…`.
   - **카테고리 목록을 정적 HTML로 바꾼다.** 지금은 옛 `index.html`의 카드를 fetch해서 그리는데, 새 index.html로 바꾸면 읽어 올 옛 카드가 사라진다. 카드 30개를 새 마크업에 직접 넣는다(JS 없이도 목록이 보이게).
   - 상세 창의 fetch는 `projects/<slug>.html` 그대로 쓰면 된다(상세 페이지 30개는 그대로 둠, 직접 열어도 작동).
   - `noindex`·"개편 시안" 표시·`[개편 시안]` 제목 빼기. 원래 head(설명·파비콘)와 hero(이름·역할·소개)·footer(메일·mkim.vercel.app) 내용 살리기.
   - `study-frame.png` 등 시안 전용 이미지는 `assets/img/<slug>/*.webp`로 옮기기.
3. portfolio-site AGENTS.md의 구조·디자인 설명(화이트+#111 모노크롬, `.grid`/`a.card`)을 새 구조로 고치기.
4. push → `gh api repos/rlaalswo4942/portfolio-site/pages/builds/latest`가 `built` → `https://mkim.vercel.app`이 새 화면으로 넘어오는지 확인(QR 경로).
5. 시안 저장소는 사용자에게 물어보고 보관 또는 삭제.

## 확인 도구 (Node 22+, Chrome, ffmpeg)

출력 폴더는 저장소 밖(예: 임시 폴더)에 둔다.

```bash
# 화면 확인 — 배포본 / 로컬 파일
node tools/shots.mjs <출력폴더> 1440 900
URL="file:///<저장소 경로>/index.html" node tools/shots.mjs <출력폴더> 390 844
# 크롬 위치가 다르면 CHROME="<chrome.exe 경로>" 를 앞에 붙임
```

시연 영상:

```bash
node tools/record.mjs <프레임폴더>
ffmpeg -f concat -safe 0 -i <프레임폴더>/list.txt -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 20 -movflags +faststart -an 시연.mp4
```

- 헤드리스 크롬은 커서를 안 그려서 `record.mjs`가 흰 화살표 커서와 누름 표시를 페이지에 그려 넣는다.
- 길이는 장면 대기 시간(`sleep`)으로 조절. 2026-12-14 사용자 요청은 "20초 정도".
