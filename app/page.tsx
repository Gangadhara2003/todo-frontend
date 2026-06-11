"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { GlassCard, GlassStat, Label, ActionButton } from "@/components/ui";
import { api } from "@/lib/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardInner />
    </AppShell>
  );
}

type Overview = {
  date: string;
  streak: number;
  heatmap: { date: string; level: number }[];
  today: any;
  summaries: { day: any; week: any; month: any };
  allTime: { leetcode: number; learning: number; college: number };
};

function DashboardInner() {
  const [data, setData] = useState<Overview | null>(null);
  const [range, setRange] = useState<"day" | "week" | "month">("week");

  useEffect(() => {
    api<Overview>("/api/summary/overview").then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="text-white/40 text-sm mt-10">Loading dashboard…</div>;

  const sum = data.summaries[range];
  const diffData = [
    { name: "Easy", value: sum.difficulty.Easy, color: "#34D399" },
    { name: "Medium", value: sum.difficulty.Medium, color: "#FBBF24" },
    { name: "Hard", value: sum.difficulty.Hard, color: "#F87171" },
  ].filter((d) => d.value > 0);

  // Next tasks
  const goal = 2;
  const next: string[] = [];
  const t = data.today;
  if (!t || (t.leetcodeCount ?? 0) < goal) next.push(`Solve ${goal - (t?.leetcodeCount ?? 0)} more LeetCode`);
  if (!t?.learningDone) next.push("Log something new you learnt");
  if (t && !t.quizPassed) next.push("Take today's quiz");

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section>
        <Label>Good to see you</Label>
        <h1 className="heading text-4xl sm:text-6xl text-white mt-3 max-w-2xl">
          Your routine, <span className="text-emerald-400">documented</span> and quizzed.
        </h1>
        <div className="mt-6 flex flex-wrap gap-4">
          <GlassStat metric={`${data.streak}🔥`} label="day streak" accent delay={0.05} />
          <GlassStat metric={data.allTime.leetcode} label="problems solved" delay={0.1} />
          <GlassStat metric={data.allTime.learning} label="topics learnt" delay={0.15} />
          <GlassStat metric={sum.totals.activeDays} label={`active days (${range})`} delay={0.2} />
        </div>
      </section>

      {/* Next tasks CTA */}
      <GlassCard className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Label>Up next</Label>
          {next.length ? (
            <ul className="mt-2 space-y-1">
              {next.map((n) => (
                <li key={n} className="text-white/80 text-sm flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {n}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-emerald-400 mt-2">All caught up — nice! 🎉</p>
          )}
        </div>
        <Link href="/today">
          <ActionButton>Go to today</ActionButton>
        </Link>
      </GlassCard>

      {/* Heatmap */}
      <GlassCard className="p-6">
        <Label>Consistency</Label>
        <h2 className="heading text-xl text-white mt-1 mb-4">Last 17 weeks</h2>
        <Heatmap data={data.heatmap} />
      </GlassCard>

      {/* Summary bento */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="heading text-2xl text-white">Summary</h2>
          <div className="glass rounded-full p-1 flex gap-1">
            {(["day", "week", "month"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-4 py-1.5 rounded-full text-sm capitalize transition ${
                  range === r ? "bg-white/10 text-white" : "text-white/50 hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <GlassCard className="p-6 md:col-span-2">
            <Label>Activity</Label>
            <div className="h-56 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sum.series}>
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#52525b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="leetcode" stackId="a" fill="#34D399" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="learning" stackId="a" fill="#60A5FA" />
                  <Bar dataKey="college" stackId="a" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <Label>Difficulty mix</Label>
            <div className="h-44 mt-3">
              {diffData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={diffData} dataKey="value" innerRadius={40} outerRadius={64} paddingAngle={3}>
                      {diffData.map((d) => (
                        <Cell key={d.name} fill={d.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-white/30 text-sm">No data yet</div>
              )}
            </div>
            <div className="flex justify-center gap-3 text-xs text-white/60">
              {diffData.map((d) => (
                <span key={d.name} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: d.color }} /> {d.name}
                </span>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Top topics */}
        <GlassCard className="p-6 mt-4">
          <Label>Top topics ({range})</Label>
          <div className="flex flex-wrap gap-2 mt-3">
            {sum.topics.slice(0, 12).map((t: any) => (
              <span key={t.name} className="text-sm px-3 py-1.5 rounded-full bg-white/5 text-white/80 border border-white/10">
                {t.name} <span className="text-emerald-400">{t.count}</span>
              </span>
            ))}
            {sum.topics.length === 0 && <span className="text-white/30 text-sm italic">No topics yet.</span>}
          </div>
        </GlassCard>
      </section>
    </div>
  );
}

function Heatmap({ data }: { data: { date: string; level: number }[] }) {
  // group into weeks (columns)
  const weeks: { date: string; level: number }[][] = [];
  for (let i = 0; i < data.length; i += 7) weeks.push(data.slice(i, i + 7));
  function color(level: number) {
    if (level <= 0) return "rgba(255,255,255,0.05)";
    if (level === 1) return "rgba(52,211,153,0.3)";
    if (level === 2) return "rgba(52,211,153,0.5)";
    if (level <= 4) return "rgba(52,211,153,0.7)";
    return "rgba(52,211,153,1)";
  }
  return (
    <div className="flex gap-1 overflow-x-auto pb-2">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex flex-col gap-1">
          {week.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.level}`}
              className="h-3 w-3 rounded-sm"
              style={{ background: color(d.level) }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
