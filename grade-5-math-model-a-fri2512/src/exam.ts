export const titles =
  "الأول الثاني الثالث الرابع الخامس السادس السابع الثامن التاسع".split(" ");
export const intro = [
  "اختر الإجابة الصحيحة.",
  "أكمل الفراغات بما يناسبها.",
  "لتكن لدينا شبكة الإحداثيات المجاورة، والمطلوب:",
  "احسب ناتج كل مما يأتي:",
  "",
  "",
  "يبيّن التمثيل البياني بالخطوط المجاور تطوّر عدد طلاب الصف الخامس في إحدى المدارس خلال الأعوام من $2019$ حتى $2024$. والمطلوب:",
  "في الشكل المجاور $ABCD$ معيّن طول ضلعه $AB = 4 cm$ وفيه $Â = 50°$ و $B̂ = 130°$. والمطلوب:",
  "في الشكل المجاور $ABCD$ مربع طول ضلعه $3 cm$، و $BEFC$ مستطيل فيه $BE = 5 cm$. والمطلوب:",
];
export type Work = Record<string, string>;
export type Field = {
  label: string;
  key: string;
  marks: number;
  kind: string;
  options: string[];
};
function f(
  label: string,
  key: string,
  marks: number,
  kind = "num",
  options: string[] = [],
): Field {
  return { label, key, marks, kind, options };
}
const final = (key: string, m: number) => f("النتيجة النهائية", key, m);
const cm = (key: string, m: number, label = "النتيجة النهائية") =>
  f(label + " $(cm)$", key, m);
function q(g: number, text: string, solution: string, ...fields: Field[]) {
  return {
    g,
    text,
    solution,
    fields,
    max: fields.reduce((a, b) => a + b.marks, 0),
  };
}
function mc(t: string, o: string[], n: number, s: string) {
  return q(0, t, s, f("الإجابة", o[n], 2, "choice", o));
}
const step = (k: string, m = 1) => f("خطوات الحل والحساب", k, m, "step");
const point = (l: string, k: string, m: number) => f(l, k, m, "point");
export const questions = [
  mc(
    "الصيغة العددية للعدد «خمسة ملايين ومئتا ألف وثلاثة» هي:",
    ["5 200 300", "5 200 003", "5 020 003", "520 003"],
    1,
    "نجمع قيم المنازل: $5 000 000 + 200 000 + 3 = 5 200 003$.",
  ),
  mc(
    "تقريب العدد $7 932 523$ إلى أقرب ألف هو:",
    ["7 932 000", "7 930 000", "8 000 000", "7 933 000"],
    3,
    "رقم المئات $5$، فنزيد الآلاف واحداً ونصفّر المنازل الثلاث الأولى.",
  ),
  mc(
    "الزاوية التي قياسها $90°$ هي زاوية:",
    ["حادة", "قائمة", "منفرجة", "مستقيمة"],
    1,
    "ربع الدورة الكاملة يساوي $360° ÷ 4 = 90°$، وهو قياس الزاوية القائمة.",
  ),
  mc(
    "المضاعف المشترك الأصغر للعددين $3$ و $5$ هو:",
    ["8", "20", "15", "30"],
    2,
    "مضاعفات $3$ تبدأ بـ $3,6,9,12,15$ ومضاعفات $5$ بـ $5,10,15$، وأول مشترك هو $15$.",
  ),
  mc(
    "الكسر $7/4$ يُكتب بشكل كسر مركب:",
    ["1 3/4", "1 1/4", "3 3/4", "2 3/4"],
    0,
    "نقسم البسط على المقام: $7 = 4 × 1 + 3$، فيكون العدد $1 3/4$.",
  ),
  mc(
    "الكسر المساوي للعدد العشري $0.213$ هو:",
    ["213/10", "213/100", "213/1000", "21/1000"],
    2,
    "بعد الفاصلة ثلاث منازل، لذا نكتب $213$ جزءاً من ألف.",
  ),
  q(
    1,
    "إذا تحركنا من مبدأ الإحداثيات $3$ وحدات إلى اليمين ووحدتين إلى الأعلى نصل إلى النقطة $(…, …)$",
    "الانتقال يميناً يزيد الإحداثي الأول إلى $3$، والأعلى يزيد الثاني إلى $2$.",
    f("إحداثيات النقطة", "(3,2)", 3, "pair"),
  ),
  q(
    1,
    "زوايا المستطيل الأربع …",
    "أضلاع المستطيل المتجاورة متعامدة، لذلك قياس كل زاوية $90°$.",
    f("الإجابة", "قائمة", 2, "right"),
  ),
  q(
    1,
    "$4/5 = …/10$",
    "نضاعف المقام ونضاعف البسط أيضاً: $4 × 2 = 8$.",
    f("البسط الناقص", "8", 2),
  ),
  q(
    1,
    "قيمة الرقم $7$ في العدد $3 712 450$ هي …",
    "يقع الرقم في منزلة مئات الألوف: $7 × 100 000 = 700 000$.",
    final("700000", 3),
  ),
  q(
    2,
    "مثّل على الشبكة النقاط: $A(1,1)$ و $B(4,1)$ و $C(5,3)$.",
    "نعدّ أفقياً أولاً ثم عمودياً من المبدأ لكل نقطة: $A(1,1)$، $B(4,1)$، $C(5,3)$.",
    point("A", "(1,1)", 2),
    point("B", "(4,1)", 2),
    point("C", "(5,3)", 2),
  ),
  q(
    2,
    "عيّن النقطة $D$ بحيث يكون الرباعي $ABCD$ متوازي أضلاع، واكتب إحداثياتها.",
    "من $B$ إلى $C$ نتحرك وحدة يميناً ووحدتين أعلى. نكرر ذلك من $A$ فنصل إلى $D(2,3)$.",
    point("D", "(2,3)", 2),
    f("إحداثيات $D$", "(2,3)", 2, "pair"),
  ),
  q(
    3,
    "$3 412 519 + 1 201 601$",
    "نجمع المنازل المتناظرة، مع حمل العشرات: $519 + 601 = 1120$، ثم $3412 + 1201 + 1 = 4614$ ألفاً.",
    step("519+601=1120|3412519+1200000=4612519|3412+1201+1=4614|9+1=10"),
    final("4614120", 3),
  ),
  q(
    3,
    "$4 268 725 − 1 213 517$",
    "نطرح الآحاد والعشرات والمئات مع الاستلاف: $725 − 517 = 208$، ثم $4268 − 1213 = 3055$ ألفاً.",
    step("725-517=208|4268-1213=3055|4268725-1200000=3068725|15-7=8"),
    final("3055208", 3),
  ),
  q(
    4,
    "احسب ناتج الضرب: $217 × 14$",
    "نفكك العامل الثاني: $217 × 10 = 2170$ و $217 × 4 = 868$، ثم $2170 + 868 = 3038$.",
    step("217×10=2170|217×4=868|2170+868=3038|217×(10+4)"),
    final("3038", 4),
  ),
  q(
    4,
    "جد المضاعف المشترك الأصغر للعددين $6$ و $10$.",
    "نكتب المضاعفات: $6,12,18,24,30$ و $10,20,30$. أصغر عدد ظهر في القائمتين هو $30$.",
    step("6,12,18|10,20,30|2×3×5|6×5=30|10×3=30|6=2×3|10=2×5"),
    final("30", 4),
  ),
  q(
    5,
    "اكتب الكسر المركب $5 1/4$ بشكل كسر عادي، واكتب الكسر العادي $20/7$ بشكل كسر مركب.",
    "نحسب $5 × 4 + 1 = 21$ ونحتفظ بالمقام. ثم $20 = 7 × 2 + 6$ فنضع الباقي فوق المقام.",
    f("الكسر العادي", "21/4", 3, "fraction"),
    f("الكسر المركب", "2 6/7", 3, "mixed"),
  ),
  q(
    5,
    "رتّب الكسور الآتية تنازلياً (من الأكبر إلى الأصغر): $1/4, 2/3, 5/6, 11/12$",
    "نوحّد المقامات: $3/12, 8/12, 10/12, 11/12$ ثم نرتب البسوط من الأكبر إلى الأصغر.",
    step("3/12|8/12|10/12|0.25|0.83|0.66"),
    f("الترتيب من اليسار إلى اليمين", "11/12 > 5/6 > 2/3 > 1/4", 5, "order"),
  ),
  q(
    6,
    "انقل الجدول الآتي إلى ورقة إجابتك واملأ الفراغات فيه.",
    "نسقط النقاط على محور الأعداد. الأولى عند $60$، والثالثة في منتصف $80$ و $90$، والأخيرة في منتصف $100$ و $110$.",
    ...["60", "85", "105"].map((k, i) =>
      f(String([2019, 2021, 2024][i]), k, 1, "table"),
    ),
  ),
  q(
    6,
    "هل عدد الطلاب يزداد أم يتناقص؟",
    "يرتفع الخط من اليسار إلى اليمين كل عام، من $60$ إلى $105$.",
    f("الإجابة", "يزداد", 3, "choice", ["يزداد", "يتناقص"]),
  ),
  q(
    6,
    "في أي عام كان عدد الطلاب $100$ طالب؟",
    "نتتبع المستوى $100$ إلى نقطة الخط ثم نهبط إلى محور الأعوام فنقرأ $2023$.",
    f("العام", "2023", 3),
  ),
  q(
    7,
    "اكتب طول كل من $BC$ و $CD$ و $DA$ مع التعليل.",
    "كل ضلع يساوي $AB$ لأن أضلاع المعين الأربعة متساوية.",
    ...["BC", "CD", "DA"].map((l) => cm("4", 1, "$" + l + "$")),
    f("التعليل", "أضلاع المعين متساوية", 2, "reason"),
  ),
  q(
    7,
    "اكتب قياس كل من الزاويتين $Ĉ$ و $D̂$ مع التعليل.",
    "تقابل $C$ الرأس $A$ وتقابل $D$ الرأس $B$، وكل زاويتين متقابلتين في المعين متساويتان.",
    f("$Ĉ$ بالدرجات", "50", 1),
    f("$D̂$ بالدرجات", "130", 1),
    f("التعليل", "الزوايا المتقابلة متساوية", 2, "reason"),
  ),
  q(
    7,
    "احسب محيط المعين $ABCD$.",
    "المحيط يساوي أربعة أمثال طول الضلع: $4 × 4 = 16 cm$.",
    step("4×4|4+4+4+4|8+8"),
    cm("16", 2),
  ),
  q(
    7,
    "اذكر خاصتين من خواص المعيّن.",
    "من خواصه تساوي الأضلاع، وتوازي كل ضلعين متقابلين، وتساوي الزوايا المتقابلة، وتعامد القطرين وتنصيف كل منهما الآخر.",
    f("الخاصية الأولى", "أضلاعه متساوية", 2, "prop"),
    f("الخاصية الثانية", "قطراه متعامدان", 2, "prop"),
  ),
  q(
    8,
    "احسب طول $BC$.",
    "بما أن $ABCD$ مربع فأضلاعه متساوية: $BC = AD = 3 cm$.",
    cm("3", 2),
  ),
  q(
    8,
    "احسب طول $EF$.",
    "في المستطيل الضلعان المتقابلان متساويان: $EF = BC = 3 cm$.",
    cm("3", 2),
  ),
  q(
    8,
    "احسب طول $AE$.",
    "النقطة $B$ بين $A$ و $E$، لذا $AE = AB + BE = 3 + 5 = 8 cm$.",
    step("3+5|5+3|AB+BE|BE+AB"),
    cm("8", 3),
  ),
  q(
    8,
    "احسب محيط المستطيل $BEFC$.",
    "نجمع الطول والعرض ونضاعف الناتج: $2 × (5 + 3) = 2 × 8 = 16 cm$.",
    step(
      "2×(5+3)|2×(3+5)|(3+5)×2|(5+3)×2|5+3+5+3|3+5+3+5|2×8|8×2|10+6|6+10|5+5+3+3",
      2,
    ),
    cm("16", 3),
  ),
];
export const groups = titles.map((_, g) =>
  questions.map((q, i) => (q.g === g ? i : -1)).filter((i) => i >= 0),
);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const id = (i: number, j: number) => `${i}:${j}`;
export function normalize(s: string) {
  return s
    .replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632))
    .replace(/٫/g, ".")
    .replace(/،/g, ",")
    .replace(/[*xX·]/g, "×")
    .replace(/؛/g, ";")
    .replace(/−/g, "-")
    .replace(/[أإآ]/g, "ا")
    .replace(/[ً-ْـ]/g, "")
    .replace(/ة/g, "ه");
}
const clean = (s: string) => normalize(s).replace(/\s/g, "");
function property(s: string) {
  if (/ليس|غير|لات|لاتت|مختلف/.test(s)) return 0;
  if (
    /^([A-D]{2}=){3}[A-D]{2}$/.test(s) &&
    new Set(s.split("=").map((l) => l.split("").sort().join(""))).size === 4 &&
    s.split("=").every((l) => /^(AB|BC|CD|DA|BA|CB|DC|AD)$/.test(l))
  )
    return 1;
  if (/^(AC⊥BD|BD⊥AC)$/.test(s)) return 3;
  if (/^(AB∥CD|AD∥BC|CD∥AB|BC∥AD)$/.test(s)) return 4;
  if (
    (/ضلع|اضلاع/.test(s) &&
      /متساو|تساوي|متطابق|تتساو/.test(s) &&
      !/متقابل/.test(s)) ||
    s === "AB=BC=CD=DA"
  )
    return 1;
  if (/زواي|زاوي/.test(s) && /تقابل/.test(s) && /تساو|تطابق/.test(s)) return 2;
  if (/قطر/.test(s) && /تعامد|عمود/.test(s)) return 3;
  if (/تقابل/.test(s) && /توازي|متواز|يتواز/.test(s)) return 4;
  if (/قطر/.test(s) && /نصف|تنصيف/.test(s) && /الاخر|بعض/.test(s)) return 5;
  if (/قطر/.test(s) && /نصف|تنصيف/.test(s) && /زاوي|زواي/.test(s)) return 6;
  return 0;
}
const value = (s: string) => {
  const [a, b = "1", c] = s.split("/");
  return c === undefined && /^\d+(\.\d+)?$/.test(a) && /^\d+$/.test(b)
    ? Number(a) / Number(b)
    : NaN;
};
function validStep(i: number, raw: string, k: string) {
  const variants = k.split("|");
  const lines = raw.split(/[;\n]/).map(clean);
  const flip = (a: string) => {
    const match = a.match(/^(\d+)([×+])(\d+)$/);
    return match ? match[3] + match[2] + match[1] : a;
  };
  return lines.some((line) => {
    const parts = line.split("=").map(flip);
    if (!line) return false;
    if (
      variants.some(
        (v) =>
          v.split("=").map(flip).join("=") === parts.join("=") ||
          v.split("=").reverse().map(flip).join("=") === parts.join("="),
      )
    )
      return true;
    const [left, right] = parts;
    if (
      parts.length === 2 &&
      variants.some((v) => flip(v) === left) &&
      right === questions[i].fields[1]?.key
    )
      return true;
    if (i === 17)
      return ["3/12", "8/12", "10/12", "0.25", "0.83", "0.66"].some((v) =>
        line.split(/[,><]/).includes(v),
      );
    if (i === 15) return /^6,12,18(,24(,30)?)?$|^10,20,30$/.test(line);
    if (i === 28 && parts.length <= 2 && (!right || right === "16"))
      return (
        left.split("+").sort().join("+") === "3+3+5+5" ||
        ["(3+5)×2", "(5+3)×2", "2×(3+5)", "2×(5+3)"].includes(left)
      );
    if (parts.length !== 2 || !/^\d+$/.test(right)) return false;
    const match = left.match(/^(\d+)([+×-])(\d+)$/);
    if (!match) return false;
    const a = Number(match[1]),
      b = Number(match[3]),
      op = match[2],
      c = Number(right);
    if (!a || !b || c !== (op === "+" ? a + b : op === "-" ? a - b : a * b))
      return false;
    if (i === 14)
      return (
        (op === "×" && ((a === 217 && b <= 14) || (b === 217 && a <= 14))) ||
        (op === "+" && c === 3038 && a % 217 === 0)
      );
    if (i === 15) return op === "×" && c === 30 && [6, 10, 3, 5].includes(a);
    if (i === 12 || i === 13) {
      const [x, y] = i === 12 ? [3412519, 1201601] : [4268725, 1213517];
      if (op !== (i === 12 ? "+" : "-")) return false;
      return [1, 10, 100, 1000, 10000, 100000, 1000000].some((scale) => {
        const pairs = [
          [Math.floor(x / scale), Math.floor(y / scale)],
          [x % scale, y % scale],
          [x, Math.floor(y / scale) * scale],
          [x, y % scale],
          [Math.floor(x / scale) * scale, Math.floor(y / scale) * scale],
        ];
        return pairs.some(
          ([u, v]) => (a === u && b === v) || (i === 12 && b === u && a === v),
        );
      });
    }
    return false;
  });
}
export function grade(i: number, w: Work) {
  return questions[i].fields.map(({ key, kind, marks, label }, j) => {
    const override = w["review:" + id(i, j)];
    if (override !== undefined)
      return Math.min(marks, Math.max(0, Number(override)));
    const raw = normalize(w[id(i, j)] || "").trim(),
      s = clean(raw),
      k = clean(key);
    if (!s) return 0;
    switch (kind) {
      case "choice":
        return s === k ? marks : 0;
      case "right":
        return /^(قائمه|قائمات|اربعزواياقائمه|زواياقائمه|90°?|كلهاقائمه|متساويهو?قائمه|قائمهومتساويه|قائمه90°?|قياسكلمنها90°?)$/.test(
          s.replace(/[.،,]/g, ""),
        )
          ? marks
          : 0;
      case "pair":
      case "point": {
        const pair = s
          .replace(/^[DABC]=?/, "")
          .replace(/[()]/g, "")
          .split(",");
        if (pair.length !== 2) return 0;
        const count = pair.filter(
          (n, t) => value(n) === Number(k.slice(1, -1).split(",")[t]),
        ).length;
        return count === 2 ? marks : kind === "pair" ? count : 0;
      }
      case "reason":
        return property(s) === (i === 21 ? 1 : 2) ? marks : 0;
      case "prop":
        return property(s) &&
          (!j || property(s) !== property(clean(w[id(i, 0)] || "")))
          ? marks
          : 0;
      case "fraction":
        return /^\d+\/\d+$/.test(s) && value(s) === 5.25 ? marks : 0;
      case "mixed":
        return /^2[ +]+\d+\/\d+$/.test(raw) &&
          value(raw.slice(1).replace(/[ +]/g, "")) === 6 / 7
          ? marks
          : 0;
      case "order": {
        const a = s.match(/^\d+\/\d+(,\d+\/\d+){3}$/)
            ? s.split(",")
            : s.includes(">")
              ? s.split(">")
              : raw.split(/[,;\s]+/).filter(Boolean),
          b = k.split(">");
        if (a.length !== 4) return 0;
        const n = a.filter((v, t) => value(v) === value(b[t])).length;
        return n === 4 ? marks : n;
      }
      case "step":
        return validStep(i, raw, k) ? marks : 0;
      default:
        return value(
          label.includes("cm")
            ? s.replace(/cm$/i, "")
            : label.includes("درجات")
              ? s.replace(/°$/, "")
              : s,
        ) === Number(k)
          ? marks
          : 0;
    }
  });
}
export const score = (w: Work) =>
  sum(questions.map((_, i) => sum(grade(i, w))));
export const done = (i: number, w: Work) =>
  questions[i].fields.every((_, j) => w[id(i, j)]?.trim());
