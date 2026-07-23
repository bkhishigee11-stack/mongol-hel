"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type ClassRow = {
  id: string;
  name: string;
  grade?: string | null;
  join_code?: string;
  profiles?: { name: string } | null;
};

export default function ClassManager({
  role,
  initialClasses,
}: {
  role: "teacher" | "student";
  initialClasses: ClassRow[];
}) {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassRow[]>(initialClasses);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Teacher form state
  const [newName, setNewName] = useState("");
  const [newGrade, setNewGrade] = useState("");

  // Student form state
  const [code, setCode] = useState("");

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/classes", {
      method: "POST",
      body: JSON.stringify({ name: newName, grade: newGrade }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Алдаа");
      return;
    }
    setClasses((prev) => [
      { id: data.id, name: newName, grade: newGrade || null, join_code: data.join_code },
      ...prev,
    ]);
    setNewName("");
    setNewGrade("");
  }

  async function joinClass(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/classes/join", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Алдаа");
      return;
    }
    setCode("");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {role === "teacher" ? (
        <div className="card">
          <h2 className="font-display font-semibold text-lg mb-3">
            ➕ Шинэ анги үүсгэх
          </h2>
          <form onSubmit={createClass} className="grid sm:grid-cols-3 gap-3">
            <input
              className="input sm:col-span-2"
              placeholder="Ангийн нэр (Жишээ: 8а анги)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <input
              className="input"
              placeholder="Анги / курс (сонголт)"
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
            />
            <button
              type="submit"
              className="btn-primary sm:col-span-3"
              disabled={loading || !newName.trim()}
            >
              {loading ? "..." : "Үүсгэх"}
            </button>
          </form>
        </div>
      ) : (
        <div className="card">
          <h2 className="font-display font-semibold text-lg mb-3">
            🔑 Ангид нэгдэх
          </h2>
          <form onSubmit={joinClass} className="flex gap-2">
            <input
              className="input flex-1 uppercase tracking-widest text-center font-display"
              placeholder="ABCD23"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              required
            />
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "..." : "Нэгдэх"}
            </button>
          </form>
          <p className="text-xs text-ink-600 mt-2">
            Багш танайд 6 тэмдэгттэй код өгсөн болно.
          </p>
        </div>
      )}

      {error && (
        <div className="chip bg-clay-200 text-clay-500 w-full justify-center py-2">
          ⚠️ {error}
        </div>
      )}

      <div>
        <h2 className="font-display font-semibold text-lg mb-3">
          {classes.length === 0
            ? "Одоогоор анги байхгүй"
            : `${classes.length} анги`}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {classes.map((c) => (
            <Link
              key={c.id}
              href={`/dashboard/classes/${c.id}`}
              className="card hover:shadow-pop transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-display font-semibold text-lg">
                    {c.name}
                  </div>
                  {c.grade && (
                    <div className="text-xs text-ink-600 mt-0.5">{c.grade}</div>
                  )}
                  {c.profiles?.name && (
                    <div className="text-xs text-ink-600 mt-1">
                      Багш: {c.profiles.name}
                    </div>
                  )}
                </div>
                {c.join_code && (
                  <div className="chip bg-parchment-200 text-ink-700 font-mono tracking-widest">
                    {c.join_code}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
