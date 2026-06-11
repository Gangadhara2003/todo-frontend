"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { GlassCard, ActionButton, Label } from "@/components/ui";
import { api, clearToken } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  return (
    <AppShell>
      <SettingsInner />
    </AppShell>
  );
}

function SettingsInner() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ username: string }>("/api/auth/me")
      .then((d) => {
        setUsername(d.username);
        setNewUsername(d.username);
      })
      .catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (newPassword !== confirm) {
      setMsg({ type: "err", text: "New password and confirmation don't match." });
      return;
    }
    setSaving(true);
    try {
      await api("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword, newUsername }),
      });
      setMsg({ type: "ok", text: "Updated! Please log in again with your new credentials." });
      setTimeout(() => {
        clearToken();
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      setMsg({ type: "err", text: err?.message || "Could not update credentials." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <header className="mt-2">
        <Label>Account</Label>
        <h1 className="heading text-4xl text-white mt-2">Settings</h1>
        <p className="text-zinc-500 font-light mt-2">Manage your login credentials.</p>
      </header>

      <GlassCard className="p-6">
        <h2 className="heading text-xl text-white">Change login</h2>
        <p className="text-white/40 text-sm mt-1">
          Current user: <span className="text-emerald-400">{username || "…"}</span>
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label text-white/50">Username</label>
            <input className="input mt-1.5" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />
          </div>
          <div>
            <label className="label text-white/50">Current password *</label>
            <input
              className="input mt-1.5"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label text-white/50">New password *</label>
              <input
                className="input mt-1.5"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 4 characters"
              />
            </div>
            <div>
              <label className="label text-white/50">Confirm new *</label>
              <input
                className="input mt-1.5"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat new password"
              />
            </div>
          </div>

          {msg && (
            <p className={`text-sm ${msg.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>
          )}

          <div className="pt-2">
            <ActionButton type="submit" disabled={saving}>
              {saving ? "Saving…" : "Update credentials"}
            </ActionButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
