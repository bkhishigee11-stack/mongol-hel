import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJoinCode } from "@/lib/classes";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "teacher") {
    return NextResponse.json({ error: "Зөвхөн багш анги үүсгэнэ" }, { status: 403 });
  }

  const body = await req.json();
  const name = (body.name ?? "").trim();
  const grade = (body.grade ?? "").trim() || null;
  if (!name) return NextResponse.json({ error: "Ангийн нэр оруулна уу" }, { status: 400 });

  // Кодоо олж хийх — давхацсан бол дахин оролдоно
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateJoinCode();
    const { data, error } = await supabase
      .from("classes")
      .insert({ teacher_id: user.id, name, grade, join_code: code })
      .select("id, join_code")
      .single();
    if (!error && data) {
      return NextResponse.json({ id: data.id, join_code: data.join_code });
    }
    if (error && !error.message.includes("duplicate")) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }
  return NextResponse.json({ error: "Код үүсгэж чадсангүй, дахин оролдоно уу" }, { status: 500 });
}
