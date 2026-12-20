import { FighterArt } from "../src/web/react/features/equipment/components/Artwork/Artwork";
import { heroFigure } from "../src/web/react/features/equipment/artwork/HeroFigure";
import { playExchange } from "../src/web/react/shared/ui/DuelMotion";
import { act, cleanup, fireEvent, render } from "@testing-library/react/pure";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { ARENAS } from "../src/catalogs/WorldCatalog";
import { pendingBattleReport } from "../src/web/react/features/battle/utils/PendingBattleUi";
import { GameProvider } from "../src/web/react/app/state/GameContext";
import { GameStore } from "../src/web/react/app/state/GameStore";
import { BattleDialog } from "../src/web/react/features/battle/dialogs/BattleDialog/BattleDialog";
import { LootNotifications } from "../src/web/react/features/battle/components/LootNotifications/LootNotifications";
import { gameAudio } from "../src/web/react/app/audio/GameAudio";

jest.mock("../src/web/react/features/battle/styles/components.css", () => ({}));
jest.mock(
  "../src/web/react/features/equipment/styles/components.css",
  () => ({}),
);
jest.mock("../src/web/react/app/Notifications/Notifications.css", () => ({}));

class MemoryStorage {
  private entries = new Map<string, string>();
  getItem(key: string): string | null {
    return this.entries.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.entries.set(key, value);
  }
  removeItem(key: string): void {
    this.entries.delete(key);
  }
}

describe("interactive React battle screens", () => {
  const original = new Map<string, PropertyDescriptor | undefined>();
  let dom: { window: Window & typeof globalThis };

  beforeEach(() => {
    const { JSDOM } = require("jsdom");
    dom = new JSDOM("<!doctype html><html><body></body></html>", {
      url: "http://localhost/Game/",
      pretendToBeVisual: true,
    });
    Object.defineProperty(dom.window.HTMLElement.prototype, "scrollTo", {
      configurable: true,
      writable: true,
      value(
        this: HTMLElement,
        options: ScrollToOptions | number,
        top?: number,
      ) {
        this.scrollTop =
          typeof options === "number"
            ? (top ?? this.scrollTop)
            : (options.top ?? this.scrollTop);
      },
    });
    const globals = {
      window: dom.window,
      document: dom.window.document,
      HTMLElement: dom.window.HTMLElement,
      HTMLInputElement: dom.window.HTMLInputElement,
      Node: dom.window.Node,
      MutationObserver: dom.window.MutationObserver,
      IS_REACT_ACT_ENVIRONMENT: true,
    };
    Object.entries(globals).forEach(([key, value]) => {
      original.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
      Object.defineProperty(globalThis, key, {
        configurable: true,
        value,
        writable: true,
      });
    });
    jest.spyOn(gameAudio, "battleStart").mockImplementation(() => undefined);
    jest.spyOn(gameAudio, "battleTurn").mockImplementation(() => undefined);
    jest.spyOn(gameAudio, "battleResult").mockImplementation(() => undefined);
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
    dom.window.close();
    original.forEach((descriptor, key) => {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    });
    original.clear();
  });

  function storeFor(game: WorldGame): GameStore {
    const store = new GameStore(new MemoryStorage());
    store.attach(game);
    jest.spyOn(store, "persist").mockImplementation(() => undefined);
    jest.spyOn(store, "checkpoint").mockImplementation(() => undefined);
    return store;
  }

  test("floor-length panels follow each leg and bend on the same beats as its knee", () => {
    const root = document.createElement("div");
    const chest = {
      templateId: "crown-sovereign-chest",
      setId: "crown-sovereign",
      name: "Royal coat",
      rarity: "mythic" as const,
      rarityColor: "#fff",
    };
    const model = heroFigure(
      "Knight",
      { chest },
      { hairStyle: 0, faceStyle: 0 },
      "arena",
    );
    root.innerHTML = `<div class="arena-side right">${model}</div>`;
    const frames = new Map<Element, Keyframe[]>();
    const cancel = jest.fn();
    Object.defineProperty(dom.window.Element.prototype, "animate", {
      value(this: Element, keyframes: Keyframe[]) {
        frames.set(this, keyframes);
        return { cancel };
      },
    });
    const strike = () =>
      playExchange(
        root,
        { from: "right", turn: 1, damage: 15 },
        { left: "Archer", right: "Knight" },
        880,
      );
    const stop = strike();
    for (const side of ["lead", "rear"]) {
      const thigh = root.querySelector(`.${side}-leg .thigh`)!;
      const shin = thigh.querySelector(".shin")!;
      const hem = thigh.querySelector(".coat-front .coat-hem")!;
      expect(
        shin.compareDocumentPosition(hem) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(
        hem.querySelector("path")?.closest('[data-slot="chest"]'),
      ).toBeTruthy();
      expect(hem.innerHTML).toMatch(/M\d+ 66h/);
      const knee = frames.get(shin)!;
      const cloth = frames.get(hem)!;
      expect(cloth.map((f) => f.offset)).toEqual(knee.map((f) => f.offset));
      expect(new Set(cloth.map((f) => f.transform)).size).toBeGreaterThan(2);
      expect(frames.has(thigh)).toBe(true);
    }
    expect(frames.has(root.querySelector(".cape-back")!)).toBe(true);
    expect(frames.has(root.querySelector(".coat-tail")!)).toBe(true);
    stop!();
    expect(cancel).toHaveBeenCalledTimes(frames.size);
    frames.clear();
    document.documentElement.dataset.motion = "reduced";
    strike();
    expect(frames.size).toBe(0);
  });

  test("rival portraits and arena models follow equipped slots even for mixed sets", () => {
    const game = WorldGame.create("Duel", "Knight", 93201);
    const pending = game.beginDuel();
    const enemy = pending.enemy;
    const base = game.save.hero.inventory[0];
    const chest = {
      ...base,
      slot: "chest" as const,
      id: "coat",
      name: "Rival Coat",
      setId: "wanderer",
    };
    const other = {
      ...chest,
      id: "robe",
      name: "Spare Robe",
      setId: "faction-ledger",
    };
    const helm = {
      ...base,
      slot: "head" as const,
      id: "helm",
      name: "Rival Helm",
      setId: "argent",
    };
    game.save.hero.inventory.push({ ...helm, name: "Hero Helm" });
    game.save.hero.equipped.head = helm.id;
    enemy.equipment = [chest, other, helm];
    enemy.equipped = { chest: chest.id, head: helm.id };
    const store = storeFor(game);
    const view = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    const titles = Array.from(
      document.querySelectorAll(".arena-side.right .doll-slot title"),
      (el) => el.textContent,
    );
    expect(titles).toEqual([chest.name, helm.name]);
    const head = (side: string) =>
      document.querySelector(`.arena-side.${side} [data-slot="head"] title`)
        ?.textContent;
    expect(head("left")).toBe("Hero Helm");
    const save = JSON.stringify(game.save);
    act(() => store.preferences.update({ hideHelmet: true }));
    expect(head("left")).toBeUndefined();
    expect(head("right")).toBe(helm.name);
    expect(JSON.stringify(game.save)).toBe(save);
    act(() => store.preferences.update({ hideHelmet: false }));
    expect(head("left")).toBe("Hero Helm");
    view.unmount();
    const portrait = render(<FighterArt fighter={enemy} />);
    const image = () =>
      decodeURIComponent(
        portrait.container.querySelector("img")!.getAttribute("src")!,
      );
    expect(image()).toContain(chest.name);
    expect(image()).toContain(helm.name);
    expect(image()).not.toContain(other.name);
    enemy.equipped = { chest: other.id };
    portrait.rerender(<FighterArt fighter={enemy} />);
    expect(image()).toContain(other.name);
    expect(image()).not.toContain(chest.name);
    expect(image()).not.toContain(helm.name);
  });

  test("manual actions keep the fighter DOM and checkpoint only the battle", () => {
    const game = WorldGame.create("Ручной ход", "Knight", 93201);
    game.save.hero.combatMode = "manual";
    const pending = game.beginDuel();
    pending.session.nextActorId = "hero";
    const store = storeFor(game);
    const step = jest.spyOn(game, "stepPendingBattle");
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    const fighter = document.getElementById("battle-hero");
    fireEvent.click(ui.getByRole("button", { name: "Начать бой" }));
    fireEvent.click(ui.getByRole("button", { name: "Обычная атака" }));
    expect(step).toHaveBeenCalledWith({ type: "basic" });
    expect(store.checkpoint).toHaveBeenCalledTimes(1);
    expect(store.persist).not.toHaveBeenCalled();
    expect(document.getElementById("battle-hero")).toBe(fighter);
    expect(game.currentPendingBattle()!.session.turns).toHaveLength(1);
  });

  test("shows the finishing move before applying the result just once", () => {
    const game = WorldGame.create("Финал", "Knight", 93201);
    game.save.hero.combatMode = "manual";
    const pending = game.beginDuel();
    pending.session.nextActorId = "hero";
    pending.session.enemy.health = 1;
    const store = storeFor(game);
    store.preferences.update({ battleSpeed: 900 });
    const finalize = jest.spyOn(game, "finalizePendingBattle");
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    fireEvent.click(ui.getByRole("button", { name: "Начать бой" }));
    fireEvent.click(ui.getByRole("button", { name: "Обычная атака" }));
    expect(document.querySelector(".arena-actor.hit")).toBeTruthy();
    expect(store.checkpoint).toHaveBeenCalledTimes(1);
    expect(finalize).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(900));
    expect(finalize).toHaveBeenCalledTimes(1);
    expect(game.currentPendingBattle()).toBeUndefined();
    act(() => jest.advanceTimersByTime(900));
    expect(finalize).toHaveBeenCalledTimes(1);
  });

  test.each([
    { won: true, manual: false, reduced: false },
    { won: false, manual: true, reduced: false },
    { won: true, manual: true, reduced: false },
    { won: true, manual: false, reduced: true },
  ])(
    "hands off to the next clash without prompting (survives $won, manual $manual, reduced motion $reduced)",
    ({ won, manual, reduced }) => {
      const game = WorldGame.create("Знамя", "Knight", 2014);
      game.save.hero.highestArena = 2;
      game.save.hero.level = 30;
      game.save.unlockedFeatureIds.push("contracts");
      game.save.hero.combatMode = manual ? "manual" : "auto";
      const p = game.beginArenaContest(ARENAS[0].id, "wardens");
      const day = game.save.worldDay;
      p.clash!.distant.forEach((pair, i) => {
        pair.winner = (won ? p.clash!.right : p.clash!.left)[4 + i];
      });
      for (const [i, s] of [p.session, ...p.clash!.flanks].entries()) {
        const leftWins = i === 0 ? won : !won;
        s.winnerId = leftWins ? s.hero.id : s.enemy.id;
        (leftWins ? s.enemy : s.hero).health = 0;
      }
      const store = storeFor(game);
      store.preferences.update({ battleSpeed: 900, reducedMotion: reduced });
      const ui = render(
        <GameProvider store={store}>
          <BattleDialog />
        </GameProvider>,
      );
      const stage = document.querySelector(".battle-stage")!;
      const next = game.currentPendingBattle()!;
      expect(next.clash?.rounds).toHaveLength(1);
      expect(document.querySelector("#close-battle")).toBeNull();
      if (reduced) {
        expect(stage.hasAttribute("data-leaving")).toBe(false);
        expect(stage.hasAttribute("data-entering")).toBe(false);
      } else {
        const side = won ? "right" : "left";
        if (manual && won) next.session.nextActorId = "hero";
        expect(stage.getAttribute("data-leaving")).toBe(side);
        act(() => jest.advanceTimersByTime(325));
        expect(stage.getAttribute("data-entering")).toBe(side);
        act(() => jest.advanceTimersByTime(325));
      }
      expect(ui.getByRole("button", { name: "Пауза" })).toBeTruthy();
      expect(gameAudio.battleResult).not.toHaveBeenCalled();
      expect(game.save.worldDay).toBe(day);
      act(() => jest.advanceTimersByTime(900));
      if (manual && won) {
        expect(next.session.turns).toHaveLength(0);
        fireEvent.click(ui.getByRole("button", { name: "Обычная атака" }));
      }
      expect(next.session.turns).toHaveLength(1);
    },
  );

  test("automatic playback cancels its scheduled turn when unmounted", () => {
    const game = WorldGame.create("Автобой", "Knight", 93202);
    game.beginDuel();
    const store = storeFor(game);
    const step = jest.spyOn(game, "stepPendingBattle");
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(step).not.toHaveBeenCalled();
    fireEvent.click(ui.getByRole("button", { name: "Начать бой" }));
    act(() => {
      jest.advanceTimersByTime(450);
    });
    expect(step).toHaveBeenCalledTimes(1);
    fireEvent.click(ui.getByRole("button", { name: "Пауза" }));
    const pausedSave = JSON.stringify(game.save);
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(JSON.stringify(game.save)).toBe(pausedSave);
    fireEvent.click(ui.getByRole("button", { name: "Продолжить бой" }));
    ui.unmount();
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    expect(step).toHaveBeenCalledTimes(1);
  });

  test("autostart uses the saved speed, while a restored active fight stays paused", () => {
    const game = WorldGame.create("Автозапуск", "Knight", 93207);
    game.beginDuel();
    const store = storeFor(game);
    store.preferences.update({ autoStartBattle: true, battleSpeed: 900 });
    const step = jest.spyOn(game, "stepPendingBattle");
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    expect(ui.getByRole("button", { name: "Пауза" })).toBeTruthy();
    act(() => {
      jest.advanceTimersByTime(899);
    });
    expect(step).not.toHaveBeenCalled();
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(step).toHaveBeenCalledTimes(1);
    ui.unmount();
    const restored = WorldGame.restore(structuredClone(game.save));
    const nextStore = storeFor(restored);
    nextStore.preferences.update({ autoStartBattle: true });
    const nextStep = jest.spyOn(restored, "stepPendingBattle");
    const nextUi = render(
      <GameProvider store={nextStore}>
        <BattleDialog />
      </GameProvider>,
    );
    expect(nextUi.getByRole("button", { name: "Продолжить бой" })).toBeTruthy();
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(nextStep).not.toHaveBeenCalled();
  });

  test("changing speed during a fight reschedules playback without losing turns", () => {
    const game = WorldGame.create("Темп боя", "Knight", 93209);
    game.beginDuel();
    const store = storeFor(game);
    const step = jest.spyOn(game, "stepPendingBattle");
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    fireEvent.click(ui.getByRole("button", { name: "Начать бой" }));
    act(() => {
      jest.advanceTimersByTime(100);
    });
    fireEvent.change(ui.getByRole("combobox", { name: "Скорость боя" }), {
      target: { value: "160" },
    });
    act(() => {
      jest.advanceTimersByTime(159);
    });
    expect(step).not.toHaveBeenCalled();
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(step).toHaveBeenCalledTimes(1);
    expect(store.preferences.getSnapshot().battleSpeed).toBe(160);
    fireEvent.click(ui.getByRole("button", { name: "Пауза" }));
    fireEvent.change(ui.getByRole("combobox", { name: "Скорость боя" }), {
      target: { value: "900" },
    });
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(step).toHaveBeenCalledTimes(1);
  });

  test("autostart still waits for the player's choice in manual mode", () => {
    const game = WorldGame.create("Ручной автозапуск", "Knight", 93208);
    game.save.hero.combatMode = "manual";
    game.beginDuel().session.nextActorId = "hero";
    const store = storeFor(game);
    store.preferences.update({ autoStartBattle: true });
    const step = jest.spyOn(game, "stepPendingBattle");
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(step).not.toHaveBeenCalled();
    fireEvent.click(ui.getByRole("button", { name: "Обычная атака" }));
    expect(step).toHaveBeenCalledTimes(1);
  });

  test("the bracket advances the actual draw at each round and retains the champion after the final", () => {
    const game = WorldGame.create("Путь", "Knight", 10005);
    game.save.worldDay = game.registerTournament(ARENAS[0].id);
    const first = game.beginTournament(ARENAS[0].id);
    const store = storeFor(game);
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    const click = (name: string) =>
      fireEvent.click(ui.getByRole("button", { name }));
    for (let round = 1; round <= 3; round++) {
      const pending = game.currentPendingBattle()!;
      const key = `${round}-${pending.tournament!.pairIndex + 1}`;
      click("Сетка");
      const active = () => document.querySelector(".bracket-game.live-match");
      expect(active()?.getAttribute("data-match")).toBe(key);
      expect(active()?.textContent).toContain(pending.enemy.name);
      click("Закрыть сведения");
      pending.session.enemy.health = 0;
      pending.session.winnerId = "hero";
      click("Пропустить бой");
      click("Сетка");
      expect(
        document.querySelector(`[data-match="${key}"] .won`)?.textContent,
      ).toContain("Путь");
      expect(document.querySelectorAll(".bracket-game")).toHaveLength(7);
      if (round < 3) {
        expect(
          active()?.closest(".bracket-round")?.getAttribute("data-round"),
        ).toBe(String(round + 1));
        expect(active()?.textContent).toContain(
          game.currentPendingBattle()!.enemy.name,
        );
        click("Закрыть сведения");
        click("Следующий бой");
      } else {
        expect(active()).toBeNull();
        expect(
          document.querySelector(".bracket-champion")?.textContent,
        ).toContain("Путь");
        expect(document.querySelectorAll(".bracket-game .won")).toHaveLength(7);
        expect(
          document.querySelector('[data-round="1"]')?.textContent,
        ).toContain(first.enemy.name);
      }
    }
  });

  test("awards the crown on screen when the hunter takes first place", () => {
    const game = WorldGame.create("Претендент", "Knight", 2014);
    game.save.eliteLeagueMemberIds[1] = "hero";
    const pending = game.beginLegendHunt();
    pending.session.winnerId = "hero";
    pending.session.enemy.health = 0;
    render(
      <GameProvider store={storeFor(game)}>
        <BattleDialog />
      </GameProvider>,
    );
    expect(game.heroEliteRank()).toBe(1);
    expect(
      document.querySelector('[data-ending="coronation"] .victory-crown'),
    ).toBeTruthy();
    expect(document.querySelector("#battle-result")?.textContent).toContain(
      "первое место в элите",
    );
  });

  test("a successful defence at rank one does not repeat the coronation", () => {
    const game = WorldGame.create("Король", "Monk", 254);
    game.save.eliteLeagueMemberIds[0] = "hero";
    game.save.pendingEliteChallengeId = game.save.eliteLeagueMemberIds[1];
    const pending = game.beginLegendDefense(false);
    pending.session.winnerId = "hero";
    pending.session.enemy.health = 0;
    render(
      <GameProvider store={storeFor(game)}>
        <BattleDialog />
      </GameProvider>,
    );
    expect(game.heroEliteRank()).toBe(1);
    expect(document.querySelector('[data-ending="victory"]')).toBeTruthy();
    expect(document.querySelector(".victory-crown")).toBeNull();
  });

  test("a lethal tournament result shows the fallen fighter instead of a kneeling opponent", () => {
    const game = WorldGame.create("Победитель", "Monk", 324);
    game.save.worldDay = game.registerTournament(ARENAS[0].id);
    const pending = game.beginTournament(ARENAS[0].id);
    pending.session.winnerId = "hero";
    pending.session.enemy.health = 0;
    const battle = { ...pendingBattleReport(pending), enemyDied: true };
    jest
      .spyOn(game, "finalizePendingBattle")
      .mockReturnValue({ status: "complete", battle });
    render(
      <GameProvider store={storeFor(game)}>
        <BattleDialog />
      </GameProvider>,
    );
    expect(
      document.querySelector(
        '[data-ending="death"] .right [data-pose="fallen"]',
      ),
    ).toBeTruthy();
    expect(document.querySelector('[data-pose="kneeling"]')).toBeNull();
    expect(document.querySelector("#battle-result")?.textContent).toContain(
      "Противник погиб",
    );
  });

  test("the finish stays visible and the next round scrolls only the modal body", () => {
    const game = WorldGame.create("Прокрутка итогов", "Knight", 93205);
    game.save.hero.combatMode = "manual";
    game.save.worldDay = game.registerTournament(ARENAS[0].id);
    const pending = game.beginTournament(ARENAS[0].id);
    const next = structuredClone(pending);
    next.id = `${pending.id}-next-round`;
    next.session.nextActorId = "hero";
    pending.session.winnerId = "hero";
    pending.session.enemy.health = 0;
    const battle = pendingBattleReport(pending);
    jest.spyOn(game, "finalizePendingBattle").mockImplementation(() => {
      game.save.pendingBattle = next;
      return { status: "next-battle", battle, pendingBattle: next };
    });
    const modalScroll = jest.spyOn(
      dom.window.HTMLElement.prototype,
      "scrollTo",
    );
    const pageScroll = jest
      .spyOn(window, "scrollTo")
      .mockImplementation(() => undefined);
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 1180,
    });
    const store = storeFor(game);
    const ui = render(
      <GameProvider store={store}>
        <BattleDialog />
      </GameProvider>,
    );
    const viewport = document.querySelector<HTMLElement>(".react-modal-body")!;
    expect(ui.getByRole("button", { name: "Следующий бой" })).toBeTruthy();
    expect(modalScroll).toHaveBeenLastCalledWith({
      top: 0,
      behavior: "instant",
    });
    expect(viewport.scrollTop).toBe(0);
    expect(
      document.querySelector(".arena-scene")?.getAttribute("data-ending"),
    ).toBe("victory");
    expect(document.querySelector('[data-pose="kneeling"]')).toBeTruthy();
    expect(
      modalScroll.mock.contexts.every((element) => element === viewport),
    ).toBe(true);
    expect(pageScroll).not.toHaveBeenCalled();
    expect(window.scrollY).toBe(1180);
    modalScroll.mockClear();
    fireEvent.click(ui.getByRole("button", { name: "Следующий бой" }));
    expect(document.querySelector(".react-modal-body")).toBe(viewport);
    expect(document.getElementById("battle-result")).toBeNull();
    expect(modalScroll).toHaveBeenCalledTimes(1);
    expect(modalScroll).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(modalScroll.mock.contexts[0]).toBe(viewport);
    expect(viewport.scrollTop).toBe(0);
    expect(pageScroll).not.toHaveBeenCalled();
    expect(window.scrollY).toBe(1180);
    ui.unmount();
    store.dispose();
  });

  test("all six loot notifications appear in order and pause while hovered", () => {
    const game = WorldGame.create("Шесть находок", "Knight", 93203);
    const store = storeFor(game);
    const template = game.save.hero.inventory[0];
    const items = Array.from({ length: 6 }, (_, index) => ({
      ...template,
      id: `six-items-${index}`,
      name: `Находка ${index + 1}`,
    }));
    game.save.hero.inventory.push(...items);
    store.queueLoot(items);
    const ui = render(
      <GameProvider store={store}>
        <LootNotifications />
      </GameProvider>,
    );
    expect(ui.getByText("Находка 1")).toBeTruthy();
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(ui.getByText("Находка 2")).toBeTruthy();
    fireEvent.mouseEnter(document.getElementById("loot-reminder")!);
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    expect(ui.getByText("Находка 2")).toBeTruthy();
    fireEvent.mouseLeave(document.getElementById("loot-reminder")!);
    for (let expected = 3; expected <= 6; expected += 1) {
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      expect(ui.getByText(`Находка ${expected}`)).toBeTruthy();
    }
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(store.getSnapshot().loot).toHaveLength(0);
    expect(document.getElementById("loot-reminder")).toBeNull();
  });
});
