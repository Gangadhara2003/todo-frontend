"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { GlassCard, ActionButton, Label, PlusIcon, DifficultyBadge } from "@/components/ui";
import { api } from "@/lib/api";

type TodayData = {
  date: string;
  settings: any;
  leetcode: any[];
  learning: any[];
  college: any[];
  taskDefs: any[];
  taskEntries: any[];
  status: any;
  quiz: { available: boolean; passed: boolean; required: boolean; sourceDate: string };
};

export default function TodayPage() {
  return (
    <AppShell>
      <TodayInner />
    </AppShell>
  );
}

function TodayInner() {
  const [data, setData] = useState<TodayData | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setData(await api<TodayData>("/api/today"));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  if (loading || !data) {
    return <div className="text-white/40 text-sm mt-10">Loading today…</div>;
  }

  const goal = data.settings?.dailyLeetcodeGoal ?? 2;
  const locked = data.quiz.required;

  return (
    <div className="space-y-6">
      <header className="mt-2">
        <Label>{new Date(data.date).toDateString()}</Label>
        <h1 className="heading text-4xl sm:text-5xl text-white mt-2">Today&apos;s routine</h1>
        <p className="text-zinc-500 font-light mt-2">
          Nothing here is compulsory — log what you do, and watch your streak grow.
        </p>
      </header>

      {data.quiz.required && (
        <GlassCard className="p-5 border-amber-400/30 bg-amber-400/[0.06]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <Label className="text-amber-400">Quiz pending</Label>
              <p className="text-white mt-1">
                Take your retention quiz on yesterday&apos;s work before starting today.
              </p>
            </div>
            <Link href="/quiz">
              <ActionButton>Start quiz</ActionButton>
            </Link>
          </div>
        </GlassCard>
      )}

      <div className={locked ? "opacity-40 pointer-events-none select-none" : ""}>
        <div className="grid gap-6">
          <LeetCodeSection items={data.leetcode} goal={goal} onChange={load} />
          <LearningSection items={data.learning} onChange={load} />
          <CollegeSection
            items={data.college}
            started={data.settings?.collegeStarted}
            onChange={load}
          />
          <CustomTasksSection
            defs={data.taskDefs}
            entries={data.taskEntries}
            onChange={load}
          />
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- LeetCode ----------------------------- */
function LeetCodeSection({ items, goal, onChange }: { items: any[]; goal: number; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const met = items.length >= goal;
  return (
    <GlassCard className="p-6">
      <SectionHeader
        title="LeetCode"
        subtitle="Log every problem with its full details + solution"
        right={
          <span className={`text-sm ${met ? "text-emerald-400" : "text-white/60"}`}>
            {items.length} logged {met ? `· ${goal}/${goal} ✓` : `· target ${goal}`}
          </span>
        }
      />
      <div className="mt-4 grid gap-3">
        {items.map((p) => (
          <div key={p._id} className="glass rounded-2xl p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <DifficultyBadge d={p.difficulty} />
              <span className="text-white font-medium">
                {p.problemNumber && <span className="text-white/40">#{p.problemNumber} </span>}
                {p.problemName}
              </span>
              {p.url && (
                <a href={p.url} target="_blank" className="text-emerald-400 text-xs hover:underline">
                  link ↗
                </a>
              )}
            </div>
            {p.topicTags?.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {p.topicTags.map((t: string) => (
                  <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-white/60">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && <Empty text="No problems logged yet today." />}
      </div>

      {open ? (
        <LeetCodeForm
          onCancel={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            onChange();
          }}
        />
      ) : (
        <button onClick={() => setOpen(true)} className="btn-action mt-4">
          <span>Add question</span>
          <span className="icon">
            <PlusIcon />
          </span>
        </button>
      )}
    </GlassCard>
  );
}

function LeetCodeForm({ onCancel, onSaved }: { onCancel: () => void; onSaved: () => void }) {
  const [f, setF] = useState<any>({ difficulty: "Easy", language: "cpp" });
  const [saving, setSaving] = useState(false);
  function set(k: string, v: any) {
    setF((p: any) => ({ ...p, [k]: v }));
  }
  async function save() {
    if (!f.problemName) return;
    setSaving(true);
    try {
      await api("/api/leetcode", {
        method: "POST",
        body: JSON.stringify({
          ...f,
          topicTags: String(f.topicTags || "")
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean),
        }),
      });
      onSaved();
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mt-4 glass rounded-2xl p-5 grid gap-3 animate-fade-in-up">
      <div className="grid sm:grid-cols-3 gap-3">
        <input className="input" placeholder="Problem #" onChange={(e) => set("problemNumber", e.target.value)} />
        <input className="input sm:col-span-2" placeholder="Problem name *" onChange={(e) => set("problemName", e.target.value)} />
      </div>
      <div>
        <label className="label text-white/40">Difficulty</label>
        <div className="mt-1.5 flex gap-2 rounded-xl bg-white/5 border border-white/10 p-1">
          {(["Easy", "Medium", "Hard"] as const).map((d) => {
            const active = f.difficulty === d;
            const colors: Record<string, string> = {
              Easy: "bg-emerald-400/20 text-emerald-400 ring-1 ring-emerald-400/40",
              Medium: "bg-amber-400/20 text-amber-400 ring-1 ring-amber-400/40",
              Hard: "bg-red-400/20 text-red-400 ring-1 ring-red-400/40",
            };
            return (
              <button
                key={d}
                type="button"
                onClick={() => set("difficulty", d)}
                className={`segment ${active ? colors[d] : "text-white/50 hover:text-white"}`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>
      <input className="input" placeholder="Problem URL" onChange={(e) => set("url", e.target.value)} />
      <input className="input" placeholder="Topic tags (comma separated: arrays, dp)" onChange={(e) => set("topicTags", e.target.value)} />
      <textarea className="input min-h-[90px]" placeholder="Full problem description / statement" onChange={(e) => set("description", e.target.value)} />
      <textarea className="input min-h-[70px]" placeholder="Your approach / intuition" onChange={(e) => set("approach", e.target.value)} />
      <div className="grid sm:grid-cols-4 gap-3">
        <select className="select" value={f.language} onChange={(e) => set("language", e.target.value)}>
          {["cpp", "python", "java", "javascript", "go", "rust"].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <input className="input" placeholder="Time O(?)" onChange={(e) => set("timeComplexity", e.target.value)} />
        <input className="input" placeholder="Space O(?)" onChange={(e) => set("spaceComplexity", e.target.value)} />
      </div>
      <textarea className="input min-h-[120px] font-mono text-xs" placeholder="Solution code" onChange={(e) => set("solutionCode", e.target.value)} />
      <FormActions saving={saving} onCancel={onCancel} onSave={save} />
    </div>
  );
}

/* ----------------------------- Learning ----------------------------- */
function LearningSection({ items, onChange }: { items: any[]; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <GlassCard className="p-6">
      <SectionHeader title="New stuff learnt" subtitle="Topic · what · where · source" />
      <div className="mt-4 grid gap-3">
        {items.map((l) => (
          <div key={l._id} className="glass rounded-2xl p-4">
            <div className="text-white font-medium">{l.topic}</div>
            <p className="text-white/60 text-sm mt-1">{l.whatLearnt}</p>
            <div className="text-xs text-white/40 mt-2">
              {l.whereLearnt}
              {l.sourceLink && (
                <>
                  {" · "}
                  <a href={l.sourceLink} target="_blank" className="text-emerald-400 hover:underline">
                    source ↗
                  </a>
                </>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <Empty text="Nothing logged yet today." />}
      </div>
      {open ? (
        <LearningForm onCancel={() => setOpen(false)} onSaved={() => { setOpen(false); onChange(); }} />
      ) : (
        <button onClick={() => setOpen(true)} className="btn-action mt-4">
          <span>Add learning</span>
          <span className="icon"><PlusIcon /></span>
        </button>
      )}
    </GlassCard>
  );
}

function LearningForm({ onCancel, onSaved }: { onCancel: () => void; onSaved: () => void }) {
  const [f, setF] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  async function save() {
    if (!f.topic) return;
    setSaving(true);
    try {
      await api("/api/learning", { method: "POST", body: JSON.stringify(f) });
      onSaved();
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mt-4 glass rounded-2xl p-5 grid gap-3 animate-fade-in-up">
      <input className="input" placeholder="Topic name *" onChange={(e) => set("topic", e.target.value)} />
      <textarea className="input min-h-[80px]" placeholder="What did you learn?" onChange={(e) => set("whatLearnt", e.target.value)} />
      <div className="grid sm:grid-cols-2 gap-3">
        <input className="input" placeholder="Where did you learn it?" onChange={(e) => set("whereLearnt", e.target.value)} />
        <input className="input" placeholder="Source link (optional)" onChange={(e) => set("sourceLink", e.target.value)} />
      </div>
      <FormActions saving={saving} onCancel={onCancel} onSave={save} />
    </div>
  );
}

/* ----------------------------- College ----------------------------- */
function CollegeSection({ items, started, onChange }: { items: any[]; started: boolean; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [starting, setStarting] = useState(false);

  async function startCollege() {
    setStarting(true);
    try {
      await api("/api/college/start", { method: "POST" });
      onChange();
    } finally {
      setStarting(false);
    }
  }

  if (!started) {
    return (
      <GlassCard className="p-6">
        <SectionHeader title="College learnings" subtitle="Activate this when college begins" />
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-white/60 text-sm">
            College hasn&apos;t started yet. Click below to add a daily college-summary task.
          </p>
          <ActionButton onClick={startCollege} disabled={starting}>
            {starting ? "Starting…" : "Clg started"}
          </ActionButton>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-6">
      <SectionHeader title="College learnings" subtitle="Summarise what was taught today" />
      <div className="mt-4 grid gap-3">
        {items.map((c) => (
          <div key={c._id} className="glass rounded-2xl p-4">
            <p className="text-white/80 text-sm">{c.summary}</p>
            {c.subjects?.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {c.subjects.map((s: string) => (
                  <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-white/60">{s}</span>
                ))}
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && <Empty text="No college summary yet today." />}
      </div>
      {open ? (
        <CollegeForm onCancel={() => setOpen(false)} onSaved={() => { setOpen(false); onChange(); }} />
      ) : (
        <button onClick={() => setOpen(true)} className="btn-action mt-4">
          <span>Add summary</span>
          <span className="icon"><PlusIcon /></span>
        </button>
      )}
    </GlassCard>
  );
}

function CollegeForm({ onCancel, onSaved }: { onCancel: () => void; onSaved: () => void }) {
  const [f, setF] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  async function save() {
    if (!f.summary) return;
    setSaving(true);
    try {
      await api("/api/college", { method: "POST", body: JSON.stringify(f) });
      onSaved();
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mt-4 glass rounded-2xl p-5 grid gap-3 animate-fade-in-up">
      <textarea className="input min-h-[100px]" placeholder="What did they teach today? Summary…" onChange={(e) => set("summary", e.target.value)} />
      <input className="input" placeholder="Subjects (comma separated)" onChange={(e) => set("subjects", e.target.value)} />
      <FormActions saving={saving} onCancel={onCancel} onSave={save} />
    </div>
  );
}

/* ----------------------------- Custom tasks ----------------------------- */
function CustomTasksSection({ defs, entries, onChange }: { defs: any[]; entries: any[]; onChange: () => void }) {
  const [adding, setAdding] = useState(false);
  const doneMap = new Map(entries.map((e) => [String(e.taskDefId), e]));

  async function toggle(def: any) {
    const entry = doneMap.get(String(def._id));
    await api("/api/tasks/entries", {
      method: "POST",
      body: JSON.stringify({ taskDefId: def._id, done: !entry }),
    });
    onChange();
  }

  async function saveNotes(def: any, notes: string) {
    await api("/api/tasks/entries", {
      method: "POST",
      body: JSON.stringify({ taskDefId: def._id, notes, done: true }),
    });
    onChange();
  }

  async function remove(def: any) {
    if (!confirm(`Delete task "${def.title}"? This removes its history.`)) return;
    await api(`/api/tasks/${def._id}`, { method: "DELETE" });
    onChange();
  }

  return (
    <GlassCard className="p-6">
      <SectionHeader
        title="Daily tasks"
        subtitle="Your custom routine — check off and add notes"
        right={
          <button onClick={() => setAdding(true)} className="text-sm text-emerald-400 hover:underline">
            + Add task
          </button>
        }
      />
      <div className="mt-4 grid sm:grid-cols-2 gap-3">
        {defs.map((d) => {
          const entry = doneMap.get(String(d._id));
          const done = !!entry;
          return (
            <div
              key={d._id}
              className={`glass rounded-2xl p-4 transition ${done ? "ring-1 ring-emerald-400/50" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggle(d)}
                    className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center transition ${
                      done ? "bg-emerald-400 border-emerald-400 text-black" : "border-white/30"
                    }`}
                  >
                    {done && "✓"}
                  </button>
                  <div>
                    <div className="text-white font-medium" style={{ color: done ? undefined : d.color }}>
                      {d.title}
                    </div>
                    <p className="text-white/50 text-xs mt-0.5">{d.description}</p>
                  </div>
                </div>
                <button onClick={() => remove(d)} className="text-white/30 hover:text-red-400 text-xs">✕</button>
              </div>
              {done && (
                <input
                  className="input mt-3 text-xs"
                  placeholder="Notes (optional)"
                  defaultValue={entry?.notes || ""}
                  onBlur={(e) => saveNotes(d, e.target.value)}
                />
              )}
            </div>
          );
        })}
        {defs.length === 0 && <Empty text="No custom tasks yet. Add one!" />}
      </div>

      {adding && (
        <AddTaskForm onCancel={() => setAdding(false)} onSaved={() => { setAdding(false); onChange(); }} />
      )}
    </GlassCard>
  );
}

function AddTaskForm({ onCancel, onSaved }: { onCancel: () => void; onSaved: () => void }) {
  const [f, setF] = useState<any>({ color: "#34D399" });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  async function save() {
    if (!f.title) return;
    setSaving(true);
    try {
      await api("/api/tasks", { method: "POST", body: JSON.stringify(f) });
      onSaved();
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mt-4 glass rounded-2xl p-5 grid gap-3 animate-fade-in-up">
      <input className="input" placeholder="Task title *" onChange={(e) => set("title", e.target.value)} />
      <textarea className="input min-h-[60px]" placeholder="Clean description of what this task is" onChange={(e) => set("description", e.target.value)} />
      <div className="flex items-center gap-3">
        <label className="text-xs text-white/50">Accent</label>
        <input type="color" defaultValue="#34D399" onChange={(e) => set("color", e.target.value)} className="h-9 w-12 rounded bg-transparent" />
      </div>
      <FormActions saving={saving} onCancel={onCancel} onSave={save} />
    </div>
  );
}

/* ----------------------------- Shared bits ----------------------------- */
function SectionHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="heading text-xl text-white">{title}</h2>
        {subtitle && <p className="text-white/40 text-sm mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="text-white/30 text-sm italic py-2">{text}</div>;
}

function FormActions({ saving, onCancel, onSave }: { saving: boolean; onCancel: () => void; onSave: () => void }) {
  return (
    <div className="flex items-center gap-3 pt-1">
      <ActionButton onClick={onSave} disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </ActionButton>
      <button onClick={onCancel} className="text-white/50 text-sm hover:text-white">
        Cancel
      </button>
    </div>
  );
}
