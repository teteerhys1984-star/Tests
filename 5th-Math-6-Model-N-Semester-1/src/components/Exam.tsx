import { ArrowLeft, ArrowRight, Check, CloudCheck, Download, Printer, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { marksOf, questionMax, SECTIONS, SHORT, TITLES } from "../data/models";
import type { Model } from "../data/types";
import { answered, key, questionDone, questionScore, totalScore, type Attempt, type Work } from "../grade";
import { DataTable, Figure, Interactive } from "./Figures";
import { M, T, toTex } from "./Math";
import { Workspace } from "./Workspace";

const AB = ["أ", "ب", "ج", "د"];
export const PARTS = ["أ", "ب", "ج", "د", "هـ", "و"];

export function PaperHeader({ model, attempt }: { model: Model; attempt?: Attempt }) {
  return (
    <div className="box paper">
      <div>
        <b>الجمهورية العربية السورية</b>
        <span>وزارة التربية والتعليم</span>
        <span>مادة الرياضيات</span>
      </div>
      <div>
        <b>امتحان الفصل الأول</b>
        <span>الصف الخامس – رياضيات</span>
        <span>
          العام الدراسي <bdi dir="ltr">2026/2027</bdi>
        </span>
        <span>
          النموذج: <b className="model-letter">{model.id}</b>
        </span>
      </div>
      <div>
        <span>الاسم: {attempt?.name || "……………………"}</span>
        <span>الشعبة: {attempt?.section || "……………"}</span>
        <span>المدة: ساعة ونصف</span>
        <span>الدرجة: 600 درجة</span>
      </div>
    </div>
  );
}

function Timer({ start }: { start: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = Math.max(0, 90 * 60 - Math.floor((now - start) / 1000));
  return (
    <b className="timer" dir="ltr">
      ⏳ {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </b>
  );
}

export function Exam({
  model,
  attempt,
  qi,
  bi,
  go,
  edit,
  submit,
}: {
  model: Model;
  attempt: Attempt;
  qi: number;
  bi: number;
  go: (q: number, b: number) => void;
  edit: (k: string, v: string) => void;
  submit: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const w = attempt.w;
  const q = model.questions[qi];
  const b = q.branches[bi];
  const section = SECTIONS.find((s) => s.q.includes(qi))!;
  const all = model.questions.flatMap((x, i) => x.branches.map((br, j) => answered(br, i, j, w)));
  const dataValues = qi === 6 ? [w[key(6, 0, 0)], w[key(6, 0, 1)]] : [];
  const hasFig = b.fields?.some((f) => f.fig);
  const next = () => (bi < q.branches.length - 1 ? go(qi, bi + 1) : go(qi + 1, 0));
  const prev = () => (bi > 0 ? go(qi, bi - 1) : go(qi - 1, model.questions[qi - 1].branches.length - 1));
  const started = Number(w.started || Date.now());

  return (
    <>
      <PaperHeader model={model} attempt={attempt} />
      <div className="box nav">
        <div className="row wrap">
          <b>الأسئلة</b>
          {model.questions.map((_, n) => (
            <button key={n} title={TITLES[n]} aria-label={TITLES[n]} onClick={() => go(n, 0)} className={qi === n ? "active" : questionDone(model, n, w) ? "filled" : ""}>
              {SHORT[n]}
            </button>
          ))}
          <span className="row">
            <Timer start={started} />
            <CloudCheck size={19} /> محفوظ تلقائيًا
          </span>
        </div>
      </div>

      <div className="box sheet">
        <div className="section-line">
          <b>{section.title}</b> <span>{section.note}</span>
        </div>
        <div className="row wrap heading">
          <h2>{TITLES[qi]}</h2>
          <span>{questionMax(qi)} درجة</span>
          <div className="row wrap" role="tablist" aria-label="فروع السؤال">
            الفروع
            {q.branches.map((br, n) => (
              <button role="tab" aria-selected={bi === n} key={n} onClick={() => go(qi, n)} className={bi === n ? "active" : answered(br, qi, n, w) ? "filled" : ""}>
                {qi < 2 ? n + 1 : `الطلب ${n + 1}`}
                {answered(br, qi, n, w) && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>

        <div className={`examgrid ${hasFig ? "wide" : ""}`} key={`${qi}-${bi}`}>
          <div className="prompt">
            <p className="intro">
              <T s={q.intro} />
            </p>
            <h3>
              {bi + 1}) <T s={b.q} /> <small>({marksOf(qi, bi)} درجة)</small>
            </h3>
            {q.fig && <Figure fig={q.fig} />}
            {q.fig && <DataTable fig={q.fig} values={dataValues} />}
            {b.choices && (
              <div className="choices">
                {b.choices.map((v, j) => (
                  <button key={j} onClick={() => edit(key(qi, bi, 0), w[key(qi, bi, 0)] === String(j) ? "" : String(j))} className={w[key(qi, bi, 0)] === String(j) ? "filled" : ""}>
                    <span>{AB[j]}</span>
                    <b>
                      <T s={v} />
                    </b>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Workspace
            key={`${qi}-${bi}`}
            branch={b}
            get={(j) => w[j === "draft" ? `${qi}-${bi}-draft` : key(qi, bi, j)] || ""}
            set={(j, v) => edit(j === "draft" ? `${qi}-${bi}-draft` : key(qi, bi, j), v)}
          />
        </div>

        <div className="bottom row wrap">
          <button disabled={qi === 0 && bi === 0} onClick={prev}>
            <ArrowRight /> السابق
          </button>
          {!(qi === 8 && bi === q.branches.length - 1) && (
            <button className="active" onClick={next}>
              التالي <ArrowLeft />
            </button>
          )}
          <small>
            أُجيب عن {all.filter(Boolean).length} من {all.length} فرعًا
          </small>
          {confirm ? (
            <span className="row wrap confirm">
              هل تريد التسليم نهائياً؟
              <button className="submit" onClick={submit}>
                نعم، سلّم
              </button>
              <button onClick={() => setConfirm(false)}>متابعة الحل</button>
            </span>
          ) : (
            <button className="submit" onClick={() => setConfirm(true)}>
              تسليم الاختبار
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function download(model: Model, a: Attempt) {
  const lines = [`الرياضيات — النموذج ${model.id} — ${a.name}`, `${totalScore(model, a.w)} / 600`];
  model.questions.forEach((_, q) => lines.push(`${TITLES[q]}: ${questionScore(model, q, a.w)} / ${questionMax(q)}`));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/plain;charset=utf-8" }));
  const el = document.createElement("a");
  el.href = url;
  el.download = `result-model-${model.id}.txt`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  URL.revokeObjectURL(url);
}

/** نتيجة الطالب: درجات فقط دون الحلول (الحلول في منطقة المعلم) */
export function Result({ model, attempt, again }: { model: Model; attempt: Attempt; again: () => void }) {
  const mark = totalScore(model, attempt.w);
  return (
    <>
      <section className="box summary">
        <h1>نتيجة الاختبار — {attempt.name}</h1>
        <h2 dir="ltr">
          <M s={`${mark}\\,/\\,600\\;=\\;${Math.round(mark / 6)}\\%`} />
        </h2>
        <p className="cheer">{mark >= 540 ? "🏆 أداء مذهل! أنت نجم الرياضيات." : mark >= 420 ? "🌟 عمل رائع، اقتربت من القمة." : mark >= 300 ? "💪 بداية جيدة، راجع مختبر الإثراء." : "🌱 كل خطأ خطوة للتعلّم، جرّب مرة أخرى."}</p>
        <p>
          يُحتسب أفضل خمسة فروع من السؤال الأول، وأفضل ثلاثة من الثاني، وأفضل مسألتين من الثلاث. التصحيح الآلي للتعليلات يعتمد على كلمات مفتاحية ويمكن للمعلّم مراجعته. الحلول الكاملة في منطقة المعلّم.
        </p>
        <div className="row wrap screen">
          <button className="active" onClick={() => download(model, attempt)}>
            <Download size={18} /> تنزيل تقرير TXT
          </button>
          <button onClick={() => print()}>
            <Printer size={18} /> طباعة
          </button>
          <button onClick={again}>
            <RotateCcw size={18} /> محاولة جديدة
          </button>
        </div>
      </section>
      <section className="box review">
        <h2>تفصيل الدرجات</h2>
        {TITLES.map((t, q) => (
          <div key={q} className="score-row">
            <b>{t}</b>
            <div className="meter">
              <i style={{ width: `${(100 * questionScore(model, q, attempt.w)) / questionMax(q)}%` }} />
            </div>
            <bdi dir="ltr">
              {questionScore(model, q, attempt.w)} / {questionMax(q)}
            </bdi>
          </div>
        ))}
      </section>
    </>
  );
}

/** عرض ورقة كاملة: مع الحلول (للمعلم) أو دونها */
export function BranchAnswer({ model, qi, bi }: { model: Model; qi: number; bi: number }) {
  const b = model.questions[qi].branches[bi];
  return (
    <div className="answer">
      {b.choices ? (
        <p>
          <b>الإجابة الصحيحة: </b>
          <span className="chip">
            {AB[b.correct!]} ) <T s={b.choices[b.correct!]} />
          </span>
        </p>
      ) : (
        b.fields!.map((f, j) => (
          <div key={j}>
            <b>{f.label || "الإجابة"}: </b>
            {f.fig ? (
              <div className="model-fig">
                <Interactive act={f.fig} value={f.a.split("|")[0]} />
              </div>
            ) : (
              <span className="chip">
                {f.k === "text" ? f.a.split("|")[0] : <M s={toTex(f.a.split("|")[0])} />}
              </span>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export function answerText(model: Model, qi: number, bi: number, w: Work): string {
  const b = model.questions[qi].branches[bi];
  if (b.choices) return w[key(qi, bi, 0)] !== undefined && w[key(qi, bi, 0)] !== "" ? AB[Number(w[key(qi, bi, 0)])] : "—";
  return b.fields!.map((_, j) => w[key(qi, bi, j)] || "—").join("  ؛  ");
}
