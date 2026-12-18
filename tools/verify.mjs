import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const BASE = "http://localhost:3210";
const SHOTS = "tools/shots";

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--hide-scrollbars"],
});

const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
let page = await context.newPage();
const publicPage = page;
let authContext = null;

const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(error.message));

await mkdir(SHOTS, { recursive: true });

const results = [];
let step = "init";

function assert(condition, label) {
  if (!condition) throw new Error(`[${step}] ${label}`);
  results.push(`PASS  ${step} — ${label}`);
}

async function until(predicate, label, timeout = 6000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await predicate()) return;
    await page.waitForTimeout(80);
  }
  throw new Error(`[${step}] timeout: ${label}`);
}

async function shot(name) {
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

async function textOf(locator) {
  return (await locator.innerText()).toLowerCase();
}

async function open(path) {
  await page.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

try {
  /* ————— Домашняя страница для гостя ————— */

  await open("/");
  step = "home/public-gate";
  await page.getByText("Колода доступна после входа", { exact: true }).waitFor();
  assert(
    (await page.getByRole("region", { name: "Полка тайтлов" }).count()) === 0,
    "гостю колода не показывается",
  );
  const homeHeader = page.locator("header").first();
  await homeHeader.getByRole("link", { name: "Войти", exact: true }).waitFor();
  assert(
    (await homeHeader.getByRole("link", { name: "Войти", exact: true }).count()) === 1,
    "в шапке главной есть вход",
  );
  assert(
    (await homeHeader
      .getByRole("link", { name: "Каталог", exact: true })
      .getAttribute("href")) === "/catalog",
    "в шапке есть ссылка на каталог",
  );
  await shot("verify-home-guest");

  step = "home/public-collections";
  const popularFromApi = await (
    await fetch(`${BASE}/api/v1/titles?kind=ANIME&sort=popularity&pageSize=6`)
  ).json();
  const recentFromApi = await (
    await fetch(`${BASE}/api/v1/titles?kind=ANIME&sort=updated&pageSize=6`)
  ).json();
  const popularList = page.getByRole("list", { name: "Популярные аниме" });
  const recentList = page.getByRole("list", { name: "Недавно обновлённые" });
  await popularList.waitFor();
  assert(
    (await popularList.locator("> li").count()) === popularFromApi.items.length,
    "популярных аниме столько же, сколько в API",
  );
  assert(
    (await recentList.locator("> li").count()) === recentFromApi.items.length,
    "недавно обновлённых столько же, сколько в API",
  );
  const popularFirst = (
    await popularList.locator("> li").first().locator("h3").textContent()
  )
    ?.trim()
    .toLowerCase();
  const recentFirst = (
    await recentList.locator("> li").first().locator("h3").textContent()
  )
    ?.trim()
    .toLowerCase();
  assert(
    popularFirst === popularFromApi.items[0].title.toLowerCase(),
    "популярные упорядочены по популярности",
  );
  assert(
    recentFirst === recentFromApi.items[0].title.toLowerCase(),
    "недавно обновлённые упорядочены по дате",
  );

  step = "home/section-order";
  const publicOrder = await page.evaluate(() => {
    const shelf = document.getElementById("shelf");
    const popular = document.querySelector(
      'section[aria-labelledby="home-popular-title"]',
    );
    const recent = document.querySelector(
      'section[aria-labelledby="home-updated-title"]',
    );
    const top = (element) =>
      element ? element.getBoundingClientRect().top + window.scrollY : null;
    return [top(shelf), top(popular), top(recent)];
  });
  assert(
    publicOrder.every((value) => typeof value === "number") &&
      publicOrder[0] < publicOrder[1] &&
      publicOrder[1] < publicOrder[2],
    "порядок: колода → популярные → недавно обновлённые",
  );

  /* ————— Колода после входа ————— */

  authContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  await authContext.addCookies([
    { name: "kadroteka_session_hint", value: "1", url: BASE },
  ]);
  const authPage = await authContext.newPage();
  authPage.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  authPage.on("pageerror", (error) => errors.push(error.message));
  await authPage.route("**/api/v1/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "verify-reader",
        displayName: "Читатель",
        email: "verify@kadroteka.local",
        role: "USER",
        emailVerifiedAt: null,
      }),
    }),
  );

  page = authPage;
  await open("/");
  const infoTitle = page.locator("aside h3");
  const shelfDeck = page.getByRole("region", { name: "Полка тайтлов" });
  await shelfDeck.waitFor({ timeout: 15000 });

  step = "home/deck-auth";
  assert((await shelfDeck.count()) === 1, "колода доступна после входа");
  assert((await textOf(infoTitle)).includes("евангелион"), "активный тайтл — Евангелион");
  await shot("verify-home-initial");

  step = "home/shelf";
  const shelfFromApi = await (
    await fetch(`${BASE}/api/v1/titles?onShelf=true&pageSize=100`)
  ).json();
  assert(
    (await page.locator('button[aria-label^="Перейти к тайтлу"]').count()) ===
      shelfFromApi.meta.total,
    "на главной только кураторская полка",
  );

  step = "home/next";
  await page.getByRole("button", { name: "Следующий тайтл", exact: true }).click();
  await until(async () => (await textOf(infoTitle)).includes("фрирен"), "инфо переключилось на Фрирен");
  await page.waitForTimeout(750);
  assert(
    (await page.getByRole("link", { name: /Открыть экспонат/ }).getAttribute("href")) === "/exhibit/frieren",
    "CTA ведёт на /exhibit/frieren",
  );
  await shot("verify-home-frieren");

  step = "home/upcoming";
  await page.getByRole("button", { name: "Перейти к тайтлу 6: Монстр", exact: true }).click();
  await until(async () => (await textOf(infoTitle)).includes("монстр"), "инфо переключилось на Монстр");
  await page.waitForTimeout(700);
  assert((await page.getByRole("link", { name: /Открыть экспонат/ }).count()) === 0, "у тайтла в работе нет ссылки-CTA");
  assert((await page.getByText("Экспонат в работе").count()) >= 1, "показан статус «Экспонат в работе»");

  step = "home/keyboard";
  await page.getByRole("button", { name: "Перейти к тайтлу 1: Евангелион", exact: true }).click();
  await until(async () => (await textOf(infoTitle)).includes("евангелион"), "возврат к Евангелиону");
  await shelfDeck.focus();
  await page.keyboard.press("ArrowRight");
  await until(async () => (await textOf(infoTitle)).includes("фрирен"), "ArrowRight → Фрирен");
  await page.keyboard.press("End");
  await until(async () => (await textOf(infoTitle)).includes("монстр"), "End → Монстр");
  await page.keyboard.press("Home");
  await until(async () => (await textOf(infoTitle)).includes("евангелион"), "Home → Евангелион");

  step = "home/drag";
  const deckBox = await shelfDeck.boundingBox();
  if (!deckBox) throw new Error("deck bounding box not found");
  const centerY = deckBox.y + deckBox.height / 2;
  await page.mouse.move(deckBox.x + deckBox.width * 0.55, centerY);
  await page.mouse.down();
  for (let i = 1; i <= 14; i += 1) {
    await page.mouse.move(deckBox.x + deckBox.width * 0.55 - i * 18, centerY);
    await page.waitForTimeout(14);
  }
  await page.mouse.up();
  await until(
    async () => (await textOf(infoTitle)).includes("фрирен"),
    "перетаскивание влево → Фрирен",
  );
  await page.waitForTimeout(700);
  await shot("verify-home-dragged");

  step = "home/open-cta";
  await page.getByRole("button", { name: "Перейти к тайтлу 1: Евангелион", exact: true }).click();
  await until(async () => (await textOf(infoTitle)).includes("евангелион"), "снова Евангелион");
  assert(
    (await page.getByRole("link", { name: /Открыть экспонат/ }).getAttribute("href")) === "/exhibit/evangelion",
    "CTA колоды ведёт на /exhibit/evangelion",
  );

  page = publicPage;
  await authContext.close();
  authContext = null;

  /* ————— Шаблонная страница тайтла ————— */

  await open("/title/evangelion");
  step = "title/template";
  const titleExhibitLink = page.getByRole("link", { name: /Открыть экспонат/ });
  assert(
    (await page.getByRole("heading", { level: 1, name: "Евангелион" }).count()) === 1,
    "шаблонная страница тайтла открыта",
  );
  assert(
    (await titleExhibitLink.getAttribute("href")) === "/exhibit/evangelion",
    "со страницы тайтла можно открыть экспонат",
  );
  assert(
    (await page
      .getByRole("heading", { name: "Коллекция и оценка", exact: false })
      .count()) === 1,
    "на странице тайтла есть личный блок",
  );
  assert(
    (await page
      .getByRole("heading", { name: "Кто здесь важен", exact: true })
      .count()) === 1,
    "на шаблонной странице есть персонажи",
  );
  await shot("verify-title-template");
  await titleExhibitLink.click();
  await page.waitForURL("**/exhibit/evangelion");
  await page.waitForTimeout(700);

  /* ————— Евангелион ————— */

  step = "eva/characters";
  const evaCharacterInfo = page.locator(
    "section[aria-labelledby='characters-title'] h3",
  );
  const evaDeck = page.getByRole("region", { name: "Персонажи Евангелиона" });
  assert((await textOf(evaCharacterInfo)).includes("синдзи икари"), "первый персонаж — Синдзи");
  await page.getByRole("button", { name: "Следующий персонаж", exact: true }).click();
  await until(async () => (await textOf(evaCharacterInfo)).includes("аска"), "next → Аска");
  await page.getByRole("button", { name: "Выбрать персонажа: Рэй Аянами", exact: true }).click();
  await until(async () => (await textOf(evaCharacterInfo)).includes("рэй аянами"), "tick → Рэй");
  await evaDeck.focus();
  await page.keyboard.press("ArrowRight");
  await until(async () => (await textOf(evaCharacterInfo)).includes("мисато"), "ArrowRight → Мисато");
  await page.keyboard.press("ArrowLeft");
  await until(async () => (await textOf(evaCharacterInfo)).includes("рэй аянами"), "ArrowLeft → Рэй");
  await page.locator("#characters-title").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await shot("verify-eva-characters");

  step = "eva/at-field";
  const atPanel = page.locator('[class*="atPanel"]').first();
  await atPanel.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const panelBox = await atPanel.boundingBox();
  if (!panelBox) throw new Error("atPanel bounding box not found");
  await page.mouse.move(panelBox.x + panelBox.width * 0.3, panelBox.y + panelBox.height * 0.4);
  await page.waitForTimeout(200);
  const atX = await atPanel.evaluate((el) => el.style.getPropertyValue("--at-x"));
  const atY = await atPanel.evaluate((el) => el.style.getPropertyValue("--at-y"));
  assert(atX !== "" && atX !== "50%", `--at-x реагирует на курсор (${atX || "empty"})`);
  assert(atY !== "" && atY !== "50%", `--at-y реагирует на курсор (${atY || "empty"})`);

  step = "eva/hover-leave";
  await page.mouse.move(20, 20);
  await page.waitForTimeout(150);
  const atXReset = await atPanel.evaluate((el) => el.style.getPropertyValue("--at-x"));
  assert(atXReset === "50%", "после ухода курсора поле возвращается в центр");

  /* ————— Фрирен ————— */

  await open("/exhibit/frieren");
  step = "frieren/characters";
  const frierenInfo = page.locator(
    "section[aria-labelledby='characters-title'] h3",
  );
  assert((await textOf(frierenInfo)).includes("фрирен"), "первый спутник — Фрирен");
  await page.getByRole("button", { name: "Следующий персонаж", exact: true }).click();
  await until(async () => (await textOf(frierenInfo)).includes("ферн"), "next → Ферн");
  await page.getByRole("button", { name: "Выбрать персонажа: Штарк", exact: true }).click();
  await until(async () => (await textOf(frierenInfo)).includes("штарк"), "tick → Штарк");

  step = "frieren/time";
  const status = page
    .locator("section[aria-labelledby='time-title'] [role='status']")
    .first();
  await page.getByRole("button", { name: "100 лет", exact: true }).click();
  await until(async () => (await textOf(status)).includes("через 100 лет"), "статус обновился на 100 лет");
  await page.waitForTimeout(1100);
  assert(
    (await page.getByRole("button", { name: "100 лет", exact: true }).getAttribute("aria-pressed")) === "true",
    "кнопка 100 лет нажата",
  );
  const timePanel = page.locator('[class*="timePanel"]').first();
  await timePanel.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await timePanel.screenshot({ path: `${SHOTS}/verify-frieren-time-100.png` });
  await page.getByRole("button", { name: "50 лет", exact: true }).click();
  await until(async () => (await textOf(status)).includes("через 50 лет"), "статус обновился на 50 лет");
  await page.waitForTimeout(900);
  await timePanel.screenshot({ path: `${SHOTS}/verify-frieren-time-50.png` });

  step = "exhibit/personal-panel";
  const personalPanel = page.locator(
    'section[aria-labelledby="personal-panel-title"]',
  );
  await personalPanel.getByRole("link", { name: "Войти", exact: true }).waitFor();
  assert(
    (await personalPanel
      .getByRole("heading", { name: "Коллекция и оценка", exact: false })
      .count()) === 1,
    "на странице экспоната есть личный блок",
  );
  assert(
    (await personalPanel.getByRole("link", { name: "Войти", exact: true }).count()) === 1,
    "анонимному предлагают войти",
  );
  assert(
    (await personalPanel
      .getByRole("heading", { name: "Средняя оценка читателей", exact: true })
      .count()) === 1,
    "блок оценок сообщества присутствует",
  );

  /* ————— Шаблон без экспоната ————— */

  await open("/title/death-note");
  step = "title/template-in-progress";
  assert(
    (await page.getByRole("heading", { level: 1, name: "Тетрадь смерти" }).count()) === 1,
    "шаблонная страница тайтла в работе открыта",
  );
  assert(
    (await page.getByText("Экспонат в работе", { exact: true }).count()) === 1,
    "для тайтла без сцены показан статус «Экспонат в работе»",
  );
  assert(
    (await page.getByRole("link", { name: /Открыть экспонат/ }).count()) === 0,
    "у тайтла без сцены нет ссылки на экспонат",
  );
  assert(
    (await page
      .getByRole("heading", { name: "Коллекция и оценка", exact: false })
      .count()) === 1,
    "шаблон тайтла в работе содержит личный блок",
  );

  /* ————— Каталог ————— */

  await open("/catalog");
  step = "catalog/initial";
  const catalogFromApi = await (
    await fetch(`${BASE}/api/v1/titles?pageSize=24`)
  ).json();
  const catalogResults = page.getByRole("list", { name: "Результаты каталога" });
  const firstCatalogResult = async () =>
    (await catalogResults.locator("> li").first().locator("h3").textContent())?.trim();
  assert(
    (await catalogResults.locator("> li").count()) === catalogFromApi.items.length,
    "каталог показывает все тайтлы первой страницы",
  );
  assert(
    (await page.getByRole("heading", { name: "Тетрадь смерти", exact: true }).count()) === 1,
    "новый тайтл есть в каталоге",
  );
  assert(
    (await page.getByRole("link", { name: "Открыть страницу «Евангелион»" }).count()) === 1,
    "карточка ведёт на страницу тайтла",
  );
  await shot("verify-catalog");

  step = "catalog/login-link";
  await page.getByRole("link", { name: "Войти", exact: true }).waitFor();
  assert(
    (await page.getByRole("link", { name: "Войти", exact: true }).count()) === 1,
    "в шапке каталога есть вход",
  );

  step = "catalog/covers";
  const expectedImages = catalogFromApi.items.filter((title) => title.coverImageUrl).length;
  const expectedFallbacks = catalogFromApi.items.filter(
    (title) => !title.coverImageUrl && title.coverMotif === "DEFAULT",
  ).length;
  assert(
    (await page.locator('[data-cover="image"]').count()) === expectedImages,
    "обложки-изображения отображаются, если заданы",
  );
  assert(
    (await page.locator('[data-cover="fallback"]').count()) === expectedFallbacks,
    "у записей без обложки показан fallback",
  );

  step = "catalog/search";
  await page.getByRole("searchbox", { name: "Поиск" }).fill("Фрирен");
  await page.getByRole("button", { name: "Найти", exact: true }).click();
  await page.waitForURL("**/catalog?search=*");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 1,
    "поиск оставил один тайтл",
  );
  assert(
    (await page.getByRole("link", { name: "Открыть страницу «Фрирен»" }).count()) === 1,
    "поиск нашёл Фрирен",
  );

  step = "catalog/status";
  await open("/catalog?status=ready");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 2,
    "фильтр «Экспонат собран» оставил два тайтла",
  );
  assert(
    (await page.getByRole("link", { name: "Открыть страницу «Евангелион»" }).count()) === 1,
    "карточки готовых тайтлов открывают страницу",
  );

  step = "catalog/tag";
  await open(`/catalog?tag=${encodeURIComponent("викинги")}`);
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 1,
    "фильтр по тегу оставил один тайтл",
  );
  assert(
    (await page.getByRole("heading", { name: "Сага о Винланде", exact: true }).count()) === 1,
    "тег находит добавленный тайтл",
  );

  step = "catalog/genre";
  await open(`/catalog?genre=${encodeURIComponent("историческое")}`);
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 1,
    "фильтр по жанру оставил один тайтл",
  );
  assert(
    (await page.getByRole("heading", { name: "Сага о Винланде", exact: true }).count()) === 1,
    "жанр находит тайтл",
  );

  step = "catalog/season-year";
  await open("/catalog?season=SUMMER&year=2019");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 1,
    "сезон и год оставили один тайтл",
  );
  assert(
    (await page.getByRole("heading", { name: "Сага о Винланде", exact: true }).count()) === 1,
    "сезон и год находят тайтл",
  );

  step = "catalog/type";
  await open("/catalog?format=MOVIE");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 2,
    "фильтр по типу оставил два фильма",
  );
  assert(
    (await page.getByRole("heading", { name: "Твоё имя", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Унесённые призраками", exact: true }).count()) === 1,
    "фильтр по типу находит фильмы",
  );

  step = "catalog/studio";
  await open("/catalog?studio=MAPPA");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 2,
    "фильтр по студии оставил два тайтла",
  );
  assert(
    (await page.getByRole("heading", { name: "Магическая битва", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Человек-бензопила", exact: true }).count()) === 1,
    "студия MAPPA находит свои тайтлы",
  );

  step = "catalog/airing-status-form";
  await open("/catalog");
  await page.getByLabel("Статус").selectOption("ONGOING");
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.waitForURL(/[?&]airingStatus=ONGOING(?:&|$)/);
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 4,
    "фильтр по статусу оставил четыре тайтла",
  );
  assert(
    (await page.getByRole("heading", { name: "Ван-Пис", exact: true }).count()) === 1,
    "статус «онгоинг» находит Ван-Пис",
  );

  step = "catalog/source";
  await open("/catalog?source=VISUAL_NOVEL");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 1,
    "фильтр по первоисточнику оставил один тайтл",
  );
  assert(
    (await page.getByRole("heading", { name: "Врата Штейна", exact: true }).count()) === 1,
    "первоисточник «визуальная новелла» находит Врата Штейна",
  );

  step = "catalog/age-rating";
  await open("/catalog?ageRating=PG");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 2,
    "фильтр по возрастному рейтингу оставил два тайтла",
  );
  assert(
    (await page.getByRole("heading", { name: "Твоё имя", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Унесённые призраками", exact: true }).count()) === 1,
    "рейтинг PG находит оба фильма",
  );

  step = "catalog/genre-form";
  await open("/catalog");
  await page.locator("summary").filter({ hasText: "Жанры" }).click();
  await page.getByRole("checkbox", { name: "меха", exact: true }).check();
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.waitForURL(/[?&]genre=/);
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 2,
    "форма с жанром оставила два тайтла",
  );
  assert(
    (await page.getByRole("heading", { name: "Евангелион", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Код Гиас: Восставший Лелуш", exact: true }).count()) === 1,
    "форма с жанром находит оба тайтла",
  );

  step = "catalog/sort-rating";
  await open("/catalog");
  await page.getByLabel("Сортировка").selectOption("rating");
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.waitForURL(/[?&]sort=rating(?:&|$)/);
  await until(
    async () => (await firstCatalogResult()) === "Евангелион",
    "результаты сортировки по рейтингу загрузились",
  );
  assert(
    (await firstCatalogResult()) === "Евангелион",
    "сортировка по рейтингу ставит Евангелион первым",
  );

  step = "catalog/sort-title";
  await open("/catalog?sort=title");
  await until(
    async () => (await firstCatalogResult()) === "Атака титанов",
    "результаты сортировки по алфавиту загрузились",
  );
  assert(
    (await firstCatalogResult()) === "Атака титанов",
    "сортировка по алфавиту ставит Атаку титанов первой",
  );

  step = "catalog/sort-popularity";
  await open("/catalog");
  await page.getByLabel("Сортировка").selectOption("popularity");
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.waitForURL(/[?&]sort=popularity(?:&|$)/);
  await until(
    async () => (await firstCatalogResult()) === "Ван-Пис",
    "результаты сортировки по популярности загрузились",
  );
  assert(
    (await firstCatalogResult()) === "Ван-Пис",
    "сортировка по популярности ставит Ван-Пис первым",
  );

  step = "catalog/sort-episodes";
  await open("/catalog?sort=episodes");
  await until(
    async () => (await firstCatalogResult()) === "Ван-Пис",
    "результаты сортировки по числу серий загрузились",
  );
  assert(
    (await firstCatalogResult()) === "Ван-Пис",
    "сортировка по числу серий ставит Ван-Пис первым",
  );

  step = "catalog/sort-updated";
  await open("/catalog?sort=updated");
  await until(
    async () => (await firstCatalogResult()) === "Стальной алхимик: Братство",
    "результаты сортировки по обновлению загрузились",
  );
  assert(
    (await firstCatalogResult()) === "Стальной алхимик: Братство",
    "сортировка по обновлению ставит свежую карточку первой",
  );
  assert(
    (await page.getByLabel("Сортировка").locator("option").allTextContents()).includes(
      "по обновлению",
    ),
    "в сортировке есть вариант «по обновлению»",
  );

  step = "catalog/empty";
  await open("/catalog?search=несуществующая-история");
  await until(
    async () => (await page.getByText("Под этот запрос ничего не нашлось").count()) === 1,
    "пустой результат показывает сообщение",
  );
  assert(
    (await page.getByRole("link", { name: "Показать весь каталог" }).count()) === 1,
    "есть ссылка на весь каталог",
  );

  step = "collection/login-gate";
  await open("/me/collection");
  assert(
    (await page.getByRole("heading", { name: "Войдите, чтобы увидеть свою коллекцию", exact: true }).count()) === 1,
    "анонимный видит приглашение войти в коллекцию",
  );

  step = "auth/login-page";
  await open("/login");
  assert(
    (await page.getByRole("heading", { name: "Вход читателя", exact: true }).count()) === 1 &&
      (await page.getByRole("button", { name: "Войти", exact: true }).count()) === 1 &&
      (await page.getByRole("link", { name: "Зарегистрироваться", exact: true }).count()) === 1,
    "страница входа содержит форму и переход к регистрации",
  );

  step = "auth/register-page";
  await open("/register");
  assert(
    (await page.getByRole("heading", { name: "Новый читатель", exact: true }).count()) === 1 &&
      (await page.getByRole("button", { name: "Создать аккаунт", exact: true }).count()) === 1 &&
      (await page.getByRole("link", { name: "Войти", exact: true }).count()) === 1,
    "страница регистрации содержит форму и переход ко входу",
  );

  step = "auth/unauthorized";
  const meResponse = await fetch(`${BASE}/api/v1/auth/me`);
  assert(meResponse.status === 401, "GET /auth/me без сессии отвечает 401");

  step = "auth/csrf";
  const forbidden = await fetch(`${BASE}/api/v1/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://evil.example",
    },
    body: JSON.stringify({
      email: "not-used@example.com",
      displayName: "x",
      password: "short",
    }),
  });
  assert(forbidden.status === 403, "запрос с чужим Origin отклоняется");

  step = "api/me-unauthorized";
  const libraryUnauthorized = await fetch(`${BASE}/api/v1/me/library`);
  assert(libraryUnauthorized.status === 401, "GET /me/library без сессии отвечает 401");

  step = "api/title-ratings";
  const ratingSummary = await (
    await fetch(`${BASE}/api/v1/titles/evangelion/ratings`)
  ).json();
  assert(
    ratingSummary.metrics?.length === 5 &&
      typeof ratingSummary.count === "number" &&
      Array.isArray(ratingSummary.metrics),
    "публичный агрегат оценок содержит пять метрик и счётчик",
  );
  const missingRatings = await fetch(
    `${BASE}/api/v1/titles/unknown/ratings`,
  );
  assert(missingRatings.status === 404, "неизвестный тайтл в агрегате даёт 404");

  /* ————— API через прокси фронтенда ————— */

  step = "api/health";
  const health = await (await fetch(`${BASE}/api/v1/health`)).json();
  assert(health.status === "ok", "бэкенд доступен через /api фронтенда");

  step = "api/facets";
  const facets = await (
    await fetch(`${BASE}/api/v1/catalog/facets?kind=ANIME`)
  ).json();
  assert(
    facets.genres.length >= 10 &&
      facets.tags.length >= 20 &&
      facets.studios.length >= 10 &&
      facets.years.length >= 10 &&
      facets.seasons.some((item) => item.season === "SUMMER") &&
      facets.formats.some((item) => item.format === "MOVIE") &&
      facets.airingStatuses.some((item) => item.airingStatus === "ONGOING") &&
      facets.ageRatings.some((item) => item.ageRating === "PG") &&
      facets.sources.some((item) => item.source === "MANGA"),
    "API отдаёт жанры, теги, студии, годы, сезоны, типы, статусы, рейтинги и первоисточники",
  );

  step = "api/media-kind";
  const allTitles = await (
    await fetch(`${BASE}/api/v1/titles?pageSize=100`)
  ).json();
  const animeTitles = await (
    await fetch(`${BASE}/api/v1/titles?kind=ANIME&pageSize=100`)
  ).json();
  const mangaTitles = await (
    await fetch(`${BASE}/api/v1/titles?kind=MANGA&pageSize=100`)
  ).json();
  const mangaFacets = await (
    await fetch(`${BASE}/api/v1/catalog/facets?kind=MANGA`)
  ).json();
  assert(
    allTitles.items.every((title) => title.kind === "ANIME") &&
      animeTitles.meta.total === allTitles.meta.total &&
      mangaTitles.meta.total === 0 &&
      mangaFacets.genres.length === 0 &&
      mangaFacets.formats.length === 0,
    "API разделяет медиа по kind; раздел манги пока пуст",
  );

  /* ————— 404 ————— */

  step = "not-found";
  const response = await page.goto(`${BASE}/title/unknown`, {
    waitUntil: "load",
    timeout: 60000,
  });
  assert((await response?.status()) === 404, "неизвестный slug отдаёт 404");
  assert(
    (await page.getByText(/Такой/).count()) >= 1,
    "кастомная страница 404 отрисована",
  );

  /* ————— Мобильный overflow ————— */

  step = "mobile/overflow";
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  for (const path of [
    "/",
    "/catalog",
    "/login",
    "/register",
    "/me/collection",
    "/title/evangelion",
    "/title/death-note",
    "/exhibit/evangelion",
    "/exhibit/frieren",
  ]) {
    await mobile.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 60000 });
    await mobile.evaluate(() => document.fonts.ready);
    await mobile.waitForTimeout(500);
    const metrics = await mobile.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert(
      metrics.scrollWidth <= metrics.innerWidth + 1,
      `${path}: нет горизонтального переполнения (${metrics.scrollWidth} ≤ ${metrics.innerWidth})`,
    );
  }
  await mobile.close();

  step = "console";
  // 404-ресурс — ожидаемый побочный эффект проверки not-found выше.
  const unexpectedErrors = errors.filter(
    (message) => !message.includes("status of 404 (Not Found)"),
  );
  assert(
    unexpectedErrors.length === 0,
    `нет неожиданных ошибок в консоли (${unexpectedErrors.length})`,
  );

  console.log(results.join("\n"));
  console.log(`\nALL ${results.length} CHECKS PASSED`);
} catch (error) {
  console.log(results.join("\n"));
  console.error(`\nFAILED: ${error.message}`);
  if (errors.length) console.error("Console errors:", errors);
  process.exitCode = 1;
} finally {
  if (authContext) await authContext.close();
  await context.close();
  await browser.close();
}
