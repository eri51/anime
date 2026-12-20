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
let adminContext = null;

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

async function chooseSelect(label, optionLabel) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page
    .getByRole("option", { name: optionLabel, exact: true })
    .click();
}

async function openAccountMenu(target = page) {
  const trigger = target.getByRole("button", {
    name: /^Меню пользователя /,
  });
  await trigger.click();
  await target.getByRole("menu", { name: "Меню пользователя" }).waitFor();
  return trigger;
}

try {
  /* ————— Домашняя страница для гостя ————— */

  await open("/");
  step = "home/public-gate";
  await page.getByText("История доступна после входа", { exact: true }).waitFor();
  assert(
    (await page.getByRole("region", { name: "Колода истории" }).count()) === 0,
    "гостю история не показывается",
  );
  const homeHeader = page.locator("header").first();
  await homeHeader.getByRole("link", { name: "Войти", exact: true }).waitFor();
  assert(
    (await homeHeader.getByRole("link", { name: "Войти", exact: true }).count()) === 1,
    "в шапке главной есть вход",
  );
  assert(
    (await homeHeader
      .getByRole("link", { name: "EDELWEISS — на главную", exact: true })
      .count()) === 1,
    "в шапке главной бренд EDELWEISS",
  );
  assert(
    (await homeHeader
      .getByRole("link", { name: "Каталог", exact: true })
      .getAttribute("href")) === "/catalog",
    "в шапке есть ссылка на каталог",
  );
  assert(
    (await page.getByRole("heading", { name: /Это не каталог/ }).count()) === 0 &&
      (await page
        .getByRole("link", { name: "Начать с Евангелиона", exact: true })
        .count()) === 0 &&
      (await page.getByText("Личный альбом аниме и манги", { exact: true }).count()) === 0 &&
      (await page.getByText("личный архив", { exact: false }).count()) === 0 &&
      (await page.getByText(/^популярность \d+$/i).count()) === 0,
    "на главной нет устаревших подписей, манифеста, CTA к Евангелиону и числовой популярности",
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
    const history = document.getElementById("history");
    const popular = document.querySelector(
      'section[aria-labelledby="home-popular-title"]',
    );
    const recent = document.querySelector(
      'section[aria-labelledby="home-updated-title"]',
    );
    const top = (element) =>
      element ? element.getBoundingClientRect().top + window.scrollY : null;
    return [top(history), top(popular), top(recent)];
  });
  assert(
    publicOrder.every((value) => typeof value === "number") &&
      publicOrder[0] < publicOrder[1] &&
      publicOrder[1] < publicOrder[2],
    "порядок: история → популярные → недавно обновлённые",
  );

  /* ————— История после входа ————— */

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

  const historyCatalog = await (
    await fetch(`${BASE}/api/v1/titles?pageSize=100`)
  ).json();
  const titlesBySlug = new Map(
    historyCatalog.items.map((title) => [title.slug, title]),
  );
  const historyEntries = [
    ["spirited-away", "PLANNED", null, "2026-12-18T12:00:00.000Z"],
    ["death-note", "IN_PROGRESS", 12, "2026-12-18T11:00:00.000Z"],
    ["evangelion", "IN_PROGRESS", 8, "2026-12-18T10:00:00.000Z"],
    ["frieren", "COMPLETED", 28, "2026-12-17T09:00:00.000Z"],
    ["attack-on-titan", "ON_HOLD", 5, "2026-12-16T09:00:00.000Z"],
    ["steins-gate", "DROPPED", 3, "2026-12-15T09:00:00.000Z"],
    [
      "fullmetal-alchemist-brotherhood",
      "IN_PROGRESS",
      10,
      "2026-12-14T09:00:00.000Z",
    ],
  ].map(([slug, status, progress, updatedAt]) => {
    const title = titlesBySlug.get(slug);
    if (!title) throw new Error(`Unknown history title ${slug}`);
    return {
      id: `verify-${slug}`,
      status,
      progress,
      startedAt: null,
      finishedAt: null,
      title,
      rating: null,
      createdAt: updatedAt,
      updatedAt,
    };
  });

  let verifyDisplayName = "Читатель";
  let verifyAvatarUrl = null;
  let verifyUsername = null;
  let verifyBio = null;
  let verifyProfilePublic = false;
  let changedPassword = null;
  let authMeGetCalls = 0;
  await authPage.route("**/api/v1/auth/me", (route) => {
    if (route.request().method() === "GET") authMeGetCalls += 1;
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON();
      verifyDisplayName = body.displayName;
      if (body.username !== undefined) verifyUsername = body.username;
      if (body.bio !== undefined) verifyBio = body.bio;
      if (body.profilePublic !== undefined) {
        verifyProfilePublic = body.profilePublic;
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "verify-reader",
          displayName: verifyDisplayName,
          avatarUrl: verifyAvatarUrl,
          username: verifyUsername,
          bio: verifyBio,
          profilePublic: verifyProfilePublic,
          email: "verify@kadroteka.local",
          role: "USER",
          emailVerifiedAt: null,
        }),
      });
    }

    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "verify-reader",
        displayName: verifyDisplayName,
        avatarUrl: verifyAvatarUrl,
        username: verifyUsername,
        bio: verifyBio,
        profilePublic: verifyProfilePublic,
        email: "verify@kadroteka.local",
        role: "USER",
        emailVerifiedAt: null,
      }),
    });
  });
  await authPage.route("**/api/v1/auth/me/avatar", (route) => {
    if (route.request().method() === "POST") {
      verifyAvatarUrl = "/api/v1/media/avatars/verify-avatar.png";
    } else if (route.request().method() === "DELETE") {
      verifyAvatarUrl = null;
    }

    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "verify-reader",
        displayName: verifyDisplayName,
        avatarUrl: verifyAvatarUrl,
        username: verifyUsername,
        bio: verifyBio,
        profilePublic: verifyProfilePublic,
        email: "verify@kadroteka.local",
        role: "USER",
        emailVerifiedAt: null,
      }),
    });
  });
  await authPage.route("**/api/v1/auth/change-password", (route) => {
    changedPassword = route.request().postDataJSON();
    return route.fulfill({ status: 204 });
  });
  await authPage.route("**/api/v1/me/library", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: historyEntries }),
    }),
  );

  const quickAddTitle = titlesBySlug.get("death-note");
  const historyActions = [
    {
      id: "verify-action-signin",
      type: "SIGNED_IN",
      title: null,
      fromStatus: null,
      toStatus: null,
      progress: null,
      startedAt: null,
      finishedAt: null,
      ratingBefore: null,
      ratingAfter: null,
      createdAt: "2026-12-18T18:40:00.000Z",
    },
    {
      id: "verify-action-progress",
      type: "LIBRARY_PROGRESS_UPDATED",
      title: {
        id: quickAddTitle.id,
        slug: quickAddTitle.slug,
        title: quickAddTitle.title,
        kind: quickAddTitle.kind,
        episodesCount: quickAddTitle.episodesCount,
      },
      fromStatus: "PLANNED",
      toStatus: "IN_PROGRESS",
      progress: 1,
      startedAt: null,
      finishedAt: null,
      ratingBefore: null,
      ratingAfter: null,
      createdAt: "2026-12-18T18:39:00.000Z",
    },
    {
      id: "verify-action-added",
      type: "LIBRARY_ADDED",
      title: {
        id: quickAddTitle.id,
        slug: quickAddTitle.slug,
        title: quickAddTitle.title,
        kind: quickAddTitle.kind,
        episodesCount: quickAddTitle.episodesCount,
      },
      fromStatus: null,
      toStatus: "PLANNED",
      progress: null,
      startedAt: null,
      finishedAt: null,
      ratingBefore: null,
      ratingAfter: null,
      createdAt: "2026-12-18T18:38:00.000Z",
    },
    {
      id: "verify-action-rating",
      type: "RATING_SAVED",
      title: {
        id: quickAddTitle.id,
        slug: quickAddTitle.slug,
        title: quickAddTitle.title,
        kind: quickAddTitle.kind,
        episodesCount: quickAddTitle.episodesCount,
      },
      fromStatus: null,
      toStatus: null,
      progress: null,
      startedAt: null,
      finishedAt: null,
      ratingBefore: 8.2,
      ratingAfter: 8.7,
      createdAt: "2026-12-18T18:37:00.000Z",
    },
    {
      id: "verify-action-register",
      type: "ACCOUNT_REGISTERED",
      title: null,
      fromStatus: null,
      toStatus: null,
      progress: null,
      startedAt: null,
      finishedAt: null,
      ratingBefore: null,
      ratingAfter: null,
      createdAt: "2026-12-18T18:36:00.000Z",
    },
  ];
  await authPage.route("**/api/v1/me/history", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: historyActions }),
    }),
  );

  let quickEntry = null;
  await authPage.route("**/api/v1/me/library/*", async (route) => {
    const request = route.request();
    const method = request.method();

    if (method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ entry: quickEntry }),
      });
      return;
    }

    if (method === "PUT") {
      const input = request.postDataJSON();
      let nextStatus = input.status;
      let nextProgress = input.progress ?? null;

      if (nextStatus === "COMPLETED" && quickAddTitle.episodesCount > 0) {
        nextProgress = quickAddTitle.episodesCount;
      } else if (
        nextStatus === "PLANNED" &&
        nextProgress !== null &&
        nextProgress > 0
      ) {
        nextStatus = "IN_PROGRESS";
      }

      quickEntry = {
        id: "verify-death-note-entry",
        status: nextStatus,
        progress: nextProgress,
        startedAt: input.startedAt ?? null,
        finishedAt: input.finishedAt ?? null,
        title: quickAddTitle,
        rating: null,
        createdAt:
          quickEntry?.createdAt ?? "2026-12-18T15:00:00.000Z",
        updatedAt: new Date().toISOString(),
      };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(quickEntry),
      });
      return;
    }

    await route.continue();
  });
  await authPage.route("**/api/v1/me/ratings/*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ rating: null }),
    }),
  );

  page = authPage;
  await open("/");
  const infoTitle = page.locator("aside h3");
  const historyDeck = page.getByRole("region", {
    name: "Колода истории",
  });
  await historyDeck.waitFor({ timeout: 15000 });

  step = "home/history-auth";
  assert((await historyDeck.count()) === 1, "история доступна после входа");
  assert(
    authMeGetCalls === 1,
    "шапка и история на главной делят один запрос /auth/me",
  );
  assert(
    (await textOf(infoTitle)).includes("тетрадь смерти"),
    "активный тайтл — последний просмотренный",
  );
  assert(
    (await page.locator('button[aria-label^="Перейти к тайтлу"]').count()) === 6,
    "в истории только последние шесть тайтлов",
  );
  assert(
    (await page
      .locator("#history")
      .getByText("Унесённые призраками", { exact: true })
      .count()) === 0,
    "планы без прогресса не попадают в историю",
  );
  const historyHrefs = await page.locator("#history a").evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  assert(
    historyHrefs.length > 0 &&
      historyHrefs.every((href) => href?.startsWith("/title/")),
    "ссылки колоды ведут на страницы тайтлов",
  );
  const info = page.locator("aside");
  assert(
    (await info.getByText("Смотрю", { exact: true }).count()) === 1,
    "в истории виден статус просмотра",
  );
  assert(
    (await page
      .locator('aside [aria-label="Прогресс: 12 из 37"]')
      .count()) === 1,
    "в истории виден прогресс",
  );
  await shot("verify-home-initial");

  step = "home/next";
  await page.getByRole("button", { name: "Следующий тайтл", exact: true }).click();
  await until(async () => (await textOf(infoTitle)).includes("евангелион"), "инфо переключилось на Евангелион");
  await page.waitForTimeout(750);
  assert(
    (await page
      .locator("aside")
      .getByRole("link", { name: "Открыть страницу «Евангелион»" })
      .getAttribute("href")) === "/title/evangelion",
    "CTA ведёт на страницу тайтла",
  );
  await shot("verify-home-history-next");

  step = "home/history-last";
  await page
    .getByRole("button", {
      name: "Перейти к тайтлу 6: Стальной алхимик: Братство",
      exact: true,
    })
    .click();
  await until(
    async () => (await textOf(infoTitle)).includes("стальной алхимик"),
    "инфо переключилось на Стального алхимика",
  );
  await page.waitForTimeout(700);
  assert(
    (await page
      .locator("aside")
      .getByRole("link", {
        name: "Открыть страницу «Стальной алхимик: Братство»",
      })
      .getAttribute("href")) === "/title/fullmetal-alchemist-brotherhood",
    "последняя запись истории ведёт на страницу тайтла",
  );

  step = "home/keyboard";
  await page
    .getByRole("button", { name: "Перейти к тайтлу 1: Тетрадь смерти", exact: true })
    .click();
  await until(async () => (await textOf(infoTitle)).includes("тетрадь смерти"), "возврат к Тетради смерти");
  await historyDeck.focus();
  await page.keyboard.press("ArrowRight");
  await until(async () => (await textOf(infoTitle)).includes("евангелион"), "ArrowRight → Евангелион");
  await page.keyboard.press("End");
  await until(async () => (await textOf(infoTitle)).includes("стальной алхимик"), "End → Стальной алхимик");
  await page.keyboard.press("Home");
  await until(async () => (await textOf(infoTitle)).includes("тетрадь смерти"), "Home → Тетрадь смерти");

  step = "home/drag";
  const deckBox = await historyDeck.boundingBox();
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
    async () => (await textOf(infoTitle)).includes("евангелион"),
    "перетаскивание влево → Евангелион",
  );
  await page.waitForTimeout(700);
  await shot("verify-home-dragged");

  /* ————— Упрощённый блок коллекции ————— */

  await page.goto(`${BASE}/title/death-note`, {
    waitUntil: "load",
    timeout: 60000,
  });
  const titleCollectionPanel = page.locator(
    'section[aria-labelledby="personal-panel-title"]',
  );
  const collectionBlock = titleCollectionPanel.locator(
    'section[aria-labelledby="personal-collection-title"]',
  );
  await collectionBlock
    .getByText(
      "Выберите статус — тайтл сразу добавится в коллекцию с сегодняшней датой.",
      { exact: false },
    )
    .waitFor({ timeout: 15000 });

  step = "collection/quick-add";
  assert(
    (await collectionBlock
      .getByRole("button", { name: /Сохранить/ })
      .count()) === 0,
    "в коллекции нет отдельной кнопки сохранения",
  );
  await collectionBlock
    .getByRole("button", { name: "Смотрю", exact: true })
    .click();
  await collectionBlock
    .getByText("Тайтл добавлен в коллекцию.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await collectionBlock
      .getByRole("button", { name: "Смотрю", exact: true })
      .getAttribute("aria-pressed")) === "true",
    "статус добавляет тайтл сразу",
  );
  assert(
    (await collectionBlock.innerText())
      .toLowerCase()
      .includes("добавлено 18.12.2026"),
    "показана дата добавления",
  );
  assert(
    (await collectionBlock.getByLabel("Начато", { exact: true }).count()) === 0,
    "даты скрыты по умолчанию",
  );

  step = "collection/progress";
  await collectionBlock
    .getByRole("button", { name: "Увеличить прогресс на 1", exact: true })
    .click();
  await collectionBlock
    .getByText("Прогресс сохранён.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(quickEntry?.progress === 1, "кнопка +1 сохраняет прогресс");

  step = "collection/manual-progress";
  await collectionBlock
    .getByLabel("Просмотрено эпизодов", { exact: true })
    .fill("2");
  await collectionBlock
    .getByRole("button", { name: "Сохранить число", exact: true })
    .click();
  await until(
    () => quickEntry?.progress === 2,
    "ручное число прогресса сохраняется",
  );
  assert(quickEntry?.progress === 2, "ручное число прогресса сохраняется");

  step = "collection/dates";
  await collectionBlock
    .getByRole("checkbox", { name: "Указать даты вручную", exact: true })
    .check();
  await collectionBlock.getByLabel("Начато", { exact: true }).click();
  const dateDialog = collectionBlock.getByRole("dialog", {
    name: "Выбор даты",
    exact: true,
  });
  await dateDialog.waitFor({ timeout: 15000 });
  const todayButton = dateDialog.locator(
    '[data-date][aria-current="date"]',
  );
  const pickedDate = await todayButton.getAttribute("data-date");
  await todayButton.click();
  await collectionBlock
    .getByText("Даты сохранены.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    pickedDate !== null && quickEntry?.startedAt === pickedDate,
    "ручная дата сохраняется",
  );

  step = "collection/status";
  await collectionBlock
    .getByRole("button", { name: "Просмотрено", exact: true })
    .click();
  await collectionBlock
    .getByText("Статус сохранён.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(quickEntry?.status === "COMPLETED", "статус меняется без отдельной кнопки");
  assert(
    quickEntry?.progress === quickAddTitle.episodesCount,
    "статус «Просмотрено» заполняет весь прогресс",
  );
  assert(
    (await collectionBlock
      .getByRole("button", { name: "Увеличить прогресс на 1", exact: true })
      .isDisabled()) &&
      (await collectionBlock
        .getByRole("button", { name: "Уменьшить прогресс на 1", exact: true })
        .isDisabled()),
    "при статусе «Просмотрено» прогресс зафиксирован",
  );

  step = "navigation/title";
  const titleHeader = page.locator("header").first();
  await titleHeader
    .getByRole("button", { name: "Меню пользователя Читатель", exact: true })
    .waitFor({ timeout: 15000 });
  await openAccountMenu(page);
  assert(
    (await titleHeader
      .getByRole("menuitem", { name: "Коллекция", exact: true })
      .getAttribute("href")) === "/me/collection",
    "в меню пользователя на странице тайтла есть коллекция",
  );
  assert(
    (await titleHeader
      .getByRole("menuitem", { name: "История", exact: true })
      .getAttribute("href")) === "/me/history",
    "в меню пользователя на странице тайтла есть история",
  );
  assert(
    (await titleHeader
      .getByRole("menuitem", { name: "Настройки", exact: true })
      .getAttribute("href")) === "/me/settings",
    "в меню пользователя есть настройки",
  );
  assert(
    (await titleHeader
      .getByRole("menuitem", { name: "Выйти", exact: true })
      .count()) === 1,
    "в меню пользователя есть выход",
  );
  await page.keyboard.press("Escape");

  step = "navigation/exhibit";
  await page.goto(`${BASE}/exhibit/evangelion`, {
    waitUntil: "load",
    timeout: 60000,
  });
  const exhibitHeader = page.locator("header").first();
  await exhibitHeader
    .getByRole("button", { name: "Меню пользователя Читатель", exact: true })
    .waitFor({ timeout: 15000 });
  await openAccountMenu(page);
  assert(
    (await exhibitHeader
      .getByRole("menuitem", { name: "Коллекция", exact: true })
      .getAttribute("href")) === "/me/collection",
    "на странице экспоната есть пункт коллекции",
  );
  await page.keyboard.press("Escape");

  step = "cabinet/history-link";
  await page.goto(`${BASE}/me/collection`, {
    waitUntil: "load",
    timeout: 60000,
  });
  const cabinetHistoryLink = page
    .getByRole("link", { name: "История действий", exact: true })
    .first();
  await cabinetHistoryLink.waitFor({ timeout: 15000 });
  assert(
    (await cabinetHistoryLink.getAttribute("href")) === "/me/history",
    "в личном кабинете есть переход к истории действий",
  );
  await cabinetHistoryLink.click();
  await page.waitForURL("**/me/history");

  step = "history/view";
  await page
    .getByRole("heading", { name: "История действий", exact: true })
    .waitFor({ timeout: 15000 });
  await page
    .getByText("Прогресс обновлён", { exact: true })
    .waitFor({ timeout: 15000 });
  const historyTitleLinks = page.getByRole("link", {
    name: "Тетрадь смерти",
    exact: true,
  });
  assert(
    (await historyTitleLinks.count()) >= 2,
    "история показывает действия по тайтлам",
  );
  assert(
    (await historyTitleLinks.first().getAttribute("href")) ===
      "/title/death-note",
    "действие ведёт на страницу тайтла",
  );
  assert(
    (await page
      .getByText(/1 из 37 эпизодов · статус: В планах → Смотрю/)
      .count()) === 1,
    "в истории виден автоматический переход статуса",
  );
  assert(
    (await page.getByText("Вход в аккаунт", { exact: true }).count()) === 1,
    "в истории видны действия аккаунта",
  );
  assert(
    (await page.getByText("Оценка сохранена", { exact: true }).count()) === 1,
    "в истории видны действия с оценками",
  );

  step = "settings/profile";
  await authPage.goto(`${BASE}/me/settings`, {
    waitUntil: "load",
    timeout: 60000,
  });
  await authPage
    .getByRole("heading", { name: "Настройки профиля", exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await authPage
      .getByRole("textbox", { name: "Никнейм", exact: true })
      .inputValue()) === "Читатель",
    "настройки показывают текущий никнейм",
  );
  await authPage
    .getByRole("textbox", { name: "Никнейм", exact: true })
    .fill("Новый читатель");
  await authPage
    .getByRole("textbox", { name: "Логин профиля", exact: true })
    .fill("new-reader");
  await authPage
    .getByRole("textbox", { name: "О себе", exact: true })
    .fill("Люблю аниме и подборки.");
  await authPage
    .getByRole("checkbox", { name: /Публичный профиль/ })
    .check();
  await authPage
    .getByRole("button", { name: "Сохранить профиль", exact: true })
    .click();
  await authPage
    .getByText("Профиль обновлён.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await authPage.getByRole("button", {
      name: "Меню пользователя Новый читатель",
      exact: true,
    }).count()) === 1,
    "шапка обновляет никнейм после сохранения",
  );
  assert(
    (await authPage
      .getByRole("link", { name: /\/profile\/new-reader/ })
      .getAttribute("href")) === "/profile/new-reader",
    "в настройках появляется ссылка на публичный профиль",
  );
  await openAccountMenu(authPage);
  assert(
    (await authPage
      .getByRole("menuitem", { name: "Профиль", exact: true })
      .getAttribute("href")) === "/profile/new-reader",
    "публичный профиль появляется в меню аккаунта",
  );
  await authPage.keyboard.press("Escape");

  step = "settings/password";
  await authPage
    .getByLabel("Текущий пароль", { exact: true })
    .fill("old-password");
  await authPage
    .getByLabel("Новый пароль", { exact: true })
    .fill("new-password");
  await authPage
    .getByLabel("Повторите новый пароль", { exact: true })
    .fill("new-password");
  await authPage
    .getByRole("button", { name: "Изменить пароль", exact: true })
    .click();
  await authPage
    .getByText("Пароль изменён. Остальные сессии аккаунта завершены.", {
      exact: true,
    })
    .waitFor({ timeout: 15000 });
  assert(
    changedPassword?.currentPassword === "old-password" &&
      changedPassword?.newPassword === "new-password",
    "форма пароля отправляет текущий и новый пароль",
  );
  assert(
    (await authPage
      .getByLabel("Текущий пароль", { exact: true })
      .inputValue()) === "",
    "поля пароля очищаются после смены",
  );

  step = "settings/avatar";
  await authPage.locator('input[type="file"]').setInputFiles({
    name: "avatar.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nWQAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await authPage
    .getByText("Аватар обновлён.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await authPage
      .locator('img[src="/api/v1/media/avatars/verify-avatar.png"]')
      .count()) >= 2,
    "аватар показывается в настройках и в шапке",
  );
  await authPage
    .getByRole("button", { name: "Убрать", exact: true })
    .click();
  await authPage
    .getByText("Аватар удалён.", { exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await authPage
      .locator('img[src="/api/v1/media/avatars/verify-avatar.png"]')
      .count()) === 0,
    "аватар удаляется из настроек и шапки",
  );

  page = publicPage;
  await authContext.close();
  authContext = null;

  /* ————— Шаблонная страница тайтла ————— */

  await open("/title/evangelion");
  step = "title/template";
  const titleExhibitLink = page.getByRole("link", { name: /Открыть экспонат/ });
  assert(
    (await page.getByRole("heading", { level: 1, name: "Евангелион" }).count()) === 1 &&
      (await page.getByText("Популярность", { exact: true }).count()) === 0,
    "шаблонная страница тайтла открыта, внутренняя популярность не показывается",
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
  assert(
    (await page
      .getByRole("link", { name: "Редактировать тайтл", exact: true })
      .count()) === 0,
    "гость не видит кнопку редактирования тайтла",
  );
  assert(
    (await page.locator('a[href="/author/hideaki-anno"]').count()) >= 1 &&
      (await page.locator('a[href="/character/shinji"]').count()) >= 1 &&
      (await page.locator('a[href="/franchise/evangelion"]').count()) >= 1,
    "на странице тайтла есть ссылки на автора, персонажа и франшизу",
  );
  await shot("verify-title-template");

  step = "title/catalog-links";
  const genreHref = await page
    .getByRole("link", { name: "меха", exact: true })
    .getAttribute("href");
  const tagHref = await page
    .getByRole("link", { name: "апокалипсис", exact: true })
    .getAttribute("href");
  const studioHref = await page
    .getByRole("link", { name: "Gainax", exact: true })
    .getAttribute("href");
  assert(
    genreHref === `/catalog?genre=${encodeURIComponent("меха")}` &&
      tagHref === `/catalog?tag=${encodeURIComponent("апокалипсис")}` &&
      studioHref === `/catalog?studio=${encodeURIComponent("Gainax")}`,
    "жанры, теги и студии на странице тайтла ведут в каталог с фильтром",
  );
  await page.getByRole("link", { name: "меха", exact: true }).click();
  await page.waitForURL(
    (url) =>
      url.pathname === "/catalog" && url.searchParams.get("genre") === "меха",
  );
  assert(
    (await page.getByRole("list", { name: "Результаты каталога" }).count()) === 1,
    "переход по жанру открывает отфильтрованный каталог",
  );
  await open("/title/evangelion");

  step = "entities/author";
  await open("/author/hideaki-anno");
  assert(
    (await page.getByRole("heading", { level: 1, name: "Хидэаки Анно" }).count()) === 1 &&
      (await page.locator('a[href="/title/evangelion"]').count()) >= 1 &&
      (await page.locator('a[href="/title/evangelion-manga"]').count()) >= 1,
    "страница автора показывает аниме и мангу с его участием",
  );

  step = "entities/character";
  await open("/character/shinji");
  assert(
    (await page.getByRole("heading", { level: 1, name: "Синдзи Икари" }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Аниме", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Манга", exact: true }).count()) === 1 &&
      (await page.locator('a[href="/title/evangelion"]').count()) >= 1 &&
      (await page.locator('a[href="/title/evangelion-manga"]').count()) >= 1,
    "страница персонажа показывает описание, аниме и мангу с его участием",
  );

  step = "entities/franchise";
  await open("/franchise/evangelion");
  assert(
    (await page.getByRole("heading", { level: 1, name: "Евангелион" }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Аниме", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Манга", exact: true }).count()) === 1 &&
      (await page.locator('a[href="/title/evangelion"]').count()) >= 1 &&
      (await page.locator('a[href="/title/evangelion-manga"]').count()) >= 1,
    "страница франшизы разделяет аниме и мангу и показывает части",
  );

  step = "title/ongoing";
  await open("/title/one-piece");
  assert(
    (await page.getByRole("heading", { level: 1, name: "Ван-Пис" }).count()) === 1 &&
      (await page.getByText("1000 / ?", { exact: true }).count()) >= 1,
    "у онгоинга с неизвестным итогом показывается вышло / ?",
  );

  await open("/title/evangelion");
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
  const defaultCatalogFromApi = await (
    await fetch(`${BASE}/api/v1/titles?kind=ANIME&sort=popularity&pageSize=1`)
  ).json();
  assert(
    (await firstCatalogResult()) === defaultCatalogFromApi.items[0]?.title,
    "каталог по умолчанию сортируется по популярности",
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
    (title) => !title.coverImageUrl,
  ).length;
  assert(
    (await page.locator('[data-cover="image"]').count()) === expectedImages,
    "обложки-изображения отображаются, если заданы",
  );
  assert(
    (await page.locator('[data-cover="fallback"]').count()) === expectedFallbacks,
    "у записей без обложки показан fallback",
  );
  assert(
    catalogFromApi.items.every((title) => !("coverMotif" in title)),
    "API больше не отдаёт мотив обложки",
  );
  assert(
    catalogFromApi.items.every(
      (title) =>
        title.readerRating !== undefined &&
        typeof title.readerRating.count === "number" &&
        !("editorialReview" in title) &&
        !("popularity" in title),
    ),
    "API отдаёт рейтинг читателей без вердикта и ручной популярности",
  );

  step = "catalog/search";
  const catalogSearch = page.getByRole("searchbox", { name: "Поиск" });
  await catalogSearch.fill("Фрирен");
  await page.getByRole("button", { name: "Найти", exact: true }).click();
  await page.waitForURL("**/catalog?search=*");
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 1,
    "поиск оставил один тайтл",
  );
  assert(
    (await page.getByRole("link", { name: "Открыть страницу «Фрирен»" }).count()) === 1 &&
      (await catalogSearch.getAttribute("autocomplete")) === "off" &&
      (await catalogSearch.getAttribute("autocorrect")) === "off",
    "поиск нашёл Фрирен, история браузера в поле отключена",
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
  await chooseSelect("Статус", "онгоинг");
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
  const genreGroupTransition = await page
    .locator("details")
    .filter({ has: page.locator("summary", { hasText: "Жанры" }) })
    .evaluate(
      (element) =>
        getComputedStyle(element, "::details-content").transitionDuration,
    );
  await page.locator("summary").filter({ hasText: "Студии" }).click();
  await page.locator("summary").filter({ hasText: "Жанры" }).click();
  const genreCheckbox = page.getByRole("checkbox", {
    name: "меха",
    exact: true,
  });
  const genreCheckboxOpacity = await genreCheckbox.evaluate(
    (element) => getComputedStyle(element).opacity,
  );
  await genreCheckbox.check();
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(150);
  const applyButton = page.getByRole("button", {
    name: "Применить",
    exact: true,
  });
  const applyButtonBox = await applyButton.boundingBox();
  const viewportHeight = page.viewportSize()?.height ?? 0;
  const stickyApplyVisible =
    applyButtonBox !== null &&
    applyButtonBox.y >= 0 &&
    applyButtonBox.y + applyButtonBox.height <= viewportHeight + 1;
  await applyButton.click();
  await page.waitForURL(/[?&]genre=/);
  await until(
    async () => (await page.getByRole("list", { name: "Результаты каталога" }).locator("> li").count()) === 2,
    "форма с жанром оставила два тайтла",
  );
  assert(
    stickyApplyVisible &&
      genreCheckboxOpacity === "0" &&
      genreGroupTransition.includes("0.32s") &&
      (await page.getByRole("heading", { name: "Евангелион", exact: true }).count()) === 1 &&
      (await page.getByRole("heading", { name: "Код Гиас: Восставший Лелуш", exact: true }).count()) === 1,
    "кнопка «Применить» закреплена, чекбоксы в каталоге скрыты, группы фильтров анимированы, форма с жанром находит оба тайтла",
  );

  step = "catalog/sort-rating";
  const ratingSortedFromApi = await (
    await fetch(`${BASE}/api/v1/titles?sort=rating&kind=ANIME&pageSize=1`)
  ).json();
  const expectedRatingTitle = ratingSortedFromApi.items[0]?.title;
  await open("/catalog");
  await chooseSelect("Сортировка", "по оценке читателей");
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.waitForURL(/[?&]sort=rating(?:&|$)/);
  await until(
    async () => (await firstCatalogResult()) === expectedRatingTitle,
    "результаты сортировки по оценке читателей загрузились",
  );
  assert(
    expectedRatingTitle !== undefined &&
      (await firstCatalogResult()) === expectedRatingTitle,
    "сортировка по оценке читателей ставит лидера первым",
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
  const popularitySortedFromApi = await (
    await fetch(`${BASE}/api/v1/titles?sort=popularity&kind=ANIME&pageSize=1`)
  ).json();
  const expectedPopularityTitle = popularitySortedFromApi.items[0]?.title;
  await open("/catalog?sort=title");
  await chooseSelect("Сортировка", "по популярности");
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.waitForURL(
    (url) => url.pathname === "/catalog" && !url.searchParams.has("sort"),
  );
  await until(
    async () => (await firstCatalogResult()) === expectedPopularityTitle,
    "результаты сортировки по популярности загрузились",
  );
  assert(
    expectedPopularityTitle !== undefined &&
      (await firstCatalogResult()) === expectedPopularityTitle,
    "сортировка по популярности ставит лидера первым",
  );

  step = "catalog/sort-episodes";
  const episodesSortedFromApi = await (
    await fetch(`${BASE}/api/v1/titles?sort=episodes&kind=ANIME&pageSize=1`)
  ).json();
  const expectedEpisodesTitle = episodesSortedFromApi.items[0]?.title;
  await open("/catalog?sort=episodes");
  await until(
    async () => (await firstCatalogResult()) === expectedEpisodesTitle,
    "результаты сортировки по числу серий загрузились",
  );
  assert(
    expectedEpisodesTitle !== undefined &&
      (await firstCatalogResult()) === expectedEpisodesTitle,
    "сортировка по числу серий ставит лидера первым",
  );

  step = "catalog/sort-updated";
  const updatedFromApi = await (
    await fetch(`${BASE}/api/v1/titles?sort=updated&pageSize=1`)
  ).json();
  const expectedUpdatedTitle = updatedFromApi.items[0]?.title;
  await open("/catalog?sort=updated");
  await until(
    async () => (await firstCatalogResult()) === expectedUpdatedTitle,
    "результаты сортировки по обновлению загрузились",
  );
  assert(
    expectedUpdatedTitle !== undefined &&
      (await firstCatalogResult()) === expectedUpdatedTitle,
    "сортировка по обновлению ставит свежую карточку первой",
  );
  await page
    .getByRole("combobox", { name: "Сортировка", exact: true })
    .click();
  assert(
    (await page
      .getByRole("option", { name: "по обновлению", exact: true })
      .count()) === 1,
    "в сортировке есть вариант «по обновлению»",
  );
  await page.keyboard.press("Escape");

  step = "catalog/views";
  await open("/catalog");
  const catalogColumns = async () =>
    (await page
      .getByRole("list", { name: "Результаты каталога" })
      .evaluate((element) =>
        getComputedStyle(element).gridTemplateColumns.split(" ").length,
      ));
  assert(
    (await catalogColumns()) === 3,
    "в каталоге по умолчанию три колонки карточек",
  );
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(150);
  const catalogScrollBefore = await page.evaluate(() => window.scrollY);
  await page.getByRole("link", { name: "Компактные", exact: true }).click();
  await page.waitForURL(/[?&]view=compact(?:&|$)/);
  await until(
    async () => (await catalogColumns()) === 4,
    "компактный вид каталога включился",
  );
  assert(
    (await catalogColumns()) === 4 &&
      (await page.evaluate(() => window.scrollY)) >= catalogScrollBefore - 1 &&
      (await page
        .getByRole("link", { name: "Компактные", exact: true })
        .getAttribute("aria-current")) === "true",
    "компактные карточки каталога включаются, отмечены и не сбрасывают прокрутку",
  );
  const catalogViewLinks = page
    .getByRole("navigation", { name: "Вид отображения каталога" })
    .getByRole("link");
  assert(
    (await catalogViewLinks.count()) === 2 &&
      (await catalogViewLinks.allTextContents()).join("|") ===
        "Карточки|Компактные",
    "каталог оставляет только карточки и компактные",
  );
  await open("/catalog?view=list");
  await until(
    async () => (await catalogColumns()) === 3,
    "удалённый список каталога сбрасывается на карточки",
  );
  assert(
    (await catalogColumns()) === 3 &&
      (await page
        .getByRole("link", { name: "Карточки", exact: true })
        .getAttribute("aria-current")) === "true",
    "удалённый список каталога сбрасывается на карточки",
  );

  step = "catalog/pagination";
  await open("/catalog?page=2");
  const catalogPagination = page.getByRole("navigation", {
    name: "Страницы каталога",
  });
  const activeCatalogPage = catalogPagination.locator(
    '[aria-current="page"]',
  );
  await until(
    async () => (await activeCatalogPage.textContent()) === "02",
    "вторая страница каталога отмечена",
  );
  const firstCatalogPageLink = catalogPagination.getByRole("link", {
    name: "Страница 1",
    exact: true,
  });
  await firstCatalogPageLink.click();
  await page.waitForURL(
    (url) => url.pathname === "/catalog" && !url.searchParams.has("page"),
  );
  await until(
    async () => (await activeCatalogPage.textContent()) === "01",
    "первая страница каталога отмечена",
  );
  assert(
    (await activeCatalogPage.textContent()) === "01",
    "пагинация каталога показывает номера страниц и переключает их",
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

  /* ————— Коллекция: виды, сортировка, прогресс, drag-and-drop ————— */

  step = "collection/views";
  const collectionContext = await browser.newContext({
    viewport: { width: 1440, height: 1600 },
    deviceScaleFactor: 1,
  });
  await collectionContext.addCookies([
    { name: "kadroteka_session_hint", value: "1", url: BASE },
  ]);
  const collectionPage = await collectionContext.newPage();
  collectionPage.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  collectionPage.on("pageerror", (error) => errors.push(error.message));

  const collectionRating = (slug, overall) => {
    const title = titlesBySlug.get(slug);
    return {
      titleId: title.id,
      overall,
      metrics: ["ATMOSPHERE", "CHARACTERS", "STORY", "WORLD", "ENDING"].map(
        (metric) => ({
          metric,
          value: Math.max(1, Math.min(10, Math.round(overall))),
        }),
      ),
      createdAt: "2026-12-18T12:00:00.000Z",
      updatedAt: "2026-12-18T12:00:00.000Z",
    };
  };
  const collectionEntriesInit = [
    ["spirited-away", "PLANNED", null, null, "2026-12-18T12:00:00.000Z"],
    ["frieren", "PLANNED", null, 8.2, "2026-12-17T09:00:00.000Z"],
    ["death-note", "IN_PROGRESS", 12, 9.2, "2026-12-18T11:00:00.000Z"],
    ["evangelion", "IN_PROGRESS", 8, 8.8, "2026-12-18T10:00:00.000Z"],
    ["attack-on-titan", "IN_PROGRESS", 5, 7.8, "2026-12-16T09:00:00.000Z"],
    [
      "fullmetal-alchemist-brotherhood",
      "COMPLETED",
      64,
      9.4,
      "2026-12-14T09:00:00.000Z",
    ],
    ["steins-gate", "ON_HOLD", 3, 9.0, "2026-12-15T09:00:00.000Z"],
    ["naruto", "DROPPED", 154, 7.0, "2026-12-13T09:00:00.000Z"],
  ].map(([slug, status, progress, rating, updatedAt]) => {
    const title = titlesBySlug.get(slug);
    if (!title) throw new Error(`Unknown collection title ${slug}`);
    return {
      id: `verify-collection-${slug}`,
      status,
      progress,
      startedAt: null,
      finishedAt: null,
      title,
      rating: rating === null ? null : collectionRating(slug, rating),
      createdAt: updatedAt,
      updatedAt,
    };
  });
  let collectionEntries = [...collectionEntriesInit];
  const collectionPutBodies = [];
  await collectionPage.route("**/api/v1/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "verify-collection-reader",
        displayName: "Демо-читатель",
        avatarUrl: null,
        username: "demo",
        bio: null,
        profilePublic: true,
        email: "collection@kadroteka.local",
        role: "USER",
        emailVerifiedAt: null,
      }),
    }),
  );
  await collectionPage.route("**/api/v1/me/library", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: collectionEntries }),
    }),
  );
  await collectionPage.route(/\/api\/v1\/me\/library\/[^/]+$/, async (route) => {
    if (route.request().method() !== "PUT") {
      await route.continue();
      return;
    }

    const titleId = decodeURIComponent(
      new URL(route.request().url()).pathname.split("/").pop(),
    );
    const input = route.request().postDataJSON();
    const current = collectionEntries.find(
      (entry) => entry.title.id === titleId,
    );
    if (!current) {
      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: "{}",
      });
      return;
    }

    collectionPutBodies.push({ titleId, body: input });
    let nextStatus = input.status;
    let nextProgress = input.progress ?? null;
    const previousProgress = current.progress ?? 0;

    if (
      nextProgress !== null &&
      current.title.episodesCount > 0 &&
      nextProgress >= current.title.episodesCount &&
      previousProgress < current.title.episodesCount
    ) {
      nextStatus = "COMPLETED";
    }
    if (nextStatus === "COMPLETED" && current.title.episodesCount > 0) {
      nextProgress = current.title.episodesCount;
    } else if (
      nextStatus === "PLANNED" &&
      nextProgress !== null &&
      nextProgress > 0
    ) {
      nextStatus = "IN_PROGRESS";
    }

    const saved = {
      ...current,
      status: nextStatus,
      progress: nextProgress,
      startedAt: input.startedAt ?? null,
      finishedAt: input.finishedAt ?? null,
      updatedAt: new Date().toISOString(),
    };
    collectionEntries = collectionEntries.map((entry) =>
      entry.title.id === titleId ? saved : entry,
    );
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(saved),
    });
  });

  await collectionPage.goto(`${BASE}/me/collection`, {
    waitUntil: "load",
    timeout: 60000,
  });
  await collectionPage
    .getByRole("heading", { name: "Моя коллекция", exact: true })
    .waitFor({ timeout: 15000 });
  await collectionPage
    .getByRole("heading", { name: "В процессе", exact: true })
    .waitFor({ timeout: 15000 });

  const collectionGroup = (status) =>
    collectionPage.locator(
      `section[aria-labelledby="collection-group-${status}"]`,
    );
  const collectionColumns = async (status) =>
    (await collectionGroup(status)
      .locator("ul")
      .evaluate((element) =>
        getComputedStyle(element).gridTemplateColumns.split(" ").length,
      ));
  const collectionFirstTitle = async (status) =>
    (
      await collectionGroup(status).locator("article h3").first().textContent()
    )?.trim();

  assert(
    (await collectionPage
      .locator('section[aria-labelledby^="collection-group-"]')
      .count()) === 5,
    "коллекция показывает все пять категорий",
  );
  assert(
    (await collectionColumns("IN_PROGRESS")) === 2,
    "коллекция по умолчанию показывает две колонки карточек",
  );
  await collectionPage
    .getByRole("button", { name: "Компактные", exact: true })
    .click();
  await until(
    async () => (await collectionColumns("IN_PROGRESS")) === 3,
    "компактный вид коллекции включился",
  );
  assert(
    (await collectionColumns("IN_PROGRESS")) === 3,
    "компактные карточки коллекции включаются",
  );
  await collectionPage
    .getByRole("button", { name: "Список", exact: true })
    .click();
  await until(
    async () => (await collectionColumns("IN_PROGRESS")) === 1,
    "список коллекции включился",
  );
  const collectionListButton = collectionPage.getByRole("button", {
    name: "Список",
    exact: true,
  });
  assert(
    (await collectionColumns("IN_PROGRESS")) === 1 &&
      (await collectionListButton.getAttribute("aria-pressed")) === "true" &&
      (await collectionGroup("IN_PROGRESS").locator("article").first().locator("h3").count()) ===
        1 &&
      (await collectionGroup("IN_PROGRESS").locator("article").first().locator("p").count()) ===
        0,
    "список коллекции включает одноколоночные строки без обложки и лишних блоков",
  );
  const collectionListRow = collectionGroup("IN_PROGRESS").locator("article").first();
  assert(
    (await collectionListRow.locator('[class*="listEpisodesEditor"]').count()) === 1 &&
      (await collectionListRow.getByRole("textbox", { name: /Просмотрено эпизодов:/ }).count()) === 1 &&
      (await collectionListRow.locator('[class*="listScore"]').count()) === 1,
    "список коллекции позволяет редактировать эпизоды и показывает оценку",
  );
  const largeProgressRow = collectionGroup("DROPPED")
    .locator("article")
    .filter({ hasText: "Наруто" });
  const largeProgressFits = await largeProgressRow
    .getByRole("textbox", { name: /Просмотрено эпизодов: Наруто/ })
    .evaluate((element) => element.scrollWidth <= element.clientWidth + 1);
  assert(
    largeProgressFits,
    "в списке коллекции число 154 / 220 помещается в поле прогресса",
  );

  step = "collection/sort";
  await collectionPage
    .getByRole("button", { name: "По названию", exact: true })
    .click();
  await until(
    async () => (await collectionFirstTitle("IN_PROGRESS")) === "Атака титанов",
    "сортировка по названию в коллекции применилась",
  );
  assert(
    (await collectionFirstTitle("IN_PROGRESS")) === "Атака титанов",
    "сортировка по названию работает внутри категории",
  );
  await collectionPage
    .getByRole("button", { name: "По оценке", exact: true })
    .click();
  await until(
    async () => (await collectionFirstTitle("IN_PROGRESS")) === "Тетрадь смерти",
    "сортировка по оценке в коллекции применилась",
  );
  assert(
    (await collectionFirstTitle("IN_PROGRESS")) === "Тетрадь смерти",
    "сортировка по оценке работает внутри категории",
  );
  await collectionPage
    .getByRole("button", { name: "Карточки", exact: true })
    .click();
  await until(
    async () => (await collectionColumns("IN_PROGRESS")) === 2,
    "коллекция вернулась к карточкам для быстрого прогресса",
  );

  step = "collection/progress";
  const collectionProgressInput = collectionPage.getByRole("textbox", {
    name: "Просмотрено эпизодов: Евангелион",
  });
  await collectionProgressInput.waitFor({ timeout: 15000 });
  await collectionPage
    .getByRole("button", {
      name: "Увеличить прогресс «Евангелион» на 1",
    })
    .click();
  await until(
    async () => collectionPutBodies.at(-1)?.body?.progress === 9,
    "кнопка +1 в коллекции сохраняет прогресс",
  );
  assert(
    (await collectionPutBodies.at(-1)?.body?.progress) === 9,
    "кнопка +1 в коллекции сохраняет прогресс",
  );
  await until(
    async () => (await collectionProgressInput.inputValue()) === "9",
    "поле прогресса в коллекции обновилось после +1",
  );
  assert(
    (await collectionProgressInput.inputValue()) === "9",
    "поле прогресса в коллекции обновилось после +1",
  );
  await collectionProgressInput.fill("11");
  await collectionProgressInput.press("Enter");
  await until(
    async () => collectionPutBodies.at(-1)?.body?.progress === 11,
    "ручной ввод прогресса в коллекции сохраняется",
  );
  assert(
    (await collectionPutBodies.at(-1)?.body?.progress) === 11 &&
      (await collectionProgressInput.inputValue()) === "11",
    "ручной ввод прогресса в коллекции сохраняется",
  );

  step = "collection/drag";
  const frieren = titlesBySlug.get("frieren");
  if (!frieren) throw new Error("Unknown collection title frieren");
  const dragHandle = collectionPage.getByRole("button", {
    name: "Перетащить «Фрирен»",
  });
  await dragHandle.scrollIntoViewIfNeeded();
  await collectionPage.waitForTimeout(300);
  const inProgressGroup = collectionGroup("IN_PROGRESS");
  const handleBox = await dragHandle.boundingBox();
  const targetBox = await inProgressGroup.boundingBox();
  assert(
    handleBox !== null && targetBox !== null,
    "ручка перетаскивания и целевая категория видны",
  );
  if (handleBox && targetBox) {
    const startX = handleBox.x + handleBox.width / 2;
    const startY = handleBox.y + handleBox.height / 2;
    const endX = targetBox.x + targetBox.width / 2;
    const endY = targetBox.y + Math.min(70, targetBox.height / 2);
    await collectionPage.mouse.move(startX, startY);
    await collectionPage.mouse.down();
    await collectionPage.mouse.move(startX + 12, startY + 12, { steps: 4 });
    await collectionPage.mouse.move(endX, endY, { steps: 30 });
    await collectionPage.waitForTimeout(300);
    const draggedStyle = await dragHandle
      .locator("xpath=ancestor::li")
      .getAttribute("style");
    assert(
      draggedStyle !== null &&
        draggedStyle.includes("translate") &&
        !draggedStyle.includes("scale"),
      "карточка при перетаскивании не растягивается",
    );
    await collectionPage.mouse.up();
  }
  await until(
    async () =>
      collectionPutBodies.some(
        (item) =>
          item.titleId === frieren.id && item.body.status === "IN_PROGRESS",
      ),
    "drag-and-drop сохраняет статус коллекции",
  );
  await until(
    async () =>
      (await inProgressGroup
        .getByRole("heading", { name: "Фрирен", exact: true })
        .count()) === 1,
    "карточка переместилась в целевую категорию",
  );
  assert(
    (await inProgressGroup
      .getByRole("heading", { name: "Фрирен", exact: true })
      .count()) === 1 &&
      (await collectionGroup("PLANNED")
        .getByRole("heading", { name: "Фрирен", exact: true })
        .count()) === 0,
    "drag-and-drop переносит тайтл между категориями",
  );
  await collectionContext.close();

  step = "collection/login-gate";
  await open("/me/collection");
  assert(
    (await page.getByRole("heading", { name: "Войдите, чтобы увидеть свою коллекцию", exact: true }).count()) === 1,
    "анонимный видит приглашение войти в коллекцию",
  );

  step = "history/login-gate";
  await open("/me/history");
  assert(
    (await page
      .getByRole("heading", {
        name: "Войдите, чтобы увидеть историю действий",
        exact: true,
      })
      .count()) === 1,
    "анонимный видит приглашение войти в историю действий",
  );

  step = "settings/login-gate";
  await open("/me/settings");
  assert(
    (await page
      .getByRole("heading", {
        name: "Войдите, чтобы открыть настройки",
        exact: true,
      })
      .count()) === 1,
    "анонимный видит приглашение войти в настройки",
  );

  step = "auth/login-page";
  await open("/login");
  assert(
    (await page.getByRole("heading", { name: "Вход читателя", exact: true }).count()) === 1 &&
      (await page.getByRole("button", { name: "Войти", exact: true }).count()) === 1 &&
      (await page.getByRole("link", { name: "Зарегистрироваться", exact: true }).count()) === 1 &&
      (await page.getByRole("link", { name: "Забыли пароль?", exact: true }).count()) === 1,
    "страница входа содержит форму, восстановление доступа и переход к регистрации",
  );

  const loginPassword = page.getByLabel("Пароль", { exact: true });
  await loginPassword.fill("secret-password");
  const showPasswordButton = page.getByRole("button", {
    name: "Показать пароль",
    exact: true,
  });
  assert(
    (await loginPassword.getAttribute("type")) === "password" &&
      (await showPasswordButton.count()) === 1,
    "у поля пароля есть кнопка показа",
  );
  await showPasswordButton.click();
  assert(
    (await loginPassword.getAttribute("type")) === "text" &&
      (await page
        .getByRole("button", { name: "Скрыть пароль", exact: true })
        .count()) === 1,
    "кнопка глаза показывает введённый пароль",
  );
  await page
    .getByRole("button", { name: "Скрыть пароль", exact: true })
    .click();
  assert(
    (await loginPassword.getAttribute("type")) === "password",
    "кнопка глаза снова скрывает пароль",
  );

  await page.route("**/api/v1/auth/forgot-password", (route) =>
    route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        message:
          "Если аккаунт с таким email существует, мы отправили ссылку для восстановления.",
      }),
    }),
  );
  await page.getByRole("link", { name: "Забыли пароль?", exact: true }).click();
  await page.waitForURL("**/forgot-password");
  step = "auth/forgot-password";
  assert(
    (await page.getByRole("heading", { name: "Восстановить доступ", exact: true }).count()) === 1 &&
      (await page.getByLabel("Email", { exact: true }).count()) === 1 &&
      (await page.getByRole("button", { name: "Отправить ссылку", exact: true }).count()) === 1,
    "страница восстановления доступа открыта",
  );
  await page.getByLabel("Email", { exact: true }).fill("reader@example.com");
  await page.getByRole("button", { name: "Отправить ссылку", exact: true }).click();
  assert(
    (await page
      .getByText(
        "Если аккаунт с таким email существует, мы отправили ссылку для восстановления.",
        { exact: true },
      )
      .count()) === 1,
    "после запроса восстановления показывается нейтральное подтверждение",
  );

  await page.route("**/api/v1/auth/reset-password", (route) =>
    route.fulfill({ status: 204 }),
  );
  step = "auth/reset-password";
  await open("/reset-password?token=verify-reset-token");
  assert(
    (await page.getByRole("heading", { name: "Новый пароль", exact: true }).count()) === 1 &&
      (await page.locator('input[name="new-password"]').count()) === 1 &&
      (await page.locator('input[name="confirm-password"]').count()) === 1 &&
      (await page.getByRole("button", { name: "Показать пароль", exact: true }).count()) === 2,
    "страница нового пароля открыта по ссылке с токеном",
  );
  await page.locator('input[name="new-password"]').fill("new-password-123");
  await page.locator('input[name="confirm-password"]').fill("new-password-123");
  await page.getByRole("button", { name: "Сохранить новый пароль", exact: true }).click();
  assert(
    (await page.getByText("Пароль изменён. Теперь можно войти.", { exact: true }).count()) === 1,
    "после смены пароля показывается подтверждение",
  );

  step = "auth/register-page";
  await open("/register");
  assert(
    (await page.getByRole("heading", { name: "Новый читатель", exact: true }).count()) === 1 &&
      (await page.getByLabel("Логин профиля", { exact: true }).count()) === 1 &&
      (await page.getByRole("button", { name: "Создать аккаунт", exact: true }).count()) === 1 &&
      (await page.getByRole("link", { name: "Войти", exact: true }).count()) === 1,
    "страница регистрации содержит форму с логином и переход ко входу",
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
      username: "x",
      password: "short",
    }),
  });
  assert(forbidden.status === 403, "запрос с чужим Origin отклоняется");

  step = "auth/register-username";
  const missingUsername = await fetch(`${BASE}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "not-used-2@example.com",
      displayName: "Без логина",
      password: "password-123",
    }),
  });
  assert(
    missingUsername.status === 400,
    "регистрация требует логин профиля",
  );

  step = "auth/recovery-api";
  const forgotUnknown = await fetch(`${BASE}/api/v1/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-used-3@example.com" }),
  });
  const badReset = await fetch(`${BASE}/api/v1/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: "not-a-valid-reset-token-1234567890",
      newPassword: "new-password-123",
    }),
  });
  assert(
    forgotUnknown.status === 202 && badReset.status === 400,
    "запрос восстановления не раскрывает аккаунт, а неверный токен отклоняется",
  );

  step = "api/me-unauthorized";
  const libraryUnauthorized = await fetch(`${BASE}/api/v1/me/library`);
  assert(libraryUnauthorized.status === 401, "GET /me/library без сессии отвечает 401");
  const historyUnauthorized = await fetch(`${BASE}/api/v1/me/history`);
  assert(historyUnauthorized.status === 401, "GET /me/history без сессии отвечает 401");
  const adminTitlesUnauthorized = await fetch(`${BASE}/api/v1/admin/titles`);
  assert(
    adminTitlesUnauthorized.status === 401,
    "GET /admin/titles без сессии отвечает 401",
  );
  const adminStorageUnauthorized = await fetch(
    `${BASE}/api/v1/admin/storage/objects`,
  );
  assert(
    adminStorageUnauthorized.status === 401,
    "GET /admin/storage/objects без сессии отвечает 401",
  );
  const adminRelationsUnauthorized = await fetch(
    `${BASE}/api/v1/admin/relations?type=genres`,
  );
  assert(
    adminRelationsUnauthorized.status === 401,
    "GET /admin/relations без сессии отвечает 401",
  );
  const adminAuthorsUnauthorized = await fetch(
    `${BASE}/api/v1/admin/authors`,
  );
  const adminCharactersUnauthorized = await fetch(
    `${BASE}/api/v1/admin/characters`,
  );
  const adminFranchisesUnauthorized = await fetch(
    `${BASE}/api/v1/admin/franchises`,
  );
  assert(
    adminAuthorsUnauthorized.status === 401 &&
      adminCharactersUnauthorized.status === 401 &&
      adminFranchisesUnauthorized.status === 401,
    "GET /admin/authors, /admin/characters и /admin/franchises без сессии отвечают 401",
  );
  const profileUnauthorized = await fetch(`${BASE}/api/v1/auth/me`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ displayName: "Гость" }),
  });
  assert(
    profileUnauthorized.status === 401,
    "PATCH /auth/me без сессии отвечает 401",
  );
  const passwordUnauthorized = await fetch(
    `${BASE}/api/v1/auth/change-password`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: "old-password",
        newPassword: "new-password",
      }),
    },
  );
  assert(
    passwordUnauthorized.status === 401,
    "POST /auth/change-password без сессии отвечает 401",
  );
  const avatarUploadUnauthorized = await fetch(
    `${BASE}/api/v1/auth/me/avatar`,
    { method: "POST" },
  );
  assert(
    avatarUploadUnauthorized.status === 401,
    "POST /auth/me/avatar без сессии отвечает 401",
  );
  const avatarDeleteUnauthorized = await fetch(
    `${BASE}/api/v1/auth/me/avatar`,
    { method: "DELETE" },
  );
  assert(
    avatarDeleteUnauthorized.status === 401,
    "DELETE /auth/me/avatar без сессии отвечает 401",
  );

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
    allTitles.items.some((title) => title.kind === "ANIME") &&
      allTitles.items.some((title) => title.kind === "MANGA") &&
      animeTitles.items.every((title) => title.kind === "ANIME") &&
      mangaTitles.items.every((title) => title.kind === "MANGA") &&
      animeTitles.meta.total + mangaTitles.meta.total === allTitles.meta.total &&
      mangaTitles.meta.total > 0 &&
      mangaFacets.genres.length > 0 &&
      mangaFacets.formats.some((item) => item.format === "MANGA"),
    "API разделяет медиа по kind; манга отделена от аниме",
  );

  /* ————— 404 ————— */

  step = "not-found";
  const response = await page.goto(`${BASE}/title/unknown`, {
    waitUntil: "load",
    timeout: 60000,
  });
  assert((await response?.status()) === 404, "неизвестный slug отдаёт 404");
  const hiddenProfileResponse = await fetch(
    `${BASE}/api/v1/profiles/nonexistent-profile`,
  );
  assert(
    hiddenProfileResponse.status === 404,
    "неизвестный или скрытый профиль отвечает 404",
  );
  const hiddenCollectionResponse = await fetch(
    `${BASE}/api/v1/profiles/nonexistent-profile/collection`,
  );
  assert(
    hiddenCollectionResponse.status === 404,
    "коллекция скрытого или неизвестного профиля отвечает 404",
  );
  assert(
    (await page.getByText(/Такой/).count()) >= 1,
    "кастомная страница 404 отрисована",
  );

  /* ————— Админка ————— */

  step = "admin/guest-gate";
  await open("/admin/titles");
  await page
    .getByRole("heading", { name: "Войдите как администратор", exact: true })
    .waitFor();
  assert(
    (await page.getByRole("link", { name: "Админка", exact: true }).count()) === 0,
    "гость видит приглашение войти и не видит ссылку админки",
  );

  step = "admin/non-admin-gate";
  const userGateContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  await userGateContext.addCookies([
    { name: "kadroteka_session_hint", value: "1", url: BASE },
  ]);
  const userGatePage = await userGateContext.newPage();
  await userGatePage.route("**/api/v1/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "verify-reader-gate",
        displayName: "Читатель",
        email: "verify@kadroteka.local",
        role: "USER",
        emailVerifiedAt: null,
      }),
    }),
  );
  await userGatePage.goto(`${BASE}/admin/titles`, {
    waitUntil: "load",
    timeout: 60000,
  });
  await userGatePage
    .getByRole("heading", { name: "Нужны права администратора", exact: true })
    .waitFor();
  await openAccountMenu(userGatePage);
  assert(
    (await userGatePage.getByRole("menuitem", { name: "Админка", exact: true }).count()) === 0,
    "обычный пользователь получает отказ без ссылки админки",
  );
  await userGateContext.close();

  step = "admin/list-and-create";
  let uploadedFolder = null;
  adminContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  await adminContext.addCookies([
    { name: "kadroteka_session_hint", value: "1", url: BASE },
  ]);
  const adminPage = await adminContext.newPage();
  adminPage.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  adminPage.on("pageerror", (error) => errors.push(error.message));
  await adminPage.route("**/api/v1/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "verify-admin",
        displayName: "Администратор",
        email: "admin@kadroteka.local",
        role: "ADMIN",
        emailVerifiedAt: null,
      }),
    }),
  );
  const adminRelationValues = {
    genres: ["Драма", "Комедия", "Фэнтези"],
    tags: ["путешествие", "меланхолия"],
    studios: ["MAPPA", "Studio Ghibli"],
  };
  await adminPage.route("**/api/v1/admin/relations**", (route) => {
    const url = new URL(route.request().url());
    const type = url.searchParams.get("type") ?? "genres";
    const search = (url.searchParams.get("search") ?? "").toLowerCase();
    const limit = Number(url.searchParams.get("limit") ?? 20);
    const values =
      adminRelationValues[type] ?? [];
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: values
          .filter((name) => name.toLowerCase().includes(search))
          .slice(0, limit),
      }),
    });
  });
  await adminPage.route("**/api/v1/admin/titles**", (route) => {
    const url = new URL(route.request().url());
    if (
      url.pathname === "/api/v1/admin/titles" &&
      route.request().method() === "GET"
    ) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "verify-admin-evangelion",
              slug: "evangelion",
              title: "Евангелион",
              original: "Neon Genesis Evangelion",
              kind: "ANIME",
              year: 1995,
              format: "TV_SERIES",
              publishStatus: "PUBLISHED",
              exhibitStatus: "READY",
              episodesCount: 26,
              catalogUpdatedAt: "2026-12-18",
              updatedAt: "2026-12-18T12:00:00.000Z",
              readerRating: { average: 8.5, count: 2 },
            },
          ],
          meta: { page: 1, pageSize: 50, total: 1, totalPages: 1 },
        }),
      });
    }
    return route.continue();
  });
  await adminPage.route("**/api/v1/admin/authors**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/admin/authors") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "verify-admin-author",
              slug: "hideaki-anno",
              name: "Хидэаки Анно",
              originalName: "Hideaki Anno",
              bio: "Режиссёр",
              birthDate: "1960-05-22",
              deathDate: null,
              imageUrl: null,
              worksCount: 2,
              createdAt: "2026-12-19T00:00:00.000Z",
              updatedAt: "2026-12-19T00:00:00.000Z",
            },
          ],
        }),
      });
    }
    return route.continue();
  });
  await adminPage.route("**/api/v1/admin/characters**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/admin/characters") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "verify-admin-character",
              slug: "shinji",
              name: "Синдзи Икари",
              originalName: "Shinji Ikari",
              bio: "Пилот Евы-01",
              imageUrl: null,
              appearancesCount: 2,
              createdAt: "2026-12-19T00:00:00.000Z",
              updatedAt: "2026-12-19T00:00:00.000Z",
            },
          ],
        }),
      });
    }
    return route.continue();
  });
  await adminPage.route("**/api/v1/admin/franchises**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/admin/franchises") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "verify-admin-franchise",
              slug: "evangelion",
              title: "Евангелион",
              original: "Neon Genesis Evangelion",
              description: "Франшиза",
              coverImageUrl: null,
              partsCount: 2,
              createdAt: "2026-12-19T00:00:00.000Z",
              updatedAt: "2026-12-19T00:00:00.000Z",
            },
          ],
        }),
      });
    }
    return route.continue();
  });
  await adminPage.route("**/api/v1/admin/storage/images**", (route) => {
    uploadedFolder = new URL(route.request().url()).searchParams.get("folder");
    return route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        key: "covers/verify-cover.png",
        url: "/api/v1/media/covers/verify-cover.png",
        contentType: "image/png",
        size: 68,
      }),
    });
  });

  await adminPage.goto(`${BASE}/admin/titles`, {
    waitUntil: "load",
    timeout: 60000,
  });
  await adminPage
    .getByRole("heading", { name: "Тайтлы каталога", exact: true })
    .waitFor();
  await adminPage.locator("li").filter({ hasText: "Евангелион" }).first().waitFor();
  await openAccountMenu(adminPage);
  assert(
    (await adminPage.getByRole("menuitem", { name: "Админка", exact: true }).getAttribute("aria-current")) === "page",
    "админ видит раздел админки в меню и список тайтлов",
  );
  await adminPage.keyboard.press("Escape");

  await adminPage.getByRole("link", { name: "Новый тайтл", exact: true }).click();
  await adminPage.waitForURL(`${BASE}/admin/titles/new`, { timeout: 20000 });
  await adminPage
    .getByRole("heading", { name: "Новый тайтл", exact: true })
    .waitFor();
  assert(
    (await adminPage.getByLabel("Slug", { exact: true }).count()) === 1 &&
      (await adminPage.getByRole("button", { name: "Создать тайтл", exact: true }).count()) === 1 &&
      (await adminPage.getByText("Кураторская полка", { exact: true }).count()) === 0 &&
      (await adminPage.getByText("Порядок на полке", { exact: true }).count()) === 0 &&
      (await adminPage.getByText("Мотив обложки", { exact: true }).count()) === 0 &&
      (await adminPage.getByText("Редакционный вердикт", { exact: true }).count()) === 0,
    "админская форма нового тайтла открывается без полки, ручного порядка, мотива обложки и вердикта",
  );
  assert(
    (await adminPage.getByRole("heading", { name: "Авторы", exact: true }).count()) === 1 &&
      (await adminPage.getByRole("heading", { name: "Франшиза", exact: true }).count()) === 1 &&
      (await adminPage.getByText("Популярность", { exact: true }).count()) === 0,
    "в редакторе тайтла есть авторы и франшиза, но нет ручной популярности",
  );
  await adminPage
    .getByRole("combobox", { name: "Найти автора", exact: true })
    .focus();
  await adminPage
    .getByRole("option", { name: /Хидэаки Анно/ })
    .click();
  await adminPage
    .getByRole("combobox", { name: "Найти франшизу", exact: true })
    .focus();
  await adminPage
    .getByRole("option", { name: /Евангелион/ })
    .click();
  await adminPage
    .getByRole("combobox", { name: "Найти персонажа", exact: true })
    .focus();
  await adminPage
    .getByRole("option", { name: /Синдзи Икари/ })
    .click();
  assert(
    (await adminPage.getByText("Автор 1", { exact: true }).count()) === 1 &&
      (await adminPage.getByText("Франшиза 1", { exact: true }).count()) === 1 &&
      (await adminPage.getByText("Персонаж 1", { exact: true }).count()) === 1 &&
      (await adminPage.getByLabel("Slug автора", { exact: true }).inputValue()) ===
        "hideaki-anno" &&
      (await adminPage
        .getByLabel("Slug франшизы", { exact: true })
        .inputValue()) === "evangelion" &&
      (await adminPage
        .getByLabel("Slug персонажа", { exact: true })
        .inputValue()) === "shinji",
    "существующие автор, франшиза и персонаж добавляются из подсказок",
  );
  assert(
    (await adminPage
      .getByLabel("Год", { exact: true })
      .evaluate((element) => getComputedStyle(element).appearance)) ===
      "textfield",
    "у числовых полей админки скрыты браузерные стрелки",
  );

  const genreInput = adminPage.getByRole("combobox", {
    name: "Жанры",
    exact: true,
  });
  await genreInput.focus();
  assert(
    (await adminPage
      .getByRole("listbox", { name: "Подсказки: Жанры", exact: true })
      .count()) === 1,
    "панель подсказок открывается сразу при фокусе, без повторного раскрытия",
  );
  await genreInput.fill("ком");
  await adminPage
    .getByRole("option", { name: "Комедия", exact: true })
    .waitFor({ timeout: 15000 });
  await adminPage
    .getByRole("option", { name: "Комедия", exact: true })
    .click();
  await adminPage
    .getByRole("button", { name: "Убрать «Комедия»", exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await adminPage
      .getByRole("button", { name: "Убрать «Комедия»", exact: true })
      .count()) === 1,
    "подсказка справочника добавляет жанр плашкой",
  );

  await genreInput.fill("Новый жанр");
  await genreInput.press("Enter");
  await adminPage
    .getByRole("button", { name: "Убрать «Новый жанр»", exact: true })
    .waitFor({ timeout: 15000 });
  assert(
    (await adminPage
      .getByRole("button", { name: "Убрать «Новый жанр»", exact: true })
      .count()) === 1 &&
      (await genreInput.inputValue()) === "",
    "Enter добавляет новый жанр плашкой и очищает поле",
  );

  await adminPage
    .getByRole("button", { name: "Убрать «Новый жанр»", exact: true })
    .click();
  assert(
    (await adminPage
      .getByRole("button", { name: "Убрать «Новый жанр»", exact: true })
      .count()) === 0,
    "плашку связи можно убрать крестиком",
  );

  await adminPage.locator('input[type="file"]').first().setInputFiles({
    name: "cover.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nWQAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await adminPage.waitForFunction(
    () =>
      document.querySelector("#title-cover")?.value ===
      "/api/v1/media/covers/verify-cover.png",
  );
  assert(
    uploadedFolder === "covers" &&
      (await adminPage.locator("#title-cover").inputValue()) ===
        "/api/v1/media/covers/verify-cover.png",
    "загрузка изображения через админку обновляет URL постера",
  );

  step = "admin/title-quick-edit";
  const evangelionAdminTitle = await (
    await fetch(`${BASE}/api/v1/titles/evangelion`)
  ).json();
  await adminPage.route("**/api/v1/me/library/*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ entry: null }),
    }),
  );
  await adminPage.route("**/api/v1/me/ratings/*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ rating: null }),
    }),
  );
  await adminPage.goto(`${BASE}/title/evangelion`, {
    waitUntil: "load",
    timeout: 60000,
  });
  const quickEditLink = adminPage.getByRole("link", {
    name: "Редактировать тайтл",
    exact: true,
  });
  await quickEditLink.waitFor();
  assert(
    (await quickEditLink.getAttribute("href")) ===
      `/admin/titles/${evangelionAdminTitle.id}`,
    "админ видит кнопку быстрого редактирования на странице тайтла",
  );

  step = "admin/entities";
  await adminPage.route("**/api/v1/admin/authors", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "verify-admin-author",
            slug: "hideaki-anno",
            name: "Хидэаки Анно",
            originalName: "Hideaki Anno",
            bio: "Режиссёр",
            birthDate: "1960-05-22",
            deathDate: null,
            imageUrl: null,
            worksCount: 2,
            createdAt: "2026-12-19T00:00:00.000Z",
            updatedAt: "2026-12-19T00:00:00.000Z",
          },
        ],
      }),
    }),
  );
  await adminPage.goto(`${BASE}/admin/authors`, {
    waitUntil: "load",
    timeout: 60000,
  });
  await adminPage
    .getByRole("heading", { name: "Авторы каталога", exact: true })
    .waitFor();
  await adminPage.getByText("Хидэаки Анно", { exact: true }).first().waitFor();
  assert(
    (await adminPage.getByRole("link", { name: "Авторы", exact: true }).getAttribute("aria-current")) === "page" &&
      (await adminPage.getByRole("button", { name: "Редактировать", exact: true }).count()) === 1,
    "в админке открывается список авторов с навигацией",
  );
  await adminPage.getByRole("button", { name: "Новый автор", exact: true }).click();
  await adminPage
    .getByRole("heading", { name: "Новый автор", exact: true })
    .waitFor();
  assert(
    (await adminPage.getByLabel("Slug", { exact: true }).count()) === 1 &&
      (await adminPage.getByLabel("Имя", { exact: true }).count()) === 1 &&
      (await adminPage.getByLabel("Биография", { exact: true }).count()) === 1,
    "в админке можно открыть форму нового автора",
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
    "/me/history",
    "/me/settings",
    "/admin/titles",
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

    if (path === "/me/history") {
      const historyLayout = await mobile.evaluate(() => {
        const hero = document.querySelector(
          'section[aria-labelledby="history-title"]',
        );
        const title = hero?.children[0]?.getBoundingClientRect();
        const side = hero?.children[1]?.getBoundingClientRect();
        return title && side
          ? { titleBottom: title.bottom, sideTop: side.top }
          : null;
      });
      assert(
        historyLayout !== null &&
          historyLayout.sideTop >= historyLayout.titleBottom - 1,
        "/me/history: шапка не накладывается на описание на мобильном",
      );
    }
  }

  await mobile.goto(`${BASE}/catalog?view=compact`, {
    waitUntil: "load",
    timeout: 60000,
  });
  const mobileCompactColumns = await mobile
    .getByRole("list", { name: "Результаты каталога" })
    .evaluate((element) =>
      getComputedStyle(element)
        .gridTemplateColumns.split(" ")
        .filter(Boolean).length,
    );
  assert(
    mobileCompactColumns >= 2,
    "в компактном каталоге на мобильном не меньше двух карточек в ряд",
  );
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
  if (adminContext) await adminContext.close();
  await context.close();
  await browser.close();
}
