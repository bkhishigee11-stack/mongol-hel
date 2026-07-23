import type { SupabaseClient } from "@supabase/supabase-js";

export type Passage = {
  id: string;
  chapter_id: string;
  order_index: number;
  section_ref: string | null;
  text: string;
};

/**
 * Дүр ба сурагчийн асуултад тохирсон passage-уудыг олж татна.
 *
 * MVP стратеги (embedding-гүй):
 *   1. Тухайн дүр гардаг бүх passage-уудыг татах (character_ids array-аар).
 *   2. Сурагчийн асуултын түлхүүр үгсээр full-text search хийж, оноож эрэмбэлэх.
 *   3. Хамгийн шинэ chapter-ийн passage-ууд илүү үнэ цэнэтэй гэж үзэн ойрхон бүлгийг илүүд үзнэ.
 *   4. Хамгийн ихдээ MAX_PASSAGES passage буцаана.
 */
export async function retrievePassagesForCharacter(
  supabase: SupabaseClient,
  opts: {
    characterId: string;
    workId: string;
    chapterId?: string | null;
    userMessage: string;
    max?: number;
  }
): Promise<Passage[]> {
  const MAX = opts.max ?? 15;

  // 1. Дүр гардаг бүх passage-уудыг татах
  const { data: byCharacter } = await supabase
    .from("passages")
    .select("id, chapter_id, order_index, section_ref, text, chapters!inner(work_id)")
    .contains("character_ids", [opts.characterId])
    .eq("chapters.work_id", opts.workId);

  const passages: Passage[] = (byCharacter ?? []).map((p: any) => ({
    id: p.id,
    chapter_id: p.chapter_id,
    order_index: p.order_index,
    section_ref: p.section_ref,
    text: p.text,
  }));

  // 2. Түлхүүр үгсээр нэмэлт passage хайх (дүрд шууд тэмдэглэгдээгүй хэсгээс)
  const keywords = extractKeywords(opts.userMessage);
  if (keywords.length > 0) {
    const tsQuery = keywords.map((k) => k + ":*").join(" | ");
    const { data: byText } = await supabase
      .from("passages")
      .select(
        "id, chapter_id, order_index, section_ref, text, chapters!inner(work_id)"
      )
      .eq("chapters.work_id", opts.workId)
      .textSearch("search_tsv", tsQuery, { config: "simple" })
      .limit(MAX);

    for (const p of byText ?? []) {
      if (!passages.find((x) => x.id === (p as any).id)) {
        passages.push({
          id: (p as any).id,
          chapter_id: (p as any).chapter_id,
          order_index: (p as any).order_index,
          section_ref: (p as any).section_ref,
          text: (p as any).text,
        });
      }
    }
  }

  // 3. Тухайн бүлгийн passage-уудыг эхэнд оруулна
  const sorted = passages.sort((a, b) => {
    if (opts.chapterId) {
      if (a.chapter_id === opts.chapterId && b.chapter_id !== opts.chapterId)
        return -1;
      if (b.chapter_id === opts.chapterId && a.chapter_id !== opts.chapterId)
        return 1;
    }
    return a.order_index - b.order_index;
  });

  return sorted.slice(0, MAX);
}

/**
 * Асуултаас 3+ үсэгтэй, түгээмэл биш үгсийг гаргах.
 * Монгол хэлд stemmer байхгүй тул энгийн prefix match ашиглана.
 */
function extractKeywords(text: string): string[] {
  const stop = new Set([
    "юу", "яагаад", "хэн", "хэзээ", "хаана", "хэрхэн",
    "тэр", "энэ", "миний", "чиний", "танай", "манай",
    "байна", "байсан", "болно", "гэсэн", "гэдэг",
    "ямар", "аль", "уу", "юм", "бол", "нь", "тэгээд", "гэвч",
  ]);
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !stop.has(w))
    )
  ).slice(0, 8);
}
