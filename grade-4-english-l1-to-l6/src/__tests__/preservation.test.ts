/* Source-integrity & preservation tests.
 *
 * 1. SHA-256 of every file in the repository source folder `4th-Eng-L1-6`
 *    must equal the hashes recorded when this exam was built — the source is
 *    never modified by this app.
 * 2. The exam data block (LESSONS → TOTAL_MARKS) in this app's public/exam.html
 *    must be byte-for-byte identical to the source document.
 * 3. The source stylesheet must be fully present (only one internal id/class
 *    rename is allowed) and the <head> must be unchanged.
 * 4. No question hints exist anywhere: the token "hint" (any case) must not
 *    appear in the published exam at all, and no `hint`/`hints` keys exist in
 *    the question data.
 * 5. Platform identity: EXAM_ID-namespaced storage, teacher password,
 *    Google Sheets endpoint/token, 12-field delivery contract constants.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { EXAM_HTML, EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "./helpers";
import { describe, expect, test } from "vitest";

const SOURCE_EXAM = readFileSync(
  new URL("../../../4th-Eng-L1-6/public/exam.html", import.meta.url),
  "utf8",
);

/* Recorded on 04-12-2026 from the pristine checkout (git status clean). */
const SOURCE_SHA256: Record<string, string> = {
  "index.html": "549efbcd2be053a3a3d55c848b2ac535cde62b44eb88057fad57298511f203ff",
  "package-lock.json": "15948ec692937a1a1568db397aab2838acd95077e20bd524dde2ef52899ce191",
  "package.json": "a362cff2155ac0f604ef70f6679453f916f84237dbbb3fe1e8c006feb272ed0a",
  "tsconfig.json": "2a760f56fa49b96935783a2c3b4ce63d67e4547fdace88c4f4361a0c4fc10848",
  "vite.config.ts": "18dd184b9091357fe23797ee047138e6af7663b59697ac45d6c3c219522db9fa",
  "public/exam.html": "d08f0bf50e0801d2919075b8a71f45c4c2670550e4a151fd29c9bb612bf0669d",
  "scripts/shots.mjs": "3258ff46f1c39cd674f1be63284bae6bccf70046e053d8f1395663668ad438ae",
  "scripts/test-exam.mjs": "9ebe4e9b028ee5988b0f1fe74e0c55da2d412fc7ccdb694691e5c0f9f45f9e9e",
  "shots/01-desktop-welcome.png": "fa9c929cbdaa5ae5fa344bb72601ef0ef2cc07ffc0f291d103a5925898189089",
  "shots/02-desktop-q1.png": "57639a900be8a2b2335e12de71b3f067cb21070dbc686be49ba4bf762e205164",
  "shots/03-desktop-q2-match.png": "01dec7879a1a1834ded31630a8a92b075bd2b0416033b1278011583153f59bcc",
  "shots/04-desktop-q3-avatars.png": "398912ee048aeee2406ca6656596abeaf7f531e96eb2cd72279c74358418abe6",
  "shots/05-desktop-q4-clocks.png": "ab073898243f7e5d134ea3488106296411b1d6b1b8e43c651e7c3b8f1b6b032b",
  "shots/06-desktop-q5-vocab.png": "90b438d3b08ecd583e9de77d124894c32d7f2983671e61a14e5e904fdf812d72",
  "shots/07-desktop-q8-order.png": "ea3554c0360ff74b54b262d17bcb586d84d6d0900cf9e08529c27f41a0407015",
  "shots/08-desktop-q9-scene.png": "1922886805ea03f7482c6bb349125a9c4caea214b0c39cb287756407494fe24d",
  "shots/09-desktop-q10-reading.png": "e31ae8fd9ec200d227225b0f70c1615effa47f910c892a81714980b4742f83c9",
  "shots/10-desktop-results.png": "dde57dddb82b504859c4aca0660857e026457296d4a39e83c89ecdfe568a6e13",
  "shots/11-desktop-teacher-key.png": "ba7bcb377804562d09882c01b622a3c37c81c6b108efe5d9671bfc15a5c58425",
  "shots/12-desktop-teacher-attempts.png": "3c96fe668dbbaf53907d46d484585cb2952cddb5778db8078f701d6eb38302d9",
  "shots/20-mobile-welcome.png": "4b3d411bb938286e26999a888e51d46bc34720b8b57f2fa91df99bce5f9fb4e2",
  "shots/21-mobile-q1.png": "93c0e6e4f50123fe90f75df101cdc8eef947e9f3812873025e2ae440cfd313a8",
  "shots/22-mobile-q4-clocks.png": "522946bb38bc23cbdec45e8dcaab69423b49e8e12913ad0fd234b28e56b8aaa7",
  "shots/23-mobile-q5-vocab.png": "49e735a33773d0fcb0dd6b4b1fbca592c9d4557a8e10083f4ba4b9eaa46df819",
  "shots/24-mobile-q9-scene.png": "53b9d737487ca864bb19f9926291450b95ca67a9822fc479b593c05a3c676717",
  "shots/25-mobile-results.png": "4322d9c705bc4c301e01a475bb863a84f130eff1982df3250eb9b99a2d1b056c",
  "shots/30-bundle-exam.png": "1bd689bf7289ea2c3109bb90c137e72405b0625d4c8d2e335c361aedf77fedc3",
  "src/App.tsx": "3100f48cf20055ce3869dd19ef96dd017522fbd96ff741caf076e91bb562a75e",
  "src/index.css": "816b283b15b0a6d0745d26c96f1d671ae796f5be2e79170345d738801f442e37",
  "src/main.tsx": "f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830",
  "src/vite-env.d.ts": "65996936fbb042915f7b74a200fcdde7e410f32a669b1ab9597cfaa4b0faddb5",
  "src/utils/cn.ts": "d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27",
};

function sourceFile(rel: string): Buffer {
  return readFileSync(new URL("../../../4th-Eng-L1-6/" + rel, import.meta.url));
}

describe("source folder integrity (4th-Eng-L1-6)", () => {
  test("every recorded source file exists and its SHA-256 is unchanged", () => {
    expect(Object.keys(SOURCE_SHA256).length).toBeGreaterThan(0);
    for (const [rel, expected] of Object.entries(SOURCE_SHA256)) {
      const actual = createHash("sha256").update(sourceFile(rel)).digest("hex");
      expect(actual, rel).toBe(expected);
    }
  });

  test("source exam document hash is pinned", () => {
    expect(
      createHash("sha256").update(sourceFile("public/exam.html")).digest("hex"),
    ).toBe(SOURCE_SHA256["public/exam.html"]);
  });
});

describe("published exam preserves the source content", () => {
  const dataBlock = (html: string): string => {
    const i = html.indexOf("const LESSONS");
    const marker = "const TOTAL_MARKS = TOTAL_ITEMS; /* 1 mark per item */";
    const j = html.indexOf(marker);
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    return html.slice(i, j + marker.length);
  };

  test("question data block is byte-identical to the source", () => {
    expect(dataBlock(EXAM_HTML)).toBe(dataBlock(SOURCE_EXAM));
  });

  test("<head> outside the stylesheet is byte-identical to the source", () => {
    /* the <style> block lives inside <head>; it is compared separately below,
       so strip style blocks before comparing the rest of the head */
    const headSansStyle = (html: string) => {
      const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>") + 7);
      return head.replace(/<style>[\s\S]*?<\/style>/g, "<style>...</style>");
    };
    expect(headSansStyle(EXAM_HTML)).toBe(headSansStyle(SOURCE_EXAM));
  });

  test("source stylesheet fully present (only the allowed internal rename differs)", () => {
    const style = (html: string) =>
      html
        .slice(html.indexOf("<style>"), html.indexOf("</style>"))
        .replace(/submit-hint/g, "submit-progress");
    const src = style(SOURCE_EXAM);
    const app = style(EXAM_HTML);
    expect(app.replace(/submit-progress/g, "submit-hint")).toContain(
      src.replace(/submit-progress/g, "submit-hint"),
    );
    // and the only difference in the original region is the rename itself:
    expect(app.startsWith(src.replace(/submit-hint/g, "submit-progress"))).toBe(true);
  });

  test("all original CSS custom properties (:root) are preserved verbatim", () => {
    const rootVars = (html: string) => {
      const m = html.match(/:root\{[\s\S]*?\}/);
      return m ? m[0] : "";
    };
    expect(rootVars(EXAM_HTML)).toBe(rootVars(SOURCE_EXAM));
  });
});

describe("hint removal", () => {
  test('the token "hint" does not appear anywhere in the published exam', () => {
    expect(/hint/i.test(EXAM_HTML)).toBe(false);
  });

  test("question data contains no hint/hints keys", () => {
    const i = EXAM_HTML.indexOf("const QS = [");
    const j = EXAM_HTML.indexOf("const TOTAL_ITEMS");
    const data = EXAM_HTML.slice(i, j);
    expect(/"[^"]*hints?[^"]*"\s*:/.test(data)).toBe(false);
    expect(/\b(hint|hints)\s*:/.test(data)).toBe(false);
  });

  test("no legacy un-namespaced storage keys remain", () => {
    expect(EXAM_HTML).not.toContain("g4u1exam");
    expect(EXAM_HTML).toContain(`const STORE_STATE = EXAM_ID + ":state"`);
    expect(EXAM_HTML).toContain(`const STORE_ATTEMPTS = EXAM_ID + ":attempts"`);
    expect(EXAM_HTML).toContain(`const STORE_SOUND = EXAM_ID + ":sound"`);
    expect(EXAM_HTML).toContain(`const EXAM_ID = "${EXAM_ID}"`);
  });
});

describe("platform identity & Sheets contract constants", () => {
  test("teacher password is somer173", () => {
    expect(EXAM_HTML).toContain('const TEACHER_PASSWORD = "somer173";');
  });

  test("exam id and title constants", () => {
    expect(EXAM_HTML).toContain(`const EXAM_ID = "${EXAM_ID}"`);
    expect(EXAM_HTML).toContain('const EXAM_TITLE = "Grade 4 English L1-6"');
  });

  test("Sheets endpoint and token match the grade5-math-unit1 reference", () => {
    const ref = readFileSync(
      new URL("../../../grade5-math-unit1/src/config.ts", import.meta.url),
      "utf8",
    );
    expect(EXAM_HTML).toContain(SHEETS_URL);
    expect(EXAM_HTML).toContain(SHEETS_TOKEN);
    expect(ref).toContain(SHEETS_URL);
    expect(ref).toContain(SHEETS_TOKEN);
  });

  test("delivery contract: text/plain POST, 3 attempts, 2s/5s delays, 30s timeout, pending queue", () => {
    expect(EXAM_HTML).toContain('headers: { "Content-Type": "text/plain;charset=utf-8" }');
    expect(EXAM_HTML).toContain("retryDelays: [2000, 5000]");
    expect(EXAM_HTML).toContain("timeoutMs: 30000");
    expect(EXAM_HTML).toContain('const PENDING_PREFIX = "pending:" + EXAM_ID + ":";');
    expect(EXAM_HTML).toContain("retryPending();");
    /* the 12 payload fields, in contract order */
    const payloadOrder = [
      "token:", "attemptId:", "examId:", "examTitle:", "studentName:",
      "startAt:", "submitAt:", "elapsedSec:", "summary:", "lessons:",
      "details:", "reportText:",
    ];
    const fn = EXAM_HTML.slice(
      EXAM_HTML.indexOf("function buildPayload"),
      EXAM_HTML.indexOf("function sheetPostOnce"),
    );
    const ret = fn.slice(fn.indexOf("return {")); /* the payload object literal only */
    let last = -1;
    for (const field of payloadOrder) {
      const at = ret.indexOf(field);
      expect(at, field).toBeGreaterThan(last);
      last = at;
    }
  });

  test("no external branding slipped into the exam document", () => {
    expect(EXAM_HTML).not.toContain("Arena");
  });
});
