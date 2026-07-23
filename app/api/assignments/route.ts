import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });

  const body = await req.json();
  const {
    class_id,
    work_id,
    chapter_id,
    character_id,
    title,
    instructions,
    min_messages,
    due_at,
  } = body;

  if (!class_id || !work_id || !title || !instructions) {
    return NextResponse.json(
      { error: "class_id, work_id, title, instructions заавал" },
      { status: 400 }
    );
  }

  const { data: cls } = await supabase
    .from("classes")
    .select("teacher_id")
    .eq("id", class_id)
    .single();
  if (!cls || cls.teacher_id !== user.id) {
    return NextResponse.json({ error: "Зөвшөөрөлгүй" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("assignments")
    .insert({
      class_id,
      created_by: user.id,
      work_id,
      chapter_id: chapter_id || null,
      character_id: character_id || null,
      title,
      instructions,
      min_messages: min_messages ? Number(min_messages) : null,
      due_at: due_at || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Алдаа" }, { status: 500 });
  }
  return NextResponse.json({ id: data.id });
}
