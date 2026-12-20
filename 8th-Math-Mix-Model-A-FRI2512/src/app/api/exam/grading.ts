import { Parser } from "expr-eval-fork";
import { items, Key } from "../../exam";
const choices = [1, 2, 1, 3, 2, 0];
function k(solution: string, rule = "الإجابة الصحيحة", weights = [2]): Key {
  return { solution, criteria: rule.split("|"), weights };
}
export const keys = [
  k("ب: @−15/28@. نضرب البسطين @−5×3=−15@ والمقامين @7×4=28@."),
  k("ج: @10^5@. نطرح الأسين: @10^(7−2)=10^5@."),
  k(
    "ب: @[AM']@ و @[BM]@. الانسحاب يعطي @M'−M=B−A@ على محور المستقيم، ومنه @A+M'=B+M@؛ بقسمة الطرفين على @2@ نحصل على المنتصف نفسه.",
  ),
  k("د: @12@ لأن @16×9=144@ و @√144=12@."),
  k("ج: @−a+b@، إذ نغيّر إشارتي الحدّين: @−(a−b)=−a+b@."),
  k("أ: @A@. الضلعان @AB@ و @AC@ متعامدان، وهما ارتفاعان يتقاطعان في @A@."),
  k("نوحّد المقامين: @1/2+3/4=2/4+3/4=5/4@ أو @1.25@."),
  k("نأخذ المقلوب: @3^−2=1/3^2=1/9@."),
  k(
    "الدائرة المحيطة بالمثلث (المارّة برؤوسه). نقطة تقاطع المحاور متساوية البعد عن الرؤوس.",
  ),
  k("أضلاع أو الأضلاع الثلاثة؛ هذه حالة التطابق ضلع، ضلع، ضلع."),
  k(
    "المقام مشترك، فنجمع البسطين: @(−7−3)/5=−10/5=−2@.",
    "جمع البسطين|الناتج المختزل",
    [1, 2],
  ),
  k(
    "نضرب ثم نختزل: @−42/210=−1/5@.",
    "ضرب الكسرين أو الاختزال|الكسر المختزل",
    [1, 2],
  ),
  k(
    "نضرب الأسين ثم نطرح أس المقام: @10^6/10^−1=10^(6−(−1))=10^7@.",
    "قوة البسط أو حساب الأس|قوة واحدة",
    [2, 2],
  ),
  k(
    "نضرب المعاملين ونجمع الأسين: @64.5×10^1=6.45×10^2@. والقيمة @645@ بالكتابة العشرية.",
    "جمع الأسين أو ضرب المعاملين|الصيغة المعيارية",
    [2, 2],
  ),
  k("نحسب القوتين ثم نجمع: @−8+9=1@.", "حساب القوتين|المجموع", [1, 2]),
  k(
    "نستخرج المربعات: @√8=√(4×2)=2√2@ و @√18=√(9×2)=3√2@. نطرح المعاملين: @3√2−2√2=√2@.",
    "تبسيط الجذر الأول|تبسيط الجذر الثاني|الفرق",
    [1, 2, 2],
  ),
  k(
    "نوزّع السالب: @B=−2x−5+x−3@. نجمع الحدود المتشابهة: @B=−x−8@ أو @−8−x@.",
    "فك الأقواس|الاختزال",
    [2, 2],
  ),
  k("نعوّض في العبارة المختزلة: @B=−1−8=−9@.", "التعويض|القيمة", [2, 2]),
  k(
    "لأن الأضلاع المتقابلة في متوازي الأضلاع متساوية: @AB=CD@ و @BC=DA@، و @AC=CA@ مشترك. إذن @ABC ≅ CDA@ بحالة ضلع ضلع ضلع. ويصح أيضاً ضلع زاوية ضلع بالمحاطة، أو زاوية ضلع زاوية بالتبادل على القطر.",
    "تساوي متقابلين أو زاويتين|تساوٍ ثانٍ|القطر المشترك أو الزاوية المحصورة|حالة التطابق المناسبة",
    [1, 1, 2, 2],
  ),
  k(
    "الزاويتان المتناظرتان في المثلثين المتطابقين متساويتان، ومنه @∠ABC=∠CDA@ أي @B̂=D̂@.",
    "التناظر في التطابق|تساوي الزاويتين",
    [2, 2],
  ),
  k(
    "يمر المستقيم من منتصف @[AB]@ ويوازي @(BC)@، فينصف الضلع الثالث حسب مبرهنة المنتصف. إذن @N@ منتصف @[AC]@ و @AN=AC/2=8/2=4 cm@.",
    "المنتصف|التوازي|استنتاج التنصيف|الطول",
    [1, 1, 2, 2],
  ),
  k(
    "تصل @[MN]@ منتصفي ضلعين، فطولها نصف الثالث: @MN=BC/2=12/2=6 cm@.",
    "علاقة المنتصفين|الطول",
    [2, 2],
  ),
  k(
    "بما أن @N@ و @P@ منتصفا @[AC]@ و @[BC]@، فحسب مبرهنة المنتصفين يكون @(NP) ∥ (AB)@.",
    "تحديد المنتصفين|التوازي",
    [2, 2],
  ),
  k(
    "من توازي المستقيمين وبحسب مبرهنة طاليس: @AE/AB=AF/AC=EF/BC@. يصح قلب النسب كلها أو تبديل ترتيبها.",
    "النسبة الأولى|الثانية|الثالثة|المساواة الصحيحة بينها",
    [1, 1, 1, 1],
  ),
  k("نعوّض: @3/AB=4/12@، ومنه @AB=3×12/4=9 cm@.", "التناسب|الطول", [1, 2]),
  k("لأن @E@ بين النقطتين: @EB=AB−AE=9−3=6 cm@.", "طرح الطولين|الطول", [1, 2]),
  k("بالتناسب: @EF/15=4/12@، ومنه @EF=15×4/12=5 cm@.", "التناسب|الطول", [1, 2]),
  k(
    "تقع @O@ على محور @[AB]@ فتتساوى المسافتان: @OB=OA=5 cm@.",
    "خاصية المحور الأول|الطول",
    [1, 2],
  ),
  k(
    "تقع @O@ على محور @[BC]@، إذن @OC=OB=5 cm@.",
    "خاصية المحور الثاني|الطول",
    [1, 2],
  ),
  k(
    "نعم، لأن @OA=OC=5 cm@ فالنقطة متساوية البعد عن الطرفين، وبعكس خاصية المحور تقع على محور @[AC]@.",
    "تساوي البعدين|الإجابة",
    [3, 1],
  ),
  k(
    "مركز الدائرة المحيطة بالمثلث (المارة برؤوسه)، لأن @OA=OB=OC@.",
    "تحديد المركز الصحيح",
    [3],
  ),
];
if (
  keys.length !== items.length ||
  keys.some((k, i) => k.weights.reduce((s, n) => s + n) !== items[i].m)
)
  throw Error("rubric");
function clean(s: string) {
  return s
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[\sًٌٍَُِّْـ̂]/g, "")
    .replace(/[−–]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/سم/g, "cm")
    .replace(/sqrt/g, "√")
    .replace(/٫/g, ".")
    .replace(/\|\|/g, "∥");
}
function eq(s: string, n: number, x = 0) {
  try {
    const v = s
      .replace(/cm$/, "")
      .replace(/√(\d+(?:\.\d+)?)/g, "√($1)")
      .replace(/(\d|\))(?=x|√|\()/g, "$1*");
    if (
      !v ||
      /[^x√.0-9+*/^()\-]/.test(v) ||
      v.length > 150 ||
      (!x && v.includes("x"))
    )
      return false;
    return (
      Math.abs(new Parser().evaluate(v.replaceAll("√", "sqrt"), { x }) - n) <
      1e-9
    );
  } catch {
    return false;
  }
}
function lengthEq(s: string, n: number) {
  const m = s.match(/^(.*?)(mm|cm|km|m)$/);
  return m
    ? eq(m[1], n * { mm: 10, cm: 1, km: 0.00001, m: 0.01 }[m[2]]!)
    : eq(s, n);
}
function unordered(s: string) {
  return s.split("").sort().join("");
}
function checks(i: number, list: string[]) {
  const a = list.map(clean),
    w = a[0],
    f = a.at(-1)!,
    r = f.split("=").at(-1)!,
    v = (n: number) => (i >= 20 ? lengthEq(r, n) : eq(r, n)),
    has = (re: RegExp) => re.test(w),
    calc = (n: number) =>
      w.length > 1 &&
      /[+*/^√]|.-/.test(w) &&
      w
        .split("=")
        .some(
          (s) =>
            ![
              "-7/5+-3/5",
              "-7/5-3/5",
              "2/15*(-21/14)",
              "(10^3)^2/10^-1",
              "21.5*10^-3*3*10^4",
              "(-2)^3+3^2",
            ].includes(s) && eq(s, n),
        ),
    circle =
      /محيط|مار.*ر[ؤو]وس|خارجي|تحيط|تمر.*ر[ؤو]وس/.test(f) &&
      !/داخل|ليست/.test(f),
    poly = (s: string) =>
      [1, 2, 3, -4, 0.5].every((x) => eq(s.split("=").at(-1)!, -x - 8, x));
  if (i < 6) return [f === String(choices[i])];
  switch (i) {
    case 6:
      return [v(1.25) || list[0].trim() === "1 1/4"];
    case 7:
      return [v(1 / 9)];
    case 8:
      return [circle];
    case 9:
      return [has(/اضلاع|اضلع|ضلع.*ضلع.*ضلع/)];
    case 10:
      return [calc(-2) || (has(/^-7[+-]-?3$/) && eq(w, -10)), v(-2)];
    case 11:
      return [
        calc(-0.2) || has(/^(-?42|15\*14|2\*21)$/),
        v(-0.2) && /^(?:-1\/5|1\/-5)$/.test(r) ? 1 : v(-0.2) ? 0.5 : 0,
      ];
    case 12:
      return [
        calc(1e7) || has(/^(10\^6|6-\(-1\)|3\*2|6\+1)$/),
        v(1e7) && /^10\^\(?\+?7\)?$/.test(r) ? 1 : v(1e7) ? 0.5 : 0,
      ];
    case 13:
      return [
        calc(645) || has(/^(64\.5|21\.5\*3|-3\+4)$/),
        v(645) && /^(6\.450*\*10\^\(?2\)?|645(?:\.0+)?)$/.test(r)
          ? 1
          : v(645)
            ? 0.5
            : 0,
      ];
    case 14:
      return [calc(1), v(1)];
    case 15:
      return [
        ...[2, 3].map((n, j) => {
          const t = a[j].split("=").at(-1)!;
          return (
            eq(t, n * Math.SQRT2) && t.includes("√") && !/√\(?(8|18)/.test(t)
          );
        }),
        v(Math.SQRT2),
      ];
    case 16:
      return [
        poly(w) && !/[()]/.test(w) && w.length >= 7,
        poly(f) && !/[()]/.test(r) && (r.match(/x/g) || []).length === 1,
      ];
    case 17:
      return [calc(-9), v(-9)];
    case 18:
      return [
        has(/ab=cd|cd=ab|ab=dc|dc=ab|متقابل|تبادل|∠.*=∠/),
        has(/bc=da|da=bc|bc=ad|ad=bc|متقابل|تبادل/),
        has(/مشترك|ac=ca|ac=ac|ca=ac|محصور/),
        /^(?:حاله)?(?:ضضض|ضزض|زضز|sss|sas|asa|.*ضلع.*ضلع.*ضلع.*|.*زاويه.*ضلع.*زاويه.*|.*ضلع.*زاويه.*ضلع.*)$/.test(
          f,
        ),
      ];
    case 19:
      return [
        has(/تناظر|متناظر|تطابق|طبوق|متقابل/),
        /^(∠?b=∠?d|∠?d=∠?b|∠?abc=∠?cda|∠?cda=∠?abc)$/.test(
          f.replace(/[∠()]/g, ""),
        ) || /متساويتان/.test(f),
      ];
    case 20:
      return [
        has(/منتصف|am=mb/),
        has(/واز|∥/),
        has(/nمنتصف|ينصف|تنصف|an=nc|مبرهنهالمنتصف|منتصف\[?ac/),
        v(4),
      ];
    case 21:
      return [calc(6) || has(/bc\/2|نصف|منتصف/), v(6)];
    case 22:
      return [
        has(/منتصف|انصاف|an=nc.*bp=pc/),
        /^(np∥ab|ab∥np|npيوازيab|abيوازيnp)$/.test(
          f.replace(/[()]/g, "").replace(/pn/g, "np").replace(/ba/g, "ab"),
        ),
      ];
    case 23: {
      const parts = f
        .replace(/[()\[\]]/g, "")
        .replace(/[:÷]/g, "/")
        .replace(/[a-f]{2}/g, unordered)
        .split("=");
      const sets = [
        ["ae/ab", "af/ac", "ef/bc"],
        ["ab/ae", "ac/af", "bc/ef"],
      ].map((set) => set.map((s) => parts.includes(s)));
      const best = sets.sort(
        (a, b) => b.filter(Boolean).length - a.filter(Boolean).length,
      )[0];
      return [
        ...best,
        best.every(Boolean) &&
          (parts.length === 3 ||
            (parts.length === 4 &&
              parts.some((t) => eq(t, parts.includes("ae/ab") ? 1 / 3 : 3)))),
      ];
    }
    case 24:
      return [calc(9) || has(/3\/ab=4\/12|ae\/ab=af\/ac|4\/12=3\/ab/), v(9)];
    case 25:
      return [calc(6) || has(/ab-ae/), v(6)];
    case 26:
      return [calc(5) || has(/ef\/15=4\/12|ef\/bc=af\/ac|4\/12=ef\/15/), v(5)];
    case 27:
      return [has(/محور|oa=ob|ob=oa|متساوي/), v(5)];
    case 28:
      return [has(/محور|oc=ob|ob=oc|متساوي/), v(5)];
    case 29:
      return [
        has(/oa=oc|oc=oa|متساوي.*بعد|oa=ob=oc|المحاور.*نقطه|محاور.*تتلاقي/),
        /^(نعم|تقع|بلي|بلى|صحيح)/.test(f),
      ];
    default:
      return [circle && f.includes("مركز")];
  }
}
export function grade(answers: string[][]) {
  return keys.map((k, i) =>
    checks(i, answers[i]).map((b, j) => Number(b) * k.weights[j]),
  );
}
