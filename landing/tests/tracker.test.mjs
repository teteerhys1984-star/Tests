#!/usr/bin/env node
/* ============================================================
   اختبارات متابعة حل الاختبارات وتوثيق اسم الطالب (Student Solved Tracker).

   تشغيل:
       node landing/tests/tracker.test.mjs
   ============================================================ */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, "..", "template.html");
const GENERATE = join(HERE, "..", "generate.py");

const templateHtml = readFileSync(TEMPLATE, "utf8");
const generatePy = readFileSync(GENERATE, "utf8");

test("قالب الصفحة يحتوي على أنماط شريط متابعة حل الاختبارات", () => {
  assert.ok(templateHtml.includes(".exam-card__tracker"), "CSS contains .exam-card__tracker");
  assert.ok(templateHtml.includes(".exam-card.is-solved"), "CSS contains .exam-card.is-solved");
  assert.ok(templateHtml.includes(".exam-tracker__toggle"), "CSS contains .exam-tracker__toggle");
  assert.ok(templateHtml.includes(".exam-tracker__input"), "CSS contains .exam-tracker__input");
  assert.ok(templateHtml.includes(".exam-tracker__clear"), "CSS contains .exam-tracker__clear");
  assert.ok(templateHtml.includes('id="s-user"'), "SVG defs contains s-user icon");
});

test("مولد الفهرس ينشئ بنية شريط المتابعة مع حقل الاسم وصندوق الاختيار", () => {
  assert.ok(generatePy.includes('class="exam-card__tracker"'), "generate.py builds tracker markup");
  assert.ok(generatePy.includes('class="exam-tracker__check"'), "generate.py builds checkbox");
  assert.ok(generatePy.includes('class="exam-tracker__input"'), "generate.py builds student name input");
  assert.ok(generatePy.includes('placeholder="اسم الطالب الذي حلّه..."'), "generate.py has student placeholder");
  assert.ok(generatePy.includes('data-folder='), "generate.py sets data-folder attribute");
});

test("سكربت التوجيه يحتوي على مفتاح التخزين ومنطق الحفظ والمزامنة", () => {
  assert.ok(templateHtml.includes("tests-platform-student-tracker-v1"), "Storage key defined");
  assert.ok(templateHtml.includes("TestsTracker"), "TestsTracker API exported");
  assert.ok(templateHtml.includes("applyTrackerToCard"), "applyTrackerToCard defined");
  assert.ok(templateHtml.includes("setCardSolvedState"), "setCardSolvedState defined");
  assert.ok(templateHtml.includes("data-student"), "Search incorporates data-student");
});

test("معالج النقر يعزل شريط المتابعة بالكامل ويمنع انتقال الرابط <a>", () => {
  // التأكد من استدعاء preventDefault و stopPropagation عند النقر داخل شريط المتابعة
  assert.ok(templateHtml.includes('e.preventDefault()'), "Calls e.preventDefault() on click");
  assert.ok(templateHtml.includes('e.stopPropagation()'), "Calls e.stopPropagation() on click");
  assert.ok(templateHtml.includes('tracker.querySelector(".exam-tracker__input")'), "Finds tracker text input");
  assert.ok(templateHtml.includes('e.target.closest(".exam-card__tracker")'), "Detects clicks inside tracker");
  assert.ok(templateHtml.includes('e.target.closest(".exam-tracker__toggle")'), "Detects clicks on toggle");
  assert.ok(templateHtml.includes('e.target.closest(".exam-tracker__clear")'), "Detects clicks on clear");
});

test("اختصارات لوحة المفاتيح لا تسلب التركيز عند الكتابة في حقل اسم الطالب", () => {
  assert.ok(templateHtml.includes('tag === "input" || tag === "textarea"'), "Keyboard shortcuts respect input fields");
});
