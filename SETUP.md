# Тохиргоо

## 1. Хэрэглэгдэх бүх зүйл

- Node.js 18+
- Supabase project (үнэгүй tier болно)
- Anthropic API key ([console.anthropic.com](https://console.anthropic.com/))

## 2. Supabase project үүсгэх

1. [supabase.com/dashboard](https://supabase.com/dashboard) руу орж project үүсгэнэ.
2. Project settings → API-с дараах утгуудыг авна:
   - `Project URL`
   - `anon public key`
   - `service_role secret key` (**зөвхөн server дээр!**)

## 3. Migration ажиллуулах

Supabase dashboard-ийн **SQL editor** руу орно.

- `supabase/migrations/0001_init.sql`-ийн бүх агуулгыг хуулж → **Run**
- `supabase/migrations/0002_seed_nuuts_tovchoo.sql`-ийн агуулгыг хуулж → **Run**
- `supabase/migrations/0003_assignments.sql`-ийн агуулгыг хуулж → **Run**

Одоо `works`, `chapters`, `passages`, `characters` хүснэгтэд өгөгдөл орсон байх ёстой.

Шалгах:
```sql
select title, cover_emoji from public.works;
select name, avatar_emoji from public.characters;
select count(*) from public.passages;
```

## 4. Anthropic API key авах

1. [console.anthropic.com](https://console.anthropic.com/) руу орж API key үүсгэнэ.
2. Загварыг сонгох санал:
   - **Хямд туршилтын үед**: `claude-haiku-4-5-20251001`
   - **Илүү сайн чанар (санал болгож буй)**: `claude-sonnet-5`
   - **Хамгийн сайн**: `claude-opus-4-8` (үнэтэй)

## 5. Environment variables

```bash
cp .env.example .env.local
```

`.env.local`-ийг нээж дараах утгуудыг бөглөнө:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-5
```

## 6. Ажиллуулах

```bash
npm install
npm run dev
```

`http://localhost:3000`-т нээгдэнэ.

## 7. Туршилт

1. `/register?role=teacher` — багшаар бүртгүүлэх
2. Самбар руу нэвтэрч `📚 Бүтээлүүд`-ээс "Монголын Нууц Товчоо"-г сонгох
3. Дүр сонгоод (жишээ нь Өүлэн эх) харилцан ярилцах
4. Жишээ асуулт:
   - "Тэмүжин Бэгтэрийг яагаад алсан бэ?"
   - "Тайчиуд танайх та нарыг яагаад хаяж явсан бэ?"
   - "Одоо чи хамгийн хэцүү зүйл гэж юуг мэдэрч байна?"
5. Хариултын доорх `📜 Ашигласан ишлэл` товчийг дарж, ямар зохиолын хэсэгт үндэслэсэн эсэхийг харна.

## 8. Асуудал үүсвэл

- **"Claude API алдаа"** — `ANTHROPIC_API_KEY` зөв уу, дансанд зээл байна уу шалгах.
- **Дүр олдсонгүй** — `0002` migration ажиллаагүй. Supabase-ийн SQL editor-т `select * from characters` хийж шалгах.
- **RLS алдаа** — `profiles` хүснэгтэд хэрэглэгчийн бичлэг байгаа эсэх, `auth.uid()` таарч байгаа эсэхийг шалгах.

## Дараагийн ажил

- Багшийн анги үүсгэх/сурагч урих UI
- Даалгаварын систем ("Бүлэг 1 уншаад Өүлэнтэй ярилц, эргэцүүлэл бич")
- Илүү олон бүтээл: Далан хударлаа, Хөх Судар, Ганы Улаанхуу
- pgvector дээр суурилсан semantic search
- Багшид сурагчдын харилцан ярианы товч тайлан
