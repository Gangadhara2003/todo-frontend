"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { GlassCard, ActionButton, Label } from "@/components/ui";
import { api } from "@/lib/api";

export default function QuizPage() {
  return (
    <AppShell>
      <QuizInner />
    </AppShell>
  );
}

type Quiz = {
  date: string;
  sourceDate: string;
  questions: { type: string; question: string; options: string[]; answer: string; explanation: string }[];
  empty?: boolean;
  passed?: boolean;
  completed?: boolean;
  score?: number;
  total?: number;
  userAnswers?: string[];
};

function QuizInner() {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const q = await api<Quiz>("/api/quiz");
      setQuiz(q);
      setAnswers(new Array(q.questions?.length || 0).fill(""));
      if (q.completed) setResult({ score: q.score || 0, total: q.total || 0, passed: !!q.passed });
    } catch (e: any) {
      setError(e?.message || "Could not load quiz");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  if (loading) return <div className="text-white/40 text-sm mt-10">Generating your quiz…</div>;

  if (error)
    return (
      <GlassCard className="p-8 mt-6">
        <Label className="text-red-400">Something went wrong</Label>
        <p className="text-white/70 mt-2">{error}</p>
        <button onClick={load} className="btn-action mt-4"><span>Retry</span><span className="icon">↻</span></button>
      </GlassCard>
    );

  if (quiz?.empty || !quiz?.questions?.length)
    return (
      <GlassCard className="p-10 mt-6 text-center">
        <div className="text-5xl mb-4">🎓</div>
        <h1 className="heading text-2xl text-white">No quiz needed today</h1>
        <p className="text-white/50 mt-2">There&apos;s no logged content from yesterday to quiz you on.</p>
        <Link href="/today" className="inline-block mt-6">
          <ActionButton>Start today&apos;s tasks</ActionButton>
        </Link>
      </GlassCard>
    );

  if (result) {
    const pct = Math.round((result.score / (result.total || 1)) * 100);
    return (
      <GlassCard strong className="p-10 mt-6 text-center max-w-xl mx-auto">
        <Label className={result.passed ? "text-emerald-400" : "text-amber-400"}>
          {result.passed ? "Passed" : "Keep going"}
        </Label>
        <div className="heading text-6xl text-white mt-4">{pct}%</div>
        <p className="text-white/60 mt-2">
          {result.score} / {result.total} correct
        </p>
        {result.passed ? (
          <Link href="/today" className="inline-block mt-8">
            <ActionButton>Unlock today&apos;s tasks</ActionButton>
          </Link>
        ) : (
          <p className="text-white/50 text-sm mt-6">
            You need 60% to unlock today. Review your notes in the{" "}
            <Link href="/archive" className="text-emerald-400 hover:underline">archive</Link> and try again tomorrow.
          </p>
        )}
      </GlassCard>
    );
  }

  const q = quiz.questions[idx];
  const isLast = idx === quiz.questions.length - 1;

  function setAnswer(v: string) {
    setAnswers((p) => {
      const n = [...p];
      n[idx] = v;
      return n;
    });
  }

  async function submit() {
    setSubmitting(true);
    try {
      const r = await api<{ score: number; total: number; passed: boolean }>("/api/quiz/submit", {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setResult(r);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto mt-6">
      <div className="flex items-center justify-between mb-3">
        <Label>Quiz · {quiz.sourceDate}</Label>
        <span className="text-white/40 text-sm">
          {idx + 1} / {quiz.questions.length}
        </span>
      </div>
      {/* progress */}
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-6">
        <div
          className="h-full bg-emerald-400 transition-all duration-500"
          style={{ width: `${((idx + 1) / quiz.questions.length) * 100}%` }}
        />
      </div>

      <GlassCard key={idx} strong className="p-8">
        <h2 className="heading text-xl text-white">{q.question}</h2>

        {q.type === "mcq" ? (
          <div className="mt-6 grid gap-3">
            {q.options.map((opt) => {
              const selected = answers[idx] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => setAnswer(opt)}
                  className={`text-left rounded-2xl px-5 py-3.5 border transition ${
                    selected
                      ? "border-emerald-400 bg-emerald-400/10 text-white"
                      : "border-white/10 bg-white/5 text-white/70 hover:bg-white/[0.08]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            className="input mt-6 min-h-[120px]"
            placeholder="Type your answer…"
            value={answers[idx]}
            onChange={(e) => setAnswer(e.target.value)}
          />
        )}

        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            className="text-white/50 text-sm hover:text-white disabled:opacity-30"
          >
            ← Previous
          </button>
          {isLast ? (
            <ActionButton onClick={submit} disabled={submitting}>
              {submitting ? "Grading…" : "Submit quiz"}
            </ActionButton>
          ) : (
            <ActionButton onClick={() => setIdx((i) => i + 1)}>Next</ActionButton>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
