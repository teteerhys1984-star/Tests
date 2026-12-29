import { useState } from "react";
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Calculator, CheckCircle2, ClipboardList, CloudCheck,
  Download, FlaskConical, GraduationCap, LockKeyhole, ShieldUser, UserRound, Volume2, VolumeX, RotateCcw,
} from "lucide-react";
import { models, groupMarks, TOTAL } from "./exams";
import { answered, bkey, blank, branchScore, load, modelOf, save, totalScore, type Ans, type Attempt } from "./grade";
import { Text } from "./MathText";
import { Contact } from "./Contact";
import { Solver } from "./Solve";
import { Figure, Teacher, report } from "./Teacher";
import { Academy } from "./Academy";
import imgA from "./assets/a.jpg";
import imgB from "./assets/b.jpg";
import imgC from "./assets/c.jpg";
import imgD from "./assets/d.jpg";
import imgE from "./assets/e.jpg";
import imgF from "./assets/f.jpg";

const ART: Record<string, string> = { a: imgA, b: imgB, c: imgC, d: imgD, e: imgE, f: imgF };
type Page = "home" | "exam" | "result" | "login" | "teacher" | "academy";
type Pos = { g: number; b: number };

function sound(end: boolean) {
  try {
    const ctx = new AudioContext();
    [440, end ? 880 : 660].forEach((f, j) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + j * 0.14;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
      if (j) o.onended = () => ctx.close();
    });
  } catch {
    /* الصوت غير متاح */
  }
}

export default function App() {
  const [mid, setMid] = useState<string>(() => modelOf(load("m7-model", "a")).id);
  const [drafts, setDrafts] = useState<Record<string, Attempt>>(() => load("m7-drafts", {}));
  const [page, setPage] = useState<Page>("home");
  const [pos, setPos] = useState<Pos>({ g: 0, b: 0 });
  const [mute, setMute] = useState<boolean>(() => load("m7-mute", false));
  const [err, setErr] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [done, setDone] = useState<Attempt | null>(null);
  const [help, setHelp] = useState(false);

  const model = modelOf(mid);
  const draft = drafts[mid];
  const group = model.groups[pos.g];
  const branch = group.branches[pos.b];
  const total = model.groups.reduce((s, g) => s + g.branches.length, 0);
  const count = model.groups.reduce((s, g, gi) => s + g.branches.filter((b, bi) => answered(b, draft?.work[bkey(gi, bi)])).length, 0);
  const flat = model.groups.flatMap((g, gi) => g.branches.map((_, bi) => ({ g: gi, b: bi })));
  const index = flat.findIndex((p) => p.g === pos.g && p.b === pos.b);

  function go(p: Page) {
    setPage(p);
    setErr(false);
    window.scrollTo(0, 0);
  }
  function move(p: Pos) {
    setPos(p);
    setHelp(false);
  }
  function chooseModel(id: string) {
    setMid(id);
    save("m7-model", id);
    setPos({ g: 0, b: 0 });
    setHelp(false);
    setErr(false);
  }
  function storeDrafts(next: Record<string, Attempt>) {
    setDrafts(next);
    save("m7-drafts", next);
  }
  function edit(ans: Ans) {
    const d = draft ?? blank(mid);
    storeDrafts({ ...drafts, [mid]: { ...d, work: { ...d.work, [bkey(pos.g, pos.b)]: ans } } });
  }
  function submit() {
    if (!draft) return;
    if (count < total && !confirm(`بقي ${total - count} فرعاً بلا إجابة. هل تريد التسليم؟`)) return;
    const final = { ...draft, date: new Date().toLocaleString("ar-SY-u-nu-latn") };
    save("m7-attempts", [final, ...load<Attempt[]>("m7-attempts", [])]);
    const next = { ...drafts };
    delete next[mid];
    storeDrafts(next);
    setDone(final);
    if (!mute) sound(true);
    go("result");
  }
  const tabsVisible = page === "home" || page === "exam";

  return (
    <div className="app" data-model={mid}>
      <Contact top />
      <header>
        <div className="between">
          <div className="brand">
            <span>
              <Calculator size={27} />
            </span>
            الرياضيات
            <i />
            <small>الصف السابع</small>
          </div>
          <div className="row">
            <button className="audio" aria-label={mute ? "تشغيل الصوت" : "كتم الصوت"} onClick={() => { save("m7-mute", !mute); setMute(!mute); }}>
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            {page === "teacher" || page === "login" || page === "academy" ? (
              <button onClick={() => go("home")}>
                <ArrowRight />
                النماذج
              </button>
            ) : null}
            {page !== "academy" && (
              <button onClick={() => go("academy")}>
                <FlaskConical />
                <span className="hide-sm">الأكاديمية التفاعلية</span>
                <span className="show-sm">المختبر</span>
              </button>
            )}
            {page !== "teacher" && page !== "login" && (
              <button onClick={() => go(unlocked ? "teacher" : "login")}>
                <ShieldUser />
                منطقة المعلّم
              </button>
            )}
          </div>
        </div>
      </header>

      {tabsVisible && (
        <nav className="models" role="tablist" aria-label="النماذج">
          {models.map((m) => (
            <button
              role="tab"
              aria-selected={m.id === mid}
              key={m.id}
              data-model={m.id}
              className={m.id === mid ? "model-tab on" : "model-tab"}
              onClick={() => { chooseModel(m.id); go("home"); }}
            >
              <img src={ART[m.id]} alt="" />
              <span>
                <b>
                  النموذج <bdi className="num">{m.letter}</bdi>
                </b>
                <em dir="ltr">{m.theme}</em>
              </span>
            </button>
          ))}
        </nav>
      )}

      {page === "home" || page === "login" ? (
        <main className="welcome">
          <section className="landing">
            <form
              key={page + mid}
              onSubmit={(e) => {
                e.preventDefault();
                const v = String(new FormData(e.currentTarget).get("entry") || "").trim();
                if (!v) return setErr(true);
                if (page === "login") {
                  if (v !== "somer173") return setErr(true);
                  setUnlocked(true);
                  go("teacher");
                } else {
                  const keep = draft && draft.name === v ? draft : blank(mid, v);
                  storeDrafts({ ...drafts, [mid]: keep });
                  move({ g: 0, b: 0 });
                  if (!mute) sound(false);
                  go("exam");
                }
              }}
            >
              <div className="badge">
                <GraduationCap />
                {page === "login" ? "دخول خاص" : <>الصف السابع • {model.themeAr}</>}
              </div>
              <h1>
                {page === "login" ? "منطقة المعلّم" : <>اختبار الرياضيات <bdi className="num accent">{model.letter}</bdi></>}
              </h1>
              {page === "home" && (
                <>
                  <p className="sub">امتحان الفصل الأول • الوحدات <bdi className="num" dir="ltr">1–4</bdi> • والتناسب في المختبر</p>
                  <div className="facts">
                    <span><ClipboardList /> <bdi className="num">7</bdi> أقسام</span>
                    <i />
                    <span><Award /> <bdi className="num">{TOTAL}</bdi> درجة</span>
                    <i />
                    <span><CheckCircle2 /> <bdi className="num">{total}</bdi> فرعاً</span>
                  </div>
                </>
              )}
              <label>
                {page === "login" ? "كلمة المرور" : "اسم الطالب"}
                <div className="entry">
                  {page === "login" ? <LockKeyhole /> : <UserRound />}
                  <input
                    required
                    maxLength={90}
                    name="entry"
                    autoComplete="off"
                    type={page === "login" ? "password" : "text"}
                    defaultValue={page === "home" ? draft?.name : ""}
                    placeholder={page === "login" ? "أدخل كلمة المرور" : "أدخل اسمك الكامل"}
                    onChange={() => setErr(false)}
                  />
                </div>
              </label>
              {err && <small role="alert">{page === "login" ? "كلمة المرور غير صحيحة" : "يرجى كتابة اسم الطالب"}</small>}
              <button className="primary start">
                {page === "login" ? "دخول" : draft ? "متابعة الاختبار" : "بدء الاختبار"}
                <ArrowLeft />
              </button>
              {page === "home" && (
                <div className="auto">
                  <CloudCheck />
                  يتم حفظ إجاباتك تلقائياً
                </div>
              )}
            </form>
            <div className="art">
              <img src={ART[mid]} alt={`رسم إبداعي رياضي للنموذج ${model.letter}`} />
              <span className="float f1" dir="ltr">π</span>
              <span className="float f2" dir="ltr">½</span>
              <span className="float f3" dir="ltr">x²</span>
            </div>
          </section>
        </main>
      ) : (
        <main className="content">
          {page === "exam" && draft ? (
            <>
              <section className="box nav">
                <div className="between">
                  <strong><UserRound /> {draft.name} — النموذج <bdi className="num">{model.letter}</bdi></strong>
                  <small>الفروع المُجابة: <bdi className="num" dir="ltr">{count} / {total}</bdi></small>
                  <button className="primary" onClick={submit}>تسليم الاختبار</button>
                </div>
                <div className="progress"><span style={{ width: `${(100 * count) / total}%` }} /></div>
                <div className="numbers" role="tablist">
                  {model.groups.map((g, gi) => {
                    const n = g.branches.filter((b, bi) => answered(b, draft.work[bkey(gi, bi)])).length;
                    return (
                      <button
                        role="tab"
                        aria-selected={gi === pos.g}
                        key={g.key}
                        className={gi === pos.g ? "selected" : n === g.branches.length ? "done" : n ? "part" : ""}
                        onClick={() => move({ g: gi, b: 0 })}
                      >
                        {g.short}
                      </button>
                    );
                  })}
                </div>
                <small>الأخضر مكتمل، والملوّن الفاتح جزئي</small>
              </section>

              <section className="box">
                <div className="between">
                  <h2>{group.head} <small>(<bdi className="num">{groupMarks(group)}</bdi> درجة)</small></h2>
                  <button onClick={() => setHelp(!help)} aria-expanded={help}>
                    <BookOpen /> {help ? "إغلاق الشرح" : "شرح الفكرة"}
                  </button>
                </div>
                <p className="intro"><Text s={group.intro} /></p>
                <div className="branch-tabs" role="tablist">
                  {group.branches.map((b, bi) => (
                    <button
                      role="tab"
                      aria-selected={bi === pos.b}
                      key={bi}
                      className={bi === pos.b ? "selected" : answered(b, draft.work[bkey(pos.g, bi)]) ? "done" : ""}
                      onClick={() => move({ g: pos.g, b: bi })}
                    >
                      <bdi dir="ltr" className="num">{b.tab}</bdi>
                    </button>
                  ))}
                </div>
                {help && <div className="help"><Academy key={group.key} only={group.lab} /></div>}
                {(group.para || group.circle || (group.grid && pos.b === 2)) && (
                  <div className="fig-wrap"><Figure g={group} /></div>
                )}
                <Solver key={`${mid}-${pos.g}-${pos.b}`} group={group} branch={branch} ans={draft.work[bkey(pos.g, pos.b)]} set={edit} />
                <div className="between bottom">
                  <button disabled={index === 0} onClick={() => move(flat[index - 1])}><ArrowRight /> السابق</button>
                  <small><CloudCheck /> تم الحفظ</small>
                  {index === flat.length - 1 ? (
                    <button className="primary" onClick={submit}>تسليم الاختبار</button>
                  ) : (
                    <button className="primary" onClick={() => move(flat[index + 1])}>التالي <ArrowLeft /></button>
                  )}
                </div>
              </section>
            </>
          ) : page === "teacher" && unlocked ? (
            <Teacher modelId={mid} pick={chooseModel} />
          ) : page === "academy" ? (
            <section className="box">
              <h2><FlaskConical /> الأكاديمية التفاعلية والإثرائية</h2>
              <p>شرح مستفيض ومختبرات حيّة لدروس الوحدات <bdi className="num" dir="ltr">1–4</bdi> ودرس التناسب من الوحدة الخامسة.</p>
              <Academy />
            </section>
          ) : page === "result" && done ? (
            <>
              <section className="box summary">
                <h2>نتيجة الاختبار • {done.name}</h2>
                <div className="score-ring" style={{ ["--p" as string]: (100 * totalScore(done)) / TOTAL }}>
                  <bdi dir="ltr" className="num">{totalScore(done)} / {TOTAL}</bdi>
                </div>
                <div className="result-grid">
                  {modelOf(done.model).groups.map((g, gi) => (
                    <div key={g.key}>
                      <b>{g.short}</b>
                      <bdi dir="ltr" className="num">{g.branches.reduce((s, b, bi) => s + branchScore(done, gi, bi, b), 0)} / {groupMarks(g)}</bdi>
                    </div>
                  ))}
                </div>
                <p>الحلول المفصّلة محفوظة في منطقة المعلّم.</p>
                <div className="row center">
                  <button className="primary" onClick={() => report(done)}><Download /> تحميل التقرير TXT</button>
                  <button onClick={() => go("home")}><RotateCcw /> العودة إلى النماذج</button>
                </div>
              </section>
            </>
          ) : null}
        </main>
      )}
      <Contact />
    </div>
  );
}
