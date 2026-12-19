import {
  places,
  presentFighters,
  type PlaceId,
} from "../src/web/react/features/map/components/MapShortcuts/places";
import type { GameStore as GameStoreType } from "../src/web/react/app/state/GameStore";
import type { WorldGame as WorldGameType } from "../src/gameplay/core/WorldGame";
import {
  createReactEnvironment,
  ReactMemoryStorage,
} from "./helpers/ReactEnvironment";

jest.mock("../src/web/react/features/map/styles/components.css", () => ({}));

const environment = createReactEnvironment();
const { act, cleanup, fireEvent, render, within } =
  require("@testing-library/react/pure") as typeof import("@testing-library/react/pure");
const { WorldGame } =
  require("../src/gameplay/core/WorldGame") as typeof import("../src/gameplay/core/WorldGame");
const { ARENAS, DUNGEONS, ENDGAME_ACTIVITIES } =
  require("../src/catalogs/WorldCatalog") as typeof import("../src/catalogs/WorldCatalog");
const { GameStore } =
  require("../src/web/react/app/state/GameStore") as typeof import("../src/web/react/app/state/GameStore");
const { GameProvider } =
  require("../src/web/react/app/state/GameContext") as typeof import("../src/web/react/app/state/GameContext");
const { PageRouter } =
  require("../src/web/react/app/routing/PageRouter") as typeof import("../src/web/react/app/routing/PageRouter");
const { MapPage } =
  require("../src/web/react/features/map/pages/MapPage/MapPage") as typeof import("../src/web/react/features/map/pages/MapPage/MapPage");
const { MapShortcuts, mapShortcuts } =
  require("../src/web/react/features/map/components/MapShortcuts/MapShortcuts") as typeof import("../src/web/react/features/map/components/MapShortcuts/MapShortcuts");
const { ActivityCard } =
  require("../src/web/react/features/map/components/ActivityCard/ActivityCard") as typeof import("../src/web/react/features/map/components/ActivityCard/ActivityCard");
const { EndgameActivityCard, LegendDefenseCard } =
  require("../src/web/react/features/map/components/EliteChallenges/EliteChallenges") as typeof import("../src/web/react/features/map/components/EliteChallenges/EliteChallenges");
const { NewChronicleStatus } =
  require("../src/web/react/features/map/components/NewChronicleStatus/NewChronicleStatus") as typeof import("../src/web/react/features/map/components/NewChronicleStatus/NewChronicleStatus");

describe("React world map", () => {
  let game: WorldGameType;
  let store: GameStoreType;

  beforeEach(() => {
    environment.reset();
    game = WorldGame.create("Картограф", "Knight", 941021);
    game.save.tutorialCompleted = true;
    store = new GameStore(new ReactMemoryStorage());
    store.attach(game);
  });
  afterEach(() => {
    cleanup();
    store.dispose();
    jest.restoreAllMocks();
  });
  afterAll(() => environment.restore());

  function placeInElite(rank: number) {
    game.save.hero.level = 40;
    game.save.hero.highestArena = ARENAS.length - 1;
    game.save.hero.arenaWins[ARENAS.length - 1] = 1;
    game.save.eliteLeagueMemberIds[rank - 1] = game.save.hero.id;
  }

  test("quick navigation reports reserved events today and the correct targets", () => {
    game.save.hero.highestArena = 5;
    game.save.tournamentRegistrations[ARENAS[0].id] = game.save.worldDay;
    game.save.tournamentRegistrations["crown-league"] = game.save.worldDay;
    const shortcuts = mapShortcuts(game);
    expect(
      shortcuts.find((entry) => entry.id === "tournaments-section")?.status,
    ).toBe("1 сегодня");
    expect(
      shortcuts.find((entry) => entry.id === "endgame-section")?.status,
    ).toBe("Лига сегодня");
    expect(shortcuts).toHaveLength(5);
    expect(shortcuts[shortcuts.length - 1]?.name).toBe("Лига короны");
    const ui = render(
      <GameProvider store={store}>
        <MapShortcuts />
      </GameProvider>,
    );
    fireEvent.click(ui.getByRole("button", { name: "Турниры 1 сегодня" }));
    expect(store.getSnapshot().navigation).toMatchObject({
      page: "map",
      anchor: "tournaments-section",
    });
  });

  test("map directions switch in place while keeping future arenas hidden", async () => {
    const ui = render(
      <GameProvider store={store}>
        <PageRouter page="map" />
      </GameProvider>,
    );
    expect(
      await ui.findByRole(
        "button",
        { name: /Кузница Закрыто/ },
        { timeout: 5000 },
      ),
    ).toBeTruthy();
    expect(
      ui.getByRole("button", { name: /Лига короны Закрыто/ }),
    ).toBeTruthy();
    expect(ui.getByRole("button", { name: /Контракты Закрыто/ })).toBeTruthy();
    fireEvent.click(ui.getByRole("button", { name: /^Дуэли/ }));
    fireEvent.click(
      await ui.findByRole("button", { name: "Дуэли" }, { timeout: 5000 }),
    );
    fireEvent.click(
      await ui.findByText(
        "Подготовка и ожидание турнира",
        {},
        { timeout: 5000 },
      ),
    );
    expect(ui.getByRole("heading", { name: "Дуэльный круг" })).toBeTruthy();
    expect(ui.getByRole("heading", { name: "Тренировка" })).toBeTruthy();
    fireEvent.click(ui.getByRole("button", { name: "Закрыть разговор" }));
    fireEvent.click(ui.getByRole("button", { name: "На карту" }));
    fireEvent.click(await ui.findByRole("button", { name: /Турниры/ }));
    fireEvent.click(await ui.findByRole("button", { name: "Турниры" }));
    await ui.findByRole("heading", { name: ARENAS[0].name, level: 3 });
    expect(
      ui.getByRole("heading", { name: "Календарь турниров" }),
    ).toBeTruthy();
    ARENAS.slice(0, 1).forEach((arena) =>
      expect(
        ui.getByRole("heading", { name: arena.name, level: 3 }),
      ).toBeTruthy(),
    );
    const conditionLinks = ui.getAllByText("Условия");
    expect(conditionLinks).toHaveLength(1);
    ARENAS.slice(1).forEach((arena) =>
      expect(
        ui.queryByRole("heading", { name: arena.name, level: 3 }),
      ).toBeNull(),
    );
    conditionLinks[0].focus();
    fireEvent.click(conditionLinks[0]);
    const dialog = ui.getByRole("dialog", {
      name: `Условия: ${ARENAS[0].name}`,
    });
    expect(
      within(dialog).getByText(
        `Ареной управляет ${game.factionController(ARENAS[0].id).name}`,
      ),
    ).toBeTruthy();
    game
      .tournamentRules(ARENAS[0].id, game.nextTournamentDay(ARENAS[0].id))
      .forEach((rule) => {
        expect(within(dialog).getByText(rule.description)).toBeTruthy();
      });
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(
      ui.queryByRole("dialog", { name: `Условия: ${ARENAS[0].name}` }),
    ).toBeNull();
    expect(ui.getByRole("dialog", { name: "Календарь турниров" })).toBeTruthy();
    expect(document.activeElement).toBe(conditionLinks[0]);
    expect(ui.queryByText("АРЕНОЙ УПРАВЛЯЕТ")).toBeNull();
    fireEvent.click(ui.getByText("Подготовка и ожидание турнира"));
    expect(ui.getByRole("heading", { name: "Тренировка" })).toBeTruthy();
  });

  test("quick actions open forge and unlocked contracts", () => {
    game.save.hero.arenaWins[0] = 1;
    game.save.hero.highestArena = 2;
    const ui = render(
      <GameProvider store={store}>
        <MapPage />
      </GameProvider>,
    );
    fireEvent.click(ui.getByRole("button", { name: /Кузница/ }));
    expect(store.getSnapshot().page).toBe("forge");
    fireEvent.click(ui.getByRole("button", { name: /Контракты/ }));
    expect(store.getSnapshot().page).toBe("contracts");
  });

  test("quick endgame status includes pending defense, available hunt and future league registration", () => {
    placeInElite(10);
    const status = () =>
      mapShortcuts(game).find((entry) => entry.id === "endgame-section")
        ?.status;
    expect(status()).toBe(
      `Открыта запись на день ${game.nextCrownLeagueDay()}`,
    );
    const day = game.registerCrownLeague();
    expect(status()).toBe(`Лига: день ${day}`);
    game.save.eliteLeagueMemberIds[9] = game.save.eliteLeagueMemberIds[5];
    game.save.eliteLeagueMemberIds[5] = game.save.hero.id;
    expect(status()).toBe("Легенда найдена");
    game.save.pendingEliteChallengeId = game.save.eliteLeagueMemberIds[8];
    expect(status()).toBe("Защитите титул");
  });

  test("an active dungeon can be resumed without creating another expedition", () => {
    game.save.hero.level = 8;
    game.save.worldDay = 12;
    const dungeon = DUNGEONS[0];
    const expedition = game.startExpedition(dungeon.id);
    const started = jest.spyOn(game, "startExpedition");
    const ui = render(
      <GameProvider store={store}>
        <ActivityCard activity={dungeon} index={0} />
        <ActivityCard activity={DUNGEONS[1]} index={1} />
      </GameProvider>,
    );
    expect(
      ui
        .getByRole("button", { name: "Сначала завершите текущий поход" })
        .hasAttribute("disabled"),
    ).toBe(true);
    const resume = ui.getByRole("button", { name: "Продолжить поход" });
    expect(resume.parentElement?.lastElementChild).toBe(resume);
    fireEvent.click(resume);
    expect(started).not.toHaveBeenCalled();
    expect(game.save.activeExpedition).toBe(expedition);
    expect(store.getSnapshot().dialogs).toContainEqual({ kind: "dungeon" });
  });

  test("crown league requires registration and opens the reserved thirty-person tournament on its day", () => {
    placeInElite(10);
    const activity = ENDGAME_ACTIVITIES.find(
      (entry) => entry.id === "crown-league",
    )!;
    const ui = render(
      <GameProvider store={store}>
        <EndgameActivityCard activity={activity} />
      </GameProvider>,
    );
    fireEvent.click(ui.getByRole("button", { name: /Записаться на день/ }));
    const day = game.registeredCrownLeagueDay()!;
    expect(day).toBeGreaterThan(game.save.worldDay);
    expect(
      ui
        .getByRole("button", { name: `Записан на день ${day}` })
        .hasAttribute("disabled"),
    ).toBe(true);
    expect(game.currentPendingBattle()).toBeUndefined();
    act(() => {
      game.save.worldDay = day;
      store.publish();
    });
    fireEvent.click(
      ui.getByRole("button", { name: "Начать турнир на 30 бойцов" }),
    );
    expect(
      game.currentPendingBattle()?.tournament?.participantIds,
    ).toHaveLength(30);
    expect(store.getSnapshot().dialogs).toContainEqual({ kind: "battle" });
  }, 15000);

  test("legend defense retains its card while toggling automatic resolution and can start manually", () => {
    placeInElite(3);
    game.save.hero.autoResolveLegendChallenges = false;
    game.save.pendingEliteChallengeId = game.save.eliteLeagueMemberIds[8];
    const activity = ENDGAME_ACTIVITIES.find(
      (entry) => entry.id === "legend-hunt",
    )!;
    const ui = render(
      <GameProvider store={store}>
        <EndgameActivityCard activity={activity} />
        <LegendDefenseCard />
      </GameProvider>,
    );
    const card = ui
      .getByRole("button", { name: "Защитить титул" })
      .closest("article")!;
    expect(within(card).getByText(/Смена дня заблокирована/)).toBeTruthy();
    fireEvent.click(
      ui.getByRole("checkbox", {
        name: "Автоматически рассчитывать защиту титула",
      }),
    );
    expect(game.save.hero.autoResolveLegendChallenges).toBe(true);
    expect(
      ui.getByRole("button", { name: "Защитить титул" }).closest("article"),
    ).toBe(card);
    expect(
      within(card).getByText(/защита будет рассчитана автоматически/),
    ).toBeTruthy();
    fireEvent.click(ui.getByRole("button", { name: "Защитить титул" }));
    expect(game.currentPendingBattle()?.activityId).toBe("legend-defense");
    expect(store.getSnapshot().dialogs).toContainEqual({ kind: "battle" });
  });

  test("new chronicle status opens requirements after the invitation", () => {
    game.save.unlockedFeatureIds.push("crown-league");
    const status = game.newGamePlusStatus();
    const ui = render(
      <GameProvider store={store}>
        <NewChronicleStatus />
      </GameProvider>,
    );
    expect(status.unlocked).toBe(false);
    const completed = status.requirements.filter((entry) => entry.met).length;
    expect(
      ui.getByText(`${completed} из ${status.requirements.length} условий`),
    ).toBeTruthy();
    fireEvent.click(ui.getByRole("button", { name: "Условия эпохи" }));
    expect(store.getSnapshot().dialogs).toContainEqual({
      kind: "new-chronicle",
    });
  });

  test("explaining a locked destination does not move the hero or advance time", () => {
    const ui = render(
      <GameProvider store={store}>
        <MapPage />
      </GameProvider>,
    );
    const before = JSON.stringify(game.save);
    fireEvent.click(ui.getByRole("button", { name: /Лавка Закрыто/ }));
    expect(ui.getByRole("dialog").textContent).toContain("арене 2");
    fireEvent.click(ui.getByRole("button", { name: "Понятно" }));
    expect(store.getSnapshot().mapPlace).toBeUndefined();
    expect(JSON.stringify(game.save)).toBe(before);
  });
  test("living fighters appear in one place and follow their latest activity", () => {
    const [buyer, smith, dead] = game.save.enemies;
    buyer.lastActivity = {
      day: game.save.worldDay,
      activity: "shopping",
      description: "Лавка",
    };
    smith.lastActivity = {
      day: game.save.worldDay,
      activity: "forging",
      description: "Кузница",
    };
    dead.alive = false;
    const before = JSON.stringify(game.save);
    expect(presentFighters(game.save, "shop")).toContain(buyer);
    expect(presentFighters(game.save, "forge")).toContain(smith);
    const all = (Object.keys(places) as PlaceId[]).flatMap((place) =>
      presentFighters(game.save, place),
    );
    expect(new Set(all).size).toBe(all.length);
    expect(all).not.toContain(dead);
    expect(JSON.stringify(game.save)).toBe(before);
  });
});
