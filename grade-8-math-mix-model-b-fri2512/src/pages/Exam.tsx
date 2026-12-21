// شاشة أداء الاختبار — تخطيط المصدر نفسه (بطاقة التنقل بالتبويبات والأرقام + بطاقة السؤال + المحرّر).
import { ArrowLeft, ArrowRight, Check, Info } from "lucide-react";
import { Editor } from "../components/Editor";
import { Prompt } from "../components/Prompt";
import { itemMarks, items, lessonMax, partId, titles, type Item } from "../data/content";
import { answeredCount, type Answers } from "../lib/grade";

export const label = (item: Item) =>
  `${titles[item.main]} · ${item.n - items.findIndex((x) => x.main === item.main)}`;

export const answerText = (item: Item, answers: Answers, j: number) => answers[partId(item.n, j)] ?? "";

export function Exam({
  name,
  answers,
  idx,
  busy,
  onAnswer,
  onGo,
  onSubmit,
}: {
  name: string;
  answers: Answers;
  idx: number;
  busy: boolean;
  onAnswer: (item: Item, value: string[]) => void;
  onGo: (i: number) => void;
  onSubmit: () => void;
}) {
  const item = items[idx]!;
  const done = items.map((it) => it.fields.every((_, j) => (answers[partId(it.n, j)] ?? "").trim()));
  const complete = done.every(Boolean);
  const answered = answeredCount(answers);
  const perMain = [0, 1, 2].map((m) => items.filter((it) => it.main === m));
  const inMain = perMain[item.main] ?? [];

  return (
    <main className="container">
      <fieldset disabled={busy}>
        <section className="panel">
          <div className="between">
            <strong>{name}</strong>
            <small>
              تمت الإجابة عن {answered} من {items.length} فرعاً
            </small>
          </div>
          <div className="tabs">
            {titles.map((t, m) => (
              <button
                key={t}
                type="button"
                className={item.main === m ? "active" : ""}
                onClick={() => onGo(items.findIndex((x) => x.main === m))}
              >
                {t}
                <small>
                  {(perMain[m] ?? []).filter((it) => it.fields.every((_, j) => (answers[partId(it.n, j)] ?? "").trim())).length}{" "}
                  من {perMain[m]?.length} · {lessonMax(m as 0 | 1 | 2)} درجة
                </small>
              </button>
            ))}
          </div>
          <nav>
            {inMain.map((it) => {
              const i = items.indexOf(it);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onGo(i)}
                  className={`${done[i] ? "done" : it.fields.some((_, j) => answers[partId(it.n, j)]) ? "partial" : ""} ${i === idx ? "here" : ""}`}
                  aria-label={`الفرع ${label(it).split(" · ")[1]}`}
                  aria-pressed={i === idx}
                >
                  {it.n - (inMain[0]?.n ?? 1) + 1}
                  {done[i] && <Check size={13} />}
                </button>
              );
            })}
          </nav>
        </section>

        <section className="panel">
          <div className="between">
            <h2>
              {titles[item.main]} · الفرع {label(item).split(" · ")[1]}
            </h2>
            <strong className="tag">{itemMarks(item)} درجة</strong>
          </div>
          <Prompt item={item} />
          <Editor
            key={item.n}
            item={item}
            idx={idx}
            value={item.fields.map((_, j) => answers[partId(item.n, j)] ?? "")}
            onChange={(v) => onAnswer(item, v)}
          />
          <div className="between actions">
            {idx > 0 ? (
              <button type="button" onClick={() => onGo(idx - 1)}>
                <ArrowRight />
                السابق
              </button>
            ) : (
              <span />
            )}
            {idx < items.length - 1 ? (
              <button type="button" className="primary" onClick={() => onGo(idx + 1)}>
                التالي
                <ArrowLeft />
              </button>
            ) : (
              <button type="button" className="primary" disabled={!complete} onClick={onSubmit}>
                تسليم الاختبار
              </button>
            )}
          </div>
          {idx === items.length - 1 && !complete && (
            <button type="button" onClick={() => onGo(done.findIndex((d) => !d))}>
              أكمل الفروع الإلزامية المتبقية ({done.filter((d) => !d).length})<ArrowLeft />
            </button>
          )}
        </section>
        <div className="notice">
          <Info />
          تُحفظ إجاباتك تلقائياً على هذا الجهاز
        </div>
      </fieldset>
    </main>
  );
}
