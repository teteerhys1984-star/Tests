// تحويل صيغة الكتابة البسيطة التي يكتبها الطالب إلى LaTeX للعرض فقط.
type Item = { k: "run" | "op"; t: string; group?: string };

const SYMBOLS: Record<string, string> = {
  "∠": "\\angle ",
  "∥": "\\parallel ",
  "⊥": "\\perp ",
  "≅": "\\cong ",
  "∈": "\\in ",
  "°": "^{\\circ}",
  "π": "\\pi ",
  "△": "\\triangle ",
};
const OPS: Record<string, string> = {
  "×": "\\times ",
  "*": "\\times ",
  "÷": "\\div ",
  "−": "-",
  "–": "-",
  "≤": "\\le ",
  "≥": "\\ge ",
  "≠": "\\ne ",
  "≈": "\\approx ",
  ",": ",\\ ",
  "،": ",\\ ",
  "%": "\\%",
};

export function plainToTex(input: string): string {
  const s = input.replace(/[\\${}&#_~]/g, "");
  let i = 0;
  const closeOf: Record<string, string> = { "(": ")", "[": "]" };

  function number(): string {
    let b = "";
    while (i < s.length && /[\d.]/.test(s[i])) b += s[i++];
    return b;
  }
  function exponent(): string {
    if (s[i] === "(" || s[i] === "[") {
      const o = s[i++];
      return seq(closeOf[o]);
    }
    let e = "";
    if (s[i] === "-" || s[i] === "−") {
      e = "-";
      i++;
    }
    if (/[\d.]/.test(s[i] ?? "")) return e + number();
    if (/[A-Za-z]/.test(s[i] ?? "")) return e + s[i++];
    return e;
  }
  function atom(withPower = true): { t: string; group?: string } | null {
    const ch = s[i];
    if (ch === undefined) return null;
    let base: string;
    let group: string | undefined;
    if (/[\d.]/.test(ch)) {
      base = number();
      if (base === ".") base = ".";
    } else if (s.startsWith("cm", i)) {
      i += 2;
      base = "\\,\\mathrm{cm}";
    } else if (/[A-Za-z]/.test(ch)) {
      base = ch;
      i++;
      while (s[i] === "'" || s[i] === "’") {
        base += "'";
        i++;
      }
    } else if (ch === "(" || ch === "[") {
      i++;
      const start = i;
      const inner = seq(closeOf[ch], true);
      const closed = s[i - 1] === closeOf[ch] && i > start;
      group = inner;
      base = closed ? `\\left${ch}${inner}\\right${closeOf[ch]}` : `\\left${ch}${inner}\\right.`;
    } else if (ch === "√") {
      i++;
      while (s[i] === " ") i++;
      const a = atom(false);
      const inner = a ? (a.group ?? a.t) : "\\ ";
      base = `\\sqrt{${inner}}`;
    } else if (SYMBOLS[ch]) {
      i++;
      base = SYMBOLS[ch];
    } else return null;
    if (withPower && s[i] === "^") {
      i++;
      base = `${base}^{${exponent()}}`;
      group = undefined;
    }
    return { t: base, group };
  }
  function run(): Item | null {
    let t = "";
    let count = 0;
    let group: string | undefined;
    for (;;) {
      while (s[i] === " ") i++;
      const save = i;
      const a = atom();
      if (!a) {
        i = save;
        break;
      }
      t += a.t;
      group = a.group;
      count++;
    }
    return count ? { k: "run", t, group: count === 1 ? group : undefined } : null;
  }
  function seq(close?: string, consumeClose = false): string {
    const items: Item[] = [];
    for (;;) {
      while (s[i] === " ") i++;
      if (i >= s.length) break;
      if (close && s[i] === close) {
        if (consumeClose) i++;
        break;
      }
      const r = run();
      if (r) {
        items.push(r);
        continue;
      }
      const ch = s[i++];
      if (ch === "/") items.push({ k: "op", t: "/" });
      else items.push({ k: "op", t: OPS[ch] ?? ch });
    }
    const out: Item[] = [];
    for (let j = 0; j < items.length; j++) {
      const it = items[j];
      if (it.k === "op" && it.t === "/") {
        const prev = out[out.length - 1];
        const next = items[j + 1];
        if (prev && prev.k === "run" && next && next.k === "run") {
          out.pop();
          out.push({ k: "run", t: `\\dfrac{${prev.group ?? prev.t}}{${next.group ?? next.t}}` });
          j++;
          continue;
        }
        out.push({ k: "op", t: "/" });
      } else out.push(it);
    }
    return out.map((x) => x.t).join("");
  }
  let result = "";
  while (i < s.length) {
    const before = i;
    result += seq();
    if (i === before) i++;
  }
  return result;
}
