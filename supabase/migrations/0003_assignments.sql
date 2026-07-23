-- =============================================================
-- Даалгаврын систем: багш даалгавар үүсгэнэ, сурагч илгээнэ
-- =============================================================

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete restrict,

  work_id uuid not null references public.works(id) on delete restrict,
  chapter_id uuid references public.chapters(id) on delete set null,      -- сонголт
  character_id uuid references public.characters(id) on delete set null,  -- null = сурагч сонгоно

  title text not null,
  instructions text not null,
  min_messages int check (min_messages is null or min_messages > 0),
  due_at timestamptz,

  created_at timestamptz not null default now()
);

create index on public.assignments(class_id, created_at desc);
create index on public.assignments(created_by);

create table public.assignment_submissions (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  chat_session_id uuid references public.chat_sessions(id) on delete set null,
  reflection text not null,
  submitted_at timestamptz not null default now(),
  primary key (assignment_id, student_id)
);

create index on public.assignment_submissions(student_id);
create index on public.assignment_submissions(chat_session_id);

-- =============================================================
-- RLS
-- =============================================================

alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;

-- Багш өөрийн ангиудын даалгаврыг бүрэн удирдана
create policy "Teacher manages own assignments" on public.assignments
  for all using (
    class_id in (select id from public.classes where teacher_id = auth.uid())
  )
  with check (
    class_id in (select id from public.classes where teacher_id = auth.uid())
    and created_by = auth.uid()
  );

-- Сурагч ангийн гишүүнээ бол даалгаврыг харна
create policy "Student in class sees assignments" on public.assignments
  for select using (
    class_id in (select class_id from public.class_members where student_id = auth.uid())
  );

-- Сурагч өөрийн илгээлтийг оруулна, засна, харна
create policy "Student own submissions" on public.assignment_submissions
  for all using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- Багш өөрийн ангийн даалгаврын илгээлтийг харна
create policy "Teacher reads own class submissions" on public.assignment_submissions
  for select using (
    assignment_id in (
      select a.id
      from public.assignments a
      join public.classes c on c.id = a.class_id
      where c.teacher_id = auth.uid()
    )
  );
