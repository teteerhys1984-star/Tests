/* Workflow tests: welcome/start flow, EXAM_ID-isolated save & restore,
 * pre-submission review, results + lesson distribution, UTF-8 TXT report,
 * teacher gate (somer173), mute persistence and duplicate-render guards.
 * Runs the real public/exam.html in jsdom with Mock Fetch only.
 */
import { afterEach, describe, expect, test } from "vitest";
import {
  $,
  $$,
  answerAll,
  arabicAudit,
  ATTEMPTS_KEY,
  click,
  closeAll,
  EXAM_ID,
  makeDom,
  nav,
  opt,
  setSelect,
  setInput,
  sleep,
  SOUND_KEY,
  STATE_KEY,
  start,
  visibleText,
} from "./helpers";

const KEY_STATE = STATE_KEY;
afterEach(closeAll);

describe("welcome screen", () => {
  test("name is the only text field; Start stays disabled until it is typed", () => {
    const d = makeDom();
    expect($$(d, "input[type='text']").length).toBe(1);
    expect($(d, "#student-name")).toBeTruthy();
    expect(($(d, "#start-btn") as HTMLButtonElement).disabled).toBe(true);
    expect($(d, "#timer-val")).toBeFalsy();
    expect($(d, "[data-action='t-open']")).toBeTruthy();
    expect(arabicAudit(d).count).toBe(0);
    expect(/Class|Section|School name/.test(visibleText(d))).toBe(false);
  });
});

describe("start, timer, save", () => {
  test("starting saves state under EXAM_ID-namespaced keys", () => {
    const d = makeDom();
    start(d, "Sara Test");
    expect($(d, "#qcard")).toBeTruthy();
    expect($(d, "#timer-val")).toBeTruthy();
    expect((d.window as any).__tones).toBeGreaterThanOrEqual(2);
    const st = JSON.parse(d.window.localStorage.getItem(KEY_STATE)!);
    expect(st.name).toBe("Sara Test");
    expect(st.startTime).toBeGreaterThan(0);
    /* storage isolation: only this exam's keys exist, all EXAM_ID-prefixed */
    const keys: string[] = [];
    for (let i = 0; i < d.window.localStorage.length; i++)
      keys.push(d.window.localStorage.key(i)!);
    expect(keys.every((k) => k.startsWith(EXAM_ID + ":") || k.startsWith("pending:"))).toBe(true);
    expect(keys.some((k) => k.startsWith("g4u1exam"))).toBe(false);
  });

  test("exam screen reveals no answers before submission", () => {
    const d = makeDom();
    start(d, "Sara Test");
    expect(($(d, "#submit-btn") as HTMLElement).textContent!.trim()).toBe("Submit Exam");
    expect($$(d, ".qpill").length).toBe(10);
    expect($(d, "#progress-text")!.textContent).toContain("0 of 55");
    expect(visibleText(d)).not.toContain("Correct answer");
    expect($$(d, ".scorechip,.rstatus").length).toBe(0);
  });
});

describe("pre-submission answer review", () => {
  test("Submit opens a review dialog listing answered state without answers", () => {
    const d = makeDom();
    start(d, "Review Test");
    opt(d, 1, "a", 0);
    nav(d, 2);
    setSelect(d, 'select[data-q="2"][data-i="a"]', "bedroom");
    click(d, "#submit-btn");
    const modal = $(d, "#premodal");
    expect(modal).toBeTruthy();
    expect(modal!.getAttribute("role")).toBe("dialog");
    expect($$(d, "#premodal .preRow").length).toBe(10);
    expect($(d, "#premodal-title")!.textContent).toContain("Review before you submit");
    expect(visibleText(d)).toContain("2 of 55"); /* Q1 item + Q2 match */
    /* no answers, no explanations, no correctness anywhere in the dialog */
    expect(modal!.textContent).not.toContain("Correct answer");
    expect(modal!.textContent).not.toContain("Explanation");
    expect($$(d, "#premodal .scorechip,#premodal .rstatus").length).toBe(0);
    /* per-question chips reflect answered state only */
    const rows = $$(d, "#premodal .preRow");
    expect(rows[0].textContent).toContain("Partly answered"); /* 1 of 4 in Q1 */
    expect(rows[2].textContent).toContain("Not answered");
  });

  test("Go back closes the dialog; jump rows navigate; confirm submits", () => {
    const d = makeDom();
    start(d, "Review Flow");
    click(d, "#submit-btn");
    expect($(d, "#premodal")).toBeTruthy();
    click(d, '[data-action="pre-close"]');
    expect($(d, "#premodal")).toBeFalsy();
    expect($(d, "#qcard")).toBeTruthy();

    click(d, "#submit-btn");
    click(d, '#premodal [data-action="pre-jump"][data-q="4"]');
    expect($(d, "#premodal")).toBeFalsy();
    expect($(d, ".qnum")!.textContent).toBe("5"); /* jumped to Question 5 */

    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');
    expect($(d, "#premodal")).toBeFalsy();
    expect($(d, ".scorehero")).toBeTruthy(); /* results shown after confirm */
  });
});

describe("results, lesson distribution and TXT report", () => {
  test("full-credit submission shows results, 6-row lesson card and review", async () => {
    const d = makeDom();
    start(d, "Sara Test");
    answerAll(d);
    expect($(d, "#progress-text")!.textContent).toContain("55 of 55");
    expect($$(d, ".qpill.done").length).toBe(10);

    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');
    expect($(d, ".scorehero")).toBeTruthy();
    expect(visibleText(d)).toContain("Sara Test");
    expect(visibleText(d)).toContain("55 / 55");
    expect(visibleText(d)).toContain("100%");

    const stats = $$(d, ".stat .n").map((e) => e.textContent);
    expect(stats.slice(0, 3)).toEqual(["55", "0", "0"]);

    /* lesson distribution: 6 rows summing to 55/55 */
    const ldCard = $(d, ".ldCard");
    expect(ldCard).toBeTruthy();
    expect(ldCard!.querySelector("h2")!.textContent).toContain("Marks by lesson");
    const rows = $$(d, ".ldCard .ldRow");
    expect(rows.length).toBe(6);
    let awarded = 0;
    let max = 0;
    for (const row of rows) {
      const parts = row.querySelector(".ldScore")!.textContent!.split("/");
      awarded += parseInt(parts[0].trim(), 10);
      max += parseInt(parts[1].trim(), 10);
    }
    expect(awarded).toBe(55);
    expect(max).toBe(55);

    /* per-question review with explanations after submission only */
    expect($$(d, ".rq").length).toBe(10);
    expect($$(d, ".ritem").length).toBe(55);
    expect($$(d, ".rexpl").length).toBe(55);
    expect(visibleText(d)).toContain("Correct answer");
    expect(arabicAudit(d).bad.length).toBe(0);

    /* Google Sheets status line exists (delivery itself is Mock-Fetch tested) */
    expect($(d, "#sheet-line")).toBeTruthy();

    /* UTF-8 TXT report with BOM */
    click(d, '[data-action="txt"]');
    expect((d.window as any).__blobs.length).toBe(1);
    const blob = (d.window as any).__blobs[0];
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect([bytes[0], bytes[1], bytes[2]]).toEqual([0xef, 0xbb, 0xbf]);
    const txt = await blob.text();
    expect(txt).toContain("Sara Test");
    expect(txt).toContain("55 / 55");
    expect(txt).toContain("100%");
    expect(txt).toContain("طبيب");
    expect(txt).toContain("refrigerator");
    expect(/Section|Class name/.test(txt)).toBe(false);
  });

  test("Start New Attempt clears state but keeps the attempts log", () => {
    const d = makeDom();
    start(d, "Sara Test");
    answerAll(d);
    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');
    click(d, '[data-action="new"]');
    expect($(d, "#student-name")).toBeTruthy();
    expect(d.window.localStorage.getItem(KEY_STATE)).toBeNull();
    expect(JSON.parse(d.window.localStorage.getItem(ATTEMPTS_KEY)!).length).toBe(1);
  });
});

describe("save & restore", () => {
  test("mid-exam answers, question position and timer restore after reload", () => {
    const d1 = makeDom();
    start(d1, "Rana Restore");
    opt(d1, 1, "a", 0);
    nav(d1, 3);
    setSelect(d1, 'select[data-q="3"][data-i="a"]', "grandfather");
    nav(d1, 5);
    setInput(d1, 'input[data-q="5"][data-i="v1"]', "doctor");
    const seed = d1.window.localStorage.getItem(KEY_STATE)!;
    d1.window.close();

    const d2 = makeDom({ seed: { [KEY_STATE]: seed } });
    expect($(d2, "#qcard")).toBeTruthy();
    expect($(d2, ".qnum")!.textContent).toBe("5"); /* restored to Q5, where we left off */
    expect($(d2, "#toast")!.textContent).toContain("restored");
    nav(d2, 1);
    expect(
      $(d2, '[data-action="opt"][data-q="1"][data-i="a"][data-o="0"]')!.classList.contains("sel"),
    ).toBe(true);
    nav(d2, 3);
    expect(($(d2, 'select[data-q="3"][data-i="a"]') as HTMLSelectElement).value).toBe(
      "grandfather",
    );
    nav(d2, 5);
    expect(($(d2, 'input[data-q="5"][data-i="v1"]') as HTMLInputElement).value).toBe("doctor");
    expect($(d2, "#timer-val")).toBeTruthy();
  });

  test("a submitted state restores straight to the results screen", () => {
    const seedState = JSON.stringify({
      name: "Omar Partial",
      startTime: Date.now() - 60000,
      endTime: Date.now(),
      submitted: true,
      attemptId: "restore-test-1",
      answers: {},
      current: 0,
    });
    const d = makeDom({ seed: { [KEY_STATE]: seedState } });
    expect($(d, ".scorehero")).toBeTruthy();
    expect(visibleText(d)).toContain("Omar Partial");
  });
});

describe("teacher area", () => {
  test("gate rejects a wrong password and unlocks with somer173", () => {
    const d = makeDom();
    click(d, "[data-action='t-open']");
    expect($(d, "#tpass")).toBeTruthy();
    setInput(d, "#tpass", "wrong-pass");
    click(d, "[data-action='t-unlock']");
    expect($(d, "#terror")!.textContent).toContain("Incorrect");
    expect($(d, ".keyq")).toBeFalsy();
    setInput(d, "#tpass", "somer173");
    click(d, "[data-action='t-unlock']");
    expect($$(d, ".keyq").length).toBe(10);
    expect(visibleText(d)).toContain("Partial credit");
    expect(visibleText(d)).toContain("refrigerator");
    expect(visibleText(d)).toContain("not server-side security");
    expect(arabicAudit(d).bad.length).toBe(0);
  });

  test("attempts log records submissions and opens detail review", () => {
    const d = makeDom();
    click(d, "[data-action='t-open']");
    setInput(d, "#tpass", "somer173");
    click(d, "[data-action='t-unlock']");
    click(d, "[data-action='t-tab'][data-tab='att']");
    expect($(d, ".empty")).toBeTruthy();
    click(d, "[data-action='t-exit']");
    expect($(d, "#student-name")).toBeTruthy();

    start(d, "Tala Quick");
    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');
    expect(visibleText(d)).toContain("0 / 55");
    expect($$(d, ".stat .n")[2]!.textContent).toBe("55");

    click(d, "[data-action='t-open']");
    setInput(d, "#tpass", "somer173");
    click(d, "[data-action='t-unlock']");
    click(d, "[data-action='t-tab'][data-tab='att']");
    expect(visibleText(d)).toContain("Tala Quick");
    click(d, "[data-action='t-view']");
    expect($(d, ".attempt-detail .rq")).toBeTruthy();
  });
});

describe("mute persistence", () => {
  test("muted preference survives reload under the EXAM_ID key", () => {
    const d = makeDom({ seed: { [SOUND_KEY]: "1" } });
    start(d, "Quiet Kid");
    expect((d.window as any).__tones).toBe(0);
  });
});

describe("no duplicated content in the rendered exam", () => {
  test("each question renders exactly its own items, numbers and labels once", () => {
    const d = makeDom();
    start(d, "Dup Check");
    const X = (d.window as any).__exam;
    expect($$(d, ".qpill").length).toBe(X.QS.length);

    /* Q1: 4 items, numbering 1.–4. exactly once each */
    nav(d, 1);
    expect($$(d, "#qcard .item").length).toBe(4);
    expect($$(d, ".qnum").length).toBe(1);
    expect($(d, ".qnum")!.textContent).toBe("1");
    expect($$(d, "#qcard .pnum").map((e) => e.textContent)).toEqual(["1.", "2.", "3.", "4."]);
    expect($(d, ".progress-label")!.textContent).toContain("Question 1 of 10");

    /* Q2: 5 match rows, icon rows carry no item numbers */
    nav(d, 2);
    expect($$(d, "#qcard .matchrow").length).toBe(5);
    expect($$(d, "#qcard .pnum").length).toBe(0);

    /* Q3: 7 items across two part labels */
    nav(d, 3);
    expect($$(d, "#qcard .item, #qcard .matchrow").length).toBe(7);
    expect($$(d, "#qcard .partlabel").length).toBe(2);

    /* Q4: 4 clocks */
    nav(d, 4);
    expect($$(d, "#qcard .clockitem").length).toBe(4);

    /* Q5: 12 vocabulary rows, six distinct lesson group headers, no item numbers */
    nav(d, 5);
    expect($$(d, "#qcard .vocabrow").length).toBe(12);
    expect($$(d, "#qcard .vgroup").length).toBe(6);
    expect($$(d, "#qcard .pnum").length).toBe(0);
    const vgroupTexts = $$(d, "#qcard .vgroup-h").map((e) => e.textContent);
    expect(new Set(vgroupTexts).size).toBe(6);

    /* Q8: five ordering cards, numbered once each 1..5 */
    nav(d, 8);
    expect($$(d, "#orderlist .ocard").length).toBe(5);
    expect($$(d, "#orderlist .onum").map((e) => e.textContent)).toEqual([
      "1", "2", "3", "4", "5",
    ]);

    /* Q10: one passage, 6 items, numbering 1.–6. */
    nav(d, 10);
    expect($$(d, "#qcard .passage").length).toBe(1);
    expect($$(d, "#qcard .item").length).toBe(6);
    expect($$(d, "#qcard .pnum").map((e) => e.textContent)).toEqual([
      "1.", "2.", "3.", "4.", "5.", "6.",
    ]);

    /* one question badge, ten pills — nothing rendered twice */
    expect($$(d, ".qnum").length).toBe(1);
    expect($$(d, ".qpill").length).toBe(10);
  });

  test("timer advances and the two progress counters render once each", async () => {
    const d = makeDom();
    start(d, "Timer Test");
    await sleep(1150);
    expect($(d, "#timer-val")!.textContent).not.toBe("00:00");
    const counters = $$(d, "#qcard .submit-progress, #progress-text");
    expect(counters.length).toBe(2);
  });
});
