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
study-frame.png       스터디 프레임 패널·상세 창용 캡처 (2026-12-14 ai-hackathon-notes 첫 화면)
front-*.webp          첫 화면 패널 그림(배경을 오려 낸 것) — pia(실제 화면 02-wake의 홀로그램 구)·bbibot(앱 캐릭터 원본)·room(회전 영상 첫 장면)·brain(뇌 모형 렌더)
bbibot.webp · brain-assist.webp · escape-room.webp  예전 2:3 포스터(2026-12-17부터 화면에서 안 씀, 되돌릴 때 대비해 남김)
tools/shots.mjs       화면 확인: 상태별 8장면 PNG
tools/record.mjs      시연 영상 녹화 (프레임 + list.txt)
tools/escape-spin.mjs 잃어버린 조각 회전 영상 (게임 dist 폴더를 읽어 프레임 촬영 → mp4·표지, 약 2분)
tools/edit-test.mjs   편집자 모드 자동 시험 49항목
layout.json           (있으면) 편집자 모드로 맞춘 배치 — 모두에게 적용
demo/preview-demo.mp4 시연 영상 (약 25초, 1920×1080)
```

- **내용은 실제 포폴에서 불러온다.** `BASE = 'https://rlaalswo4942.github.io/portfolio-site/'`에서
  - `index.html`의 `section.category`·`a.card` → 아래 카테고리 목록(제목·설명·상태)
  - `projects/<slug>.html`의 `.wrap` → 상세 창 본문(헤더·hook은 창 머리로 옮기고, 상대 경로는 절대 경로로 바꿈)
  - `assets/img/…`, `assets/video/…` → 포스터·인트로
  그래서 포폴 내용을 고치면 시안에도 바로 반영된다. 같은 내용을 시안에 다시 적지 않는다.
- **1차 라인업**은 `index.html`의 `LINEUP` 배열 하나만 고치면 바뀐다: `slug`·`title`·`sub`·`art`(패널 그림)·`tint`(패널 색)·`intro`.
  - `intro.video` = 실제 영상, `intro.slides` = 사진(여러 장이면 넘김, 확대 효과는 2026-12-15 사용자 지시로 뺌 — 영상 만들 때까지), 없으면 제목 애니메이션 + 노란 "임시 — 인트로 영상 제작 예정" 표시.
- **첫 화면(2026-12-17 사용자 시안 그림: 금색 장식 테두리 + 세로 패널 5장 + 아래 가운데 제목 판)**: `.front`. 구성만 따르고 장식은 전부 직접 그린 SVG(원본 그림·로고·캐릭터는 쓰지 않음). 1440 기준 높이 722라 보통 PC 화면에 한 번에 들어온다.
  - 패널(`.poster`, `posterHTML()`) = 작품 색(`tint`) 바탕 + 무늬 + 그림(`art`, 실제 화면·실제 자료에서 오린 것. 없으면 선 그림 `MOTIF`) + 금색 틀 + 로마 숫자·제목·부제. 그림은 실제 사용 화면·자료로 만든다(2026-12-14 방침). 잃어버린 조각은 방이 잘리지 않게.
  - 제목 판(`.plaque`, `plaque()`): 평소 "김민재의 프로그램", 패널에 마우스를 올리면 그 작품의 분야·상태·이름·한 줄 소개.
- **분야별 목록(2026-12-17 사용자 시안 그림: 어두운 판 + #번호 정보 칸 + 큰 영문 글자가 든 색 띠)**: 라인업 5개를 뺀 25개. 분야마다 판(`.cat`) 한 장, 두 세로줄 가운데 짧은 쪽에 차례로 붙인다. 줄(`.tile`, `rowHTML()`) = `#001` 번호·이름·종류·상태·작은 그림 + 색 띠(큰 영문 글자 `wordOf()`, 선 그림 `MOTIF`, 제목, 설명).
  - 큰 글자는 slug 앞 낱말 4글자, 알아보기 어려운 것만 `WORD`에 적음. 색은 분야 `HUES` + 순서별 22° 차이. 새 작품이 포폴에 추가되면 자동으로 줄이 생긴다(전용 선 그림은 `MOTIF`에 100×100 SVG 경로로 추가).
  - 실제 화면 그림이 준비된 작품은 선 그림 자리에 넣을 수 있다(아직 없음).
- 글꼴: 본문 Pretendard, 첫 화면 제목 Noto Serif KR·Cinzel, 목록 큰 글자 Anton(Google Fonts).
- **화면 비율 고정(2026-12-14)**: `#page`(위 메뉴·큰 화면·라인업·목록)를 가로 1440px 기준으로 그리고 `fitPage()`가 화면 폭에 맞춰 `zoom`으로 통째로 확대·축소한다 → PC·모니터·휴대폰 어디서나 모든 객체의 크기·위치 비율이 같다(사용자 지시). 그래서 `#page` 안 CSS에는 `vw`·`vh`·`clamp`·화면 폭 조건(@media)을 쓰지 않는다(1440 기준 px·rem만). 상세 창(`#modal`)과 편집 패널은 확대·축소하지 않고 기기에 맞춰 읽기 좋게 둔다.
  - 휴대폰(390px)에서는 PC 화면이 약 27%로 줄어 글씨가 아주 작다 — 사용자가 "기기 상관없이 같은 화면"을 원해 그렇게 함. 바꾸자는 의견이 나오면 휴대폰만 따로 배치하는 방식은 사용자 결정.
- **편집자 모드 (Ctrl+E, 2026-12-14)**: `data-edit="이름"`이 붙은 객체마다 위치(x, y)·전체 크기(s)·가로(w)·세로(h)를 바꾼다.
  - 조작: 누르기 = 선택, 끌기 = 이동, 노란 점 끌기 = 전체 크기, 흰 점 끌기 = 가로만(오른쪽)·세로만(아래), 방향키 1px(Shift 10), +/−, Delete = 원래대로, Ctrl+Z, Esc, '바깥 객체 선택'(예: 제목 → 카드). 편집 중엔 링크·창 열기 막힘. 단축키는 한글 입력 상태에서도 되게 `e.code === 'KeyE'`.
  - **Enter = 저장**(이 브라우저 localStorage `pp-layout-2` — 2026-12-17 화면 구성이 바뀌어 예전 `pp-layout`은 안 읽음). 저장 전엔 패널에 "● 저장 안 됨". 저장 안 하고 Ctrl+E로 끄면 저장할지 묻고, 창을 닫으려 하면 경고.
  - **같은 줄 함께**(패널 체크, 기본 켬): 같은 줄 객체는 `data-group`으로 묶여 함께 바뀐다 — `g:lineup:<부품>`(라인업 패널 5개의 같은 부품), `g:tile:<부품>`(아래 목록 25줄의 같은 부품: info·word·motif·title·desc), `g:lineup-card`·`g:tile-card`(카드), `g:cat-head`·`g:cat-desc`. 같이 바뀌는 객체는 옅은 노란 테두리. 끄면 그 객체 하나만(`p:<slug>:<부품>`, 목록 줄 `r:<slug>:<부품>`, `card:<slug>`, 첫 화면 `front:*`·제목 판 `bb:*`). 최종 값 = 묶음 값 + 개별 값(크기는 곱).
  - **카드 묶음 크기 = 칸 크기**: `g:lineup-card`·`g:tile-card`의 크기는 `scale`이 아니라 CSS 변수 `--lineup-s`(칸 폭)·`--tile-s`(줄 전체 `zoom`)를 바꿔 줄이 다시 배치된다(겹치지 않음). 포스터 안 부품은 포스터 폭 기준(`cqw`)이라 카드가 줄면 같은 비율로 같이 준다.
  - **가로·세로 따로(2026-12-17 사용자)**: `w`·`h`는 `s`에 곱하는 배율(1이면 저장 안 함 → 예전 layout과 호환). 카드·배경 그림은 찌그러지지 않게 실제 상자 크기를 바꾸고(`BOX`, 배경은 `inset`), 글자·그림은 `scale`로 늘인다. 카드 묶음은 `--lineup-w/h`·`--tile-w/h`로 칸을 다시 배치. 포스터 안 글씨는 포스터 폭 기준이라 가로를 바꾸면 같이 커지거나 준다. 목록 카드 세로는 글 높이보다 작아지지 않음.
  - **여러 개 선택(2026-12-17 사용자)**: 빈 곳(객체 밖, 카드 사이, 제목·설명 줄의 글자 없는 오른쪽)을 끌면 사각형 안에 **다 들어온** 객체가 모두 선택된다(`multi`, 패널·줄 같은 바깥 객체가 하나라도 들어오면 안쪽 부품은 뺌). 고른 전체를 한 덩어리로 보고 왼쪽 위 기준으로 크기·간격을 같은 비율로 바꾼다(`multiApply`) — 노란 점·흰 점·끌어 이동·방향키·+/−·Delete·패널 모두 됨. 이때 '같은 줄 함께'는 무시하고 개별 이름으로 저장, 패널 값은 '지금에서 얼마나'(0 / 100%).
  - 단위: 포스터 안 부품 = 포스터 폭의 %(`cqw`), 나머지 = 1440 기준 px. 둘 다 화면 크기에 비례.
  - 모두에게 적용: 패널의 '파일로 저장'으로 받은 `layout.json`을 저장소 맨 위에 커밋·push. 페이지는 localStorage가 있으면 그것을, 없으면 `layout.json`을 쓴다. '저장소 기준으로' = localStorage 지우고 다시 불러오기.
  - 공개 사이트라 누구나 Ctrl+E를 누를 수 있지만, 바뀐 내용은 그 사람 브라우저에만 남는다.
- 상세 창 주소는 `#p/<slug>` (링크 공유·뒤로 가기 됨). Esc·✕·바깥 누르기로 닫힘.
- 움직임: 패널 마우스 올림 = 살짝 떠오르고 금빛, 나머지는 어두워짐, 제목 판이 그 작품 소개로 바뀜. 누르면 카드 자리에서 창으로 커짐. `prefers-reduced-motion`이면 움직임 끔.

## 현재 상태 (2026-12-17)

| 라인업 | 작품 | 첫 화면 패널 그림 | 인트로 |
|---|---|---|---|
| 01 | Pia (`pia`) | `front-pia.webp` | 실제 영상 hud-demo.mp4 |
| 02 | 삐봇 (`bbibot`) | `front-bbibot.webp`. 예전 포스터 = 실제 앱 화면 `bbibot.webp`(스토어 등록용 스크린샷 '파일을 나르는 삐봇'을 2:3으로 자르고 바닥색을 아래로 늘림, 원본: 바탕화면 정리/폴더/삐봇 등록용/02_스크린샷) | **임시**(제목 애니메이션) |
| 03 | 잃어버린 조각 (`escape-room`) | `front-room.webp` — 방 전체가 보이게(2026-12-17 사용자) | 실제 영상 `escape-room-spin.mp4`(60초 무음 반복, 2026-12-17 사용자) — 실제 게임 S01~S05가 기본 시점 높이 그대로 12초에 한 바퀴씩. 방 전체가 보이게 `intro.whole`(소리 버튼 없음, 아래 그라데이션 얇게) |
| 04 | 스터디 프레임 (`study-frame`) | 사이트 캡처 `study-frame.png`를 기울여 두 장 | 캡처 1장 |
| 05 | 보조 뇌 (`brain-axiom` 상세 페이지 사용) | `front-brain.webp`. 예전 포스터 = `brain-assist.webp` — 뇌 모형 렌더(brain_model, 엔진 신호 색 · 피아_공모전영상/영상_테스트/원본/brain/f0380.png) 위에 2026-12-14 이 저장소 작업 때 실제로 나온 보조 뇌 check·log 출력 터미널을 겹침(원본 `tools/brain-assist-poster.html`, 크롬 800×1200 캡처) | 사진 1장 `brain-assist-stage.webp`(같은 재료 가로 16:9, 원본 `tools/brain-assist-stage.html` — 뇌는 f0380 전체 프레임을 1920 폭으로 씀) |

- 라인업 5개는 Claude가 제안한 안에서 출발. 2026-12-14 사용자: 시선 마우스는 라인업에서 제외, 그 자리에 보조 뇌. 보조 뇌 전용 상세 페이지는 아직 없어 상세 창은 portfolio-site `projects/brain-axiom.html`(신경망 모방 자동화 체계) 내용을 보여 준다.
- 사용자 결정 대기: ① 라인업 구성 ② 인트로 영상 없는 작품을 임시 화면으로 낼지, 영상을 다 만든 뒤 낼지.

## 남은 일

- [ ] 사용자 결정 ①② 받기
- [ ] (선택) 분야별 목록의 선 그림을 실제 화면·대표 이미지로 바꾸기
- [ ] 편집자 모드로 맞춘 배치를 `layout.json`으로 저장소에 올리기(사용자가 할 때)
- [ ] 삐봇·시선 마우스 인트로 영상(15~30초 화면 녹화)
- [ ] 스터디 프레임 인트로 영상(지금은 사진) — 잃어버린 조각은 2026-12-17 완료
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
   - `layout.json`도 함께 옮기고, 편집자 모드를 실제 사이트에 남길지 사용자에게 묻기(남기면 방문자도 Ctrl+E로 켤 수 있음 — 저장은 각자 브라우저뿐).
3. portfolio-site AGENTS.md의 구조·디자인 설명(화이트+#111 모노크롬, `.grid`/`a.card`)을 새 구조로 고치기.
4. push → `gh api repos/rlaalswo4942/portfolio-site/pages/builds/latest`가 `built` → `https://mkim.vercel.app`이 새 화면으로 넘어오는지 확인(QR 경로).
5. 시안 저장소는 사용자에게 물어보고 보관 또는 삭제.

## 확인 도구 (Node 22+, Chrome, ffmpeg)

출력 폴더는 저장소 밖(예: 임시 폴더)에 둔다.

```bash
# 편집자 모드 시험 — 매번 새 빈 폴더('전부 통과'여야 함, 49항목)
node tools/edit-test.mjs <새 폴더>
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
