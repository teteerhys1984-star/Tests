import type { Passage, Tag } from "../data/types";
import { cn } from "../utils/cn";

export function TagChip({ tag }: { tag: Tag }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        tag === "من المنهاج" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-800"
      )}
    >
      {tag}
    </span>
  );
}

export function PassageView({ passage }: { passage: Passage }) {
  return (
    <figure className="print-card rounded-3xl border-2 border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-4 sm:p-6">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-bold text-indigo-700">
          {passage.kind === "poem" ? "المقطع الشعري" : "النص"}
        </span>
        <TagChip tag={passage.tag} />
      </div>
      {passage.kind === "poem" ? (
        <div className="space-y-3 text-center">
          {passage.verses.map(([a, b], i) => (
            <div
              key={i}
              className="font-naskh flex flex-col items-center justify-center gap-x-10 border-b border-indigo-100 pb-2 text-xl text-indigo-950 last:border-0 last:pb-0 sm:flex-row sm:border-0 sm:pb-0 sm:text-2xl"
            >
              <span>{a}</span>
              <span className="hidden text-indigo-300 sm:inline">✦</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      ) : passage.kind === "text" ? (
        <p className="font-naskh text-xl leading-loose text-indigo-950 sm:text-2xl">{passage.text}</p>
      ) : (
        <ul className="font-naskh list-inside list-disc text-xl">
          {passage.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
    </figure>
  );
}

export function Stem({ text, tag }: { text: string; tag?: Tag }) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-2">
      <div className="mb-0.5 flex justify-end">{tag && <TagChip tag={tag} />}</div>
      <p className="font-naskh text-center text-xl text-indigo-950 sm:text-2xl">{text}</p>
    </div>
  );
}
