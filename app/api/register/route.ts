import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  const { name, school, email, password, role } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Дутуу мэдээлэл" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Нууц үг 6+ тэмдэгттэй байх ёстой" },
      { status: 400 }
    );
  }
  if (role !== "teacher" && role !== "student") {
    return NextResponse.json({ error: "Role буруу" }, { status: 400 });
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: userData, error: userErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (userErr || !userData.user) {
    return NextResponse.json(
      { error: userErr?.message ?? "Хэрэглэгч үүсгэж чадсангүй" },
      { status: 500 }
    );
  }

  const { error: pErr } = await admin.from("profiles").insert({
    id: userData.user.id,
    email,
    name,
    role,
    school: school ?? null,
  });

  if (pErr) {
    await admin.auth.admin.deleteUser(userData.user.id);
    return NextResponse.json({ error: pErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
