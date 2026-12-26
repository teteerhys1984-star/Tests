import { Download, Printer, CheckCircle2, XCircle, MinusCircle, CircleDot } from "lucide-react";
import { branches, LABELS, questions, qTitle, qTotal, TOTAL } from "./exam";
import {
  gradeAll,
  keyLines,
  LET,
  num,
  rubricLines,
  studentLines,
  type BranchResult,
} from "./exam/grade";
import { lessonOf } from "./exam/lessons";
import type { Answers, Branch, Question } from "./exam/types";
import { Lines, Text } from "./Tools";

export interface Attempt {
  name: string;
  answers: Answers;
}

export function summarize(a: Attempt) {
  const results = gradeAll(branches, a.answers);
  const byId: Record<string, BranchResult> = {};
  results.forEach((r) => (byId[r.id] = r));
  const score = results.reduce((t, r) => t + r.score, 0);
  const right = results.filter((r) => r.status === "full").length;
  const none = results.filter((r) => r.status === "none").length;
  const qScore = (q: Question) => q.branches.reduce((t, b) => t + byId[b.id].score, 0);
  const qFull = questions.filter((q) => qScore(q) >= qTotal(q) - 1e-9).length;
  const qNone = questions.filter((q) => q.branches.every((b) => byId[b.id].status === "none")).length;
  return { results, byId, score, right, none, wrong: 60 - right - none, qScore, qFull, qNone };
}

const plain = (s: string) => s.replace(/\|/g, "");
const sc = (x: number) => num(x);

export function srcText(b: Branch) {
  return b.src
    .map((s) => {
      const l = lessonOf(s.l);
      const pg = s.pg.length ? `ص ${s.pg.join("، ")}` : "تمارين الوحدة (دون ترقيم صفحات)";
      return `الوحدة ${l.unit} • الدرس ${l.num}: ${l.title} • ${pg} • ${l.file} • ${plain(s.ref)}`;
    })
    .join("\n");
}

export function downloadReport(a: Attempt) {
  const m = summarize(a);
  const out: string[] = [];
  out.push(`اختبار الجبر - الصف الثامن`);
  out.push(`اسم الطالب: ${a.name}`);
  out.push(`الدرجة النهائية: ${sc(m.score)} / 100  •  النسبة المئوية: ${Math.round(m.score)}%`);
  out.push(
    `الأسئلة — كاملة: ${m.qFull} • غير كاملة: ${20 - m.qFull - m.qNone} • بلا إجابة: ${m.qNone}`,
  );
  out.push(
    `الفروع — صحيحة: ${m.right} • غير صحيحة أو جزئية: ${m.wrong} • بلا إجابة: ${m.none}`,
  );
  questions.forEach((q) => {
    out.push("\n" + "=".repeat(48));
    out.push(`${qTitle(q.n)}   (${sc(m.qScore(q))} / ${sc(qTotal(q))})`);
    out.push(plain(q.stem));
    q.branches.forEach((b, i) => {
      const r = m.byId[b.id];
      out.push("\n" + `(${LABELS[i]}) [${sc(r.score)} / ${sc(b.marks)}] ${plain(b.prompt)}`);
      out.push("إجابة الطالب:");
      studentLines(b, a.answers[b.id]).forEach((l) => out.push("   " + plain(l)));
      out.push("الإجابة الصحيحة:");
      keyLines(b).forEach((l) => out.push("   " + plain(l)));
      out.push("الشرح: " + plain(b.sol));
      out.push(
        "توزيع الدرجة: " +
          r.parts.map((p) => `${sc(p.earned)}/${sc(p.max)}`).join("  |  "),
      );
    });
  });
  const blob = new Blob(["\ufeff" + out.join("\n")], { type: "text/plain;charset=utf-8" });
  const el = document.createElement("a");
  el.href = URL.createObjectURL(blob);
  el.download = `${a.name.replace(/[^\p{L}\d _-]/gu, "_").trim() || "طالب"}-الجبر-الصف-الثامن.txt`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(el.href), 1500);
}

function StatusIcon({ s }: { s: BranchResult["status"] }) {
  return s === "full" ? (
    <CheckCircle2 size={19} />
  ) : s === "partial" ? (
    <CircleDot size={19} />
  ) : s === "zero" ? (
    <XCircle size={19} />
  ) : (
    <MinusCircle size={19} />
  );
}
const STATUS_TXT = { full: "صحيحة", partial: "جزئية", zero: "غير صحيحة", none: "بلا إجابة" };

export function BranchKey({ b, teacher }: { b: Branch; teacher?: boolean }) {
  return (
    <>
      <div className="good">
        <b>الإجابة الصحيحة:</b>
        {keyLines(b).map((l, i) => (
          <div key={i} className="ln">
            <Text s={l} />
          </div>
        ))}
      </div>
      <div className="expl">
        <b>الشرح والحل: </b>
        <Text s={b.sol} />
      </div>
      {teacher && (
        <>
          <div className="rubric">
            <b>معايير التصحيح والدرجات الجزئية ({sc(b.marks)} درجة):</b>
            <ul>
              {rubricLines(b).map((l, i) => (
                <li key={i}>
                  <Text s={l} />
                </li>
              ))}
            </ul>
          </div>
          <div className="srcs">
            <b>المرجع في المنهج:</b>
            {srcText(b)
              .split("\n")
              .map((l, i) => (
                <div key={i}>{l}</div>
              ))}
          </div>
        </>
      )}
    </>
  );
}

export function Result({ a, teacher = false }: { a: Attempt; teacher?: boolean }) {
  const m = summarize(a);
  return (
    <>
      <section className="box summary">
        <h2>نتيجة الاختبار • {a.name}</h2>
        <h1 dir="ltr" className="big">
          {sc(m.score)} / 100 · {Math.round(m.score)}%
        </h1>
        <div className="stats">
          <div className="stat ok">
            <b>{m.right}</b>
            <span>فروع صحيحة</span>
          </div>
          <div className="stat mid">
            <b>{m.wrong}</b>
            <span>غير صحيحة أو جزئية</span>
          </div>
          <div className="stat no">
            <b>{m.none}</b>
            <span>بلا إجابة</span>
          </div>
        </div>
        <p>
          الأسئلة — كاملة: {m.qFull} • غير كاملة: {20 - m.qFull - m.qNone} • بلا إجابة: {m.qNone}
        </p>
        <div className="row center noprint">
          <button className="primary" onClick={() => downloadReport(a)}>
            <Download />
            تحميل التقرير TXT
          </button>
          <button onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
        </div>
      </section>
      {questions.map((q) => (
        <section className="box qres" key={q.n}>
          <div className="between">
            <h2>{qTitle(q.n)}</h2>
            <b dir="ltr" className="qscore">
              {sc(m.qScore(q))} / {sc(qTotal(q))}
            </b>
          </div>
          <h3 className="stem">
            <Lines s={q.stem} />
          </h3>
          {q.branches.map((b, i) => {
            const r = m.byId[b.id];
            return (
              <article className={"bres " + r.status} key={b.id}>
                <div className="between">
                  <h3>
                    <span className="bl">({LABELS[i]})</span> <Text s={b.prompt} />
                  </h3>
                  <b dir="ltr" className={"bscore " + r.status}>
                    <StatusIcon s={r.status} />
                    {sc(r.score)} / {sc(b.marks)}
                  </b>
                </div>
                <div className={"submitted"}>
                  <b>إجابتك ({STATUS_TXT[r.status]}):</b>
                  {studentLines(b, a.answers[b.id]).map((l, k) => (
                    <div key={k} className="ln">
                      <Text s={l} />
                    </div>
                  ))}
                </div>
                <BranchKey b={b} teacher={teacher} />
                <div className="parts">
                  <b>توزيع الدرجة الجزئية:</b>
                  {r.parts.map((p, k) => (
                    <div className="part-row" key={k}>
                      <span>
                        <Text s={p.d} />
                      </span>
                      <b dir="ltr" className={p.earned >= p.max - 1e-9 ? "g" : p.earned > 0 ? "y" : "r"}>
                        {sc(p.earned)} / {sc(p.max)}
                      </b>
                    </div>
                  ))}
                  <small>درجة الفرع تُقرَّب إلى أقرب ربع درجة.</small>
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}

export { TOTAL, LET };
