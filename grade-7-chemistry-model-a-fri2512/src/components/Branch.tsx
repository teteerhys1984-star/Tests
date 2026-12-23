import { useState } from "react";
import type { Branch } from "../data/questions";
import { ELEMENTS } from "../data/questions";
import { RichText, tex } from "../lib/tex";
import { fmt, isAnswered } from "../lib/grading";
import { Board } from "./Board";
import { AtomModel } from "./AtomicModel";
import { StatusDot } from "./Icons";
import appleImg from "../assets/apple.jpg";

interface Props {
  branch: Branch;
  seq: string;
  value: unknown;
  onChange: (v: unknown) => void;
}

const BOARD_KINDS: Branch["kind"][] = ["number", "numbers", "table", "symbol"];

const inputCls =
  "h-11 w-full sm:w-28 rounded-md border border-ink/20 bg-white/90 px-3 text-center font-mono tnum text-[16px] text-ink outline-none transition-colors placeholder:text-mute-2 focus:border-copper";

const selectCls =
  "h-11 w-full rounded-md border border-ink/20 bg-white/90 px-3 pl-8 text-[15.5px] text-ink outline-none transition-colors focus:border-copper";

export function BranchView({ branch, seq, value, onChange }: Props) {
  const [active, setActive] = useState<string>(branch.fields?.[0]?.id ?? "0");
  const [boardOpen, setBoardOpen] = useState(false);

  const answered = isAnswered(branch, value);
  const hasBoard = BOARD_KINDS.includes(branch.kind);
  const isRecord = typeof value === "object" && value !== null && !Array.isArray(value);
  const rec: Record<string, string> = isRecord ? (value as Record<string, string>) : {};
  const setCell = (id: string, v: string) => onChange({ ...rec, [id]: v });

  const symbolA = (s: string) => s.replace(/[^\d]/g, "").slice(0, 3);
  const symbolX = (s: string) => s.replace(/[^A-Za-z]/g, "").slice(0, 2);

  /* ── اللوحة تُدرج في حقل الفرع نفسه حصراً ── */
  const targetOf = (s: string) =>
    branch.kind === "symbol" && ELEMENTS.some((e) => e.symbol === s) ? "X" : active;

  const insert = (s: string) => {
    if (branch.kind === "number") {
      const cur = typeof value === "string" ? value : "";
      if (cur.length >= 16) return;
      onChange(cur + s);
      return;
    }
    const t = targetOf(s);
    if (t !== active) setActive(t);
    const cur = rec[t] ?? "";
    if (cur.length >= 16) return;
    let next = cur + s;
    if (branch.kind === "symbol" && (t === "A" || t === "Z")) next = symbolA(next);
    if (branch.kind === "symbol" && t === "X") next = symbolX(next);
    setCell(t, next);
  };

  const backspace = () => {
    if (branch.kind === "number") {
      onChange(String(typeof value === "string" ? value : "").slice(0, -1));
      return;
    }
    setCell(active, (rec[active] ?? "").slice(0, -1));
  };

  const clearField = () => {
    if (branch.kind === "number") {
      onChange("");
      return;
    }
    setCell(active, "");
  };

  const activeLabel =
    branch.kind === "number"
      ? "حقل الإجابة"
      : (branch.fields ?? []).find((f) => f.id === active)?.label ??
        (branch.kind === "table" ? "خانة الجدول" : "الحقل النشط");

  /* ── عرض الرمز الذري الحيّ ── */
  const preview =
    "$" +
    "{}^{" +
    (branch.kind === "symbol" ? rec.A || "A" : "A") +
    "}_" +
    "{" +
    (branch.kind === "symbol" ? rec.Z || "Z" : "Z") +
    "}" +
    "\\mathrm{" +
    (branch.kind === "symbol" ? rec.X || "X" : "X") +
    "}$";

  const board = hasBoard ? (
    <div className={boardOpen ? "block" : "hidden lg:block"}>
      <Board
        variant={branch.kind === "symbol" ? "symbol" : "math"}
        activeLabel={activeLabel}
        onInsert={insert}
        onBackspace={backspace}
        onClear={clearField}
      />
    </div>
  ) : null;

  const boardSlot = hasBoard ? (
    <div className="shrink-0 lg:w-56">
      <button
        type="button"
        onClick={() => setBoardOpen((o) => !o)}
        aria-expanded={boardOpen}
        className="mb-2 flex w-full items-center justify-center gap-2 rounded-md border border-ink/25 bg-white/80 px-3 py-2 text-[13.5px] font-medium text-ink transition-colors hover:border-copper lg:hidden"
      >
        {boardOpen ? "إغلاق لوحة الكتابة العلمية" : "فتح لوحة الكتابة العلمية"}
      </button>
      {board}
    </div>
  ) : null;

  return (
    <article className="relative pt-5">
      {/* رقم الفرع + حالة الإجابة */}
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-ink/12 pb-2">
        <span dir="ltr" className="tnum text-[13px] font-semibold tracking-widest text-copper">
          {seq}
        </span>
        <span className="flex items-center gap-3">
          <span className="text-[11.5px] text-mute-2">
            <span dir="ltr" className="tnum">
              {fmt(branch.weight)}
            </span>{" "}
            نقطة
          </span>
          <span
            className={
              "flex items-center gap-1.5 text-[11.5px] transition-colors " +
              (answered ? "text-ink-2" : "text-mute-2")
            }
          >
            <StatusDot filled={answered} className={answered ? "text-copper" : "text-mute-2"} />
            {answered ? "مجاب" : "غير مجاب"}
          </span>
        </span>
      </div>

      <p className="mb-4 text-[16.5px] font-medium leading-8 text-ink-3">
        <RichText text={branch.prompt} />
      </p>

      {branch.figure === "apple" && (
        <figure className="mb-4 overflow-hidden rounded-md border border-ink/12">
          <img
            src={appleImg}
            alt="قطعة من التفاح على لوح خشبي مع أداة تقطيع"
            className="h-36 w-full object-cover sm:h-44"
            loading="lazy"
          />
          <figcaption className="bg-paper-2/80 px-3 py-1.5 text-[11.5px] text-mute">
            خطوات تجربة الصفحة 123: تقطيع متكرر… وإلى متى يمكن الاستمرار؟
          </figcaption>
        </figure>
      )}

      {branch.figure === "li" && (
        <div className="mb-4 rounded-md border border-ink/12 bg-white/60 p-3">
          <AtomModel
            protons={3}
            neutrons={4}
            electrons={3}
            size={280}
            legend
            caption="نموذج ذرّة الليثيوم كما في الصفحة 125 — رسم توضيحي غير مقياسي."
            className="mx-auto max-w-md"
          />
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">{renderInput()}</div>
        {boardSlot}
      </div>
    </article>
  );

  /* ─────────── واجهات الإجابة حسب نوع الفرع ─────────── */
  function renderInput() {
    switch (branch.kind) {
      case "mcq":
        return (
          <div className="grid gap-2">
            {(branch.options ?? []).map((opt, i) => {
              const checked = String(value ?? "") === String(i);
              return (
                <label
                  key={i}
                  className={
                    "flex cursor-pointer items-start gap-3 rounded-md border px-3.5 py-2.5 transition-colors " +
                    (checked
                      ? "border-copper bg-copper/8"
                      : "border-ink/15 bg-white/70 hover:border-copper/50 hover:bg-white")
                  }
                >
                  <input
                    type="radio"
                    name={branch.id}
                    checked={checked}
                    onChange={() => onChange(String(i))}
                    className="mt-1.5 h-4 w-4 shrink-0 accent-[#D4622A]"
                  />
                  <span className="text-[15.5px] leading-7 text-ink-3">
                    <RichText text={opt} />
                  </span>
                </label>
              );
            })}
          </div>
        );

      case "tf":
        return (
          <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
            {[
              { v: "true", t: "صواب" },
              { v: "false", t: "خطأ" },
            ].map((o) => {
              const checked = String(value ?? "") === o.v;
              return (
                <button
                  key={o.v}
                  type="button"
                  onClick={() => onChange(o.v)}
                  className={
                    "h-12 rounded-md border text-[16px] font-semibold transition-colors " +
                    (checked
                      ? "border-copper bg-copper/10 text-copper-2"
                      : "border-ink/20 bg-white/75 text-ink hover:border-copper/60 hover:bg-white")
                  }
                >
                  {o.t}
                </button>
              );
            })}
          </div>
        );

      case "number":
        return (
          <div className="flex items-center gap-3">
            <input
              dir="ltr"
              inputMode="text"
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setActive("0")}
              placeholder={branch.placeholder ?? "اكتب الإجابة"}
              aria-label={branch.prompt}
              className={inputCls + " max-w-[11rem]"}
            />
            <span className="text-[13px] text-mute">يُقبل الرقم أو خطوة الحساب كاملة</span>
          </div>
        );

      case "numbers":
        return (
          <div className="grid gap-3 sm:grid-cols-3">
            {(branch.fields ?? []).map((f) => (
              <label key={f.id} className="block">
                <span className="mb-1.5 block text-[13px] text-mute">{f.label}</span>
                <input
                  dir="ltr"
                  inputMode="text"
                  value={rec[f.id] ?? ""}
                  onChange={(e) => setCell(f.id, e.target.value)}
                  onFocus={() => setActive(f.id)}
                  placeholder={branch.placeholder ?? "؟"}
                  className={inputCls}
                />
              </label>
            ))}
          </div>
        );

      case "table":
        return (
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <table className="w-full min-w-[30rem] border-collapse text-[15px]">
              <thead>
                <tr>
                  {(branch.headers ?? []).map((h) => (
                    <th
                      key={h}
                      className="border-b-2 border-ink/30 bg-paper-2/70 px-2.5 py-2 text-center text-[13px] font-semibold text-ink-2"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(branch.rows ?? []).map((rowLabel, ri) => (
                  <tr key={rowLabel}>
                    <td className="border-b border-ink/12 px-2.5 py-2 text-center font-semibold text-ink">
                      {rowLabel}
                    </td>
                    {(branch.fields ?? [])
                      .slice(ri * 3, ri * 3 + 3)
                      .map((f) => (
                        <td key={f.id} className="border-b border-ink/12 px-2 py-2">
                          <input
                            dir="ltr"
                            inputMode="text"
                            value={rec[f.id] ?? ""}
                            onChange={(e) => setCell(f.id, e.target.value)}
                            onFocus={() => setActive(f.id)}
                            aria-label={f.label}
                            className="h-10 w-full min-w-[4.5rem] rounded-md border border-ink/20 bg-white/90 px-2 text-center font-mono tnum text-[16px] text-ink outline-none transition-colors focus:border-copper"
                          />
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {branch.staticCells && (
              <p className="mt-2 text-[13px] text-mute">
                الرمز المعطى: <span className="tex" dir="ltr" dangerouslySetInnerHTML={{ __html: tex(branch.staticCells[0]) }} />
              </p>
            )}
          </div>
        );

      case "symbol":
        return (
          <div className="flex flex-col gap-4 rounded-md border border-ink/15 bg-white/70 p-4 sm:flex-row sm:items-center">
            <div
              className="tex shrink-0 rounded-md border border-dashed border-ink/25 bg-paper-2/70 px-5 py-4"
              dir="ltr"
              dangerouslySetInnerHTML={{ __html: tex(preview.slice(1, -1), false) }}
              aria-label="معاينة الرمز الذري"
            />
            <div className="grid min-w-0 flex-1 gap-2.5">
              {(branch.fields ?? []).map((f) => (
                <label key={f.id} className="flex items-center gap-2.5">
                  <span className="w-36 shrink-0 text-[13px] text-mute">{f.label}</span>
                  <input
                    dir="ltr"
                    inputMode={f.id === "X" ? "text" : "numeric"}
                    value={rec[f.id] ?? ""}
                    onChange={(e) =>
                      setCell(f.id, f.id === "X" ? symbolX(e.target.value) : symbolA(e.target.value))
                    }
                    onFocus={() => setActive(f.id)}
                    placeholder={f.id === "X" ? "X" : "0"}
                    className={inputCls + (f.id === "X" ? " font-mono" : "")}
                  />
                </label>
              ))}
            </div>
          </div>
        );

      case "match":
        return (
          <div className="grid gap-2.5">
            <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] gap-2.5 sm:grid">
              <span />
              {(branch.colHeaders ?? []).map((h) => (
                <span key={h} className="text-center text-[13px] font-semibold text-ink-2">
                  {h}
                </span>
              ))}
            </div>
            {(branch.rows ?? []).map((row, ri) => (
              <div
                key={row}
                className="grid gap-2 rounded-md border border-ink/12 bg-white/65 p-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] sm:items-center sm:gap-2.5 sm:border-0 sm:bg-transparent sm:p-0"
              >
                <span className="text-center text-[15.5px] font-semibold text-ink sm:text-start">{row}</span>
                {(branch.colHeaders ?? []).map((h, ci) => (
                  <label key={h} className="block">
                    <span className="mb-1 block text-[12px] text-mute sm:hidden">{h}</span>
                    <select
                      value={rec[`${ri}:${ci}`] ?? ""}
                      onChange={(e) => setCell(`${ri}:${ci}`, e.target.value)}
                      aria-label={`${row} — ${h}`}
                      className={selectCls}
                    >
                      <option value="">— اختر —</option>
                      {(branch.colOptions?.[ci] ?? []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            ))}
          </div>
        );

      case "classify":
        return (
          <div className="grid gap-2.5">
            {(branch.items ?? []).map((item, i) => (
              <div
                key={item}
                className="grid gap-2 rounded-md border border-ink/12 bg-white/65 p-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:items-center sm:gap-4"
              >
                <span className="text-center text-[15.5px] font-semibold text-ink sm:text-start">{item}</span>
                <select
                  value={rec[String(i)] ?? ""}
                  onChange={(e) => setCell(String(i), e.target.value)}
                  aria-label={`تصنيف ${item}`}
                  className={selectCls}
                >
                  <option value="">— اختر التصنيف —</option>
                  {(branch.categories ?? []).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        );

      case "dropdowns": {
        const blanks = branch.blanks ?? [];
        const segments = branch.segments ?? [];
        return (
          <div className="rounded-md border border-ink/12 bg-white/65 p-3.5">
            <p className="text-[16.5px] leading-[2.6] text-ink-3">
              {segments.map((seg, i) => (
                <span key={i}>
                  <RichText text={seg} />
                  {i < blanks.length && (
                    <select
                      value={rec[String(i)] ?? ""}
                      onChange={(e) => setCell(String(i), e.target.value)}
                      aria-label={`الفراغ ${i + 1}`}
                      className={
                        "mx-1 inline-block max-w-full min-w-[7.5rem] rounded-md border-b-2 bg-paper-2/80 px-2 py-1 text-[15.5px] text-ink outline-none transition-colors align-middle " +
                        (rec[String(i)] ? "border-copper" : "border-ink/30")
                      }
                    >
                      <option value="">— اختر —</option>
                      {(blanks[i]?.options ?? []).map((o) => (
                        <option key={o} value={String((blanks[i]?.options ?? []).indexOf(o))}>
                          {o}
                        </option>
                      ))}
                    </select>
                  )}
                </span>
              ))}
            </p>
          </div>
        );
      }

      case "order": {
        const seqArr: number[] = Array.isArray(value) ? (value as number[]) : [];
        return (
          <div className="grid gap-2">
            {(branch.items ?? []).map((item, i) => {
              const pos = seqArr.indexOf(i);
              const chosen = pos >= 0;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const next = chosen ? seqArr.filter((x) => x !== i) : [...seqArr, i];
                    onChange(next.length ? next : undefined);
                  }}
                  className={
                    "flex items-start gap-3 rounded-md border px-3.5 py-2.5 text-start transition-colors " +
                    (chosen
                      ? "border-copper bg-copper/8"
                      : "border-ink/15 bg-white/70 hover:border-copper/50 hover:bg-white")
                  }
                >
                  <span
                    dir="ltr"
                    className={
                      "tnum mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12.5px] font-semibold " +
                      (chosen ? "border-copper bg-copper text-white" : "border-ink/25 text-mute")
                    }
                  >
                    {chosen ? pos + 1 : "·"}
                  </span>
                  <span className="text-[15.5px] leading-7 text-ink-3">
                    <RichText text={item} />
                  </span>
                </button>
              );
            })}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12.5px] text-mute">
                {seqArr.length === 0
                  ? "اضغط البنود بالترتيب الصحيح"
                  : `تم ترتيب ${seqArr.length} من ${branch.items?.length ?? 0}`}
              </span>
              {seqArr.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange(undefined)}
                  className="rounded-md border border-ink/20 bg-white/80 px-3 py-1.5 text-[13px] text-ink transition-colors hover:border-copper"
                >
                  إعادة البدء
                </button>
              )}
            </div>
          </div>
        );
      }
    }
  }
}
