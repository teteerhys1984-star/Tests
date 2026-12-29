import { useEffect, useState } from "react";
import {
  Calculator,
  Volume2,
  VolumeX,
  ShieldUser,
  ArrowLeft,
  ArrowRight,
  UserRound,
  CloudCheck,
  ClipboardList,
  Award,
  CheckCircle2,
  Printer,
  Download,
  GraduationCap,
  LockKeyhole,
  Sparkles,
  Layers,
} from "lucide-react";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";

import { MODEL_ORDER, THEMES, type ModelId } from "./themes";
import { EXAM_MODELS, getGroupTotal, getModelItems, getModelTotal } from "./data";
import { blankAttempt, gradeItem, isAnswered } from "./grade";
import type { Attempt } from "./types";
import { Text, Written, Editor } from "./components/MathTools";
import { Diagram } from "./components/Diagrams";
import { EnrichmentLab } from "./components/EnrichmentLab";

const load = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

function sound(end: boolean) {
  try {
    const ctx = new AudioContext();
    [440, end ? 880 : 660].forEach((f, j) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + j * 0.14;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
      if (j) o.onended = () => ctx.close();
    });
  } catch {}
}

function WhatsAppBadge({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className="wa-pill"
      href="https://wa.me/963930215022"
      target="_blank"
      rel="noreferrer"
      aria-label="تواصل واتساب مع المهندس سومر شاهين"
      title="تواصل عبر واتساب: المهندس سومر شاهين"
    >
      <span className="wa-logo" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.48 0 .13 5.35.13 11.93c0 2.1.55 4.15 1.59 5.96L.03 24l6.27-1.64a11.99 11.99 0 0 0 5.75 1.46h.01C18.64 23.82 24 18.47 24 11.9c0-3.18-1.24-6.17-3.48-8.42Zm-8.46 18.33a9.92 9.92 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.9 9.9 0 1 1 8.37 4.61Zm5.43-7.41c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.19.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-1.75-.87-2.9-1.56-4.05-3.54-.3-.51.3-.48.87-1.59.1-.2.05-.37-.03-.52l-.92-2.22c-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5 1.89.82 2.64.89 3.59.74 1.15-.17 2.05-.94 2.34-1.85.29-.9.29-1.21.2-1.36-.07-.1-.27-.17-.57-.32Z" />
        </svg>
      </span>
      <span>{compact ? "سومر شاهين:" : "المهندس سومر شاهين:"}</span>
      <span className="wa-num">0930215022</span>
    </a>
  );
}

function ContactFooter() {
  return (
    <footer>
      <span>منصة اختبارات الرياضيات التفاعلية — الصف السابع</span>
      <i />
      <WhatsAppBadge />
    </footer>
  );
}

function ResultView({
  modelId,
  a,
  update,
  paper = false,
  isTeacher = false,
}: {
  modelId: ModelId;
  a?: Attempt;
  update?: (v: Attempt) => void;
  paper?: boolean;
  isTeacher?: boolean;
}) {
  const model = EXAM_MODELS[modelId];
  const themeInfo = THEMES[modelId];
  const items = getModelItems(modelId);
  const totalMax = getModelTotal(model);
  const evalTarget = a || blankAttempt(modelId);
  const marks = items.map((item, i) => gradeItem(evalTarget, item, i));
  const score = marks.reduce((s, t) => s + t.score, 0);
  const pct = Math.round((score / totalMax) * 100);
  const right = marks.filter((t, i) => t.score === items[i].m).length;
  const empty = marks.filter((t) => !t.used).length;
  const stats = `صحيحة: ${right}   •   غير مكتملة أو جزئية: ${items.length - right - empty}   •   بلا إجابة: ${empty}`;

  const grouped = model.groups.map((_, q) =>
    marks.filter((_, i) => items[i].q === q),
  );
  const complete = grouped.filter(
    (g, q) => g.reduce((s, m) => s + m.score, 0) === getGroupTotal(model, q),
  ).length;
  const skipped = grouped.filter((g) => g.every((m) => !m.used)).length;
  const mainStats = `الأقسام — مكتملة: ${complete} • جزئية أو غير صحيحة: ${model.groups.length - complete - skipped} • بلا إجابة: ${skipped}`;

  function download() {
    if (!a) return;
    const txt = [
      `${model.title}`,
      `الطالب: ${a.name}`,
      `النتيجة: ${score}/${totalMax} — ${pct}%`,
      mainStats,
      "الفروع — " + stats,
      ...items.map((b, i) =>
        [
          b.j ? "" : model.groups[b.q].sectionTitle,
          `${b.j + 1}. ${b.text}`,
          `الدرجة: ${marks[i].score}/${b.m}`,
          b.options && a.work[i]?.choice != null
            ? "الاختيار: " + b.options[a.work[i].choice!]
            : "",
          ...b.stages.map(
            (l, j) => l + ": " + (a.work[i]?.fields[j] || "—"),
          ),
          ...(isTeacher
            ? [
                "الإجابة النموذجية: " + b.answer + (b.unit ? " " + b.unit : ""),
                b.why,
                b.rubricNote,
              ]
            : []),
        ]
          .filter(Boolean)
          .join("\n"),
      ),
      Object.entries(a.points)
        .map(([k, v]) => `${k}(${v})`)
        .join(" "),
    ]
      .join("\n\n")
      .replace(/\|/g, "");
    const el = document.createElement("a");
    el.href = URL.createObjectURL(
      new Blob(["\ufeff", txt], { type: "text/plain;charset=utf-8" }),
    );
    el.download = `${a.name.replace(/[^\p{L}\d _-]/gu, "_")}-${model.id}.txt`;
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(el.href), 1000);
  }

  return (
    <>
      <section className="box summary">
        <h2>
          {a
            ? `نتيجة ${themeInfo.arabicName} • ${a.name}`
            : paper
              ? `اختبار الرياضيات (${themeInfo.arabicName}) • الصف السابع`
              : `الحلول النموذجية وسلّم التصحيح (${themeInfo.arabicName}) • ${totalMax} درجة`}
        </h2>
        {a ? (
          <>
            <h1 dir="ltr">
              {score} / {totalMax} · {pct}%
            </h1>
            <p>{mainStats}</p>
            <p>الفروع — {stats}</p>
            {!isTeacher && (
              <p className="auto" style={{ marginTop: 10 }}>
                <LockKeyhole size={16} />
                الحلول النموذجية وشرح الخطوات التفصيلي متاحة في «منطقة المعلّم» المحمية بكلمة مرور.
              </p>
            )}
          </>
        ) : (
          <p>
            جميع الأسئلة والفروع إلزامية • المجموع {totalMax} درجة •{" "}
            {THEMES[modelId].paletteName}
          </p>
        )}
        <div className="row center">
          {a && (
            <button type="button" className="primary" onClick={download}>
              <Download />
              تحميل التقرير TXT
            </button>
          )}
          <button type="button" onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
        </div>
      </section>

      {model.groups.map((g, q) => (
        <section className="box" key={q}>
          <div className="between">
            <h2>{g.sectionTitle}</h2>
            <b dir="ltr">
              {a &&
                items.reduce(
                  (s, b, i) => s + (b.q === q ? marks[i].score : 0),
                  0,
                ) + " / "}
              {getGroupTotal(model, q)}
            </b>
          </div>
          {!paper && !a && <small>{g.paperPage}</small>}
          <h3>
            <Text s={g.head} />
          </h3>
          <Diagram diagramKey={g.diagramKey} a={a} />
          {g.branches.map((b, j) => {
            const i = items.findIndex((t) => t.q === q && t.j === j);
            const r = marks[i];
            const w = a?.work[i];
            return (
              <article key={i}>
                <div className="between">
                  <h3>
                    {j + 1}. <Text s={b.text} />
                  </h3>
                  <b dir="ltr">
                    {a && r.score + " / "}
                    {b.m}
                  </b>
                </div>
                {b.options?.map((o, k) => (
                  <span className="opt" key={k}>
                    {"أبجد"[k]}. <Text s={o} />
                  </span>
                ))}
                {paper ? (
                  <div style={{ height: 85 }} />
                ) : (
                  <>
                    {w && (
                      <div className="submitted">
                        {b.kind === "mcq" && b.options && (
                          <>
                            الاختيار:{" "}
                            <Text s={b.options[w.choice ?? -1] || "—"} />
                          </>
                        )}
                        {b.stages.map((l, k) => (
                          <div key={k}>
                            {l}: <Written s={w.fields[k]} />
                          </div>
                        ))}
                        <div>
                          {a?.adjust?.[i] != null
                            ? "الدرجة بعد مراجعة المعلّم"
                            : b.stepsWeight > 0
                              ? `الخطوات: ${r.steps} • الإجابة: ${r.final}`
                              : `النتيجة: ${r.score} من ${b.m}`}
                        </div>
                      </div>
                    )}

                    {/* Solutions are ONLY shown in Teacher Area (protected by somer173) */}
                    {isTeacher && (
                      <>
                        <div className="good">
                          <strong>الإجابة النموذجية: </strong>
                          {b.kind === "mcq" ? (
                            <Text s={b.answer} />
                          ) : (
                            <Written s={b.answer} />
                          )}{" "}
                          {b.unit}
                        </div>
                        {b.solutionSteps && b.solutionSteps.length > 0 && (
                          <div className="submitted" style={{ background: "white", border: "1px solid var(--line)" }}>
                            <strong>خطوات الحل النموذجية:</strong>
                            {b.solutionSteps.map((st, idx) => (
                              <div key={idx}>
                                • <Text s={st} />
                              </div>
                            ))}
                          </div>
                        )}
                        <p>
                          <Text s={b.why} />
                        </p>
                        <small>{b.rubricNote}</small>
                        {update && a && (
                          <label style={{ marginTop: 10 }}>
                            مراجعة درجة الفرع{" "}
                            <select
                              value={a.adjust?.[i] ?? ""}
                              onChange={(e) => {
                                const adjust = { ...a.adjust };
                                if (e.target.value === "") delete adjust[i];
                                else adjust[i] = +e.target.value;
                                update({ ...a, adjust });
                              }}
                            >
                              <option value="">تلقائي</option>
                              {Array.from({ length: b.m + 1 }, (_, v) => (
                                <option key={v} value={v}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                      </>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}

export default function App() {
  const [modelId, setModelId] = useState<ModelId>(() =>
    load<ModelId>("7th-math-S-active-model", "S"),
  );
  const [drafts, setDrafts] = useState<Record<ModelId, Attempt | null>>(() =>
    load("7th-math-S-drafts", { S: null }),
  );
  const [indices, setIndices] = useState<Record<ModelId, number>>(() =>
    load("7th-math-S-indices", { S: 0 }),
  );
  const [list, setList] = useState<Attempt[]>(() => load("7th-math-S-attempts", []));
  const [page, open] = useState<"home" | "exam" | "result" | "login" | "teacher">(
    () => (load("7th-math-S-drafts", { S: null }).S ? "exam" : "home"),
  );
  const [mute, toggle] = useState<boolean>(() => load("7th-math-S-mute", false));
  const [err, error] = useState(false);
  const [unlocked, setUnlocked] = useState<boolean>(() => sessionStorage.getItem("ta-7th-S") === "1");
  const [view, show] = useState(-1);
  const [showEnrich, setShowEnrich] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<Attempt | null>(null);

  const theme = THEMES[modelId];
  const model = EXAM_MODELS[modelId];
  const items = getModelItems(modelId);
  const totalMax = getModelTotal(model);
  const i = Math.min(indices[modelId] ?? 0, items.length - 1);
  const a = drafts[modelId] || blankAttempt(modelId);
  const b = items[i];
  const w = a.work[i] || { fields: [] };

  const teacher = page === "teacher" && unlocked;
  const login = page === "login" || (page === "teacher" && !unlocked);
  const exam = page === "exam";
  const home = page === "home";
  const count = items.filter((item, j) => isAnswered(a, item, j)).length;

  // Apply dynamic theme palette CSS variables
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(theme.vars).forEach(([k, v]) => {
      root.style.setProperty(k, v);
    });
  }, [theme]);

  function switchModel(nextId: ModelId) {
    setModelId(nextId);
    save("7th-math-S-active-model", nextId);
    setShowEnrich(false);
    error(false);
    if (page === "exam" && !drafts[nextId]) {
      open("home");
    } else if (page === "result") {
      open(drafts[nextId] ? "exam" : "home");
    }
    window.scrollTo(0, 0);
  }

  function go(p: typeof page) {
    open(p);
    error(false);
    setShowEnrich(false);
    window.scrollTo(0, 0);
  }

  function move(j: number) {
    const next = { ...indices, [modelId]: j };
    setIndices(next);
    save("7th-math-S-indices", next);
    setShowEnrich(false);
    window.scrollTo(0, 0);
  }

  function store(v: Attempt) {
    const next = { ...drafts, [modelId]: v };
    setDrafts(next);
    save("7th-math-S-drafts", next);
  }

  function edit(work: typeof w) {
    store({
      ...a,
      work: items.map((_, k) => (i === k ? work : a.work[k] || { fields: [] })),
    });
  }

  function submit() {
    const finished: Attempt = {
      ...a,
      submittedAt: new Date().toISOString(),
    };
    const nextList = [finished, ...list];
    save("7th-math-S-attempts", nextList);
    setList(nextList);
    setLastSubmitted(finished);
    const nextDrafts = { ...drafts, [modelId]: null };
    setDrafts(nextDrafts);
    save("7th-math-S-drafts", nextDrafts);
    if (!mute) sound(true);
    go("result");
  }

  // Filter attempts or match model when teacher selects a student attempt
  const selectedAttempt = view >= 0 ? list[view] : undefined;
  const teacherResultModel: ModelId = selectedAttempt
    ? selectedAttempt.modelId
    : modelId;

  return (
    <>
      <header>
        <div className="between">
          <div className="brand">
            <span>
              <Calculator size={25} />
            </span>
            الرياضيات
            <i />
            <small>الصف السابع • {theme.arabicName}</small>
          </div>
          <div className="row">
            <button
              type="button"
              className="audio"
              title={mute ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                save("7th-math-S-mute", !mute);
                toggle(!mute);
              }}
            >
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {teacher || login ? (
              <button
                type="button"
                onClick={() => go(drafts[modelId] ? "exam" : "home")}
              >
                <ArrowRight />
                عودة
              </button>
            ) : (
              <button type="button" onClick={() => go(unlocked ? "teacher" : "login")}>
                <ShieldUser />
                منطقة المعلّم
              </button>
            )}
            <WhatsAppBadge compact />
          </div>
        </div>
      </header>

      {/* Independent Model Tab */}
      {!login && (
        <div className="model-strip">
          <div className="model-strip-inner">
            <div className="row" style={{ gap: 8 }}>
              <Layers size={18} style={{ color: "var(--primary)" }} />
              <strong style={{ fontSize: 14 }}>النموذج S:</strong>
            </div>
            <div className="model-tabs" role="tablist" aria-label="نموذج الاختبار">
              {MODEL_ORDER.map((id) => {
                const t = THEMES[id];
                const active = modelId === id;
                const inProgress = Boolean(drafts[id]);
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    key={id}
                    className={`model-tab ${active ? "active" : ""}`}
                    onClick={() => switchModel(id)}
                  >
                    <span
                      className="dot"
                      style={{ background: t.vars["--primary"] }}
                    />
                    <span>{t.arabicName}</span>
                    {inProgress && !active && (
                      <small style={{ color: "inherit", fontSize: 11 }}>●</small>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {home || login ? (
        <main className="welcome">
          <section className="landing">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const v = String(
                  new FormData(e.currentTarget).get("entry") || "",
                ).trim();
                if (!v) return error(true);
                if (login) {
                  if (v !== "somer173") return error(true);
                  sessionStorage.setItem("ta-7th-S", "1");
                  setUnlocked(true);
                  show(-1);
                  go("teacher");
                } else {
                  store({ ...blankAttempt(modelId), name: v });
                  move(0);
                  if (!mute) sound(false);
                  go("exam");
                }
              }}
              key={`${page}-${modelId}`}
            >
              <div className="badge">
                <GraduationCap />
                {login
                  ? "دخول خاص بالمعلم"
                  : `الصف السابع • ${theme.arabicName} (${theme.paletteName})`}
              </div>
              <h1>
                {login
                  ? "منطقة المعلّم والحلول"
                  : `اختبار الرياضيات — ${theme.arabicName}`}
              </h1>
              {home && (
                <div className="facts">
                  <span>
                    <ClipboardList />
                    7 أقسام (28 فرعاً)
                  </span>
                  <i />
                  <span>
                    <Award />
                    {totalMax} درجة
                  </span>
                  <i />
                  <span>
                    <CheckCircle2 />
                    جميعها إلزامية
                  </span>
                </div>
              )}
              <label>
                {login ? "كلمة المرور" : "اسم الطالب"}
                <div className="entry">
                  {login ? <LockKeyhole /> : <UserRound />}
                  <input
                    required
                    maxLength={90}
                    name="entry"
                    type={login ? "password" : "text"}
                    placeholder={
                      login ? "أدخل كلمة مرور المعلم" : "أدخل اسمك الكامل"
                    }
                    onChange={() => error(false)}
                  />
                </div>
              </label>
              {err && (
                <small role="alert">
                  {login ? "كلمة المرور غير صحيحة" : "يرجى كتابة اسم الطالب"}
                </small>
              )}
              <button type="submit" className="primary start">
                {login ? "دخول منطقة المعلّم" : `بدء ${theme.arabicName}`}
                <ArrowLeft />
              </button>
              {home && (
                <div className="auto">
                  <CloudCheck />
                  يتم حفظ إجاباتك لهذا النموذج تلقائياً
                </div>
              )}
            </form>
            <div
              className="art"
              style={{ backgroundImage: `url(${theme.image})` }}
            >
              <div className="art-tag">
                {theme.arabicName} • {theme.paletteName}
              </div>
            </div>
          </section>
        </main>
      ) : (
        <main className="content">
          {exam ? (
            <>
              <section className="box nav">
                <div className="between">
                  <strong>
                    <UserRound />
                    {a.name} • {theme.arabicName}
                  </strong>
                  <small>
                    الفروع المُجابة: {count} من {items.length}
                  </small>
                  <button type="button" className="primary" onClick={submit}>
                    تسليم الاختبار
                  </button>
                </div>

                {/* 7 Independent Main Question Tabs */}
                <div className="numbers" role="tablist" aria-label="الأسئلة الرئيسية">
                  {model.groups.map((g, q) => {
                    const first = items.findIndex((t) => t.q === q);
                    const allDone = g.branches.every((_, j) =>
                      isAnswered(a, items[first + j], first + j),
                    );
                    const someDone = g.branches.some((_, j) =>
                      isAnswered(a, items[first + j], first + j),
                    );
                    return (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={q === b.q}
                        key={q}
                        className={
                          q === b.q
                            ? "selected"
                            : allDone
                              ? "done"
                              : someDone
                                ? "part"
                                : ""
                        }
                        onClick={() => move(first)}
                      >
                        {q + 1}. {g.tabLabel}
                      </button>
                    );
                  })}
                </div>
                <small>
                  كل سؤال رئيسي في تبويب مستقل وفروعه في تبويبات داخلية • الأخضر مكتمل، والملون جزئي
                </small>
              </section>

              <section className="box">
                <div className="between">
                  <h2>
                    {model.groups[b.q].sectionTitle}{" "}
                    <small>({getGroupTotal(model, b.q)} درجة)</small>
                  </h2>

                  {/* Inner Sub-Branch Tabs */}
                  <div className="row" role="tablist" aria-label="فروع السؤال">
                    {model.groups[b.q].branches.map((_, j) => (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={b.j === j}
                        key={j}
                        className={
                          b.j === j
                            ? "selected"
                            : isAnswered(a, items[i - b.j + j], i - b.j + j)
                              ? "done"
                              : ""
                        }
                        onClick={() => move(i - b.j + j)}
                      >
                        فرع {j + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowEnrich((v) => !v)}
                      style={{
                        background: showEnrich ? "var(--primary)" : "var(--badge-bg)",
                        color: showEnrich ? "white" : "var(--badge-text)",
                        borderColor: "var(--hover-border)",
                      }}
                    >
                      <Sparkles size={17} />
                      {showEnrich ? "إخفاء الإثراء" : "إثراء تفاعلي وشرح مستفيض"}
                    </button>
                  </div>
                </div>

                <h3>
                  <Text s={model.groups[b.q].head} />
                </h3>

                {showEnrich && (
                  <EnrichmentLab
                    topicId={b.enrichmentId}
                    onClose={() => setShowEnrich(false)}
                  />
                )}

                <div className="solve">
                  <div className="question">
                    <small>
                      الفرع {b.j + 1} من {model.groups[b.q].branches.length} •{" "}
                      {b.m} من {getGroupTotal(model, b.q)} درجة
                    </small>
                    <h3>
                      <Text s={b.text} />
                    </h3>
                    <Diagram
                      key={`${modelId}-${b.q}`}
                      diagramKey={b.diagramKey}
                      a={a}
                      editableCoords={b.kind === "coords"}
                      set={(points) => store({ ...a, points })}
                    />
                    {b.options?.map((o, k) => (
                      <button
                        type="button"
                        className={w.choice === k ? "choice picked" : "choice"}
                        key={k}
                        onClick={() => edit({ ...w, choice: k })}
                      >
                        <span>{"أبجد"[k]}</span>
                        <Text s={o} />
                      </button>
                    ))}
                  </div>
                  <Editor key={`${modelId}-${i}`} item={b} w={w} set={edit} />
                </div>

                <div className="between bottom">
                  <button
                    type="button"
                    disabled={!i}
                    onClick={() => move(i - 1)}
                  >
                    <ArrowRight />
                    السابق
                  </button>
                  <small>
                    <CloudCheck />
                    تم الحفظ تلقائياً
                  </small>
                  {i === items.length - 1 ? (
                    <button type="button" className="primary" onClick={submit}>
                      تسليم الاختبار
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="primary"
                      onClick={() => move(i + 1)}
                    >
                      التالي
                      <ArrowLeft />
                    </button>
                  )}
                </div>
              </section>
            </>
          ) : teacher ? (
            <>
              <section className="box tools">
                <div className="between">
                  <h2>منطقة المعلّم • الحلول وسلّم التصحيح</h2>
                  <span className="badge">
                    <LockKeyhole size={16} /> محمية
                  </span>
                </div>
                <div className="row">
                  <button
                    type="button"
                    className={view === -1 ? "primary" : ""}
                    onClick={() => show(-1)}
                  >
                    الحلول النموذجية وسلم التصحيح ({theme.arabicName})
                  </button>
                  <button
                    type="button"
                    className={view === -2 ? "primary" : ""}
                    onClick={() => show(-2)}
                  >
                    نسخة الاختبار للطباعة ({theme.arabicName})
                  </button>
                  <select
                    aria-label="محاولات الطلاب"
                    value={view < 0 ? "" : view}
                    onChange={(e) => show(+e.target.value)}
                  >
                    <option disabled value="">
                      محاولات الطلاب ({list.length})
                    </option>
                    {list.map((t, k) => {
                      const mItems = getModelItems(t.modelId);
                      const mTotal = getModelTotal(EXAM_MODELS[t.modelId]);
                      const sc = mItems.reduce(
                        (s, it, j) => s + gradeItem(t, it, j).score,
                        0,
                      );
                      return (
                        <option key={t.id || k} value={k}>
                          {k + 1} • [{t.modelId}] {t.name} — {sc}/{mTotal}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <p>
                  جميع الحلول النموذجية وخطوات البرهان والتعليل وسلّم الدرجات للنموذج S متاحة هنا. اختر محاولة
                  طالب لتعديل درجاته يدوياً عند الحاجة.
                </p>
              </section>
              <ResultView
                modelId={teacherResultModel}
                a={selectedAttempt}
                paper={view === -2}
                isTeacher={true}
                update={(v) => {
                  const next = list.map((t, k) => (view === k ? v : t));
                  save("7th-math-S-attempts", next);
                  setList(next);
                }}
              />
            </>
          ) : (
            <>
              <ResultView
                modelId={lastSubmitted?.modelId || modelId}
                a={lastSubmitted || a}
                isTeacher={false}
              />
              <div className="row center" style={{ marginBottom: 20 }}>
                <button
                  type="button"
                  className="primary"
                  onClick={() => go("home")}
                >
                  العودة إلى البداية
                </button>
              </div>
            </>
          )}
        </main>
      )}
      <ContactFooter />
    </>
  );
}
