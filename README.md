# vibe_27 – 카드 뒤집기 게임 (Sequential Thinking 기획)

가장 간단한 웹 기술(HTML/CSS/JS + Canvas)과 Supabase를 사용한 **카드 뒤집기 게임** 프로젝트입니다.

## 실행 방법

1. **로컬에서 실행**  
   - **vibe_27** 폴더에서 **run.bat** 더블클릭 또는 PowerShell에서 `.\run.ps1` 실행.  
   - 터미널에 나오는 주소를 **그대로** 브라우저 주소창에 입력하세요.  
     - 예: `http://localhost:3000/` 또는 포트가 바뀌면 `http://localhost:65509/` 처럼 표시된 주소  
   - **주의**: `http://localhost:3000/` 에서 **링크를 눌러서** 들어가면 동작하지 않을 수 있습니다. (3000번 포트에 다른 앱이 떠 있을 수 있음.) **vibe_27에서 run.bat/run.ps1을 실행한 뒤, 터미널에 찍힌 주소(예: localhost:65509)를 주소창에 직접 입력**하면 게임이 열립니다.

2. **Supabase 연동 (점수 저장·리더보드)**  
   - **SUPABASE_URL / API 키 확인 방법** (Supabase 대시보드):  
     1. [https://supabase.com/dashboard](https://supabase.com/dashboard) 접속 후 로그인  
     2. 사용할 **프로젝트** 클릭 (예: card-flip-game — 테이블이 있는 프로젝트)  
     3. 왼쪽 아래 **⚙️ Project Settings**(톱니바퀴) 클릭  
     4. 왼쪽 메뉴에서 **API** 클릭  
     5. **Configuration** 섹션의 **Project URL** 옆 **복사** 버튼 클릭 → `config.js`의 `SUPABASE_URL`에 붙여넣기 (형식: `https://xxxx.supabase.co`)  
     6. **Project API keys** 섹션에서 **anon** / **public** 옆 눈 아이콘 클릭 후 **복사** → `config.js`의 `SUPABASE_ANON_KEY`에 붙여넣기  
     (프로젝트 이름은 myfirsttoken, card-flip-game 등 다를 수 있음. 테이블이 있는 프로젝트를 선택하면 됨.)  
   - **반드시** 같은 대시보드에서 **SQL Editor** → `supabase/migrations/001_card_flip_scores.sql` 내용 붙여넣고 **Run** 해서 테이블 생성.  
   - 설정 전에는 게임만 가능하고, 리더보드는 "설정하세요" 안내가 나옵니다.

3. **DB에 저장이 안 될 때**  
   - 클리어하면 **자동으로** 한 번 저장을 시도합니다. 모달에 "저장 실패: ..." 가 뜨면 내용을 확인하세요.  
   - **F12 → Console** 에서 `Supabase insert error` 로그를 확인하면 원인 파악에 도움이 됩니다.  
   - **"Failed to fetch" / 네트워크 오류**: (1) 인터넷 연결 확인 (2) [Supabase 대시보드](https://supabase.com/dashboard)에서 프로젝트가 **일시중지(Paused)** 상태면 **Restore**로 재개 (3) `config.js`의 `SUPABASE_URL`이 `https://프로젝트ID.supabase.co` 형식인지 확인 (4) `http://localhost:3000`으로 접속했는지 확인(파일 직접 열기 `file://` 은 실패함).  
   - 테이블이 없다는 메시지가 나오면: Supabase **SQL Editor**에서 `001_card_flip_scores.sql` 을 실행했는지 확인하세요.  
   - 401/API 키 오류가 나오면: **Project Settings → API** 에서 URL과 anon/publishable 키를 다시 복사해 `config.js`에 넣고 새로고침하세요.

## 기능

- **게임**: 4×4 카드, 같은 그림 짝 맞추기, 뒤집기 애니메이션
- **시도 횟수·시간**: 실시간 표시, 클리어 시 점수 계산 (moves×10 + time_seconds, 낮을수록 좋음)
- **기록 저장**: 클리어 후 이름 입력(선택) → Supabase `card_flip_scores`에 저장
- **리더보드**: 상위 10명 조회·표시 (점수·시도·시간)

## 배포 (Deploy)

정적 파일(HTML/JS/CSS)만 있으므로 **무료 정적 호스팅**에 올리면 됩니다. Supabase는 이미 클라우드에 있으므로 그대로 두고, **vibe_27 폴더**만 배포하면 됩니다.

| 서비스 | 특징 | 배포 난이도 |
|--------|------|-------------|
| **[Vercel](https://vercel.com)** | 무료, Git 연동 자동 배포, HTTPS 기본 | ⭐ 추천 |
| **[Netlify](https://www.netlify.com)** | 무료, 드래그 앤 드롭 또는 Git 연동 | ⭐ 추천 |
| **[GitHub Pages](https://pages.github.com)** | 무료, GitHub 저장소와 연동 | ⭐ |
| **[Cloudflare Pages](https://pages.cloudflare.com)** | 무료, CDN 빠름 | ⭐ |

**공통 준비**

- 배포할 **vibe_27** 폴더에 `config.js`가 들어 있고, `SUPABASE_URL` / `SUPABASE_ANON_KEY` 가 이미 넣어져 있어야 합니다. (anon 키는 클라이언트용이라 배포해도 됩니다.)
- Supabase 대시보드에서 **Authentication → URL Configuration** 에 배포된 사이트 주소를 **Redirect URL**에 추가해 두면 좋습니다(필수는 아님).

**Vercel 예시**

1. [vercel.com](https://vercel.com) 가입 후 **Add New → Project**
2. GitHub에 vibe_27 올려두었다면 저장소 연결, 아니면 **Upload**로 vibe_27 폴더 압축 후 업로드
3. **Root Directory**를 `vibe_27` 로 지정 (저장소 루트가 cursorstudy면)
4. Deploy 후 나온 URL(예: `https://vibe-27-xxx.vercel.app`)로 접속

**Netlify 예시**

1. [netlify.com](https://www.netlify.com) 가입 후 **Sites → Add new site → Deploy manually**
2. **vibe_27** 폴더 전체를 드래그 앤 드롭으로 업로드
3. 배포 완료 후 나온 URL로 접속

배포 URL만 알면 다른 사람도 같은 Supabase DB를 쓰는 게임을 할 수 있습니다.

## 개발 계획

**`PLAN_SequentialThinking.md`** 에 Sequential Thinking 방식으로 정리한 개발 계획이 있습니다.

## 파일 구조

```
vibe_27/
  index.html       # 진입점, 게임·리더보드·모달
  game.js          # 게임 로직, moves·시간 측정, 클리어 시 gameApi.onWin 호출
  supabase.js      # Supabase 클라이언트, insertScore, fetchLeaderboard
  config.js        # SUPABASE_URL, SUPABASE_ANON_KEY (config.example.js 참고)
  config.example.js
  supabase/migrations/001_card_flip_scores.sql
```
