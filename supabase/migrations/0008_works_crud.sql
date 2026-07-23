-- =============================================================
-- Багш өөрийн бүтээл (works) үүсгэх, засах эрхтэй болгох
-- =============================================================

-- works-т created_by нэмнэ
alter table public.works
  add column if not exists created_by uuid references public.profiles(id) on delete set null;

create index if not exists works_created_by_idx on public.works(created_by);

-- Ялгаагүй хуучин RLS-үүдийг устгаад дахин зохион байгуулна
drop policy if exists "Public read works" on public.works;
drop policy if exists "Public read chapters" on public.chapters;
drop policy if exists "Public read passages" on public.passages;
drop policy if exists "Public read characters" on public.characters;

-- =============================================================
-- Works
-- =============================================================
create policy "Read published or own works" on public.works
  for select using (
    is_published = true
    or created_by = auth.uid()
    or created_by is null   -- seed data-с орсон нийтийн бүтээлүүд
  );

create policy "Teacher can insert own works" on public.works
  for insert with check (
    created_by = auth.uid()
    and public.current_user_role() = 'teacher'
  );

create policy "Teacher can update own works" on public.works
  for update using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "Teacher can delete own works" on public.works
  for delete using (created_by = auth.uid());

-- =============================================================
-- Chapters — work-т суурилна
-- =============================================================
create policy "Read chapters of visible works" on public.chapters
  for select using (
    work_id in (
      select id from public.works
      where is_published = true or created_by = auth.uid() or created_by is null
    )
  );

create policy "Teacher manage own work chapters" on public.chapters
  for all using (
    work_id in (select id from public.works where created_by = auth.uid())
  )
  with check (
    work_id in (select id from public.works where created_by = auth.uid())
  );

-- =============================================================
-- Characters
-- =============================================================
create policy "Read characters of visible works" on public.characters
  for select using (
    (is_active = true)
    and work_id in (
      select id from public.works
      where is_published = true or created_by = auth.uid() or created_by is null
    )
  );

create policy "Owner reads all own characters" on public.characters
  for select using (
    work_id in (select id from public.works where created_by = auth.uid())
  );

create policy "Teacher manage own work characters" on public.characters
  for all using (
    work_id in (select id from public.works where created_by = auth.uid())
  )
  with check (
    work_id in (select id from public.works where created_by = auth.uid())
  );

-- =============================================================
-- Passages
-- =============================================================
create policy "Read passages of visible works" on public.passages
  for select using (
    chapter_id in (
      select c.id from public.chapters c
      join public.works w on w.id = c.work_id
      where w.is_published = true or w.created_by = auth.uid() or w.created_by is null
    )
  );

create policy "Teacher manage own work passages" on public.passages
  for all using (
    chapter_id in (
      select c.id from public.chapters c
      join public.works w on w.id = c.work_id
      where w.created_by = auth.uid()
    )
  )
  with check (
    chapter_id in (
      select c.id from public.chapters c
      join public.works w on w.id = c.work_id
      where w.created_by = auth.uid()
    )
  );
