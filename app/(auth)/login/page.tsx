"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(
        authError.message === "Invalid login credentials"
          ? "Имэйл эсвэл нууц үг буруу байна"
          : authError.message
      );
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-parchment-50">
      <div className="card w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">📜</div>
          <h1 className="text-2xl font-display font-semibold text-ink-800">
            Тавтай морил!
          </h1>
          <p className="text-sm text-ink-600 mt-1">
            Өөрийн аккаунтаараа нэвтэрнэ үү
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Имэйл</label>
            <input
              type="email"
              required
              className="input"
              placeholder="jishee@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Нууц үг</label>
            <input
              type="password"
              required
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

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
            {loading ? "Нэвтэрч байна..." : "Нэвтрэх"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-ink-600">
          Аккаунт байхгүй юу?{" "}
          <Link href="/register" className="text-steppe-500 font-semibold">
            Бүртгүүлэх
          </Link>
        </div>
      </div>
    </main>
  );
}
