import { chromium } from "playwright-core";

const BASE = "http://localhost:3210";

const catalog = await (
  await fetch(`${BASE}/api/v1/titles?pageSize=100`)
).json();
const titlesBySlug = new Map(
  catalog.items.map((title) => [title.slug, title]),
);
const coverSlugs = [
  "evangelion",
  "frieren",
  "steins-gate",
  "attack-on-titan",
  "cowboy-bebop",
  "monster",
];
const historyEntries = coverSlugs.map((slug, index) => {
  const title = titlesBySlug.get(slug);
  if (!title) throw new Error(`Unknown title ${slug}`);
  const updatedAt = new Date(
    Date.UTC(2026, 11, 18, 12, 0, 0) - index * 60_000,
  ).toISOString();
  return {
    id: `covers-${slug}`,
    status: "IN_PROGRESS",
    progress: null,
    startedAt: null,
    finishedAt: null,
    title,
    rating: null,
    createdAt: updatedAt,
    updatedAt,
  };
});

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--hide-scrollbars"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
await context.addCookies([
  { name: "kadroteka_session_hint", value: "1", url: BASE },
]);
const page = await context.newPage();
await page.route("**/api/v1/auth/me", (route) =>
  route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      id: "covers-reader",
      displayName: "Читатель",
      email: "covers@kadroteka.local",
      role: "USER",
      emailVerifiedAt: null,
    }),
  }),
);
await page.route("**/api/v1/me/library", (route) =>
  route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ items: historyEntries }),
  }),
);
await page.goto(BASE, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.locator("#history").scrollIntoViewIfNeeded();
await page.getByRole("region", { name: "Колода истории" }).waitFor();

const ticks = await page.getByRole("button", { name: /^Перейти к тайтлу/ }).all();
console.log(`ticks: ${ticks.length}`);

for (let index = 0; index < ticks.length; index += 1) {
  await ticks[index].click();
  await page.waitForTimeout(900);
  const card = page.locator("#history a[data-active]");
  const label = await card.getAttribute("aria-label");
  await card.screenshot({
    path: `tools/shots/cover-${String(index + 1).padStart(2, "0")}.png`,
  });
  console.log(index + 1, label);
}

await browser.close();
