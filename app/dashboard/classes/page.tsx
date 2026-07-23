import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClassManager from "@/components/ClassManager";

export default async function ClassesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  const role = profile?.role ?? "student";

  let classes: any[] = [];
  if (role === "teacher") {
    const { data } = await supabase
      .from("classes")
      .select("id, name, grade, join_code, created_at")
      .eq("teacher_id", user.id)
      .order("created_at", { ascending: false });
    classes = data ?? [];
  } else {
    const { data } = await supabase
      .from("class_members")
      .select("classes(id, name, grade, teacher_id, profiles!classes_teacher_id_fkey(name))")
      .eq("student_id", user.id);
    classes = (data ?? []).map((r: any) => r.classes);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard" className="btn-ghost text-sm">
            ← Самбар
          </Link>
          <form action="/api/logout" method="POST">
            <button type="submit" className="btn-ghost text-sm">Гарах</button>
          </form>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-semibold mb-6">
          {role === "teacher" ? "📚 Миний ангиуд" : "🎓 Миний ангиуд"}
        </h1>

        <ClassManager role={role} initialClasses={classes} />
      </div>
    </div>
  );
}
