"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, House, LockKeyhole, Printer, Save } from "lucide-react";
import { SECTIONS, questions, sectionTotals, type Answers } from "@/lib/exam";
import type { PublicKey } from "@/lib/publicKeys";
import type { Source } from "@/lib/keys";
import { ReviewQuestion, sum } from "../review";

type Row = {
  id: number;
  result: { name: string; answers: Answers; scores: Record<string, number>; total: number; geo: number; alg: number };
  hits: Record<string, boolean[]>;
};
type Tab = "list" | "paper" | "key" | "review";

export default function Teacher() {
  const [pass, setPass] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [keys, setKeys] = useState<Record<string, PublicKey>>({});
  const [sources, setSources] = useState<Record<string, Source>>({});
  const [rows, setRows] = useState<Row[]>([]);
  const [tab, setTab] = useState<Tab>("list");
  const [cur, setCur] = useState<Row | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState(false);

  async function call(extra: object = {}) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/teacher", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pass, ...extra }) });
      if (!res.ok) {
        setError(res.status === 403 ? "كلمة المرور غير صحيحة" : "تعذّر الحفظ، حاول مجدداً");
        return null;
      }
      const data = await res.json();
      setKeys(Object.fromEntries((data.keys as PublicKey[]).map((k) => [k.id, k])));
      setSources(data.sources);
      setRows(data.rows);
      setAuthed(true);
      return data.rows as Row[];
    } catch {
      setError("تعذّر الاتصال بالخادم، حاول مجدداً");
      return null;
    } finally {
      setBusy(false);
    }
  }
  const emptyScores = Object.fromEntries(questions.flatMap((q) => q.parts.map((p) => [p.id, 0])));
  const sums = (sc: Record<string, number>) => {
    const geo = sum(questions.filter((q) => q.section === 0).flatMap((q) => q.parts.map((p) => sc[p.id] ?? 0)));
    const alg = sum(questions.filter((q) => q.section === 1).flatMap((q) => q.parts.map((p) => sc[p.id] ?? 0)));
    return { geo, alg, total: geo + alg };
  };
  const t = sums(scores);

  return (
    <>
      <header>
        <div>
          <div className="brand">
            <span>
              <LockKeyhole size={24} />
            </span>
            منطقة المعلم
          </div>
          <div className="tools">
            <Link href="/">
              <House size={18} />
              واجهة الطالب
            </Link>
          </div>
        </div>
      </header>

      {!authed ? (
        <main className="landing">
          <div className="cover" style={{ gridTemplateColumns: "1fr", maxWidth: 520 }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                call();
              }}
            >
              <div className="badge">
                <LockKeyhole size={21} />
                منطقة المعلم
              </div>
              <h1>دخول المعلم</h1>
              <label htmlFor="pw">كلمة المرور</label>
              <div className="input">
                <LockKeyhole />
                <input id="pw" required type="password" maxLength={90} placeholder="أدخل كلمة المرور" value={pass} onChange={(e) => setPass(e.target.value)} />
              </div>
              <button className="primary" disabled={busy}>
                تسجيل الدخول
                <ArrowLeft />
              </button>
              {error && <p role="alert">{error}</p>}
            </form>
          </div>
        </main>
      ) : (
        <main className="workspace">
          <div className="paper">
            <h2>منطقة المعلم</h2>
            <div className="tools">
              {(
                [
                  ["list", "المحاولات"],
                  ["paper", "الاختبار والإجابات النموذجية"],
                  ["key", "معايير التصحيح والمصادر"],
                ] as [Tab, string][]
              ).map(([k, s]) => (
                <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
                  {s}
                </button>
              ))}
              <button onClick={() => window.print()}>
                <Printer />
                طباعة
              </button>
            </div>
          </div>

          {tab === "list" && (
            <div className="paper">
              <h3>نتائج الطلاب</h3>
              {!rows.length
                ? "لا توجد محاولات بعد"
                : rows.map((row) => (
                    <button
                      key={row.id}
                      className="record"
                      onClick={() => {
                        setCur(row);
                        setScores({ ...emptyScores, ...row.result.scores });
                        setSaved(false);
                        setTab("review");
                      }}
                    >
                      {row.result.name}
                      <span dir="ltr">
                        {SECTIONS[0]} {row.result.geo} · {SECTIONS[1]} {row.result.alg}
                      </span>
                      <b dir="ltr">{row.result.total} / 100</b>
                    </button>
                  ))}
            </div>
          )}

          {tab === "review" && cur && (
            <>
              <div className="paper">
                <h2>{cur.result.name}</h2>
                <h2>
                  <bdi dir="ltr">{t.total} / 100</bdi> · {SECTIONS[0]} <bdi dir="ltr">{t.geo}/{sectionTotals[0]}</bdi> · {SECTIONS[1]} <bdi dir="ltr">{t.alg}/{sectionTotals[1]}</bdi>
                </h2>
                <small>يمكن تعديل علامة أي فرع كتابي (البراهين) ثم حفظ المراجعة. التصحيح الآلي للبراهين يعتمد على معايير الكلمات المفتاحية، فراجعها يدوياً.</small>
                <div className="teacher-actions">
                  <button onClick={() => setTab("list")}>
                    <ArrowLeft />
                    رجوع
                  </button>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={async () => {
                      const r = await call({ id: cur.id, scores });
                      if (r) {
                        setSaved(true);
                        const upd = r.find((x) => x.id === cur.id);
                        if (upd) setCur(upd);
                      }
                    }}
                  >
                    <Save />
                    حفظ المراجعة
                  </button>
                  {saved && <span className="state-tag ok">تم الحفظ</span>}
                </div>
                {error && <p role="alert">{error}</p>}
              </div>
              {questions.map((q) => (
                <ReviewQuestion
                  key={q.id}
                  q={q}
                  answers={cur.result.answers}
                  scores={scores}
                  keys={keys}
                  hits={cur.hits}
                  source={sources[q.id]}
                  edit={(id, v) => {
                    setSaved(false);
                    setScores((s) => ({ ...s, [id]: v }));
                  }}
                />
              ))}
            </>
          )}

          {(tab === "paper" || tab === "key") && (
            <>
              <div className="paper">
                <h2>اختبار الرياضيات — الصف الثامن</h2>
                جميع الأسئلة إلزامية · المجموع: {sectionTotals[0]} + {sectionTotals[1]} = 100 درجة
                {tab === "key" && (
                  <p>
                    يُصحَّح كل فرع آلياً: الأعداد والعبارات بالمكافئ الرياضي (القيمة والصيغة المطلوبة)، والاختيار بمطابقة الخيار، والبراهين بمعايير محددة لكل خطوة وتعليل مع قبول صياغات بديلة. تُمنح العلامة الجزئية لكل معيار متحقق. راجع البراهين يدوياً قبل اعتماد النتيجة.
                  </p>
                )}
              </div>
              {questions.map((q) => (
                <ReviewQuestion key={q.id} q={q} answers={{} as Answers} scores={{}} keys={keys} source={sources[q.id]} bare />
              ))}
            </>
          )}
        </main>
      )}
    </>
  );
}
