-- =============================================================
-- Засвар:
-- 1) Чингис хаан дүр Ch 1-3 passage-ууд руу хандахгүй байсныг засах
--    (өөрийнхөө бага насны талаар мэдэхгүй байсан)
-- 2) Тэмүжин (залуу) дүр Ch 4-6 passage-т мөн хамрагдана
-- 3) "Дэлүүн бодог" → "Дэлүүн болдог" гэсэн эх docx-ын алдаа
-- =============================================================

do $$
declare
  v_work_id uuid;
  v_chingis uuid;
  v_temujin uuid;
begin
  select id into v_work_id from public.works where slug = 'nuuts-tovchoo';
  select id into v_chingis from public.characters where slug = 'chingis' and work_id = v_work_id;
  select id into v_temujin from public.characters where slug = 'temujin' and work_id = v_work_id;

  -- Чингис хаан: бүх бүлгийн passage-т нэмнэ (өөрийнхөө бүх амьдралыг мэднэ)
  update public.passages
  set character_ids = array_append(character_ids, v_chingis)
  where chapter_id in (
    select id from public.chapters where work_id = v_work_id
  )
  and not (character_ids @> array[v_chingis]);

  -- Тэмүжин (залуу): Ch 4-6 passage-т нэмнэ (хан өргөмжлөгдөх хүртэлх бүх үе)
  -- Тайлбар: Ч 4 = Жамух ба Тайчуудтай, Ч 5 = Татар, Ч 6 = Хэрэйд
  update public.passages
  set character_ids = array_append(character_ids, v_temujin)
  where chapter_id in (
    select id from public.chapters
    where work_id = v_work_id and chapter_number between 4 and 6
  )
  and not (character_ids @> array[v_temujin]);

  -- "Дэлүүн бодог" → "Дэлүүн болдог" алдаа засах
  update public.passages
  set text = replace(text, 'Дэлүүн бодог', 'Дэлүүн болдог')
  where text like '%Дэлүүн бодог%';
end $$;
