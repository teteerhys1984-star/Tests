import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CloudCheck, Keyboard, Undo2, Delete, Printer } from "lucide-react";
import type { ModelDef, Work } from "../lib/types";
import {
  answeredCount, branchAnswered, branchEarned, branchMax, fieldId, groupEarned, groupMax, totalEarned, totalMax,
} from "../lib/grade";
import { M, T, typedToTex } from "../lib/m";
import Learn from "./Learn";

export interface Draft { name: string; w: Work; g: number; b: number }

const L4 = "أبجد";
const HINTS = [
  "اقرأ الخيارات كلها أولاً، واستبعد الخاطئ منها بالتجربة قبل أن تختار.",
  "فكّر في القاعدة أو الخاصية المرتبطة بالفراغ ثم اكتب الجواب مباشرة.",
  "نفّذ المطلوب على الرسم بالنقر عليه، ثم راجع ما فعلته قبل الانتقال.",
  "قدّر الناتج أولاً، ثم رتّب العملية عمودياً وانتبه للحمل وللإزاحة عند الضرب بالعشرات.",
  "اكتب المضاعفات بالترتيب حتى تجد أول عدد مشترك، وتذكّر أن العمل يبدأ من الأصغر.",
  "وحّد المقامات قبل المقارنة، وتذكّر: العدد الكسري $= $ (الصحيح × المقام + البسط) على المقام.",
  "اقرأ القيم من الرسم بدقة، وانتبه لقيمة كل خطّ في التدريج قبل أن تكتب.",
  "تخيّل الشكل: اذكر الخاصية (مثل تساوي القطرين) في التعليل ثم احسب.",
  "المربع مستطيل أضلاعه متساوية: استعمل خواص القطرين (متساويان، متعامدان، ينصّف كلٌّ منهما الآخر).",
];

const KEYS = [
  "7", "8", "9", "÷", "×",
  "4", "5", "6", "−", "+",
  "1", "2", "3", "=", "/",
  "0", ".", ",", "(", ")",
  "<", ">", "°", "cm", "،",
];
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "M", "O"];

function Panel({
  model, g, b, w, edit,
}: { model: ModelDef; g: number; b: number; w: Work; edit: (k: string, v: string) => void }) {
  const br = model.groups[g].branches[b];
  const typed = br.fields.map((f, fi) => ({ f, fi })).filter((x) => x.f.kind !== "choice" && x.f.kind !== "pick");
  const [active, setActive] = useState<number>(typed[0]?.fi ?? 9);
  const refs = useRef<Record<number, HTMLTextAreaElement | null>>({});
  const hist = useRef<Record<number, string[]>>({});
  const key = (fi: number) => fieldId(g, b, fi);
  const cur = typed.some((x) => x.fi === active) || active === 9 ? active : typed[0]?.fi ?? 9;

  const change = (fi: number, s: string) => {
    (hist.current[fi] ??= []).push(w[key(fi)] || "");
    edit(
      key(fi),
      s.replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632)).replace(/٫/g, ".").replace(/[$\\]/g, ""),
    );
  };
  const insert = (t: string) => {
    const el = refs.current[cur];
    if (!el) return;
    const v = w[key(cur)] || "";
    let a = el.selectionStart ?? v.length, e = el.selectionEnd ?? v.length;
    if (t === "undo") {
      const old = hist.current[cur]?.pop();
      if (old !== undefined) edit(key(cur), old);
      el.focus();
      return;
    }
    if (t === "del") {
      if (a === e) a = Math.max(0, a - 1);
      t = "";
    }
    if (t === "−") t = "-";
    change(cur, v.slice(0, a) + t + v.slice(e));
    el.focus();
    const pos = a + t.length;
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  };
  const list = [
    ...typed,
    { f: { label: "مساحة للحساب (غير محتسبة)", kind: "text" as const, marks: 0, shown: "" }, fi: 9 },
  ];
  const showPad = typed.length > 0;
  return (
    <div className="tools">
      <div className="pad">
        <div className="row title"><Keyboard size={20} /> لوحة الرياضيات</div>
        <small>الأعداد والعمليات والرموز</small>
        <div className="keys">
          {KEYS.map((k) => (
            <button key={k} disabled={!showPad && cur !== 9} onClick={() => insert(k)} aria-label={k}>{k}</button>
          ))}
        </div>
        {g >= 6 && (
          <>
            <small>الرموز الهندسية</small>
            <div className="keys">
              {LETTERS.map((k) => (<button key={k} onClick={() => insert(k)}>{k}</button>))}
            </div>
          </>
        )}
        <div className="actions row">
          <button onClick={() => insert("undo")}><Undo2 size={15} /> تراجع</button>
          <button onClick={() => insert("del")}><Delete size={15} /> حذف</button>
        </div>
        <small style={{ marginTop: 12 }}>الكسر: اكتب <b dir="ltr">3/5</b> ، والعدد الكسري: <b dir="ltr">2 3/4</b>. افصل بين عدّة أعداد بفاصلة.</small>
      </div>
      <div className="workspace">
        {list.map(({ f, fi }) => {
          const v = w[key(fi)] || "";
          const arabic = /[ء-ي]/.test(v);
          return (
            <label key={fi} className={cur === fi ? "current" : ""}>
              <span><T s={f.label} /></span>
              {f.marks > 0 && <span className="mark-tag"><M s={String(f.marks)} /> د</span>}
              <textarea
                ref={(el) => { refs.current[fi] = el; }}
                rows={fi === 9 || f.kind === "reason" ? 3 : 2}
                value={v}
                onFocus={() => setActive(fi)}
                onChange={(e) => change(fi, e.target.value)}
                placeholder={f.kind === "reason" ? "اكتب التعليل بكلماتك…" : "اكتب إجابتك هنا"}
              />
              {v && !arabic && <div className="preview"><M s={typedToTex(v)} /></div>}
            </label>
          );
        })}
        {!typed.length && (
          <p className="intro">
            {br.fields.some((f) => f.kind === "pick")
              ? "نفّذ المطلوب مباشرةً على الرسم بالنقر عليه."
              : "اختر الإجابة الصحيحة من الخيارات، ويمكنك استعمال مساحة الحساب للتجربة."}
          </p>
        )}
      </div>
    </div>
  );
}

export function ExamView({
  model, draft, setDraft, onSubmit,
}: { model: ModelDef; draft: Draft; setDraft: (d: Draft) => void; onSubmit: () => void }) {
  const { w, g, b } = draft;
  const grp = model.groups[g];
  const br = grp.branches[b];
  const jump = (g2: number, b2: number) => { setDraft({ ...draft, g: g2, b: b2 }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const edit = (k: string, v: string) => setDraft({ ...draft, w: { ...w, [k]: v } });
  const pickIdx = br.fields.findIndex((f) => f.kind === "pick");
  const pickKey = pickIdx >= 0 ? fieldId(g, b, pickIdx) : "";
  const prevG = b === 0 ? g - 1 : g, prevB = b === 0 ? (g ? model.groups[g - 1].branches.length - 1 : 0) : b - 1;
  const last = g === model.groups.length - 1 && b === grp.branches.length - 1;
  const nextG = b === grp.branches.length - 1 ? g + 1 : g, nextB = b === grp.branches.length - 1 ? 0 : b + 1;
  const choice = br.fields.find((f) => f.kind === "choice");
  const choiceKey = fieldId(g, b, br.fields.indexOf(choice!));
  const done = (gi: number, bi: number) => branchAnswered(model.groups[gi].branches[bi], w, gi, bi);
  return (
    <main className="container">
      <div className="box nav" role="tablist" aria-label="الأسئلة الرئيسية">
        <div className="row wrap">
          <b>الأسئلة</b>
          {model.groups.map((x, n) => (
            <button
              key={n} role="tab" aria-selected={g === n}
              onClick={() => jump(n, 0)}
              className={"grp " + (g === n ? "active" : x.branches.every((_, bi) => done(n, bi)) ? "filled" : "")}
            >
              {x.title}
            </button>
          ))}
          <span className="row push"><CloudCheck size={19} /> محفوظ تلقائياً</span>
        </div>
      </div>
      <div className="box sheet" key={`${g}-${b}`}>
        <div className="row wrap heading">
          <h2>{grp.title}</h2>
          <span className="pts"><M s={String(groupMax(grp))} /> درجة</span>
          <div className="row wrap brs" role="tablist" aria-label="فروع السؤال">
            الفروع
            {grp.branches.map((_, n) => (
              <button
                key={n} role="tab" aria-selected={b === n} onClick={() => jump(g, n)}
                className={b === n ? "active" : done(g, n) ? "filled" : ""}
              >
                <M s={String(n + 1)} />{done(g, n) && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>
        <div className="examgrid">
          <div className="prompt">
            <p className="intro"><T s={grp.intro} /></p>
            {grp.figure}
            <h3>
              <span><M s={`${b + 1})`} /> </span><T s={br.text} />{" "}
              <small>(<M s={String(branchMax(br))} /> د)</small>
            </h3>
            <details className="tip">
              <summary>💡 فكرة للبدء</summary>
              <p><T s={HINTS[g]} /></p>
            </details>
            {br.figure?.({
              pick: pickKey ? w[pickKey] || "" : "",
              setPick: pickKey ? (v) => edit(pickKey, v) : undefined,
            })}
            {choice && (
              <div className="choices">
                {choice.options!.map((o, j) => (
                  <button key={j} onClick={() => edit(choiceKey, String(j))} className={w[choiceKey] === String(j) ? "filled" : ""}>
                    <span className="ltr" style={{ direction: "rtl" }}>{L4[j]}</span>
                    <T s={o} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <Panel key={`${g}-${b}`} model={model} g={g} b={b} w={w} edit={edit} />
        </div>
        <div className="bottom">
          <button disabled={g === 0 && b === 0} onClick={() => jump(prevG, prevB)}><ArrowRight /> السابق</button>
          {!last && <button className="active" onClick={() => jump(nextG, nextB)}>التالي <ArrowLeft /></button>}
          <small>
            أُجيب عن <M s={String(answeredCount(model, w))} /> من <M s={String(model.groups.reduce((s, x) => s + x.branches.length, 0))} /> فرعاً
            {grp.choose ? ` · المطلوب: ${grp.choose === 5 ? "خمسة" : "ثلاثة"} فروع فقط (تُحتسب الأفضل)` : grp.pool ? " · المطلوب: مسألتان من الثلاث (تُحتسب الأفضل)" : ""}
          </small>
          <button className="submit" onClick={onSubmit}>تسليم الاختبار</button>
        </div>
      </div>
      <Learn gi={g} model={model} />
    </main>
  );
}

export function ResultView({ model, name, w }: { model: ModelDef; name: string; w: Work }) {
  const earned = totalEarned(model, w), max = totalMax(model);
  return (
    <main className="container">
      <section className="box summary">
        <h1>نتيجة الاختبار — {name}</h1>
        <h2 dir="ltr" style={{ textAlign: "right" }}><M s={`${earned} / ${max}`} /></h2>
        <p>
          النموذج <b>{model.letter}</b> · النسبة <M s={`${Math.round((earned / max) * 100)}\\%`} />
          . التصحيح آليّ، وقد يحتاج التعليل الحرّ إلى مراجعة المعلّم. الحلول النموذجية متاحة في «منطقة المعلّم» فقط.
        </p>
        <div className="row wrap screen">
          <button onClick={() => print()}><Printer size={18} /> طباعة النتيجة</button>
        </div>
      </section>
      {model.groups.map((gr, gi) => (
        <section key={gi} className="box review">
          <h2>{gr.title} · <M s={String(groupEarned(gr, w, gi))} /> من <M s={String(groupMax(gr))} /></h2>
          {gr.branches.map((br, bi) => {
            const e = branchEarned(br, w, gi, bi), m = branchMax(br);
            const ans = branchAnswered(br, w, gi, bi);
            return (
              <article key={bi}>
                <strong><M s={`${bi + 1})`} /> </strong><T s={br.text} />
                <div className={e === m ? "ok" : ans ? "no" : ""}>
                  {e === m ? "إجابة صحيحة" : ans ? "إجابة غير مكتملة أو غير صحيحة" : "دون إجابة"} · <M s={`${e}/${m}`} />
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </main>
  );
}
