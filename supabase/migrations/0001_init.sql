-- =============================================================
-- Уран зохиолын хичээлийн систем — үндсэн схем
-- Сурагчид зохиолын дүртэй харилцан ярилцаж суралцах платформ
-- =============================================================

create extension if not exists "pgcrypto";

-- =============================================================
-- 1. Хэрэглэгчид (багш & сурагч)
-- =============================================================

create type public.user_role as enum ('teacher', 'student');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role public.user_role not null default 'student',
  school text,
  created_at timestamptz not null default now()
);

-- =============================================================
-- 2. Ангиуд (багшийн үүсгэсэн)
-- =============================================================

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  grade text,
  join_code text not null unique,
  created_at timestamptz not null default now()
);

create index on public.classes(teacher_id);

create table public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

create index on public.class_members(student_id);

-- =============================================================
-- 3. Зохиолын бүтээлүүд
-- =============================================================

create table public.works (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  author text,
  era text,               -- жишээ: "XIII зуун", "1962 он"
  summary text,
  cover_emoji text default '📜',
  is_published boolean not null default true,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  slug text not null,
  title text not null,
  chapter_number int not null,
  summary text,
  unique (work_id, chapter_number),
  unique (work_id, slug)
);

create index on public.chapters(work_id);

-- Passage — зохиолын нэг догол мөр (RAG-д ашиглагдана)
create table public.passages (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  order_index int not null,
  section_ref text,       -- жишээ: "§1", "§21" — Нууц товчооны догол мөрийн дугаар
  text text not null,
  character_ids uuid[] not null default '{}',  -- энэ passage-д гардаг дүрүүд
  topics text[] not null default '{}',
  unique (chapter_id, order_index)
);

create index on public.passages(chapter_id, order_index);
create index on public.passages using gin(character_ids);
create index on public.passages using gin(topics);

-- Full-text search (энгийн ILIKE-аас илүү)
alter table public.passages
  add column search_tsv tsvector
  generated always as (to_tsvector('simple', coalesce(text, ''))) stored;

create index on public.passages using gin(search_tsv);

-- =============================================================
-- 4. Дүрүүд
-- =============================================================

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  slug text not null,
  name text not null,          -- жишээ: "Тэмүжин"
  title text,                  -- жишээ: "9 настай хүү, ирээдүйн Чингис хаан"
  short_bio text,              -- 1-2 өгүүлбэрийн танилцуулга (сурагчид харна)
  avatar_emoji text default '👤',
  era_context text,            -- цаг үеийн товч тайлбар
  voice_guide text,            -- ярианы хэв маягийн заавар (system prompt-д ордог)
  system_prompt text not null, -- LLM-д өгөх бүрэн зааврын үндсэн хэсэг
  is_active boolean not null default true,
  order_index int not null default 0,
  unique (work_id, slug)
);

create index on public.characters(work_id, is_active);

-- =============================================================
-- 5. Чатын сесс болон мессежүүд
-- =============================================================

create table public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  title text,                  -- автоматаар эхний асуултаас үүсгэнэ
  chapter_id uuid references public.chapters(id) on delete set null,  -- сонголт: аль бүлгийн хүрээнд ярилцаж байгаа
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create index on public.chat_sessions(student_id, last_message_at desc);
create index on public.chat_sessions(character_id);

create type public.message_role as enum ('user', 'assistant', 'system');

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  role public.message_role not null,
  content text not null,
  cited_passage_ids uuid[] not null default '{}',   -- assistant хариулт үүсгэхэд ашигласан passage-ууд
  created_at timestamptz not null default now()
);

create index on public.chat_messages(session_id, created_at);

-- =============================================================
-- 6. Row Level Security
-- =============================================================

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.works enable row level security;
alter table public.chapters enable row level security;
alter table public.passages enable row level security;
alter table public.characters enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

-- Helper: нэвтэрсэн хэрэглэгчийн role
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Profiles
create policy "Own profile read" on public.profiles
  for select using (id = auth.uid());

create policy "Class-mates readable" on public.profiles
  for select using (
    id in (
      select cm.student_id
      from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

create policy "Own profile update" on public.profiles
  for update using (id = auth.uid());

create policy "Self-insert profile" on public.profiles
  for insert with check (id = auth.uid());

-- Classes: багш өөрийнхөө ангиудыг, сурагч гишүүн болсон ангиудыг харна
create policy "Teacher own classes" on public.classes
  for all using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

create policy "Student sees joined classes" on public.classes
  for select using (
    id in (select class_id from public.class_members where student_id = auth.uid())
  );

-- Class members
create policy "Teacher sees own class members" on public.class_members
  for all using (
    class_id in (select id from public.classes where teacher_id = auth.uid())
  );

create policy "Student sees own memberships" on public.class_members
  for select using (student_id = auth.uid());

create policy "Student can self-join" on public.class_members
  for insert with check (student_id = auth.uid());

-- Works / chapters / passages / characters: бүх нэвтэрсэн хэрэглэгч уншина
create policy "Public read works" on public.works
  for select using (is_published = true);

create policy "Public read chapters" on public.chapters
  for select using (true);

create policy "Public read passages" on public.passages
  for select using (true);

create policy "Public read characters" on public.characters
  for select using (is_active = true);

-- Chat sessions: сурагч өөрийнхөө session-үүдийг л удирдана. Багш ангийн сурагчдын session-үүдийг харна.
create policy "Student own sessions" on public.chat_sessions
  for all using (student_id = auth.uid())
  with check (student_id = auth.uid());

create policy "Teacher sees class students sessions" on public.chat_sessions
  for select using (
    student_id in (
      select cm.student_id
      from public.class_members cm
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );

-- Chat messages
create policy "Access messages through session" on public.chat_messages
  for all using (
    session_id in (
      select id from public.chat_sessions where student_id = auth.uid()
    )
  );

create policy "Teacher reads class students messages" on public.chat_messages
  for select using (
    session_id in (
      select cs.id
      from public.chat_sessions cs
      join public.class_members cm on cm.student_id = cs.student_id
      join public.classes c on c.id = cm.class_id
      where c.teacher_id = auth.uid()
    )
  );
