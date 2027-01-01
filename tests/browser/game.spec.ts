import { recordNpcAlliance } from "../../src/gameplay/world/NpcLifeSimulation";
import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { arenaRoute } from "../../src/web/react/features/onboarding/ArenaTours";
import { startChapter } from "../../src/gameplay/progression/FirstChronicle";
import { BattleSession } from "../../src/gameplay/combat/AdvancedBattle";
import { ledger } from "../../src/gameplay/duels/Ratings";
import { WorldGame } from "../../src/gameplay/core/WorldGame";
import { exportWorldSave } from "../../src/gameplay/save/WorldSaveStorage";
import { createItem } from "../../src/factories/ItemFactory";
import { SeededRandom } from "../../src/gameplay/core/RandomSource";
import { createEnemyStyleMemory } from "../../src/gameplay/combat/EnemyMemory";
import { buildLegacyArchive } from "../../src/gameplay/progression/NewGamePlus";
import { ARENAS } from "../../src/catalogs/WorldCatalog";
import { encodeWorldSaveStorage } from "../../src/gameplay/save/WorldSaveCodec";
import { SAVE_KEY } from "../../src/web/react/app/state/StorageKeys";

async function accessible(page: Page, soft = false) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .filter((animation) => {
          const effect = animation.effect as KeyframeEffect | null;
          return (
            animation.playState === "running" &&
            effect?.getTiming().iterations !== Infinity &&
            effect?.target?.checkVisibility()
          );
        })
        .map((animation) => animation.finished.catch(() => undefined)),
    );
  });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  (soft ? expect.soft : expect)(
    results.violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ target, failureSummary }) => ({
        target,
        failureSummary,
      })),
    })),
  ).toEqual([]);
}

async function noOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    width: innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.width);
}

async function answerName(page: Page, name: string) {
  const input = page.getByRole("textbox", { name: "Имя героя" });
  const skip = page.getByRole("button", { name: /К имени/ });
  await input.or(skip).first().waitFor();
  if (await skip.isVisible()) await skip.click();
  await expect(
    page.getByRole("heading", { name: "Как тебя зовут, герой?" }),
  ).toBeVisible();
  await input.fill(name);
  await page.getByRole("button", { name: /Это моё имя/ }).click();
  await expect(
    page.locator("#hero-oath input[aria-label='Имя героя']"),
  ).toHaveValue(name);
}

async function createHero(
  page: Page,
  finishTutorial = false,
  customize = false,
) {
  await page.goto("./");
  await page.getByRole("button", { name: "Начать новую игру" }).click();
  await answerName(page, "Проверка браузера");
  await page.getByRole("radio", { name: /Мечник/ }).click();
  if (customize) {
    await page.locator(".look-creation").click();
    await page
      .getByRole("combobox", { name: "Причёска", exact: true })
      .selectOption("3");
    await page
      .getByRole("combobox", { name: "Борода", exact: true })
      .selectOption("4");
    await page
      .getByRole("combobox", { name: "Цвет волос", exact: true })
      .selectOption("2");
    await page
      .getByRole("combobox", { name: "Цвет глаз", exact: true })
      .selectOption("3");
    await noOverflow(page);
  }
  await page.getByRole("button", { name: "Начать путь" }).click();
  if (finishTutorial) {
    const scene = page.locator("#story-scene");
    const next = scene.locator(".story-next");
    const speaker = scene.locator(".story-letter header strong");
    await expect(scene.locator("#tutorial-progress")).toHaveText("1 / 10");
    await expect(speaker).toHaveText("???");
    await next.click();
    await expect(scene.locator('.barrack-shot[data-pose="rest"]')).toBeVisible();
    const guide = await speaker.innerText();
    await next.click();
    await expect(speaker).toHaveText("Проверка браузера");
    await expect(scene.locator('.barrack-shot[data-pose="seated"]')).toBeVisible();
    await page.reload();
    await expect(scene.locator("#tutorial-progress")).toHaveText("3 / 10");
    await expect(speaker).toHaveText("Проверка браузера");
    await noOverflow(page);
    for (let step = 3; step < 10; step++) {
      await next.click();
      if (step === 5) await expect(scene.locator('.barrack-shot[data-pose="standing"]')).toBeVisible();
      if (step === 7) await expect(scene).toContainText("Я не помню");
      if (step === 8) await expect(scene.locator('[data-ringing="true"]')).toBeVisible();
    }
    await expect(speaker).toHaveText(guide);
    await page.getByRole("button", { name: "На арену", exact: true }).click();
    await expect(page.locator("#battle-overlay")).toBeVisible();
    return;
  } else {
    await page.getByRole("button", { name: "Пропустить", exact: true }).click();
  }
  await expect(
    page.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
}

async function importProgressedCampaign(
  page: Page,
  stage = 5,
  worldTutorial = false,
  complete = false,
  prepare?: (game: WorldGame) => void,
) {
  const game = WorldGame.create("Чемпион браузера", "Swordsman", Date.now());
  game.save.hero.highestArena = stage;
  game.save.hero.level = 35;
  game.save.hero.arenaWins = ARENAS.map((_, index) =>
    index < stage ? ARENAS[index].winsToAdvance : 0,
  );
  if (complete) {
    game.save.hero.gold = 40000;
    game.save.hero.temperingMarks = 20;
    game.save.hero.relicDust = 30;
    game.save.unlockedFeatureIds = [
      "contracts",
      "forge",
      "equipment-legacy",
      "crown-league",
    ];
    for (const [index, slot] of (
      ["weapon", "offhand", "head", "chest", "hands", "feet"] as const
    ).entries()) {
      const item = createItem(25, {
        classId: "Swordsman",
        slot,
        rarity: index % 2 ? "legendary" : "mythic",
        randomSource: new SeededRandom(index + 934),
      });
      game.save.hero.inventory.push(item);
      game.save.hero.equipped[slot] = item.id;
    }
  }
  game.save.tutorialCompleted = true;
  game.save.seenContextualTutorialIds = [
    "forge",
    "equipment-legacy",
    "contracts",
    "crown-league",
    "adaptation",
  ];
  if (!worldTutorial) game.save.seenContextualTutorialIds.push("world");
  prepare?.(game);
  game.consumeFeatureUnlocks();
  await page
    .getByRole("navigation", { name: "Разделы игры" })
    .getByRole("button", { name: "Настройки", exact: true })
    .click();
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("region", { name: "Летопись", exact: true })
    .locator('input[type="file"]')
    .setInputFiles({
      name: "campaign.json",
      mimeType: "application/json",
      buffer: Buffer.from(exportWorldSave(game.save)),
    });
  await expect(page.locator(".hero-summary strong")).toHaveText(
    game.save.hero.name,
  );
  if (game.save.blades?.awaiting) return;
  // Import can already have opened the map and queued a scene over it.
  const map = page.locator('.main-nav .nav-primary [data-page="map"]');
  if ((await map.getAttribute("aria-current")) !== "page") await map.click();
}

test("location signs, the trophy cabinet and a restored cave keep the campaign interactive", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.worldDay = 3;
    game.save.hero.arenaWins[0] = 35;
  });
  for (const place of [
    "duels-section",
    "tournaments-section",
    "endgame-section",
  ]) {
    await page.locator(`.realm-pin[data-place="${place}"]`).click();
    await page.getByRole("button", { name: "Перейти · Тренировка" }).click();
    await expect(
      page.locator('.visit[data-place="daily-actions-section"]'),
    ).toBeVisible();
    await page.getByRole("button", { name: "На карту", exact: true }).click();
  }
  await page.goto("./#/shop");
  await expect(page.locator("#page-shop")).toBeVisible();
  await page.keyboard.press("Escape");
  const shop = page.locator("#page-visit");
  await expect(shop.locator(".tap-guest")).toHaveCount(0);
  await expect(shop.getByRole("button", { name: "Рюкзак" })).toHaveCount(0);
  await expect(shop.locator(".location-pages")).toHaveCount(0);
  await expect(shop.locator(".road-signs")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(shop.locator(".road-signs")).toHaveCSS(
    "background-image",
    "none",
  );
  const hero = page.locator(".traveller .hero-figure");
  await expect(hero).toBeVisible();
  const shopHeight = (await hero.boundingBox())!.height;
  for (const room of ["forge", "legacy"]) {
    await page.goto("./#/" + room);
    await expect(page.locator("#page-" + room)).toBeVisible();
    await page.keyboard.press("Escape");
    const sizes = await page
      .locator(".traveller .hero-figure")
      .evaluateAll((figures) =>
        figures.map((figure) => figure.getBoundingClientRect().height),
      );
    expect(sizes.length).toBeGreaterThan(0);
    for (const height of sizes) expect(height).toBeCloseTo(shopHeight, 0);
  }
  await page.goto("./#/career");
  await page.locator(".trophies").click();
  await expect(page.locator(".cup-shelf").first()).toContainText("35");
  await expect(page.locator(".cup-shelf").first().locator("svg")).toHaveCount(
    3,
  );
  await page.getByRole("button", { name: /В комнату/ }).click();
  await page.locator(".lookout").click();
  await expect(page.locator(".epitaph")).toContainText("ещё нет");
  await page.goto("./#/map?place=dungeons-section");
  await page.getByRole("button", { name: "Начать вылазку" }).first().click();
  const doors = page.locator(".cave-passage");
  await expect(doors).toHaveCount(2);
  await doors.last().click();
  await expect(doors.last()).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Схема", exact: true }).click();
  await expect(doors.first()).toBeHidden();
  const chart = page.locator(".cave-plan");
  await expect(chart.locator("line").first()).toBeAttached();
  await expect(chart.locator("button")).toHaveCount(5);
  await chart.getByRole("button", { name: /Хранитель глубин/ }).click();
  await expect(page.locator(".path-hud")).toContainText("Путь закрыт");
  await page.getByRole("button", { name: "В пещеру", exact: true }).click();
  await expect(doors.last()).toHaveAttribute("aria-pressed", "true");
  const names = await doors.allTextContents();
  await page.reload();
  await expect(doors).toHaveText(names);
  const viewport = page.viewportSize()!;
  await expect
    .poll(() => page.locator("#dungeon-layer .react-modal-paper").boundingBox())
    .toEqual({ x: 0, y: 0, ...viewport });
  await accessible(page);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: /Отступить и сохранить/ }).click();
  await expect(doors).toHaveCount(0);
});

test("workshop shelves fill three rows and keep the selected item when resized", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    for (let i = 0; i < 42; i++)
      game.save.hero.inventory.push(
        createItem(25, {
          classId: "Swordsman",
          rarity: "legendary",
          randomSource: new SeededRandom(2300 + i),
        }),
      );
  });
  const original = page.viewportSize()!;
  const resized = { ...original, width: original.width > 800 ? 375 : 1440 };
  for (const route of ["forge", "legacy"]) {
    await page.goto("./#/" + route);
    const shelf = page.locator(".smith-table .stock-rack");
    const filled = () =>
      shelf.evaluate(
        (grid) =>
          grid.childElementCount ===
          3 * getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      );
    await expect.poll(filled).toBe(true);
    await page
      .locator(".smith-table")
      .getByRole("button", { name: /Далее/ })
      .click();
    await expect.poll(filled).toBe(true);
    await shelf.locator("button").nth(2).click();
    const card = page.locator(".smith-table article");
    const attribute =
      route === "forge" ? "data-item-id" : "data-relic-ready-item-id";
    const selected = await card.getAttribute(attribute);
    expect(selected).toBeTruthy();
    await page.setViewportSize(resized);
    await expect.poll(filled).toBe(true);
    await expect(card).toHaveAttribute(attribute, selected!);
    await expect(shelf.locator('[aria-pressed="true"]')).toHaveCount(1);
    await noOverflow(page);
    await page.setViewportSize(original);
    await expect.poll(filled).toBe(true);
  }
});

test("dungeon boss retains its costume and the cave interior across reload", async ({
  page,
}) => {
  const game = WorldGame.create("Смотритель", "Swordsman", 42);
  game.save.hero.level = 35;
  game.save.worldDay = 3;
  game.save.tutorialCompleted = true;
  game.startExpedition("cellar");
  for (const kind of ["battle", "rival"]) {
    const node = game.reachableExpeditionNodes().find((n) => n.kind === kind)!;
    game.advanceExpeditionNode(node.id);
  }
  game.beginExpeditionNode(
    game.reachableExpeditionNodes().find((n) => n.kind === "boss")!.id,
  );
  await page.goto("./");
  await page.evaluate(
    ({ key, save }) => {
      localStorage.setItem(key, save);
    },
    {
      key: SAVE_KEY,
      save: encodeWorldSaveStorage(JSON.stringify(game.save)),
    },
  );
  await page.goto("./#/map");
  const arena = page.locator("#battle-overlay .arena-scene");
  const enemy = arena.locator(
    '.right [data-costume="cellar"][data-rank="lord"]',
  );
  for (let load = 0; load < 2; load++) {
    await page.reload();
    await expect(
      arena.locator('.scenery[data-dungeon="cellar"]'),
    ).toBeVisible();
    await expect(page.locator(".battle-words")).toContainText("зарубки");
    await expect(enemy.locator(".warden-mask")).toBeVisible();
    await expect(enemy.locator(".hand-prop").first()).toBeVisible();
    await noOverflow(page);
  }
  await page
    .locator(".challenge-actions")
    .getByRole("button", { name: "Ответить" })
    .click();
  await expect(page.locator(".battle-words")).toContainText("пробиться");
  await page.reload();
  await expect(page.locator(".battle-words")).toHaveAttribute(
    "data-from",
    "hero",
  );
  await expect(page.locator(".battle-words")).toContainText("пробиться");
  await page
    .locator(".challenge-actions")
    .getByRole("button", { name: "Начать бой" })
    .click();
  await expect(page.locator("#skip-battle")).toBeVisible();
});

async function checkMap(page: Page) {
  const points = page.locator(".realm-map .realm-pin");
  await expect(points).toHaveCount(12);
  await expect(page.locator(".map-guide img")).toBeVisible();
  const fits = await points.evaluateAll((nodes) => {
    const box = nodes[0].parentElement!.getBoundingClientRect();
    const toolbar = document
      .querySelector(".main-nav")!
      .getBoundingClientRect();
    const labels = nodes.map((n) =>
      n.querySelector(":scope > span")!.getBoundingClientRect(),
    );
    return labels.every(
      (r, i) =>
        r.width > 0 &&
        r.left >= box.left - 1 &&
        r.right <= box.right + 1 &&
        r.top >= box.top &&
        r.bottom <= box.bottom &&
        r.bottom <= toolbar.top &&
        !labels.some(
          (b, j) =>
            j !== i &&
            b.left < r.right &&
            b.right > r.left &&
            b.top < r.bottom &&
            b.bottom > r.top,
        ),
    );
  });
  expect(fits).toBe(true);
}

test("discovery layouts fill available space and world cards align in both themes", async ({
  page,
}, testInfo) => {
  await createHero(page);
  const navigation = page.getByRole("navigation", { name: "Разделы игры" });
  await checkMap(page);
  await expect(page.locator(".map-quick-actions")).toHaveCount(0);
  await page.getByRole("button", { name: /Лига короны Закрыто/ }).click();
  await expect(page.getByRole("dialog")).toContainText(
    /первое место|первую строчку|№ 1/i,
  );
  await page.getByRole("button", { name: "Понятно" }).click();
  await expect(
    navigation.getByRole("button", { name: "Снаряжение", exact: true }),
  ).toHaveCount(0);
  await expect(
    navigation.getByRole("button", { name: "Кузница", exact: true }),
  ).toHaveCount(0);
  await expect(
    navigation.getByRole("button", { name: "Наследие", exact: true }),
  ).toHaveCount(0);

  const game = WorldGame.create("Длинное имя чемпиона", "Knight", Date.now());
  game.save.hero.level = 30;
  game.save.hero.highestArena = ARENAS.length - 1;
  game.save.hero.arenaWins = ARENAS.map(() => 1);
  game.save.hero.rating = 100_000;
  game.save.hero.factionReputation = {
    wardens: 23,
    "free-company": 17,
    "red-book": 10,
  };
  game.save.tutorialCompleted = true;
  game.save.seenContextualTutorialIds = [
    "forge",
    "equipment-legacy",
    "contracts",
    "crown-league",
    "world",
    "adaptation",
  ];
  game.consumeFeatureUnlocks();
  game.save.enemies
    .filter((enemy) => enemy.alive)
    .forEach((enemy, index) => {
      enemy.lastActivity = {
        day: 1,
        activity: "training",
        description:
          index % 2
            ? "Готовится к турниру."
            : "Ищет встречу с давним соперником, чтобы продолжить личное соперничество и вернуть потерянное место в рейтинге.",
      };
      const profile = game.save.npcLife!.profiles[enemy.id];
      if (profile)
        profile.nickname =
          index % 2
            ? "Стойкий"
            : "Хранитель мифического шлема церемониймейстера · Воля королей";
    });
  await navigation
    .getByRole("button", { name: "Настройки", exact: true })
    .click();
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("region", { name: "Летопись", exact: true })
    .locator('input[type="file"]')
    .setInputFiles({
      name: "campaign.json",
      mimeType: "application/json",
      buffer: Buffer.from(exportWorldSave(game.save)),
    });
  await expect(page.locator(".hero-summary strong")).toHaveText(
    game.save.hero.name,
  );
  for (const theme of ["light", "dark"]) {
    await navigation
      .getByRole("button", { name: "Настройки", exact: true })
      .click();
    await page
      .getByRole("combobox", { name: "Тема", exact: true })
      .selectOption(theme);
    await page.getByRole("checkbox", { name: "Меньше анимаций" }).check();
    await navigation
      .getByRole("button", { name: "Карта", exact: true })
      .click();
    await checkMap(page);

    await noOverflow(page);
    await navigation.getByRole("button", { name: "Мир", exact: true }).click();
    await navigation
      .getByRole("button", { name: "Контракты", exact: true })
      .click();
    await expect(page.locator(".faction-card")).toHaveCount(3);
    for (const [tab, selectors] of [
      [
        "Поручения",
        ["h3", ".stat-row", ".faction-campaign h4", ".faction-campaign button"],
      ],
      [
        "Привилегии",
        [
          ".faction-perk-list > strong",
          ".faction-perk:nth-child(2)",
          ".faction-perk:nth-child(3)",
          ".faction-perk:nth-child(4)",
        ],
      ],
      ["Влияние", ["blockquote", ".faction-control-summary"]],
    ] as const) {
      await page
        .locator(".ledger-tabs")
        .getByRole("button", { name: tab, exact: true })
        .click();
      for (const selector of selectors) {
        const elements = page.locator(`.faction-card ${selector}`);
        await expect(elements.first()).toBeVisible();
        if (testInfo.project.name === "desktop") {
          const tops = await elements.evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().top),
          );
          expect(Math.max(...tops) - Math.min(...tops), selector).toBeLessThan(
            2,
          );
        }
      }
    }
    await noOverflow(page);
    await accessible(page);
    await page
      .locator(".faction-grid")
      .screenshot({ path: testInfo.outputPath(`factions-${theme}.png`) });
    await navigation
      .getByRole("button", { name: "Бойцы и школы", exact: true })
      .click();
    await expect(page.locator(".world-activities")).toBeVisible();
    const heights = await page
      .locator(".world-activities .paged-list-item > article")
      .evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().height),
      );
    expect(heights.length).toBeGreaterThan(1);
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(2);
    await noOverflow(page);
    await accessible(page);
    await page
      .locator(".world-activities")
      .screenshot({ path: testInfo.outputPath(`fighters-${theme}.png`) });
  }
});

async function changeEquipmentFromHero(page: Page) {
  const slot = page.getByRole("button", {
    name: "Выбрать предмет: Оружие",
    exact: true,
  });
  const equippedName = await slot.locator("strong").innerText();
  await page
    .getByRole("button", { name: "Снять: Оружие", exact: true })
    .click();
  await expect(slot).toContainText("Ничего не надето");
  await expect(slot).toBeFocused();
  await slot.click();
  const picker = page.getByRole("dialog", {
    name: "Выберите: оружие",
    exact: true,
  });
  const item = picker.getByRole("article").filter({
    has: page.getByRole("heading", { name: equippedName, exact: true }),
  });
  await item.getByRole("button", { name: "Надеть", exact: true }).click();
  await expect(picker.locator(".picker-current")).toContainText(equippedName);
  await noOverflow(page);
  await accessible(page);
  await picker.getByRole("button", { name: "Закрыть окно" }).click();
  await expect(slot).toContainText(equippedName);
  await expect(page).toHaveURL(/#\/hero$/);
}

test("a second tab waits and resumes the latest campaign after the first closes", async ({
  page,
  context,
}) => {
  await createHero(page);
  const other = await context.newPage();
  await other.goto("./");
  await other.getByRole("button", { name: "Продолжить игру" }).click();
  await expect(
    other.getByRole("heading", { name: "Ожидаем доступ к игре" }),
  ).toBeVisible();
  await expect(
    other.getByRole("button", { name: "Первая дуэль", exact: true }),
  ).toHaveCount(0);
  await accessible(other);
  await noOverflow(other);
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Дуэли", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Начать дуэль", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Пропустить бой", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Продолжить игру", exact: true })
    .click();
  await page.close();
  await expect(
    other.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await expect(
    other
      .getByText("День мира", { exact: true })
      .locator("..")
      .getByRole("definition"),
  ).toHaveText("2");
  await other.reload();
  await expect(
    other.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await expect(
    other
      .getByText("День мира", { exact: true })
      .locator("..")
      .getByRole("definition"),
  ).toHaveText("2");
});

test("Barracks: the hero wakes up under the quilt and stops speaking at the end of a line", async ({page}, info) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Начать новую игру" }).click();
  await answerName(page, "Роланд");
  await page.getByRole("radio", { name: /Мечник/ }).click();
  await page.getByRole("button", { name: "Начать путь" }).click();
  const scene = page.locator("#story-scene");
  const next = scene.locator(".story-next");
  const shot = async (name: string) => {
    await scene.locator(".chronicle-ink").click();
    await expect(scene.locator(".chronicle-ink[data-writing]")).toHaveCount(0);
    await page.screenshot({path: info.outputPath(name + ".png"), scale: "css", animations: "disabled"});
  };
  await next.click();
  const hero = scene.locator(".barrack-hero");
  await expect(hero.locator(".fighter-head")).toBeVisible();
  await expect(hero.locator(".rear-arm")).toBeHidden();
  await expect(scene.locator(".barrack-cot").first()).toBeInViewport({ratio: 0.99});
  await shot("sleep");
  await next.click();
  await shot("seated");
  await expect(hero.locator(".rear-arm")).toBeVisible();
  await expect(hero.locator(".speaking-lips")).toHaveCSS("opacity","0");
  for (let i=0;i<3;i++) await next.click();
  await expect(scene.locator(".chronicle-ink[data-writing]")).toHaveCount(0);
  await expect(hero.locator(".speaking-lips")).toHaveCSS("opacity","0");
  await shot("stand");
  for (let i=0;i<4;i++) await next.click();
  await shot("exit");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 812, height: 375 });
  const back = scene.getByRole("button", { name: "Назад", exact: true });
  await back.click();
  await back.click();
  await expect(hero.locator(".speaking-lips")).toHaveCSS("animation-name", "none");
  await expect(hero.locator(".speaking-lips")).toHaveCSS("opacity", "0");
  for (let i = 0; i < 6; i++) await back.click();
  await expect(hero.locator(".fighter-head")).toBeVisible();
  await expect(hero.locator(".rear-arm")).toBeHidden();
  await shot("landscape");
  await back.click();
  await expect(scene.locator(".barrack-set")).toHaveCSS("opacity", "0");
});

test("the short introduction leads directly to the first fight and then tournament progress", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await createHero(page, true);
  const battle = page.locator("#battle-overlay");
  await expect(battle).toContainText("Кубок Нижнего города");
  const herald = battle.locator(".roll-call");
  await expect(herald).toContainText("Глашатай");
  const platform = battle.locator(".arena-rostrum");
  await expect(platform.locator("svg.herald")).toBeVisible();
  await expect(herald.locator("svg.herald")).toHaveCount(0);
  await expect(platform.locator("[data-watcher]").first()).toBeVisible();
  await expect(platform.locator('[data-watcher] [data-facing]:not([data-facing="front"])')).toHaveCount(0);
  const box = await herald.locator(".roll-banner").boundingBox();
  const head = await platform.locator("svg.herald").boundingBox();
  expect(box!.y + box!.height).toBeLessThan(head!.y);
  if (page.viewportSize()!.width < 620) {
    const hp = await battle.locator(".combatant").first().boundingBox();
    expect(box!.y).toBeGreaterThan(hp!.y + hp!.height);
  }
  await noOverflow(page);
  await page.screenshot({path: info.outputPath("herald.png"), scale:"css", animations:"disabled"});
  await herald.getByRole("button", { name: /К бою/ }).click();
  await expect(herald).toBeHidden();
  await expect(platform.locator("svg.herald")).toBeVisible();
  await expect(
    battle.locator(".arena-side.right .battle-remark"),
  ).toBeVisible();
  await noOverflow(page);
  for (let i = 0; i < 3; i++) {
    const done = battle.locator("#close-battle");
    const skip = battle.locator("#skip-battle");
    await skip.or(done).waitFor();
    if (await skip.isVisible()) await skip.click();
    await expect(done).toBeVisible();
    if (!i) {
      await expect(battle.locator("#battle-result .arena-quote").first()).toBeVisible();
      const spectator = await platform.locator("[data-watcher]").first().boundingBox();
      const heraldSize = await platform.locator("svg.herald").boundingBox();
      expect(spectator!.height).toBeGreaterThan(heraldSize!.height);
      await expect(platform.locator(".gallery-wing")).toHaveCount(2);
      await page.screenshot({path: info.outputPath("reaction.png"), scale:"css", animations:"disabled"});
    }
    const last = await done.innerText();
    await done.click();
    if (!last.includes("Следующий бой")) break;
  }
  const story = page.locator("#story-scene");
  await expect(story).toContainText("У ворот арены");
  await noOverflow(page);
  await accessible(page);
  await story.locator(".story-next").click();
  await expect(story.locator("#tutorial-progress")).toHaveText("2 / 8");
  await page.reload();
  await expect(story.locator("#tutorial-progress")).toHaveText("2 / 8");
  await expect(story.locator(".story-letter header strong")).toHaveText("Проверка браузера");
  await story.locator(".story-letter p").click();
  await expect(story.locator(".story-player .speaking-lips")).toHaveCSS("opacity","0");
  await story.locator(".story-next").click();
  const guide = await story.locator(".story-letter header strong").innerText();
  for (let i = 2; i < 8; i++) await story.locator(".story-next").click();
  const tour = page.locator("#city-tour");
  await expect(tour).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  const stops = [
    ".hero-summary",
    '#worn-designs [data-slot="weapon"]',
    ".game-header .resources",
    '.realm-pin[data-place="daily-actions-section"]',
    "#daily-actions-section .yard-actions",
    '.realm-pin[data-place="duels-section"]',
    "#duel-route .activity-button",
    '.realm-pin[data-place="tournaments-section"]',
    ".notice-register .activity-button",
    ".ranking-search",
    "#battle-settings .setting-row",
    '.realm-pin[data-place="shop"]',
    "#next-goal",
  ];
  for (const [i, selector] of stops.entries()) {
    if (i === 4) await page.reload();
    await expect(tour.locator("#tutorial-progress")).toHaveText(
      i + 1 + " / " + stops.length,
    );
    await expect(tour.locator("header strong")).toHaveText(guide);
    await expect(tour.locator(".tour-face .speaking-mouth")).toHaveCount(1);
    await expect(tour.locator(".tour-face svg")).toBeInViewport({
      ratio: 0.98,
    });
    await expect(page.locator(selector).first()).toBeVisible();
    await expect
      .poll(
        () =>
          page.evaluate((query) => {
            const mark = document
              .querySelector(".tour-mark")
              ?.getBoundingClientRect();
            const panel = document
              .querySelector(".tour-dialog")
              ?.getBoundingClientRect();
            const target = document
              .querySelector(query)
              ?.getBoundingClientRect();
            return !!(
              mark &&
              target &&
              panel &&
              (mark.bottom <= panel.top || panel.bottom <= mark.top) &&
              mark.left <= target.left + 1 &&
              mark.right >= target.right - 1 &&
              mark.top <= target.top + 1 &&
              mark.bottom >= target.bottom - 1
            );
          }, selector),
        { message: selector },
      )
      .toBe(true);
    const target = page.locator(selector).first();
    if ([0, 3, 5, 7].includes(i)) {
      await target.click();
      continue;
    }
    if (i === 1) {
      await target.locator(".worn-item-choice").click();
      await expect(page.locator("#equipment-picker")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator("#equipment-picker")).toBeHidden();
    }
    if (i === 4) {
      await page.locator(".place-help").click();
      await expect(page.locator("#location-help")).toContainText("Реванш");
      await page.keyboard.press("Escape");
      await page.locator("#training-btn").click();
      await expect(page.locator(".visit-wallet")).toContainText("День 3");
    }
    if (i === 6) {
      await target.click();
      await expect(battle).toBeVisible();
      await expect(tour).toBeHidden();
      await battle.locator("#skip-battle").click();
      await battle.locator("#close-battle").click();
      await expect(tour.locator("#tutorial-progress")).toHaveText("7 / 13");
      await expect(page.locator(".visit-wallet")).toContainText("День 4");
    }
    if (i === 8) {
      const day = (await target.innerText()).match(/\d+/)?.[0];
      await target.click();
      await expect(target).toHaveText("Записан на день " + day);
      await page.reload();
      await expect(target).toHaveText("Записан на день " + day);
    }
    if (i === 9) await page.locator(".ranking-search input").fill("Торен");
    if (i === 10) {
      const toggle = target.locator("input");
      const checked = await toggle.isChecked();
      await toggle.click();
      await expect(toggle).toBeChecked({ checked: !checked });
    }
    if (i === 11) {
      await target.click();
      await expect(page.locator("#place-locked")).toBeVisible();
      await page.keyboard.press("Escape");
    }
    await tour.locator("#tutorial-next").click();
  }
  await expect(tour).toHaveCount(0);
  await expect(page.locator('.game-header [data-term="day"] + dd')).toHaveText(
    "4",
  );
  await expect(
    page.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Как играть", exact: true }).click();
  await expect(page.locator("#tutorial-layer")).toBeVisible();
  await page.locator("#tutorial-skip").click();
  await expect(page.locator("#tutorial-layer,#city-tour")).toHaveCount(0);
});

async function loadMap(page: Page, game: WorldGame) {
  await page.goto("./");
  await page.evaluate(({ key, save }) => localStorage.setItem(key, save), {
    key: SAVE_KEY,
    save: encodeWorldSaveStorage(JSON.stringify(game.save)),
  });
  await page.goto("./#/map");
  await page.reload();
}

test("Daily duels: other fighters can pass the hero during a training day", async ({
  page,
}, info) => {
  const game = WorldGame.create("Роланд", "Knight", 42);
  const s = game.save;
  s.lastSimulatedAt = Date.now();
  s.tutorialCompleted = true;
  // Start one point ahead so today's NPC bouts change our place even at rest.
  for (const fighter of [s.hero, ...s.enemies]) {
    const row = ledger(fighter);
    row.score = row.peak = fighter === s.hero ? 241 : 240;
  }
  await loadMap(page, game);
  await page.locator('.realm-pin[data-place="daily-actions-section"]').click();
  await page.locator('.poi[aria-label="Тренировка"]').click();
  await page.getByRole("button", { name: "Пропустить день" }).click();
  const reel = page.locator(".rank-reel[data-duels]");
  await expect(reel).toBeVisible({ timeout: 15000 });
  await expect(reel.locator("header")).toContainText(
    "Дуэльная лига · День 2 · с #1",
  );
  await expect(reel.locator("strong b")).toHaveText("Роланд");
  await expect(reel.locator("strong em")).toHaveText(/▼ [1-9]/);
  const delta = Number((await reel.locator("strong em").innerText()).slice(2));
  await expect(reel.locator("strong span")).toHaveText("#" + (1 + delta));
  await expect(page.locator(".rank-reel")).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("duels.png"), scale: "css" });
});

for (let stage = 1; stage < ARENAS.length; stage++) {
  test(
    "Arena guide: interactive stops for " + ARENAS[stage].name,
    async ({ page }, info) => {
      const game = WorldGame.create("Путник", "Knight", Date.now());
      const s = game.save;
      s.tutorialCompleted = true;
      s.hero.highestArena = stage;
      s.hero.level = 30;
      s.hero.arenaWins = ARENAS.map((a, i) =>
        i < stage ? a.winsToAdvance : 0,
      );
      s.story = { stage: stage - 1, line: 0, royal: false };
      s.seenContextualTutorialIds = ["world", "adaptation"];
      game.consumeFeatureUnlocks();
      await loadMap(page, game);
      const story = page.locator("#story-scene");
      await expect(story).toBeVisible();
      const guide = await story
        .locator(".story-letter header strong")
        .innerText();
      await story.locator(".story-next").click();
      await expect(story.locator(".story-cast")).toHaveAttribute("data-speaker", "hero");
      await story.locator(".story-next").click();
      await story.locator(".story-next").click();
      const tour = page.locator("#city-tour");
      const steps = arenaRoute(game, stage);
      const mapLayout = () => page.evaluate(() =>
        [".main-nav", ".realm-map", ".realm-pin"].map((selector) => {
          const { x, y, width, height } = document.querySelector(selector)!.getBoundingClientRect();
          return [x + scrollX, y + scrollY, width, height].map(Math.round);
        }),
      );
      await expect(tour.locator(".tour-mark")).toBeVisible();
      const duringTour = await mapLayout();
      for (const [index, stop] of steps.entries()) {
        await expect(tour.locator("#tutorial-progress")).toHaveText(
          index + 1 + " / " + steps.length,
        );
        await expect(tour.locator("header strong")).toHaveText(guide);
        const target = page.locator(stop.target).first();
        await expect(target, stop.title).toBeVisible();
        await expect
          .poll(
            async () => {
              const rect = await target.boundingBox();
              const mark = await tour
                .locator(".tour-mark")
                .boundingBox({ timeout: 2000 });
              const panel = await tour.locator(".tour-dialog").boundingBox();
              return !!(
                mark &&
                rect &&
                panel &&
                (mark.y + mark.height <= panel.y || panel.y + panel.height <= mark.y) &&
                mark.x <= rect.x + 1 &&
                mark.x + mark.width >= rect.x + rect.width - 1 &&
                mark.y <= rect.y + 1 &&
                mark.y + mark.height >= rect.y + rect.height - 1
              );
            },
            { message: stop.title + " · " + stop.target, timeout: 4500 },
          )
          .toBe(true);
        if (index === 1) {
          await page.screenshot({
            path: info.outputPath("guide.png"),
            scale: "css",
            animations: "disabled",
          });
          if (stage === 1) {
            await page.reload();
            await expect(tour.locator("#tutorial-progress")).toHaveText(
              "2 / " + steps.length,
            );
          }
          if (stage === 2) {
            await target.click();
            await expect(
              page.locator('.conversation[data-action="contracts"]'),
            ).toBeVisible();
            await expect(tour.locator(".tour-mark")).toHaveCount(0);
            await page
              .getByRole("button", { name: "Закрыть разговор" })
              .click();
            await expect(tour.locator(".tour-mark")).toBeVisible();
          }
        }
        if (
          stop.target.startsWith(".realm-pin") &&
          (index === 0 || info.project.name === "desktop")
        ) {
          await target.click();
          continue;
        }
        if (index === steps.length - 1) {
          await expect(
            page.locator(".notice-register .activity-card"),
          ).toHaveAttribute("data-activity-id", ARENAS[stage].id);
          if (stage === 1) {
            await target.click();
            await expect(target).toContainText("Записан");
          }
        }
        await tour.locator("#tutorial-next").click();
      }
      await expect(page.locator(".realm-map")).toBeVisible();
      await expect(tour).toHaveCount(0);
      await expect.poll(mapLayout).toEqual(duringTour);
    },
  );
}

test("recognition in the second era ends on the map without a compulsory tournament", async ({
  page,
}) => {
  const game = WorldGame.create("Ивар", "Knight", Date.now());
  game.save.legacy.cycle = 2;
  startChapter(game, "recognition");
  await page.goto("./");
  await page.evaluate(({ key, save }) => localStorage.setItem(key, save), {
    key: SAVE_KEY,
    save: encodeWorldSaveStorage(JSON.stringify(game.save)),
  });
  await page.goto("./#/map");
  await page.reload();
  const story = page.locator("#story-scene");
  await expect(story).toContainText("Эпоха 2");
  await story.locator(".story-next").click();
  await expect(story).toContainText("лицо");
  await story.locator(".story-next").click();
  await expect(story).toContainText("Ты и без меня всё знаешь");
  await story.locator(".story-next").click();
  await expect(
    page.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await expect(
    page.locator("#story-scene,#city-tour,#battle-overlay,#tutorial-layer"),
  ).toHaveCount(0);
});

test("settings persist, dark screens remain readable and autostart can be paused", async ({
  page,
}) => {
  test.setTimeout(120000);
  await createHero(page);
  const navigation = page.getByRole("navigation", { name: "Разделы игры" });
  await navigation
    .getByRole("button", { name: "Настройки", exact: true })
    .click();
  await page
    .getByRole("combobox", { name: "Тема", exact: true })
    .selectOption("dark");
  const lightGraphics = page.getByRole("checkbox", {
    name: "Облегчённая графика",
  });
  await lightGraphics.check();
  await page.getByRole("checkbox", { name: "Меньше анимаций" }).check();
  await page
    .getByRole("checkbox", { name: "Начинать бой автоматически" })
    .check();
  await page
    .getByRole("combobox", { name: "Скорость боя", exact: true })
    .selectOption("900");
  await noOverflow(page);
  await accessible(page);
  await page.reload();
  await expect(
    page.getByRole("combobox", { name: "Тема", exact: true }),
  ).toHaveValue("dark");
  await expect(lightGraphics).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-graphics", "light");
  await expect(
    page.getByRole("checkbox", { name: "Начинать бой автоматически" }),
  ).toBeChecked();
  await page.locator(".header-save-menu > summary").click();
  const saveMenu = page.locator(".header-save-popover");
  await expect(
    saveMenu.getByRole("button", { name: "Скачать сохранение" }),
  ).toBeVisible();
  await expect(
    saveMenu.getByRole("button", { name: "Загрузить из файла" }),
  ).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  await page.locator(".header-save-menu > summary").click();
  await importProgressedCampaign(page, 5, true);
  for (const name of [
    "Герой",
    "Снаряжение",
    "Навыки",
    "Коллекции",
    "Топы",
    "Мир",
    "Реликвии",
    "Карта",
  ]) {
    await navigation
      .getByRole("button", { name: new RegExp(`^${name}(?:\\s*\\d+)?$`) })
      .click();
    if (name === "Мир") {
      await expect(page.locator("#tutorial-progress")).toHaveText("1 / 7");
      await page
        .getByRole("button", { name: "Пропустить", exact: true })
        .click();
    }
    if (name === "Герой") await changeEquipmentFromHero(page);
    await noOverflow(page);
    await accessible(page);
  }
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Дуэли", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Начать дуэль", exact: true })
    .first()
    .click();
  const battle = page.locator("#battle-overlay");
  await battle.getByRole("button", { name: "Пауза", exact: true }).click();
  await battle
    .getByRole("combobox", { name: "Скорость боя" })
    .selectOption("160");
  await expect(
    battle.getByText("Бой на паузе").or(battle.getByText("Готовы к бою?")),
  ).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  await battle.getByRole("button", { name: "Настройки боя" }).click();
  const settings = page.getByRole("dialog", { name: "Настройки", exact: true });
  await expect(
    settings.getByRole("combobox", { name: "Скорость боя" }),
  ).toHaveValue("160");
  await settings
    .getByRole("combobox", { name: "Скорость боя" })
    .selectOption("900");
  await settings
    .getByRole("checkbox", { name: "Начинать бой автоматически" })
    .uncheck();
  await accessible(page);
  await settings.getByRole("button", { name: "Вернуться к бою" }).click();
  await expect(
    battle.getByRole("combobox", { name: "Скорость боя" }),
  ).toHaveValue("900");
  await battle.getByRole("button", { name: "Пропустить бой" }).click();
  await expect(battle.locator(".battle-result")).toBeVisible();
  await accessible(page);
  await battle.getByRole("button", { name: "Продолжить игру" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Меню героя" }).click();
  await navigation
    .getByRole("button", { name: "Настройки", exact: true })
    .click();
  await page.getByRole("button", { name: "Повторить обучение" }).click();
  await accessible(page);
});

test("a faction contract links to the training yard and tracks progress there", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.level = 20;
    game.save.activeContract = {
      id: "contract-wardens-1-0",
      title: "День дисциплины",
      description: "Провести две тренировки.",
      factionId: "wardens",
      objective: "training",
      target: 2,
      progress: 0,
      rewardGold: 450,
      rewardExperience: 70,
      rewardReputation: 5,
      createdDay: 1,
      expiresDay: 10,
      approach: "honor",
    };
  });
  await page.goto("./#/contracts");
  await page
    .locator(".conversation")
    .getByRole("button", { name: "Перейти · Тренировка" })
    .click();
  const trail = page.locator(".contract-trail");
  await expect(trail).toContainText("0/2");
  await page.locator(".training-yard #training-btn").click();
  await expect(trail).toContainText("1/2");
  await trail.click();
  await expect(page.locator("#active-contract")).toContainText("1 / 2");
  await noOverflow(page);
});

test("cancelling a new campaign preserves the hero in the main menu", async ({
  page,
}) => {
  await createHero(page);
  await page.goto("./#/settings");
  await page
    .getByRole("region", { name: "Летопись", exact: true })
    .getByRole("button", { name: "Начать новую игру" })
    .click();
  await answerName(page, "Новичок");
  await page.getByRole("button", { name: "Главное меню" }).click();
  const resume = page.getByRole("button", { name: "Продолжить игру" });
  await expect(resume).toBeEnabled();
  await page.getByRole("button", { name: "Начать новую игру" }).click();
  await answerName(page, "Новый герой");
  const confirm = page.waitForEvent("dialog");
  const starting = page.getByRole("button", { name: "Начать путь" }).click();
  const prompt = await confirm;
  expect(prompt.message()).toContain("Заменить текущую летопись");
  await prompt.dismiss();
  await starting;
  await page.getByRole("button", { name: "Главное меню" }).click();
  await resume.click();
  await expect(
    page.getByText("Проверка браузера", { exact: true }).first(),
  ).toBeVisible();
});

test("direct character creation and class selection works with the keyboard", async ({
  page,
}, testInfo) => {
  await page.goto("./");
  await expect(
    page.getByRole("button", { name: "Продолжить игру" }),
  ).toBeDisabled();
  await accessible(page);
  await page.screenshot({ path: testInfo.outputPath("title.png") });
  await page.getByRole("button", { name: "Настройки" }).click();
  await page.getByLabel("Меньше анимаций").check();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Начать новую игру" }).click();
  await answerName(page, "Новичок");
  await expect(page.getByText("Выберите режим")).toHaveCount(0);
  const radios = page.getByRole("radio");
  await expect(radios).toHaveCount(6);
  await expect(page.locator(".class-copy")).toHaveCount(6);
  await expect(page.locator(".class-dossier .class-art")).toHaveAttribute(
    "data-portrait",
    "Knight",
  );
  await expect(page.getByText("Предыстория", { exact: true })).toHaveCount(0);
  await radios.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(radios.nth(1)).toBeFocused();
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowLeft");
  await expect(radios.last()).toBeFocused();
  await expect(page.locator(".class-dossier .class-art")).toHaveAttribute(
    "data-portrait",
    "Swordsman",
  );
  await page.screenshot({
    path: testInfo.outputPath("creation.png"),
    fullPage: true,
    animations: "disabled",
  });
  await expect(page.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Главное меню" }),
  ).toBeFocused();
  await noOverflow(page);
  await accessible(page);
});

test("hero, battle, saved reload and touch-readable tournament rules", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await createHero(page);
  await noOverflow(page);
  await accessible(page);
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Дуэли", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Начать дуэль", exact: true })
    .first()
    .click();
  const battle = page.locator("#battle-overlay");
  await expect(battle).toBeVisible();
  await battle
    .getByRole("button", { name: "Пропустить бой", exact: true })
    .click();
  await battle
    .getByRole("button", { name: /Завершить|Продолжить|Закрыть/, exact: false })
    .last()
    .click();
  await expect(battle).toBeHidden();
  const worldDay = page
    .getByText("День мира", { exact: true })
    .locator("..")
    .getByRole("definition");
  await expect(page.locator(".visit-wallet")).toContainText("День 2");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await expect(
    page.getByText("Проверка браузера", { exact: true }).first(),
  ).toBeVisible();
  await expect(worldDay).toHaveText("2");
  const directions = page.getByRole("navigation", {
    name: "Быстрый доступ к активностям",
  });
  await directions.getByRole("button", { name: /^Турниры/ }).click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Турниры", exact: true })
    .click();
  const rules = page.getByRole("button", {
    name: "Условия турнира «Кубок Нижнего города»",
  });
  await rules.click();
  const dialog = page.getByRole("dialog", {
    name: "Условия: Кубок Нижнего города",
  });
  await expect(
    dialog.getByRole("heading", { name: /Ареной управляет/ }),
  ).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  await dialog.getByRole("button", { name: "Понятно" }).click();
  await expect(rules).toBeFocused();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Разделы игры" });
  await importProgressedCampaign(page, 5, true);
  for (const [name, heading] of [
    ["Герой", "Ваш герой"],
    ["Снаряжение", "Инвентарь"],
    ["Топы", "Сотня лучших бойцов"],
    ["Мир", "Обзор мира"],
  ]) {
    await navigation
      .getByRole("button", { name: new RegExp(`^${name}(?: \\d+)?$`) })
      .click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    if (name === "Мир") {
      await expect(page.locator("#tutorial-progress")).toHaveText("1 / 7");
      await page
        .getByRole("button", { name: "Пропустить", exact: true })
        .click();
    }
    if (name === "Герой") await changeEquipmentFromHero(page);
    await noOverflow(page);
    await accessible(page);
  }
  expect(errors).toEqual([]);
});

test("battle preparation, pause and reload preserve the fight until the player continues", async ({
  page,
}, testInfo) => {
  await createHero(page);
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Дуэли", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Начать дуэль", exact: true })
    .first()
    .click();
  const battle = page.locator("#battle-overlay");
  await expect(
    battle.getByRole("heading", { name: "Оцените соперника" }),
  ).toBeVisible();
  await expect(
    battle.getByRole("table", { name: "Характеристики участников" }),
  ).toBeVisible();
  await expect(battle.getByText("ХОД 0", { exact: true })).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  await expect(battle.getByText("ХОД 0", { exact: true })).toBeVisible();
  const frame = page.locator(".react-battle-dialog .react-modal-paper");
  const before = await frame.boundingBox();
  const combatants = await battle
    .locator(".combatant")
    .evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().height),
    );
  expect(combatants[0]).toBe(combatants[1]);
  await expect(
    battle.locator(".arena-scene .character-illustration"),
  ).toHaveCount(2);
  await expect(battle.locator(".arena-scene .hero-figure")).toHaveCount(2);
  const world = page.locator(".campaign-layout");
  await expect(world).toHaveCSS("content-visibility", "hidden");
  expect(
    await world.evaluate((layout) =>
      layout
        .getAnimations({ subtree: true })
        .some((a) => a.playState === "running"),
    ),
  ).toBe(false);
  await expect(battle.locator(".arena-scene .forearm")).toHaveCount(4);
  await expect(battle.locator(".arena-scene .floating-gear")).toHaveCount(0);
  await expect(
    battle.locator(".arena-side.left .hand-prop").first(),
  ).toBeVisible();
  expect(before!.width).toBeCloseTo(page.viewportSize()!.width, 0);
  expect(before!.height).toBeCloseTo(page.viewportSize()!.height, 0);
  await expect(battle.locator("#battle-skills")).toBeInViewport();
  const skill = battle.locator("#battle-skills .skill-anchor").first();
  if (page.viewportSize()!.width < 500) await skill.tap();
  else await skill.hover();
  const hint = page.getByRole("tooltip");
  await expect(hint).toBeInViewport();
  await expect(hint).toContainText("Обычная атака");
  await page.keyboard.press("Escape");
  await expect(hint).toHaveCount(0);
  await expect(battle.locator("#skip-battle")).toBeInViewport();
  await page.screenshot({ path: testInfo.outputPath("battle.png") });
  await battle.getByRole("button", { name: "Настройки боя" }).click();
  const settings = page.getByRole("dialog", { name: "Настройки", exact: true });
  await settings
    .getByRole("combobox", { name: "Скорость боя" })
    .selectOption("900");
  await settings.getByRole("button", { name: "Вернуться к бою" }).click();
  await battle.getByRole("button", { name: "Начать бой", exact: true }).click();
  await expect(battle.getByText("ХОД 1", { exact: true })).toBeVisible();
  await battle.getByRole("button", { name: "Пауза", exact: true }).click();
  await expect(
    battle.locator(".arena-actor:is(.strike,.heal,.prepare,.spell,.shot)"),
  ).toHaveCount(1);
  await battle.getByRole("button", { name: "Журнал", exact: true }).click();
  await expect(
    battle.getByRole("heading", { name: "Журнал боя" }),
  ).toBeInViewport();
  await noOverflow(page);
  await page.keyboard.press("Escape");
  await expect(
    battle.getByRole("button", { name: "Продолжить бой", exact: true }),
  ).toBeEnabled();
  const progress = await battle.locator(".battle-action > span").innerText();
  const readMeters = () =>
    battle
      .getByRole("progressbar")
      .evaluateAll((elements) =>
        elements.map((element) => [
          element.getAttribute("aria-label"),
          element.getAttribute("aria-valuenow"),
        ]),
      );
  const health = await readMeters();
  await page.reload();
  await expect(
    battle.getByRole("button", { name: "Продолжить бой", exact: true }),
  ).toBeVisible();
  await expect(battle.locator(".battle-action > span")).toHaveText(progress);
  expect(await readMeters()).toEqual(health);
  await expect(battle.locator(".arena-actor.idle")).toHaveCount(2);
  await battle
    .getByRole("button", { name: "Пропустить бой", exact: true })
    .click();
  await expect(battle.locator(".battle-reward-strip")).toBeVisible();
  await battle.locator(".battle-analysis summary").click();
  await expect(battle.locator(".duel-ledger article")).toHaveCount(2);
  await expect(battle.locator(".duel-ledger dl i > i")).toHaveCount(6);
  await expect(battle.locator(".duel-ledger header").first()).toBeInViewport();
  await page.screenshot({
    path: testInfo.outputPath("analysis.png"),
    scale: "css",
  });
  await noOverflow(page);
  await accessible(page);
  const after = await frame.boundingBox();
  expect(after!.width).toBeCloseTo(before!.width, 0);
  expect(after!.height).toBeCloseTo(before!.height, 0);
  expect(after!.y).toBeCloseTo(before!.y, 0);
  await battle
    .getByRole("button", { name: "Продолжить игру", exact: true })
    .click();
  await expect(battle).toBeHidden();
  await expect(
    page.locator("#battle-overlay, .arena-scene .arena-actor"),
  ).toHaveCount(0);
  await expect(world).toHaveCSS("content-visibility", "visible");
  await page.getByRole("button", { name: "Меню героя" }).click();
  const day = page
    .getByText("День мира", { exact: true })
    .locator("..")
    .getByRole("definition");
  await expect(day).toHaveText("2");
  await page.reload();
  await page.getByRole("button", { name: "Меню героя" }).click();
  await expect(day).toHaveText("2");
});

test("inventory fitting and ranking search preserve the original hero", async ({
  page,
}, testInfo) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true);
  await page.goto("./#/arsenal");
  const inventory = page.locator("#inventory-grid .item-card");
  await expect(inventory.nth(6)).toBeVisible();
  const bounds = () =>
    inventory.evaluateAll((cards) =>
      cards.map((el) => [el.clientWidth, el.clientHeight]),
    );
  const before = await bounds();
  for (const [width, height] of before) {
    expect(height).toBe(before[0][1]);
    expect(Math.abs(width - before[0][0])).toBeLessThanOrEqual(1);
  }
  await inventory.first().locator(".open-pocket").click();
  await expect(page.locator("#pocket-details")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#pocket-details")).toBeHidden();
  expect(await bounds()).toEqual(before);
  const search = page.getByRole("searchbox", {
    name: "Поиск по названию предмета",
  });
  await search.fill("несуществующий предмет");
  await expect(inventory).toHaveCount(0);
  await page
    .locator(".inventory-filter-stack")
    .getByRole("button", { name: "Сбросить" })
    .click();
  const equipped = page.locator("#inventory-grid .item-card.equipped");
  await expect(equipped).toHaveCount(6);
  const compare = page
    .locator("#inventory-grid .item-card:not(.equipped)")
    .first()
    .getByRole("button", { name: "Сравнить" });
  await compare.click();
  await expect(page.locator(".try-on .fit-model .hero-figure")).toHaveCount(2);
  await noOverflow(page);
  await accessible(page);
  await page.screenshot({
    path: testInfo.outputPath("try-on.png"),
    animations: "disabled",
  });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("region", { name: "Примерка и сравнение характеристик" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(compare).toBeFocused();
  await expect(page.locator(".try-on")).toHaveCount(0);
  await expect(equipped).toHaveCount(6);
  await page.goto("./#/leaders");
  const row = page.locator("#leader-table .is-hero");
  const rank = await row.locator(".rank-place").innerText();
  await page
    .getByRole("searchbox", { name: "Поиск по рейтингу" })
    .fill("Чемпион браузера");
  await expect(page.locator("#leader-table tr")).toHaveCount(1);
  await expect(row.locator(".rank-place")).toHaveText(rank);
  await page.getByRole("button", { name: "Моё место" }).click();
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
});

test("rival advice links the matchup, stat sources and a reforge preview", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    const { hero, eliteLeagueMemberIds } = game.save;
    eliteLeagueMemberIds[1] = hero.id;
    const rival = game.currentLegendTarget()!;
    rival.heroMemory = {
      ...createEnemyStyleMemory(game.save.worldDay),
      familiarity: 95,
      countermeasureIds: ["critical-guard"],
    };
    hero.rivalries[rival.id] = {
      enemyId: rival.id,
      name: rival.name,
      classId: rival.classId,
      wins: 1,
      losses: 3,
      consecutiveLosses: 3,
      killed: false,
      lastMetDay: game.save.worldDay,
    };
    for (const piece of hero.inventory) {
      if (hero.equipped[piece.slot] !== piece.id) continue;
      piece.stats = { crit: 20 };
      delete piece.affix;
      piece.relicProperties = [];
    }
  });
  await page.locator('.realm-pin[data-place="endgame-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Вызовы", exact: true })
    .click();
  const advice = page.locator("#endgame-route .fight-advice").first();
  await expect(advice.locator("table")).toBeVisible();
  await expect(advice).toContainText("Поражений подряд 3");
  await expect(advice).toContainText("снижает шанс крита");
  await noOverflow(page);
  await advice.getByRole("button", { name: "Характеристики" }).click();
  const stats = page.locator("#visual-stats .combat-stats");
  await stats.locator("summary").filter({ hasText: "Крит." }).click();
  await expect(
    stats.locator("details[open] dd").filter({ hasText: "+120" }),
  ).toBeVisible();
  await stats.getByRole("button", { name: "Открыть кузницу" }).click();
  await page.locator(".reforge-control summary").click();
  await page.locator(".reforge-control select").last().selectOption("health");
  await expect(page.locator(".reforge-preview")).toContainText("60%");
  await expect(page.locator("#forge-marks")).toContainText("20 печатей");
  await noOverflow(page);
  await accessible(page);
});

test("epoch hints, podium and a banner contest survive navigation and battle reload", async ({
  page,
}, testInfo) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true);
  await page.locator('.realm-pin[data-place="endgame-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Эпоха", exact: true })
    .click();
  await page.getByText("Условия эпохи", { exact: true }).click();
  await expect(page.locator(".epoch-notes")).toContainText(
    "последней обычной арены",
  );
  const row = page.locator('[data-requirement="legend-defense"]');
  if (testInfo.project.name === "mobile") await row.click();
  else await row.hover();
  await expect(page.locator(".epoch-notes")).toContainText("пятёрку элиты");
  await noOverflow(page);
  await accessible(page);
  await page.locator("#new-chronicle-back").click();
  await page.goto("./#/hero");
  await page.locator("#class-change-panel button").click();
  await page.locator("#hero-class-choice").selectOption("Monk");
  await expect(
    page.locator('.class-stand[data-class="Monk"] .hero-figure'),
  ).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  await page
    .locator("#class-change-layer")
    .getByRole("button", { name: "Отмена" })
    .click();
  await page.goto("./#/leaders");
  await page.locator('.rank-podium [data-rank="1"]').click();
  await expect(page.locator("#leader-table tr").first()).toBeFocused();
  await page.goto("./#/contracts");
  await page
    .getByRole("button", { name: "Битва за знамя", exact: true })
    .click();
  const brief = page.locator("#banner-contest");
  await brief.locator("select").selectOption(ARENAS[0].id);
  await brief.locator('[role="group"] button').nth(1).click();
  await expect(brief.locator(".standard-fighter")).toHaveCount(2);
  await noOverflow(page);
  await accessible(page);
  await brief.locator(".react-modal-footer button").click();
  await expect(
    page.locator('.field-banner.west[data-banner="free-company"]'),
  ).toHaveCount(1);
  await page.reload();
  await expect(page.locator("#battle-overlay")).toContainText("Битва за знамя");
  await page.locator("#skip-battle").click();
  await expect(page.locator("#close-battle")).toBeVisible();
  await expect(page.locator("#close-battle")).toHaveText("Продолжить игру");
  await expect(page.locator(".flag-outcome")).toContainText("+6 влияния");
  await expect(page.locator('[data-pose="winner"]')).toBeInViewport();
  await expect(page.locator('[data-pose="kneeling"]')).toBeInViewport();
  await noOverflow(page);
  await page.locator("#close-battle").click();
  await expect(brief).toHaveCount(0);
});

test("campaign navigation expands by arena without nemesis content", async ({
  page,
}, testInfo) => {
  await createHero(page);
  const navigation = page.getByRole("navigation", { name: "Разделы игры" });
  await expect(page.locator(".nav-primary button")).toHaveText([
    /Карта/,
    /Герой/,
    /Топы/,
    /Настройки/,
  ]);
  await checkMap(page);
  await expect(page.locator(".realm-pin.sealed")).toHaveCount(9);
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Дуэли", exact: true })
    .click();
  await expect(page.locator(".duel-route .activity-card")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  await page.goto("./#/shop");
  await expect(
    page.getByRole("heading", { name: "Карта окрестностей" }),
  ).toBeVisible();
  await noOverflow(page);
  await accessible(page);
  await page.screenshot({
    path: testInfo.outputPath("campaign-opening.png"),
    fullPage: true,
  });
  for (const [stage, present, absent] of [
    [1, ["Снаряжение", "Топы"], ["Мир", "Лавка"]],
    [2, ["Мир", "Топы"], ["Лавка"]],
    [3, ["Топы"], []],
  ] as const) {
    await importProgressedCampaign(page, stage);
    for (const name of present)
      await expect(
        navigation.getByRole("button", { name, exact: true }),
      ).toBeVisible();
    for (const name of absent)
      await expect(
        navigation.getByRole("button", { name, exact: true }),
      ).toHaveCount(0);
    await navigation
      .getByRole("button", { name: "Снаряжение", exact: true })
      .click();
    await expect(
      navigation.getByRole("button", { name: "Кузница", exact: true }),
    ).toBeVisible();
    await expect(
      navigation.getByRole("button", { name: "Наследие", exact: true }),
    ).toHaveCount(stage >= 2 ? 1 : 0);
    await expect(page.locator(".item-card").first()).toBeVisible();
    await noOverflow(page);
    await accessible(page);
  }
  await navigation.getByRole("button", { name: "Герой", exact: true }).click();
  await expect(page.locator(".hero-background")).toHaveCount(0);
  await expect(page.getByText(/заклятый|заклятым|заклятого/i)).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".hero-background")).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath("campaign-progress.png"),
    fullPage: true,
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`all campaign screens remain usable in ${theme} theme`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(150000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await createHero(page);
    await importProgressedCampaign(page, 5, false, true);
    while (
      await page
        .getByRole("button", { name: "Закрыть уведомление", exact: true })
        .count()
    ) {
      await page
        .getByRole("button", { name: "Закрыть уведомление", exact: true })
        .first()
        .click();
    }
    await page.goto("./#/settings");
    await page.getByLabel("Тема", { exact: true }).selectOption(theme);
    await page
      .getByRole("link", { name: "К содержимому", exact: true })
      .focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#\/settings$/);
    await expect(page.locator("#main-content")).toBeFocused();
    for (const route of [
      "map",
      "hero",
      "career",
      "class-change",
      "arsenal",
      "skills",
      "forge",
      "legacy",
      "collections",
      "shop",
      "leaders",
      "elite",
      "chronicle",
      "fighters",
      "relics",
      "contracts",
      "history",
      "settings",
    ]) {
      await test.step(route, async () => {
        await page.goto(`./#/${route}`);
        await expect(page.locator(".game-shell h1")).toBeVisible();
        await expect(page.locator(".page.active")).toHaveCount(1);
        await noOverflow(page);
        await accessible(page, true);
        await page.screenshot({
          path: testInfo.outputPath(`${route}-${theme}.png`),
          fullPage: true,
        });
        if (route === "arsenal" && testInfo.project.name === "mobile") {
          await page
            .getByRole("button", { name: "Надетое снаряжение и автоподбор ↓" })
            .click();
          await expect(
            page.getByRole("heading", { name: "Надето", exact: true }),
          ).toBeInViewport();
          await page
            .getByRole("button", { name: "↑ Вернуться к предметам" })
            .click();
          await expect(
            page.getByRole("heading", { name: "Предметы", exact: true }),
          ).toBeInViewport();
        }
      });
    }
    expect(errors).toEqual([]);
  });
}

test("the skill book keeps its frame and scrolls inside the pages", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true);
  await page.goto("./#/skills");
  const panel = page.locator("#page-skills");
  const book = panel.locator(".grimoire");
  await expect(book).toBeVisible();
  await panel.evaluate(async (frame) => {
    await document.fonts.ready;
    await Promise.all(frame.getAnimations().map((a) => a.finished));
  });
  const original = page.viewportSize()!;
  for (const size of [
    original,
    original.width < 500
      ? { width: 320, height: 568 }
      : { width: 812, height: 375 },
  ]) {
    await page.setViewportSize(size);
    await expect(panel).toBeInViewport({ ratio: 1 });
    const bounds = await panel.boundingBox();
    const cover = await book.boundingBox();
    const tabs = panel.locator(".book-switch button");
    if (await tabs.last().isVisible()) await tabs.last().click();
    await expect(book.locator(".skill-node").first()).toBeInViewport();
    await book.locator(".bookmarks button").last().click();
    await expect(book.locator("#equipment-skill-book")).toBeVisible();
    await book.locator(".bookmarks button").first().click();
    await book.locator(".equipment-pagination button").last().click();
    await expect(book.locator(".skill-node").first()).toBeInViewport();
    await book.locator(".equipment-pagination button").first().click();
    if (await tabs.first().isVisible()) await tabs.first().click();
    await panel.locator(".skill-tactics").evaluate((leaf) => {
      leaf.scrollTop = leaf.scrollHeight;
    });
    expect(await panel.boundingBox()).toEqual(bounds);
    expect(await book.boundingBox()).toEqual(cover);
    expect(
      await page.evaluate(() => [
        scrollY,
        document.querySelector("#main-content")!.scrollTop,
      ]),
    ).toEqual([0, 0]);
    await panel.locator(".window-close").click({ trial: true });
  }
});

test("places open from the map, appearance persists across visits", async ({
  page,
}) => {
  await createHero(page, false, true);
  const original = page.viewportSize()!;
  await page.setViewportSize(
    original.width < 500
      ? { width: 320, height: 568 }
      : { width: 850, height: 400 },
  );
  await checkMap(page);
  await page.setViewportSize(original);
  await page.goto("./#/hero");
  await page.getByLabel("Скрыть шлем").check();
  await page.reload();
  await expect(page.getByLabel("Скрыть шлем")).toBeChecked();
  const mounts = page.locator("#paper-doll .weapon-mount");
  await expect(mounts).toHaveCount(2);
  await expect(page.locator("#paper-doll .floating-gear")).toHaveCount(0);
  await page.getByRole("button", { name: "Скрыть ножны" }).click();
  await expect(mounts).toHaveCount(0);
  await page.getByRole("button", { name: "Показать ножны" }).click();
  await expect(mounts).toHaveCount(2);
  const turntable = page.getByRole("group", { name: "Ракурс героя" });
  await expect(turntable.getByRole("button")).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Ходьба" })).toHaveCount(0);
  for (const [label, view, count] of [
    ["Повернуть влево", "diagonal", 2],
    ["Повернуть влево", "side", 1],
    ["Повернуть влево", "rearLeft", 2],
    ["Повернуть влево", "back", 2],
    ["Повернуть влево", "rearRight", 2],
    ["Повернуть влево", "right", 1],
    ["Повернуть влево", "quarterRight", 2],
    ["Повернуть влево", "front", 2],
    ["Повернуть вправо", "quarterRight", 2],
    ["Повернуть вправо", "right", 1],
    ["Повернуть вправо", "rearRight", 2],
    ["Повернуть вправо", "back", 2],
    ["Повернуть вправо", "rearLeft", 2],
    ["Повернуть вправо", "side", 1],
    ["Повернуть вправо", "diagonal", 2],
    ["Повернуть вправо", "front", 2],
    ["Повернуть влево", "diagonal", 2],
    ["Спереди", "front", 2],
  ] as const) {
    await turntable.getByRole("button", { name: label }).click();
    await expect(page.locator("#paper-doll")).toHaveAttribute(
      "data-facing",
      view,
    );
    await expect(mounts).toHaveCount(count);
  }
  await expect(page.locator("#paper-doll .hand-prop")).toHaveCount(0);
  const movement = await page.locator(".character-showcase").evaluate((scene) =>
    (
      [
        [".sprite-upper", 0.38],
        [".sprite-eyes", 0.97],
        [".yard-clouds", 0.5],
      ] as const
    ).map(([selector, progress]) => {
      const part = scene.querySelector(selector)!;
      const animation = part
        .getAnimations()
        .find((a) => a instanceof CSSAnimation);
      if (!animation?.effect || animation.playState !== "running") return false;
      const time = animation.currentTime;
      animation.currentTime = 0;
      const initial = getComputedStyle(part).transform;
      animation.currentTime =
        Number(animation.effect.getComputedTiming().duration) * progress;
      const changed = initial !== getComputedStyle(part).transform;
      animation.currentTime = time;
      return changed;
    }),
  );
  expect(movement).toEqual([true, true, true]);
  const tapOutside = async () => {
    const y = Math.floor(original.height / 2);
    if (original.width < 500) await page.touchscreen.tap(5, y);
    else await page.mouse.click(5, y);
  };
  await page.locator(".worn-item-choice").first().click();
  await expect(page.locator("#equipment-picker")).toBeVisible();
  await tapOutside();
  await expect(page.locator("#equipment-picker")).toBeHidden();
  await expect(page.locator("#page-hero")).toBeVisible();
  for (const [name, value] of [
    ["Причёска", "3"],
    ["Борода", "4"],
    ["Цвет волос", "2"],
    ["Цвет глаз", "3"],
  ]) {
    await expect(page.getByRole("combobox", { name, exact: true })).toHaveValue(
      value,
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#paper-doll .sprite-upper")).toHaveCSS(
    "transform",
    "none",
  );
  await page.locator(".window-close").click();
  await expect(page.locator(".realm-map")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page
    .getByRole("button", { name: "Открыть рейтинг", exact: true })
    .click();
  await expect(page.locator("#page-leaders")).toBeVisible();
  await page.locator("#page-leaders .page-heading").click();
  await expect(page.locator("#page-leaders")).toBeVisible();
  await tapOutside();
  await expect(page.locator(".realm-map")).toBeVisible();
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  await expect(page.locator(".location-scene")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".realm-map")).toBeVisible();
  await importProgressedCampaign(page, 5, false, true);
  await page.goto("./#/map");
  await checkMap(page);
  const points = page.locator(".realm-pin");
  await expect(page.locator(".realm-pin.sealed")).toHaveCount(0);
  for (let i = 0; i < 12; i++) {
    await points.nth(i).click();
    await expect(page.locator(".location-scene")).toBeVisible();
    await noOverflow(page);
    await expect(page.locator(".traveller .hero-figure")).toHaveCount(1);
    await expect(page.locator(".visit .hand-prop")).toHaveCount(0);
    await expect(page.locator(".poi").first()).toBeVisible();
    await page.getByRole("button", { name: "На карту", exact: true }).click();
    await expect(points).toHaveCount(12);
  }
});

test("walk through the tavern, a school and the training yard", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    for (const f of game.save.enemies.slice(0, 4)) {
      f.goal = "wealth";
      f.factionId = "wardens";
      f.lastActivity = undefined;
    }
  });
  const pin = async (id: string) => {
    await page.locator('.realm-pin[data-place="' + id + '"]').click();
    await expect(page.locator(".traveller .walker")).toBeVisible();
  };
  const home = async () =>
    page.getByRole("button", { name: "На карту", exact: true }).click();
  const talk = async (label: string) => {
    await page
      .locator(".street")
      .getByRole("button", { name: label, exact: true })
      .click();
    await expect(page.locator(".conversation")).toBeVisible();
  };
  for (const [id, prop, label] of [
    ["dungeons-section", "cave", "Войти"],
    ["tournaments-section", "standard", "Знамя"],
    ["bosses-section", "cave", "Вызов"],
    ["endgame-section", "crown", "Лига короны"],
    ["chronicle", "standards", "Фракции"],
    ["forge", "forge", "Кузнец"],
  ]) {
    await pin(id);
    await expect(page.locator('[data-prop="door"]')).toHaveCount(0);
    await expect(page.locator('[data-prop="' + prop + '"]')).toBeVisible();
    if (prop === "cave")
      await expect(page.locator(".rock-mouth")).toBeVisible();
    if (prop === "cave" || prop === "standard")
      await page
        .locator('[data-prop="' + prop + '"]')
        .click({ position: { x: 40, y: 65 } });
    else await talk(label);
    await expect(page.locator(".conversation")).toBeVisible();
    await page.keyboard.press("Escape");
    await home();
  }
  await pin("shop");
  await talk("Иона");
  await expect(page.locator("#shop-grid")).toBeVisible();
  await expect(page.locator(".conversation .location-scene")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await talk("Печати");
  await expect(page.locator(".shop-supply-buy").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await home();
  await pin("contracts");
  await page.locator(".place-help").click();
  await expect(page.locator("#location-help")).toContainText("Розыск");
  await page.keyboard.press("Escape");
  await expect(page.locator(".tap-guest").nth(4)).toBeVisible();
  await page.locator(".tap-guest").first().click();
  await page.locator(".conversation .place-help").click();
  await expect(page.locator("#location-help")).toContainText("Фракции");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Что ещё слышно?")).toBeVisible();
  await expect(page.locator(".dialogue .speaker")).toHaveCount(2);
  const guest = page.locator('.speaker[data-side="right"]');
  const reply = page.locator(".dialogue .talk-line");
  const panel = page.locator(".conversation");
  const dimensions = () =>
    panel.evaluate((node) => [node.offsetWidth, node.offsetHeight]);
  const frame = await dimensions();
  await page.getByText("Что привело тебя на арену?").click();
  await expect(page.getByText("Ещё один вопрос")).toBeVisible();
  await page.getByText("Как пробить твою защиту?").click();
  await expect(page.getByText("Как пробить твою защиту?")).toHaveCount(0);
  await page.getByText("Ещё один вопрос").click();
  await page.getByText("Что ещё слышно?").click();
  expect(await dimensions()).toEqual(frame);
  const words = await reply.innerText();
  await guest.click();
  const inspection = page.locator("#speaker-inspect");
  await expect(inspection.getByRole("dialog")).toBeVisible();
  await expect(inspection.locator(".speaker-rank")).toHaveText(
    /(Общий топ|Элита)#[1-9]/,
  );
  await expect(
    inspection.getByText("Снаряжение", { exact: true }),
  ).toBeVisible();
  await expect(inspection.locator(".speaker-record")).toContainText(
    "Поражения",
  );
  await expect(reply).toHaveText(words);
  await page.keyboard.press("Escape");
  await expect(inspection).toHaveCount(0);
  await expect(guest).toBeFocused();
  await expect(reply).toHaveText(words);
  const player = page.locator('.speaker[data-side="left"]');
  await player.click();
  await expect(inspection.locator(".speaker-rank")).toHaveText(
    /(Общий топ|Элита)#[1-9]/,
  );
  await inspection.getByText("← К разговору").click();
  await expect(player).toBeFocused();
  await guest.click();
  await page.mouse.click(5, 5);
  await expect(inspection).toHaveCount(0);
  await expect(reply).toHaveText(words);
  await expect(page.getByText("Что ещё слышно?")).toBeVisible();
  await page.keyboard.press("Escape");
  await talk("Доска");
  await expect(page.locator(".posted").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await talk("Слухи");
  await page.getByText("Что ещё слышно?").click();
  await page.keyboard.press("Escape");
  await talk("Розыск");
  await expect(page.locator(".posted").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await home();
  await pin("fighters");
  await page.locator('[data-prop="door"]').first().click();
  await expect(page.getByText("К дверям")).toBeVisible();
  await talk("Ученики");
  const pupils = page.locator(".pupil-roster button");
  await expect(pupils.nth(1)).toBeVisible();
  await pupils.nth(1).click();
  await expect(page.locator(".spar-target")).toBeVisible();
  await expect(page.locator(".conversation select")).toHaveCount(0);
  await page.getByRole("button", { name: /Все ученики/ }).click();
  await expect(pupils.nth(1)).toBeFocused();
  await page.keyboard.press("Escape");
  await page.locator('[data-prop="fighter"]').click();
  await expect(
    page.getByRole("button", { name: /Спарринг с наставником/ }),
  ).toBeVisible();
  await expect(page.getByText(/Вступить · бой/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByText("К дверям").click();
  await home();
  await pin("daily-actions-section");
  for (const activity of ["range", "strike"]) {
    const guest = page.locator('.tap-guest[data-activity="' + activity + '"]');
    await expect(guest.locator('[data-slot="weapon"] .drill-grip')).toHaveCount(
      1,
    );
    await expect(guest.locator(".near-hand")).not.toHaveCSS(
      "animation-name",
      "none",
    );
  }
  await page.mouse.move(1, 1);
  await expect(page.locator(".tap-guest.is-walking").first()).toBeVisible();
  await page.keyboard.down("ArrowLeft");
  await expect(
    page.locator(".traveller .walker.is-walking .lead-leg"),
  ).toHaveCSS("animation-name", "travel-step");
  await page.keyboard.up("ArrowLeft");
  await talk("Спарринг");
  await page.getByText("Спарринг · 1 день").click();
  await expect(
    page.getByRole("button", { name: "Пропустить бой", exact: true }),
  ).toBeVisible();
});

test("Faces of the Lower City: visits, memories and an appointment", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    const roster = game.save.enemies;
    roster.forEach((f, i) => {
      const friend = roster[(i + 1) % roster.length];
      for (let d = 0; d < 3; d++)
        recordNpcAlliance(game.save.npcLife!, f, friend, game.save.worldDay);
    });
  });
  await page.locator('.realm-pin[data-place="contracts"]').click();
  await page.locator(".tap-guest").first().click();
  await page.getByText("Поговорить по душам").click();
  await page.getByText("С кем ты здесь водишься?").click();
  await page.getByText("Подбодрить", { exact: true }).click();
  await page.getByText(/Обещать спарринг/).click();
  await expect(page.getByText(/Сдержать слово/)).toBeVisible();
  await page.locator('.speaker[data-side="right"]').click();
  const sheet = page.locator("#speaker-inspect");
  await expect(sheet.locator(".story-bond")).toContainText("+10");
  await sheet.locator(".story-memories summary").click();
  await expect(sheet).toContainText("Дал слово выйти на спарринг");
  await noOverflow(page);
  await expect(
    page.getByText("Летопись загружена", { exact: true }),
  ).toHaveCount(0);
  await sheet
    .locator(".fighter-story")
    .evaluate((node) => node.scrollIntoView({ block: "start" }));
  await page.screenshot({ path: info.outputPath("profile.png") });
  await sheet.locator(".story-contacts button").first().click();
  await expect(sheet.locator(".story-back").first()).toBeInViewport({
    ratio: 0.98,
  });
  await expect(sheet.locator(".story-pair div")).toHaveCount(2);
  await page.screenshot({ path: info.outputPath("friends.png") });
  await sheet.locator(".story-back").first().click();
  await expect(sheet.locator(".story-pair")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText(/Сдержать слово/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("conversation.png") });
  await page.getByText(/Сдержать слово/).click();
  await expect(page.locator("#skip-battle")).toBeVisible();
});

test("Faces of the Lower City: a fallen friend", async ({ page }, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    const [fallen, other, killer] = game.save.enemies;
    game.save.farewells = [
      {
        id: fallen.id,
        name: fallen.name,
        killer: killer.name,
        day: 1,
        role: "friend",
        byHero: false,
        witness: other.name,
        witnessId: other.id,
        memory: { day: 1, name: game.save.hero.name, kind: "kept" },
      },
    ];
  });
  const scene = page.locator("#farewell-scene");
  await expect(scene).toBeVisible();
  await noOverflow(page);
  await expect(scene.locator(".vigil-art .place-sprite")).toHaveCount(2);
  await expect(scene.locator(".vigil-flash [data-pose=fallen]")).toHaveCount(1);
  const bounds = await scene.getByRole("dialog").boundingBox();
  expect(bounds?.width).toBe(page.viewportSize()?.width);
  expect(bounds?.height).toBe(page.viewportSize()?.height);
  await page.screenshot({ path: info.outputPath("echo.png"), scale: "css" });
  await page.screenshot({
    path: info.outputPath("farewell.png"),
    animations: "disabled",
  });
  for (let i = 0; i < 3; i++) await scene.getByText("Дальше ▸").click();
  await scene.getByRole("button", { name: "Зажечь свечу" }).click();
  await expect(scene.locator(".vigil")).toHaveAttribute("data-lit", "true");
  await page.screenshot({
    path: info.outputPath("vigil.png"),
    scale: "css",
    animations: "disabled",
  });
  await scene.getByRole("button", { name: "Вернуться" }).click();
  await expect(scene).toHaveCount(0);
  await page.reload();
  const resume = page.getByRole("button", { name: "Продолжить игру" });
  await resume.or(page.locator(".realm-map")).first().waitFor();
  if (await resume.isVisible()) await resume.click();
  await expect(page.locator(".realm-map")).toBeVisible();
  await expect(scene).toHaveCount(0);
});

// Step through prose until a decision or a final action. Never choose a branch implicitly.
async function readScene(room: Locator, finish=true){
 const next=room.locator(".chronicle-talk .next");
 await expect(next).toBeVisible();
 for(let n=0;n<24;n++){
  if(await next.count()!==1 || !(await next.innerText()).includes("Дальше")){
   if(finish) await next.click();
   return;
  }
  await next.click();
 }
 throw new Error("Unfinished conversation");
}

test("Districts: rain reaches each open courtyard and leaves interiors dry", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.dungeonWins = 1;
    game.save.hero.arenaWins[5] = 1;
  });
  await page.evaluate(() =>
    localStorage.setItem(
      "dust-and-crown-ui-preferences-v1",
      JSON.stringify({ weather: "rain" }),
    ),
  );
  await page.reload();
  const points = page.locator(".realm-pin");
  await expect(points).toHaveCount(12);
  for (let i = 0; i < 12; i++) {
    const pin = points.nth(i);
    const id = (await pin.getAttribute("data-place"))!;
    await pin.click();
    const street = page.locator(".street");
    await expect(street.locator(".poi").first()).toBeVisible();
    const exterior = ![
      "contracts",
      "fighters",
      "shop",
      "legacy",
      "forge",
      "duels-section",
    ].includes(id);
    await expect(street.locator(":scope>.rainfall")).toHaveCount(
      Number(exterior),
    );
    const collisions = await page.locator(".visit").evaluate((el) => {
      const labels = Array.from(
        el.querySelectorAll(
          ".visit-header h1,.visit-header button,.poi-label,.trace-stop,.blade-clue,.circle-side,.blade-table",
        ),
      );
      const bounds = el.getBoundingClientRect();
      const outside = labels.filter((label) => {
        const r = label.getBoundingClientRect();
        return r.right > bounds.right + 1 || r.left < bounds.left - 1;
      });
      if (outside.length)
        return outside.map((label) => [label.textContent, "outside"]);
      return labels.flatMap((a, i) =>
        labels
          .slice(i + 1)
          .filter((b) => {
            const p = a.getBoundingClientRect(),
              q = b.getBoundingClientRect();
            return (
              p.left < q.right &&
              q.left < p.right &&
              p.top < q.bottom &&
              q.top < p.bottom
            );
          })
          .map((b) => [a.textContent, b.textContent]),
      );
    });
    expect(collisions, id).toEqual([]);
    await page.screenshot({
      path: info.outputPath(id + ".png"),
      scale: "css",
      animations: "disabled",
    });
    if (id === "fighters") {
      await street.locator(".poi").first().click();
      await expect(
        page.getByRole("button", { name: "К дверям" }),
      ).toBeVisible();
      await page.screenshot({
        path: info.outputPath("inside.png"),
        scale: "css",
        animations: "disabled",
      });
      await page.getByRole("button", { name: "К дверям" }).click();
    }
    await page.getByRole("button", { name: "На карту", exact: true }).click();
  }
});
test("Border: crossing, rain and evidence in a pre-existing journal", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.traces = {
      read: { roster: 1, mail: 1, brand: 1, scribe: 1, register: 1 },
    };
  });
  await page.evaluate(() =>
    localStorage.setItem(
      "dust-and-crown-ui-preferences-v1",
      JSON.stringify({ weather: "rain" }),
    ),
  );
  await page.reload();
  await expect(page.locator(".kingdom-field .rainfall")).toBeVisible();
  const shot = (name: string) =>
    page.screenshot({
      path: info.outputPath(name + ".png"),
      scale: "css",
      animations: "disabled",
    });
  await shot("border");
  await page.getByRole("button", { name: "Старая переправа" }).click();
  const room = page.locator("#old-crossing");
  await expect(room.locator(".story-river")).toBeVisible();
  await expect(room.locator(".rainfall")).toBeVisible();
  await shot("river");
  await readScene(room);
  await page.locator('.realm-pin[data-place="daily-actions-section"]').click();
  await expect(page.locator(".street>.rainfall")).toBeVisible();
  await shot("yard");
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  await page.locator('.realm-pin[data-place="contracts"]').click();
  await expect(page.locator(".street")).toBeVisible();
  await expect(page.locator(".street>.rainfall")).toHaveCount(0);
  await page.goto("./#/arsenal");
  await page.getByRole("button", { name: /Сюжетные предметы/ }).click();
  const bag = page.locator(".story-pocket");
  await expect(bag.locator(".evidence-tray button")).toHaveCount(4);
  await bag.getByText("Пластина стражи", { exact: true }).last().click();
  await expect(bag).toContainText("Кузнец узнал");
  await shot("evidence");
  await bag.getByRole("button", { name: "Ключ писаря" }).click();
  await bag.getByText(/Вспомнить сцену/).click();
  await expect(page.locator("#trace-scene .royal-scribe")).toBeVisible();
  await shot("scribe");
  const models = page.locator(
    "#trace-scene .tale-person>svg.royal-scribe,#trace-scene .tale-person .hero-figure",
  );
  await expect(models).toHaveCount(2);
  const scales = await models.evaluateAll((nodes) =>
    nodes.map((el) => (el as SVGSVGElement).getScreenCTM()!.a),
  );
  expect(scales[0]).toBeCloseTo(scales[1], 1);

  await readScene(page.locator("#trace-scene"));
  await expect(bag.locator(".evidence-tray button")).toHaveCount(4);
});

test("Awakening: resume on a close-up and see the answer to a binding choice", async ({page},info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.traces = {read:{wardens:1, "free-company":1, "red-ledger":1}};
    game.save.hero.dungeonWins = 1;
    game.save.story = { stage:5, royal:true, line:0 };
  });
  const scene = page.locator("#trace-scene");
  const next = scene.locator(".chronicle-talk .next");
  const marker = page.locator(".street .trace-stop");
  await page.locator('.realm-pin[data-place="dungeons-section"]').click();
  await marker.click();
  await next.click();
  await next.click();
  await expect(scene.locator('.trace-insert[data-shot="plate"] .notch')).toHaveCount(14);
  await expect(scene.locator(".trace-actors, .tale-view")).toHaveCount(0);
  await scene.getByText("Отложить",{exact:true}).click();
  await expect(marker).toHaveText("Кираса в осыпи");
  await marker.click();
  await expect(scene.locator(".chronicle-talk")).toContainText("Семь коротких");
  await scene.locator(".chronicle-ink").click();
  await page.screenshot({path:info.outputPath("plate.png"),scale:"css",animations:"disabled"});
  await scene.getByRole("button",{name:"Предыдущая реплика"}).click();
  await expect(scene.locator(".trace-insert")).toHaveCount(0);
  await readScene(scene);
  await expect(marker).toHaveText("Галерея чемпионов");
  await marker.click();
  await expect(scene.locator(".old-portrait")).toHaveAttribute("data-painted","true");
  await next.click();
  await next.click();
  await expect(scene.locator(".old-portrait")).toHaveAttribute("data-painted","false");
  await scene.locator(".chronicle-ink").click();
  await page.screenshot({path:info.outputPath("portrait.png"),scale:"css",animations:"disabled"});
  await readScene(scene);
  await page.getByRole("button",{name:"На карту",exact:true}).click();
  await page.locator('.realm-pin[data-place="contracts"]').click();
  await marker.click();
  await scene.getByText("К выбору",{exact:true}).click();
  await expect(next).toHaveCount(4);
  await scene.getByRole("button",{name:"За правду",exact:true}).click();
  await expect(scene.locator(".chronicle-talk")).toContainText("рядом с мельником");
  await next.click();
  await expect(scene.locator(".chronicle-talk")).toContainText("второй стул");
  await scene.getByRole("button",{name:"Предыдущая реплика"}).click();
  await scene.getByRole("button",{name:"Предыдущая реплика"}).click();
  await expect(next).toHaveCount(1);
  await readScene(scene);
  await expect(marker).toHaveCount(0);
});

test("Traces: clues, a return to the archive and the final bell", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.arenaWins[5] = 1;
    game.save.hero.dungeonWins = 1;
    game.save.story = {
      stage: 5,
      royal: true,
      guideId: game.save.enemies[0].id,
      firstGuideId: game.save.enemies[0].id,
      line: 0,
    };
  });
  const room = page.locator("#trace-scene");
  const next = room.locator(".chronicle-talk .next");
  const go = async (place: string) => {
    await page.locator('.realm-pin[data-place="' + place + '"]').click();
    await page.locator(".street .trace-stop").click();
    await expect(room).toBeVisible();
  };
  const map = () =>
    page.getByRole("button", { name: "На карту", exact: true }).click();
  await go("tournaments-section");
  await expect(room).toContainText("кто записал");
  await room.locator(".chronicle-ink").click();
  await expect(room.locator(".tale-stage .speaking-lips")).toHaveCSS("opacity", "0");
  await page.screenshot({
    path: info.outputPath("roster.png"),
    scale: "css",
    animations: "disabled",
  });
  await readScene(room);
  await expect(room).toHaveCount(0);
  await map();
  await go("dungeons-section");
  await readScene(room);
  await map();
  await go("forge");
  await expect(room).toContainText("насечки");
  await page.keyboard.press("Escape");
  await map();
  await go("chronicle");
  await expect(room.locator(".archive-stop")).toHaveCount(4);
  const layout = await room.locator(".archive-room").evaluate((el) => {
    const rect = (css: string) => el.querySelector(css)!.getBoundingClientRect();
    const gallery = rect(".archive-gallery"),
      window = rect(".archive-window"),
      door = rect(".archive-door");
    const desk = rect(".archive-stop .royal-scribe + .echo-desk"),
      scribe = rect(".royal-scribe");
    return {
      galleryClear: gallery.right < window.left && window.right < door.left,
      framed: Array.from(el.querySelectorAll(".archive-portrait")).every(
        (node) => {
          const r = node.getBoundingClientRect();
          return (
            !r.width ||
            (r.left >= gallery.left &&
              r.right <= gallery.right &&
              r.top >= gallery.top &&
              r.bottom <= gallery.bottom)
          );
        },
      ),
      atDesk:
        desk.bottom >= scribe.bottom - 1 &&
        desk.top + desk.height * 0.3 < scribe.bottom - scribe.height * 0.25,
      sameScale: Math.abs(scribe.width - rect(".traveller").width) < 1,
    };
  });
  expect(layout).toEqual({
    galleryClear: true,
    framed: true,
    atDesk: true,
    sameScale: true,
  });
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("archive.png"),
    scale: "css",
    animations: "disabled",
  });
  await room.getByText("Запертая дверь").click();
  await expect(room).toContainText("Сначала прочти");
  await next.click();
  for (const name of ["Книга чемпионов","Королевский писарь","Запертая дверь"]) {
    await room.getByText(name).click();
    if (name === "Запертая дверь") {
      for (let i=0;i<3;i++) await next.click();
      await expect(room.locator(".handle")).toHaveAttribute("data-turned","true");
      await next.click();
      await next.click();
      await expect(room.locator(".handle")).toHaveAttribute("data-turned","false");
    }
    await readScene(room);
  }
  await room.getByText("Ваши находки").click();
  await expect(room.locator(".trace-index")).toContainText("Вчерашняя заявка");
  await room.getByText("← В зал").click();
  await page.keyboard.press("Escape");
  await map();
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.arenaWins[5] = 1;
    game.save.traces = { read: {}, summitDay: 1 };
  });
  await expect(room).toContainText("Наконец-то");
  for (let i=0;i<4;i++) await next.click();
  await expect(room.locator(".trace-memory .barrack-hero .fighter-head")).toBeVisible();
  await expect(room.locator(".trace-memory .barrack-hero .rear-arm")).toBeHidden();
  await next.click();
  await next.click();
  await expect(room.locator(".trace-memory .royal-scribe")).toBeVisible();
  await room.locator(".chronicle-ink").click();
  await expect(room.locator(".chronicle-ink [aria-hidden=true]")).toContainText("последнюю строку");
  await page.screenshot({path:info.outputPath("memory.png"),scale:"css",animations:"disabled"});
  await room.getByText("К концу",{exact:true}).click();
  await expect(room.locator(".trace-insert .name-ink")).toHaveText("Чемпион браузера");
  await room.locator(".chronicle-ink").click();
  await page.screenshot({
    path: info.outputPath("bell.png"),
    scale: "css",
    animations: "disabled",
  });
  await readScene(room);
  await expect(room).toHaveCount(0);
  await page.reload();
  const resume = page.getByRole("button", { name: "Продолжить игру" });
  await resume.or(page.locator(".realm-map")).first().waitFor();
  if (await resume.isVisible()) await resume.click();
  await expect(page.locator(".realm-map")).toBeVisible();
  await expect(room).toHaveCount(0);
});

test("First Blade: open the House, watch the exhibition, negotiate and fight", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.duelWins = 40;
    game.save.hero.wins += 40;
    if (info.project.name === "mobile")
      game.save.blades = { ...game.save.blades, qualifyingWins: 1 };
  });
  await page.locator('.realm-pin[data-place="duels-section"]').click();
  const street = page.locator(".street");
  const board = street.getByRole("button", {
    name: "Доска славы",
    exact: true,
  });
  await expect(board).toBeVisible();
  const shot = (name: string) =>
    page.screenshot({
      path: info.outputPath(name + ".png"),
      scale: "css",
      animations: "disabled",
    });
  await page
    .getByText("Летопись загружена", { exact: true })
    .waitFor({ state: "hidden" });
  await shot("house");
  await board.click();
  const hall = page.locator("#blade-hall");
  await expect(hall).toContainText(
    info.project.name === "mobile"
      ? "дар Дома «Первый шип» из комплекта «Роза поединков»"
      : "случайная вещь для вашего класса",
  );
  const click = (name: string) =>
    hall.getByRole("button", { name, exact: true }).click();
  await expect(
    hall.locator("#blade-leader-table .blade-challenge").first(),
  ).toBeVisible();
  const table = hall.locator("#blade-leader-table");
  await expect(table.locator(".rank-change")).toHaveCount(0);
  const oldRank = await table.locator(".is-hero .rank-place").innerText();
  await hall
    .getByRole("searchbox", { name: "Поиск по рейтингу" })
    .fill("Чемпион браузера");
  await expect(table.locator("tr")).toHaveCount(1);
  await expect(table.locator(".is-hero .rank-place")).toHaveText(oldRank);
  await click("Моё место");
  await expect(table.locator(".is-hero")).toBeFocused();
  await click("Закрыть окно");
  // Simulate the last visit with the two leaders in reverse order.
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) =>
      k.startsWith("dust-and-crown-blade-snapshot-v1-"),
    )!;
    const last = JSON.parse(localStorage.getItem(key)!) as Record<
      string,
      number
    >;
    for (const id in last) if (last[id] <= 2) last[id] = 3 - last[id];
    localStorage.setItem(key, JSON.stringify(last));
  });
  await board.click();
  await expect(
    table.locator("tr").nth(0).locator(".rank-change.up"),
  ).toHaveText("↑1");
  await expect(
    table.locator("tr").nth(1).locator(".rank-change.down"),
  ).toHaveText("↓1");
  await expect(table.locator("tr").first()).toHaveClass(/leader-row-visible/);
  await shot("board");
  await table.locator("tr").first().locator(".blade-challenge").click();
  await expect(hall.locator(".blade-duo")).toBeVisible();
  await click("← Доска славы");
  await noOverflow(page);
  await click("Смотреть бой");
  await expect(hall.locator(".arena-scene")).toBeVisible();
  await click("К исходу");
  await hall
    .getByRole("button", { name: /Поговорить/ })
    .first()
    .click();
  await click("На ставку");
  await expect(hall.getByLabel("Сумма ставки")).toBeVisible();
  await shot("stake");
  await click("До первой крови");
  await expect(hall.locator(".duel-prize")).toBeVisible();
  await click("Дружеская");
  await expect(hall.locator(".duel-prize")).toHaveCount(0);
  await click("До первой крови");
  await shot("agreement");
  await click("Принять условия");
  const fight = page.locator("#battle-overlay");
  await expect(fight).toBeVisible();
  await expect(fight.locator(".bout-tip")).toContainText("75%");
  await fight
    .getByRole("button", { name: "Пропустить бой", exact: true })
    .click();
  await expect(fight.locator(".bout-news")).toContainText("Дуэльный рейтинг");
  expect(errors).toEqual([]);
});

test("First Blade: resolve a master's fate after reloading the victory", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    const s = game.save;
    s.hero.duelWins = 40;
    s.hero.wins += 40;
    s.dungeonClears.catacombs = 1;
    game.findClue("forge", "Осколок щита");
    game.findClue("daily-actions-section", "Свидетель");
    const p = game.beginBoss("iron-widow");
    const fight = new BattleSession(p.session);
    fight.forfeit(p.enemyId);
    p.session = fight.snapshot();
    game.finalizePendingBattle();
  });
  const modal = page.locator("#masters-verdict");
  await expect(modal).toBeVisible();
  await expect(modal.locator(".blade-spoils>span")).toHaveCount(5);
  await page
    .getByText("Летопись загружена", { exact: true })
    .waitFor({ state: "hidden" });
  await page.screenshot({
    path: info.outputPath("trophy.png"),
    scale: "css",
    animations: "disabled",
  });
  await modal.getByRole("button", { name: /Забрать оружие/ }).click();
  await expect(page.locator("#masters-result")).toBeVisible();
});

test("First Blade: veterans can claim their missing armour once from the boss list", async ({
  page,
}) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.bossWins = 1;
    game.save.hero.wins += 1;
    game.save.defeatedBosses.push("iron-widow");
  });
  await page.locator('.realm-pin[data-place="bosses-section"]').click();
  await page
    .locator(".street")
    .getByRole("button", { name: "Вызов", exact: true })
    .click();
  const claim = page.getByRole("button", { name: "Получить доспех и технику" });
  await expect(claim).toBeVisible();
  await claim.click();
  await expect(claim).toHaveCount(0);
  await expect(page.locator("#boss-route .boss").first()).toContainText(
    "История завершена",
  );
});

test("Living chronicle: inspect, compare and ask without advancing a replay", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.traces = {
      read: { roster: 1, mail: 1, brand: 1, scribe: 1, clockmaker: 1 },
    };
    const rival = game.save.enemies[0];
    game.save.voices = {
      arenas: {yard: {champion: rival.id, entered: 1}},
      challenges: {}, news: [],
      cups: [{arena:"yard", winner:rival.id, loser:"hero", day:1, line:rival.name + " выигрывает кубок."}],
    };
  });
  const snap = (name: string) =>
    page.screenshot({
      path: info.outputPath(name + ".png"),
      scale: "css",
      animations: "disabled",
    });
  await page
    .getByRole("button", { name: "Книга заданий", exact: true })
    .click();
  const book = page.locator("#quest-book");
  await book.getByRole("button", { name: "Дневник", exact: true }).click();
  await expect(book.locator(".journal-pages")).toContainText("Часовщик");
  await snap("diary");
  const chapters = book.getByRole("combobox", { name: "Страницы дневника" });
  await chapters.selectOption({label:"Голоса арены"});
  await expect(book.locator(".herald-replay")).toContainText("Нижнего города");
  await expect(book.locator(".herald-match")).toContainText("выигрывает кубок");
  await noOverflow(page);
  await accessible(page);
  await snap("voices");
  await chapters.selectOption("0");
  await book.getByRole("button", { name: /Все записи эпохи/ }).click();
  await book
    .getByRole("button", { name: "Осмотреть · Вчерашняя заявка" })
    .click();
  const inspect = page.locator("#examine");
  await inspect.getByRole("button", { name: /Метка 2/ }).click();
  await expect(inspect.locator(".inspect-annotation")).toContainText("Кузнец");
  await noOverflow(page);
  await snap("writ");
  await inspect
    .getByRole("button", { name: "Сравнить · Пластина стражи" })
    .click();
  await expect(inspect.locator(".inspect-object")).toHaveCount(2);
  await snap("pair");
  await page.keyboard.press("Escape");
  await expect(
    book.getByRole("combobox", { name: "Страницы дневника" }),
  ).toHaveValue("1");
  await book
    .locator("article")
    .filter({ hasText: "Королевский писарь" })
    .getByRole("button", { name: "Вспомнить разговор" })
    .click();
  const scene = page.locator("#trace-scene");
  await scene.getByText("К концу", { exact: true }).click();
  await scene.locator(".inquiry").click();
  await expect(scene.locator(".question-menu")).not.toContainText("застёжку");
  await snap("questions");
  await scene
    .locator(".question-menu button")
    .filter({ hasText: "Часовщик" })
    .click();
  await scene.locator(".chronicle-talk p").click();
  await expect(
    scene.locator(".chronicle-ink [aria-hidden=true]"),
  ).toContainText("чернила");
  await snap("answer");
  await scene.getByText("← К разговору").click();
  await expect(scene.locator(".inquiry")).toContainText("1/");
  await scene.locator(".next").click();
  await expect(book.locator(".journal-pages article")).toHaveCount(5);
  await noOverflow(page);
});

test("Quest book: resume a story from its notes and find the tavern bell", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.traces = {
      read: {
        roster: 1,
        mail: 1,
        wardens: 1,
        "free-company": 1,
        "red-ledger": 1,
      },
    };
    game.save.hero.dungeonWins = 1;
    game.save.hero.duelWins = 25;
    game.save.blades = { clues: ["Осколок щита"] };
    game.save.dungeonClears.catacombs = 1;
  });
  const button = page.getByRole("button", {
    name: "Книга заданий",
    exact: true,
  });
  const snap = (name: string) =>
    page.screenshot({
      path: info.outputPath(name + ".png"),
      scale: "css",
      animations: "disabled",
    });
  await expect(button).toBeVisible();
  await snap("hud");
  await button.click();
  const book = page.locator("#quest-book");
  const category = book.getByRole("combobox", { name: "Тип задания" });
  await expect(category).toBeVisible();
  await snap("types");
  await category.selectOption("side");
  await expect(book.locator('[data-entry="story-roster"]')).toHaveCount(0);
  await expect(book.locator('[data-category="side"]')).toContainText(
    "Спор у стойки",
  );
  await category.selectOption("story");
  await book.locator('[data-entry="story-roster"]').click();
  await expect(book.locator(".quest-leaf")).toContainText("Клеймо колокола");
  await noOverflow(page);
  await snap("journal");
  await book.getByRole("button", { name: /^Новые/ }).click();
  await expect(
    book.locator(".quest-index [data-entry='story-master']"),
  ).toBeVisible();
  await expect(category).toHaveValue("");
  await category.selectOption("contracts");
  await expect(book.locator("[data-category]")).toHaveCount(1);
  await snap("new");
  await book.getByRole("button", { name: /^В пути/ }).click();
  await book.locator('[data-entry="story-roster"]').click();
  await book.locator(".quest-replay").first().click();
  await expect(page.locator("#trace-scene")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(book).toBeVisible();
  await book.locator(".quest-go").click();
  await expect(page.locator(".street .trace-stop")).toContainText(
    "Клеймо колокола",
  );
  await snap("forge");
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  await button.click();
  await book.locator('[data-entry="story-wardens"]').click();
  await book.locator(".quest-go").click();
  const marker = page.locator(".street .trace-stop");
  await expect(marker).toHaveText("Спор у стойки");
  const rect = await marker.boundingBox(),
    street = await page.locator(".street").boundingBox();
  expect(rect!.y + rect!.height).toBeLessThan(
    street!.y + street!.height * 0.46,
  );
  await expect(page.locator("#world-effect-stage .notice-close")).toHaveCount(
    0,
    { timeout: 7500 },
  );
  await snap("tavern");
  await marker.click();
  await expect(page.locator("#trace-scene")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Меню героя" }).click();
  await button.click();
  await book.getByRole("button", { name: /^Новые/ }).click();
  await book.locator("[data-entry^='contract-']").first().click();
  await book.locator(".quest-go").click();
  const offer = page.locator(".conversation .posted").first();
  await expect(offer).toBeVisible();
  await expect(
    offer.getByRole("button", { name: "За честь", exact: true }),
  ).toBeVisible();
  await snap("noticeboard");
  await offer.getByRole("button", { name: "За честь", exact: true }).click();
  await page.getByRole("button", { name: "Меню героя" }).click();
  await button.click();
  await book.locator("[data-entry^='contract-']").click();
  await expect(book.locator(".quest-leaf")).toContainText(
    "Продолжайте поручение",
  );
});

test("First Blade: a clue uses a full scene figure above the dialogue", async ({
  page,
}, info) => {
  await createHero(page);
  await importProgressedCampaign(page, 5, false, true, (game) => {
    game.save.hero.duelWins = 40;
    game.save.hero.wins += 41;
    game.save.hero.bossWins = 1;
    game.save.defeatedBosses.push("iron-widow");
  });
  await page.locator('.realm-pin[data-place="contracts"]').click();
  const leads = page.locator(".street[data-paired-quests]");
  await expect(leads.locator(".blade-clue")).toBeVisible();
  await expect(leads.locator(".trace-stop")).toBeVisible();
  const blocked = await leads.evaluate((el) => {
    const signs = Array.from(el.querySelectorAll(".trace-stop,.blade-clue"));
    const obstacles = el.querySelectorAll(
      ".tap-guest[data-seated],.tavern-bar,.poi-label",
    );
    return signs.some((sign) => {
      const a = sign.getBoundingClientRect();
      return [...signs, ...Array.from(obstacles)].some((node) => {
        if (node === sign) return false;
        const b = node.getBoundingClientRect();
        return (
          a.left < b.right &&
          a.right > b.left &&
          a.top < b.bottom &&
          a.bottom > b.top
        );
      });
    });
  });
  expect(blocked).toBe(false);
  await page.screenshot({
    path: info.outputPath("two-leads.png"),
    scale: "css",
    animations: "disabled",
  });
  await page.locator(".blade-clue").click();
  const actors = page.locator("#blade-trail .trace-actors .place-sprite");
  await expect(actors).toHaveCount(2);
  const figure = actors.first();
  await expect(figure).toBeVisible();
  const dialogue = page.locator("#blade-trail .chronicle-talk");
  await expect(dialogue).toContainText("Красный настоятель");
  const bounds = await figure.boundingBox();
  const talk = await dialogue.boundingBox();
  expect(bounds!.height).toBeGreaterThan(page.viewportSize()!.height * 0.32);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(talk!.y);
  await page.screenshot({
    path: info.outputPath("witness.png"),
    scale: "css",
    animations: "disabled",
  });
  await page.locator("#blade-trail .next").click();
  await expect(dialogue).toContainText("Хозяин таверны");
  const reply = await figure.boundingBox();
  expect(reply!.y + reply!.height).toBeLessThanOrEqual(
    (await dialogue.boundingBox())!.y,
  );
  await readScene(page.locator("#blade-trail"));
  await expect(figure).toHaveCount(0);
});

test("Eternal Crown: от встречи с прежним героем до решения в архиве", async ({
  page,
}, info) => {
  const game = WorldGame.create("Ивар", "Knight", 1991);
  const s = game.save;
  const prev = buildLegacyArchive(s);
  prev.name = "Бор";
  prev.appearance = { faceStyle: 2, hairStyle: 4, beardStyle: 2, hairColor: 1 };
  prev.worldRole = "legend";
  s.legacy.archives = [prev];
  s.legacy.cycle = 2;
  s.hero.highestArena = 5;
  s.hero.arenaWins = ARENAS.map((a) => Math.max(1, a.winsToAdvance));
  s.tutorialCompleted = true;
  s.seenContextualTutorialIds = [
    "world",
    "adaptation",
    "contracts",
    "forge",
    "equipment-legacy",
    "crown-league",
  ];
  game.consumeFeatureUnlocks();
  s.pendingNarrativeEventId = undefined;
  s.lastSimulatedAt = Date.now();
  await loadMap(page, game);
  const room = page.locator("#eternal-crown");
  const go = async (place: string) => {
    await page.locator('.realm-pin[data-place="' + place + '"]').click();
    await page.locator(".street .trace-stop").click();
    await expect(room).toBeVisible();
  };
  const map = () =>
    page.getByRole("button", { name: "На карту", exact: true }).click();
  await go("daily-actions-section");
  await expect(room).toContainText("Бор");
  await page.screenshot({
    path: info.outputPath("meeting.png"),
    scale: "css",
    animations: "disabled",
  });
  await readScene(room);
  await expect(room).toHaveCount(0);
  await map();
  await page.reload();
  await page
    .getByRole("button", { name: "Книга заданий", exact: true })
    .click();
  const book = page.locator("#quest-book");
  await book.locator('[data-entry="eternal-crown"]').click();
  await book.locator(".quest-replay").click();
  await expect(room).toContainText("Бор");
  await page.keyboard.press("Escape");
  await book.locator(".quest-go").click();
  await page.locator(".street .trace-stop").click();
  await readScene(room);
  await map();
  await go("chronicle");
  await readScene(room,false);
  await expect(room.locator(".echo-answers button")).toHaveCount(2);
  await page.screenshot({
    path: info.outputPath("decision.png"),
    scale: "css",
    animations: "disabled",
  });
  await room.getByRole("button", { name: /Спрятать лист/ }).click();
  await room.getByRole("button", { name: "В город" }).click();
  await expect(room).toHaveCount(0);
});

test("Eternal Crown: три исхода шестой эпохи и свободная игра после финала", async ({
  page,
}, info) => {
  const game = WorldGame.create("Ивар", "Swordsman", 1992);
  const s = game.save;
  const prev = buildLegacyArchive(s);
  prev.cycle = 5;
  prev.name = "Бор";
  s.legacy.archives = [prev];
  s.legacy.cycle = 6;
  s.eternal = { meeting: 1, proof: 1, summit: 1 };
  s.hero.highestArena = 5;
  s.hero.arenaWins = ARENAS.map((a) => Math.max(1, a.winsToAdvance));
  s.tutorialCompleted = true;
  s.seenContextualTutorialIds = [
    "world",
    "adaptation",
    "contracts",
    "forge",
    "equipment-legacy",
    "crown-league",
  ];
  game.consumeFeatureUnlocks();
  s.pendingNarrativeEventId = undefined;
  s.lastSimulatedAt = Date.now();
  await loadMap(page, game);
  await page.locator('.realm-pin[data-place="chronicle"]').click();
  await page.locator(".street .trace-stop").click();
  const room = page.locator("#eternal-crown");
  await readScene(room,false);
  const answers = room.locator(".echo-answers button");
  await expect(answers).toHaveCount(3);
  await page.screenshot({
    path: info.outputPath("finale.png"),
    scale: "css",
    animations: "disabled",
  });
  await answers.last().click();
  await expect(room).toContainText("Последний удар");
  await room.getByRole("button", { name: "В город" }).click();
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  await page.reload();
  await expect(
    page.locator('.realm-pin[data-place="chronicle"] .trace-sigil'),
  ).toHaveCount(0);
  await page.locator('.realm-pin[data-place="daily-actions-section"]').click();
  await expect(page.locator(".street")).toBeVisible();
});

test("Age of Banners: карта, выбор стороны, книга и Чёрный турнир", async ({
  page,
}, info) => {
  const game = WorldGame.create("Роланд", "Knight", 1991);
  game.save.hero.highestArena = 3;
  game.save.hero.level = 30;
  game.save.hero.gold = 1200;
  game.save.hero.arenaWins = ARENAS.map((a, i) =>
    i < 3 ? a.winsToAdvance : 0,
  );
  game.save.tutorialCompleted = true;
  game.save.seenContextualTutorialIds = [
    "world",
    "adaptation",
    "contracts",
    "forge",
    "equipment-legacy",
    "crown-league",
  ];
  for (let i = 0; i < 8; i++) game.skipTrainingDay();
  game.save.pendingNarrativeEventId = undefined;
  game.consumeFeatureUnlocks();
  game.save.lastSimulatedAt = Date.now();
  await loadMap(page, game);
  const snap = (name: string) =>
    page.screenshot({
      path: info.outputPath(name + ".png"),
      scale: "css",
      animations: "disabled",
    });
  const camp = page.locator(".camp-post");
  await expect(camp).toBeVisible();
  await expect(page.locator(".kingdom-field")).toHaveAttribute(
    "data-war",
    "siege",
  );
  await snap("city");
  await camp.click();
  const panel = page.locator("#standards");
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: /Вольная рота/ }).click();
  await snap("war");
  await panel.getByRole("button",{name:"Расспросить"}).click();
  await readScene(page.locator("#banner-testimony"));
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: /Помочь/ }).click();
  await expect(panel).toContainText("Цена свободы");
  await noOverflow(page);
  await panel.getByRole("button", { name: /Розыск/ }).click();
  await panel.getByText("Кто видел повозку?").click();
  await expect(panel).toContainText("Соберите обе улики");
  await snap("prison");
  await panel.getByRole("button", { name: /Столица/ }).click();
  await panel.getByRole("button", { name: /Наёмники в таверне/ }).click();
  const soldier = page.locator(".street .tap-guest:has(.recruit-mark)").first();
  await expect(soldier).toBeVisible();
  await snap("company");
  await soldier.click();
  await page.getByRole("button", { name: /Нанять ·/ }).click();
  await expect(page.locator(".recruit-mark")).toHaveCount(0);
  await page.getByRole("button", { name: "На карту", exact: true }).click();
  await page
    .getByRole("button", { name: "Книга заданий", exact: true })
    .click();
  const book = page.locator("#quest-book");
  await expect(book.locator('[data-category="banners"]')).toBeVisible();
  await book.locator('[data-entry="banners-capital"]').click();
  await book.locator(".quest-go").click();
  await panel.getByRole("button", { name: /Подполье/ }).click();
  await expect(panel).toContainText("Чёрный турнир");
  await snap("masks");
  await panel.getByRole("button", { name: /Четвертьфинал/ }).click();
  await expect(page.locator("#battle-overlay")).toBeVisible();
  await expect(
    page.locator("#battle-overlay .standards-panorama"),
  ).toBeVisible();
  await snap("duel");
  await page.locator("#skip-battle").click();
  await page.locator("#close-battle").click();
  await expect(panel).toBeVisible();
  await expect(panel).toContainText(/Полуфинал|Победитель снял маску/);
  await noOverflow(page);
});
