import { ReactNode } from "react";
import { Check } from "lucide-react";
import { GROUPS, SECTIONS, groupMax } from "../data/structure";

/** تبويبات الأسئلة الرئيسية (صف أول) + تبويبات الفروع (صف داخلي) */
export function MainTabs({ gi, setG, done }: { gi: number; setG: (g: number) => void; done?: (g: number) => boolean }) {
  return (
    <div className="qtabs" role="tablist" aria-label="الأسئلة">
      {GROUPS.map((g, n) => (
        <span key={g.id} style={{ display: "contents" }}>
          {n > 0 && GROUPS[n - 1].section !== g.section && <i className="sep" aria-hidden />}
          <button
            role="tab"
            aria-selected={gi === n}
            title={SECTIONS[g.section]}
            className={"qtab " + (gi === n ? "on " : "") + (done?.(n) ? "done" : "")}
            onClick={() => setG(n)}
          >
            <b>{g.title}</b>
            <small>{groupMax(n)} درجة</small>
          </button>
        </span>
      ))}
    </div>
  );
}

export function SubTabs({ gi, bi, setB, filled }: { gi: number; bi: number; setB: (b: number) => void; filled?: (b: number) => boolean }) {
  return (
    <div className="subtabs" role="tablist" aria-label="الفروع">
      <small>الفروع</small>
      {GROUPS[gi].marks.map((m, b) => (
        <button key={b} role="tab" aria-selected={bi === b} title={`الفرع ${b + 1} — ${m} درجة`} className={"subtab " + (bi === b ? "on " : "") + (filled?.(b) ? "filled" : "")} onClick={() => setB(b)}>
          {b + 1}
          {filled?.(b) && <Check size={13} />}
        </button>
      ))}
    </div>
  );
}

export function SectionNote({ gi }: { gi: number }) {
  return <div className="section-note">{SECTIONS[GROUPS[gi].section]}</div>;
}

export function Wrap({ children }: { children: ReactNode }) {
  return <div className="box">{children}</div>;
}
