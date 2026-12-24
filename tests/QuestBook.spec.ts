import { WorldGame } from "../src/gameplay/core/WorldGame";
import { questEntries } from "../src/web/react/features/quests/entries";
import { completeTrace } from "../src/gameplay/progression/Traces";
import {
  exportWorldSave,
  parseWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";
import { settlePromise } from "../src/gameplay/world/FighterStories";

function campaign() {
  const game = WorldGame.create("Путник", "Knight", 1000);
  game.save.hero.arenaWins[0] = 1;
  game.save.hero.highestArena = 3;
  return WorldGame.restore(game.save);
}
describe("quest book", () => {
  test("recovers trace progress from a prior save, supports non-linear clues, and hides later spoilers", () => {
    const game = campaign();
    const s = game.save;
    const find = () => questEntries(game).find((e) => e.id === "story-roster");
    expect(find()).toMatchObject({
      chapter: "new",
      category: "story",
      place: "tournaments-section",
    });
    s.hero.dungeonWins = 1;
    s.traces = { read: { mail: 1 } };
    expect(find()).toMatchObject({
      chapter: "active",
      place: "tournaments-section",
    });
    expect(completeTrace(s, "roster", undefined, "Страж")).toBe(true);
    expect(find()).toMatchObject({
      chapter: "active",
      place: "forge",
      progress: "2 / 3",
    });
    expect(find()?.notes?.[0].title).toContain("Страж");
    expect(completeTrace(s, "brand")).toBe(true);
    expect(find()).toMatchObject({ chapter: "archive", progress: "3 / 3" });
    expect(find()?.place).toBeUndefined();
    expect(questEntries(game).some((e) => e.id === "story-register")).toBe(
      false,
    );
    s.legacy.cycle = 2;
    expect(find()).toBeUndefined();
  });

  test("records the player's opinion and never completes a story by opening the journal", () => {
    const game = campaign();
    game.save.traces = {
      read: { wardens: 1, "free-company": 1, "red-ledger": 1 },
    };
    const before = JSON.stringify(game.save);
    const find = () => questEntries(game).find((e) => e.id === "story-wardens");
    expect(find()?.next).toContain("Спор у стойки");
    expect(JSON.stringify(game.save)).toBe(before);
    expect(
      completeTrace(game.save, "verdict", undefined, undefined, "red-ledger"),
    ).toBe(true);
    expect(find()).toMatchObject({ chapter: "archive", category: "side" });
    expect(find()?.notes?.[3].text).toContain("за правду");
  });

  test("separates active orders, expired offers and persisted outcomes", () => {
    const game = campaign(),
      s = game.save;
    const offer = s.contractOffers[0];
    const find = () => questEntries(game).find((e) => e.id === offer.id);
    expect(find()).toMatchObject({ chapter: "new", category: "contracts" });
    game.acceptContract(offer.id, "honor");
    expect(find()).toMatchObject({
      chapter: "active",
      category: "contracts",
      due: offer.expiresDay,
    });
    game.abandonContract();
    expect(find()).toBeUndefined();
    const restored = WorldGame.restore(parseWorldSave(exportWorldSave(s)));
    expect(questEntries(restored)).toContainEqual(
      expect.objectContaining({
        chapter: "archive",
        title: offer.title,
        category: "contracts",
        progress: "Отказ",
      }),
    );
    const other = restored.save.contractOffers[0];
    restored.acceptContract(other.id, "honor");
    restored.save.worldDay = other.expiresDay + 1;
    const refreshed = WorldGame.restore(restored.save);
    expect(questEntries(refreshed)).toContainEqual(
      expect.objectContaining({
        chapter: "archive",
        title: other.title,
        progress: "Срок истёк",
      }),
    );
    expect(questEntries(refreshed).some((q) => q.id === other.id)).toBe(false);
  });

  test("follows a master from the first clue to the decision after the fight", () => {
    const game = campaign(),
      s = game.save;
    s.hero.duelWins = 25;
    s.hero.level = 10;
    s.dungeonClears.catacombs = 1;
    const find = () =>
      questEntries(game).find((e) => e.id === "master-iron-widow");
    expect(find()).toMatchObject({
      chapter: "new",
      category: "duels",
      place: "forge",
    });
    s.blades = { clues: ["Осколок щита"] };
    expect(find()).toMatchObject({
      chapter: "active",
      place: "daily-actions-section",
    });
    s.blades.clues!.push("Свидетель");
    expect(find()?.place).toBe("bosses-section");
    s.defeatedBosses.push("iron-widow");
    expect(find()?.next).toContain("судьбу");
    s.blades.fates = { "iron-widow": "spare" };
    expect(find()?.next).toContain("Кольца вдовы");
    completeTrace(s, "iron-widow");
    expect(find()?.chapter).toBe("archive");
  });

  test("includes the last day of a promise and keeps the outcome", () => {
    const game = campaign(),
      s = game.save;
    const fighter = s.enemies[0];
    s.rendezvous = { fighterId: fighter.id, until: s.worldDay };
    expect(questEntries(game)).toContainEqual(
      expect.objectContaining({
        id: "meeting",
        category: "side",
        title: fighter.name,
        due: s.worldDay,
      }),
    );
    settlePromise(s, fighter.id);
    expect(questEntries(game)).toContainEqual(
      expect.objectContaining({
        chapter: "archive",
        title: fighter.name,
        kind: "Договорённость",
      }),
    );
  });
});
