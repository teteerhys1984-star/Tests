import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Award, Check, ClipboardList, Clock, Flag, GraduationCap, Info, Layers, Printer, RotateCcw, UserRound,
} from "lucide-react";
import type { Model, Task } from "../data/types";
import { LETTERS, ORD, SECTION_TEXT } from "../data/models";
import { Rich } from "../lib/rich";
import { Figure } from "../lib/figure";
import { evaluate, fmt, nonEmpty, partMarks, type Answers } from "../lib/grade";
import { COVERS } from "./Covers";

type Stage = "cover" | "exam" | "review" | "result";
interface Saved { name: string; stage: Stage; idx: number; ans: Answers }
interface Item { sec: number; i: number; label: string; short: string }

function usePersist<T extends object>(key: string, init: T) {
  const [s, setS] = useState<T>(() => {
    try {
      const r = localStorage.getItem(key);
      return r ? { ...init, ...JSON.parse(r) } : init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(s)); } catch { /* ignore */ }
  }, [key, s]);
  return [s, setS] as const;
}

const QUICK = ["-", "/", "^", "√", "×", "(", ")", ","];

function buildItems(m: Model): Item[] {
  return [
    ...m.mcq.map((_, i) => ({ sec: 0, i, label: `السؤال الأول · ${i + 1}`, short: String(i + 1) })),
    ...m.blanks.map((_, i) => ({ sec: 1, i, label: `السؤال الثاني · ${i + 1}`, short: String(i + 1) })),
    ...m.ex.map((_, i) => ({ sec: 2, i, label: `التمرين ${ORD[i]}`, short: String(i + 1) })),
    ...m.pb.map((_, i) => ({ sec: 3, i, label: `المسألة ${["الأولى", "الثانية", "الثالثة"][i]}`, short: String(i + 1) })),
  ];
}

export function ModelApp({ model }: { model: Model }) {
  const [st, setSt] = usePersist<Saved>(`m8-${model.id}`, { name: "", stage: "cover", idx: 0, ans: {} });
  const [err, setErr] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const items = useMemo(() => buildItems(model), [model]);
  const ev = useMemo(() => evaluate(model, st.ans), [model, st.ans]);

  const set = (k: string, v: string) => setSt((p) => ({ ...p, ans: { ...p.ans, [k]: v } }));
  const go = (idx: number, stage: Stage = "exam") => {
    setSt((p) => ({ ...p, idx, stage }));
    setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };

  const attemptedOf = (it: Item) => ev.secs[it.sec].items[it.i].attempted;
  const answered = items.filter(attemptedOf).length;

  /* ───────── الغلاف ───────── */
  if (st.stage === "cover") {
    return (
      <main className="landing" ref={top}>
        <div className="cover">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (st.name.trim().length < 3) return setErr("يرجى كتابة اسمك (3 أحرف على الأقل) لبدء الاختبار.");
              setErr("");
              go(0);
            }}
          >
            <div className="badge"><GraduationCap size={20} /> الصف الثامن · الفصل الأول</div>
            <h1>اختبار <em>الرياضيات</em></h1>
            <p className="sub">النموذج <b dir="ltr">{model.id}</b> — «{model.title}» · {model.tagline}</p>
            <div className="facts">
              <span><ClipboardList /> 4 أقسام</span><i />
              <span><Layers /> {items.length} بنداً</span><i />
              <span><Clock /> ساعة ونصف</span><i />
              <span><Award /> 600 درجة</span>
            </div>
            <label className="lbl" htmlFor={`name-${model.id}`}>اسم الطالب</label>
            <div className="input">
              <UserRound size={20} />
              <input id={`name-${model.id}`} maxLength={90} autoComplete="off" placeholder="أدخل اسمك الكامل" value={st.name} onChange={(e) => setSt((p) => ({ ...p, name: e.target.value }))} />
            </div>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn primary big" type="submit">ابدأ الاختبار <ArrowLeft size={20} /></button>
            <p className="hint"><Info size={16} /> تُحفَظ إجاباتك تلقائياً في هذا المتصفح، والحلول النموذجية في «منطقة المعلم» فقط.</p>
            <div className="rules">
              <b>توزيع العلامات:</b> السؤال الأول 70 · السؤال الثاني 30 · التمارين 4×75 · المسائل 2×100.<br />
              تُحتسب أفضل الإجابات ضمن العدد المطلوب في كل قسم (5 من 6 · 3 من 4 · 4 من 5 · 2 من 3).
            </div>
          </form>
          <div className="art" aria-hidden="true">
            {COVERS[model.id]()}
            <div className="art-tag"><span>النموذج {model.id}</span><span>{model.palette}</span></div>
          </div>
        </div>
      </main>
    );
  }

  const item = items[Math.min(st.idx, items.length - 1)];
  const secSel = SECTION_TEXT[item.sec];

  /* ───────── المراجعة ───────── */
  if (st.stage === "review") {
    return (
      <main className="workspace" ref={top}>
        <div className="paper">
          <div className="line"><b>مراجعة الإجابات</b><span>تمت الإجابة عن {answered} من {items.length} بنداً</span></div>
          {ev.secs.map((s, si) => (
            <div key={si}>
              <div className="sec-head" style={{ fontSize: 17 }}>{SECTION_TEXT[si].title} <span className="rule-pill">المطلوب {s.take} · أجبت {s.attempted}</span></div>
              <div className="rev-grid">
                {items.map((it, k) => it.sec === si && (
                  <button key={k} className={"btn" + (attemptedOf(it) ? " on" : "")} onClick={() => go(k)}>
                    <span>{it.label.replace("السؤال ", "")}</span>
                    <span className="st">{attemptedOf(it) ? "✓ مجاب" : "فارغ"}</span>
                  </button>
                ))}
              </div>
              {s.attempted > s.take && <p className="notice" style={{ marginTop: 10 }}>أجبت عن {s.attempted} بنداً والمطلوب {s.take} فقط؛ سيُحتسب الأفضل منها.</p>}
            </div>
          ))}
        </div>
        <div className="actions">
          <button className="btn" onClick={() => go(st.idx)}><ArrowRight size={18} /> العودة إلى الأسئلة</button>
          <button className="btn primary dark" style={{ marginInlineStart: "auto" }} onClick={() => go(st.idx, "result")}>
            <Flag size={18} /> تسليم الاختبار
          </button>
        </div>
      </main>
    );
  }

  /* ───────── النتيجة ───────── */
  if (st.stage === "result") {
    const pct = Math.round((ev.earned / ev.max) * 100);
    return (
      <main className="workspace" ref={top}>
        <div className="paper">
          <div className="line"><b>نتيجة {st.name}</b><span>النموذج {model.id} · {model.palette}</span></div>
          <div className="score-hero" style={{ marginTop: 18 }}>
            <div className="ring" style={{ ["--p" as string]: pct }}>
              <div><strong>{fmt(ev.earned)}</strong><span>من {ev.max} درجة (آلياً)</span></div>
            </div>
            <div className="bars">
              {ev.secs.map((s, i) => (
                <div className="bar-row" key={i}>
                  <span>{SECTION_TEXT[i].title}</span>
                  <div className="tr"><i style={{ width: `${(s.earned / s.max) * 100}%` }} /></div>
                  <em>{fmt(s.earned)} / {s.max}</em>
                </div>
              ))}
            </div>
          </div>
          {ev.pending > 0 && (
            <p className="notice" style={{ marginTop: 16 }}>
              يوجد <b>{fmt(ev.pending)}</b> درجة مخصّصة لبنود الإثبات والتعليل المكتوبة؛ يصحّحها المعلّم يدوياً ولا تدخل في العلامة الآلية أعلاه.
            </p>
          )}
          <p className="hint" style={{ justifyContent: "flex-start" }}><Info size={16} /> لا تُعرض الحلول هنا؛ يتحصّل عليها المعلّم من «منطقة المعلم».</p>
        </div>
        <div className="paper">
          <div className="line"><b>تفصيل البنود</b><span>صحيح / غير صحيح — دون كشف الإجابات</span></div>
          {ev.secs.map((s, si) => (
            <div key={si}>
              <div className="sec-head" style={{ fontSize: 17 }}>{SECTION_TEXT[si].title}</div>
              <div className="res-list">
                {s.items.map((it, k) => {
                  const counted = s.chosen.includes(k);
                  const tag = it.status === "ok" ? ["ok", "صحيح"] : it.status === "no" ? ["no", "غير صحيح"] : it.status === "part" ? ["pend", "جزئي"] : it.status === "pend" ? ["pend", "بانتظار تصحيح المعلم"] : ["skip", "لم تُجَب"];
                  return (
                    <div className="res-item" key={k}>
                      <b>{it.label}</b>
                      <span className={"tag " + tag[0]}>{tag[1]}</span>
                      {it.attempted && !counted && <span className="tag skip">خارج العدد المطلوب</span>}
                      <span style={{ marginInlineStart: "auto", direction: "ltr", color: "var(--muted)", fontSize: 14 }}>{fmt(it.earned)} / {it.max}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="actions no-print">
          <button className="btn" onClick={() => go(0, "review")}><ArrowRight size={18} /> مراجعة الإجابات</button>
          <button className="btn" onClick={() => window.print()}><Printer size={18} /> طباعة النتيجة</button>
          <button className="btn dark" onClick={() => { if (confirm("سيتم مسح إجاباتك في هذا النموذج. هل تريد البدء من جديد؟")) setSt({ name: st.name, stage: "cover", idx: 0, ans: {} }); }}>
            <RotateCcw size={18} /> محاولة جديدة
          </button>
        </div>
      </main>
    );
  }

  /* ───────── شاشة الأسئلة ───────── */
  const s = ev.secs[item.sec];
  const over = s.attempted > s.take;
  const firstOfSec = items.findIndex((x) => x.sec === item.sec) === st.idx;
  const maxOfItem = s.perItem;

  return (
    <main className="workspace" ref={top}>
      <div className="paper">
        <div className="line"><strong>{st.name}</strong><span>تمت الإجابة عن {answered} من {items.length} بنداً</span></div>
        <div className="secnav">
          {SECTION_TEXT.map((x, si) => (
            <button key={si} className="btn" aria-pressed={item.sec === si} onClick={() => go(items.findIndex((it) => it.sec === si))}>
              {x.title} · {ev.secs[si].max} درجة
            </button>
          ))}
        </div>
        <div className="numbers">
          {items.map((it, k) => it.sec === item.sec && (
            <button key={k} className={"btn" + (attemptedOf(it) ? " done" : "")} aria-pressed={k === st.idx} aria-label={it.label} onClick={() => go(k)}>
              {attemptedOf(it) && <Check size={13} />}{it.short}
            </button>
          ))}
        </div>
        <div className="progress" aria-hidden="true"><i style={{ width: `${(answered / items.length) * 100}%` }} /></div>
      </div>

      <article className="paper">
        <div className="line">
          <b>{item.label}</b>
          <span>{fmt(maxOfItem)} درجة {attemptedOf(item) ? "· مجاب" : "· غير مكتمل"}</span>
        </div>
        {(firstOfSec || true) && (
          <div className="sec-intro">
            {SECTION_TEXT[item.sec].intro && <><b>{SECTION_TEXT[item.sec].intro}</b><br /></>}
            {secSel.rule}
          </div>
        )}
        <div className={"rule-pill" + (over ? " over" : "")}>
          {over ? "⚠ " : "✓ "}المطلوب {s.take} من {s.items.length} — أجبت عن {s.attempted}{over ? " (سيُحتسب الأفضل)" : ""}
        </div>

        {item.sec === 0 && (() => {
          const q = model.mcq[item.i];
          const cur = st.ans[`m${item.i}`];
          return (
            <>
              <h3><Rich s={q.q} /></h3>
              <div className="choices">
                {q.o.map((o, k) => (
                  <button key={k} className="choice" aria-pressed={cur === String(k)} onClick={() => set(`m${item.i}`, cur === String(k) ? "" : String(k))}>
                    <b>{LETTERS[k]}</b><span><Rich s={o} /></span>
                  </button>
                ))}
              </div>
            </>
          );
        })()}

        {item.sec === 1 && (() => {
          const b = model.blanks[item.i];
          if (b.kind === "v") {
            const k = `b${item.i}`;
            return (
              <>
                <h3><Rich s={b.q} /></h3>
                <AnswerInput value={st.ans[k] ?? ""} onChange={(v) => set(k, v)} />
              </>
            );
          }
          const parts = b.q.split("___");
          return (
            <div className="blank-line">
              {parts.map((p, k) => (
                <span key={k}>
                  <Rich s={p} />
                  {k < parts.length - 1 && (
                    <select aria-label={`الفراغ ${k + 1}`} value={st.ans[`b${item.i}_${k}`] ?? ""} onChange={(e) => set(`b${item.i}_${k}`, e.target.value)}>
                      <option value="">اختر…</option>
                      {b.gaps![k].o.map((o, j) => <option key={j} value={j}>{o}</option>)}
                    </select>
                  )}
                </span>
              ))}
            </div>
          );
        })()}

        {item.sec >= 2 && (() => {
          const task: Task = item.sec === 2 ? model.ex[item.i] : model.pb[item.i];
          const pre = item.sec === 2 ? `e${item.i}` : `p${item.i}`;
          const ms = partMarks(task, s.perItem);
          return (
            <>
              {(task.intro || task.fig) && (
                <div className="intro">
                  <div>{task.intro && <Rich s={task.intro} />}</div>
                  {task.fig && <div className="figure"><Figure spec={task.fig} /></div>}
                </div>
              )}
              {task.parts.map((p, j) => {
                const key = `${pre}_${j}`;
                const v = st.ans[key] ?? "";
                return (
                  <div className="part" key={j}>
                    <div className="pq">
                      <b>{j + 1}</b>
                      <div><Rich s={p.q} /></div>
                      <span className="pm">{fmt(ms[j])} درجة</span>
                    </div>
                    {p.t === "v" && <AnswerInput value={v} onChange={(x) => set(key, x)} />}
                    {p.t === "s" && (
                      <div className="chips">
                        {p.o!.map((o, k) => (
                          <button key={k} className="chip" aria-pressed={v === String(k)} onClick={() => set(key, v === String(k) ? "" : String(k))}>
                            <Rich s={o} />
                          </button>
                        ))}
                      </div>
                    )}
                    {p.t === "p" && (
                      <div style={{ marginTop: 8 }}>
                        <textarea className="ans-area" dir="rtl" placeholder="اكتب خطوات الإثبات والتعليل هنا…" value={v} onChange={(e) => set(key, e.target.value)} />
                        <small style={{ color: "var(--muted)" }}>✎ بند كتابي يصحّحه المعلّم يدوياً.</small>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          );
        })()}
      </article>

      <div className="actions">
        <button className="btn" disabled={!st.idx} onClick={() => go(st.idx - 1)}><ArrowRight size={18} /> السابق</button>
        {st.idx < items.length - 1 && <button className="btn primary" onClick={() => go(st.idx + 1)}>التالي <ArrowLeft size={18} /></button>}
        <button className="btn dark" onClick={() => go(st.idx, "review")}><Flag size={18} /> مراجعة الإجابات</button>
      </div>
    </main>
  );
}

function AnswerInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const ins = (c: string) => {
    const el = ref.current;
    const s = el?.selectionStart ?? value.length, e = el?.selectionEnd ?? value.length;
    onChange(value.slice(0, s) + c + value.slice(e));
    setTimeout(() => { el?.focus(); el?.setSelectionRange(s + c.length, s + c.length); }, 0);
  };
  return (
    <div style={{ marginTop: 8 }}>
      <input ref={ref} className="ans-input" dir="ltr" inputMode="text" autoComplete="off" spellCheck={false} placeholder="اكتب الجواب النهائي…" value={value} onChange={(e) => onChange(e.target.value)} />
      <div className="ans-row">
        {QUICK.map((c) => <button key={c} type="button" className="tog" onClick={() => ins(c)} aria-label={`إدراج ${c}`}>{c}</button>)}
        <small>الكسر: 3/4 · القوة: 10^-2 · الجذر: 3√2 · الضرب: ×</small>
      </div>
      {nonEmpty(value) && <small style={{ color: "var(--muted)" }} />}
    </div>
  );
}
