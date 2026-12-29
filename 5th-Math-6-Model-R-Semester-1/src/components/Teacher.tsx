import { Printer, Trash2 } from "lucide-react";
import { useState } from "react";
import { marksOf, models, questionMax, SHORT, TITLES } from "../data/models";
import { branchScore, questionScore, totalScore, type Attempt } from "../grade";
import { BranchAnswer, PaperHeader, answerText } from "./Exam";
import type { Act } from "../data/types";
import { DataTable, Figure, Interactive } from "./Figures";
import { T } from "./Math";

export function Teacher({
  records,
  save,
}: {
  records: Record<string, Attempt[]>;
  save: (model: string, list: Attempt[]) => void;
}) {
  const [mi, setM] = useState(0);
  const [tab, setTab] = useState<"key" | "attempts" | "paper">("key");
  const [qi, setQ] = useState(0);
  const [bi, setB] = useState(0);
  const [sel, setSel] = useState(0);
  const model = models[mi];
  const q = model.questions[qi];
  const b = q.branches[Math.min(bi, q.branches.length - 1)];
  const list = records[model.id] || [];
  const att = list[sel];

  return (
    <div style={model.vars as React.CSSProperties} className="teacher">
      <section className="box screen">
        <h2>🔐 منطقة المعلّم</h2>
        <div className="row wrap" role="tablist">
          {models.map((m, i) => (
            <button
              key={m.id}
              className={mi === i ? "model-tab on" : "model-tab"}
              style={m.vars as React.CSSProperties}
              onClick={() => {
                setM(i);
                setSel(0);
              }}
            >
              النموذج {m.id}
            </button>
          ))}
        </div>
        <div className="row wrap subtabs">
          {(
            [
              ["key", "الحلول وسلّم التصحيح"],
              ["attempts", `محاولات الطلاب (${list.length})`],
              ["paper", "ورقة الاختبار للطباعة"],
            ] as const
          ).map(([k, t]) => (
            <button key={k} className={tab === k ? "active" : ""} onClick={() => setTab(k)}>
              {t}
            </button>
          ))}
          <button onClick={() => print()}>
            <Printer size={17} /> طباعة
          </button>
        </div>
      </section>

      {tab === "key" && (
        <>
          <div className="box nav screen">
            <div className="row wrap">
              <b>الأسئلة</b>
              {SHORT.map((s, n) => (
                <button
                  key={s}
                  title={TITLES[n]}
                  className={qi === n ? "active" : ""}
                  onClick={() => {
                    setQ(n);
                    setB(0);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <section className="box review">
            <div className="row wrap heading">
              <h2>{TITLES[qi]}</h2>
              <span>{questionMax(qi)} درجة</span>
              <div className="row wrap">
                {q.branches.map((_, n) => (
                  <button key={n} className={b === q.branches[n] ? "active" : ""} onClick={() => setB(n)}>
                    {n + 1}
                  </button>
                ))}
              </div>
            </div>
            <p>
              <T s={q.intro} />
            </p>
            {q.fig && <Figure fig={q.fig} />}
            {q.fig && <DataTable fig={q.fig} values={qi === 6 ? model.questions[6].branches[0].fields!.map((f) => f.a.split("|")[0]) : []} />}
            {(() => {
              const n = q.branches.indexOf(b);
              return (
                <article>
                  <h3>
                    {n + 1}) <T s={b.q} /> <small>({marksOf(qi, n)} درجة)</small>
                  </h3>
                  {b.choices && (
                    <div className="row wrap">
                      {b.choices.map((c, j) => (
                        <span key={j} className={j === b.correct ? "chip" : "chip off"}>
                          <T s={c} />
                        </span>
                      ))}
                    </div>
                  )}
                  <BranchAnswer model={model} qi={qi} bi={n} />
                  <div className="criterion">
                    <b>خطوات الحل:</b>
                    <ol>
                      {b.sol.map((s, k) => (
                        <li key={k}>
                          <T s={s} />
                        </li>
                      ))}
                    </ol>
                  </div>
                  {b.tip && <p className="tip">💡 نصيحة تعليمية: {b.tip}</p>}
                  <p className="scheme">
                    توزيع الدرجة: {b.choices ? "الدرجة كاملة للاختيار الصحيح." : `تُقسم ${marksOf(qi, n)} درجة على ${b.fields!.length} من البنود المطلوبة بالتساوي (مع التقريب).`}
                  </p>
                </article>
              );
            })()}
          </section>
        </>
      )}

      {tab === "attempts" && (
        <section className="box review">
          {!att ? (
            <p>لا توجد محاولات محفوظة لهذا النموذج على هذا الجهاز بعد.</p>
          ) : (
            <>
              <div className="row wrap screen">
                <select value={sel} onChange={(e) => setSel(+e.target.value)}>
                  {list.map((a, j) => (
                    <option key={j} value={j}>
                      {j + 1} · {a.name} — {totalScore(model, a.w)} / 600
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    save(model.id, list.filter((_, j) => j !== sel));
                    setSel(0);
                  }}
                >
                  <Trash2 size={16} /> حذف المحاولة
                </button>
              </div>
              <h2>
                {att.name} — <bdi dir="ltr">{totalScore(model, att.w)} / 600</bdi> <small>{att.date}</small>
              </h2>
              {model.questions.map((question, i) => (
                <article key={i}>
                  <h3>
                    {TITLES[i]} · <bdi dir="ltr">{questionScore(model, i, att.w)} / {questionMax(i)}</bdi>
                  </h3>
                  {question.branches.map((br, j) => (
                    <div key={j} className="criterion">
                      <div>
                        {j + 1}) <T s={br.q} />
                      </div>
                      <div>
                        إجابة الطالب: <bdi>{answerText(model, i, j, att.w)}</bdi>
                      </div>
                      {att.w[`${i}-${j}-draft`] && <pre dir="ltr">{att.w[`${i}-${j}-draft`]}</pre>}
                      <label className="screen">
                        الدرجة: <b>{branchScore(br, i, j, att.w)}</b> من {marksOf(i, j)} — تعديل:{" "}
                        <input
                          type="number"
                          min={0}
                          max={marksOf(i, j)}
                          value={att.w[`review:${i}-${j}`] ?? ""}
                          placeholder="آلي"
                          onChange={(e) => save(model.id, list.map((a, k) => (k === sel ? { ...a, w: { ...a.w, [`review:${i}-${j}`]: e.target.value } } : a)))}
                        />
                      </label>
                    </div>
                  ))}
                </article>
              ))}
            </>
          )}
        </section>
      )}

      {tab === "paper" && (
        <>
          <PaperHeader model={model} />
          {model.questions.map((question, i) => (
            <section key={i} className="box review">
              <h2>
                {TITLES[i]} <small>({questionMax(i)} درجة)</small>
              </h2>
              <p>
                <T s={question.intro} />
              </p>
              {question.fig && <Figure fig={question.fig} />}
              {question.fig && <DataTable fig={question.fig} values={[]} />}
              {question.branches.map((br, j) => (
                <div key={j} className="paper-q">
                  <p>
                    {j + 1}) <T s={br.q.replace(/\s*\((اختر|اضغط)[^)]*\)/, "")} />
                  </p>
                  {br.choices && (
                    <div className="paper-choices">
                      {br.choices.map((c, k) => (
                        <span key={k}>
                          <b>{["أ", "ب", "ج", "د"][k]}</b> <T s={c} />
                        </span>
                      ))}
                    </div>
                  )}
                  {br.fields?.map((f, k) => f.fig && <PaperAct key={k} act={f.fig} />)}
                </div>
              ))}
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function PaperAct({ act }: { act: Act }) {
  return (
    <div className="model-fig">
      <Interactive act={act} value="" />
    </div>
  );
}
