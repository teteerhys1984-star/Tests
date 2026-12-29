#!/usr/bin/env node
/* ============================================================
   اختبارات متابعة حل الاختبارات وتوثيق اسم الطالب (Student Solved Tracker).

   تشغيل:
       node landing/tests/tracker.test.mjs
   ============================================================ */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createContext, Script } from "node:vm";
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

/* ============================================================
   اختبارات سلوكية لمزامنة «تم الحل» بين الأجهزة عبر الرابط:
   نشغّل سكربت التوجيه الحقيقي داخل DOM وهمي صغير، ونحاكي
   جهازين بذاكرتين منفصلتين: «لابتوب» يعلّم الاختبار، و«موبايل»
   يفتح رابط المزامنة فتظهر العلامة واسم الطالب على بطاقته.
   ============================================================ */

const routerMatch = templateHtml.match(/<script id="router-script">([\s\S]*?)<\/script>/);
assert.ok(routerMatch, "router-script block not found in landing/template.html");
const ROUTER_SOURCE = routerMatch[1];
const TRACKER_STORAGE_KEY = "tests-platform-student-tracker-v1";

class FakeClassList {
  constructor(owner) { this.owner = owner; }
  add(...names) { names.forEach((n) => this.owner.classes.add(n)); }
  remove(...names) { names.forEach((n) => this.owner.classes.delete(n)); }
  contains(name) { return this.owner.classes.has(name); }
  toggle(name, on) { if (on) this.owner.classes.add(name); else this.owner.classes.delete(name); }
}

class FakeEl {
  constructor(tag = "div", classes = []) {
    this.tagName = String(tag).toUpperCase();
    this.classes = new Set(classes);
    this.classList = new FakeClassList(this);
    this.children = [];
    this.parentNode = null;
    this.ownerDocument = null;
    this.attributes = new Map();
    this.listeners = new Map();
    this.hidden = false;
    this.value = "";
    this.textContent = "";
    this.checked = false;
    this.style = {};
    this.offsetWidth = 0;
    this.focusCount = 0;
  }
  addEventListener(type, handler) {
    const list = this.listeners.get(type) || [];
    list.push(handler);
    this.listeners.set(type, list);
  }
  dispatch(type, event = {}) {
    (this.listeners.get(type) || []).forEach((handler) => handler(event));
  }
  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  removeChild(child) {
    this.children = this.children.filter((c) => c !== child);
    child.parentNode = null;
    return child;
  }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
  removeAttribute(name) { this.attributes.delete(name); }
  closest(selector) {
    if (!selector.startsWith(".")) return null;
    const cls = selector.slice(1);
    let el = this;
    while (el) {
      if (el.classes && el.classes.has(cls)) return el;
      el = el.parentNode;
    }
    return null;
  }
  _find(cls) {
    for (const child of this.children) {
      if (child.classes.has(cls)) return child;
      const hit = child._find(cls);
      if (hit) return hit;
    }
    return null;
  }
  querySelector(selector) {
    return selector.startsWith(".") ? this._find(selector.slice(1)) : null;
  }
  querySelectorAll() { return []; }
  focus() {
    this.focusCount += 1;
    if (this.ownerDocument) this.ownerDocument.activeElement = this;
  }
  select() {}
  getBoundingClientRect() { return { top: 100 }; }
  scrollIntoView() {}
}

class FakeDoc {
  constructor() {
    this.byId = new Map();
    this.listeners = new Map();
    this.activeElement = null;
    this.allCards = [];
    this.allTrackers = [];
    this.body = this.createElement("body");
  }
  createElement(tag) {
    const el = new FakeEl(tag);
    el.ownerDocument = this;
    return el;
  }
  getElementById(id) { return this.byId.get(id) || null; }
  addEventListener(type, handler) {
    const list = this.listeners.get(type) || [];
    list.push(handler);
    this.listeners.set(type, list);
  }
  dispatch(type, event = {}) {
    (this.listeners.get(type) || []).forEach((handler) => handler(event));
  }
  querySelectorAll(selector) {
    if (selector === ".view") return [];
    if (selector === ".exam-card") return [...this.allCards];
    if (selector.includes(".exam-card__tracker")) {
      const m = selector.match(/data-exam="([^"]*)"/);
      return this.allTrackers.filter((t) => !m || t.getAttribute("data-exam") === m[1]);
    }
    return [];
  }
  execCommand() { return true; }
}

function plain(store) {
  return JSON.parse(JSON.stringify(store || {}));
}

function bootDevice({ href = "https://example.test/", stored = null, withCard = false, examId = "Grade 8 Algebra-Model-B-REVIEW" } = {}) {
  const doc = new FakeDoc();
  const els = {};
  const mk = (id, tag = "div", classes = []) => {
    const el = new FakeEl(tag, classes);
    el.ownerDocument = doc;
    if (id) { el.setAttribute("id", id); doc.byId.set(id, el); els[id] = el; }
    return el;
  };
  mk("stage", "main");
  mk("crumbs", "nav");
  mk("crumb-home", "button"); mk("crumb-grade", "button"); mk("crumb-semester", "button");
  mk("crumb-subject", "button"); mk("crumb-pro", "button");
  mk("crumb-sep-1"); mk("crumb-sep-2"); mk("crumb-sep-3"); mk("crumb-sep-4");
  mk("q", "input"); mk("q-hint"); mk("q-clear", "button");
  mk("view-search", "section"); mk("search-results"); mk("search-empty"); mk("search-count");
  mk("app"); els.app.hidden = false;
  mk("tracker-copy-sync", "button");
  mk("tracker-sync-count"); els["tracker-sync-count"].hidden = true;
  mk("tracker-sync-status"); els["tracker-sync-status"].hidden = true;

  let cardParts = null;
  if (withCard) {
    const card = new FakeEl("a", ["exam-card"]);
    card.ownerDocument = doc;
    card.setAttribute("data-folder", examId);
    const tracker = new FakeEl("span", ["exam-card__tracker"]);
    tracker.ownerDocument = doc;
    tracker.setAttribute("data-exam", examId);
    const toggle = new FakeEl("label", ["exam-tracker__toggle"]);
    const check = new FakeEl("input", ["exam-tracker__check"]);
    const field = new FakeEl("span", ["exam-tracker__field"]);
    field.hidden = true;
    const inp = new FakeEl("input", ["exam-tracker__input"]);
    const clearBtn = new FakeEl("button", ["exam-tracker__clear"]);
    clearBtn.hidden = true;
    [toggle, check, field, inp, clearBtn].forEach((el) => { el.ownerDocument = doc; });
    toggle.appendChild(check);
    field.appendChild(inp);
    field.appendChild(clearBtn);
    tracker.appendChild(toggle);
    tracker.appendChild(field);
    card.appendChild(tracker);
    doc.allCards = [card];
    doc.allTrackers = [tracker];
    cardParts = { card, tracker, toggle, check, field, inp, clearBtn };
  }

  const storageMap = new Map();
  if (stored) storageMap.set(TRACKER_STORAGE_KEY, JSON.stringify(stored));
  const localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k),
  };

  const start = new URL(href);
  const location = {
    href: start.href, search: start.search, hash: start.hash, pathname: start.pathname,
  };
  const history = {
    last: null,
    replaceState(_state, _title, url) {
      this.last = url;
      const u = new URL(url, location.href);
      location.href = u.href;
      location.search = u.search;
      location.hash = u.hash;
      location.pathname = u.pathname;
    },
  };
  const clipboard = {
    text: null,
    writeText(text) { this.text = String(text); return Promise.resolve(); },
  };

  const sandbox = {
    document: doc,
    localStorage,
    location,
    history,
    navigator: { clipboard },
    console, Math, JSON,
    Uint8Array, TextEncoder, TextDecoder, URL, URLSearchParams, btoa, atob,
    setTimeout, clearTimeout,
    addEventListener() {},
    scrollTo() {},
  };
  sandbox.window = sandbox;
  createContext(sandbox);
  new Script(ROUTER_SOURCE, { filename: "router-script" }).runInContext(sandbox);

  return { api: sandbox.TestsTracker, doc, els, storageMap, location, history, clipboard, cardParts, examId };
}

test("ترميز العلامات Base64URL: عربي ومعرّفات بمسافات، والفكّ يعيد الحالة نفسها", () => {
  const { api } = bootDevice();
  const store = {
    "Grade 8 Algebra Model B": { solved: true, student: "كرم" },
    "غير محلول": { solved: false, student: "لن تُحفظ" },
  };
  const raw = api.encodeStore(store);
  assert.match(raw, /^[A-Za-z0-9_-]+$/, "encoded state is URL-safe base64url (no +, /, =)");
  assert.deepEqual(plain(api.decodeStore(raw)), {
    "Grade 8 Algebra Model B": { solved: true, student: "كرم" },
  });
  assert.equal(api.decodeStore("!!!ليس-ترميزًا!!!"), null, "invalid payload decodes to null");
});

test("الموبايل: فتح رابط مزامنة اللابتوب يُظهر «تم الحل» واسم الطالب على البطاقة نفسها", () => {
  const examId = "Grade 8 Algebra-Model-B-REVIEW";
  const laptop = bootDevice({ href: "https://example.test/#g8/s2/math", withCard: true, examId });
  laptop.api.saveStore({ [examId]: { solved: true, student: "كرم" } });
  const link = laptop.api.buildSyncUrl();
  assert.ok(link.includes("done="), "sync link carries the solved state");
  assert.ok(link.endsWith("#g8/s2/math"), "sync link keeps the current route hash");

  const mobile = bootDevice({ href: link, withCard: true, examId });
  assert.deepEqual(plain(mobile.api.getStore()), { [examId]: { solved: true, student: "كرم" } });
  assert.equal(mobile.cardParts.check.checked, true, "checkbox appears checked on the other device");
  assert.equal(mobile.cardParts.card.classList.contains("is-solved"), true);
  assert.equal(mobile.cardParts.inp.value, "كرم", "student name travels inside the link");
  assert.equal(mobile.cardParts.field.hidden, false, "student field is visible");
  assert.equal(mobile.cardParts.card.getAttribute("data-student"), "كرم");
});

test("الرابط العادي بلا ?done= لا يمسح علامات الجهاز المحلية أبدًا", () => {
  const stored = { "exam-a": { solved: true, student: "سامي" } };
  const { api } = bootDevice({ href: "https://example.test/#g5", stored });
  assert.deepEqual(plain(api.getStore()), stored);
});

test("رابط مزامنة فارغ (بعد إلغاء كل العلامات) يُفرغ جهاز الموبايل أيضًا", () => {
  const { api: laptop } = bootDevice();
  const emptyLink = "https://example.test/?done=" + laptop.encodeStore({});
  const mobile = bootDevice({
    href: emptyLink,
    stored: { "exam-a": { solved: true, student: "سامي" } },
  });
  assert.deepEqual(plain(mobile.api.getStore()), {}, "an explicit empty snapshot replaces local state");
});

test("تحديد «تم الحل» على اللابتوب يعيد كتابة رابط الصفحة فورًا بعلاماته", () => {
  const examId = "Grade 8 Algebra-Model-B-REVIEW";
  const laptop = bootDevice({ href: "https://example.test/", withCard: true, examId });
  assert.ok(!laptop.location.search.includes("done="), "plain URL before any check");
  laptop.doc.dispatch("click", {
    target: laptop.cardParts.toggle,
    preventDefault() {},
    stopPropagation() {},
  });
  assert.ok(laptop.location.search.includes("done="), "URL now carries the check");
  const fromUrl = laptop.api.decodeStore(new URLSearchParams(laptop.location.search).get("done"));
  assert.deepEqual(plain(fromUrl), { [examId]: { solved: true, student: "" } });
  assert.equal(laptop.cardParts.check.checked, true);
});

test("زر «نسخ رابط المزامنة» ينسخ رابطًا يحمل العلامات ويعرض تأكيدًا", async () => {
  const examId = "Grade 7 Algebra-Model-A-REVIEW";
  const laptop = bootDevice({
    href: "https://example.test/#g7/s1/math",
    stored: { [examId]: { solved: true, student: "كرم" } },
  });
  laptop.els["tracker-copy-sync"].dispatch("click", {});
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.ok(laptop.clipboard.text && laptop.clipboard.text.includes("done="), "clipboard receives the sync link");
  const decoded = laptop.api.decodeStore(new URL(laptop.clipboard.text).searchParams.get("done"));
  assert.deepEqual(plain(decoded), { [examId]: { solved: true, student: "كرم" } });
  assert.equal(laptop.els["tracker-sync-status"].hidden, false, "copied confirmation is shown");
  assert.ok(laptop.els["tracker-sync-status"].textContent.includes("تم نسخ رابط المزامنة"));
});

test("واجهة المزامنة معلنة: زر النسخ ومعامل الرابط في القالب", () => {
  assert.ok(templateHtml.includes('id="tracker-copy-sync"'), "copy-sync button exists in the hero");
  assert.ok(templateHtml.includes("نسخ رابط المزامنة بين الأجهزة"), "button label explains the cross-device copy");
  assert.ok(templateHtml.includes("importTrackerFromUrl"), "router imports ?done= on load");
  assert.ok(templateHtml.includes("copyTrackerSyncLink"), "router builds the shareable sync link");
  assert.ok(templateHtml.includes("syncTrackerToUrl"), "every tracker change rewrites the URL");
});
