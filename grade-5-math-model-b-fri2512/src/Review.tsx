import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { qs, total, branch, groups, titles, intro } from "./exam";
import { rubric, score, type Attempt } from "./grade";
import { Figure, Value, Text } from "./Figures";
import { Table, labels } from "./Editor";
import { buildReportText } from "./lib/report";
import type { SendStatus } from "./lib/submit";
export default function Review({
  attempt,
  teacher = false,
  adjust,
  sendStatus,
  onResend,
}: {
  attempt?: Attempt;
  teacher?: boolean;
  adjust?: (n: number, p: number[]) => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const [blank, set] = useState(false);
  const a = attempt?.answers;
  const marks = qs.map((_, i) =>
      a ? score(i, a[i], attempt?.review?.[i]) : 0,
    ),
    sum = marks.reduce((x, y) => x + y, 0),
    right = qs.filter((q, i) => marks[i] === q.m).length,
    empty =
      a?.filter((w) => !Object.values(w).some((s) => s.trim())).length || 0;
  const summary = `صحيحة: ${right}   •   غير صحيحة أو جزئية: ${29 - right - empty}   •   دون إجابة: ${empty}`;
  function download() {
    if (!a) return;
    const text = buildReportText(attempt!);
    const url = URL.createObjectURL(
        new Blob([text], { type: "text/plain;charset=utf-8" }),
      ),
      link = document.createElement("a");
    link.href = url;
    link.download = `نتيجة-${attempt?.name}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="review">
      <section className="card">
        <h2>
          {a
            ? "نتيجة الاختبار — " + attempt.name
            : "اختبار الرياضيات — الصف الخامس"}
        </h2>
        {a ? (
          <>
            <h1 dir="ltr">
              {sum} / 100 · {sum}%
            </h1>
            <p>{summary}</p>
            <small>الإحصاء حسب الفروع الـ29</small>
          </>
        ) : (
          <p>جميع الأسئلة إلزامية • مجموع الدرجات: 100</p>
        )}
        <div className="row noPrint flex-wrap mt-4">
          {a ? (
            <button className="active" onClick={download}>
              <Download /> تنزيل التقرير TXT
            </button>
          ) : (
            <button onClick={() => set(!blank)}>
              {blank ? "إظهار سلّم التصحيح" : "نسخة بلا حلول"}
            </button>
          )}
          <button onClick={() => window.print()}>
            <Printer /> طباعة
          </button>
        </div>
        {a && sendStatus && sendStatus !== "idle" && (
          <p className="send-status" role="status">
            {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
            {sendStatus === "success" && "تم إرسال النتيجة إلى المعلّم بنجاح."}
            {sendStatus === "failed" &&
              "تعذّر إرسال النتيجة إلى المعلّم. ستتم إعادة المحاولة تلقائياً عند فتح الاختبار."}
            {sendStatus === "failed" && onResend && (
              <button onClick={onResend}>إعادة إرسال النتيجة</button>
            )}
          </p>
        )}
      </section>
      {titles.map((t, g) => (
        <section className="card" key={t}>
          <h2>
            السؤال {t} ·{" "}
            {a
              ? marks
                  .slice(groups[g], groups[g + 1])
                  .reduce((x, y) => x + y, 0) + " من "
              : ""}
            {total(g)} درجة
          </h2>
          {teacher && !blank && (
            <small>
              {g < 6 ? "الصفحة 1 • الصورتان 1 و3" : "الصفحة 2 • الصورتان 2 و4"}
            </small>
          )}
          <p>
            <Text s={intro[g]} />
          </p>
          <Figure g={g} answers={a} />
          {qs.slice(groups[g], groups[g + 1]).map((q, j) => {
            const i = groups[g] + j,
              w = a?.[i] || {};
            return (
              <article key={i}>
                <b>
                  {branch(i)}. <Text s={q.t} />
                </b>{" "}
                <small>
                  ({a ? marks[i] + " من " : ""}
                  {q.m} درجة)
                </small>
                {q.options && (
                  <p>
                    {q.options.map((x) => (
                      <span key={x} className="ms-4">
                        <Value s={x} />
                      </span>
                    ))}
                  </p>
                )}
                {i === 18 && <Table w={w} />}
                {!blank && (
                  <>
                    {a && (
                      <div className="submitted">
                        عمل الطالب:{" "}
                        {!Object.values(w).some(Boolean) && "دون إجابة"}
                        {Object.entries(w).map(([k, v]) => (
                          <div key={k}>
                            {labels[k] || k}: <Value s={v} />
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="solution">
                      الإجابة: <Value s={q.key} />
                      <p>
                        <Text s={q.why} />
                      </p>
                    </div>
                    <small>
                      {rubric(i, w, attempt?.review?.[i]).map((p, k, ps) => (
                        <span key={p.label} className="me-5">
                          {p.label}: {a ? p.score + " من " : ""}
                          {p.m}
                          {teacher && a && adjust && (
                            <select
                              aria-label={"تعديل درجة " + p.label}
                              className="noPrint border rounded-lg mx-2 p-1"
                              value={p.score}
                              onChange={(e) =>
                                adjust(
                                  i,
                                  ps.map((b, n) =>
                                    k === n ? Number(e.target.value) : b.score,
                                  ),
                                )
                              }
                            >
                              {Array.from({ length: p.m + 1 }, (_, v) => (
                                <option key={v}>{v}</option>
                              ))}
                            </select>
                          )}
                        </span>
                      ))}
                    </small>
                  </>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
