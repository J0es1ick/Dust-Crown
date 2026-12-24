import { act, cleanup, render } from "@testing-library/react/pure";
import { ledger } from "../src/gameplay/duels/Ratings";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { GameStore } from "../src/web/react/app/state/GameStore";
import { GameProvider } from "../src/web/react/app/state/GameContext";
import { WorldMoments } from "../src/web/react/app/WorldShell/WorldMoments";
import {
  createReactEnvironment,
  ReactMemoryStorage,
} from "./helpers/ReactEnvironment";

describe("daily ranking and relic notices", () => {
  let env: ReturnType<typeof createReactEnvironment>;
  beforeEach(() => {
    env = createReactEnvironment();
  });
  afterEach(() => {
    cleanup();
    env.restore();
  });
  function setup() {
    const game = WorldGame.create("Роланд", "Swordsman", 200);
    const store = new GameStore(new ReactMemoryStorage());
    const { hero, enemies } = game.save;
    game.save.eliteLeagueMemberIds = [];
    enemies.forEach((f, i) => {
      f.rating = 10000 - 10 * i;
    });
    const rank = (target: number) => {
      hero.rating = 10005 - 10 * (target - 1);
    };
    rank(43);
    store.attach(game);
    const nextDay = (target: number) =>
      act(() => {
        rank(target);
        game.save.worldDay++;
        store.publish();
      });
    return {
      game,
      store,
      nextDay,
      mount: () =>
        render(
          <GameProvider store={store}>
            <WorldMoments />
          </GameProvider>,
        ),
    };
  }
  it("only announces changes of rank or league, including on consecutive days", () => {
    const { game, nextDay, mount } = setup();
    mount();
    const reel = () => document.querySelector(".rank-reel");
    nextDay(43);
    expect(reel()).toBeNull();
    nextDay(2);
    expect(reel()?.textContent).toContain("▲ 41");
    nextDay(2);
    expect(reel()).toBeNull();
    game.save.eliteLeagueMemberIds = [game.save.enemies[0].id, "hero"];
    nextDay(2);
    expect(reel()?.textContent).toContain("В элите");
    nextDay(1);
    expect(reel()).toBeNull();
  });
  it("rolls by the actual gap with a bounded strip, keeps both final neighbours and separates the elite table", () => {
    const { game, nextDay, mount } = setup();
    mount();
    const reel = () => document.querySelector<HTMLElement>(".rank-reel")!;
    const names = () =>
      [...document.querySelectorAll(".rank-track>div b")].map(
        (b) => b.textContent,
      );
    expect(reel()).toBeNull();
    nextDay(41);
    expect(reel().style.getPropertyValue("--start")).toBe("-2");
    expect(reel().style.getPropertyValue("--stop")).toBe("0");
    expect(reel().textContent).toContain("▲ 2");
    const time = parseFloat(reel().style.getPropertyValue("--roll"));
    const board = game.leaderboard();
    expect(names().slice(0, 2)).toEqual([board[39].name, board[41].name]);
    nextDay(99);
    expect(reel().style.getPropertyValue("--stop")).toBe("-36");
    expect(reel().textContent).toContain("▼ 58");
    expect(
      parseFloat(reel().style.getPropertyValue("--roll")) / 58,
    ).toBeLessThan(time / 2);
    expect(document.querySelectorAll(".rank-track>div>div")).toHaveLength(39);
    game.save.eliteLeagueMemberIds = [game.save.enemies[0].id, "hero"];
    nextDay(1);
    expect(reel().textContent).toContain("Элита");
    expect(reel().textContent).toContain("Место 2");
    expect(reel().textContent).not.toContain("▲");
  });
  it("uses duel standings independently and queues them after the main ranking", () => {
    jest.useFakeTimers();
    try {
      const { game, nextDay, mount } = setup();
      const { hero, enemies } = game.save;
      for (const enemy of enemies) ledger(enemy).score = 240;
      ledger(hero).score = 20;
      const previous = game.bladeTable().indexOf(hero) + 1;
      mount();
      ledger(hero).score = 400;
      nextDay(43);
      const reel = () => document.querySelector(".rank-reel");
      expect(reel()?.textContent).toContain("Дуэльная лига");
      expect(reel()?.textContent).toContain("Место 1, было " + previous);
      expect(reel()?.textContent).toContain(game.bladeTable()[1].name);
      nextDay(43);
      expect(reel()).toBeNull();
      ledger(hero).score = 20;
      nextDay(12);
      expect(reel()?.textContent).toContain("Общий топ");
      expect(document.querySelectorAll(".rank-reel")).toHaveLength(1);
      act(() => {
        jest.advanceTimersByTime(3700);
      });
      expect(reel()?.textContent).toContain("Дуэльная лига");
      expect(reel()?.textContent).toContain("▼ " + (previous - 1));
      act(() => {
        jest.advanceTimersByTime(3700);
      });
      expect(reel()).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
  it("waits for the ranking and other notices before presenting a relic", () => {
    const { game, store, mount, nextDay } = setup();
    mount();
    const birth = () => document.querySelector(".relic-birth");
    game.save.worldRelics = [{
      id: "created",
      item: { ...game.save.hero.inventory[0], relicName: "Слава рассвета" },
      createdDay: 2,
      status: "wielded",
      currentOwnerId: game.save.enemies[0].id,
      currentOwnerName: game.save.enemies[0].name,
      formerOwners: [],
      history: [],
    }];
    nextDay(14);
    expect(document.querySelector(".rank-reel")).not.toBeNull();
    expect(birth()).toBeNull();
    act(() => store.notify({ title: "Задание", eyebrow: "Таверна", description: "Выполнено" }));
    nextDay(14);
    expect(birth()).toBeNull();
    act(() => store.dismissEffect(store.getSnapshot().effects[0].id));
    expect(birth()?.textContent).toContain("Слава рассвета");
  });
  it("shows a new relic once, skips owner changes and clears notices before the next fight", () => {
    const { game, store, mount } = setup();
    const record = {
      id: "old",
      item: { ...game.save.hero.inventory[0], relicName: "Слава рассвета" },
      createdDay: 1,
      status: "wielded" as const,
      currentOwnerId: "hero",
      currentOwnerName: "Роланд",
      formerOwners: [],
      history: [],
    };
    game.save.worldRelics = [record];
    mount();
    const birth = () => document.querySelector(".relic-birth");
    expect(birth()).toBeNull();
    act(() => {
      record.currentOwnerId = "other";
      store.publish();
    });
    expect(birth()).toBeNull();
    act(() => {
      game.save.worldRelics!.push({
        ...record,
        id: "new",
        currentOwnerId: "hero",
      });
      store.publish();
    });
    expect(birth()?.textContent).toContain("Роланд");
    expect(birth()?.textContent).toContain("Слава рассвета");
    act(() => {
      game.beginDuel();
      store.publish();
    });
    expect(birth()).toBeNull();
  });
});
