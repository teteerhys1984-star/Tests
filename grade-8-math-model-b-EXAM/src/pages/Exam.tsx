// شاشة أداء الاختبار — بطاقة تنقل + بطاقة سؤال + محرّر الإجابة ولوحة الرموز.
import { ArrowLeft, ArrowRight, Check, Flag } from "lucide-react";
import { Editor } from "../components/Editor";
import { Figure, Text } from "../components/Math";
import { LESSONS, TOTAL_MARKS, groups, items, showsContext, titles, type Item } from "../data/exam";
import { itemMarks } from "../data/keys";
import { answeredCount, fmtMarks, type Answers } from "../lib/grade";

export const label = (item: Item) => `${titles[item.main]} · س${item.n}`;

export function answerText(item: Item, answers: Answers, i: number) {
  if (item.choices) {
    const j = Number.parseInt(answers[`q${item.n}f0`] ?? "", 10);
    return item.choices[j] ?? "—";
  }
  return answers[`q${item.n}f${i}`] ?? "";
}

export function Exam({
  name,
  answers,
  idx,
  onAnswer,
  onGo,
  onReview,
}: {
  name: string;
  answers: Answers;
  idx: number;
  onAnswer: (item: Item, value: string[]) => void;
  onGo: (i: number) => void;
  onReview: () => void;
}) {
  const item = items[idx];
  const done = items.map((it) => it.fields.every((_, j) => (answers[`q${it.n}f${j}`] ?? "").trim()));
  const answered = answeredCount(answers);
  const values = item.fields.map((_, j) => answers[`q${item.n}f${j}`] ?? "");
  const groupText = groups[item.g] ?? "";
  const showIntro = showsContext(item.g, true);

  return (
    <main className="workspace">
      <div className="paper navigation">
        <div className="line">
          <strong>{name}</strong>
          <span>
            أُجيب عن {answered} من {items.length} سؤالاً · المجموع {TOTAL_MARKS} درجة
          </span>
        </div>
        <nav>
          {titles.map((s, j) => (
            <button
              key={s}
              type="button"
              aria-pressed={item.main === j}
              onClick={() => onGo(items.findIndex((x) => x.main === j))}
            >
              {s} · {LESSONS[j].max}
            </button>
          ))}
        </nav>
        <div className="numbers">
          {items.map(
            (it, i) =>
              it.main === item.main && (
                <button
                  key={i}
                  type="button"
                  className={done[i] ? "done" : ""}
                  aria-pressed={idx === i}
                  aria-label={`${label(it)}${done[i] ? " — مجاب" : " — غير مكتمل"}`}
                  onClick={() => onGo(i)}
                >
                  {done[i] && <Check size={13} />}
                  {it.n}
                </button>
              ),
          )}
        </div>
        <div className="progress" aria-hidden="true">
          <i style={{ width: `${(answered / items.length) * 100}%` }} />
        </div>
      </div>

      <article className="paper">
        <div className="line">
          <b>{label(item)}</b>
          <span>
            {fmtMarks(itemMarks(item))} {done[idx] ? "· مجاب" : "· غير مكتمل"}
          </span>
        </div>
        {showIntro && (
          <div className="intro">
            <div className="intro__text">
              {groupText ? <Text s={groupText} /> : null}
              {item.figure !== undefined && !groupText && (
                <div className="intro__figure">
                  <Figure id={item.figure} />
                </div>
              )}
            </div>
            {item.figure !== undefined && groupText && <Figure id={item.figure} compact />}
          </div>
        )}
        <h3>
          <Text s={item.prompt} />
        </h3>
        <Editor item={item} value={values} onChange={(v) => onAnswer(item, v)} />
      </article>

      <div className="actions">
        <button type="button" disabled={!idx} onClick={() => onGo(idx - 1)}>
          <ArrowRight />
          السابق
        </button>
        {idx < items.length - 1 && (
          <button type="button" className="primary" onClick={() => onGo(idx + 1)}>
            التالي
            <ArrowLeft />
          </button>
        )}
        <button type="button" className="dark" onClick={onReview}>
          <Flag />
          مراجعة الإجابات
        </button>
      </div>
    </main>
  );
}
