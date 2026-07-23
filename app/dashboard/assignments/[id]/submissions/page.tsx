import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function SubmissionsPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: assignment } = await supabase
    .from("assignments")
    .select(
      "id, title, instructions, class_id, character_id, classes(name, teacher_id), characters(name, avatar_emoji), works(title)"
    )
    .eq("id", params.id)
    .single();
  if (!assignment) notFound();
  if ((assignment as any).classes?.teacher_id !== user.id) notFound();

  const [{ data: members }, { data: submissions }] = await Promise.all([
    supabase
      .from("class_members")
      .select("student_id, joined_at, profiles(name, email)")
      .eq("class_id", assignment.class_id),
    supabase
      .from("assignment_submissions")
      .select("student_id, reflection, submitted_at, chat_session_id, chat_sessions(id)")
      .eq("assignment_id", params.id),
  ]);

  const subsByStudent = new Map<string, any>();
  for (const s of submissions ?? []) subsByStudent.set(s.student_id, s);

  const stats = {
    total: members?.length ?? 0,
    submitted: submissions?.length ?? 0,
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href={`/dashboard/classes/${assignment.class_id}`}
            className="btn-ghost text-sm"
          >
            ← Анги
          </Link>
          <form action="/api/logout" method="POST">
            <button type="submit" className="btn-ghost text-sm">Гарах</button>
          </form>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="card">
          <div className="text-xs text-ink-600 uppercase font-semibold tracking-wide">
            {(assignment as any).classes?.name}
          </div>
          <h1 className="text-2xl font-display font-semibold mt-1">
            {assignment.title}
          </h1>
          <div className="text-sm text-ink-600 mt-1">
            {(assignment as any).works?.title}
            {(assignment as any).characters &&
              ` · ${(assignment as any).characters.avatar_emoji} ${
                (assignment as any).characters.name
              }`}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-lg">
              📊 Гүйцэтгэл
            </h2>
            <div className="text-sm">
              <span className="font-semibold text-steppe-500">
                {stats.submitted}
              </span>{" "}
              / {stats.total} илгээсэн
            </div>
          </div>

          {!members || members.length === 0 ? (
            <div className="text-ink-600">Сурагч нэгдээгүй.</div>
          ) : (
            <div className="divide-y divide-parchment-200">
              {members.map((m: any) => {
                const sub = subsByStudent.get(m.student_id);
                return (
                  <div key={m.student_id} className="py-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold">{m.profiles?.name}</div>
                        <div className="text-xs text-ink-600">
                          {m.profiles?.email}
                        </div>
                      </div>
                      {sub ? (
                        <div className="text-right shrink-0">
                          <div className="chip bg-steppe-200 text-steppe-500">
                            ✅ Илгээсэн
                          </div>
                          <div className="text-xs text-ink-600 mt-1">
                            {new Date(sub.submitted_at).toLocaleDateString(
                              "mn-MN"
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="chip bg-parchment-200 text-ink-700 shrink-0">
                          Хүлээгдэж буй
                        </div>
                      )}
                    </div>
                    {sub && (
                      <div className="mt-2 ml-0">
                        <details className="text-sm">
                          <summary className="cursor-pointer text-steppe-500 font-semibold hover:text-steppe-400">
                            📝 Эргэцүүлэл унших
                          </summary>
                          <div className="mt-2 p-3 bg-parchment-100 rounded-soft border border-parchment-200 whitespace-pre-wrap text-ink-700">
                            {sub.reflection}
                          </div>
                          {sub.chat_session_id && (
                            <Link
                              href={`/dashboard/chats/${sub.chat_session_id}`}
                              className="inline-block mt-2 text-xs text-steppe-500 hover:text-steppe-400 font-semibold"
                            >
                              💬 Ярианы бичлэгийг үзэх →
                            </Link>
                          )}
                        </details>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
