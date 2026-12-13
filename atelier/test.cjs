const { chromium } = require("playwright");
const assert = require("node:assert/strict");
async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: [
      "--no-sandbox",
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
    ],
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    const { createServer } = require("node:http");
    const { readFile } = require("node:fs/promises");
    const path = require("node:path");
    const server = createServer(async (req, res) => {
      const file = path.resolve(
        "dist",
        "." + new URL(req.url, "http://localhost").pathname,
      );
      const mime = {
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".svg": "image/svg+xml",
        ".webp": "image/webp",
        ".mp4": "video/mp4",
      };
      try {
        if (!file.startsWith(path.resolve("dist") + path.sep)) throw Error();
        const data = await readFile(file);
        res.writeHead(200, {
          "Content-Type":
            mime[path.extname(file)] || "application/octet-stream",
        });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end();
      }
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    server.unref();
    page.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    page.on("console", (m) => {
      if (m.type() !== "debug") console.log(m.text().slice(0, 380));
    });
    const capture = async (name) => {
      await page
        .locator("#kalkulator")
        .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await page.waitForTimeout(600);
      await page.screenshot({ path: "captures/" + name + ".png" });
    };
    for (const [width, height] of [
      [390, 844],
      [1366, 900],
      [320, 658],
      [360, 800],
      [430, 920],
    ]) {
      await page.setViewportSize({ width, height });
      if (width === 390) {
        await page.goto(
          "http://127.0.0.1:" +
            server.address().port +
            "/index.html#kalkulator",
          { timeout: 90000 },
        );
        await page.locator("#cookieReject").click({ timeout: 15000 });
        await page.locator("#c19Mount[data-ready]").waitFor({ timeout: 60000 });
      }
      await capture(width);
      assert((await page.locator("#kalkulator").boundingBox()).height < 700);
      assert(
        await page
          .locator("#c19Mount canvas")
          .evaluate((c) => c.width > 100 && c.height > 100),
      );
      assert(
        await page
          .locator("#c19Mount")
          .evaluate((el) =>
            [
              ...el.shadowRoot.querySelectorAll(
                "#fixtures button, #rooms button",
              ),
            ].every((b) => b.scrollWidth <= b.clientWidth + 1),
          ),
      );
      console.log(
        width,
        await page.locator("#kalkulator").evaluate((el) => el.offsetHeight),
        await page.evaluate(() => [
          document.body.scrollWidth,
          document.body.scrollHeight,
          document.querySelector("#c19Mount").shadowRoot.querySelector("#total")
            .textContent,
        ]),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    // integration
    const core = require("../calculator.js");
    const act = (k) =>
      page
        .locator('[data-act="' + k + '"]:visible')
        .first()
        .click({ timeout: 16000 });
    const click = (k) => page.locator(k).click({ timeout: 16000 });
    const stored = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("tz-atelier-1")));
    const verify = async () => {
      const data = await stored();
      const sum = core.totalLabel(core.estimate(data[data.mode]), data.lang);
      const normalize = (s) =>
        s.replace(/\s/g, "").replace(/,(\d)0(?=zł|–|$)/g, ",$1");
      assert.equal(
        normalize(await page.locator("#total b").textContent()),
        normalize(sum),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    assert.equal(await page.inputValue("#area"), "12");
    await verify();
    const canvas = page.locator("#c19Mount canvas");
    const start = await canvas.screenshot();
    await act("equipment");
    await act("toggle bath");
    await page.waitForTimeout(500);
    assert.notDeepEqual(start, await canvas.screenshot());
    await act("toggle bath");
    await click("#expand");
    assert((await canvas.boundingBox()).height > 600);
    await click("#expand");
    await click("#langTrigger");
    await click("#ua");
    await act("add");
    await click("#close");
    assert.equal((await stored()).room.rooms.length, 1);

    await act("equipment");
    await act("rooms");
    await act("type room");
    await act("add");
    await act("new bath");
    await page.setViewportSize({ width: 390, height: 844 });
    await capture("two-rooms");
    await verify();
    assert.match(await page.locator("#rooms").textContent(), /2 \/ 2/);
    await act("rooms");
    await capture("choose-room");
    page.once("dialog", (d) => d.accept());
    await act("remove 2");
    await act("rooms");
    await act("type bath");
    await page.setViewportSize({ width: 430, height: 920 });
    await act("prop old");
    await page.fill("#area", "6,5");
    await verify();
    await click("#size");
    await page.locator("#c19Mount form input").first().fill("3");
    await page.locator("#c19Mount form input").last().fill("2,5");
    await click("#c19Mount form button");
    await verify();
    assert.equal((await stored()).room.rooms[0].geometry.perimeter, 11);
    await act("equipment");
    await act("toggle light");
    await act("toggle socket");
    await capture("bath");
    await page.reload();
    await page.locator("#c19Mount[data-ready]").waitFor({ timeout: 60000 });
    assert.equal(await page.inputValue("#area"), "7.5");
    await verify();
    const wall = page.locator('[data-act="surface wall"]');
    assert.equal(await wall.getAttribute("aria-pressed"), "true");
    const bounds = await canvas.boundingBox();
    await canvas.click({
      position: { x: bounds.width * 0.39, y: bounds.height * 0.42 },
    });
    assert.equal(await wall.getAttribute("aria-pressed"), "false");
    await verify();
    await act("surface wall");
    await act("add");
    await act("new kitchen");
    await act("equipment");
    for (const k of ["kitchen", "sink", "tap", "chair", "table", "light"])
      await act("toggle " + k);
    await verify();
    await capture("kitchen");
    await act("equipment");
    await act("rooms");
    await act("type room");
    await act("equipment");
    for (const k of [
      "bed",
      "sofa",
      "wardrobe",
      "chest",
      "table",
      "light",
      "socket",
    ])
      await act("toggle " + k);
    await capture("room");
    assert.equal(
      (await stored()).room.rooms[1].overrides["price2026-furniture-03"],
      "2",
    );
    await act("equipment");
    await act("rooms");
    await act("type kitchen");
    assert.equal(
      (await stored()).room.rooms[1].overrides["price2026-furniture-07"],
      "1",
    );
    await click("#total");
    await capture("summary");
    await click("#close");
    await act("rooms");
    page.once("dialog", (dialog) => dialog.accept());
    await act("remove 3");
    assert.equal((await stored()).room.rooms.length, 1);
    await act("rooms");
    await act("mode manual");
    await act("catalog");
    await act("filter electric");
    const lamp = 'input[data-id="price2026-electric-03"]';
    await page.fill(lamp, "3");
    await verify();
    await page.fill("#search", "umywalk");
    await page.fill('[data-id="inquiry-sink"]', "1");
    await act("filter chosen");
    await capture("catalog");
    await act("done");
    await verify();
    await act("mode room");
    await act("rooms");
    await act("type walls");
    await capture("walls");
    await act("rooms");
    await act("type floor");
    await act("equipment");
    await act("toggle parquet");
    await act("equipment");
    await page.fill("#area", "23");
    assert.equal(
      (await stored()).room.rooms[0].overrides["price2026-floor-04"],
      "23",
    );
    await capture("floor");
    await act("rooms");
    await act("type bath");
    await page.locator("input[type=range]").press("ArrowRight");
    assert.equal(await page.inputValue("#area"), "7.6");
    const metrics = await page.evaluate(async () => {
      const el = document
          .querySelector("#c19Mount")
          .shadowRoot.querySelector("[type=range]"),
        start = performance.now();
      for (let i = 1; i <= 80; i++) {
        el.value = String(i * 0.5);
        el.dispatchEvent(new Event("input"));
      }
      const cost = performance.now() - start;
      await new Promise(requestAnimationFrame);
      return {
        cost,
        area: document
          .querySelector("#c19Mount")
          .shadowRoot.querySelector("#area").value,
        load: performance.getEntriesByType("navigation")[0].loadEventEnd,
      };
    });
    console.log("80 inputs", metrics);
    assert.equal(metrics.area, "40");
    assert(metrics.cost < 1600);
    await verify();
    await click("#write");
    assert(await page.locator("#leadDialog").isVisible());
    await click("#leadClose");
    await page.setViewportSize({ width: 320, height: 660 });
    await capture("ua320");
    await act("catalog");
    await capture("ua320catalog");
    await verify();
    assert.equal(errors.length, 0);
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
