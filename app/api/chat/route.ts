import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropic, CLAUDE_MODEL } from "@/lib/anthropic";
import { retrievePassagesForCharacter } from "@/lib/chat/retrieve";
import { buildCharacterSystemPrompt } from "@/lib/chat/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

type Body = {
  session_id?: string | null;
  character_id: string;
  chapter_id?: string | null;
  message: string;
  // Зочны хувьд өмнөх мессежүүдээ client-с явуулна (server-т хадгалагдахгүй)
  history?: { role: "user" | "assistant"; content: string }[];
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  if (!body?.message || !body?.character_id) {
    return NextResponse.json(
      { error: "message болон character_id заавал" },
      { status: 400 }
    );
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // user null байж болно — зочин ярилцах горим (DB-д юу ч хадгалахгүй)

  // 1. Дүр ба зохиол
  const { data: character, error: cErr } = await supabase
    .from("characters")
    .select(
      "id, name, title, short_bio, avatar_emoji, era_context, voice_guide, system_prompt, work_id, works(title)"
    )
    .eq("id", body.character_id)
    .single();

  if (cErr || !character) {
    return NextResponse.json({ error: "Дүр олдсонгүй" }, { status: 404 });
  }

  // 2. Session — зөвхөн нэвтэрсэн хэрэглэгчид үүсгэнэ
  let sessionId = body.session_id ?? null;
  if (user && !sessionId) {
    const title = body.message.slice(0, 80);
    const { data: newSession } = await supabase
      .from("chat_sessions")
      .insert({
        student_id: user.id,
        character_id: character.id,
        chapter_id: body.chapter_id ?? null,
        title,
      })
      .select("id")
      .single();
    sessionId = newSession?.id ?? null;
  }

  // 3. Хуучин мессежүүд — зөвхөн нэвтэрсэн хэрэглэгчийн server-ээс.
  //    Зочны хувьд client-с history-г заавал явуулбал ашиглана.
  let history: { role: string; content: string }[] = [];
  if (user && sessionId) {
    const { data } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });
    history = data ?? [];
  } else if (Array.isArray(body.history)) {
    history = body.history.filter(
      (m: any) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string"
    );
  }

  // 4. RAG — passage татах
  const passages = await retrievePassagesForCharacter(supabase, {
    characterId: character.id,
    workId: (character as any).work_id,
    chapterId: body.chapter_id ?? null,
    userMessage: body.message,
  });

  // 5. Хэрэглэгчийн мессежийг хадгалах (зөвхөн нэвтэрсэн үед)
  if (user && sessionId) {
    await supabase.from("chat_messages").insert({
      session_id: sessionId,
      role: "user",
      content: body.message,
    });
  }

  // 6. Claude-д хандах
  const systemPrompt = buildCharacterSystemPrompt(
    {
      name: character.name,
      title: character.title,
      era_context: character.era_context,
      voice_guide: character.voice_guide,
      system_prompt: character.system_prompt,
      work_title: (character as any).works?.title ?? "",
    },
    passages
  );

  const anthropic = getAnthropic();
  let assistantText = "";
  try {
    const resp = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 800,
      system: systemPrompt,
      messages: [
        ...(history ?? []).map((m: any) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        })),
        { role: "user", content: body.message },
      ],
    });
    assistantText = resp.content
      .filter((c: any) => c.type === "text")
      .map((c: any) => c.text)
      .join("\n")
      .trim();
  } catch (err: any) {
    return NextResponse.json(
      { error: `Claude API алдаа: ${err.message ?? "тодорхойгүй"}` },
      { status: 500 }
    );
  }

  // 7. Хариултыг хадгалах (зөвхөн нэвтэрсэн үед)
  if (user && sessionId) {
    await supabase.from("chat_messages").insert({
      session_id: sessionId,
      role: "assistant",
      content: assistantText,
      cited_passage_ids: passages.map((p) => p.id),
    });

    await supabase
      .from("chat_sessions")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", sessionId);
  }

  return NextResponse.json({
    session_id: sessionId,
    reply: assistantText,
    cited_passages: passages.map((p) => ({
      id: p.id,
      section_ref: p.section_ref,
      text: p.text,
    })),
  });
}
