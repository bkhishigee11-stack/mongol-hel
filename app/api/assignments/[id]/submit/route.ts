import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });

  const { reflection, chat_session_id } = await req.json();
  if (!reflection || !reflection.trim()) {
    return NextResponse.json({ error: "Эргэцүүлэл бичнэ үү" }, { status: 400 });
  }

  // Даалгавар байгаа эсэх + сурагч гишүүн эсэх (RLS хамгаалалттай)
  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, class_id")
    .eq("id", params.id)
    .single();
  if (!assignment) {
    return NextResponse.json({ error: "Даалгавар олдсонгүй" }, { status: 404 });
  }

  const { error } = await supabase
    .from("assignment_submissions")
    .upsert(
      {
        assignment_id: params.id,
        student_id: user.id,
        chat_session_id: chat_session_id || null,
        reflection: reflection.trim(),
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "assignment_id,student_id" }
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
