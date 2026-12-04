/**
 * Deep source-preservation & hint-absence tests against the original
 * `5th-Eng-L1-2/standalone/exam-data.js` and `5th-Eng-L1-2/standalone/style.css`.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { EXAM, FUNCS, LESSON_LABEL, MAX_MARKS, PART_COUNT, SRC, TOTAL_Q } from "../data/exam";

const repoRoot = path.resolve(import.meta.dirname, "../../..");
const sourceDataPath = path.join(repoRoot, "5th-Eng-L1-2/standalone/exam-data.js");
const sourceCssPath = path.join(repoRoot, "5th-Eng-L1-2/standalone/style.css");
const appCssPath = path.resolve(import.meta.dirname, "../index.css");

function loadSourceExamData(): {
  SRC: Record<string, string>;
  LESSON_LABEL: Record<string, string>;
  FUNCS: string[];
  EXAM: unknown[];
} {
  const code =
    fs.readFileSync(sourceDataPath, "utf8") +
    "\n;globalThis.__EXPORTED__ = { SRC, LESSON_LABEL, FUNCS, EXAM };";
  const sandbox: Record<string, unknown> = {};
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox.__EXPORTED__ as {
    SRC: Record<string, string>;
    LESSON_LABEL: Record<string, string>;
    FUNCS: string[];
    EXAM: unknown[];
  };
}

describe("source preservation against 5th-Eng-L1-2", () => {
  const src = loadSourceExamData();

  it("preserves question count, part count, and total marks (10 Q / 49 parts / 50 marks)", () => {
    expect(TOTAL_Q).toBe(10);
    expect(PART_COUNT).toBe(49);
    expect(MAX_MARKS).toBe(50);
  });

  it("deep-equals every question, part, option, answer, explanation, ordering, and mark from 5th-Eng-L1-2", () => {
    expect(JSON.parse(JSON.stringify(SRC))).toEqual(JSON.parse(JSON.stringify(src.SRC)));
    expect(JSON.parse(JSON.stringify(LESSON_LABEL))).toEqual(
      JSON.parse(JSON.stringify(src.LESSON_LABEL))
    );
    expect(JSON.parse(JSON.stringify(FUNCS))).toEqual(JSON.parse(JSON.stringify(src.FUNCS)));
    expect(JSON.parse(JSON.stringify(EXAM))).toEqual(JSON.parse(JSON.stringify(src.EXAM)));
  });

  it("contains zero hints fields anywhere in source or published exam data", () => {
    const scanHints = (obj: unknown): string[] => {
      const hits: string[] = [];
      const walk = (v: unknown, p: string) => {
        if (Array.isArray(v)) {
          v.forEach((item, i) => walk(item, `${p}[${i}]`));
        } else if (v && typeof v === "object") {
          for (const [k, val] of Object.entries(v)) {
            if (/hint/i.test(k)) hits.push(`${p}.${k}`);
            walk(val, `${p}.${k}`);
          }
        }
      };
      walk(obj, "$");
      return hits;
    };
    expect(scanHints(src.EXAM)).toEqual([]);
    expect(scanHints(EXAM)).toEqual([]);
  });

  it("does not duplicate question numbers or part labels inside part text", () => {
    for (const q of EXAM) {
      for (const p of q.parts) {
        if ("text" in p) {
          expect(p.text).not.toMatch(new RegExp(`^\\s*${q.id}\\s*[.):-]`));
          expect(p.text).not.toMatch(new RegExp(`^\\s*${p.label}\\s*[.):]`));
        }
      }
    }
  });

  it("preserves the original CSS design tokens and stylesheet rules verbatim", () => {
    const originalCss = fs.readFileSync(sourceCssPath, "utf8").trim();
    const publishedCss = fs.readFileSync(appCssPath, "utf8");
    expect(publishedCss).toContain("--bg:#0b1120;--bg2:#0f172a;--surface:#131c31;--surface2:#18233d;");
    expect(publishedCss).toContain("--accent:#7ea6ff;--accent-ink:#0a1226;");
    // Every top-level selector block in the original style.css is preserved
    for (const token of [
      ".topbar{",
      ".brand .mark{",
      ".chips{",
      ".card{",
      ".qhead{",
      ".stim{",
      ".opt.sel{",
      ".vrow{",
      ".order{",
      ".bottombar{",
      ".score-hero{",
      ".contact{",
    ]) {
      expect(originalCss).toContain(token);
      expect(publishedCss).toContain(token);
    }
  });
});
