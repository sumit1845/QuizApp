-- QuizMaster Supabase Database Schema
-- Run this in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Profiles table (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'teacher')),
  department text default 'General Studies',
  bio text default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Quizzes table
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  subject text not null default 'General',
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  time_limit_minutes integer not null default 15 check (time_limit_minutes > 0),
  passing_score integer not null default 60 check (passing_score >= 0 and passing_score <= 100),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Questions table
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question_text text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  correct_option_index integer not null check (correct_option_index >= 0),
  points integer not null default 1 check (points > 0),
  explanation text not null default '',
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Quiz Attempts table
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null default 0,
  total_points integer not null default 0,
  percentage numeric(5, 2) not null default 0,
  correct_count integer not null default 0,
  total_questions integer not null default 0,
  time_taken_seconds integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  status text not null default 'completed' check (status in ('in_progress', 'completed')),
  started_at timestamptz not null default now(),
  completed_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_quizzes_teacher_id on public.quizzes(teacher_id);
create index if not exists idx_quizzes_published on public.quizzes(is_published);
create index if not exists idx_questions_quiz_id on public.questions(quiz_id);
create index if not exists idx_attempts_student_id on public.quiz_attempts(student_id);
create index if not exists idx_attempts_quiz_id on public.quiz_attempts(quiz_id);

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_quizzes_updated_at on public.quizzes;
create trigger trg_quizzes_updated_at
  before update on public.quizzes
  for each row execute function public.set_updated_at();

-- Auto-create profile when a new user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  user_role text;
  user_name text;
begin
  user_role := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  if user_role not in ('student', 'teacher') then
    user_role := 'student';
  end if;

  user_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'User'), '@', 1)
  );

  insert into public.profiles (id, email, full_name, role)
  values (new.id, coalesce(new.email, ''), user_name, user_role)
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        role = excluded.role;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.quiz_attempts enable row level security;

-- Profiles policies
drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Quizzes policies
drop policy if exists "Published quizzes are viewable by authenticated users" on public.quizzes;
create policy "Published quizzes are viewable by authenticated users"
  on public.quizzes for select
  to authenticated
  using (is_published = true or teacher_id = auth.uid());

drop policy if exists "Teachers can create quizzes" on public.quizzes;
create policy "Teachers can create quizzes"
  on public.quizzes for insert
  to authenticated
  with check (
    teacher_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'teacher'
    )
  );

drop policy if exists "Teachers can update their own quizzes" on public.quizzes;
create policy "Teachers can update their own quizzes"
  on public.quizzes for update
  to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

drop policy if exists "Teachers can delete their own quizzes" on public.quizzes;
create policy "Teachers can delete their own quizzes"
  on public.quizzes for delete
  to authenticated
  using (teacher_id = auth.uid());

-- Questions policies
drop policy if exists "Questions viewable for published quizzes or owning teacher" on public.questions;
create policy "Questions viewable for published quizzes or owning teacher"
  on public.questions for select
  to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id
        and (q.is_published = true or q.teacher_id = auth.uid())
    )
  );

drop policy if exists "Teachers can insert questions on their quizzes" on public.questions;
create policy "Teachers can insert questions on their quizzes"
  on public.questions for insert
  to authenticated
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.teacher_id = auth.uid()
    )
  );

drop policy if exists "Teachers can update questions on their quizzes" on public.questions;
create policy "Teachers can update questions on their quizzes"
  on public.questions for update
  to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.teacher_id = auth.uid()
    )
  );

drop policy if exists "Teachers can delete questions on their quizzes" on public.questions;
create policy "Teachers can delete questions on their quizzes"
  on public.questions for delete
  to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.teacher_id = auth.uid()
    )
  );

-- Quiz attempts policies
drop policy if exists "Students view own attempts and teachers view attempts on their quizzes" on public.quiz_attempts;
create policy "Students view own attempts and teachers view attempts on their quizzes"
  on public.quiz_attempts for select
  to authenticated
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.teacher_id = auth.uid()
    )
  );

drop policy if exists "Students can submit their own attempts" on public.quiz_attempts;
create policy "Students can submit their own attempts"
  on public.quiz_attempts for insert
  to authenticated
  with check (
    student_id = auth.uid()
    and exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.is_published = true
    )
  );

-- Leaderboard RPC (aggregates student performance across completed attempts safely)
create or replace function public.get_leaderboard()
returns table (
  student_id uuid,
  full_name text,
  department text,
  attempts_count bigint,
  total_score bigint,
  avg_percentage numeric,
  best_percentage numeric
)
language sql
security definer
set search_path = public
as $$
  select
    p.id as student_id,
    p.full_name,
    coalesce(p.department, 'General Studies') as department,
    count(a.id) as attempts_count,
    coalesce(sum(a.score), 0)::bigint as total_score,
    round(coalesce(avg(a.percentage), 0), 1) as avg_percentage,
    round(coalesce(max(a.percentage), 0), 1) as best_percentage
  from public.profiles p
  join public.quiz_attempts a on a.student_id = p.id
  where a.status = 'completed'
  group by p.id, p.full_name, p.department
  order by total_score desc, avg_percentage desc, attempts_count desc;
$$;

grant execute on function public.get_leaderboard() to authenticated;
