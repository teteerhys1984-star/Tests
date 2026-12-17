import type { ReactNode } from "react";
import { Fragment } from "react";
import type { Part } from "../lib/types";
import type { MathAns } from "../lib/match";
import type { Item } from "../lib/geo";
import { EXPECTED, itemsToPrims } from "../lib/geo";
import type { PartResult } from "../lib/grading";
import { toTex } from "../lib/mathEval";
import { Board } from "./Board";
import { BlanksForm, ChoiceList } from "./Blanks";
import { FigureSvg } from "./Figure";
import { MathEditor } from "./MathEditor";
import { Rich, Tex } from "./Tex";

export const LETTERS = ["أ", "ب", "ج"];
export const fmtM = (x: number) => String(Number(x.toFixed(2)));

/** نص المسألة + الرسم/الجدول المعطى */
export function PartPrompt({ part }: { part: Part }) {
  return (
    <>
      <p className="m-0 leading-loose">
        <Rich text={part.prompt} />
      </p>
      {part.fig && (
        <div className="fig-wrap">
          <FigureSvg spec={part.fig} />
        </div>
      )}
      {part.table && (
        <div className="overflow-x-auto">
          <table className="ptable">
            <tbody>
              <tr>
                {part.table.head.map((h, i) => (
                  <th key={i}>
                    <Rich text={h} />
                  </th>
                ))}
              </tr>
              {part.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((c, j) => (
                    <td key={j}>
                      <Rich text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** واجهة الإجابة حسب نوع الفرع */
export function PartInput({ part, value, onChange }: { part: Part; value: unknown; onChange: (v: unknown) => void }) {
  switch (part.kind) {
    case "math":
      return <MathEditor value={value as MathAns | undefined} onChange={onChange} />;
    case "blanks":
      return <BlanksForm lines={part.lines} blanks={part.blanks} value={(value as Record<string, string>) ?? {}} onChange={onChange} />;
    case "choice":
      return <ChoiceList options={part.options} value={(value as string) ?? ""} onChange={onChange} />;
    case "figure":
      return <Board spec={part.board} items={(value as Item[]) ?? []} onChange={onChange} />;
  }
}

const KeyList = ({ title, items }: { title: string; items?: string[] }) =>
  items && items.length ? (
    <>
      <h5>{title}</h5>
      <ul>
        {items.map((s, i) => (
          <li key={i}>
            <Rich text={s} />
          </li>
        ))}
      </ul>
    </>
  ) : null;

export function KeyBox({ part }: { part: Part }) {
  return (
    <div className="keybox">
      <KeyList title="الحل النموذجي وخطوات الحل" items={part.key.solution} />
      <KeyList title="طرق حل بديلة / صيغ مقبولة" items={part.key.alt} />
      <KeyList title="العلامات الجزئية" items={part.key.partial} />
      <KeyList title="أخطاء شائعة" items={part.key.errors} />
      <KeyList title="ملاحظات التصحيح" items={part.key.notes} />
    </div>
  );
}

/** عرض الفراغات مع الإجابة (ومعها الصحيحة بعد التسليم) */
function BlanksReview({ part, value, res }: { part: Extract<Part, { kind: "blanks" }>; value?: Record<string, string>; res?: PartResult }) {
  const ids = Object.keys(part.blanks);
  return (
    <div className="blanks">
      {part.lines.map((ln, i) => (
        <div key={i} className="blank-line" dir={/[\u0600-\u06FF]/.test(ln.replace(/\$[^$]*\$/g, "")) ? "rtl" : "ltr"}>
          {(() => {
            const segs = ln.split(/(\{\{[a-z0-9_]+\}\})/gi);
            const nodes: ReactNode[] = [];
            const renderBlank = (id: string, key: string) => {
              const b = part.blanks[id];
              const idx = ids.indexOf(id);
              const c = res?.crit[idx];
              const v = value?.[id] ?? "";
              const shown = b.type === "select" ? (b.options!.find((o) => o.id === v)?.label ?? "") : v;
              const isMath = b.type === "math" && shown;
              return res ? (
                <span key={key} className="inline-flex items-center gap-1 flex-wrap">
                  <span className={c?.ok ? "ans-ok" : "ans-no"}>{shown ? isMath ? <Tex tex={toTex(shown)} /> : shown : "—"}</span>
                  {!c?.ok && (
                    <span className="text-xs text-ink-soft">
                      (الصحيح: <Rich text={b.show} />)
                    </span>
                  )}
                </span>
              ) : (
                <span key={key} className="ans-ok">
                  <Rich text={b.show} />
                </span>
              );
            };
            for (let j = 0; j < segs.length; j++) {
              const seg = segs[j];
              const m = seg.match(/^\{\{([a-z0-9_]+)\}\}$/i);
              if (m) {
                nodes.push(<Fragment key={j}>{renderBlank(m[1], "b")}</Fragment>);
                continue;
              }
              // نفس غلق نموذج الإجابة: معادلة تنتهي بفراغ → جزء LTR واحد حتى تبقى المعادلة قبل الفراغ
              const nextSeg = segs[j + 1] ?? "";
              const nextIsBlank = /^\{\{[a-z0-9_]+\}\}$/i.test(nextSeg);
              const tail = nextIsBlank ? seg.match(/^(.*?)(\$[^$]+\$\s*)$/s) : null;
              if (tail) {
                const [, head, mathPart] = tail;
                if (head) nodes.push(<Rich key={`h${j}`} text={head} />);
                const id = (nextSeg.match(/^\{\{([a-z0-9_]+)\}\}$/i) as RegExpMatchArray)[1];
                nodes.push(
                  <span key={`g${j}`} dir="ltr">
                    <Rich text={mathPart} />
                    {renderBlank(id, "b")}
                  </span>,
                );
                j++;
                continue;
              }
              nodes.push(<Rich key={j} text={seg} />);
            }
            return nodes;
          })()}
        </div>
      ))}
    </div>
  );
}

/** مراجعة فرع: إجابة الطالبة (إن وُجدت) والمعايير والحل. */
export function PartReview({ part, value, res }: { part: Part; value?: unknown; res?: PartResult }) {
  const answered = res ? res.status !== "blank" : false;
  return (
    <div>
      <PartPrompt part={part} />
      {part.kind === "blanks" && <BlanksReview part={part} value={value as Record<string, string>} res={res} />}
      {part.kind === "math" && res && (
        <div className="mathws">
          <div className="mathws-title">إجابة الطالبة</div>
          {answered ? (
            <>
              {(value as MathAns).steps.filter((s) => s.trim()).map((s, i) => (
                <div key={i} className="preview mb-1">
                  <span className="text-xs text-ink-soft ml-2 shrink-0" dir="rtl">{i + 1})</span>
                  <Tex tex={toTex(s)} />
                </div>
              ))}
              {(value as MathAns).final?.trim() && (
                <div className="preview" style={{ background: "#e3f6f3" }}>
                  <span className="text-xs ml-2 shrink-0" dir="rtl">النهائية:</span>
                  <Tex tex={toTex((value as MathAns).final!)} />
                </div>
              )}
            </>
          ) : (
            <span className="text-ink-soft">لم تُجب الطالبة.</span>
          )}
        </div>
      )}
      {part.kind === "choice" && (
        <div className="choices">
          {part.options.map((o) => {
            const mine = res && value === o.id;
            const cor = o.id === part.correct;
            return (
              <div key={o.id} className={`choice ${mine ? "on" : ""}`} style={cor ? { borderColor: "#0f8f84", background: "#e3f6f3" } : mine ? { borderColor: "#c93a79", background: "#fdebf3" } : undefined}>
                <span className="flex-1 text-right">
                  {o.label && <Rich text={o.label} />}
                  {o.fig && <FigureSvg spec={o.fig} maxW={200} />}
                </span>
                <span className="text-xs shrink-0">{cor ? "✓ الصحيح" : ""} {mine ? "(اختيارك)" : ""}</span>
              </div>
            );
          })}
        </div>
      )}
      {part.kind === "figure" && (
        <div className="mt-2">
          <p className="text-xs text-ink-soft m-0">
            {res ? "الرسم الأساسي مع ما أضافته الطالبة (أخضر مزرق) والإجابة المتوقعة (وردي)." : "الرسم الأساسي (أسود/بنفسجي) والإجابة المتوقعة (وردي)."}
          </p>
          <div className="fig-wrap">
            <FigureSvg spec={part.board} extra={[...(res && answered ? itemsToPrims(value as Item[]) : []), ...part.expected.map((p) => ({ ...p, color: EXPECTED } as typeof p))]} />
          </div>
        </div>
      )}
      {res && (
        <div className="mt-2">
          {res.status === "blank" && <span className="badge warn">لم تتم الإجابة</span>}
          {part.kind !== "blanks" &&
            res.crit.map((c, i) => (
              <div key={i} className={`crit ${c.ok ? "ok" : "no"}`}>
                <span>{c.ok ? "✓" : "✗"}</span>
                <span className="flex-1">
                  <Rich text={c.label} />
                  {!c.ok && c.hint && res.status !== "blank" && <span className="block text-xs text-ink-soft">{c.hint}</span>}
                </span>
                <span className="shrink-0 text-sm font-semibold">
                  {fmtM(c.got)}/{fmtM(c.marks)}
                </span>
              </div>
            ))}
        </div>
      )}
      <KeyBox part={part} />
    </div>
  );
}
