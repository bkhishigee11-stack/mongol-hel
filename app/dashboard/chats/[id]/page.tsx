import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ChatViewerPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS-с шалтгаалан: сурагч өөрийн session, багш ангийн сурагчийн session үзнэ
  const { data: session } = await supabase
    .from("chat_sessions")
    .select(
      "id, title, created_at, student_id, profiles(name), characters(name, avatar_emoji, works(title))"
    )
    .eq("id", params.id)
    .single();
  if (!session) notFound();

  const { data: messages } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("session_id", params.id)
    .order("created_at", { ascending: true });

  const isOwn = session.student_id === user.id;
  const character = (session as any).characters;

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard" className="btn-ghost text-sm">
            ← Самбар
          </Link>
          <form action="/api/logout" method="POST">
            <button type="submit" className="btn-ghost text-sm">Гарах</button>
          </form>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <div className="card">
          <div className="flex items-start gap-3">
            <div className="text-4xl">{character?.avatar_emoji}</div>
            <div className="flex-1">
              <div className="text-xs text-ink-600 uppercase font-semibold tracking-wide">
                {isOwn ? "Миний яриа" : `${(session as any).profiles?.name}-ийн яриа`}
              </div>
              <h1 className="text-xl font-display font-semibold">
                {character?.name} · {character?.works?.title}
              </h1>
              <div className="text-xs text-ink-600 mt-0.5">
                {new Date(session.created_at).toLocaleString("mn-MN")}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {!messages || messages.length === 0 ? (
            <div className="card text-ink-600">Мессеж байхгүй байна.</div>
          ) : (
            messages.map((m) => (
              <div key={m.id}>
                {m.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="max-w-[80%] bg-steppe-500 text-white rounded-soft px-4 py-2.5 shadow-card">
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="text-3xl shrink-0">
                      {character?.avatar_emoji}
                    </div>
                    <div className="flex-1 max-w-[85%] bg-white border border-parchment-200 rounded-soft px-4 py-2.5 shadow-card whitespace-pre-wrap">
                      {m.content}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
