import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CloudCheck, Delete, Keyboard, Eraser, CornerDownLeft } from "lucide-react";
import type { Model } from "../data/types";
import { GROUPS, key, answered, groupMax, type Work } from "../data/structure";
import { T, Tex, Lite } from "../lib/tex";
import { Figure } from "./Figures";
import { MainTabs, SubTabs, SectionNote } from "./QTabs";

export function PaperHead({ model, name }: { model: Model; name?: string }) {
  return (
    <div className="paper">
      <div className="school">مدرسة الرياضيات الإلكترونية</div>
      <div className="phead">
        <div>
          الجمهورية العربية السورية<br />
          وزارة التربية والتعليم<br />
          مادة الرياضيات
        </div>
        <div className="mid">
          امتحان الفصل الأول<br />
          الصف الخامس - رياضيات<br />
          العام الدراسي <Tex s="2026{/}2027" />
          <br />
          النموذج: <span className="pill">{model.id}</span>
        </div>
        <div className="lft">
          الاسم: <b>{name || "……………………………"}</b><br />
          المدة: ساعة ونصف<br />
          الدرجة: <b><Tex s="600" /></b> درجة
        </div>
      </div>
      <hr />
    </div>
  );
}

const KEYS = ["7", "8", "9", "÷", "×", "4", "5", "6", "+", "−", "1", "2", "3", "(", ")", "0", ".", "/", ",", "del"];
const EXTRA = [">", "<", "=", "°", "cm"];

export function ExamView({
  model, work, edit, gi, bi, go, onSubmit,
}: {
  model: Model; work: Work; edit: (k: string, v: string) => void;
  gi: number; bi: number; go: (g: number, b: number) => void; onSubmit: () => void;
}) {
  const q = model.q[gi];
  const br = q.br[bi];
  const marks = GROUPS[gi].marks[bi];
  const refs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const firstKey = br.inp?.length ? key(gi, bi, 0) : key(gi, bi, "s");
  const [activeRaw, setActive] = useState(firstKey);
  const active = activeRaw.startsWith(`${gi}:${bi}:`) ? activeRaw : firstKey;

  const fig = br.fig || q.fig;
  const interIdx = br.inp?.findIndex((x) => x.kind === "shade" || x.kind === "tick") ?? -1;
  const interKey = interIdx >= 0 ? key(gi, bi, interIdx) : "";
  const doneG = (g: number) => model.q[g].br.every((b, i) => answered(g, i, b, work));
  const total = model.q.reduce((a, g, gg) => a + g.br.filter((b, i) => answered(gg, i, b, work)).length, 0);
  const count = model.q.reduce((a, g) => a + g.br.length, 0);

  const flat: [number, number][] = model.q.flatMap((g, a) => g.br.map((_, b) => [a, b] as [number, number]));
  const pos = flat.findIndex(([a, b]) => a === gi && b === bi);

  const clean = (s: string) =>
    s.replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632)).replace(/٫/g, ".").replace(/[$\\]/g, "");

  function insert(t: string) {
    const el = refs.current[active];
    if (!el) return;
    const v = work[active] || "";
    let a = el.selectionStart ?? v.length, b = el.selectionEnd ?? v.length;
    if (t === "clear") { edit(active, ""); el.focus(); return; }
    if (t === "del") { if (a === b) a = Math.max(0, a - 1); t = ""; }
    edit(active, v.slice(0, a) + t + v.slice(b));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(a + t.length, a + t.length));
  }
  const jump = (g: number, b: number) => { go(g, b); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const kinds = br.inp?.some((i) => i.kind === "word");

  return (
    <>
      <div className="box nav screen">
        <MainTabs gi={gi} setG={(g) => jump(g, 0)} done={doneG} />
      </div>
      <div className="box sheet" key={`${gi}-${bi}`}>
        <SectionNote gi={gi} />
        <div className="heading">
          <h2>{GROUPS[gi].title}</h2>
          <span className="mk">{groupMax(gi)} درجة</span>
          <SubTabs gi={gi} bi={bi} setB={(b) => jump(gi, b)} filled={(b) => answered(gi, b, q.br[b], work)} />
        </div>
        {GROUPS[gi].rule && <div className="rule">{GROUPS[gi].rule}</div>}
        <div className="examgrid">
          <div className="prompt">
            {q.intro && <p><T s={q.intro} /></p>}
            <h3>
              <b className="pill" style={{ marginInlineEnd: 8 }}>{bi + 1}</b>
              <T s={br.t} /> <small>({marks} د)</small>
            </h3>
            {fig && <Figure fig={fig} val={interKey ? work[interKey] : undefined} set={interKey ? (v) => edit(interKey, v) : undefined} />}
            {br.o && (
              <div className="choices">
                {br.o.map((o, j) => (
                  <button key={j} className={work[key(gi, bi, "c")] === String(j) ? "filled" : ""} onClick={() => edit(key(gi, bi, "c"), String(j))}>
                    <span className="ltr">{"أبجد"[j]}</span>
                    <span style={{ flex: 1, textAlign: "center" }}><T s={o} /></span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="tools">
            <div className="pad">
              <div className="row"><Keyboard size={20} /> لوحة الرياضيات</div>
              <small>الأعداد والعمليات</small>
              <div className="keys">
                {KEYS.map((t) => (
                  <button key={t} aria-label={t === "del" ? "حذف" : t} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(t)}>
                    {t === "del" ? <Delete size={19} /> : <Tex s={t === "÷" ? "\\div" : t === "×" ? "\\times" : t === "−" ? "-" : t === "/" ? "\\dfrac{\\square}{\\square}" : t} />}
                  </button>
                ))}
              </div>
              <small>الرموز</small>
              <div className="keys">
                {EXTRA.map((t) => (
                  <button key={t} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(t)}>
                    <Tex s={t === "°" ? "^{\\circ}" : t} />
                  </button>
                ))}
              </div>
              <div className="row actions">
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insert("clear")}><Eraser size={16} /> مسح الحقل</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insert(" ")}>مسافة</button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => insert("\n")} title="سطر جديد"><CornerDownLeft size={16} /></button>
              </div>
              <div className="padhint">الكسر: اكتب <Tex s="3/4" /> — العدد الكسري: <Tex s="2 3/4" /> (مسافة بين العدد الصحيح والكسر). الأعداد الكبيرة تُكتب متّصلة أو بمسافات.</div>
            </div>
            <div className="workspace">
              {br.inp?.map((inp, i) => {
                const k = key(gi, bi, i);
                const v = work[k] || "";
                const special = inp.kind === "shade" || inp.kind === "tick";
                const word = inp.kind === "word";
                return (
                  <label key={k} className={active === k ? "current" : ""}>
                    <span><T s={inp.label} /></span>
                    {special ? (
                      <div className="preview">{v ? (inp.kind === "shade" ? <>عدد المربعات المظلّلة: <Tex s={String(v.split(",").filter(Boolean).length)} /></> : <>النقطة عند <Tex s={v} /></>) : <small>تفاعل مع الشكل على اليمين/الأعلى لتحديد إجابتك</small>}</div>
                    ) : (
                      <>
                        <input
                          className={"in" + (word ? " rtl" : "")}
                          ref={(el) => { refs.current[k] = el; }}
                          value={v}
                          maxLength={200}
                          placeholder="اكتب إجابتك"
                          onFocus={() => setActive(k)}
                          onChange={(e) => edit(k, clean(e.target.value))}
                        />
                        {v && !word && <div className="preview"><Lite s={v} /></div>}
                      </>
                    )}
                  </label>
                );
              })}
              <label className={active === key(gi, bi, "s") ? "current" : ""}>
                <span>مساحة للحساب والخطوات <small>(للتدرّب وللمراجعة — لا تُصحَّح آلياً)</small></span>
                <textarea
                  ref={(el) => { refs.current[key(gi, bi, "s")] = el; }}
                  rows={4}
                  maxLength={600}
                  placeholder="اكتب خطواتك هنا"
                  value={work[key(gi, bi, "s")] || ""}
                  onFocus={() => setActive(key(gi, bi, "s"))}
                  onChange={(e) => edit(key(gi, bi, "s"), clean(e.target.value))}
                />
                {kinds && <small>اكتب الإجابة اللفظية بالعربية.</small>}
              </label>
            </div>
          </div>
        </div>
        <div className="bottom">
          <button disabled={pos <= 0} onClick={() => jump(...flat[pos - 1])}><ArrowRight size={18} /> السابق</button>
          {pos < flat.length - 1 && <button className="active" onClick={() => jump(...flat[pos + 1])}>التالي <ArrowLeft size={18} /></button>}
          <small className="row saved"><CloudCheck size={18} /> محفوظ تلقائياً · أُجيب عن {total} من {count} فرعاً</small>
          <button className="submit" onClick={() => { if (confirm("هل تريد تسليم الاختبار الآن؟")) onSubmit(); }}>تسليم الاختبار</button>
        </div>
      </div>
    </>
  );
}
