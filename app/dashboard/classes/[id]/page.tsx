import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AssignmentCreator from "@/components/AssignmentCreator";

export default async function ClassDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: cls } = await supabase
    .from("classes")
    .select("id, name, grade, join_code, teacher_id")
    .eq("id", params.id)
    .single();
  if (!cls) notFound();

  const isTeacher = cls.teacher_id === user.id;

  // Хэрэв багш биш бөгөөд гишүүн ч биш бол — 404
  if (!isTeacher) {
    const { data: mem } = await supabase
      .from("class_members")
      .select("student_id")
      .eq("class_id", cls.id)
      .eq("student_id", user.id)
      .maybeSingle();
    if (!mem) notFound();
  }

  const [{ data: members }, { data: assignments }, { data: works }] = await Promise.all([
    isTeacher
      ? supabase
          .from("class_members")
          .select("student_id, joined_at, profiles(name, email)")
          .eq("class_id", cls.id)
      : Promise.resolve({ data: null }),
    supabase
      .from("assignments")
      .select("id, title, due_at, created_at, works(title, slug), characters(name, avatar_emoji), chapters(chapter_number, title)")
      .eq("class_id", cls.id)
      .order("created_at", { ascending: false }),
    isTeacher
      ? supabase
          .from("works")
          .select("id, slug, title, chapters(id, chapter_number, title), characters(id, slug, name, avatar_emoji)")
          .eq("is_published", true)
          .order("order_index")
      : Promise.resolve({ data: null }),
  ]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard/classes" className="btn-ghost text-sm">
            ← Ангиуд
          </Link>
          <form action="/api/logout" method="POST">
            <button type="submit" className="btn-ghost text-sm">Гарах</button>
          </form>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Class header */}
        <div className="card flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-display font-semibold text-ink-800">
              {cls.name}
            </h1>
            {cls.grade && (
              <div className="text-sm text-ink-600 mt-0.5">{cls.grade}</div>
            )}
          </div>
          {isTeacher && (
            <div className="text-center">
              <div className="text-xs text-ink-600 mb-1">Сурагчийн код</div>
              <div className="text-3xl font-display font-bold tracking-widest bg-parchment-100 rounded-soft px-4 py-2 border-2 border-dashed border-parchment-300">
                {cls.join_code}
              </div>
            </div>
          )}
        </div>

        {/* Assignments */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-display font-semibold">📝 Даалгаврууд</h2>
            {isTeacher && (
              <a href="#new-assignment" className="btn-primary text-sm">
                + Шинэ даалгавар
              </a>
            )}
          </div>

          {!assignments || assignments.length === 0 ? (
            <div className="card text-ink-600">Одоогоор даалгавар байхгүй.</div>
          ) : (
            <div className="space-y-2">
              {assignments.map((a: any) => (
                <Link
                  key={a.id}
                  href={
                    isTeacher
                      ? `/dashboard/assignments/${a.id}/submissions`
                      : `/dashboard/assignments/${a.id}`
                  }
                  className="card !py-4 hover:shadow-pop transition-shadow block"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">
                      {a.characters?.avatar_emoji ?? "📖"}
                    </div>
                    <div className="flex-1">
                      <div className="font-display font-semibold text-lg">
                        {a.title}
                      </div>
                      <div className="text-xs text-ink-600 mt-1">
                        {a.works?.title}
                        {a.chapters &&
                          ` · ${a.chapters.chapter_number}-р бүлэг`}
                        {a.characters && ` · ${a.characters.name}`}
                      </div>
                      {a.due_at && (
                        <div className="text-xs text-clay-500 mt-1">
                          🕐 {new Date(a.due_at).toLocaleString("mn-MN")}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Members (teacher only) */}
        {isTeacher && members && (
          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">
              🎓 Сурагчид ({members.length})
            </h2>
            {members.length === 0 ? (
              <div className="card text-ink-600">
                Одоогоор сурагч нэгдээгүй байна. Дээрх кодыг сурагчиддаа өг.
              </div>
            ) : (
              <div className="card">
                <ul className="divide-y divide-parchment-200">
                  {members.map((m: any) => (
                    <li
                      key={m.student_id}
                      className="py-2 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold">{m.profiles?.name}</div>
                        <div className="text-xs text-ink-600">
                          {m.profiles?.email}
                        </div>
                      </div>
                      <div className="text-xs text-ink-600">
                        {new Date(m.joined_at).toLocaleDateString("mn-MN")}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Create assignment (teacher only) */}
        {isTeacher && works && (
          <section id="new-assignment">
            <h2 className="text-2xl font-display font-semibold mb-4">
              ✍️ Шинэ даалгавар үүсгэх
            </h2>
            <AssignmentCreator classId={cls.id} works={works as any} />
          </section>
        )}
      </div>
    </div>
  );
}
