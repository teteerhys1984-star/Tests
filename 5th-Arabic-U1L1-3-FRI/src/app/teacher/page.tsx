"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LockIcon } from "@/components/icons";
import { AnswerKey, Attempts, ExamPaper, PrintButton, Sources } from "@/components/teacher-views";
import { setTeacherUnlocked, teacherUnlocked } from "@/lib/exam/storage";
import { TEACHER_PASSWORD } from "@/lib/exam/teacher-config";

type Tab = "exam" | "key" | "sources" | "attempts";

const TABS: { id: Tab; label: string; print: string }[] = [
  { id: "exam", label: "الأسئلة العشرة", print: "طباعة الاختبار" },
  { id: "key", label: "مفتاح الإجابة", print: "طباعة مفتاح الإجابة" },
  { id: "sources", label: "المراجع وتوزيع العلامات", print: "طباعة هذه الصفحة" },
  { id: "attempts", label: "محاولات الطلاب ونتائجهم", print: "طباعة النتائج" },
];

export default function TeacherPage() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("exam");

  useEffect(() => {
    setUnlocked(teacherUnlocked());
    setReady(true);
  }, []);

  if (!ready) return null;

  if (!unlocked) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <form
          className="card grid w-full max-w-sm gap-4 p-7"
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === TEACHER_PASSWORD) {
              setTeacherUnlocked(true);
              setUnlocked(true);
            } else {
              setError("كلمة المرور غير صحيحة.");
            }
          }}
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-green text-white">
            <LockIcon />
          </span>
          <h1 className="m-0 text-xl font-bold text-green">منطقة المعلم</h1>
          <label className="grid gap-2">
            <span className="font-semibold">كلمة المرور</span>
            <input
              type="password"
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setError("");
              }}
              className="field-input"
              dir="ltr"
              autoComplete="off"
            />
          </label>
          {error && (
            <p role="alert" className="m-0 text-sm text-[#a2452f]">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary">
            دخول
          </button>
          <p className="m-0 text-xs leading-6 text-muted">
            تنبيه: كلمة المرور محفوظة داخل شيفرة الصفحة، فهي حاجز واجهة فقط وليست حماية خادمية حقيقية.
          </p>
          <Link href="/" className="text-center text-sm text-muted hover:text-green">
            العودة إلى صفحة الاختبار
          </Link>
        </form>
      </main>
    );
  }

  const active = TABS.find((t) => t.id === tab)!;

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h1 className="m-0 flex items-center gap-2 text-lg font-bold text-green">
            <LockIcon /> منطقة المعلم
          </h1>
          <div className="flex flex-wrap gap-2">
            <PrintButton label={active.print} />
            <Link href="/" className="btn btn-ghost">
              صفحة الطالب
            </Link>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setTeacherUnlocked(false);
                setUnlocked(false);
                setPw("");
              }}
            >
              خروج
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`btn whitespace-nowrap ${tab === t.id ? "btn-primary" : "btn-ghost"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === "exam" && <ExamPaper />}
        {tab === "key" && <AnswerKey />}
        {tab === "sources" && <Sources />}
        {tab === "attempts" && <Attempts />}
      </main>
    </div>
  );
}
