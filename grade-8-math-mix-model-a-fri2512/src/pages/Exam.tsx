// شاشة أداء الاختبار — تخطيط المصدر نفسه (بطاقة تنقل + بطاقة سؤال + محرّر).
import { ArrowLeft, ArrowRight, Check, Flag } from "lucide-react";
import { Diagram, Text } from "../components/Math";
import { Editor } from "../components/Editor";
import { LESSONS, groups, items, partId, showsContext, titles, type Item } from "../data/exam";
import { itemMarks } from "../data/keys";
import { answeredCount, fmtMarks, type Answers } from "../lib/grade";

export const label = (item: Item) =>
  `${titles[item.main]} · ${item.n - items.findIndex((x) => x.main === item.main)}`;

export function answerText(item: Item, answers: Answers, i: number) {
  if (item.choices) {
    const j = Number.parseInt(answers[partId(item.n, 0)] ?? "", 10);
    return item.choices[j] ?? "—";
  }
  return answers[partId(item.n, i)] ?? "";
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
  const done = items.map((it) => it.fields.every((_, j) => (answers[partId(it.n, j)] ?? "").trim()));
  const answered = answeredCount(answers);
  const values = item.fields.map((_, j) => answers[partId(item.n, j)] ?? "");
  const groupText = groups[item.g] ?? "";
  // في شاشة الاختبار يُعرض نص المسألة والرسم فوق الطلب في كل فرع (كما في المصدر)
  const showIntro = showsContext(item.g, true);

  return (
    <main className="workspace">
      <div className="paper navigation">
        <div className="line">
          <strong>{name}</strong>
          <span>تمت الإجابة عن {answered} من 31</span>
        </div>
        <nav>
          {titles.map((s, j) => (
            <button
              key={s}
              type="button"
              aria-pressed={item.main === j}
              onClick={() => onGo(items.findIndex((x) => x.main === j))}
            >
              {s} · {LESSONS[j].max} درجة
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
                  {label(it).split(" · ")[1]}
                </button>
              ),
          )}
        </div>
        <div className="progress" aria-hidden="true">
          <i style={{ width: `${(answered / 31) * 100}%` }} />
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
            <div>{groupText ? <Text s={groupText} /> : null}</div>
            <Diagram g={item.g} />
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
