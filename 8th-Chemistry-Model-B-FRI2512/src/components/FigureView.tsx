import React from "react";
import type { Figure } from "@/data/quiz";
import { BohrAtom, BurnerFlame, IonicTransfer, LewisAtom, LewisMolecule, SubatomicMap } from "./diagrams";
import { Chem, RichText } from "@/lib/sci";

export const FigureView: React.FC<{ figure: Figure; compact?: boolean }> = ({ figure, compact }) => {
  const width = compact ? 170 : 230;
  const box = (children: React.ReactNode, caption?: string) => (
    <figure className="mx-auto w-full max-w-[19rem] rounded-2xl border border-sky-200/12 bg-slate-950/45 p-3">
      <div dir="ltr" className="mx-auto w-full" style={{ maxWidth: width }}>
        {children}
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-[0.78rem] leading-relaxed text-slate-400">
          <RichText text={caption} />
        </figcaption>
      )}
    </figure>
  );

  switch (figure.type) {
    case "bohr":
      return box(
        figure.nuclear ? (
          <div className="flex items-center gap-3">
            <div className="sci-block shrink-0 text-[1.6rem] font-semibold text-slate-100">
              <Chem>{`^{${figure.nuclear.mass}}_{${figure.nuclear.z}}${figure.symbol}`}</Chem>
            </div>
            <div className="min-w-0 flex-1">
              <BohrAtom symbol={figure.symbol} shells={figure.shells} labelShells={figure.labelShells} size={190} />
            </div>
          </div>
        ) : (
          <BohrAtom symbol={figure.symbol} shells={figure.shells} labelShells={figure.labelShells} size={230} />
        ),
        figure.caption,
      );
    case "lewis-atom":
      return box(<LewisAtom symbol={figure.symbol} sides={figure.sides} size={170} />, figure.caption);
    case "lewis-molecule":
      return box(
        <LewisMolecule
          left={figure.left}
          right={figure.right}
          pairs={figure.pairs}
          loneLeft={figure.loneLeft}
          loneRight={figure.loneRight}
          size={230}
        />,
        figure.caption,
      );
    case "ionic":
      return box(
        <IonicTransfer
          from={figure.from}
          to={figure.to}
          electrons={figure.electrons}
          fromCharge={figure.fromCharge}
          toCharge={figure.toCharge}
        />,
        figure.caption,
      );
    case "subatomic":
      return box(<SubatomicMap />, figure.caption);
    case "flame":
      return box(<BurnerFlame complete={figure.complete} />, figure.caption);
    case "nuclear": {
      const code = figure.mass ? `^{${figure.mass}}_{${figure.z}}${figure.symbol}` : `_{${figure.z}}${figure.symbol}`;
      return (
        <figure className="mx-auto w-full max-w-[19rem] rounded-2xl border border-sky-200/12 bg-slate-950/45 p-4 text-center">
          <div className="sci-block text-[2.1rem] font-semibold text-slate-100">
            <Chem>{code}</Chem>
          </div>
          <figcaption className="mt-2 text-center text-[0.78rem] leading-relaxed text-slate-400">
            <RichText text={figure.caption ?? ""} />
          </figcaption>
        </figure>
      );
    }
  }
};
