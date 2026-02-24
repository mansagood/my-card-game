# Sequential Thinking: 카드 뒤집기 게임 개발 계획서 (vibe_27)

## 1단계: 목표 정의

- **산출물**: 카드 뒤집기(메모리 게임) 웹 사이트 — 같은 그림 짝 맞추기
- **범위**: 단일 페이지, 로컬/정적 호스팅 가능, 점수·리더보드는 Supabase 저장
- **제약**: 가장 간단한 웹 기술만 사용 (프레임워크 없이 HTML/CSS/JS 또는 Canvas)

## 2단계: 기술 선택

| 항목 | 선택 | 이유 |
|------|------|------|
| 프론트엔드 | HTML + CSS + JavaScript (또는 Canvas) | 빌드 도구 없이 브라우저만으로 동작, 학습·배포 단순 |
| 데이터베이스 | Supabase | 관리형 Postgres, 무료 티어, REST/JS 클라이언트 제공 |
| 인증 | 없음 (선택 시 나중에 추가) | 1차 목표는 익명 점수 저장·리더보드 |
| 배포 | 정적 호스팅 (GitHub Pages, Netlify 등) | HTML/JS/CSS만 있으면 됨 |

## 3단계: 데이터 모델 (Supabase)

- **테이블**: `public.card_flip_scores` (이미 마이그레이션 존재 시 재사용)
  - `id` (uuid, PK)
  - `player_name` (text, 선택) — 리더보드 표시용
  - `score` (int) — 낮을수록 좋음, 예: `moves * 10 + time_seconds`
  - `time_seconds` (int) — 클리어까지 걸린 시간(초)
  - `moves` (int) — 카드 뒤집기 시도 횟수
  - `created_at` (timestamptz)
- **RLS**: 모든 사용자 `SELECT`(리더보드 조회), `INSERT`(점수 저장) 허용

## 4단계: 기능 순서

1. **게임 코어**
   - 카드 그리드(예: 4×4, 8쌍) 생성 및 셔플
   - 카드 클릭 → 뒤집기 애니메이션 → 두 장 비교
   - 짝 맞으면 유지, 틀리면 잠시 후 다시 뒤집기
   - 모두 맞추면 클리어 처리

2. **게임 메타**
   - 시도 횟수(moves) 카운트
   - 클리어 시간(time_seconds) 측정 (시작~마지막 짝 맞춤)

3. **Supabase 연동**
   - 환경 변수: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (또는 `SUPABASE_*`)
   - 클리어 시 `score = moves * 10 + time_seconds` 계산 후 `card_flip_scores`에 `INSERT`
   - (선택) 클리어 후 플레이어 이름 입력 모달/폼

4. **리더보드**
   - 페이지 로드 또는 전용 버튼으로 `card_flip_scores`에서 `score ASC`, `limit 10` 조회
   - 상위 10명 표시 (이름, 점수, 시간, 시도 횟수)

5. **UI 마무리**
   - 다시 하기 버튼 (게임만 리셋, 타이머/카운트 초기화)
   - (선택) 난이도: 4×4 / 6×6 등

## 5단계: 구현 우선순위

- **필수**
  - 카드 뒤집기 게임 로직 (짝 맞추기, moves 카운트)
  - 클리어 시간 측정
  - Supabase에 점수 INSERT
  - 리더보드 조회 및 표시
- **선택**
  - 플레이어 이름 입력
  - 난이도 선택
  - 애니메이션 다듬기

## 6단계: 안정성·단순성 원칙

- **프론트**: Vanilla JS 유지. React/Vue 등 도입하지 않고 한두 개의 `.html` + `.js` (또는 Canvas 한 파일)로 유지하면 디버깅·호스팅이 단순함.
- **Supabase**: `@supabase/supabase-js`만 사용. anon key로 읽기/쓰기만 하므로 별도 백엔드 불필요.
- **환경 변수**: 로컬은 `.env` + `.env.example`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 문서화. 정적 배포 시 빌드 도구가 있다면 해당 도구의 env 주입 방식 사용.
- **에러 처리**: Supabase insert/select 실패 시 콘솔 로그 + 사용자에게 "기록 저장 실패" 등 짧은 메시지 표시.

## 7단계: 폴더/파일 구조 제안

```
vibe_27/
  index.html          # 진입점, 캔버스 또는 카드 그리드
  game.js             # 게임 로직, 타이머, moves
  supabase.js         # Supabase 클라이언트 초기화, insertScore(), fetchLeaderboard()
  .env.example        # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
  supabase/
    migrations/
      001_card_flip_scores.sql   # 기존 card-flip-game과 동일 스키마 재사용 가능
```

기존 `card-flip-game` 프로젝트가 이미 Canvas + `game.js`로 동작 중이므로, **vibe_27**에서는 동일한 게임 로직을 가져오고 `supabase.js`와 리더보드 UI만 추가하는 방식으로 진행하면 가장 빠름.

---

이 계획서대로 진행하면 "가장 간단한 웹 기술(HTML/CSS/JS 또는 Canvas) + Supabase"로 카드 뒤집기 게임과 리더보드를 완성할 수 있습니다.
