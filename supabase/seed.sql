-- Optional Sample Seed Data for QuizMaster
-- Run AFTER schema.sql and AFTER creating at least one teacher account (or replace the teacher UUID below).
-- Tip: In Supabase SQL Editor, you can inspect your teacher user id with:
--   select id, email, role from public.profiles;

do $$
declare
  v_teacher_id uuid;
  v_quiz_web uuid;
  v_quiz_sql uuid;
begin
  select id into v_teacher_id
  from public.profiles
  where role = 'teacher'
  order by created_at asc
  limit 1;

  if v_teacher_id is null then
    raise notice 'No teacher profile found yet. Sign up as a teacher in the app first, then re-run seed.sql.';
    return;
  end if;

  insert into public.quizzes (
    teacher_id, title, description, subject, difficulty, time_limit_minutes, passing_score, is_published
  )
  values (
    v_teacher_id,
    'Modern Web & React Fundamentals',
    'Core concepts covering React hooks, state management, TypeScript, and browser rendering.',
    'Web Development',
    'medium',
    15,
    60,
    true
  )
  returning id into v_quiz_web;

  insert into public.questions (quiz_id, question_text, options, correct_option_index, points, explanation, order_index)
  values
    (
      v_quiz_web,
      'Which React hook is primarily used to synchronize a component with an external system or subscription?',
      '["useMemo", "useEffect", "useRef", "useId"]'::jsonb,
      1,
      2,
      'useEffect lets you synchronize a component with an external system after rendering.',
      1
    ),
    (
      v_quiz_web,
      'What does TanStack Query primarily help manage in a React application?',
      '["CSS animations", "Server state caching and synchronization", "File system routing", "PostgreSQL migrations"]'::jsonb,
      1,
      2,
      'TanStack Query manages asynchronous server state, caching, background refetching, and mutations.',
      2
    ),
    (
      v_quiz_web,
      'In TypeScript, which utility type makes all properties of an object type T optional?',
      '["Required<T>", "Readonly<T>", "Partial<T>", "Pick<T, K>"]'::jsonb,
      2,
      1,
      'Partial<T> constructs a type with all properties of T set to optional.',
      3
    );

  insert into public.quizzes (
    teacher_id, title, description, subject, difficulty, time_limit_minutes, passing_score, is_published
  )
  values (
    v_teacher_id,
    'PostgreSQL & Supabase Essentials',
    'Test your knowledge of Postgres relational modeling, Row Level Security, and Supabase Auth.',
    'Databases',
    'easy',
    10,
    70,
    true
  )
  returning id into v_quiz_sql;

  insert into public.questions (quiz_id, question_text, options, correct_option_index, points, explanation, order_index)
  values
    (
      v_quiz_sql,
      'What does Row Level Security (RLS) in PostgreSQL control?',
      '["Database disk encryption", "Which rows a user can select, insert, update, or delete", "Connection pool size", "Index rebuild frequency"]'::jsonb,
      1,
      2,
      'RLS policies restrict row-level access per database role and JWT claims such as auth.uid().',
      1
    ),
    (
      v_quiz_sql,
      'Which Supabase function returns the currently authenticated user UUID inside an RLS policy?',
      '["auth.current_email()", "auth.uid()", "supabase.user_id()", "pg.session_user()"]'::jsonb,
      1,
      2,
      'auth.uid() extracts the authenticated user ID from the verified JWT.',
      2
    );
end $$;
