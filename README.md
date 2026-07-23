# Уран зохиолын хичээл — Дүрүүдтэй ярилц

Монгол хэл, уран зохиолын багш нарт зориулсан платформ. Сурагчид зохиолыг унших зэрэгцээ Тэмүжин, Өүлэн, Жамух зэрэг **зохиолын дүрүүдтэй харилцан ярилцаж**, зохиолын гүн утга, түүхэн нөхцөл байдлыг илүү ойлгодог болно.

Эхний бүтээл: **Монголын Нууц Товчоо** (Тэмүжингийн өсвөр насны бүлэг).

## Технологи

- **Next.js 14** (App Router)
- **Supabase** — Postgres + Auth + RLS
- **Claude API** (Anthropic) — дүрүүдийн ярианы моделл
- **Tailwind CSS**
- **TypeScript**

## Архитектур

```
Сурагч → Chat UI → /api/chat
                      ↓
                 1. Дүрийн profile татах (Supabase)
                 2. Холбогдох passage-ууд татах (RAG)
                    - character_ids-аар
                    - full-text search-ээр
                 3. System prompt угсрах
                 4. Claude API дуудах
                 5. Хариу + иш татсан passages
                 6. chat_messages-д хадгалах
```

## Гол логик

- **Хатуу дүрэм ("grounding")**: LLM зөвхөн зохиолд гарсан зүйлээс баттай ярина. Бусад тохиолдолд `"Нууц товчоонд өгүүлээгүй, гэвч..."` гэсэн тэмдэглэгээтэй хариулна. `lib/chat/prompt.ts`-г үзнэ үү.
- **RAG эх сурвалж**: `passages` хүснэгтэд догол мөр тус бүр `character_ids` array-тай. Тэр дүр орсон бүх passage-ийг татахад л хангалттай (эхэн үед embedding хэрэггүй).
- **Мессежийн иш татсан хэсгүүд**: хариулт бүрийн `cited_passage_ids` array хадгалагдана — багш дараа нь харах боломжтой.

## Хөгжүүлэлт эхлүүлэх

Дэлгэрэнгүй нь [SETUP.md](./SETUP.md)-г үзнэ үү. Богино хувилбар:

```bash
npm install
cp .env.example .env.local     # Supabase болон Anthropic мэдээллийг оруулна
# Supabase-ийн SQL editor-т migrations/0001, 0002-ыг тус бүрд нь ажиллуулна
npm run dev
```

## MVP хамрах хүрээ

- ✅ Багш/сурагч бүртгэл, нэвтрэлт
- ✅ Зохиол ба дүрийн жагсаалт үзэх
- ✅ Дүртэй харилцан яриа (Claude API + RAG)
- ✅ Иш татсан ишлэлийг харах
- ✅ Багшийн анги удирдах (үүсгэх, join_code-оор сурагч урих)
- ✅ Даалгавар өгөх (зохиол/бүлэг/дүр сонгож)
- ✅ Сурагч эргэцүүлэл илгээх
- ✅ Багш илгээгсдийг харах, ярианы бичлэгийг унших
- ⏳ Илүү олон бүтээл: "Далан хударлаа", "Хөх Судар" гэх мэт
- ⏳ pgvector-т суурилсан semantic search
- ⏳ Багшид сурагчийн ярианы автомат тайлан

## Файлын бүтэц

```
app/
  page.tsx                        # Landing page
  layout.tsx
  (auth)/login, register          # Нэвтрэлт
  dashboard/                      # Нэвтэрсэн хэрэглэгчийн самбар
  works/[slug]/                   # Бүтээлийн танилцуулга
    characters/[characterSlug]/   # Дүртэй чатлах хуудас
  api/
    register, logout              # Auth API
    chat                          # ★ Дүрийн харилцан яриа

lib/
  supabase/                       # Supabase SSR helpers
  anthropic.ts                    # Claude API client
  chat/
    retrieve.ts                   # RAG: passage татах
    prompt.ts                     # Дүрийн system prompt угсрах

components/
  CharacterChat.tsx               # Чатын client component

supabase/migrations/
  0001_init.sql                   # Хүснэгт, RLS
  0002_seed_nuuts_tovchoo.sql     # Нууц товчооны эхний бүлэг
```
