import katex from "katex";

/**
 * صيغة النصوص في بنك الأسئلة:
 * كل تعبير رياضي يُكتب داخل {{...}} ويُعرض عبر KaTeX باتجاه LTR معزول،
 * وما عدا ذلك نص عربي عادي.
 */

const cache = new Map<string, string>();

/** يحوّل LaTeX إلى HTML عبر KaTeX (لا يظهر LaTeX الخام أبداً) */
export function texHtml(tex: string): string {
  const hit = cache.get(tex);
  if (hit) return hit;
  const html = katex.renderToString(tex, {
    throwOnError: false,
    strict: false,
    output: "html",
  });
  cache.set(tex, html);
  return html;
}

/**
 * يقسّم النص إلى مقاطع نصية/رياضية بالتناوب.
 * محلل واعٍ للأقواس: يقفز فوق أقواس LaTeX الداخلية مثل \frac{1}{4}
 * فلا يختلط قوس الإغلاق الداخلي بفاصل }} الخارجي.
 */
export function splitMarkup(text: string): { math: boolean; value: string }[] {
  const out: { math: boolean; value: string }[] = [];
  let i = 0;
  let buf = "";
  while (i < text.length) {
    if (text[i] === "{" && text[i + 1] === "{") {
      let depth = 2;
      let j = i + 2;
      while (j < text.length && depth > 0) {
        if (text[j] === "{") depth++;
        else if (text[j] === "}") depth--;
        j++;
      }
      if (buf) {
        out.push({ math: false, value: buf });
        buf = "";
      }
      out.push({ math: true, value: text.slice(i + 2, j - 2) });
      i = j;
    } else {
      buf += text[i];
      i++;
    }
  }
  if (buf) out.push({ math: false, value: buf });
  return out;
}

const ORD: [RegExp, string][] = [
  [/\\left|\\right/g, ""],
  [/\\[,;!]/g, " "],
  [/\\times/g, "×"],
  [/\\div/g, "÷"],
  [/\\cdot/g, "·"],
  [/\\pm/g, "±"],
  [/\\approx/g, "≈"],
  [/\\ne/g, "≠"],
  [/\\le/g, "≤"],
  [/\\ge/g, "≥"],
  [/\\sqrt\{([^{}]*)\}/g, "√($1)"],
  [/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)"],
  [/\^\{([^{}]*)\}/g, "^($1)"],
  [/\\[a-zA-Z]+/g, ""],
  [/[{}]/g, ""],
];

/** يحوّل نصاً بصيغة {{...}} إلى نص صريح مقروء (للتقارير النصية) */
export function markupToPlain(text: string): string {
  const segs = splitMarkup(text);
  return segs
    .map((s) => {
      if (!s.math) return s.value;
      let t = s.value;
      for (let pass = 0; pass < 3; pass++) {
        for (const [re, rep] of ORD) t = t.replace(re, rep);
      }
      return t.replace(/\s+/g, " ").trim();
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** LaTeX لكسر مع إشارة سليمة */
export function fracTex(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  if (d === 1) return `${n}`;
  const sign = n < 0 ? "-" : "";
  return `${sign}\\frac{${Math.abs(n)}}{${d}}`;
}

export function fracPlain(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  return d === 1 ? `${n}` : `${n}/${d}`;
}
