import { WorldGame } from "../src/gameplay/core/WorldGame";
import {
  startChapter,
  finishChapter,
  existingChronicle,
  nextLandmark,
} from "../src/gameplay/progression/FirstChronicle";
import { ARENAS } from "../src/catalogs/WorldCatalog";
import { storyLines } from "../src/web/react/features/onboarding/Stories";

function reload(game: WorldGame) {
  return WorldGame.restore(JSON.parse(JSON.stringify(game.save)));
}

describe("the first chronicle", () => {
  test.each([
    [13, 8],
    [1, 4],
    [4, 2],
    [7, 1],
  ])(
    "plays and saves the real first cup, seed %i",
    (seed, placement) => {
      let game = WorldGame.create("Роланд", "Swordsman", seed);
      startChapter(game, "barracks");
      const guide = game.save.story!.guideId;
      expect(game.leaderboard(10).some((f) => f.id === guide)).toBe(true);
      game.save.story!.line = 2;
      game = reload(game);
      expect(game.save.story).toMatchObject({
        line: 2,
        chapter: "barracks",
        guideId: guide,
      });
      expect(game.simulateElapsed(Date.now())).toBe(0);
      expect(game.beginOpeningCup().tournament!.participantIds).toHaveLength(8);
      expect(() => game.beginOpeningCup()).toThrow();
      for (let i = 0; i < 3 && game.currentPendingBattle(); i++) {
        game.stepPendingBattle();
        game = reload(game);
        expect(game.save.story?.chapter).toBe("cup");
        while (!game.currentPendingBattle()!.session.winnerId)
          game.stepPendingBattle();
        game.finalizePendingBattle();
      }
      game = reload(game);
      expect(game.save.worldDay).toBe(2);
      expect(game.save.story).toMatchObject({
        chapter: "debrief",
        placement,
        guideId: guide,
      });
      expect(game.save.hero.arenaWins[0]).toBe(placement === 1 ? 1 : 0);
      expect(game.save.story!.cupOpponent).toBeTruthy();
      expect(storyLines(game.save, "debrief", "Флинт").join(" ")).toContain(
        game.save.story!.cupOpponent,
      );
      expect(
        storyLines(game.save, "debrief", "Флинт")[0].includes(
          "Кубок с первой попытки",
        ),
      ).toBe(placement === 1);
      expect(game.simulateElapsed(game.save.lastSimulatedAt + 3_600_000)).toBe(
        0,
      );
      finishChapter(game);
      expect(nextLandmark(game.save)).toBe("tour");
      game.save.story!.line = 3;
      game = reload(game);
      expect(game.save.story).toMatchObject({
        chapter: "tour",
        line: 3,
        guideId: guide,
      });
      expect(game.simulateElapsed(game.save.lastSimulatedAt + 3_600_000)).toBe(
        0,
      );
      expect(game.save.worldDay).toBe(2);
      finishChapter(game);
      expect(nextLandmark(game.save)).toBeUndefined();
      expect(() => game.beginOpeningCup()).toThrow();
    },
    20000,
  );
  test("the guide survives background fights only while leading the city tour", () => {
    // At seed 29 the guide loses a lethal bout during the training day.
    function beginTour() {
      const game = WorldGame.create("Роланд", "Swordsman", 29);
      startChapter(game, "barracks");
      game.beginOpeningCup();
      game.runPendingBattleAutomatically();
      finishChapter(game);
      expect(game.save.story?.chapter).toBe("tour");
      return game;
    }
    const game = beginTour();
    const id = game.save.story!.guideId;
    const guide = (world: WorldGame) =>
      world.save.enemies.find((f) => f.id === id);
    const unescorted = beginTour();
    finishChapter(unescorted);
    unescorted.train();
    expect(guide(unescorted)?.alive).toBe(false);

    game.train();
    expect(guide(game)?.alive).toBe(true);
    game.duel();
    expect(guide(game)?.alive).toBe(true);
    expect(game.save.story?.guideId).toBe(id);
  });
  test("changes the speaker only when the guide dies and acknowledges each road once", () => {
    const game = WorldGame.create("Роланд", "Knight", 1);
    startChapter(game, "barracks");
    const guide = game.save.story!.guideId;
    finishChapter(game);
    expect(game.currentPendingBattle()).toBeUndefined();
    for (let i = 1; i < ARENAS.length; i++) {
      game.save.hero.highestArena = i;
      expect(nextLandmark(game.save)).toBe("road");
      if (i === 2) game.save.enemies.find((e) => e.id === guide)!.alive = false;
      startChapter(game, "road");
      expect(game.save.story!.guideId === guide).toBe(i === 1);
      expect(game.save.story!.firstGuideId).toBe(guide);
      expect(storyLines(game.save, "road", "Глашатай").length).toBeGreaterThan(
        1,
      );
      finishChapter(game);
      expect(nextLandmark(game.save)).toBeUndefined();
    }
    game.save.hero.arenaWins[ARENAS.length - 1] = 1;
    expect(nextLandmark(game.save)).toBe("royal");
    startChapter(game, "royal");
    finishChapter(game);
    expect(nextLandmark(game.save)).toBeUndefined();
  });
  test("keeps a road tour in the save while actions advance the day", () => {
    const game = WorldGame.create("Путник", "Knight", 9);
    game.save.story = existingChronicle(game.save);
    game.save.hero.highestArena = 1;
    game.save.hero.arenaWins[0] = ARENAS[0].winsToAdvance;
    startChapter(game, "road");
    game.save.story.line = 1;
    startChapter(game, "road-tour");
    expect(game.save.story.line).toBe(0);
    game.save.story.line = 4;
    const saved = reload(game);
    expect(nextLandmark(saved.save)).toBe("road-tour");
    expect(saved.save.story).toMatchObject({
      stage: 1,
      line: 4,
      guideId: game.save.story.guideId,
    });
    expect(saved.simulateElapsed(saved.save.lastSimulatedAt + 1_200_001)).toBe(
      0,
    );
    saved.save.hero.highestArena = 2;
    finishChapter(saved);
    expect(saved.hasSeenTutorial("forge")).toBe(true);
    expect(nextLandmark(saved.save)).toBe("road");
    startChapter(saved, "road");
    startChapter(saved, "road-tour");
    saved.save.hero.arenaWins[1] = ARENAS[1].winsToAdvance;
    finishChapter(saved);
    expect(saved.hasSeenTutorial("contracts")).toBe(true);
    expect(saved.hasSeenTutorial("equipment-legacy")).toBe(true);
    expect(nextLandmark(saved.save)).toBeUndefined();
  });

  test("keeps older saves at their existing landmark and leaves later eras alone", () => {
    const game = WorldGame.create("Роланд", "Knight", 42);
    game.save.hero.highestArena = 3;
    game.save.story = existingChronicle(game.save);
    expect(nextLandmark(game.save)).toBeUndefined();
    game.save.legacy.cycle = 2;
    game.save.hero.highestArena = 4;
    startChapter(game, "world");
    expect(game.save.story.chapter).toBeUndefined();
    expect(nextLandmark(game.save)).toBeUndefined();
    expect(() => game.beginOpeningCup()).toThrow();
  });
  test.each([2, 3, 7])(
    "an old face is recognised just once in era %i",
    (cycle) => {
      let game = WorldGame.create("Ивар", "Knight", 112);
      game.save.legacy.cycle = cycle;
      const veteran = game.save.enemies.find((e) => e.alive)!;
      veteran.carriedFromCycle = cycle - 1;
      expect(nextLandmark(game.save)).toBeUndefined();
      startChapter(game, "recognition");
      expect(game.save.story?.guideId).toBe(veteran.id);
      expect(nextLandmark(game.save)).toBe("recognition");
      game.save.story!.line = 2;
      game = reload(game);
      expect(game.simulateElapsed(game.save.lastSimulatedAt + 3_600_000)).toBe(
        0,
      );
      expect(storyLines(game.save, "recognition", veteran.name)[2]).toContain(
        "без меня",
      );
      finishChapter(game);
      game.save.hero.highestArena = 2;
      expect(nextLandmark(game.save)).toBeUndefined();
      expect(game.save.pendingBattle).toBeUndefined();
      expect(game.save.worldDay).toBe(1);
    },
  );
  test("cannot restore a tournament without the actual pending bout", () => {
    const game = WorldGame.create("Роланд", "Monk", 35);
    startChapter(game, "barracks");
    game.save.story!.chapter = "cup";
    expect(() => reload(game)).toThrow(/знакомства/);
  });
});
