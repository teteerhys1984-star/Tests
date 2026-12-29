import { useState } from "react";
import { Download, Eye, FileText, KeyRound, Printer, Trash2, Users, CheckCircle2 } from "lucide-react";
import { models, groupMarks, TOTAL, type Group, type Model, type Part, type Pt } from "./exams";
import { bkey, branchScore, modelOf, totalScore, load, save, type Attempt, type Val } from "./grade";
import { Text, Tex, Written } from "./MathText";
import { CircleFigure, GridFigure, ParaFigure } from "./Figures";

const AR = ["أ", "ب", "ج", "د", "هـ"];
export const variantOf = (g: Group): "both" | "per" | "area" =>
  g.intro.includes("ومحيط") ? "per" : g.intro.includes("ومساحة") ? "area" : "both";

function Value({ part, v }: { part: Part; v: Val }) {
  if (v === undefined || v === "") return <>—</>;
  if (part.t === "one") return <Text s={part.options[v as number] ?? "—"} />;
  if (part.t === "many")
    return (
      <ul className="steps">
        {(v as number[]).map((i) => (
          <li key={i}>
            <Text s={part.options[i]} />
          </li>
        ))}
      </ul>
    );
  if (part.t === "pts")
    return (
      <Tex s={Object.entries(v as Record<string, Pt>).map(([k, p]) => `${k}(${p[0]},${p[1]})`).join(",\\;") || "-"} />
    );
  return <Written s={v as string} />;
}

export function Figure({ g, solved }: { g: Group; solved?: boolean }) {
  if (g.para) return <ParaFigure p={g.para} variant={variantOf(g)} solved={solved} />;
  if (g.circle) return <CircleFigure c={g.circle} solved={solved} />;
  if (g.grid) {
    const find = g.branches[1].parts[0];
    return <GridFigure grid={g.grid} solution={solved && find.t === "pts" ? find.ans : undefined} />;
  }
  return null;
}

export function Sheet({ model, attempt, paper, update }: { model: Model; attempt?: Attempt; paper?: boolean; update?: (a: Attempt) => void }) {
  return (
    <>
      {model.groups.map((g, gi) => (
        <section className="box sheet" key={g.key}>
          <div className="between">
            <h2>{g.head}</h2>
            <b dir="ltr" className="mark">
              {attempt && g.branches.reduce((s, b, bi) => s + branchScore(attempt, gi, bi, b), 0) + " / "}
              {groupMarks(g)}
            </b>
          </div>
          {(g.key === "p1" || g.key === "p2" || g.key === "ex2") && (
            <p>
              <Text s={g.intro} />
            </p>
          )}
          <Figure g={g} solved={!paper && !attempt} />
          {g.branches.map((b, bi) => {
            const k = bkey(gi, bi);
            const w = attempt?.work[k];
            return (
              <article key={bi}>
                <div className="between">
                  <h3>
                    <Tex s={b.tab.replace(/\) /g, ")\\;")} /> — <Text s={b.text} />
                  </h3>
                  <b dir="ltr" className="mark">
                    {attempt && branchScore(attempt, gi, bi, b) + " / "}
                    {b.m}
                  </b>
                </div>
                {paper ? (
                  <>
                    {b.parts.map((p, i) =>
                      p.t === "one" || p.t === "many" ? (
                        <div key={i} className="paper-opts">
                          {p.options.map((o, j) => (
                            <span className="opt" key={j}>
                              {AR[j]}. <Text s={o} />
                            </span>
                          ))}
                        </div>
                      ) : null,
                    )}
                    {g.key !== "mcq" && g.key !== "fill" && <div className="write-space" />}
                  </>
                ) : (
                  <>
                    {attempt && (
                      <div className="submitted">
                        <strong>إجابة الطالب:</strong>
                        {b.parts.map((p, i) => (
                          <div key={i}>
                            <Value part={p} v={w?.parts[i]} />
                          </div>
                        ))}
                        {w?.steps && (
                          <div className="pre" dir="auto">
                            الخطوات: {w.steps}
                          </div>
                        )}
                      </div>
                    )}
                    <div className="good">
                      <strong>
                        <CheckCircle2 size={18} /> الإجابة الصحيحة
                      </strong>
                      {b.parts.map((p, i) => (
                        <div key={i}>
                          {"label" in p && p.label ? <span>
                              <Text s={p.label} />:{" "}
                            </span> : null}
                          {p.t === "num" || p.t === "expr" || p.t === "sci" || p.t === "between" ? (
                            <Tex s={p.tex} />
                          ) : (
                            <Value part={p} v={p.ans} />
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="why">
                      <Text s={b.why} />
                    </p>
                    {attempt && update && (
                      <label className="adjust">
                        مراجعة درجة الفرع{" "}
                        <select
                          value={attempt.adjust?.[k] ?? ""}
                          onChange={(e) => {
                            const adjust = { ...attempt.adjust };
                            if (e.target.value === "") delete adjust[k];
                            else adjust[k] = +e.target.value;
                            update({ ...attempt, adjust });
                          }}
                        >
                          <option value="">تلقائي</option>
                          {Array.from({ length: b.m + 1 }, (_, v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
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

export function report(a: Attempt) {
  const m = modelOf(a.model);
  const clean = (s: string) => s.replace(/\|/g, "");
  const show = (p: Part, v: Val) =>
    v === undefined || v === ""
      ? "—"
      : p.t === "one"
        ? p.options[v as number]
        : p.t === "many"
          ? (v as number[]).map((i) => p.options[i]).join(" + ")
          : p.t === "pts"
            ? Object.entries(v as Record<string, Pt>).map(([k, q]) => `${k}(${q})`).join(" ")
            : String(v);
  const txt = [
    `النموذج ${m.letter} — ${a.name}`,
    `النتيجة: ${totalScore(a)} / ${TOTAL}`,
    ...m.groups.map((g, gi) =>
      [
        g.head,
        ...g.branches.map(
          (b, bi) =>
            `${b.tab}) ${clean(b.text)} [${branchScore(a, gi, bi, b)}/${b.m}]\n   إجابة الطالب: ${clean(b.parts.map((p, i) => show(p, a.work[bkey(gi, bi)]?.parts[i])).join(" ؛ "))}`,
        ),
      ].join("\n"),
    ),
    "المهندس سومر شاهين: 0930215022",
  ].join("\n\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", txt], { type: "text/plain;charset=utf-8" }));
  const el = document.createElement("a");
  el.href = url;
  el.download = `${a.name.replace(/[^\p{L}\d _-]/gu, "_")}-نموذج-${m.letter}.txt`;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Teacher({ modelId, pick }: { modelId: string; pick: (id: string) => void }) {
  const [list, setList] = useState<Attempt[]>(() => load<Attempt[]>("7th-math-P-attempts", []));
  const [mode, setMode] = useState<"key" | "paper" | "students">("key");
  const [view, setView] = useState(-1);
  const model = modelOf(modelId);
  const mine = list.map((a, i) => ({ a, i })).filter((x) => x.a.model === modelId);
  const current = view >= 0 && list[view]?.model === modelId ? list[view] : undefined;
  const store = (next: Attempt[]) => {
    setList(next);
    save("7th-math-P-attempts", next);
  };
  return (
    <>
      <section className="box tools">
        <h2>
          <KeyRound /> منطقة المعلّم
        </h2>
        <div className="row model-pills" role="tablist">
          {models.map((m) => (
            <button role="tab" aria-selected={m.id === modelId} key={m.id} className={m.id === modelId ? "selected" : ""} onClick={() => { pick(m.id); setView(-1); }}>
              نموذج <bdi className="num">{m.letter}</bdi>
            </button>
          ))}
        </div>
        <div className="row">
          <button className={mode === "key" ? "selected" : ""} onClick={() => setMode("key")}>
            <Eye /> الحلول وسلّم التصحيح
          </button>
          <button className={mode === "paper" ? "selected" : ""} onClick={() => setMode("paper")}>
            <FileText /> ورقة الأسئلة للطباعة
          </button>
          <button className={mode === "students" ? "selected" : ""} onClick={() => setMode("students")}>
            <Users /> محاولات الطلاب ({mine.length})
          </button>
          <button onClick={() => window.print()}>
            <Printer /> طباعة
          </button>
        </div>
        <p>
          <small>المحاولات محفوظة على هذا المتصفح فقط.</small>
        </p>
      </section>
      {mode === "students" ? (
        <>
          <section className="box">
            {mine.length === 0 && <p>لا توجد محاولات مسلّمة لهذا النموذج بعد.</p>}
            {mine.map(({ a, i }) => (
              <div className="between student" key={i}>
                <button className={view === i ? "selected" : ""} onClick={() => setView(i)}>
                  {a.name}
                </button>
                <small>{a.date}</small>
                <b dir="ltr" className="mark">
                  {totalScore(a)} / {TOTAL}
                </b>
                <span className="row">
                  <button aria-label="تحميل التقرير" onClick={() => report(a)}>
                    <Download />
                  </button>
                  <button
                    aria-label="حذف المحاولة"
                    onClick={() => {
                      if (!confirm(`حذف محاولة ${a.name}؟`)) return;
                      setView(-1);
                      store(list.filter((_, k) => k !== i));
                    }}
                  >
                    <Trash2 />
                  </button>
                </span>
              </div>
            ))}
          </section>
          {current && <Sheet model={model} attempt={current} update={(v) => store(list.map((t, k) => (k === view ? v : t)))} />}
        </>
      ) : (
        <>
          <div className="exam-title">
            الصف السابع — رياضيات امتحان الفصل الأول — النموذج <bdi className="num">{model.letter}</bdi>
          </div>
          <Sheet model={model} paper={mode === "paper"} />
          <div className="the-end">انتهت الأسئلة</div>
        </>
      )}
    </>
  );
}
