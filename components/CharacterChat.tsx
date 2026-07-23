"use client";

import { useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
  cited?: { id: string; section_ref: string | null; text: string }[];
};

export default function CharacterChat({
  characterId,
  characterName,
  characterAvatar,
}: {
  characterId: string;
  characterName: string;
  characterAvatar: string;
}) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openCitations, setOpenCitations] = useState<Set<number>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      // Зочны хувьд server-т хадгалагдахгүй тул client-с history дамжуулна.
      // Нэвтэрсэн үед session_id-аас нь server өөрөө татна.
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          session_id: sessionId,
          character_id: characterId,
          message: text,
          history,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Хариу авахад алдаа гарлаа");
      }
      setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          cited: data.cited_passages ?? [],
        },
      ]);
    } catch (err: any) {
      setError(err.message ?? "Алдаа");
    } finally {
      setLoading(false);
    }
  }

  function toggleCitation(index: number) {
    setOpenCitations((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <div className="flex-1 flex flex-col min-h-[500px]">
      <div className="flex-1 space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="text-center py-12 text-ink-600">
            <div className="text-4xl mb-3">{characterAvatar}</div>
            <div className="font-display text-lg">
              {characterName}-с юу асуумаар байна?
            </div>
            <div className="text-sm mt-2">
              Жишээ: "Хэн танайхыг айсай болгосон бэ?", "Хамгийн хэцүү өдөр чинь
              хэзээ байсан бэ?", "Жамух чамд ямар анд байсан бэ?"
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className="animate-fade-in">
            {m.role === "user" ? (
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-steppe-500 text-white rounded-soft px-4 py-2.5 shadow-card">
                  {m.content}
                </div>
              </div>
            ) : (
              <div className="flex gap-3">
                <div className="text-3xl shrink-0">{characterAvatar}</div>
                <div className="flex-1 max-w-[85%]">
                  <div className="bg-white border border-parchment-200 rounded-soft px-4 py-2.5 shadow-card whitespace-pre-wrap">
                    {m.content}
                  </div>
                  {m.cited && m.cited.length > 0 && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => toggleCitation(i)}
                        className="text-xs text-steppe-500 hover:text-steppe-400 font-semibold"
                      >
                        📜 Ашигласан ишлэл ({m.cited.length})
                        {openCitations.has(i) ? " ▲" : " ▼"}
                      </button>
                      {openCitations.has(i) && (
                        <div className="mt-2 space-y-2">
                          {m.cited.map((c, ci) => (
                            <div
                              key={c.id}
                              className="text-sm bg-parchment-100 border-l-4 border-clay-400 pl-3 py-2 pr-3 rounded-r-soft"
                            >
                              <div className="text-xs text-ink-600 font-semibold mb-1">
                                [{ci + 1}]
                                {c.section_ref && ` · ${c.section_ref}`}
                              </div>
                              <div className="prose-passage text-sm">
                                {c.text}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-ink-600 animate-fade-in">
            <div className="text-3xl">{characterAvatar}</div>
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-steppe-300 rounded-full animate-pulse" />
              <span
                className="w-2 h-2 bg-steppe-300 rounded-full animate-pulse"
                style={{ animationDelay: "0.15s" }}
              />
              <span
                className="w-2 h-2 bg-steppe-300 rounded-full animate-pulse"
                style={{ animationDelay: "0.3s" }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="chip bg-clay-200 text-clay-500 w-full justify-center py-2">
            ⚠️ {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={send}
        className="sticky bottom-0 bg-parchment-50/95 backdrop-blur pt-2 pb-4 border-t border-parchment-200"
      >
        <div className="flex gap-2">
          <input
            type="text"
            className="input flex-1"
            placeholder={`${characterName}-с асуулт бичих...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !input.trim()}
          >
            Илгээх ➤
          </button>
        </div>
      </form>
    </div>
  );
}
