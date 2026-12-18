import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

// Собирает контактный лист из tools/shots/cover-01..06.png.
// Сначала запустите `node tools/covers.mjs` при поднятом сервере.

const covers = await Promise.all(
  Array.from({ length: 6 }, (_, index) =>
    readFile(`tools/shots/cover-${String(index + 1).padStart(2, "0")}.png`),
  ),
);

const cells = covers
  .map((buffer) => `<img src="data:image/png;base64,${buffer.toString("base64")}" alt="" />`)
  .join("");

const html = `<!doctype html>
<html>
<head>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #0b0b0c; }
  body { padding: 28px; }
  .sheet {
    display: grid;
    grid-template-columns: repeat(3, 377px);
    gap: 28px;
    width: max-content;
  }
  img {
    display: block;
    width: 377px;
    height: 502px;
    border: 1px solid rgba(241, 236, 225, 0.16);
    border-radius: 2px;
  }
</style>
</head>
<body><div class="sheet">${cells}</div></body>
</html>`;

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--hide-scrollbars"],
});
const page = await browser.newPage({
  viewport: { width: 1243, height: 1088 },
  deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: "docs/screenshots/covers.png", fullPage: true });
await browser.close();
console.log("docs/screenshots/covers.png");
