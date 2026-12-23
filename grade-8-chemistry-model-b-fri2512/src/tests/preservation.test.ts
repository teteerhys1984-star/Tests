import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXAM_ID, STORAGE_KEYS } from "@/config";

const root = new URL("../../", import.meta.url);
const repo = new URL("../", root);
const SOURCE = "8th-Chemistry-Model-B-FRI2512";
const bytes = (path: string, base: URL) => readFileSync(new URL(path, base));
const text = (path: string, base: URL) => bytes(path, base).toString("utf8");
const sums = text("SOURCE_SHA256SUMS.txt", root)
  .trim()
  .split("\n")
  .map((line) => line.split(/\s+/) as [string, string]);

/** الملفات المعدّلة للتكامل فقط؛ كل ما عداها مطابق للمصدر بايتاً ببايت */
const TOUCHED = [
  "index.html",
  "package.json",
  "package-lock.json",
  "src/App.tsx",
  "src/components/TeacherArea.tsx",
  "src/data/quiz.ts",
  "src/index.css",
  "src/lib/grading.ts",
  "src/lib/sci.tsx",
  "src/lib/storage.ts",
];

describe("الحفاظ على المصدر", () => {
  it("20 ملف مصدر ببصماتها المسجّلة، وغير المعدّلة منقولة كما هي", () => {
    expect(sums).toHaveLength(20);
    let same = 0;
    for (const [hash, path] of sums) {
      const source = bytes(`${SOURCE}/${path}`, repo);
      expect(createHash("sha256").update(source).digest("hex"), path).toBe(hash);
      if (TOUCHED.includes(path)) continue;
      expect(bytes(path, root).equals(source), path).toBe(true);
      same += 1;
    }
    expect(same).toBe(20 - TOUCHED.length);
  });

  it("quiz.ts: سطر واحد مختلف فقط (تصحيح ^16_8O المؤكد)", () => {
    const now = text("src/data/quiz.ts", root).split("\n");
    const src = text(`${SOURCE}/src/data/quiz.ts`, repo).split("\n");
    expect(now).toHaveLength(src.length);
    const diff = now.map((line, i) => (line === src[i] ? -1 : i)).filter((i) => i >= 0);
    expect(diff).toHaveLength(1);
    expect(now[diff[0]]).toContain("#^16_8O#");
    expect(src[diff[0]]).toContain("#^1_8O#");
  });

  it("CSS الأصلي محفوظ: تغيّرت الاستيرادات فقط في أول الملف", () => {
    const now = text("src/index.css", root);
    const src = text(`${SOURCE}/src/index.css`, repo);
    expect(now.endsWith(src)).toBe(true);
    expect(now.slice(0, now.length - src.length)).toContain("@fontsource/ibm-plex-sans-arabic/400.css");
  });
});

describe("التكامل مع المنصة", () => {
  it("التخزين معزول بمعرّف الاختبار ولا مفاتيح chem8 القديمة", () => {
    expect(EXAM_ID).toBe("grade-8-chemistry-model-b-fri2512");
    const keys = Object.values(STORAGE_KEYS);
    expect(new Set(keys).size).toBe(3);
    expect(keys.every((name) => name.startsWith(`${EXAM_ID}:`))).toBe(true);
    expect(text("src/lib/storage.ts", root)).not.toContain("chem8.");
  });

  it("بوابة المعلم بكلمة المرور المعتمدة somer173 كما في المصدر", () => {
    expect(text("src/components/TeacherArea.tsx", root)).toContain('const TEACHER_PASSWORD = "somer173"');
  });

  it("مسجّل في الفهرس بتاريخ ثابت، ومجلد المصدر مستثنى من النشر", () => {
    const { overrides } = JSON.parse(text("landing/exams.json", repo)) as {
      overrides: Record<string, unknown>;
    };
    expect(overrides[EXAM_ID]).toEqual({
      grade: 8,
      semester: 1,
      subject: "chemistry",
      title: "Grade 8 Chemistry-Model-B-FRI2512",
      addedAt: "23-12-2026",
    });
    expect(overrides[SOURCE]).toBeUndefined();
    for (const path of [".github/workflows/deploy.yml", "landing/scripts/build-exams.sh"]) {
      expect(text(path, repo), path).toContain(`"${SOURCE}"`);
    }
    const html = text("index.html", root);
    expect(html).toContain(`<meta name="exam-id" content="${EXAM_ID}" />`);
    expect(html).toContain('<meta name="exam-added-at" content="23-12-2026" />');
    expect(html).not.toContain("fonts.googleapis.com");
    expect(html).not.toContain("cdn.jsdelivr.net");
  });
});
