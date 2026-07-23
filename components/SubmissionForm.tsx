"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Session = {
  id: string;
  title: string | null;
  last_message_at: string;
};

export default function SubmissionForm({
  assignmentId,
  sessions,
  initialReflection,
  initialSessionId,
}: {
  assignmentId: string;
  sessions: Session[];
  initialReflection: string;
  initialSessionId: string | null;
}) {
  const router = useRouter();
  const [reflection, setReflection] = useState(initialReflection);
  const [sessionId, setSessionId] = useState<string>(
    initialSessionId ?? sessions[0]?.id ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);
    const res = await fetch(`/api/assignments/${assignmentId}/submit`, {
      method: "POST",
      body: JSON.stringify({
        reflection,
        chat_session_id: sessionId || null,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Алдаа");
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      {sessions.length > 0 && (
        <div>
          <label className="block text-sm font-semibold mb-1">
            Ямар харилцан ярианд үндэслэсэн бэ?
          </label>
          <select
            className="input"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
          >
            <option value="">Тодорхойгүй</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title || "Шинэ яриа"} —{" "}
                {new Date(s.last_message_at).toLocaleString("mn-MN")}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold mb-1">
          Эргэцүүлэл (тэмдэглэлээ бич)
        </label>
        <textarea
          className="input min-h-[180px]"
          placeholder="Дүртэй ярилцсанаас ямар шинэ ойлголт олж авсан бэ? Тэр цаг үеийг хэрхэн ойлгосон бэ?"
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          required
        />
      </div>

      {error && (
        <div className="chip bg-clay-200 text-clay-500 w-full justify-center py-2">
          ⚠️ {error}
        </div>
      )}
      {saved && !error && (
        <div className="chip bg-steppe-200 text-steppe-500 w-full justify-center py-2">
          ✅ Илгээгдлээ!
        </div>
      )}

      <button
        type="submit"
        className="btn-primary w-full"
        disabled={loading || !reflection.trim()}
      >
        {loading ? "Илгээж байна..." : "Илгээх"}
      </button>
    </form>
  );
}
