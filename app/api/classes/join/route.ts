import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });

  const { code } = await req.json();
  const cleaned = (code ?? "").toString().trim().toUpperCase();
  if (!cleaned) return NextResponse.json({ error: "Код оруулна уу" }, { status: 400 });

  // classes-ийн RLS-ийн улмаас багш өөрийн ангийг л хардаг. Сурагч кодоор ангийг олохын тулд
  // service role ашиглаж уншина (аюулгүй — код өөрөө нууц үг).
  const { createClient: createAdmin } = await import("@supabase/supabase-js");
  const admin = createAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: cls } = await admin
    .from("classes")
    .select("id, name")
    .eq("join_code", cleaned)
    .single();

  if (!cls) return NextResponse.json({ error: "Ийм код олдсонгүй" }, { status: 404 });

  const { error: joinErr } = await supabase
    .from("class_members")
    .insert({ class_id: cls.id, student_id: user.id });

  if (joinErr && !joinErr.message.includes("duplicate")) {
    return NextResponse.json({ error: joinErr.message }, { status: 500 });
  }

  return NextResponse.json({ class_id: cls.id, class_name: cls.name });
}
