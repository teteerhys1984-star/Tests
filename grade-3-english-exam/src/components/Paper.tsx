import { LETTERS, type Question, type Sub } from "../data/exam";
import { timeToDigits, timeToWords } from "../lib/marking";
import { ClockFace, Stars } from "./art";
import { Timetable } from "./Timetable";

const Blank = ({ w = 28 }: { w?: number }) => <span className="inline-block border-b-2 border-ink/60 align-baseline" style={{ width: `${w}mm` }}>&nbsp;</span>;
const Key = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded bg-aqua-100 px-1.5 font-bold text-aqua-700 print:bg-transparent print:underline">{children}</span>
);

/** Static, plain rendering of a subpart. With showKey the correct answers are shown. */
export function PaperSub({ sub, showKey }: { sub: Sub; showKey: boolean }) {
  switch (sub.kind) {
    case "wordbank":
      return (
        <div>
          <p className="mb-2 text-sm"><b>Word bank:</b> {sub.bank.join(" · ")}</p>
          <ol className="list-decimal space-y-2 pl-6">
            {sub.items.map((it, i) => (
              <li key={i}>
                {sub.stars && it.stars !== undefined && <span className="mr-2 inline-block align-middle"><Stars count={it.stars} /></span>}
                {it.before} {showKey ? <Key>{it.answer}</Key> : <Blank />} {it.after}
              </li>
            ))}
          </ol>
        </div>
      );
    case "match":
      return (
        <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-ink-soft">{sub.stemsHeading}</p>
            <ol className="space-y-2">
              {sub.stems.map((s, i) => (
                <li key={i} className="flex items-center gap-2">
                  <b>{i + 1}.</b>
                  {s.clock && <ClockFace time={s.clock} size={72} />}
                  {s.img && <img src={s.img} alt={s.alt} className="h-16 w-auto rounded ring-1 ring-lav-100" />}
                  <span>{s.text}</span>
                  <span className="ml-auto">{showKey ? <Key>{LETTERS[s.answer]}</Key> : <Blank w={10} />}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-ink-soft">{sub.optionsHeading}</p>
            <ul className="space-y-1">
              {sub.options.map((o, k) => (
                <li key={k}><b>{LETTERS[k]}.</b> {o}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    case "mcq":
      return (
        <ol className="list-decimal space-y-3 pl-6">
          {sub.items.map((it, i) => (
            <li key={i}>
              {it.prompt.includes("___") ? it.prompt.replace("___", "______") : <i>Choose the word that is different.</i>}
              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                {it.options.map((o, k) => (
                  <span key={k}>
                    {showKey && k === it.answer ? <Key>{LETTERS[k]}. {o}</Key> : <>{LETTERS[k]}. {o}</>}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      );
    case "tf":
      return (
        <div>
          {sub.image && <img src={sub.image.src} alt={sub.image.alt} className="mb-3 max-h-44 rounded-xl ring-1 ring-lav-100" />}
          <ol className="list-decimal space-y-2 pl-6">
            {sub.items.map((it, i) => (
              <li key={i}>
                {it.prompt}{" "}
                <span className="ml-2 whitespace-nowrap">
                  {showKey ? <Key>{it.answer ? "True" : "False"}</Key> : <>True / False</>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      );
    case "order":
      return (
        <ol className="list-decimal space-y-3 pl-6">
          {sub.items.map((it, i) => (
            <li key={i}>
              <span className="font-semibold">{it.tiles.join(" / ")}</span>
              <div className="mt-1">{showKey ? <Key>{it.answer}</Key> : <span className="block border-b-2 border-ink/50">&nbsp;</span>}</div>
              {showKey && it.alts?.map((a) => <div key={a} className="text-sm text-ink-soft">Also correct: {a}</div>)}
            </li>
          ))}
        </ol>
      );
    case "rewrite":
      return (
        <ol className="list-decimal space-y-3 pl-6">
          {sub.items.map((it, i) => (
            <li key={i}>
              {it.text}
              <div className="mt-1">{showKey ? <Key>{it.answer}</Key> : <span className="block border-b-2 border-ink/50">&nbsp;</span>}</div>
            </li>
          ))}
        </ol>
      );
    case "fill":
      return (
        <div>
          {sub.timetable && <Timetable />}
          <ol className="list-decimal space-y-3 pl-6">
            {sub.items.map((it, i) => (
              <li key={i}>
                <div className="flex flex-wrap items-center gap-3">
                  {it.clock && <ClockFace time={it.clock} size={72} />}
                  <span>
                    {it.segments.map((s, j) =>
                      typeof s === "string" ? (
                        <span key={j}>{s}</span>
                      ) : showKey ? (
                        <Key key={j}>{s.time ? `${timeToWords(s.time)} (${timeToDigits(s.time)})` : s.accept?.[0] + (s.distinct ? " / " + s.accept?.[1] : "")}</Key>
                      ) : (
                        <Blank key={j} w={32} />
                      ),
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );
  }
}

export function PassageBlock({ q }: { q: Question }) {
  if (!q.passage) return null;
  return (
    <div className="mb-3 rounded-2xl bg-sun-100/60 p-4 ring-1 ring-sun-300/60 print:bg-white print:ring-ink/30">
      <p className="font-serif text-lg font-bold">{q.passage.title}</p>
      <p className="mb-2 text-sm italic text-ink-soft">{q.passage.intro}</p>
      {q.passage.lines.map((l, i) => (
        <p key={i} className="font-serif leading-relaxed"><b>{l.who}:</b> {l.text}</p>
      ))}
      <p className="mt-2 text-xs text-ink-soft">Source: {q.passage.source}</p>
    </div>
  );
}
