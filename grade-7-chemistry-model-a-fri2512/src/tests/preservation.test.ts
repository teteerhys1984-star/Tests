import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID } from "../config";
import { clearState, loadState, saveState, saveTab } from "../lib/store";
import { MemoryStorage } from "./helpers";

const app = process.cwd();
const root = path.resolve(app, "..");
const src = path.join(root, "7th-Chemistry-Model-A-FRI2512");
const read = (p: string) => readFileSync(p);

describe("المصدر والتصميم", () => {
  it("بصمات SHA-256 لملفات المصدر الـ53 لم تتغيّر", () => {
    const lines = readFileSync("SOURCE_SHA256SUMS.txt", "utf8").trim().split("\n");
    expect(lines).toHaveLength(53);
    for (const l of lines) {
      const [hash, file] = l.split(/\s+/);
      expect(createHash("sha256").update(read(path.join(src, file))).digest("hex"), file).toBe(hash);
    }
  });

  it("ملفات التصميم والعرض مطابقة للمصدر بايتاً", () => {
    const same = [
      "vite.config.ts", "src/main.tsx", "src/index.css", "src/katex.css", "src/lib/tex.tsx", "src/lib/sound.ts",
      "src/screens/QuizScreen.tsx", "src/utils/cn.ts",
      ...readdirSync(path.join(src, "src/components")).map((f) => `src/components/${f}`),
      ...readdirSync(path.join(src, "src/assets")).map((f) => `src/assets/${f}`),
      ...readdirSync(path.join(src, "src/fonts")).map((f) => `src/fonts/${f}`),
    ];
    for (const f of same) expect(read(path.join(app, f)).equals(read(path.join(src, f))), f).toBe(true);
    // شاشة البداية: الفرق الوحيد إصلاح انكماش حقل الاسم على الهاتف
    const welcome = readFileSync("src/screens/Welcome.tsx", "utf8").replace("h-12 sm:flex-1 ", "h-12 flex-1 ");
    expect(welcome).toBe(readFileSync(path.join(src, "src/screens/Welcome.tsx"), "utf8"));
  });
});

describe("عزل التخزين", () => {
  const g = globalThis as { localStorage?: unknown };
  let mem: MemoryStorage;
  beforeEach(() => { mem = new MemoryStorage(); Object.defineProperty(g, "localStorage", { value: mem, configurable: true }); });
  afterEach(() => { delete g.localStorage; });

  it("كل المفاتيح مبدوءة بـEXAM_ID، والحفظ والاستعادة سليمان", () => {
    mem.setItem("atom7.quiz.v1", '{"name":"غيره","submitted":true}');
    expect(loadState().name).toBe("");
    const s = { ...loadState(), name: "ط", answers: { q1b1: "1" }, screen: "review" as const, startedAt: 5 };
    saveState(s); saveTab(3);
    expect(mem.keys().filter((k) => k !== "atom7.quiz.v1").every((k) => k.startsWith(`${EXAM_ID}:`))).toBe(true);
    expect(loadState()).toMatchObject({ name: "ط", answers: { q1b1: "1" }, screen: "review", startedAt: 5 });
    clearState();
    expect(mem.keys()).toEqual(["atom7.quiz.v1"]);
  });

  it("لا يستعمل أي اختبار آخر المعرّف نفسه", () => {
    const hits = readdirSync(root).filter((d) => {
      const f = path.join(root, d, "src/config.ts");
      return d !== EXAM_ID && existsSync(f) && readFileSync(f, "utf8").includes(`"${EXAM_ID}"`);
    });
    expect(hits).toEqual([]);
  });
});
