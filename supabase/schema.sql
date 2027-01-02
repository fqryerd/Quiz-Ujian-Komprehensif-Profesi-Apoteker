-- Skema Database: Modul Ujian Profesi Apoteker (Supabase / PostgreSQL)
-- Jalankan SQL ini di Supabase SQL Editor saat siap menghubungkan database.

create table if not exists public.modules (
  id text primary key,
  title text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  title text not null,
  summary text,
  content_markdown text not null,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.questions (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  stem text not null,
  options jsonb not null, -- [{"key":"A","text":"..."}, ...]
  correct_key text not null,
  explanation text not null,
  difficulty text not null default 'sedang' check (difficulty in ('mudah', 'sedang', 'sulit')),
  created_at timestamptz not null default now()
);

create table if not exists public.flashcards (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  front text not null,
  back text not null,
  hint text,
  created_at timestamptz not null default now()
);

-- Progres Pengguna (terkait dengan Supabase Auth)
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text,
  score integer not null,
  total_questions integer not null,
  duration_seconds integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  flagged_ids text[] not null default '{}',
  completed_at timestamptz not null default now()
);

create table if not exists public.flashcard_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text not null references public.flashcards(id) on delete cascade,
  status text not null default 'baru' check (status in ('baru', 'ulangi', 'hafal')),
  review_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, flashcard_id)
);

create table if not exists public.material_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  material_id text not null references public.materials(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

-- Row Level Security (RLS)
alter table public.modules enable row level security;
alter table public.materials enable row level security;
alter table public.questions enable row level security;
alter table public.flashcards enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.material_bookmarks enable row level security;

-- Materi, soal, dan flashcard dapat dibaca oleh user yang login
create policy "modules_read_auth" on public.modules for select to authenticated using (true);
create policy "materials_read_auth" on public.materials for select to authenticated using (true);
create policy "questions_read_auth" on public.questions for select to authenticated using (true);
create policy "flashcards_read_auth" on public.flashcards for select to authenticated using (true);

-- Progres hanya dapat dilihat dan diubah oleh pemilik akun sendiri
create policy "quiz_attempts_own" on public.quiz_attempts
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "flashcard_progress_own" on public.flashcard_progress
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "material_bookmarks_own" on public.material_bookmarks
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
