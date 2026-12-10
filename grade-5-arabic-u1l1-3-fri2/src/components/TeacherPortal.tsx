
import { ContactFooter } from "@/components/ContactFooter";
import {
  ArrowRightIcon,
  BrandEmblemIcon,
  DownloadIcon,
  KeyIcon,
  LogoutIcon,
  PrinterIcon,
  TrashIcon,
} from "@/components/Icons";
import { PassageBox } from "@/components/PassageBox";
import { ResultsView } from "@/components/ResultsView";
import { SectionBadge } from "@/components/SectionBadge";
import { formatMarksLabel, formatScore, roundScore } from "@/lib/arabic-normalize";
import { apiFetch } from "@/lib/local-api";
import { downloadTxtReport } from "@/lib/report-txt";
import type {
  AttemptSummary,
  ExamSection,
  FullQuestion,
  GradedAttempt,
} from "@/lib/types";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

interface TeacherPortalProps {
  initiallyAuthenticated: boolean;
}

type TeacherTab = "key" | "attempts" | "paper";

export function TeacherPortal({ initiallyAuthenticated }: TeacherPortalProps) {
  const [authed, setAuthed] = useState(initiallyAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<TeacherTab>("key");
  const [sectionFilter, setSectionFilter] = useState<"all" | ExamSection>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [loadingData, setLoadingData] = useState(initiallyAuthenticated);
  const [dataError, setDataError] = useState("");
  const [questions, setQuestions] = useState<FullQuestion[]>([]);
  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [selectedResult, setSelectedResult] = useState<GradedAttempt | null>(
    null
  );
  const [loadingAttemptCode, setLoadingAttemptCode] = useState<string | null>(
    null
  );

  const loadTeacherData = useCallback(async () => {
    setLoadingData(true);
    setDataError("");
    try {
      const res = await apiFetch("/api/teacher/data", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        setLoadingData(false);
        return;
      }
      const data = (await res.json()) as {
        questions?: FullQuestion[];
        attempts?: AttemptSummary[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "تعذر تحميل بيانات منطقة المعلم.");
      }
      setQuestions(data.questions ?? []);
      setAttempts(data.attempts ?? []);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "حدث خطأ أثناء تحميل البيانات."
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    let active = true;
    queueMicrotask(() => {
      if (active) {
        void loadTeacherData();
      }
    });
    return () => {
      active = false;
    };
  }, [authed, loadTeacherData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setLoginError("يرجى إدخال كلمة المرور.");
      return;
    }
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await apiFetch("/api/teacher/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setLoginError(data?.error || "كلمة المرور غير صحيحة.");
        setLoginLoading(false);
        return;
      }
      setPassword("");
      setAuthed(true);
    } catch {
      setLoginError("تعذر الاتصال بالخادم المحلي.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await apiFetch("/api/teacher/logout", { method: "POST" }).catch(() => null);
    setAuthed(false);
    setQuestions([]);
    setAttempts([]);
    setSelectedResult(null);
  };

  const handleViewAttempt = async (code: string) => {
    setLoadingAttemptCode(code);
    try {
      const res = await apiFetch(
        `/api/teacher/attempts/${encodeURIComponent(code)}`,
        { cache: "no-store" }
      );
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = (await res.json()) as { result?: GradedAttempt };
      if (res.ok && data.result) {
        setSelectedResult(data.result);
      }
    } finally {
      setLoadingAttemptCode(null);
    }
  };

  const handleDownloadAttempt = async (code: string) => {
    setLoadingAttemptCode(code);
    try {
      const res = await apiFetch(
        `/api/teacher/attempts/${encodeURIComponent(code)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as { result?: GradedAttempt };
      if (res.ok && data.result) {
        downloadTxtReport(data.result);
      }
    } finally {
      setLoadingAttemptCode(null);
    }
  };

  const handleDeleteAttempt = async (code: string) => {
    const res = await apiFetch(
      `/api/teacher/attempts/${encodeURIComponent(code)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setAttempts((prev) => prev.filter((a) => a.attemptCode !== code));
      if (selectedResult?.attemptCode === code) {
        setSelectedResult(null);
      }
    }
  };

  const filteredQuestions = useMemo(() => {
    if (sectionFilter === "all") return questions;
    return questions.filter((q) => q.section === sectionFilter);
  }, [questions, sectionFilter]);

  const filteredAttempts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return attempts;
    return attempts.filter(
      (a) =>
        a.studentName.toLowerCase().includes(q) ||
        a.attemptCode.toLowerCase().includes(q)
    );
  }, [attempts, searchQuery]);

  const attemptStats = useMemo(() => {
    if (attempts.length === 0) {
      return { count: 0, average: 0, highest: 0 };
    }
    const sum = attempts.reduce((acc, a) => acc + a.totalScore, 0);
    const highest = Math.max(...attempts.map((a) => a.totalScore));
    return {
      count: attempts.length,
      average: roundScore(sum / attempts.length),
      highest: roundScore(highest),
    };
  }, [attempts]);

  const totalBranches = useMemo(
    () => questions.reduce((acc, q) => acc + q.branches.length, 0),
    [questions]
  );

  // ========================== LOGIN SCREEN ==========================
  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
        <header className="border-b border-[#E6E4D9] bg-[#F8F7F2]/95">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <BrandEmblemIcon className="h-9 w-9 shrink-0" />
              <div>
                <div className="text-sm font-bold text-[#28352F]">
                  منطقة المعلم
                </div>
                <div className="text-xs text-[#778078]">
                  اللغة العربية – الصف الخامس الأساسي
                </div>
              </div>
            </div>
            <a
              href="#start"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4D9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#28352F] hover:border-[#315C50]"
            >
              <ArrowRightIcon className="h-3.5 w-3.5" />
              <span>واجهة الطالب</span>
            </a>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
          <div className="card-calm w-full p-7 sm:p-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1E5CB] text-[#8A652A]">
              <KeyIcon className="h-6 w-6" />
            </div>
            <h1 className="text-center text-xl font-bold text-[#28352F]">
              الدخول إلى منطقة المعلم
            </h1>
            <p className="mt-1.5 text-center text-xs leading-relaxed text-[#778078]">
              مدخل مستقل لعرض مفاتيح الإجابة والمراجع ونتائج الطلاب وخيارات
              الطباعة.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="teacher-password"
                  className="mb-1.5 block text-sm font-semibold text-[#28352F]"
                >
                  كلمة المرور
                </label>
                <input
                  id="teacher-password"
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] px-4 py-2.5 text-center text-sm text-[#28352F] focus:border-[#315C50] focus:bg-white focus:outline-none"
                />
                {loginError && (
                  <p
                    role="alert"
                    className="mt-2 text-xs font-medium text-[#8B3F37]"
                  >
                    {loginError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-xl bg-[#315C50] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#26493F] disabled:opacity-60 cursor-pointer"
              >
                {loginLoading ? "جارٍ التحقق..." : "دخول"}
              </button>
            </form>

            <p className="mt-5 rounded-lg border border-[#E6E4D9] bg-[#F0EFE7]/70 p-3 text-[11px] leading-relaxed text-[#778078]">
              تنبيه أمني: كلمة المرور الافتراضية المشتركة هي حاجز وصول تعليمي
              مبسّط لفصل منطقة المعلم عن واجهة الطالب، ولا تُعدّ نظام تشفير أو
              حماية أمنية عالية للبيانات الحساسة.
            </p>
          </div>
        </main>

        <ContactFooter />
      </div>
    );
  }

  // ========================== AUTHENTICATED PORTAL ==========================
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
      <header className="no-print border-b border-[#E6E4D9] bg-[#F8F7F2]/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandEmblemIcon className="h-9 w-9 shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#28352F]">
                منطقة المعلم — اختبار اللغة العربية
              </div>
              <div className="text-xs text-[#778078]">
                الصف الخامس الأساسي – الفصل الأول – الوحدة الأولى: الطموح والأسماء
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#start"
              className="rounded-full border border-[#E6E4D9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#28352F] hover:border-[#315C50]"
            >
              واجهة الطالب
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4D9] bg-[#F0EFE7] px-3.5 py-1.5 text-xs font-medium text-[#28352F] hover:border-[#8B3F37] hover:text-[#8B3F37] cursor-pointer"
            >
              <LogoutIcon className="h-3.5 w-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {/* Summary KPI Strip */}
        <div className="no-print mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card-calm p-4">
            <div className="text-xs text-[#778078]">الأسئلة والفروع</div>
            <div className="num-en mt-1 text-xl font-bold text-[#315C50]">
              {questions.length} أسئلة / {totalBranches} فرعاً
            </div>
          </div>
          <div className="card-calm p-4">
            <div className="text-xs text-[#778078]">محاولات الطلاب</div>
            <div className="num-en mt-1 text-xl font-bold text-[#28352F]">
              {attemptStats.count}
            </div>
          </div>
          <div className="card-calm p-4">
            <div className="text-xs text-[#778078]">متوسط العلامات</div>
            <div className="num-en mt-1 text-xl font-bold text-[#C99A55]">
              {attemptStats.count > 0 ? (
                <span dir="ltr" className="inline-block">
                  {formatScore(attemptStats.average)} / 100
                </span>
              ) : (
                "—"
              )}
            </div>
          </div>
          <div className="card-calm p-4">
            <div className="text-xs text-[#778078]">أعلى علامة</div>
            <div className="num-en mt-1 text-xl font-bold text-[#315C50]">
              {attemptStats.count > 0 ? (
                <span dir="ltr" className="inline-block">
                  {formatScore(attemptStats.highest)} / 100
                </span>
              ) : (
                "—"
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4D9] pb-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "key", label: "مفتاح الإجابة والمراجع" },
                {
                  id: "attempts",
                  label: `محاولات الطلاب (${attempts.length})`,
                },
                { id: "paper", label: "ورقة الاختبار للطباعة" },
              ] as { id: TeacherTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id !== "attempts") setSelectedResult(null);
                }}
                className={`num-en rounded-xl border px-4 py-2 text-sm font-semibold cursor-pointer ${
                  tab === item.id
                    ? "border-[#315C50] bg-[#315C50] text-white"
                    : "border-[#E6E4D9] bg-white text-[#28352F] hover:border-[#759B82]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C99A55]/50 bg-[#F1E5CB] px-4 py-2 text-sm font-semibold text-[#6E4F1D] transition-colors hover:bg-[#E7D7B4] cursor-pointer"
          >
            <PrinterIcon className="h-4 w-4" />
            <span>
              {tab === "key"
                ? "طباعة مفتاح الإجابة"
                : tab === "attempts"
                ? selectedResult
                  ? "طباعة نتيجة الطالب"
                  : "طباعة سجل النتائج"
                : "طباعة ورقة الاختبار"}
            </span>
          </button>
        </div>

        {loadingData ? (
          <div className="card-calm p-10 text-center text-sm text-[#778078]">
            جارٍ تحميل بيانات منطقة المعلم...
          </div>
        ) : dataError ? (
          <div className="rounded-xl border border-[#B86B62]/40 bg-[#F9ECEA] p-5 text-sm text-[#8B3F37]">
            {dataError}
          </div>
        ) : (
          <>
            {/* ==================== TAB 1: ANSWER KEY ==================== */}
            {tab === "key" && (
              <div className="space-y-5">
                <div className="hidden print-only mb-4 border-b border-[#28352F] pb-3 text-center">
                  <h1 className="text-xl font-bold">
                    مفتاح الإجابة التفصيلي — اختبار اللغة العربية – الصف الخامس الأساسي
                  </h1>
                  <p className="num-en text-xs">
                    الفصل الأول – الوحدة الأولى: الطموح والأسماء | 10 أسئلة (40 فهم قرائي + 30 قواعد اللغة + 30 إملاء = 100 علامة)
                  </p>
                </div>

                {/* Section Filter */}
                <div className="no-print flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "all", label: "جميع الأسئلة (10)" },
                      { id: "reading", label: "الفهم القرائي (40 علامة)" },
                      { id: "grammar", label: "قواعد اللغة (30 علامة)" },
                      { id: "dictation", label: "الإملاء (30 علامة)" },
                    ] as { id: "all" | ExamSection; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSectionFilter(f.id)}
                      className={`num-en rounded-full border px-3.5 py-1 text-xs font-medium cursor-pointer ${
                        sectionFilter === f.id
                          ? "border-[#315C50] bg-[#315C50]/10 text-[#315C50] font-semibold"
                          : "border-[#E6E4D9] bg-white text-[#778078] hover:text-[#28352F]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredQuestions.map((q) => (
                  <article key={q.id} className="card-calm p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4D9] pb-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="num-en inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#315C50] text-sm font-bold text-white">
                          {q.number}
                        </span>
                        <SectionBadge
                          section={q.section}
                          label={q.sectionLabel}
                        />
                        <h2 className="text-base font-bold text-[#28352F] sm:text-lg">
                          السؤال {q.number}: {q.title}
                        </h2>
                      </div>
                      <span className="num-en rounded-full border border-[#C99A55]/40 bg-[#F1E5CB] px-3 py-1 text-xs font-bold text-[#6E4F1D]">
                        {formatMarksLabel(q.totalPoints)}
                      </span>
                    </div>

                    {/* Curriculum Source Reference (Teacher-Only!) */}
                    <div className="mt-3 rounded-xl border border-[#E6E4D9] bg-[#F0EFE7]/70 px-4 py-2.5 text-xs leading-relaxed text-[#28352F]">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          <strong className="text-[#315C50]">الوحدة:</strong>{" "}
                          {q.sourceRef.unit}
                        </span>
                        <span>
                          <strong className="text-[#315C50]">الدرس:</strong>{" "}
                          {q.sourceRef.lesson}
                        </span>
                        <span>
                          <strong className="text-[#315C50]">الموضوع:</strong>{" "}
                          {q.sourceRef.topic}
                        </span>
                      </div>
                      <div className="mt-1 text-[#778078]">
                        <strong className="text-[#28352F]">المرجع في المستودع:</strong>{" "}
                        <span dir="ltr" className="font-mono text-[11px]">
                          {q.sourceRef.files.join(" , ")}
                        </span>{" "}
                        — {q.sourceRef.detail}
                      </div>
                    </div>

                    {q.passage && (
                      <div className="mt-3.5">
                        <PassageBox passage={q.passage} compact />
                      </div>
                    )}

                    <div className="mt-4 space-y-3.5">
                      {q.branches.map((b) => (
                        <div
                          key={b.id}
                          className="print-break-inside-avoid rounded-xl border border-[#E6E4D9] bg-[#FDFCF9] p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#315C50]/10 text-xs font-bold text-[#315C50]">
                                {b.letter}
                              </span>
                              <p className="text-sm font-semibold text-[#28352F]">
                                {b.prompt}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  b.answerKey.answerStatus === "official"
                                    ? "bg-[#315C50]/10 text-[#315C50]"
                                    : "bg-[#F1E5CB] text-[#6E4F1D]"
                                }`}
                              >
                                {b.answerKey.answerStatus === "official"
                                  ? "إجابة رسمية معتمدة"
                                  : "إجابة نموذجية مقترحة"}
                              </span>
                              <span className="num-en rounded-full border border-[#E6E4D9] bg-white px-2.5 py-0.5 text-xs font-bold text-[#28352F]">
                                {formatMarksLabel(b.points)}
                              </span>
                            </div>
                          </div>

                          {b.subPassage && (
                            <div className="mt-2.5">
                              <PassageBox passage={b.subPassage} compact />
                            </div>
                          )}

                          <div className="mt-3 space-y-1.5 rounded-lg border border-[#E6E4D9] bg-white p-3 text-xs leading-relaxed sm:text-[13px]">
                            <p>
                              <strong className="text-[#315C50]">
                                الإجابة النموذجية:{" "}
                              </strong>
                              <span className="font-semibold text-[#28352F]">
                                {b.answerKey.modelAnswerSummary}
                              </span>
                            </p>

                            {b.answerKey.irabSpecs && (
                              <div className="my-2 overflow-x-auto rounded-lg border border-[#E6E4D9]">
                                <table className="w-full text-right text-xs">
                                  <thead className="bg-[#F0EFE7] text-[#28352F]">
                                    <tr>
                                      <th className="px-3 py-1.5 font-semibold">
                                        الكلمة
                                      </th>
                                      <th className="px-3 py-1.5 font-semibold">
                                        الإعراب المعتمد
                                      </th>
                                      <th className="px-3 py-1.5 font-semibold">
                                        معيار العلامة الجزئية
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#E6E4D9]">
                                    {b.answerKey.irabSpecs.map((spec) => (
                                      <tr key={spec.id}>
                                        <td className="px-3 py-2 font-bold text-[#315C50]">
                                          {spec.word}
                                        </td>
                                        <td className="px-3 py-2 text-[#28352F]">
                                          {spec.canonical}
                                        </td>
                                        <td className="num-en px-3 py-2 text-[#778078]">
                                          {spec.rubricNote}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}

                            <p>
                              <strong className="text-[#315C50]">
                                القاعدة / الدليل النصي:{" "}
                              </strong>
                              {b.answerKey.ruleOrEvidence}
                            </p>
                            <p>
                              <strong className="text-[#315C50]">
                                التفسير:{" "}
                              </strong>
                              {b.answerKey.explanation}
                            </p>
                            <p className="num-en">
                              <strong className="text-[#8A652A]">
                                توزيع العلامات:{" "}
                              </strong>
                              {b.answerKey.rubric}
                            </p>
                            {b.answerKey.acceptedAlternatives.length > 0 && (
                              <p className="text-[#778078]">
                                <strong className="text-[#28352F]">
                                  إجابات بديلة مقبولة:{" "}
                                </strong>
                                {b.answerKey.acceptedAlternatives.join(" | ")}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* ==================== TAB 2: STUDENT ATTEMPTS ==================== */}
            {tab === "attempts" && (
              <div className="space-y-5">
                {selectedResult ? (
                  <div className="space-y-4">
                    <div className="no-print">
                      <button
                        type="button"
                        onClick={() => setSelectedResult(null)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E4D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#28352F] hover:border-[#315C50] cursor-pointer"
                      >
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                        <span>العودة إلى جدول جميع المحاولات</span>
                      </button>
                    </div>
                    <ResultsView
                      result={selectedResult}
                      showNewAttemptLink={false}
                    />
                  </div>
                ) : (
                  <div className="card-calm p-5 sm:p-6">
                    <div className="hidden print-only mb-4 border-b border-[#28352F] pb-2 text-center">
                      <h1 className="text-lg font-bold">
                        سجل نتائج الطلاب — اختبار اللغة العربية – الصف الخامس الأساسي
                      </h1>
                    </div>

                    <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="بحث باسم الطالب أو رمز المحاولة..."
                        className="w-full max-w-xs rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] px-3.5 py-2 text-sm text-[#28352F] placeholder:text-[#778078] focus:border-[#315C50] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={loadTeacherData}
                        className="rounded-xl border border-[#E6E4D9] bg-[#F0EFE7] px-3.5 py-2 text-xs font-semibold text-[#28352F] hover:border-[#315C50] cursor-pointer"
                      >
                        تحديث القائمة
                      </button>
                    </div>

                    {filteredAttempts.length === 0 ? (
                      <div className="rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] p-10 text-center text-sm text-[#778078]">
                        {attempts.length === 0
                          ? "لا توجد محاولات طلاب مسجّلة حتى الآن."
                          : "لا توجد نتائج تطابق عبارة البحث."}
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-[#E6E4D9]">
                        <table className="w-full min-w-[700px] text-right text-sm">
                          <thead className="bg-[#F0EFE7] text-xs font-bold text-[#28352F]">
                            <tr>
                              <th className="px-3.5 py-3">#</th>
                              <th className="px-3.5 py-3">اسم الطالب</th>
                              <th className="num-en px-3.5 py-3">العلامة / 100</th>
                              <th className="px-3.5 py-3">النسبة</th>
                              <th className="num-en px-3.5 py-3">الفهم / 40</th>
                              <th className="num-en px-3.5 py-3">القواعد / 30</th>
                              <th className="num-en px-3.5 py-3">الإملاء / 30</th>
                              <th className="px-3.5 py-3">
                                صحيحة / جزئية / خاطئة / غير مجابة
                              </th>
                              <th className="no-print px-3.5 py-3">إجراءات</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E6E4D9] bg-white">
                            {filteredAttempts.map((att, idx) => (
                              <tr
                                key={att.attemptCode}
                                className="hover:bg-[#F8F7F2]"
                              >
                                <td className="num-en px-3.5 py-3 text-xs text-[#778078]">
                                  {idx + 1}
                                </td>
                                <td className="px-3.5 py-3 font-semibold text-[#28352F]">
                                  {att.studentName}
                                  <div
                                    dir="ltr"
                                    className="num-en text-right font-mono text-[10px] text-[#778078]"
                                  >
                                    {att.attemptCode}
                                  </div>
                                </td>
                                <td className="num-en px-3.5 py-3 font-bold text-[#315C50]">
                                  {formatScore(att.totalScore)}
                                </td>
                                <td className="num-en px-3.5 py-3 text-xs font-semibold text-[#8A652A]">
                                  {formatScore(att.percentage)}%
                                </td>
                                <td className="num-en px-3.5 py-3 text-xs">
                                  {formatScore(att.readingScore)}
                                </td>
                                <td className="num-en px-3.5 py-3 text-xs">
                                  {formatScore(att.grammarScore)}
                                </td>
                                <td className="num-en px-3.5 py-3 text-xs">
                                  {formatScore(att.dictationScore)}
                                </td>
                                <td className="num-en px-3.5 py-3 text-xs text-[#778078]">
                                  {att.correctCount} / {att.partialCount} /{" "}
                                  {att.wrongCount} / {att.unansweredCount}
                                </td>
                                <td className="no-print px-3.5 py-3">
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={
                                        loadingAttemptCode === att.attemptCode
                                      }
                                      onClick={() =>
                                        handleViewAttempt(att.attemptCode)
                                      }
                                      className="rounded-lg border border-[#315C50]/30 bg-[#315C50]/10 px-2.5 py-1 text-xs font-semibold text-[#315C50] hover:bg-[#315C50] hover:text-white cursor-pointer"
                                    >
                                      عرض
                                    </button>
                                    <button
                                      type="button"
                                      disabled={
                                        loadingAttemptCode === att.attemptCode
                                      }
                                      onClick={() =>
                                        handleDownloadAttempt(att.attemptCode)
                                      }
                                      title="تنزيل تقرير TXT"
                                      className="rounded-lg border border-[#E6E4D9] bg-white p-1.5 text-[#28352F] hover:border-[#315C50] cursor-pointer"
                                    >
                                      <DownloadIcon className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteAttempt(att.attemptCode)
                                      }
                                      title="حذف المحاولة"
                                      className="rounded-lg border border-[#E6E4D9] bg-white p-1.5 text-[#8B3F37] hover:border-[#8B3F37] cursor-pointer"
                                    >
                                      <TrashIcon className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB 3: BLANK PRINTABLE EXAM PAPER ==================== */}
            {tab === "paper" && (
              <div className="card-calm p-6 sm:p-10">
                <div className="border-b-2 border-[#315C50] pb-4 text-center">
                  <h1 className="text-xl font-bold text-[#28352F] sm:text-2xl">
                    اختبار مادة اللغة العربية — الصف الخامس الأساسي
                  </h1>
                  <p className="num-en mt-1 text-xs text-[#778078]">
                    الفصل الأول | عدد الأسئلة: 10 أسئلة | العلامة العظمى: 100 علامة
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E4D9] pt-3 text-sm font-semibold text-[#28352F]">
                    <div>اسم الطالب: ....................................................</div>
                    <div className="num-en">العلامة: ........ / 100</div>
                  </div>
                </div>

                <div className="mt-6 space-y-6">
                  {questions.map((q) => (
                    <section
                      key={q.id}
                      className="border-b border-[#E6E4D9] pb-5 last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="num-en text-base font-bold text-[#315C50]">
                          السؤال {q.number} ({q.sectionLabel}): {q.title}
                        </h2>
                        <span className="num-en shrink-0 text-xs font-semibold text-[#778078]">
                          ({formatMarksLabel(q.totalPoints)})
                        </span>
                      </div>

                      {q.passage && (
                        <div className="mt-3">
                          <PassageBox passage={q.passage} compact />
                        </div>
                      )}

                      <div className="mt-3 space-y-3 pr-2">
                        {q.branches.map((b) => (
                          <div
                            key={b.id}
                            className="print-break-inside-avoid text-sm"
                          >
                            <p className="font-semibold text-[#28352F]">
                              {b.letter}) {b.prompt}{" "}
                              <span className="num-en text-xs font-normal text-[#778078]">
                                ({formatMarksLabel(b.points)})
                              </span>
                            </p>

                            {b.subPassage && (
                              <div className="my-2">
                                <PassageBox passage={b.subPassage} compact />
                              </div>
                            )}

                            {b.mcqOptions && (
                              <ul className="mt-1.5 grid grid-cols-1 gap-1 pr-5 text-[13px] sm:grid-cols-2">
                                {b.mcqOptions.map((o) => (
                                  <li key={o.letter}>
                                    ○ {o.letter}) {o.text}
                                  </li>
                                ))}
                              </ul>
                            )}

                            {b.multiOptions && (
                              <div className="mt-1.5 flex flex-wrap gap-4 pr-5 text-[13px]">
                                {b.multiOptions.map((o) => (
                                  <span key={o.id}>□ {o.label}</span>
                                ))}
                              </div>
                            )}

                            {b.classifyItems && (
                              <ul className="mt-1.5 space-y-1 pr-5 text-[13px]">
                                {b.classifyItems.map((it) => (
                                  <li key={it.id}>
                                    • {it.prompt} ← ...............................
                                  </li>
                                ))}
                              </ul>
                            )}

                            {b.sequenceItems && (
                              <ul className="mt-1.5 space-y-1 pr-5 text-[13px]">
                                {b.sequenceItems.map((it) => (
                                  <li key={it.id}>( .... ) {it.text}</li>
                                ))}
                              </ul>
                            )}

                            {b.kind === "true_false_correct" && (
                              <div className="mt-1.5 space-y-1 pr-5 text-[13px]">
                                <p>«{b.tfStatement}»  ( صح / خطأ )</p>
                                {b.tfCorrectionOptions?.map((o) => (
                                  <div key={o.letter}>
                                    ○ {o.letter}) {o.text}
                                  </div>
                                ))}
                              </div>
                            )}

                            {b.justifyGroups && (
                              <div className="mt-1.5 space-y-1.5 pr-5 text-[13px]">
                                {b.justifyGroups.map((g) => (
                                  <div key={g.id}>
                                    <strong>{g.targetWord}:</strong>{" "}
                                    {g.steps
                                      .map(
                                        (s) =>
                                          `${s.label} (${s.options.join(" / ")})`
                                      )
                                      .join(" — ")}
                                  </div>
                                ))}
                              </div>
                            )}

                            {b.blanks && (
                              <div className="mt-1.5 space-y-1.5 pr-5 text-[13px]">
                                {b.blanks.map((f) => (
                                  <div key={f.id}>
                                    • {f.label}: ..........................................
                                  </div>
                                ))}
                              </div>
                            )}

                            {b.irabGroups && (
                              <div className="mt-1.5 space-y-2 pr-5 text-[13px]">
                                {b.irabGroups.map((g, gi) => (
                                  <div key={gi} className="space-y-1">
                                    <div className="font-semibold text-[#315C50]">
                                      «{g.phrase}»
                                    </div>
                                    {g.fields.map((f) => (
                                      <div key={f.id}>
                                        • {f.label}: ............................................................
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <ContactFooter />
    </div>
  );
}
