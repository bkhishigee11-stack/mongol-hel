import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CharacterChat from "@/components/CharacterChat";

export default async function CharacterChatPage({
  params,
}: {
  params: { slug: string; characterSlug: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: work } = await supabase
    .from("works")
    .select("id, slug, title, cover_emoji")
    .eq("slug", params.slug)
    .eq("is_published", true)
    .single();

  if (!work) notFound();

  const { data: character } = await supabase
    .from("characters")
    .select(
      "id, slug, name, title, short_bio, avatar_emoji, era_context"
    )
    .eq("work_id", work.id)
    .eq("slug", params.characterSlug)
    .eq("is_active", true)
    .single();

  if (!character) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-parchment-200 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href={`/works/${work.slug}`}
            className="btn-ghost text-sm"
          >
            ← {work.title}
          </Link>
          <div className="flex-1" />
          {!user && (
            <Link href="/register" className="btn-ghost text-sm">
              Хадгалахын тулд бүртгүүлэх →
            </Link>
          )}
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 flex flex-col">
        {/* Character intro */}
        <div className="card mb-4 !py-4">
          <div className="flex items-start gap-4">
            <div className="text-5xl">{character.avatar_emoji}</div>
            <div className="flex-1">
              <h1 className="text-xl font-display font-semibold text-ink-800">
                {character.name}
              </h1>
              {character.title && (
                <div className="text-sm text-ink-600 mt-0.5">
                  {character.title}
                </div>
              )}
              {character.short_bio && (
                <p className="text-sm text-ink-700 mt-2 leading-relaxed">
                  {character.short_bio}
                </p>
              )}
            </div>
          </div>
        </div>

        <CharacterChat
          characterId={character.id}
          characterName={character.name}
          characterAvatar={character.avatar_emoji}
        />
      </div>
    </div>
  );
}
