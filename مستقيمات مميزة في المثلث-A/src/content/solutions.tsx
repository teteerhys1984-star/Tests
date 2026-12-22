import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock, LockOpen, ShieldCheck } from "lucide-react";
import { AM, Tx, MB, r, amWrap, allowAuto } from "@/components/Math";
import { Callout, FigCard, K, P } from "@/components/ui";
import { PROBLEMS } from "@/content/problems";
import { p1Sol, p2Sol, p3Sol, p4Fig, p5Sol, p6Sol, p7KiteFig, p7Sol, p8Fig, p9Sol, p10Fig } from "@/content/pfigs";
import type { Section } from "@/content/types";
import { useTeacher } from "@/lib/teacher";
import type { Kind } from "@/lib/kits";

/* ------------------------------------------------------------------ */
/*  Gate                                                               */
/* ------------------------------------------------------------------ */
function Gate({ render }: { render: () => ReactNode }) {
  const { unlocked, unlock, lock } = useTeacher();
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [bad, setBad] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ok = unlock(pw);
    setBad(!ok);
    if (!ok) setPw("");
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md">
        <form onSubmit={submit} className="rise overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift">
          <div className="bg-gradient-to-br from-ink via-brand-dark to-brand p-7 text-center text-white">
            <div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-3xl bg-white/15 ring-4 ring-white/10 backdrop-blur">
              <Lock size={38} />
            </div>
            <h3 className="text-2xl font-extrabold">منطقة المعلّم</h3>
            <p className="mt-1 text-sm text-white/80">الحلول التفصيلية للمسائل العشر محميّة بكلمة سرّ</p>
          </div>
          <div className="space-y-4 p-6">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-ink-2">كلمة السرّ</span>
              <div className={`flex items-center gap-2 rounded-2xl border bg-paper/60 px-3 ${bad ? "border-alt ring-2 ring-alt/20" : "border-line focus-within:border-brand"}`}>
                <KeyRound size={18} className="shrink-0 text-muted" />
                <input
                  type={show ? "text" : "password"}
                  value={pw}
                  onChange={(e) => {
                    setPw(e.target.value);
                    setBad(false);
                  }}
                  dir="ltr"
                  autoComplete="off"
                  autoFocus
                  placeholder="••••••••"
                  className="w-full bg-transparent py-3 text-start text-lg tracking-widest outline-none placeholder:text-muted/60"
                  aria-label="كلمة السرّ"
                />
                <button type="button" onClick={() => setShow((s) => !s)} className="cursor-pointer text-muted hover:text-ink" aria-label={show ? "إخفاء" : "إظهار"}>
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            {bad ? <p className="pop rounded-xl bg-alt-soft px-3 py-2 text-center text-sm font-semibold text-alt-dark">كلمة السرّ غير صحيحة، حاول مرة أخرى.</p> : null}
            <button
              type="submit"
              disabled={!pw}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand py-3 text-lg font-bold text-white shadow-md transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockOpen size={20} /> فتح الحلول
            </button>
            <p className="text-center text-xs text-muted">كلمة السرّ لدى المعلّم. الحلول للمعلّم وللمراجعة بعد محاولة الطالب.</p>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-med/30 bg-med-soft/60 px-4 py-2.5 text-med-dark">
        <span className="flex items-center gap-2 font-semibold">
          <ShieldCheck size={20} /> منطقة المعلّم مفتوحة
        </span>
        <button type="button" onClick={lock} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-sm font-semibold text-ink-2 shadow-sm hover:bg-paper-2">
          <Lock size={14} /> قفل
        </button>
      </div>
      <AM>{render()}</AM>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Building blocks                                                    */
/* ------------------------------------------------------------------ */
function Part({ n, q, children }: { n: number; q: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-4 shadow-soft md:p-6">
      <div className="mb-2 flex items-start gap-3">
        <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand text-sm font-bold text-white">
          <Tx>{`$${n}$`}</Tx>
        </span>
        <div className="font-semibold leading-9 text-ink">
          <Tx>{q}</Tx>
        </div>
      </div>
      <div className="ps-0 md:ps-11">{children}</div>
    </section>
  );
}

function Ans({ children }: { children: string }) {
  return (
    <div className="mt-3 flex items-start gap-2 rounded-2xl bg-med-soft/70 px-4 py-2.5 text-med-dark">
      <CheckCircle2 size={20} className="mt-1.5 shrink-0" />
      <div className="leading-9">
        <b>الجواب: </b>
        <Tx>{children}</Tx>
      </div>
    </div>
  );
}

allowAuto(Part);

function Head({ n, kinds }: { n: number; kinds: Kind[] }) {
  const p = PROBLEMS[n - 1];
  return (
    <div className="rounded-3xl bg-gradient-to-l from-brand-soft/80 to-white p-5 ring-1 ring-line">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-ink px-3 py-0.5 text-sm font-bold text-white">
          <Tx>{`حلّ المسألة $${n}$`}</Tx>
        </span>
        <h3 className="text-lg font-extrabold text-ink">{p.title}</h3>
        {kinds.map((k) => (
          <span key={k} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium ${K[k].soft} ${K[k].dark}`}>
            <span className={`h-2 w-2 rounded-full ${K[k].bg}`} />
            {K[k].name}
          </span>
        ))}
      </div>
      <p className="leading-9 text-ink-2">
        <Tx>{p.intro}</Tx>
      </p>
    </div>
  );
}

function Lesson({ children }: { children: string }) {
  return (
    <Callout kind="tip" title="الفكرة التعليمية">
      <P>{children}</P>
    </Callout>
  );
}

/* ------------------------------------------------------------------ */
/*  Solutions                                                          */
/* ------------------------------------------------------------------ */
function S1() {
  const p = PROBLEMS[0];
  const rows: [Kind, string, string, string][] = [
    ["alt", r`$(AH)$`, r`يمرّ بالرأس $A$ + مربّع القائمة عند $H$ ⟸ $(AH)\perp(BC)$`, "الارتفاع المرسوم من $A$"],
    ["med", r`$(AM)$`, r`يمرّ بالرأس $A$ + شرطتان متماثلتان ⟸ $BM = MC$ أي $M$ منتصف $[BC]$`, "المتوسط المرسوم من $A$"],
    ["bis", r`$(AD)$`, r`يمرّ بالرأس $A$ + قوسان متماثلان ⟸ $\widehat{BAD}=\widehat{DAC}$`, "منصِّف الزاوية $\\widehat{BAC}$"],
    ["axis", r`$(\Delta)$`, r`لا يمرّ بالرأس + يمرّ بـ $M$ منتصف $[BC]$ + مربّع القائمة عند $M$`, "محور الضلع $[BC]$"],
  ];
  return (
    <div className="space-y-4">
      <Head n={1} kinds={["axis", "alt", "med", "bis"]} />
      <FigCard items={p1Sol()} w={460} maxH={360} alt="الحل الملوّن: المحور بنفسجي والارتفاع مرجاني والمتوسط تركوازي والمنصف كهرماني" caption="الشكل نفسه بعد التلوين: لكل مستقيم لونه الثابت في المنصّة." />

      <Part n={1} q={p.parts[0]}>
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[560px] text-start text-[0.97rem]">
            <thead>
              <tr className="bg-paper-2 text-ink-2">
                <th className="p-2.5 text-start">المستقيم</th>
                <th className="p-2.5 text-start">الدليل من الشكل</th>
                <th className="p-2.5 text-start">هو…</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([k, a, b, c]) => (
                <tr key={a} className="border-t border-line">
                  <td className={`p-2.5 font-bold ${K[k].dark}`}>
                    <Tx>{a}</Tx>
                  </td>
                  <td className="p-2.5 leading-8">
                    <Tx>{b}</Tx>
                  </td>
                  <td className="p-2.5">
                    <span className={`rounded-full px-3 py-0.5 font-bold text-white ${K[k].bg}`}>{K[k].name}</span>
                    <div className="mt-1 text-sm text-muted">
                      <Tx>{c}</Tx>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>
          {r`تمرّ بالرأس $A$: $(AH)$ و$(AM)$ و$(AD)$. ولا يمرّ به $(\Delta)$ — فالمحور هو الوحيد من الأربعة الذي **لا يهتمّ بالرأس**؛ يهتمّ بالضلع $[BC]$ فقط.`}
        </P>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>
          {r`$(AH)\perp(BC)$ و$(\Delta)\perp(BC)$. مستقيمان عموديان على مستقيم ثالث **متوازيان**، إذن $(AH)\parallel(\Delta)$. وهما مختلفان لأنّ $(AH)$ يمرّ بـ $A$ بينما $(\Delta)$ لا يمرّ به (المسافة بينهما $HM$).`}
        </P>
        <Ans>{r`$(AH)\parallel(\Delta)$ ومتمايزان.`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>
          {r`بقياس الشكل ($BC = 8$): $BH \approx 2.6$ و$BD \approx 3.5$ و$BM = 4$. إذن الترتيب من $B$ إلى $C$:`}
        </P>
        <MB>{r`B \;\to\; H \;\to\; D \;\to\; M \;\to\; C`}</MB>
        <p className="text-sm leading-8 text-muted">
          <Tx>{r`ملاحظة للمعلّم: في المثلث $ABC$ غير المتساوي الساقين يقع قدم المنصِّف $D$ دائماً **بين** قدم الارتفاع $H$ ومنتصف الضلع $M$. (حقيقة للإثراء، دون إلزام الطالب ببرهانها.)`}</Tx>
        </p>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`**الشرط: $AB = AC$** (مثلث متساوي الساقين رأسه $A$). **البرهان:**`}</P>
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`$AB = AC$ ⟸ $A$ على محور $[BC]$. و$M$ منتصف $[BC]$ ⟸ $M$ على المحور. فالمستقيم $(AM)$ هو **المحور** $(\Delta)$. لقد انطبق $(\Delta)$ على $(AM)$.`}</Tx>
          </li>
          <li>
            <Tx>{r`المحور عمودي على $[BC]$ إذن $(AM)\perp(BC)$ فهو **ارتفاع**، أي $(AM) = (AH)$ و$H = M$.`}</Tx>
          </li>
          <li>
            <Tx>{r`المثلثان $ABM$ و$ACM$: $AB = AC$ و$BM = MC$ و$AM$ مشترك، فهما متطابقان (SSS) وبالتالي $\widehat{BAM}=\widehat{MAC}$: $(AM)$ **منصِّف**، أي $(AM) = (AD)$ و$D = M$.`}</Tx>
          </li>
        </ul>
        <Ans>{r`عندما $AB = AC$ تنطبق $(\Delta)$ و$(AH)$ و$(AM)$ و$(AD)$ على المستقيم $(AM)$، وتتطابق $H$ و$D$ و$M$.`}</Ans>
      </Part>
      <Lesson>{r`عند التمييز ننظر إلى **سؤالين**: هل يمرّ بالرأس؟ وما العلامة المرسومة؟ وتذكّر أنّ الألوان في المنصّة للمساعدة فقط — في الامتحان تعتمد على العلامات.`}</Lesson>
    </div>
  );
}

function S2() {
  const p = PROBLEMS[1];
  return (
    <div className="space-y-4">
      <Head n={2} kinds={["axis", "alt", "med", "bis"]} />
      <FigCard items={p2Sol()} w={440} maxH={380} alt="حل المسألة الثانية: المستقيم AM يحمل الهويات الأربع، والارتفاع BK لا ينطبق على المتوسط من B" />

      <Part n={1} q={p.parts[0]}>
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`$AB = AC$ ⟸ $A$ تبعد البُعد نفسه عن $B$ وعن $C$ ⟸ $A$ على **محور** $[BC]$. و$M$ منتصف $[BC]$ فهي أيضاً على المحور. $A \neq M$، ومستقيم يمرّ بنقطتين من المحور هو المحور: $(AM)$ = محور $[BC]$. ✔`}</Tx>
          </li>
          <li>
            <Tx>{r`المحور عمودي على $[BC]$ ويمرّ بـ $A$ ⟸ $(AM)$ **ارتفاع** من $A$. ✔`}</Tx>
          </li>
          <li>
            <Tx>{r`$(AM)$ يمرّ بـ $A$ وبمنتصف $[BC]$ ⟸ **متوسط** من $A$. ✔`}</Tx>
          </li>
          <li>
            <Tx>{r`المثلثان $ABM$ و$ACM$: $AB = AC$ و$BM = MC$ و$AM$ مشترك ⟸ متطابقان ⟸ $\widehat{BAM}=\widehat{MAC}$ ⟸ $(AM)$ **منصِّف** $\widehat{BAC}$. ✔`}</Tx>
          </li>
        </ul>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>{r`المثلث $ABM$ قائم في $M$ و$BM = \dfrac{BC}{2} = 5\cm$. بحسب فيثاغورس:`}</P>
        <MB>{r`AM^2 = AB^2 - BM^2 = 13^2 - 5^2 = 169 - 25 = 144 \;\Longrightarrow\; AM = 12\cm`}</MB>
        <Ans>{r`$AM = 12\cm$`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <MB>{r`\mathcal{S}=\frac{BC\times AM}{2}=\frac{10\times 12}{2}=60\cmsq`}</MB>
        <Ans>{r`$60\cmsq$`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>{r`المساحة نفسها تُحسب بالقاعدة $[AC]$ والارتفاع $[BK]$ المرسوم عليها:`}</P>
        <MB>{r`\frac{AC\times BK}{2}=60 \;\Longrightarrow\; BK=\frac{2\times 60}{13}=\frac{120}{13}\approx 9.23\cm`}</MB>
        <Ans>{r`$BK = \dfrac{120}{13} \approx 9.23\cm$`}</Ans>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`المتوسط المرسوم من $B$ يصل $B$ بمنتصف $B'$ للضلع $[AC]$، حيث $AB' = \dfrac{13}{2} = 6.5$. أما قدم الارتفاع $K$ فمن المثلث القائم $ABK$:`}</P>
        <MB>{r`AK^2=AB^2-BK^2=169-\left(\frac{120}{13}\right)^2=\frac{28561-14400}{169}=\frac{14161}{169}\;\Longrightarrow\; AK=\frac{119}{13}\approx 9.15\cm`}</MB>
        <P>{r`بما أنّ $AK \approx 9.15 \neq 6.5 = AB'$ فإنّ $K \neq B'$. إذن الارتفاع $[BK]$ **لا** ينطبق على المتوسط من $B$.`}</P>
        <Ans>{r`لا ينطبقان؛ التطابق خاصّ بالمستقيمات المرسومة من الرأس $A$ (رأس المثلث المتساوي الساقين) فقط.`}</Ans>
      </Part>
      <Lesson>{r`التطابق «الرباعي» يحدث في **مستقيم واحد** من المثلث المتساوي الساقين (محور تناظره). أمّا بقية المستقيمات فتبقى مختلفة. اطلب من الطلاب دائماً ذكر **أيّ رأس** يقصدون.`}</Lesson>
    </div>
  );
}

function S3() {
  const p = PROBLEMS[2];
  return (
    <div className="space-y-4">
      <Head n={3} kinds={["axis", "alt", "med", "bis"]} />
      <FigCard items={p3Sol()} w={460} maxH={400} alt="المثلث القائم 6-8-10 مع دائرته المحيطة (بنفسجي) ودائرته الماسة (كهرماني) ومتوسطه وارتفاعه" caption="الدائرة المحيطة (بنفسجي) مركزها M، والماسّة (كهرماني) مركزها I، والمتوسط AM (تركوازي) والارتفاع AH′ (مرجاني)." />

      <Part n={1} q={p.parts[0]}>
        <MB>{r`BC^2=AB^2+AC^2=6^2+8^2=36+64=100\;\Longrightarrow\; BC=10\cm`}</MB>
        <Ans>{r`$BC = 10\cm$`}</Ans>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>{r`ليكن $D$ نظير $A$ بالنسبة إلى $M$. القطران $[AD]$ و$[BC]$ يتناصفان في $M$، فالرباعي $ABDC$ متوازي أضلاع، وفيه زاوية قائمة عند $A$، إذن هو **مستطيل**. قطرا المستطيل متساويان ومتناصفان:`}</P>
        <MB>{r`MA=MB=MC=MD=\frac{BC}{2}=\frac{10}{2}=5\cm`}</MB>
        <P>{r`النقطة $M$ تبعد البُعد نفسه عن $A$ و$B$ و$C$، فهي مركز الدائرة المارّة بالرؤوس، ونصف قطرها $R = 5\cm$. (وبذلك: متوسط رأس القائمة = نصف الوتر.)`}</P>
        <Ans>{r`$M$ هي مركز الدائرة المحيطة و$R = 5\cm$.`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`$(AB)\perp(AC)$. المستقيم $(AB)$ يمرّ بالرأس $B$ وهو عمودي على $(AC)$، فهو الارتفاع المرسوم من $B$. وكذلك $(AC)$ هو الارتفاع المرسوم من $C$. يتقاطع هذان الارتفاعان في $A$.`}</P>
        <Ans>{r`مركز التعامد هو $H = A$ (رأس الزاوية القائمة).`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>{r`نحسب المساحة بطريقتين: بالضلعين القائمين، وبالوتر وارتفاعه:`}</P>
        <MB>{r`\frac{AB\times AC}{2}=\frac{BC\times AH'}{2}\;\Longrightarrow\;\frac{6\times 8}{2}=\frac{10\times AH'}{2}\;\Longrightarrow\;AH'=\frac{48}{10}=4.8\cm`}</MB>
        <Ans>{r`$AH' = 4.8\cm$`}</Ans>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`$AM = 5\cm$ متوسط، و$G$ على ثلثَي المتوسط من الرأس:`}</P>
        <MB>{r`AG=\frac{2}{3}\times AM=\frac{2}{3}\times 5=\frac{10}{3}\approx 3.33\cm,\qquad GM=\frac{1}{3}\times 5=\frac{5}{3}\approx 1.67\cm`}</MB>
        <Ans>{r`$AG = \dfrac{10}{3}\cm$ و$GM = \dfrac{5}{3}\cm$`}</Ans>
      </Part>

      <Part n={6} q={p.parts[5]}>
        <P>{r`نصل $I$ بالرؤوس فينقسم المثلث إلى $IAB$ و$IBC$ و$ICA$، وارتفاع كلٍّ منها (من $I$ على الضلع المقابل) يساوي $r$:`}</P>
        <MB>{r`24=\frac{r\times 6}{2}+\frac{r\times 10}{2}+\frac{r\times 8}{2}=12\,r\;\Longrightarrow\; r=2\cm`}</MB>
        <Ans>{r`$r = 2\cm$`}</Ans>
      </Part>

      <Callout kind="enrich" title="لمسة أويلر للمتميّزين">
        <P>
          {r`في هذا المثلث: $H = A$ و$G \in [AM]$ و$O = M$ — أي أنّ النقاط $H$ و$G$ و$O$ على استقامة واحدة (المتوسط $(AM)$ هو خط أويلر). ونتحقّق: $HG = AG = \dfrac{10}{3}$ و$GO = GM = \dfrac{5}{3}$ فـ $HG = 2\,GO$. ✔`}
        </P>
      </Callout>
    </div>
  );
}

function S4() {
  const p = PROBLEMS[3];
  return (
    <div className="space-y-4">
      <Head n={4} kinds={["axis"]} />
      <div className="grid gap-4 md:grid-cols-2">
        <FigCard items={p7Sol()} w={400} maxH={340} alt="محور BC يقطع AC في D حيث DB = DC" caption="الجزء الأول" />
        <FigCard items={p7KiteFig(true)} w={360} maxH={340} alt="الرباعي EXFY ومحور EF هو XY" caption="الجزء الثاني" />
      </div>

      <Part n={1} q={p.parts[0]}>
        <P>{r`$D$ تقع على محور $[BC]$. وكل نقطة على محور قطعة تبعد البُعد نفسه عن طرفيها (خاصّة المحور). إذن:`}</P>
        <MB>{r`DB = DC`}</MB>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>{r`$D \in [AC]$ فـ $AD + DC = AC$. المحيط:`}</P>
        <MB>{r`\mathcal{P}_{ABD}=AB+BD+DA=AB+DC+DA=AB+(DA+DC)=AB+AC=7+9=16\cm`}</MB>
        <Ans>{r`$16\cm$ (ولا يتغيّر مهما كان موضع $D$).`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`$DB = DC$ فالمثلث $DBC$ متساوي الساقين رأسه $D$، وزاويتا القاعدة متساويتان:`}</P>
        <MB>{r`\widehat{DBC}=\widehat{DCB}=40\deg`}</MB>
        <P>{r`$\widehat{ADB}$ زاوية خارجية للمثلث $DBC$ عند $D$ (لأنّ $A, D, C$ على استقامة واحدة)، فهي تساوي مجموع الزاويتين غير المجاورتين لها:`}</P>
        <MB>{r`\widehat{ADB}=\widehat{DBC}+\widehat{DCB}=40\deg+40\deg=80\deg`}</MB>
        <Ans>{r`$\widehat{DBC} = 40\deg$ و$\widehat{ADB} = 80\deg$.`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>{r`$XE = XF$ ⟸ $X$ على محور $[EF]$. و$YE = YF$ ⟸ $Y$ على محور $[EF]$. $X \neq Y$ (على جانبين مختلفين)، والمستقيم المارّ بنقطتين من المحور هو المحور: **$(XY)$ هو محور $[EF]$**.`}</P>
        <P>{r`ليكن $I$ منتصف $[EF]$ ونقطة تقاطع المحور مع $[EF]$. فالمثلث $XIE$ قائم في $I$ و$IE = 3$:`}</P>
        <MB>{r`XI^2=XE^2-IE^2=5^2-3^2=16\;\Longrightarrow\; XI=4\cm`}</MB>
        <P>{r`وبالطريقة نفسها في المثلث $YIE$: $YI = 4\cm$.`}</P>
        <MB>{r`XY=XI+IY=8\cm,\qquad \mathcal{S}_{EXFY}=\frac{EF\times XY}{2}=\frac{6\times 8}{2}=24\cmsq`}</MB>
        <Ans>{r`$XY = 8\cm$ والمساحة $24\cmsq$ (قطراه متعامدان).`}</Ans>
      </Part>
      <Lesson>{r`الجزء الثاني هو **أساس إنشاء المحور بالفرجار**: نقطتان على بُعدين متساويين من الطرفين تعيّنان المحور.`}</Lesson>
    </div>
  );
}

function S5() {
  const p = PROBLEMS[4];
  return (
    <div className="space-y-4">
      <Head n={5} kinds={["alt"]} />
      <FigCard items={p6Sol()} w={460} maxH={380} alt="مثلث حاد وارتفاعاته الثلاثة تلتقي في H مع قياسات الزوايا المحسوبة" caption="الارتفاعات الثلاثة تتلاقى في H، والزوايا المحسوبة مكتوبة على الشكل." />

      <Part n={1} q={p.parts[0]}>
        <MB>{r`\widehat{BAC}=180\deg-55\deg-60\deg=65\deg`}</MB>
        <Ans>{r`$\widehat{BAC} = 65\deg$`}</Ans>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`في المثلث $AHC$: $(CH)=(CK)\perp(AB)$، فالمستقيم $(AB)$ المارّ بـ $A$ عمودي على $(CH)$: هو **الارتفاع المرسوم من $A$** في $AHC$.`}</Tx>
          </li>
          <li>
            <Tx>{r`$(AH)=(AL)\perp(BC)$، فالمستقيم $(BC)$ المارّ بـ $C$ هو **الارتفاع المرسوم من $C$** في $AHC$.`}</Tx>
          </li>
          <li>
            <Tx>{r`هذان الارتفاعان يتقاطعان في $B$، إذن $B$ هي **نقطة تلاقي ارتفاعات** $AHC$. والارتفاع الثالث (المرسوم من $H$) يمرّ بها أيضاً: $(HB)\perp(AC)$.`}</Tx>
          </li>
        </ul>
        <Ans>{r`$B$ مركز تعامد $AHC$، ومنه $(BH)\perp(AC)$.`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`المثلث $ALC$ قائم في $L$: $\widehat{LAC}=90\deg-\widehat{ACL}=90\deg-60\deg=30\deg$. و$H\in[AL]$ فـ $\widehat{HAC}=30\deg$.`}</Tx>
          </li>
          <li>
            <Tx>{r`المثلث $AKC$ قائم في $K$: $\widehat{KCA}=90\deg-\widehat{KAC}=90\deg-65\deg=25\deg$. و$H\in[CK]$ فـ $\widehat{HCA}=25\deg$.`}</Tx>
          </li>
          <li>
            <Tx>{r`في $AHC$: $\widehat{AHC}=180\deg-30\deg-25\deg=125\deg$.`}</Tx>
          </li>
        </ul>
        <Ans>{r`$\widehat{HAC}=30\deg$ و$\widehat{HCA}=25\deg$ و$\widehat{AHC}=125\deg$.`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>{r`في الرباعي $BKHL$: $\widehat{BKH}=90\deg$ و$\widehat{BLH}=90\deg$ و$\widehat{KBL}=\widehat{ABC}=55\deg$. مجموع زوايا الرباعي $360\deg$:`}</P>
        <MB>{r`\widehat{KHL}=360\deg-90\deg-90\deg-55\deg=125\deg`}</MB>
        <P>{r`والزاويتان $\widehat{AHC}$ و$\widehat{KHL}$ **متقابلتان بالرأس** (لأنّ $A, H, L$ على استقامة واحدة و$C, H, K$ على استقامة واحدة)، فهما متساويتان: $125\deg$ ✔ — تطابقت الطريقتان.`}</P>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`النقاط $A, B, C, H$ تشكّل **نظاماً متعامداً**: كلّ نقطة منها هي مركز تعامد المثلث المكوّن من النقاط الثلاث الأخرى. إذن:`}</P>
        <ul className="list-disc space-y-1 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`مركز تعامد المثلث $AHB$ هو $C$.`}</Tx>
          </li>
          <li>
            <Tx>{r`مركز تعامد المثلث $BHC$ هو $A$.`}</Tx>
          </li>
        </ul>
      </Part>
      <Lesson>{r`عبارة «المستقيم العمودي على ضلع المثلث والمارّ بالرأس المقابل هو الارتفاع» هي الأداة الوحيدة في هذه المسألة، وتتكرّر في كل برهان عن مركز التعامد.`}</Lesson>
    </div>
  );
}

function S6() {
  const p = PROBLEMS[5];
  return (
    <div className="space-y-4">
      <Head n={6} kinds={["med"]} />
      <FigCard items={p4Fig()} w={440} maxH={340} alt="مثلث ومتوسطاته الثلاثة تلتقي في G" />

      <Part n={1} q={p.parts[0]}>
        <MB>{r`AG=\frac{2}{3}AA'=\frac{2}{3}\times 15=10\cm,\qquad GA'=AA'-AG=15-10=5\cm`}</MB>
        <Ans>{r`$AG = 10\cm$ و$GA' = 5\cm$`}</Ans>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <MB>{r`BG=\frac{2}{3}BB'\;\Longrightarrow\; BB'=\frac{3}{2}\times BG=\frac{3}{2}\times 8=12\cm,\qquad GB'=12-8=4\cm`}</MB>
        <Ans>{r`$BB' = 12\cm$ و$GB' = 4\cm$`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`$GC'$ هو ثلث المتوسط $CC'$ ($GC' = \dfrac{1}{3}CC'$)، إذن:`}</P>
        <MB>{r`CC'=3\times GC'=3\times 3.5=10.5\cm,\qquad CG=2\times GC'=7\cm`}</MB>
        <Ans>{r`$CG = 7\cm$ و$CC' = 10.5\cm$`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>{r`مركز الثقل يقع على بُعد $\dfrac{2}{3}AA' = \dfrac{2}{3}\times 15 = 10\cm$ من $A$. لكنّ $AG' = 9\cm \neq 10\cm$ (نسبة $\dfrac{9}{15}=\dfrac{3}{5}\neq\dfrac{2}{3}$). والمتوسطات الأخرى لا تمرّ بـ $G'$ بالضرورة.`}</P>
        <Ans>{r`لا، $G'$ ليست مركز الثقل؛ فهي لا تحقّق $AG' = \dfrac{2}{3}AA'$ (ولا $AG' = 2\,G'A'$ لأنّ $9\neq 12$).`}</Ans>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`$B'$ منتصف $[AC]$ إذن $AC = 2\times AB' = 2\times 6.5 = 13\cm$. أمّا $AB$ فلا يمكن حسابها: المعطى $AB'$ يخصّ الضلع $[AC]$ فقط، والضلع $[AB]$ مستقلّ عنه (لا علاقة ثابتة بين $AB$ و$AC$ في مثلث عام).`}</P>
        <Ans>{r`$AC = 13\cm$؛ و$AB$ غير قابل للحساب من هذه المعطيات.`}</Ans>
      </Part>
      <Lesson>{r`أخطاء شائعة: أخذ $\dfrac{2}{3}$ من جهة **منتصف الضلع** بدلاً من جهة **الرأس**. ذكّر الطلاب: «الثلثان عند الرأس، والثلث عند المنتصف».`}</Lesson>
    </div>
  );
}

function S7() {
  const p = PROBLEMS[6];
  return (
    <div className="space-y-4">
      <Head n={7} kinds={["bis"]} />
      <FigCard items={p5Sol()} w={460} maxH={380} alt="مثلث بزاويتين 70 و50 ومنصفاته الثلاثة تلتقي في J مع قياسات الزوايا" caption="المنصِّفات الثلاثة تتلاقى في J: 35° و25° و30° والزاوية BJC تساوي 120°." />

      <Part n={1} q={p.parts[0]}>
        <MB>{r`\widehat{BAC}=180\deg-70\deg-50\deg=60\deg`}</MB>
        <Ans>{r`$\widehat{BAC} = 60\deg$`}</Ans>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>{r`$(BJ)$ منصِّف $\widehat{B}$ و$(CJ)$ منصِّف $\widehat{C}$:`}</P>
        <MB>{r`\widehat{JBC}=\frac{70\deg}{2}=35\deg,\qquad \widehat{JCB}=\frac{50\deg}{2}=25\deg`}</MB>
        <MB>{r`\widehat{BJC}=180\deg-35\deg-25\deg=120\deg`}</MB>
        <Ans>{r`$35\deg$ و$25\deg$ و$120\deg$.`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`منصِّفات المثلث الثلاثة تتلاقى في نقطة واحدة. $J$ نقطة تقاطع منصِّفَي $\widehat{B}$ و$\widehat{C}$، فالمنصِّف الثالث (منصِّف $\widehat{A}$) يمرّ بها أيضاً: $(AJ)$ منصِّف $\widehat{BAC}$. (أو: $J$ تبعد بُعدين متساويين عن $(AB)$ و$(BC)$ ثم عن $(BC)$ و$(CA)$ فهي تبعد بُعدين متساويين عن $(AB)$ و$(AC)$.)`}</P>
        <MB>{r`\widehat{JAB}=\widehat{JAC}=\frac{60\deg}{2}=30\deg`}</MB>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-bis-soft/50 p-4">
            <div className="mb-1 font-bold text-bis-dark">المثلث JAB</div>
            <MB>{r`\widehat{JAB}=30\deg,\ \widehat{JBA}=35\deg \Rightarrow \widehat{AJB}=115\deg`}</MB>
          </div>
          <div className="rounded-2xl bg-bis-soft/50 p-4">
            <div className="mb-1 font-bold text-bis-dark">المثلث JCA</div>
            <MB>{r`\widehat{JAC}=30\deg,\ \widehat{JCA}=25\deg \Rightarrow \widehat{AJC}=125\deg`}</MB>
          </div>
        </div>
        <MB>{r`\widehat{AJB}+\widehat{BJC}+\widehat{CJA}=115\deg+120\deg+125\deg=360\deg\ \checkmark`}</MB>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`في المثلث $JBC$ زاويتاه عند $B$ و$C$ هما نصفا $\widehat{B}$ و$\widehat{C}$:`}</P>
        <MB>{r`\widehat{BJC}=180\deg-\frac{\widehat{B}}{2}-\frac{\widehat{C}}{2}=180\deg-\frac{\widehat{B}+\widehat{C}}{2}`}</MB>
        <P>{r`ولأنّ $\widehat{B}+\widehat{C}=180\deg-\widehat{A}$:`}</P>
        <MB>{r`\widehat{BJC}=180\deg-\frac{180\deg-\widehat{A}}{2}=180\deg-90\deg+\frac{\widehat{A}}{2}=90\deg+\frac{\widehat{A}}{2}`}</MB>
        <Ans>{r`$\widehat{BJC} = 90\deg + \dfrac{\widehat{A}}{2}$ (وفي مثالنا: $90\deg + 30\deg = 120\deg$ ✔).`}</Ans>
      </Part>
    </div>
  );
}

function S8() {
  const p = PROBLEMS[7];
  return (
    <div className="space-y-4">
      <Head n={8} kinds={["med"]} />
      <FigCard items={p8Fig()} w={440} maxH={340} alt="الستة مثلثات الناتجة عن المتوسطات الثلاثة" caption={<Tx>{r`نرمز لمساحات المثلثات الستة (باتجاه عقارب الساعة ابتداءً من $GAC'$): $S_1, S_2, S_3, S_4, S_5, S_6$.`}</Tx>} />

      <Part n={1} q={p.parts[0]}>
        <P>{r`المثلثان $ABA'$ و$AA'C$ لهما **الارتفاع نفسه** (الساقط من $A$ على $(BC)$) وقاعدتاهما متساويتان $BA' = A'C$. إذن:`}</P>
        <MB>{r`\mathcal{S}_{ABA'}=\frac{BA'\times h}{2}=\frac{A'C\times h}{2}=\mathcal{S}_{AA'C}=\frac{36}{2}=18\cmsq`}</MB>
        <Ans>{r`مساحة كلّ منهما $18\cmsq$. (القاعدة العامّة: المتوسط ينصّف المساحة.)`}</Ans>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>{r`$[GA']$ متوسط في المثلث $GBC$ (لأنّ $A'$ منتصف $[BC]$)، فيقسمه إلى مثلثين متساويين في المساحة بحسب البند $1$: $S_3 = S_4$. وبالمثل $[GB']$ متوسط في $GCA$ فـ $S_5 = S_6$، و$[GC']$ متوسط في $GAB$ فـ $S_1 = S_2$.`}</P>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`ليكن $S_1=S_2=a$ و$S_3=S_4=b$ و$S_5=S_6=c$.`}</P>
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`المتوسط $[AA']$ ينصّف المساحة: $\mathcal{S}_{ABA'}=S_1+S_2+S_3=2a+b$ و$\mathcal{S}_{AA'C}=S_4+S_5+S_6=b+2c$. إذن $2a+b=b+2c$ أي $a=c$.`}</Tx>
          </li>
          <li>
            <Tx>{r`المتوسط $[BB']$ ينصّف المساحة: $\mathcal{S}_{ABB'}=S_6+S_1+S_2=c+2a$ و$\mathcal{S}_{BB'C}=S_5+S_3+S_4=c+2b$. إذن $a=b$.`}</Tx>
          </li>
        </ul>
        <P>{r`إذن $a=b=c$: المثلثات الستة متساوية، ومجموعها $36$:`}</P>
        <MB>{r`6a=36\;\Longrightarrow\;a=\frac{36}{6}=6\cmsq`}</MB>
        <Ans>{r`مساحة كلّ مثلث من الستة $6\cmsq$.`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <MB>{r`\mathcal{S}_{GBC}=S_3+S_4=6+6=12\cmsq=\frac{1}{3}\times 36`}</MB>
        <Ans>{r`مساحة $GBC$ تساوي ثلث مساحة $ABC$، وكذلك $GCA$ و$GAB$.`}</Ans>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`الرباعي $AC'GB'$ يتكوّن من المثلثين $GAC'$ و$GB'A$ (يفصل بينهما القطر $[AG]$):`}</P>
        <MB>{r`\mathcal{S}_{AC'GB'}=S_1+S_6=6+6=12\cmsq`}</MB>
        <Ans>{r`$12\cmsq$ — أي ثلث مساحة المثلث.`}</Ans>
      </Part>
      <Lesson>{r`البرهان لم يحتج إلى «ثلثي الارتفاع» أو إلى تشابه؛ كفتنا فكرة واحدة: **المتوسط ينصّف المساحة**. هذا النمط («فكرة صغيرة تُكرَّر») يميّز البراهين الجميلة.`}</Lesson>
    </div>
  );
}

function S9() {
  const p = PROBLEMS[8];
  return (
    <div className="space-y-4">
      <Head n={9} kinds={["med"]} />
      <FigCard items={p10Fig(true)} w={460} maxH={340} alt="متوازي الأضلاع ABCD و E و F يقسمان AC إلى ثلاثة أجزاء متساوية والرباعي BEDF متوازي أضلاع" caption="E و F يقسمان [AC] إلى ثلاثة أجزاء متساوية، والرباعي BEDF (أخضر) متوازي أضلاع." />

      <Part n={1} q={p.parts[0]}>
        <P>{r`قطرا متوازي الأضلاع يتناصفان، فـ $O$ منتصف $[BD]$. إذن $[AO]$ يصل الرأس $A$ بمنتصف الضلع $[BD]$ في المثلث $ABD$: هو **متوسط**. $E$ مركز ثقل $ABD$ فهي على المتوسط $[AO]$ وعلى ثلثَيه من $A$:`}</P>
        <MB>{r`AE=\frac{2}{3}AO\;\Longrightarrow\;OE=AO-AE=\frac{1}{3}AO`}</MB>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <P>{r`$O$ منتصف $[BD]$، فـ $[CO]$ متوسط في المثلث $CBD$. و$F$ مركز ثقله:`}</P>
        <MB>{r`CF=\frac{2}{3}CO\;\Longrightarrow\;OF=\frac{1}{3}CO`}</MB>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`$O$ منتصف $[AC]$ أيضاً، فـ $AO = OC = \dfrac{AC}{2}$. إذن:`}</P>
        <MB>{r`AE=\frac{2}{3}\times\frac{AC}{2}=\frac{AC}{3},\qquad FC=\frac{2}{3}\times\frac{AC}{2}=\frac{AC}{3},\qquad EF=EO+OF=\frac{1}{3}\times\frac{AC}{2}+\frac{1}{3}\times\frac{AC}{2}=\frac{AC}{3}`}</MB>
        <Ans>{r`$AE = EF = FC = \dfrac{AC}{3}$`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <P>{r`من البند $1$ والبند $2$: $OE = \dfrac{1}{3}AO = \dfrac{1}{3}OC = OF$ و$E, O, F$ على استقامة واحدة ($O$ بين $E$ و$F$)، فـ $O$ منتصف $[EF]$. و$O$ منتصف $[BD]$ أيضاً. الرباعي $BEDF$ قطراه $[BD]$ و$[EF]$ **يتناصفان**، إذن هو متوازي أضلاع. ∎`}</P>
      </Part>

      <Part n={5} q={p.parts[4]}>
        <P>{r`$AC = 9$ فـ $AE = EF = FC = 3\cm$. في المعيّن قطراه متعامدان، فـ $(BD)\perp(EF)$، ومتوازي الأضلاع $BEDF$ قطراه متعامدان: هو معيّن أيضاً. مساحته:`}</P>
        <MB>{r`\mathcal{S}_{BEDF}=\frac{BD\times EF}{2}=\frac{12\times 3}{2}=18\cmsq`}</MB>
        <p className="text-sm text-muted">
          <Tx>{r`تحقّق: مساحة $ABCD$ المعيّن $=\dfrac{9\times 12}{2}=54$، و$18=\dfrac{1}{3}\times 54$ ✔.`}</Tx>
        </p>
        <Ans>{r`$AE = EF = 3\cm$ ومساحة $BEDF$ تساوي $18\cmsq$.`}</Ans>
      </Part>
    </div>
  );
}

function S10() {
  const p = PROBLEMS[9];
  return (
    <div className="space-y-4">
      <Head n={10} kinds={["alt", "bis", "axis"]} />
      <FigCard items={p9Sol()} w={500} maxH={400} alt="المثلث 13-14-15 مع ارتفاعه ودائرتيه المحيطة والماسة" caption="الدائرة المحيطة (بنفسجي) مركزها O والماسّة (كهرماني) مركزها I ونصف قطرها 4." />

      <Part n={1} q={p.parts[0]}>
        <P>{r`$H$ بين $B$ و$C$ (المثلث حاد). $HC = 14 - x$. نكتب $AH^2$ في المثلثين القائمين:`}</P>
        <MB>{r`13^2-x^2=15^2-(14-x)^2`}</MB>
        <MB>{r`169-x^2=225-196+28x-x^2\;\Longrightarrow\;169=29+28x\;\Longrightarrow\;x=\frac{140}{28}=5`}</MB>
        <MB>{r`AH^2=13^2-5^2=169-25=144\;\Longrightarrow\;AH=12\cm`}</MB>
        <Ans>{r`$BH = 5\cm$ و$AH = 12\cm$.`}</Ans>
      </Part>

      <Part n={2} q={p.parts[1]}>
        <MB>{r`\mathcal{S}=\frac{BC\times AH}{2}=\frac{14\times 12}{2}=84\cmsq`}</MB>
        <MB>{r`h_b=\frac{2\mathcal{S}}{CA}=\frac{168}{15}=\frac{56}{5}=11.2\cm,\qquad h_c=\frac{2\mathcal{S}}{AB}=\frac{168}{13}\approx 12.92\cm`}</MB>
        <Ans>{r`$\mathcal{S} = 84\cmsq$ و$h_b = 11.2\cm$ و$h_c = \dfrac{168}{13}\cm$.`}</Ans>
      </Part>

      <Part n={3} q={p.parts[2]}>
        <P>{r`المثلثات $IBC$ و$ICA$ و$IAB$ ارتفاع كلٍّ منها (من $I$) هو $r$ لأنّ الدائرة تمسّ الأضلاع:`}</P>
        <MB>{r`84=\frac{r\times 14}{2}+\frac{r\times 15}{2}+\frac{r\times 13}{2}=\frac{42\,r}{2}=21\,r\;\Longrightarrow\;r=\frac{84}{21}=4\cm`}</MB>
        <Ans>{r`$r = 4\cm$`}</Ans>
      </Part>

      <Part n={4} q={p.parts[3]}>
        <ul className="list-disc space-y-2 ps-6 leading-9 text-ink-2">
          <li>
            <Tx>{r`$O$ على محور $[BC]$ فهي فوق $M$ ($BM = 7$). $(OM)\perp(BC)$ و$(AH)\perp(BC)$ إذن $(OM)\parallel(AH)$ و$(OP)\perp(AH)$ فـ $(OP)\parallel(BC)$. الرباعي $MHPO$ مستطيل.`}</Tx>
          </li>
          <li>
            <Tx>{r`$OP = MH = BM - BH = 7 - 5 = 2$ و$PH = OM = y$ و$AP = AH - PH = 12 - y$.`}</Tx>
          </li>
        </ul>
        <P>{r`$OA = OB$ (نصف القطر). في المثلث القائم $OPA$ وفي المثلث القائم $OMB$:`}</P>
        <MB>{r`OA^2=OP^2+AP^2=4+(12-y)^2,\qquad OB^2=OM^2+MB^2=y^2+49`}</MB>
        <MB>{r`4+144-24y+y^2=y^2+49\;\Longrightarrow\;24y=99\;\Longrightarrow\;y=\frac{99}{24}=\frac{33}{8}=4.125\cm`}</MB>
        <MB>{r`R^2=OB^2=y^2+49=\frac{1089}{64}+\frac{3136}{64}=\frac{4225}{64}\;\Longrightarrow\;R=\frac{65}{8}=8.125\cm`}</MB>
        <Ans>{r`$OM = \dfrac{33}{8}\cm$ و$R = \dfrac{65}{8} = 8.125\cm$.`}</Ans>
      </Part>

      <Callout kind="enrich" title="تحقّق ولمسة إضافية">
        <P>
          {r`يمكن التحقّق بالصيغة المعروفة $R=\dfrac{a\,b\,c}{4\mathcal{S}}=\dfrac{13\times 14\times 15}{4\times 84}=\dfrac{2730}{336}=8.125$ ✔. ولاحظ أنّ $R = 8.125 > 2r = 8$؛ ونتيجة مدهشة: دائماً $R \geq 2r$ في أيّ مثلث، وتتحقّق المساواة فقط في المتساوي الأضلاع (حيث $O = I$).`}
        </P>
      </Callout>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Notes() {
  const answers: [string, string][] = [
    ["$1$", r`$(AH)$ ارتفاع، $(AM)$ متوسط، $(AD)$ منصِّف، $(\Delta)$ محور؛ $(AH)\parallel(\Delta)$؛ الترتيب $H,D,M$؛ الشرط $AB=AC$`],
    ["$2$", r`$AM=12$ ، $\mathcal{S}=60$ ، $BK=\frac{120}{13}$ ، لا ينطبق الارتفاع من $B$ على المتوسط`],
    ["$3$", r`$BC=10$ ، $R=5$ ، $H=A$ ، $AH'=4.8$ ، $AG=\frac{10}{3}$ ، $r=2$`],
    ["$4$", r`$DB=DC$ ، المحيط $16$ ، $\widehat{DBC}=40\deg$ و$\widehat{ADB}=80\deg$ ، $XY=8$ ومساحة $24$`],
    ["$5$", r`$65\deg$ ، $B$ مركز تعامد $AHC$ ، $30\deg$ و$25\deg$ و$125\deg$ ، $C$ و$A$`],
    ["$6$", r`$AG=10$ ، $GA'=5$ ، $BB'=12$ ، $GB'=4$ ، $CG=7$ ، $CC'=10.5$ ، $G'$ ليست مركز الثقل ، $AC=13$`],
    ["$7$", r`$60\deg$ ، $35\deg$ و$25\deg$ و$120\deg$ ، $\widehat{JAB}=30\deg$ ، $115\deg$ و$125\deg$`],
    ["$8$", r`$18$ ، $S_1=\dots=S_6=6$ ، $GBC=12$ ، $AC'GB'=12$`],
    ["$9$", r`$AE=EF=FC=\frac{AC}{3}$ ، $BEDF$ متوازي أضلاع ، $AE=EF=3$ ، المساحة $18$`],
    ["$10$", r`$x=5$ ، $AH=12$ ، $\mathcal{S}=84$ ، $r=4$ ، $OM=\frac{33}{8}$ ، $R=\frac{65}{8}$`],
  ];
  const timing: [string, string, string][] = [
    ["$1$ ، $4$ ، $6$", "تأسيسية", "$8$ – $10$ دقائق لكلٍّ منها"],
    ["$2$ ، $3$ ، $7$", "متوسطة", "$12$ – $15$ دقيقة"],
    ["$5$ ، $8$ ، $9$", "متقدّمة", "$15$ – $20$ دقيقة"],
    ["$10$", "تحدٍّ", "$25$ دقيقة (يُنصح بالعمل الجماعي)"],
  ];
  return (
    <div className="space-y-5">
      <Callout kind="prop" title="مفتاح الإجابات السريع">
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[560px] text-[0.95rem]">
            <thead>
              <tr className="bg-paper-2 text-ink-2">
                <th className="w-20 p-2.5 text-start">المسألة</th>
                <th className="p-2.5 text-start">النتائج النهائية</th>
              </tr>
            </thead>
            <tbody>
              {answers.map(([n, a]) => (
                <tr key={n} className="border-t border-line">
                  <td className="p-2.5 text-center font-bold">
                    <Tx>{n}</Tx>
                  </td>
                  <td className="p-2.5 leading-8">
                    <Tx>{a}</Tx>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Callout>

      <div className="grid gap-5 md:grid-cols-2">
        <Callout kind="note" title="التوزيع الزمني المقترح">
          <div className="space-y-2">
            {timing.map(([a, b, c]) => (
              <div key={a} className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2">
                <b>
                  <Tx>{`المسائل ${a}`}</Tx>
                </b>
                <span className="rounded-full bg-brand-soft px-2 text-sm text-brand-dark">{b}</span>
                <span className="text-sm text-muted">
                  <Tx>{c}</Tx>
                </span>
              </div>
            ))}
          </div>
        </Callout>
        <Callout kind="tip" title="سلّم تصحيح مقترح (لكل بند)">
          <ul className="list-disc space-y-1 ps-6 leading-9">
            <li>
              <Tx>{r`**$40\%$** تسمية الخاصّة المستعملة (محور، متوسط، …).`}</Tx>
            </li>
            <li>
              <Tx>{r`**$30\%$** سلامة الاستدلال وترتيب الخطوات.`}</Tx>
            </li>
            <li>
              <Tx>{r`**$20\%$** سلامة الحساب والوحدات.`}</Tx>
            </li>
            <li>
              <Tx>{r`**$10\%$** رسم الشكل والعلامات.`}</Tx>
            </li>
          </ul>
        </Callout>
      </div>

      <Callout kind="warn" title="سوء الفهم الأكثر تكراراً في هذه الوحدة">
        <ul className="list-disc space-y-2 ps-6 leading-9">
          <li>الخلط بين المحور والارتفاع (كلاهما عمودي): الأوّل من **منتصف** الضلع والثاني من **رأس** المثلث.</li>
          <li>الاعتقاد أنّ المتوسط عمودي أو أنّ المنصِّف يمرّ بالمنتصف في أيّ مثلث.</li>
          <li>أخذ الثلثين من جهة منتصف الضلع بدل جهة الرأس.</li>
          <li>نسيان تمديد الضلع في المثلث المنفرج عند رسم الارتفاع.</li>
          <li>الظنّ أنّ مركز الدائرة المحيطة داخل المثلث دائماً.</li>
        </ul>
      </Callout>

      <Callout kind="enrich" title="نشاط صفّي مقترح (٥ دقائق)">
        <P>
          {r`وزّع على كل مجموعة مثلثاً ورقياً مختلفاً (حاد، قائم، منفرج). كل مجموعة تطوي الورق لتحديد $O$ أو $G$ أو $I$ (الطيّ = محور/منصِّف)، ثم تتّفق المجموعات على موضع كل نقطة. بعدها اطلب فتح «المختبر الشامل» للتحقّق.`}
        </P>
      </Callout>
    </div>
  );
}

const SOLS: (() => ReactNode)[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];

const SHORT = ["من يكون؟", "متساوي الساقين", "المثلث القائم", "المحور", "الارتفاعات", "نِسَب الثقل", "المنصِّفات", "المساحات", "متوازي أضلاع", "تحدّي 13-14-15"];

export const teacherSection: Section = {
  id: "teacher",
  title: "منطقة المعلّم",
  short: "منطقة المعلّم",
  kind: "brand",
  icon: <Lock size={17} />,
  tagline: "الحلول التفصيلية للمسائل العشر — محميّة بكلمة سرّ.",
  tabs: [
    ...SOLS.map((f, i) => ({
      id: `s${i + 1}`,
      title: `حلّ $${i + 1}$ · ${SHORT[i]}`,
      render: amWrap(() => <Gate render={f} />),
    })),
    { id: "notes", title: "ملاحظات تدريسية", render: amWrap(() => <Gate render={Notes} />) },
  ],
};
