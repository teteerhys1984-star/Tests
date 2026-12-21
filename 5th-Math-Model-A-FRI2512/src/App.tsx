import { useState } from "react";
import {
  Calculator,
  Volume2,
  VolumeX,
  LockKeyhole,
  UserRound,
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  Phone,
  ClipboardList,
  Award,
  Info,
  Printer,
  Download,
  Check,
  CloudCheck,
} from "lucide-react";
import {
  groups,
  grade,
  questions as qs,
  titles,
  score,
  intro,
  done,
  sum,
  id,
  type Work,
} from "./exam";
import { M, T, Panel, Table, Figure } from "./Tools";
type Attempt = { name: string; w: Work; i: number };
const fresh: Attempt = { name: "", w: {}, i: 0 };
const read = (k: string) => JSON.parse(localStorage.getItem(k) || "null");
const save = (k: string, x: unknown) =>
  localStorage.setItem(k, JSON.stringify(x));
const total = (g: number) => sum(groups[g].map((n) => qs[n].max));
const possible = sum(groups.map((_, g) => total(g)));
const earned = (i: number, w: Work) => sum(grade(i, w));
const branch = (i: number) => groups[qs[i].g].indexOf(i) + 1;
const fig = (g: number) => [2, 6, 7, 8].includes(g);
function status(i: number, w: Work) {
  return earned(i, w) === qs[i].max
    ? "صحيح"
    : qs[i].fields.some((_, j) => w[id(i, j)]?.trim()) || w[id(i, 9)]?.trim()
      ? "غير صحيح"
      : "دون إجابة";
}
function Review({
  attempt,
  blank = false,
  adjust,
}: {
  attempt?: Attempt;
  blank?: boolean;
  adjust?: (key: string, v: string) => void;
}) {
  const w = attempt?.w || {},
    mark = score(w);
  function download() {
    const lines = [
      `الرياضيات — ${attempt!.name}`,
      `${mark}/100 — ${mark}%`,
      ...["صحيح", "غير صحيح", "دون إجابة"].map(
        (t) => t + ": " + qs.filter((_, i) => status(i, w) === t).length,
      ),
    ];
    qs.forEach((q, i) => {
      if (branch(i) === 1)
        lines.push(
          `\nالسؤال ${titles[q.g]}: ${sum(groups[q.g].map((n) => earned(n, w)))}/${total(q.g)}`,
          intro[q.g],
        );
      lines.push(
        `${branch(i)}. ${q.text} — ${earned(i, w)}/${q.max}`,
        w[id(i, 8)] || "",
        w[id(i, 9)] || "",
        ...q.fields.map(
          (f, j) =>
            `${f.label}: ${w[id(i, j)] || "—"} | ${grade(i, w)[j]}/${f.marks} | النموذج: ${f.key.split("|")[0]}`,
        ),
        q.solution,
      );
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF" + lines.join("\n").split("$").join("")], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const latin = Array.from(attempt!.name)
      .map(
        (c) =>
          "a b t th j h kh d dh r z s sh s d t z a gh f q k l m n h w y a a e h a".split(
            " ",
          )["ابتثجحخدذرزسشصضطظعغفقكلمنهويأآإةى".indexOf(c)] || c,
      )
      .join("")
      .replace(/[^a-z0-9]+/gi, "-");
    a.download = `result-${latin}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  }
  return (
    <>
      <section className="box summary">
        <h1>
          {attempt
            ? "نتيجة الاختبار"
            : blank
              ? "اختبار الرياضيات"
              : "سلم التصحيح"}{" "}
          {attempt && "— " + attempt.name}
        </h1>
        {attempt ? (
          <>
            <h2 dir="ltr">
              {mark} / 100 · {mark}%
            </h2>
            <div className="row wrap">
              {["صحيح", "غير صحيح", "دون إجابة"].map((t) => (
                <strong key={t}>
                  {t}: {qs.filter((_, i) => status(i, w) === t).length}
                </strong>
              ))}
            </div>
            <p>
              العدّ حسب الفروع. التصحيح الآلي للتعليلات وطرق الحل البديلة قابل
              لمراجعة المعلّم. الفرع غير المكتمل الدرجة قد يحصل على درجات جزئية.
            </p>
          </>
        ) : (
          <p>جميع الأسئلة إلزامية · المجموع {possible} درجة</p>
        )}
        {!attempt && !blank && (
          <p>
            تُجمع درجات البنود الصحيحة فقط. لكل خطوة محسوبة درجتها المستقلة،
            ويكفي أحد البدائل المدرجة. تُقبل الكسور المكافئة مع مراعاة الصيغة
            المطلوبة. للإحداثي الواحد الصحيح في الكتابة درجة، وللنقطة المرسومة
            درجتان عند تطابق الإحداثيين. للترتيب درجة لكل موضع صحيح ودرجة
            للاكتمال. لا تُحسب الخاصية المكررة. راجع التعليل الحر وطرق الحل
            الأخرى يدويًا، فالتصحيح الآلي محدود بالصيغ المدعومة.
          </p>
        )}
        <div className="row wrap screen">
          {attempt && (
            <button className="active" onClick={download}>
              <Download /> تنزيل تقرير TXT
            </button>
          )}
          <button onClick={() => print()}>
            <Printer /> طباعة
          </button>
        </div>
      </section>
      {groups.map((group, g) => (
        <section key={g} className="box review">
          <h2>
            السؤال {titles[g]} ·{" "}
            {attempt && `${sum(group.map((n) => earned(n, w)))} من `}
            {total(g)} درجة
          </h2>
          <small>
            الصفحة {g < 6 ? "1 · الصورتان 1 و3" : "2 · الصورتان 2 و4"}
          </small>
          <p>
            <T s={intro[g]} />
          </p>
          {fig(g) && <Figure i={group[0]} w={w} />}
          {g === 6 && <Table w={w} />}
          {group.map((i) => {
            const q = qs[i];
            return (
              <article key={i}>
                <h3>
                  {branch(i)}. <T s={q.text} /> —{" "}
                  {attempt && `${earned(i, w)} من `}
                  {q.max} د
                </h3>
                {q.fields[0].options.length > 0 && (
                  <div className="row wrap">
                    {q.fields[0].options.map((o) => (
                      <M key={o} s={o} />
                    ))}
                  </div>
                )}
                {w[id(i, 8)] && (
                  <div>
                    القانون: <Answer s={w[id(i, 8)]} />
                  </div>
                )}
                {w[id(i, 9)] && (
                  <div>
                    مساحة الحساب: <Answer s={w[id(i, 9)]} />
                  </div>
                )}
                {!blank && (
                  <>
                    {q.fields.map((f, j) => (
                      <div key={j} className="criterion">
                        <strong>
                          <T s={f.label} />
                        </strong>{" "}
                        ({attempt && `${grade(i, w)[j]} من `}
                        {f.marks} د){" "}
                        {attempt && (
                          <>
                            {" "}
                            · إجابتك: <Answer s={w[id(i, j)] || "—"} />
                          </>
                        )}
                        {adjust &&
                          ["prop", "reason", "step", "right"].includes(
                            f.kind,
                          ) &&
                          w[id(i, j)]?.trim() && (
                            <label className="screen">
                              مراجعة الدرجة{" "}
                              <select
                                value={w["review:" + id(i, j)] ?? ""}
                                onChange={(e) =>
                                  adjust("review:" + id(i, j), e.target.value)
                                }
                              >
                                <option value="">تلقائي</option>
                                {Array.from({ length: f.marks + 1 }, (_, m) => (
                                  <option key={m}>{m}</option>
                                ))}
                              </select>
                            </label>
                          )}
                        <div className="model">
                          {f.kind === "step"
                            ? "خطوة مقبولة"
                            : "الإجابة النموذجية"}
                          :{" "}
                          {f.key
                            .split("|")
                            .slice(0, attempt ? 1 : undefined)
                            .map((a, n) => (
                              <span key={n}>
                                {n ? " أو " : ""}
                                <M s={a} />
                              </span>
                            ))}
                        </div>
                      </div>
                    ))}
                    <p>
                      <b>الحل: </b>
                      <T s={q.solution} />
                    </p>
                  </>
                )}
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}
function Answer({ s }: { s: string }) {
  return (
    <>
      {s.split("\n").map((l, n) => (
        <div key={n}>
          <M s={l} />
        </div>
      ))}
    </>
  );
}
function Footer() {
  return (
    <footer>
      <div className="row">
        <strong>المهندس سومر شاهين</strong>
        <i />
        <a href="tel:0930215022" dir="ltr">
          0930215022 <Phone size={16} />
        </a>
        <a aria-label="واتساب" href="https://wa.me/963930215022">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="#12b76a">
            <path d="M12.04 2a9.83 9.83 0 0 0-8.51 14.76L2 22.2l5.58-1.46A9.83 9.83 0 1 0 12.04 2Zm0 1.66a8.18 8.18 0 1 1-4.18 15.2l-.3-.18-3.3.87.89-3.22-.2-.32a8.18 8.18 0 0 1 7.09-12.35Zm-3.45 3.6c-.19 0-.5.07-.76.36-.26.28-1 1-1 2.4s1.03 2.76 1.17 2.95c.15.19 2.02 3.08 4.9 4.31 2.41 1.04 2.9.83 3.43.78.52-.05 1.69-.7 1.93-1.37.24-.67.24-1.24.17-1.36-.07-.12-.26-.2-.55-.34l-1.98-.95c-.27-.1-.46-.15-.65.14-.2.29-.74.94-.91 1.13-.17.19-.34.22-.63.07-1.71-.85-2.83-1.53-3.97-3.46-.3-.51.3-.48.86-1.59.1-.19.05-.36-.02-.5l-.89-2.16c-.23-.56-.47-.4-.65-.41Z" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
function audio(end: boolean) {
  try {
    const c = new AudioContext();
    (end ? [523, 659, 784] : [523, 784]).forEach((hz, n) => {
      const o = c.createOscillator(),
        a = c.createGain(),
        t = c.currentTime + n * 0.13;
      o.frequency.value = hz;
      o.connect(a);
      a.connect(c.destination);
      a.gain.setValueAtTime(0.1, t);
      a.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.start(t);
      o.stop(t + 0.36);
    });
  } catch {}
}
export default function App() {
  const [draft, setDraft] = useState<Attempt>(() => read("draft") || fresh),
    [page, pageSet] = useState(() => (read("draft") ? "exam" : "home")),
    [muted, mute] = useState(!!read("mute")),
    [name, setName] = useState(""),
    [error, fail] = useState(""),
    [records, setRecords] = useState<Attempt[]>(() => read("attempts") || []),
    [selected, pick] = useState(0),
    [tab, open] = useState("attempts");
  const { w, i } = draft,
    q = qs[i],
    g = q.g,
    login = page === "login",
    teacher = page === "teacher";
  function go(p: string) {
    pageSet(p);
    fail("");
    setName("");
    window.scrollTo(0, 0);
  }
  function update(x: Attempt) {
    setDraft(x);
    save("draft", x);
  }
  function jump(n: number) {
    update({ ...draft, i: n });
    window.scrollTo(0, 0);
  }
  function edit(k: string, v: string) {
    update({ ...draft, w: { ...w, [k]: v } });
  }
  function submit() {
    if (!muted) audio(true);
    const all = [draft, ...records];
    save("attempts", all);
    setRecords(all);
    localStorage.removeItem("draft");
    setDraft(fresh);
    pick(0);
    go("result");
  }
  return (
    <>
      <header>
        <div className="bar row">
          <div className="brand row">
            <span>
              <Calculator size={28} />
            </span>
            الرياضيات
          </div>
          <div className="row">
            <button
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              onClick={() => {
                mute(!muted);
                save("mute", !muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            {page === "home" ? (
              <button onClick={() => go("login")}>
                <LockKeyhole size={18} />
                منطقة المعلّم
              </button>
            ) : page !== "exam" ? (
              <button
                onClick={() => {
                  open("attempts");
                  go("home");
                }}
              >
                <ArrowRight size={18} /> الرئيسية
              </button>
            ) : (
              <strong>{draft.name}</strong>
            )}
          </div>
        </div>
      </header>
      {page === "home" || login ? (
        <main className="welcome">
          <div className="landing">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (login) {
                  if (name === "somer173") go("teacher");
                  else fail("كلمة المرور غير صحيحة");
                } else if (name.trim()) {
                  update({ ...fresh, name: name.trim() });
                  if (!muted) audio(false);
                  go("exam");
                } else fail("يرجى كتابة اسم الطالب");
              }}
            >
              <div className="grade">
                <GraduationCap size={21} /> الصف الخامس
              </div>
              <h1>
                {login ? (
                  "منطقة المعلّم"
                ) : (
                  <>
                    اختبار <em>الرياضيات</em>
                  </>
                )}
              </h1>
              {!login && (
                <div className="stats row">
                  <ClipboardList size={20} /> 9 أسئلة <i />
                  <Award size={21} /> 100 درجة
                </div>
              )}
              <label htmlFor="student">
                {login ? "كلمة المرور" : "اسم الطالب"}
              </label>
              <div className="input">
                {login ? <LockKeyhole /> : <UserRound />}
                <input
                  id="student"
                  type={login ? "password" : "text"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  placeholder={login ? "أدخل كلمة المرور" : "اكتب اسمك هنا"}
                />
              </div>
              {error && <div role="alert">{error}</div>}
              <button className="start">
                {login ? "دخول" : "ابدأ الاختبار"}
                <ArrowLeft />
              </button>
              {!login && (
                <small className="row">
                  <Info size={17} /> جميع الأسئلة إلزامية
                </small>
              )}
            </form>
            <div className="art" />
          </div>
        </main>
      ) : (
        <main className="container">
          {page === "exam" ? (
            <>
              <div className="box nav">
                <div className="row wrap">
                  <b>الأسئلة</b>
                  {groups.map((a, n) => (
                    <button
                      key={n}
                      onClick={() => jump(a[0])}
                      className={
                        g === n
                          ? "active"
                          : a.every((t) => done(t, w))
                            ? "filled"
                            : ""
                      }
                    >
                      {n + 1}
                    </button>
                  ))}
                  <span className="row">
                    <CloudCheck size={19} /> محفوظ تلقائيًا
                  </span>
                </div>
              </div>
              <div className="box sheet" key={i}>
                <div className="row wrap heading">
                  <h2>السؤال {titles[g]}</h2>
                  <span>{total(g)} درجة</span>
                  <div className="row wrap">
                    الفروع{" "}
                    {groups[g].map((n) => (
                      <button
                        key={n}
                        onClick={() => jump(n)}
                        className={
                          i === n ? "active" : done(n, w) ? "filled" : ""
                        }
                      >
                        {branch(n)}
                        {done(n, w) && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="examgrid">
                  <div className="prompt">
                    <p>
                      <T s={intro[g]} />
                    </p>
                    <h3>
                      <T s={q.text} /> <small>({q.max} د)</small>
                    </h3>
                    <Figure i={i} w={w} edit={edit} />
                    {g === 6 && (
                      <Table
                        w={w}
                        choose={
                          i === 18
                            ? (j) =>
                                document.getElementById(`entry-${j}`)?.focus()
                            : undefined
                        }
                      />
                    )}
                    <div className="choices">
                      {q.fields[0].options.map((v, j) => (
                        <button
                          key={v}
                          onClick={() => edit(id(i, 0), v)}
                          className={w[id(i, 0)] === v ? "filled" : ""}
                        >
                          <span>{"أبجد"[j]}</span>
                          <M s={v} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <Panel i={i} w={w} edit={edit} />
                </div>
                <div className="bottom row wrap">
                  <button disabled={!i} onClick={() => jump(i - 1)}>
                    <ArrowRight />
                    السابق
                  </button>
                  {i < 28 && (
                    <button className="active" onClick={() => jump(i + 1)}>
                      التالي
                      <ArrowLeft />
                    </button>
                  )}
                  <small>
                    أُجيب عن {qs.filter((_, n) => done(n, w)).length} من 29 فرعًا
                    · جميع الفروع إلزامية
                  </small>
                  <button className="submit" onClick={submit}>
                    تسليم الاختبار
                  </button>
                </div>
              </div>
            </>
          ) : teacher ? (
            <>
              <section className="box screen">
                <h2>منطقة المعلّم</h2>
                <div className="row wrap">
                  {["المحاولات", "سلم التصحيح", "ورقة الاختبار"].map((t, j) => (
                    <button
                      key={t}
                      className={
                        tab === ["attempts", "key", "blank"][j] ? "active" : ""
                      }
                      onClick={() => open(["attempts", "key", "blank"][j])}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {tab === "attempts" && (
                  <>
                    <p>المحاولات المحفوظة على هذا الجهاز</p>
                    {!records.length ? (
                      "لا توجد محاولات بعد"
                    ) : (
                      <select
                        value={selected}
                        onChange={(e) => pick(+e.target.value)}
                      >
                        {records.map((a, j) => (
                          <option key={j} value={j}>
                            {j + 1} · {a.name} — {score(a.w)} / 100
                          </option>
                        ))}
                      </select>
                    )}
                  </>
                )}
              </section>
              {tab === "attempts" ? (
                records[selected] && (
                  <Review
                    attempt={records[selected]}
                    adjust={(k, v) => {
                      const all = records.slice(),
                        w = { ...all[selected].w };
                      if (v === "") delete w[k];
                      else w[k] = v;
                      all[selected] = { ...all[selected], w };
                      save("attempts", all);
                      setRecords(all);
                    }}
                  />
                )
              ) : (
                <Review blank={tab === "blank"} />
              )}
            </>
          ) : (
            <Review attempt={records[0]} />
          )}
        </main>
      )}
      <Footer />
    </>
  );
}
