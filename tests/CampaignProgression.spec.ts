import { ARENAS } from "../src/catalogs/WorldCatalog";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { BattleSession } from "../src/gameplay/combat/AdvancedBattle";
import { validateWorldSave } from "../src/gameplay/save/WorldSaveValidation";
import { campaignStage } from "../src/gameplay/progression/CampaignProgression";
import {
  isWorldPageAvailable,
  type WorldPageId,
} from "../src/web/react/app/routing/WorldPageCatalog";

function restore(game: WorldGame): WorldGame {
  const save = JSON.parse(JSON.stringify(game.save));
  expect(validateWorldSave(save)).toEqual({ valid: true, issues: [] });
  return WorldGame.restore(save);
}
function championship(game: WorldGame, index: number): WorldGame {
  const arena = ARENAS[index];
  game.save.worldDay = game.registerTournament(arena.id);
  game.beginTournament(arena.id);
  while (game.save.pendingBattle) {
    game = restore(game);
    const pending = game.save.pendingBattle!;
    const session = new BattleSession(pending.session);
    session.forfeit(pending.enemyId);
    pending.session = session.snapshot();
    game.finalizePendingBattle();
  }
  return game;
}

describe("Classic campaign discovery", () => {
  test("keeps the classic championship requirement and ordinary rewards across round reloads", () => {
    let game = WorldGame.create("Путник", "Knight", 88202);
    game.save.hero.level = 40;
    game = championship(game, 0);
    expect(game.save.hero.highestArena).toBe(0);
    for (let win = 1; win < ARENAS[0].winsToAdvance; win++)
      game = championship(game, 0);
    expect(game.save.hero.highestArena).toBe(1);
    expect(
      game.save.hero.inventory.some((item) =>
        item.templateId.startsWith("champion-"),
      ),
    ).toBe(false);
    expect(game.save.hero).not.toHaveProperty("background");
    expect(game.save.hero).not.toHaveProperty("championArenaIds");
    const finished = JSON.stringify(game.save);
    expect(() => game.finalizePendingBattle()).toThrow();
    expect(JSON.stringify(game.save)).toBe(finished);
  });
  test("opens each group at its arena and rejects invalid saves", () => {
    const game = WorldGame.create("Путник", "Monk", 88205);
    const available = (page: WorldPageId) =>
      isWorldPageAvailable(page, (id) => game.isFeatureUnlocked(id), game.save);
    expect(available("hero")).toBe(true);
    expect(available("settings")).toBe(true);
    for (const page of [
      "shop",
      "arsenal",
      "skills",
      "chronicle",
      "leaders",
    ] as const)
      expect(available(page)).toBe(false);
    for (const [stage, pages] of [
      [1, ["shop", "arsenal", "skills", "forge"]],
      [2, ["chronicle", "contracts", "legacy", "collections"]],
      [3, ["leaders", "fighters"]],
      [4, ["relics"]],
    ] as const) {
      game.save.hero.highestArena = stage;
      game.save.hero.arenaWins = ARENAS.map((_, index) =>
        index < stage ? 4 : 0,
      );
      expect(campaignStage(game.save)).toBe(stage);
      for (const page of pages) expect(available(page)).toBe(true);
      expect(available("elite")).toBe(false);
    }
    expect(validateWorldSave({ ...game.save, journey: {} }).valid).toBe(false);
  });
});
