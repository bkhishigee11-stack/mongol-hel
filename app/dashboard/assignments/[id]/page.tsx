import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SubmissionForm from "@/components/SubmissionForm";

export default async function AssignmentDetailPage({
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
      "id, title, instructions, min_messages, due_at, class_id, work_id, chapter_id, character_id, works(slug, title, cover_emoji), chapters(chapter_number, title), characters(slug, name, avatar_emoji), classes(name, teacher_id)"
    )
    .eq("id", params.id)
    .single();
  if (!assignment) notFound();

  // Багш өөрийн даалгавар руу орвол submissions-руу шилжүүлнэ
  if ((assignment as any).classes?.teacher_id === user.id) {
    redirect(`/dashboard/assignments/${params.id}/submissions`);
  }

  const work = (assignment as any).works;
  const character = (assignment as any).characters;
  const chapter = (assignment as any).chapters;

  // Сурагчийн одоогийн илгээлт
  const { data: existing } = await supabase
    .from("assignment_submissions")
    .select("reflection, submitted_at, chat_session_id")
    .eq("assignment_id", params.id)
    .eq("student_id", user.id)
    .maybeSingle();

  // Тухайн дүртэй холбоотой сурагчийн сүүлийн чат session-ууд
  let sessions: any[] = [];
  if (character) {
    const { data } = await supabase
      .from("chat_sessions")
      .select("id, title, last_message_at")
      .eq("student_id", user.id)
      .eq("character_id", assignment.character_id!)
      .order("last_message_at", { ascending: false })
      .limit(5);
    sessions = data ?? [];
  }

  const chatHref = character
    ? `/works/${work.slug}/characters/${character.slug}`
    : `/works/${work.slug}`;

  return (
    <div className="min-h-screen">
      <header className="border-b border-parchment-200 bg-white/60 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/dashboard" className="btn-ghost text-sm">
            ← Самбар
          </Link>
          <form action="/api/logout" method="POST">
            <button type="submit" className="btn-ghost text-sm">Гарах</button>
          </form>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="card">
          <div className="flex items-start gap-4">
            <div className="text-5xl">{character?.avatar_emoji ?? work.cover_emoji}</div>
            <div className="flex-1">
              <div className="text-xs text-ink-600 uppercase font-semibold tracking-wide">
                {(assignment as any).classes?.name} · Даалгавар
              </div>
              <h1 className="text-2xl font-display font-semibold mt-1">
                {assignment.title}
              </h1>
              <div className="text-sm text-ink-600 mt-1">
                {work.title}
                {chapter && ` · ${chapter.chapter_number}. ${chapter.title}`}
                {character && ` · ${character.name}`}
              </div>
              {assignment.due_at && (
                <div className="text-xs text-clay-500 mt-2">
                  🕐 Эцсийн хугацаа:{" "}
                  {new Date(assignment.due_at).toLocaleString("mn-MN")}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 p-4 bg-parchment-100 rounded-soft border border-parchment-200">
            <div className="text-xs text-ink-600 font-semibold mb-1">
              📋 Заавар
            </div>
            <p className="text-ink-700 whitespace-pre-wrap leading-relaxed">
              {assignment.instructions}
            </p>
            {assignment.min_messages && (
              <div className="text-xs text-ink-600 mt-2">
                💬 Хамгийн бага {assignment.min_messages} мессеж солилцоно.
              </div>
            )}
          </div>

          <div className="mt-5">
            <Link href={chatHref} className="btn-primary">
              {character ? `${character.name}-тэй ярилцах →` : "Дүр сонгож ярилцах →"}
            </Link>
          </div>
        </div>

        {/* Existing submission */}
        {existing && (
          <div className="card bg-steppe-100 border-steppe-200">
            <div className="text-xs font-semibold text-steppe-500 mb-1">
              ✅ Илгээсэн: {new Date(existing.submitted_at).toLocaleString("mn-MN")}
            </div>
            <p className="text-ink-700 whitespace-pre-wrap">
              {existing.reflection}
            </p>
            <div className="text-xs text-ink-600 mt-3">
              Доор шинэчилж илгээж болно.
            </div>
          </div>
        )}

        {/* Submission form */}
        <div>
          <h2 className="text-xl font-display font-semibold mb-3">
            ✍️ Эргэцүүлэл бичих
          </h2>
          <SubmissionForm
            assignmentId={assignment.id}
            sessions={sessions}
            initialReflection={existing?.reflection ?? ""}
            initialSessionId={existing?.chat_session_id ?? null}
          />
        </div>
      </div>
    </div>
  );
}
