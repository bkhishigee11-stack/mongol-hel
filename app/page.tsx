import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage() {
  const supabaseConfigured =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseConfigured) {
    return <SetupNeeded />;
  }

  const supabase = createClient();
  let user: { id: string } | null = null;
  let works:
    | { id: string; slug: string; title: string; author: string | null; era: string | null; summary: string | null; cover_emoji: string | null }[]
    | null = null;
  let dbError: string | null = null;

  try {
    const { data: userData } = await supabase.auth.getUser();
    user = userData.user;
    const { data, error } = await supabase
      .from("works")
      .select("id, slug, title, author, era, summary, cover_emoji")
      .eq("is_published", true)
      .order("order_index");
    if (error) dbError = error.message;
    works = data;
  } catch (e: any) {
    dbError = e?.message ?? "Supabase-т холбогдож чадсангүй";
  }

  if (dbError) {
    return <SetupNeeded error={dbError} />;
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-3xl">📜</span>
            <span className="font-display text-lg font-semibold">
              Уран зохиолын хичээл
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            {user ? (
              <Link href="/dashboard" className="btn-primary">
                Самбар руу
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost">
                  Нэвтрэх
                </Link>
                <Link href="/register" className="btn-primary">
                  Бүртгүүлэх
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🏹 📜 🐎</div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-ink-800 leading-tight">
          Зохиолын дүрүүдтэй харилц.
          <br />
          Түүхийг сонсож бай.
        </h1>
        <p className="mt-5 text-lg text-ink-600 max-w-2xl mx-auto">
          Тэмүжин, Өүлэн, Жамух — Нууц товчооны дүрүүдээс шууд асуулт асуу.
          Хариу нь зохиолын жинхэнэ ишлэлд үндэслэнэ. Бүртгэлгүйгээр туршиж
          үзэх боломжтой.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/works/nuuts-tovchoo" className="btn-primary text-base px-6 py-3">
            🎭 Шууд ярилцаж үзэх
          </Link>
          {!user && (
            <Link href="/register" className="btn-ghost text-sm">
              Хадгалахын тулд бүртгүүлэх →
            </Link>
          )}
        </div>
        {!user && (
          <p className="text-xs text-ink-600 mt-4">
            Бүртгэлгүйгээр ярилцвал ярианы бичлэг хадгалагдахгүй.
          </p>
        )}
      </section>

      {/* Available works */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-display font-semibold mb-6">
          Одоогийн бүтээлүүд
        </h2>
        {!works || works.length === 0 ? (
          <div className="card text-center text-ink-600">
            Зохиол ачаалахад бэлэн байна. Supabase migration ажиллуулсны дараа
            энд харагдана.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {works.map((w) => (
              <Link
                key={w.id}
                href={`/works/${w.slug}`}
                className="card hover:shadow-pop transition-shadow group"
              >
                <div className="flex items-start gap-4">
                  <div className="text-5xl group-hover:scale-110 transition-transform">
                    {w.cover_emoji}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-display font-semibold text-ink-800">
                      {w.title}
                    </h3>
                    {w.author && (
                      <div className="text-sm text-ink-600 mt-0.5">
                        {w.author}
                        {w.era && ` · ${w.era}`}
                      </div>
                    )}
                    {w.summary && (
                      <p className="text-sm text-ink-600 mt-3 line-clamp-3">
                        {w.summary}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-parchment-100 border-y border-parchment-200">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-display font-semibold text-center mb-10">
            Хэрхэн ажилладаг вэ?
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Step
              n={1}
              title="Багш анги үүсгэнэ"
              body="Өөрийн ангиа үүсгэж, сурагчиддаа кодоор урьж нэгдүүлнэ."
            />
            <Step
              n={2}
              title="Сурагчид уншиж, ярилцана"
              body="Сурагчид зохиолыг уншаад дүрүүдээс асуулт асууна. Хариулт нь зохиолын жинхэнэ ишлэлд үндэслэнэ."
            />
            <Step
              n={3}
              title="Багш ахицыг харна"
              body="Ямар сурагч ямар асуулт асуусан, ямар ойлголтод хүрснийг харах боломжтой."
            />
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-4 py-8 text-center text-sm text-ink-600">
        © {new Date().getFullYear()} Уран зохиолын хичээлийн туршилтын систем
      </footer>
    </div>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="card text-center">
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-steppe-500 text-white font-display font-bold mb-3">
        {n}
      </div>
      <h3 className="font-display font-semibold text-lg mb-2">{title}</h3>
      <p className="text-sm text-ink-600">{body}</p>
    </div>
  );
}

function SetupNeeded({ error }: { error?: string } = {}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-2xl w-full">
        <div className="text-5xl text-center mb-4">🔧</div>
        <h1 className="text-2xl font-display font-semibold text-center mb-2">
          Тохиргоо шаардлагатай
        </h1>
        <p className="text-center text-ink-600 mb-6">
          Систем ажиллахын тулд Supabase болон Anthropic API-г холбох ёстой.
        </p>

        {error && (
          <div className="chip bg-clay-200 text-clay-500 w-full justify-center py-2 mb-4 text-xs">
            {error}
          </div>
        )}

        <ol className="space-y-4 text-sm text-ink-700">
          <Task
            n={1}
            title="Supabase project үүсгэх"
            body={
              <>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="text-steppe-500 font-semibold underline"
                >
                  supabase.com/dashboard
                </a>
                {" "}руу орж project үүсгэ. Settings → API-с URL, anon key, service role key-г ав.
              </>
            }
          />
          <Task
            n={2}
            title="Migration ажиллуулах"
            body={
              <>
                Supabase-ийн SQL editor-т{" "}
                <code className="bg-parchment-100 px-1.5 py-0.5 rounded text-xs">
                  supabase/migrations/
                </code>{" "}
                доторх 3 файлыг дараалан хуулж ажиллуул (0001, 0002, 0003).
              </>
            }
          />
          <Task
            n={3}
            title="Anthropic API key авах"
            body={
              <>
                <a
                  href="https://console.anthropic.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-steppe-500 font-semibold underline"
                >
                  console.anthropic.com
                </a>
                {" "}руу орж API key үүсгэ. Загварыг{" "}
                <code className="bg-parchment-100 px-1.5 py-0.5 rounded text-xs">
                  claude-sonnet-5
                </code>{" "}
                гэж сонгоно.
              </>
            }
          />
          <Task
            n={4}
            title=".env.local файл үүсгэх"
            body={
              <>
                Төслийн үндэс дээр{" "}
                <code className="bg-parchment-100 px-1.5 py-0.5 rounded text-xs">
                  .env.example
                </code>{" "}
                файлыг{" "}
                <code className="bg-parchment-100 px-1.5 py-0.5 rounded text-xs">
                  .env.local
                </code>{" "}
                нэрээр хуулж, дээрх утгуудыг оруул.
              </>
            }
          />
          <Task
            n={5}
            title="Dev server-г дахин ачаалах"
            body={
              <>
                Terminal дээр <code className="bg-parchment-100 px-1.5 py-0.5 rounded text-xs">Ctrl+C</code>{" "}
                дараа{" "}
                <code className="bg-parchment-100 px-1.5 py-0.5 rounded text-xs">
                  npm run dev
                </code>{" "}
                ахин ажиллуул. Энэ хуудас автоматаар обновлагдана.
              </>
            }
          />
        </ol>

        <div className="mt-6 text-xs text-ink-600 text-center">
          Дэлгэрэнгүй нь{" "}
          <code className="bg-parchment-100 px-1.5 py-0.5 rounded">SETUP.md</code>
          {" "}файлд байгаа.
        </div>
      </div>
    </div>
  );
}

function Task({ n, title, body }: { n: number; title: string; body: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <div className="shrink-0 w-7 h-7 rounded-full bg-steppe-100 text-steppe-500 font-display font-bold flex items-center justify-center text-sm">
        {n}
      </div>
      <div>
        <div className="font-semibold text-ink-800">{title}</div>
        <div className="mt-1 text-ink-600">{body}</div>
      </div>
    </li>
  );
}
