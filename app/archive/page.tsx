"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { GlassCard, Label, DifficultyBadge } from "@/components/ui";
import { api } from "@/lib/api";

export default function ArchivePage() {
  return (
    <AppShell>
      <ArchiveInner />
    </AppShell>
  );
}

function ArchiveInner() {
  const [items, setItems] = useState<any[]>([]);
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (q) params.set("q", q);
    try {
      setItems(await api(`/api/archive?${params.toString()}`));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <div className="space-y-6">
      <header className="mt-2">
        <Label>Knowledge base</Label>
        <h1 className="heading text-4xl sm:text-5xl text-white mt-2">Your archive</h1>
        <p className="text-zinc-500 font-light mt-2">Everything you&apos;ve logged — clean, searchable, and yours.</p>
      </header>

      {/* Toolbar */}
      <GlassCard className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="glass rounded-full p-1 flex gap-1">
          {[
            ["all", "All"],
            ["leetcode", "LeetCode"],
            ["learning", "Learning"],
            ["college", "College"],
          ].map(([v, label]) => (
            <button
              key={v}
              onClick={() => setType(v)}
              className={`px-4 py-1.5 rounded-full text-sm transition ${
                type === v ? "bg-white/10 text-white" : "text-white/50 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className="input !w-64"
            placeholder="Search…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <button onClick={load} className="px-4 rounded-xl bg-white/10 text-white text-sm hover:bg-white/20">
            Go
          </button>
        </div>
      </GlassCard>

      {loading ? (
        <div className="text-white/40 text-sm">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-white/30 text-sm italic">Nothing here yet. Start logging on the Today page.</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((it) => (
            <EntryCard key={`${it.kind}-${it._id}`} it={it} />
          ))}
        </div>
      )}
    </div>
  );
}

function EntryCard({ it }: { it: any }) {
  if (it.kind === "leetcode") return <LeetCard it={it} />;
  if (it.kind === "learning") return <LearnCard it={it} />;
  return <CollegeCard it={it} />;
}

function LeetCard({ it }: { it: any }) {
  const [open, setOpen] = useState(false);
  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="label text-emerald-400">LeetCode · {it.date}</span>
        <DifficultyBadge d={it.difficulty} />
      </div>
      <h3 className="heading text-lg text-white mt-2">
        {it.problemNumber && <span className="text-white/40">#{it.problemNumber} </span>}
        {it.problemName}
      </h3>
      {it.topicTags?.length > 0 && (
        <div className="flex gap-1.5 flex-wrap mt-2">
          {it.topicTags.map((t: string) => (
            <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-white/60">{t}</span>
          ))}
        </div>
      )}
      {it.description && <p className="text-white/60 text-sm mt-3 line-clamp-3">{it.description}</p>}

      <button onClick={() => setOpen((o) => !o)} className="text-emerald-400 text-sm mt-3 hover:underline">
        {open ? "Hide solution" : "View solution"}
      </button>

      {open && (
        <div className="mt-3 space-y-3 animate-fade-in-up">
          {it.approach && (
            <div>
              <span className="label text-white/40">Approach</span>
              <p className="text-white/70 text-sm mt-1">{it.approach}</p>
            </div>
          )}
          <div className="flex gap-4 text-xs text-white/50">
            {it.timeComplexity && <span>Time: <span className="text-emerald-400">{it.timeComplexity}</span></span>}
            {it.spaceComplexity && <span>Space: <span className="text-emerald-400">{it.spaceComplexity}</span></span>}
          </div>
          {it.solutionCode && (
            <pre className="rounded-xl bg-black/60 border border-white/10 p-4 overflow-x-auto text-xs font-mono text-emerald-300 whitespace-pre">
              {it.solutionCode}
            </pre>
          )}
        </div>
      )}
    </GlassCard>
  );
}

function LearnCard({ it }: { it: any }) {
  return (
    <GlassCard className="p-5">
      <span className="label text-blue-400">Learning · {it.date}</span>
      <h3 className="heading text-lg text-white mt-2">{it.topic}</h3>
      <p className="text-white/70 text-sm mt-2">{it.whatLearnt}</p>
      <div className="text-xs text-white/40 mt-3">
        {it.whereLearnt}
        {it.sourceLink && (
          <>
            {" · "}
            <a href={it.sourceLink} target="_blank" className="text-emerald-400 hover:underline">source ↗</a>
          </>
        )}
      </div>
    </GlassCard>
  );
}

function CollegeCard({ it }: { it: any }) {
  return (
    <GlassCard className="p-5">
      <span className="label text-purple-400">College · {it.date}</span>
      <p className="text-white/80 text-sm mt-3">{it.summary}</p>
      {it.subjects?.length > 0 && (
        <div className="flex gap-1.5 flex-wrap mt-3">
          {it.subjects.map((s: string) => (
            <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-white/60">{s}</span>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
