import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function WorkPage({
  params,
}: {
  params: { slug: string };
}) {
  const supabase = createClient();

  const { data: work } = await supabase
    .from("works")
    .select("id, slug, title, author, era, summary, cover_emoji")
    .eq("slug", params.slug)
    .eq("is_published", true)
    .single();

  if (!work) notFound();

  const [{ data: chapters }, { data: characters }] = await Promise.all([
    supabase
      .from("chapters")
      .select("id, slug, chapter_number, title, summary")
      .eq("work_id", work.id)
      .order("chapter_number"),
    supabase
      .from("characters")
      .select("id, slug, name, title, short_bio, avatar_emoji")
      .eq("work_id", work.id)
      .eq("is_active", true)
      .order("order_index"),
  ]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="btn-ghost text-sm">
            ← Нүүр
          </Link>
          <div className="flex-1" />
          <Link href="/dashboard" className="btn-ghost text-sm">
            Самбар
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Work hero */}
        <div className="flex items-start gap-6 mb-10">
          <div className="text-7xl">{work.cover_emoji}</div>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-ink-800">
              {work.title}
            </h1>
            {(work.author || work.era) && (
              <div className="text-ink-600 mt-1">
                {work.author}
                {work.author && work.era && " · "}
                {work.era}
              </div>
            )}
            {work.summary && (
              <p className="mt-4 text-ink-700 leading-relaxed">{work.summary}</p>
            )}
          </div>
        </div>

        {/* Characters */}
        <section className="mb-10">
          <h2 className="text-2xl font-display font-semibold mb-4">
            Дүрүүд — сонгож ярилц
          </h2>
          {!characters || characters.length === 0 ? (
            <div className="card text-ink-600">
              Дүр оруулаагүй байна.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {characters.map((c) => (
                <Link
                  key={c.id}
                  href={`/works/${work.slug}/characters/${c.slug}`}
                  className="card hover:shadow-pop transition-shadow group"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-4xl group-hover:scale-110 transition-transform">
                      {c.avatar_emoji}
                    </div>
                    <div className="flex-1">
                      <div className="font-display font-semibold text-lg text-ink-800">
                        {c.name}
                      </div>
                      {c.title && (
                        <div className="text-xs text-ink-600 mt-0.5">
                          {c.title}
                        </div>
                      )}
                      {c.short_bio && (
                        <p className="text-sm text-ink-600 mt-2 line-clamp-3">
                          {c.short_bio}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-steppe-500 font-semibold group-hover:translate-x-0.5 transition-transform">
                    💬 Ярилцах →
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Chapters */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4">Бүлгүүд</h2>
          {!chapters || chapters.length === 0 ? (
            <div className="card text-ink-600">Бүлэг оруулаагүй байна.</div>
          ) : (
            <div className="space-y-2">
              {chapters.map((ch) => (
                <div key={ch.id} className="card !py-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-parchment-200 flex items-center justify-center font-display font-bold text-ink-700">
                      {ch.chapter_number}
                    </div>
                    <div className="flex-1">
                      <div className="font-display font-semibold text-lg">
                        {ch.title}
                      </div>
                      {ch.summary && (
                        <p className="text-sm text-ink-600 mt-1">{ch.summary}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
