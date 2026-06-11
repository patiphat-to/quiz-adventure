-- Quiz Adventure - Supabase schema

create extension if not exists "uuid-ossp";

-- Users table
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  username text unique not null,
  display_name text not null,
  qr_token text unique,
  created_at timestamptz not null default now()
);

-- Sessions table (for QR login)
create table if not exists sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  qr_token text unique not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Scores table
-- Only the first attempt per (user_id, stage_id, sub_stage_id) is recorded
create table if not exists scores (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  stage_id int not null,
  sub_stage_id int not null,
  score int not null default 0,
  is_first_attempt boolean not null default true,
  completed_at timestamptz not null default now(),
  unique (user_id, stage_id, sub_stage_id)
);

-- Progress table
create table if not exists progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  stage_id int not null,
  sub_stage_id int not null,
  status text not null default 'locked' check (status in ('locked', 'unlocked', 'completed')),
  unlocked_at timestamptz,
  unique (user_id, stage_id, sub_stage_id)
);

create index if not exists idx_scores_stage on scores(stage_id, sub_stage_id);
create index if not exists idx_scores_user on scores(user_id);
create index if not exists idx_progress_user on progress(user_id);
create index if not exists idx_sessions_token on sessions(qr_token);
