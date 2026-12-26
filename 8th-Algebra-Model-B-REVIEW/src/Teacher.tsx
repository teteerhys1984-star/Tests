import { useState } from "react";
import { Printer, Trash2 } from "lucide-react";
import { blueprint, branches, branchLabel, LABELS, questions, qTitle, qTotal, TOTAL } from "./exam";
import { LET, num } from "./exam/grade";
import type { Branch } from "./exam/types";
import { BranchKey, Result, type Attempt } from "./Results";
import { summarize } from "./report";
import { Lines, Text } from "./Tools";

const KIND: Record<string, string> = {
  mcq: "اختيار من متعدد",
  multi: "اختيار متعدد الإجابات",
  tfs: "صح / خطأ لعدة جمل",
  tfj: "حكم مع تعليل",
  blanks: "إكمال / إدخال رياضي",
  match: "مطابقة",
  order: "ترتيب خطوات",
};

export function Options({ b }: { b: Branch }) {
  const s = b.spec;
  if (s.k === "mcq" || s.k === "multi")
    return (
      <div className="optbox">
        {s.opts.map((o, k) => (
          <span className="opt" key={k}>
            <b dir="ltr">{LET[k]}</b> <Text s={o} />
          </span>
        ))}
      </div>
    );
  if (s.k === "tfs")
    return (
      <ol className="plainlist">
        {s.items.map((it, k) => (
          <li key={k}>
            <Text s={it.t} />
          </li>
        ))}
      </ol>
    );
  if (s.k === "tfj")
    return (
      <>
        <div className="statement">
          <Text s={s.t} />
        </div>
        <div className="optbox">
          {s.reasons.map((o, k) => (
            <span className="opt" key={k}>
              <b dir="ltr">{LET[k]}</b> <Text s={o} />
            </span>
          ))}
        </div>
      </>
    );
  if (s.k === "match")
    return (
      <div className="two">
        <ol className="plainlist">
          {s.left.map((l, k) => (
            <li key={k}>
              <Text s={l} />
            </li>
          ))}
        </ol>
        <div className="optbox">
          {s.right.map((o, k) => (
            <span className="opt" key={k}>
              <b dir="ltr">{LET[k]}</b> <Text s={o} />
            </span>
          ))}
        </div>
      </div>
    );
  if (s.k === "order")
    return (
      <ol className="plainlist">
        {s.items.map((l, k) => (
          <li key={k}>
            <Text s={l} />
          </li>
        ))}
      </ol>
    );
  return (
    <div className="optbox">
      {s.fields.map((f, k) => (
        <span className="opt" key={k}>
          <Text s={f.label} /> ………
        </span>
      ))}
    </div>
  );
}

function KeyTab() {
  return (
    <>
      {questions.map((q) => (
        <section className="box" key={q.n}>
          <div className="between">
            <h2>{qTitle(q.n)}</h2>
            <b dir="ltr">{num(qTotal(q))}</b>
          </div>
          <h3 className="stem">
            <Lines s={q.stem} />
          </h3>
          {q.branches.map((b, i) => (
            <article className="bres" key={b.id}>
              <div className="between">
                <h3>
                  <span className="bl">({LABELS[i]})</span> <Text s={b.prompt} />
                </h3>
                <b dir="ltr">{num(b.marks)}</b>
              </div>
              <small className="kind">{KIND[b.spec.k]}</small>
              <Options b={b} />
              <BranchKey b={b} teacher />
            </article>
          ))}
        </section>
      ))}
    </>
  );
}

function BlueprintTab() {
  const bp = blueprint();
  const kinds: Record<string, number> = {};
  branches.forEach((b) => (kinds[b.spec.k] = (kinds[b.spec.k] || 0) + 1));
  return (
    <>
      <section className="box">
        <h2>مخطط تغطية المنهج</h2>
        <p>
          المرجع الحصري: مستودع Interactive-Algebra-Grade8 — الوحدة 1 كاملة، الوحدة 2 كاملة، والوحدة 3 الدروس 1 و 2 و 3 فقط.
          لا يتضمن الاختبار الدروس 4–6 من الوحدة 3 ولا الوحدة 4. الأسئلة أصلية، ودروس التمارين (الوحدة 1 الدرس 4، الوحدة 2 الدرس 5) استُعملت لفهم أنماط المهارات فقط.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th className="nw">الوحدة</th>
                <th>الدرس</th>
                <th>الملف / الصفحات</th>
                <th>المهارات المقيَّمة</th>
                <th>فروع أساسية</th>
                <th>الدرجات</th>
                <th>الفروع (أساسي)</th>
                <th>كل الفروع المرتبطة</th>
              </tr>
            </thead>
            <tbody>
              {bp.map((r) => (
                <tr key={r.lesson.id}>
                  <td>{r.lesson.unit}</td>
                  <td>
                    {r.lesson.num}. {r.lesson.title}
                  </td>
                  <td dir="ltr" className="small">
                    {r.lesson.file}
                    <br />
                    {r.lesson.pages.length ? `p. ${r.lesson.pages[0]}–${r.lesson.pages[r.lesson.pages.length - 1]}` : "no page numbers"}
                  </td>
                  <td className="small">{r.lesson.skills}</td>
                  <td>{r.primary.length}</td>
                  <td>{num(r.marks)}</td>
                  <td className="small">{r.primary.map(branchLabel).join("، ")}</td>
                  <td className="small">{r.all.map(branchLabel).join("، ")}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4}>المجموع</td>
                <td>{bp.reduce((t, r) => t + r.primary.length, 0)}</td>
                <td>{num(bp.reduce((t, r) => t + r.marks, 0))}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
      <section className="box">
        <h2>مراجعة جودة التصميم</h2>
        <ul className="plainul">
          <li>20 سؤالاً رئيسياً × 3 فروع = 60 فرعاً، والمجموع {num(TOTAL)} درجة.</li>
          <li>
            أنماط الإجابة:{" "}
            {Object.entries(kinds)
              .map(([k, v]) => `${KIND[k]} (${v})`)
              .join(" • ")}
          </li>
          <li>الأسئلة موزّعة بالتناوب بين الوحدات الثلاث، دون ترتيب بحسب الدروس أو الصفحات.</li>
          <li>ثبتت قراءة المواضع التي تحمل ملاحظات مصدر (verifyNote) قبل استعمالها؛ وتُجنّبت البنود غير المحسومة.</li>
        </ul>
      </section>
    </>
  );
}

function ScoresTab() {
  return (
    <section className="box">
      <h2>توزيع الدرجات (من 100)</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>السؤال</th>
              <th>الفرع (أ)</th>
              <th>الفرع (ب)</th>
              <th>الفرع (ج)</th>
              <th>المجموع</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((q) => (
              <tr key={q.n}>
                <td>{qTitle(q.n)}</td>
                {q.branches.map((b) => (
                  <td key={b.id} dir="ltr">
                    {num(b.marks)}
                  </td>
                ))}
                <td dir="ltr">
                  <b>{num(qTotal(q))}</b>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4}>المجموع الكلي</td>
              <td dir="ltr">
                <b>{num(TOTAL)}</b>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p>
        قاعدة الدرجات الجزئية العامة: القيمة الصحيحة بغير الصيغة المطلوبة (غير مبسّطة، غير معيارية…) تنال نصف درجة الحقل؛ كل حقل أو جملة أو مطابقة تُصحَّح باستقلال؛
        وتُقرَّب درجة الفرع إلى أقرب ربع درجة.
      </p>
    </section>
  );
}

function PaperTab() {
  return (
    <>
      <section className="box summary">
        <h2>نسخة الاختبار للطباعة (دون إجابات)</h2>
        <div className="row center noprint">
          <button className="primary" onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
        </div>
      </section>
      {questions.map((q) => (
        <section className="box" key={q.n}>
          <div className="between">
            <h2>{qTitle(q.n)}</h2>
            <b dir="ltr">{num(qTotal(q))}</b>
          </div>
          <h3 className="stem">
            <Lines s={q.stem} />
          </h3>
          {q.branches.map((b, i) => (
            <article className="bres" key={b.id}>
              <div className="between">
                <h3>
                  <span className="bl">({LABELS[i]})</span> <Text s={b.prompt} />
                </h3>
                <b dir="ltr">{num(b.marks)}</b>
              </div>
              <Options b={b} />
              <div style={{ height: 40 }} />
            </article>
          ))}
        </section>
      ))}
    </>
  );
}

export function TeacherArea({
  list,
  setList,
}: {
  list: Attempt[];
  setList: (l: Attempt[]) => void;
}) {
  const [tab, setTab] = useState("key");
  const [sel, setSel] = useState(0);
  const tabs: [string, string][] = [
    ["key", "مفتاح الإجابة والحلول"],
    ["bp", "مخطط التغطية"],
    ["scores", "توزيع الدرجات"],
    ["att", `محاولات الطلاب (${list.length})`],
    ["paper", "نسخة الطباعة"],
  ];
  const cur = list[Math.min(sel, list.length - 1)];
  return (
    <>
      <section className="box tools noprint">
        <h2>منطقة المعلّم</h2>
        <div className="row">
          {tabs.map(([k, l]) => (
            <button key={k} className={tab === k ? "selected" : ""} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
        </div>
      </section>
      {tab === "key" && <KeyTab />}
      {tab === "bp" && <BlueprintTab />}
      {tab === "scores" && <ScoresTab />}
      {tab === "paper" && <PaperTab />}
      {tab === "att" && (
        <>
          <section className="box">
            <h2>نتائج الطلاب</h2>
            {list.length === 0 ? (
              <p>لا توجد محاولات مسلَّمة بعد.</p>
            ) : (
              <>
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>اسم الطالب</th>
                        <th>الدرجة</th>
                        <th>النسبة</th>
                        <th className="noprint">إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((t, k) => {
                        const m = summarize(t);
                        return (
                          <tr key={k} className={k === sel ? "cur" : ""}>
                            <td>{k + 1}</td>
                            <td>{t.name}</td>
                            <td dir="ltr">{num(m.score)} / 100</td>
                            <td dir="ltr">{Math.round(m.score)}%</td>
                            <td className="noprint">
                              <div className="row">
                                <button onClick={() => setSel(k)}>عرض التفاصيل</button>
                                <button
                                  aria-label="حذف المحاولة"
                                  onClick={() => {
                                    setList(list.filter((_, j) => j !== k));
                                    setSel(0);
                                  }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
          {cur && <Result a={cur} teacher />}
        </>
      )}
    </>
  );
}
