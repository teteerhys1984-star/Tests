import { Download, Printer, CheckCircle2, XCircle, MinusCircle, CircleDot, CloudCheck, WifiOff } from "lucide-react";
import { LABELS, questions, qTitle, qTotal, TOTAL } from "./exam";
import {
  keyLines,
  LET,
  num,
  rubricLines,
  studentLines,
  type BranchResult,
} from "./exam/grade";
import type { Answers, Branch } from "./exam/types";
import { downloadReport, plainText, srcText, summarize } from "./report";
import type { SendStatus } from "./submit";
import { Lines, Text } from "./Tools";

export interface Attempt {
  name: string;
  answers: Answers;
}

/** معلومات إرسال المحاولة (تحفظ لإعادة الإرسال اليدوي بنفس attemptId). */
export interface Submission {
  attemptId: string;
  startedAt: string;
  submittedAt: string;
}

const sc = (x: number) => num(x);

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

function SendBanner({
  status,
  onResend,
}: {
  status: SendStatus;
  onResend?: () => void;
}) {
  if (status === "idle") return null;
  if (status === "sending")
    return (
      <section className="box send sending noprint">
        <CloudCheck size={20} />
        <span>جارٍ إرسال النتيجة إلى المعلّم…</span>
      </section>
    );
  if (status === "success")
    return (
      <section className="box send ok noprint">
        <CheckCircle2 size={20} />
        <span>تم إرسال النتيجة إلى المعلّم بنجاح.</span>
      </section>
    );
  return (
    <section className="box send fail noprint">
      <WifiOff size={20} />
      <span>لم يتمكن الإرسال؛ تُحفظ النتيجة ويمكن إعادة المحاولة.</span>
      {onResend && (
        <button className="primary" onClick={onResend}>
          إعادة الإرسال
        </button>
      )}
    </section>
  );
}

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

export function Result({
  a,
  teacher = false,
  submission,
  sendStatus = "idle",
  onResend,
}: {
  a: Attempt;
  teacher?: boolean;
  submission?: Submission | null;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const m = summarize(a);
  return (
    <>
      {!teacher && submission && (
        <SendBanner status={sendStatus} onResend={onResend} />
      )}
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

export { TOTAL, LET, plainText };
