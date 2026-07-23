"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Work = {
  id: string;
  slug: string;
  title: string;
  chapters: { id: string; chapter_number: number; title: string }[];
  characters: { id: string; slug: string; name: string; avatar_emoji: string }[];
};

export default function AssignmentCreator({
  classId,
  works,
}: {
  classId: string;
  works: Work[];
}) {
  const router = useRouter();
  const [workId, setWorkId] = useState<string>(works[0]?.id ?? "");
  const [chapterId, setChapterId] = useState<string>("");
  const [characterId, setCharacterId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [minMessages, setMinMessages] = useState<string>("5");
  const [dueAt, setDueAt] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeWork = useMemo(
    () => works.find((w) => w.id === workId) ?? null,
    [workId, works]
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/assignments", {
      method: "POST",
      body: JSON.stringify({
        class_id: classId,
        work_id: workId,
        chapter_id: chapterId || null,
        character_id: characterId || null,
        title,
        instructions,
        min_messages: minMessages ? Number(minMessages) : null,
        due_at: dueAt ? new Date(dueAt).toISOString() : null,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Алдаа");
      return;
    }
    router.refresh();
    setTitle("");
    setInstructions("");
    setChapterId("");
    setCharacterId("");
    setDueAt("");
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <Select label="Зохиол" value={workId} onChange={setWorkId}>
          {works.map((w) => (
            <option key={w.id} value={w.id}>
              {w.title}
            </option>
          ))}
        </Select>
        <Select label="Бүлэг (сонголт)" value={chapterId} onChange={setChapterId}>
          <option value="">Бүх бүлэг</option>
          {activeWork?.chapters
            .sort((a, b) => a.chapter_number - b.chapter_number)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.chapter_number}. {c.title}
              </option>
            ))}
        </Select>
        <Select
          label="Дүр (сонголт)"
          value={characterId}
          onChange={setCharacterId}
        >
          <option value="">Сурагч сонгоно</option>
          {activeWork?.characters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.avatar_emoji} {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">
          Даалгаврын гарчиг
        </label>
        <input
          className="input"
          placeholder="Жишээ: Өүлэнгийн хатуу хайрын тухай ярилц"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">
          Сурагчид зориулсан заавар
        </label>
        <textarea
          className="input min-h-[100px]"
          placeholder="Жишээ: 72-77 дугаар зүйлийг уншиж, Өүлэн эхтэй Бэгтэрийн үхлийн тухай ярилц. Тэр яагаад загнасан вэ? Чи түүний оронд байсан бол юу хийх байсан бэ?"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          required
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold mb-1">
            Хамгийн бага мессежийн тоо
          </label>
          <input
            type="number"
            min={1}
            className="input"
            value={minMessages}
            onChange={(e) => setMinMessages(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">
            Эцсийн хугацаа (сонголт)
          </label>
          <input
            type="datetime-local"
            className="input"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="chip bg-clay-200 text-clay-500 w-full justify-center py-2">
          ⚠️ {error}
        </div>
      )}

      <button
        type="submit"
        className="btn-primary w-full"
        disabled={loading || !title.trim() || !instructions.trim()}
      >
        {loading ? "Үүсгэж байна..." : "Даалгавар үүсгэх"}
      </button>
    </form>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">{label}</label>
      <select
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
    </div>
  );
}
