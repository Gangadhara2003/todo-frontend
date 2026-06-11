"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login, getToken } from "@/lib/api";
import { GlassCard, ActionButton, Label } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) router.replace("/");
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      router.push("/");
    } catch (err: any) {
      setError(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen surface-dark overflow-hidden flex items-center justify-center px-4">
      {/* Oversized faint background word */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center select-none">
        <span className="text-[28vw] font-bold text-white/[0.03] tracking-tightest blur-sm">FOCUS</span>
      </div>

      <GlassCard strong className="relative z-10 w-full max-w-md p-8 sm:p-10">
        <Label>Welcome back</Label>
        <h1 className="heading text-3xl text-white mt-2">
          Daily<span className="text-emerald-400">Driver</span>
        </h1>
        <p className="text-zinc-500 mt-2 text-sm font-light">
          Your daily routine, documented and quizzed.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="label text-white/50">Username</label>
            <input
              className="input mt-1.5"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoFocus
            />
          </div>
          <div>
            <label className="label text-white/50">Password</label>
            <input
              className="input mt-1.5"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="pt-2">
            <ActionButton type="submit" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </ActionButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
