import katex from "katex";

const cache = new Map<string, string>();

/** يعرض عبارة LaTeX بخط KaTeX داخل عنصر معزول LTR */
export function K({ s, block }: { s: string; block?: boolean }) {
  const key = (block ? "B" : "I") + s;
  let html = cache.get(key);
  if (html === undefined) {
    try {
      html = katex.renderToString(s, {
        throwOnError: false,
        strict: "ignore",
        displayMode: !!block,
        output: "html",
      });
    } catch {
      html = s;
    }
    cache.set(key, html);
  }
  return (
    <bdi
      dir="ltr"
      className={block ? "kblock" : "kinl"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const UNITS = new Set(["cm", "m", "km", "kg", "g", "h", "mm", "min", "s"]);

function Plain({ s }: { s: string }) {
  const toks = s.split(/(\d+(?:[.,]\d+)?%?(?:\s?(?:cm|km|mm|kg|m|g)²?(?![A-Za-z]))?|[A-Za-z]+)/);
  return (
    <>
      {toks.map((t, i) => {
        if (i % 2 === 0) return t;
        if (/^\d/.test(t)) {
          const mm = t.match(/^([\d.,]+)\s?(cm|km|mm|kg|m|g)(²)?$/);
          if (mm) return <K key={i} s={`${mm[1]}\\,\\mathrm{${mm[2]}}${mm[3] ? "^2" : ""}`} />;
          return <K key={i} s={t.replace("%", "\\%")} />;
        }
        return <K key={i} s={UNITS.has(t) ? `\\mathrm{${t}}` : t} />;
      })}
    </>
  );
}

/** نص عربي يحوي مقاطع رياضية بين $...$ ؛ الأرقام والحروف اللاتينية تُعرض بـ KaTeX تلقائياً */
export function T({ s }: { s: string }) {
  s = s.replace(/\$([^$]*)\$\s*(cm|km|mm|kg|m|g)(²)?(?![A-Za-z])/g, (_a, x, u, sq) => `$${x}\\,\\mathrm{${u}}${sq ? "^2" : ""}$`);
  const lines = s.split("\n");
  return (
    <>
      {lines.map((ln, li) => (
        <span key={li}>
          {li > 0 && <br />}
          {ln.split("$").map((p, i) => (i % 2 ? <K key={i} s={p} /> : <Plain key={i} s={p} />))}
        </span>
      ))}
    </>
  );
}
