import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role, school")
    .eq("id", user.id)
    .single();
  const role = profile?.role ?? "student";

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">📜</span>
            <span className="font-display text-lg font-semibold">
              Уран зохиолын хичээл
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/dashboard/classes" className="btn-ghost text-sm">
              Ангиуд
            </Link>
            <form action="/api/logout" method="POST">
              <button type="submit" className="btn-ghost text-sm">Гарах</button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile card */}
        <div className="card mb-8 flex items-center justify-between">
          <div>
            <div className="text-sm text-ink-600">Тавтай морил</div>
            <div className="text-2xl font-display font-semibold">
              {profile?.name}
            </div>
            {profile?.school && (
              <div className="text-sm text-ink-600 mt-0.5">
                {profile.school}
              </div>
            )}
          </div>
          <div className="chip bg-steppe-100 text-steppe-500">
            {role === "teacher" ? "✍️ Багш" : "🎓 Сурагч"}
          </div>
        </div>

        {role === "teacher" ? (
          <TeacherHome userId={user.id} />
        ) : (
          <StudentHome userId={user.id} />
        )}
      </div>
    </div>
  );
}

async function TeacherHome({ userId }: { userId: string }) {
  const supabase = createClient();

  const { data: classes } = await supabase
    .from("classes")
    .select("id, name, grade, join_code, class_members(student_id), assignments(id)")
    .eq("teacher_id", userId)
    .order("created_at", { ascending: false });

  const { data: works } = await supabase
    .from("works")
    .select("id, slug, title, cover_emoji, era")
    .eq("is_published", true)
    .order("order_index");

  return (
    <>
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-display font-semibold">📚 Миний ангиуд</h2>
          <Link href="/dashboard/classes" className="btn-primary text-sm">
            + Шинэ анги
          </Link>
        </div>
        {!classes || classes.length === 0 ? (
          <div className="card text-ink-600">
            Одоогоор анги үүсгээгүй байна.{" "}
            <Link href="/dashboard/classes" className="text-steppe-500 font-semibold">
              Эхний ангиа үүсгэх
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((c: any) => (
              <Link
                key={c.id}
                href={`/dashboard/classes/${c.id}`}
                className="card hover:shadow-pop transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-semibold text-lg truncate">
                      {c.name}
                    </div>
                    {c.grade && (
                      <div className="text-xs text-ink-600">{c.grade}</div>
                    )}
                    <div className="flex gap-3 mt-2 text-xs text-ink-600">
                      <span>👥 {c.class_members?.length ?? 0}</span>
                      <span>📝 {c.assignments?.length ?? 0}</span>
                    </div>
                  </div>
                  <div className="chip bg-parchment-200 text-ink-700 font-mono tracking-widest text-xs shrink-0">
                    {c.join_code}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-display font-semibold mb-4">📖 Бүтээлүүд</h2>
        {!works || works.length === 0 ? (
          <div className="card text-ink-600">Зохиол ачаалаагүй байна.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {works.map((w) => (
              <Link
                key={w.id}
                href={`/works/${w.slug}`}
                className="card hover:shadow-pop transition-shadow flex items-center gap-4"
              >
                <div className="text-4xl">{w.cover_emoji}</div>
                <div>
                  <div className="font-display font-semibold text-lg">
                    {w.title}
                  </div>
                  {w.era && <div className="text-xs text-ink-600">{w.era}</div>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

async function StudentHome({ userId }: { userId: string }) {
  const supabase = createClient();

  // Сурагчийн ангиуд
  const { data: memberships } = await supabase
    .from("class_members")
    .select("class_id, classes(id, name, profiles!classes_teacher_id_fkey(name))")
    .eq("student_id", userId);

  const classIds = (memberships ?? []).map((m: any) => m.class_id);

  // Даалгаврууд + өөрийн илгээлт
  let assignments: any[] = [];
  if (classIds.length > 0) {
    const { data } = await supabase
      .from("assignments")
      .select(
        "id, title, due_at, created_at, class_id, classes(name), works(title, cover_emoji), characters(name, avatar_emoji), assignment_submissions!left(submitted_at)"
      )
      .in("class_id", classIds)
      .order("created_at", { ascending: false });
    assignments = data ?? [];
  }

  const { data: recentSessions } = await supabase
    .from("chat_sessions")
    .select(
      "id, title, last_message_at, characters(name, avatar_emoji, slug, works(slug, title))"
    )
    .eq("student_id", userId)
    .order("last_message_at", { ascending: false })
    .limit(4);

  return (
    <>
      {/* Assignments */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-display font-semibold">📝 Даалгаврууд</h2>
          <Link href="/dashboard/classes" className="btn-ghost text-sm">
            Ангиуд →
          </Link>
        </div>

        {classIds.length === 0 ? (
          <div className="card text-ink-600">
            Ангид нэгдээгүй байна.{" "}
            <Link
              href="/dashboard/classes"
              className="text-steppe-500 font-semibold"
            >
              Кодоор нэгдэх
            </Link>
          </div>
        ) : assignments.length === 0 ? (
          <div className="card text-ink-600">Одоогоор даалгавар өгөөгүй байна.</div>
        ) : (
          <div className="space-y-2">
            {assignments.map((a: any) => {
              const submitted =
                Array.isArray(a.assignment_submissions) &&
                a.assignment_submissions.length > 0;
              return (
                <Link
                  key={a.id}
                  href={`/dashboard/assignments/${a.id}`}
                  className="card !py-4 hover:shadow-pop transition-shadow block"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">
                      {a.characters?.avatar_emoji ?? a.works?.cover_emoji ?? "📖"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-semibold text-lg">
                        {a.title}
                      </div>
                      <div className="text-xs text-ink-600 mt-1">
                        {a.classes?.name} · {a.works?.title}
                        {a.characters && ` · ${a.characters.name}`}
                      </div>
                      {a.due_at && (
                        <div className="text-xs text-clay-500 mt-1">
                          🕐 {new Date(a.due_at).toLocaleString("mn-MN")}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0">
                      {submitted ? (
                        <div className="chip bg-steppe-200 text-steppe-500">
                          ✅ Илгээсэн
                        </div>
                      ) : (
                        <div className="chip bg-clay-200 text-clay-500">
                          ⏳ Хүлээгдэж буй
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent chats */}
      {recentSessions && recentSessions.length > 0 && (
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4">
            💬 Сүүлийн харилцан яриа
          </h2>
          <div className="space-y-2">
            {recentSessions.map((s: any) => (
              <Link
                key={s.id}
                href={`/works/${s.characters.works.slug}/characters/${s.characters.slug}`}
                className="card !py-3 hover:shadow-pop transition-shadow flex items-center gap-3"
              >
                <div className="text-2xl">{s.characters.avatar_emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">
                    {s.title || "Шинэ яриа"}
                  </div>
                  <div className="text-xs text-ink-600">
                    {s.characters.name} · {s.characters.works.title}
                  </div>
                </div>
                <div className="text-xs text-ink-600 shrink-0">
                  {new Date(s.last_message_at).toLocaleDateString("mn-MN")}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
