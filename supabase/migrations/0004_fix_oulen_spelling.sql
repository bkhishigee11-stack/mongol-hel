-- =============================================================
-- Засвар: Оэлун → Өүлэн (стандарт монгол бичлэг)
-- 0002 seed migration-ыг аль хэдийн ажиллуулсан бол энэ patch-ыг ажиллуулна.
-- =============================================================

-- Character record
update public.characters
set
  slug          = 'oulen',
  name          = replace(name, 'Оэлун', 'Өүлэн'),
  title         = replace(title, 'Оэлун', 'Өүлэн'),
  short_bio     = replace(short_bio, 'Оэлун', 'Өүлэн'),
  era_context   = replace(era_context, 'Оэлун', 'Өүлэн'),
  voice_guide   = replace(voice_guide, 'Оэлун', 'Өүлэн'),
  system_prompt = replace(system_prompt, 'Оэлун', 'Өүлэн')
where slug = 'oyelun';

-- Passages
update public.passages
set text = replace(text, 'Оэлун', 'Өүлэн')
where text like '%Оэлун%';

-- Chat sessions title (хэрэв хэрэглэгч аль хэдийн ярилцсан бол)
update public.chat_sessions
set title = replace(title, 'Оэлун', 'Өүлэн')
where title like '%Оэлун%';

-- Chat messages
update public.chat_messages
set content = replace(content, 'Оэлун', 'Өүлэн')
where content like '%Оэлун%';
