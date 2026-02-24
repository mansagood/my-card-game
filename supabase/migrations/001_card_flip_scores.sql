-- 카드 뒤집기 게임 점수 테이블
-- Supabase 대시보드 > SQL Editor에서 실행

-- 점수 테이블 생성
create table if not exists public.card_flip_scores (
  id uuid primary key default gen_random_uuid(),
  player_name text,
  score int not null default 0,
  time_seconds int not null default 0,
  moves int not null default 0,
  created_at timestamptz not null default now()
);

-- 인덱스: 최신 순, 점수 순 조회용
create index if not exists idx_card_flip_scores_created_at
  on public.card_flip_scores (created_at desc);

create index if not exists idx_card_flip_scores_score
  on public.card_flip_scores (score asc);

-- RLS 활성화 (선택)
alter table public.card_flip_scores enable row level security;

-- 정책: 누구나 점수 조회 가능 (리더보드)
create policy "Allow public read"
  on public.card_flip_scores for select
  using (true);

-- 정책: 누구나 점수 삽입 가능 (게임 결과 저장)
create policy "Allow public insert"
  on public.card_flip_scores for insert
  with check (true);

-- 컬럼 설명
comment on table public.card_flip_scores is '카드 뒤집기 게임 점수 기록';
comment on column public.card_flip_scores.player_name is '플레이어 이름 (선택)';
comment on column public.card_flip_scores.score is '점수 (낮을수록 좋음: 예) moves*10 + time_seconds)';
comment on column public.card_flip_scores.time_seconds is '클리어까지 걸린 시간(초)';
comment on column public.card_flip_scores.moves is '카드 뒤집기 시도 횟수';
