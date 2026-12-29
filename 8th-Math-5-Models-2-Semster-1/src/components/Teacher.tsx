import { useState } from "react";
import { KeyRound, Lock, Printer, ShieldCheck, Unlock } from "lucide-react";
import type { Model, Part, Task } from "../data/types";
import { LETTERS, ORD } from "../data/models";
import { Rich } from "../lib/rich";
import { Figure } from "../lib/figure";
import { fmt, partMarks } from "../lib/grade";

export const TEACHER_PASS = "somer173";

export function TeacherGate({ onOpen }: { onOpen: () => void }) {
  const [v, setV] = useState("");
  const [err, setErr] = useState(false);
  return (
    <main className="landing">
      <form
        className="paper gate"
        onSubmit={(e) => {
          e.preventDefault();
          if (v === TEACHER_PASS) {
            sessionStorage.setItem("m8-teacher", "1");
            onOpen();
          } else setErr(true);
        }}
      >
        <div className="lock"><Lock size={34} /></div>
        <h2 style={{ margin: "0 0 4px", fontSize: 26 }}>منطقة المعلم</h2>
        <p style={{ color: "var(--muted)", margin: "0 0 14px" }}>الحلول النموذجية المفصّلة وسلّم التصحيح للنماذج الستة، محميّة بكلمة سر.</p>
        <div className="input" style={{ textAlign: "start" }}>
          <KeyRound size={20} />
          <input type="password" dir="ltr" autoComplete="off" placeholder="كلمة السر" value={v} onChange={(e) => { setV(e.target.value); setErr(false); }} />
        </div>
        {err && <p className="err" role="alert">كلمة السر غير صحيحة، حاول مرة أخرى.</p>}
        <button className="btn primary big" type="submit"><Unlock size={20} /> دخول</button>
      </form>
    </main>
  );
}

function Steps({ s }: { s: string }) {
  const lines = s.split("\n");
  // نجمّع السطور المكوّنة من معادلة فقط مع السطر السابق لها
  const groups: string[] = [];
  lines.forEach((l) => {
    if (/^\$[^$]+\$$/.test(l.trim()) && groups.length) groups[groups.length - 1] += "\n" + l;
    else groups.push(l);
  });
  return (
    <div className="sol">
      {groups.map((g, i) => (
        <div className="step" key={i}><i>{i + 1}</i><div style={{ flex: 1, minWidth: 0 }}><Rich s={g} /></div></div>
      ))}
    </div>
  );
}

function Final({ p }: { p: Part }) {
  if (p.t === "v") return <span className="final">✔ الجواب: <bdi dir="ltr" style={{ fontFamily: "inherit" }}>{p.ans![0]}</bdi></span>;
  if (p.t === "s") return <span className="final">✔ الجواب: <Rich s={p.o![p.a!]} /></span>;
  return <span className="final" style={{ borderColor: "var(--accent2)", color: "var(--ink)" }}>✎ بند كتابي — تُمنح العلامة بحسب اكتمال خطوات الإثبات</span>;
}

function TaskView({ task, per, title }: { task: Task; per: number; title: string }) {
  const ms = partMarks(task, per);
  return (
    <div className="paper">
      <div className="line"><b>{title}</b><span>{per} درجة</span></div>
      {(task.intro || task.fig) && (
        <div className="intro">
          <div>{task.intro && <Rich s={task.intro} />}</div>
          {task.fig && <div className="figure"><Figure spec={task.fig} /></div>}
        </div>
      )}
      {task.parts.map((p, j) => (
        <div className="part" key={j}>
          <div className="pq"><b>{j + 1}</b><div><Rich s={p.q} /></div><span className="pm">{fmt(ms[j])} درجة</span></div>
          {p.t === "s" && (
            <div className="chips">{p.o!.map((o, k) => <span key={k} className="chip" aria-pressed={k === p.a}><Rich s={o} /></span>)}</div>
          )}
          <Steps s={p.s} />
          <Final p={p} />
        </div>
      ))}
    </div>
  );
}

export function TeacherModelSolutions({ model }: { model: Model }) {
  return (
    <div>
      <div className="paper">
        <div className="line">
          <b>مفتاح الإجابات السريع — النموذج {model.id}</b>
          <button className="btn no-print" onClick={() => window.print()}><Printer size={17} /> طباعة الحل</button>
        </div>
        <div style={{ overflowX: "auto", marginTop: 12 }}>
          <table className="key-table">
            <thead><tr><th>السؤال الأول (14 درجة لكل بند)</th>{model.mcq.map((_, i) => <th key={i}>{i + 1}</th>)}</tr></thead>
            <tbody><tr><td>الإجابة الصحيحة</td>{model.mcq.map((m, i) => <td key={i}><b>{LETTERS[m.a]}</b></td>)}</tr></tbody>
          </table>
        </div>
        <div className="tip"><b>ملاحظة للمعلم:</b> <Rich s={model.tip} /></div>
        <div className="tip" style={{ borderInlineStartColor: "var(--primary)" }}>
          <b>سلّم التقدير:</b> السؤال الأول 5×14 = 70 · السؤال الثاني 3×10 = 30 · التمارين 4×75 = 300 · المسائل 2×100 = 200 · المجموع 600 درجة. تُمنح درجة البند وفق الخطوات الصحيحة حتى لو اختلف الترتيب، وتُقبل الأجوبة المكافئة (كسر غير مختزل يُخصم عليه عند طلب الاختزال).
        </div>
      </div>

      <div className="sec-head">السؤال الأول — اختيار من متعدد</div>
      {model.mcq.map((m, i) => (
        <div className="paper" key={i}>
          <div className="line"><b>السؤال الأول · {i + 1}</b><span>14 درجة</span></div>
          <h3><Rich s={m.q} /></h3>
          <div className="choices">
            {m.o.map((o, k) => (
              <div key={k} className={"choice" + (k === m.a ? " correct" : "")}><b>{LETTERS[k]}</b><span><Rich s={o} /></span></div>
            ))}
          </div>
          <Steps s={m.s} />
        </div>
      ))}

      <div className="sec-head">السؤال الثاني — أكمل</div>
      {model.blanks.map((b, i) => (
        <div className="paper" key={i}>
          <div className="line"><b>السؤال الثاني · {i + 1}</b><span>10 درجات</span></div>
          <h3><Rich s={b.q.replace(/___/g, "......")} /></h3>
          {b.kind === "v" ? (
            <span className="final">✔ الجواب: <bdi dir="ltr">{b.ans![0]}</bdi></span>
          ) : (
            <span className="final">✔ الفراغات بالترتيب: {b.gaps!.map((g, k) => <span key={k}>{k > 0 && " ، "}«{g.o[g.a]}»</span>)}</span>
          )}
          <Steps s={b.s} />
        </div>
      ))}

      <div className="sec-head">التمارين</div>
      {model.ex.map((t, i) => <TaskView key={i} task={t} per={75} title={`التمرين ${ORD[i]}`} />)}

      <div className="sec-head">المسائل</div>
      {model.pb.map((t, i) => <TaskView key={i} task={t} per={100} title={`المسألة ${["الأولى", "الثانية", "الثالثة"][i]}`} />)}
    </div>
  );
}

export function TeacherBadge() {
  return <span className="badge"><ShieldCheck size={18} /> وضع المعلم مفعّل</span>;
}
