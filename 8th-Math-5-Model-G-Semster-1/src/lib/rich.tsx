import { Fragment, useMemo } from "react";
import katex from "katex";

/** نص عربي مختلط مع رياضيات بين علامتي $ ... $ — تُعزل الرياضيات دائماً LTR */
export function Tex({ t, display = false }: { t: string; display?: boolean }) {
  const html = useMemo(
    () =>
      katex.renderToString(t, {
        throwOnError: false,
        displayMode: display,
        strict: "ignore",
        output: "html",
      }),
    [t, display],
  );
  return (
    <bdi dir="ltr" className={"math" + (display ? " display" : "")} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function Line({ s }: { s: string }) {
  const parts = s.split("$");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? <Tex key={i} t={p} /> : p ? <Fragment key={i}>{p}</Fragment> : null,
      )}
    </>
  );
}

/** سطر كامل مكوّن من معادلة واحدة فقط يُعرض في المنتصف */
const onlyMath = (l: string) => /^\$[^$]+\$$/.test(l.trim());

export function Rich({ s }: { s: string }) {
  const lines = s.split("\n");
  return (
    <>
      {lines.map((l, i) =>
        onlyMath(l) ? (
          <Tex key={i} t={l.trim().slice(1, -1)} display />
        ) : (
          <Fragment key={i}>
            {i > 0 && !onlyMath(lines[i - 1]) && <br />}
            <Line s={l} />
          </Fragment>
        ),
      )}
    </>
  );
}
