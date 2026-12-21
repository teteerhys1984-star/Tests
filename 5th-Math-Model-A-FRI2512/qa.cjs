const { chromium } = require("playwright"),
  assert = require("assert"),
  fs = require("fs"),
  ex = (() => {
    const exports = {};
    const file = require("esbuild").transformSync(
      fs.readFileSync("src/exam.ts", "utf8"),
      { loader: "ts", format: "cjs" },
    );
    const m = { exports };
    new Function("module", file.code)(m);
    return m.exports;
  })();
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on("pageerror", (e) => console.log("error", e));
    p.setDefaultTimeout(3000);
    await p.goto(process.env.QA_URL || "http://localhost:5173");
    await p.waitForSelector("input");
    const $ = (s) => p.locator(s),
      click = (s) => $(s).first().click(),
      btn = (s) =>
        p.getByRole("button", { name: s, exact: true }).first().click(),
      snap = async (n) => {
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: `/tmp/${n}.png`, fullPage: true });
      },
      mobile = async (yes) =>
        p.setViewportSize(
          yes ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        );
    await snap("home");
    await mobile(true);
    await snap("start");
    await mobile(false);
    assert.equal(
      await $("footer a").first().getAttribute("href"),
      "tel:0930215022",
    );
    assert.equal(
      await $("footer a").last().getAttribute("href"),
      "https://wa.me/963930215022",
    );
    await click(".bar button");
    await click(".bar button");
    await $("input").fill("سمر");
    await click(".start");
    await click(".choices button:nth-child(2)");
    await click('.keys button[aria-label="□/□"]');
    for (const k of ["1", "3"]) {
      await btnkey(k);
      if (k === "1") await p.keyboard.press("ArrowRight");
    }
    async function btnkey(k) {
      await click(`.keys button[aria-label="${k}"]`);
    }
    await btn("سطر");
    for (const k of ["0", ".", "2"]) await btnkey(k);
    assert.equal(await $("textarea").inputValue(), "1/3\n0.2");
    await btnkey("حذف");
    assert.equal(await $("textarea").inputValue(), "1/3\n0.");
    await btn("تراجع");
    assert.equal(await $("textarea").inputValue(), "1/3\n0.2");
    await snap("question");
    await mobile(true);
    await snap("phone");
    await p.reload();
    await p.waitForSelector("textarea");
    assert.equal(await $("textarea").inputValue(), "1/3\n0.2");
    await btn("التالي");
    assert.equal(await $("textarea").inputValue(), "");
    await btn("السابق");
    assert.equal(await $("textarea").inputValue(), "1/3\n0.2");
    await mobile(false);
    for (let n = 0; n < 29; n++) {
      assert.equal(await $(".pad").count(), 1);
      assert(!(await $(".model").count()));
      if (n === 10) {
        for (let a of ["1,1", "4,1", "5,3"]) await click(`[aria-label="${a}"]`);
      }
      if (n === 11) {
        await click('[aria-label="2,3"]');
        await $("#entry-1").fill("(2,3)");
        await snap("grid");
      }
      if (n === 12) {
        await $("#entry-0").fill("519+601=1120");
        await $("#entry-1").fill("4614120");
        await p.reload();
        await p.waitForSelector("textarea");
        assert.equal(await $("#entry-1").inputValue(), "4614120");
        await snap("multi");
      }
      if (n === 18) await snap("chart");
      if (n === 21) await snap("rh");
      if (n === 25) await snap("rect");
      await mobile(true);
      if (await p.evaluate(() => document.documentElement.scrollWidth > 390))
        console.log("overflow", n);
      await mobile(false);
      if (n < 28) await btn("التالي");
    }
    await btn("تسليم الاختبار");
    await p.waitForSelector(".summary");
    console.log(await $(".summary").innerText());
    assert((await $(".summary").innerText()).includes("16 / 100"));
    await p.screenshot({ path: "/tmp/result.png" });
    await mobile(true);
    await p.screenshot({ path: "/tmp/small-result.png" });
    await mobile(false);
    const dl = p.waitForEvent("download");
    await click(".summary button");
    let d = await dl;
    assert(fs.readFileSync(await d.path(), "utf8").includes("519+601"));
    console.log(d.suggestedFilename());
    assert.equal(d.suggestedFilename(), "result-smr.txt");
    await btn("الرئيسية");
    await click(".bar button:last-child");
    await $("input").fill("bad");
    await click(".start");
    await p.waitForSelector("[role=alert]");
    await $("input").fill("somer173");
    await click(".start");
    await p.waitForSelector("select");
    assert((await $(".review").nth(3).innerText()).includes("1120"));
    await $(".criterion select").first().selectOption("0");
    assert((await $(".summary").innerText()).includes("15 / 100"));
    await $(".criterion select").first().selectOption("");
    await btn("ورقة الاختبار");
    assert.equal(await $(".model").count(), 0);
    await btn("سلم التصحيح");
    assert.equal(await $(".review article").count(), 29);
    await p.evaluate(
      (w) =>
        localStorage.setItem(
          "draft",
          JSON.stringify({ w, i: 28, name: "محمد" }),
        ),
      Object.fromEntries(
        ex.questions.flatMap((r, i) =>
          r.fields.map((f, j) => [`${i}:${j}`, f.key.split("|")[0]]),
        ),
      ),
    );
    await p.reload();
    await btn("تسليم الاختبار");
    console.log(await $(".summary").innerText());
    assert((await $(".summary").innerText()).includes("100 / 100"));
    assert.equal(ex.score({}), 0);
    assert.equal(
      ex.questions.reduce((s, q) => s + q.max, 0),
      100,
    );
    assert.equal(ex.score({ "14:0": "4×217=868", "14:1": "0" }), 1);
    assert.equal(ex.score({ "16:0": "42/8", "16:1": "2 12/14" }), 6);
    assert.equal(
      ex.score({ "24:0": "أضلاع المعين متساوية", "24:1": "أضلاعه متساوية" }),
      2,
    );
    assert.equal(ex.score({ "17:1": "1/4>2/3>5/6>11/12" }), 0);
    console.log("OK");
  } finally {
    await b.close();
  }
})();
