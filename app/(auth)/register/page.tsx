"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Role = "teacher" | "student";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-parchment-50" />}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const params = useSearchParams();
  const initialRole: Role = params.get("role") === "teacher" ? "teacher" : "student";

  const [role, setRole] = useState<Role>(initialRole);
  const [form, setForm] = useState({
    name: "",
    school: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/register", {
      method: "POST",
      body: JSON.stringify({ ...form, role }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Бүртгэлд алдаа гарлаа");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8 bg-parchment-50">
      <div className="card w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🎓</div>
          <h1 className="text-2xl font-display font-semibold text-ink-800">
            Шинэ аккаунт
          </h1>
        </div>

        {/* Role toggle */}
        <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-parchment-100 rounded-soft">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={`py-2 rounded-soft text-sm font-semibold transition-colors ${
              role === "student"
                ? "bg-white text-ink-800 shadow-card"
                : "text-ink-600"
            }`}
          >
            🎓 Сурагч
          </button>
          <button
            type="button"
            onClick={() => setRole("teacher")}
            className={`py-2 rounded-soft text-sm font-semibold transition-colors ${
              role === "teacher"
                ? "bg-white text-ink-800 shadow-card"
                : "text-ink-600"
            }`}
          >
            ✍️ Багш
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            label={role === "teacher" ? "Багшийн нэр" : "Таны нэр"}
            placeholder="Овог, нэр"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
          />
          <Field
            label="Сургууль"
            placeholder="Жишээ: 5-р сургууль"
            value={form.school}
            onChange={(v) => setForm({ ...form, school: v })}
            required={false}
          />
          <Field
            label="Имэйл"
            type="email"
            placeholder="jishee@example.com"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Field
            label="Нууц үг"
            type="password"
            placeholder="6+ тэмдэгт"
            value={form.password}
            onChange={(v) => setForm({ ...form, password: v })}
          />

          {error && (
            <div className="chip bg-clay-200 text-clay-500 w-full justify-center py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Бүртгэж байна..." : "Бүртгүүлэх"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-ink-600">
          Аккаунттай юу?{" "}
          <Link href="/login" className="text-steppe-500 font-semibold">
            Нэвтрэх
          </Link>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  required = true,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">
        {label}
        {!required && (
          <span className="text-ink-600/50 font-normal"> (сонголт)</span>
        )}
      </label>
      <input
        type={type}
        required={required}
        className="input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
