import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { WorldGame } from "../src/gameplay/core/WorldGame";
import { ARENAS, DUNGEONS } from "../src/catalogs/WorldCatalog";
import { ERA_LAWS, LEGACY_BOONS } from "../src/catalogs/NewGamePlusCatalog";

describe("world service determinism", () => {
  afterEach(() => jest.restoreAllMocks());

  test("preserves complete save and RNG checkpoints under the current combat rules", () => {
    const now = 1750000000000;
    jest.spyOn(Date, "now").mockReturnValue(now);
    const game = WorldGame.create("Аудит", "Knight", now);
    const hash = () =>
      createHash("sha256").update(JSON.stringify(game.save)).digest("hex");
    expect(hash()).toBe(
      "cf2f91543ec4139bb1d7cd1bef75b6b8a3af180920917e55653dede103aa395f",
    );
    game.save.hero.temperingMarks = 10;
    game.save.hero.arenaWins[1] = 1;
    game.upgradeItem(game.save.hero.inventory[0].id);
    game.equipBest("set");
    game.setLootTarget({ slot: "weapon" });
    expect(hash()).toBe(
      "1c8d478b9be0a6be16983726b5a87c5473f8e3758ea22e208d70dbb73f09688e",
    );
    game.duel();
    expect(hash()).toBe(
      "0322cff0cc5cc42b608f4f683870ede52d40bb7e07311b288f0cf4780efa625a",
    );
    game.save.hero.level = 8;
    game.save.hero.highestArena = 1;
    game.startExpedition(DUNGEONS[0].id);
    game.advanceExpeditionNode(game.reachableExpeditionNodes()[0].id);
    if (game.save.activeExpedition) game.retreatExpedition();
    expect(hash()).toBe(
      "315774b8edc912553efb0bcdc05b93e75f2eeeab70b85179e1ea25a3fb4ce951",
    );
    game.save.lastSimulatedAt = now - 14 * 600000;
    game.simulateElapsed(now);
    expect(hash()).toBe(
      "99b6f8f6ceb4bb1b58193dabbdfde694f7507951c921c862a4443434045d4e3f",
    );
    game.save.worldDay = game.save.worldSeason!.endsDay;
    game.save.lastSimulatedAt = now - 600000;
    game.simulateElapsed(now);
    expect(hash()).toBe(
      "0fabf1ac22ecd12884c0b4cb17d9cac406c510f9a63023a777f05ef1e94815b1",
    );
    game.save.hero.highestArena = ARENAS.length - 1;
    game.save.hero.arenaWins[ARENAS.length - 1] = 1;
    game.save.hero.crownLeagueWins = 1;
    game.save.hero.legendDefenses = 1;
    game.save.eliteLeagueMemberIds = [
      "hero",
      ...game.save.eliteLeagueMemberIds.filter((id) => id !== "hero"),
    ].slice(0, 30);
    game.save.eliteRatings.hero = 4000;
    const status = game.newGamePlusStatus();
    const next = game.beginNewChronicle(
      {
        name: "Наследник",
        classId: "Knight",
        boonId: LEGACY_BOONS.find(
          (boon) => boon.sealCost <= status.availableSeals,
        )!.id,
        lawIds: ERA_LAWS.slice(0, status.lawLimit).map((law) => law.id),
        heirloomItemId: game.heirloomCandidates()[0]?.id,
      },
      now + 1,
    );
    expect(
      createHash("sha256").update(JSON.stringify(next.save)).digest("hex"),
    ).toBe("748f2418f18d38d26ba951152cd07318355fdc600e3977e4f867587dc8f3f289");
  });

  test.each([
    "equipment/HeroEquipmentService",
    "equipment/ShopService",
    "world/ContractService",
    "world/WorldPopulationService",
    "world/SeasonService",
    "progression/ChronicleTransition",
    "dungeons/ExpeditionService",
    "combat/BattleFinalizationService",
    "tournaments/TournamentService",
    "world/NpcSimulationService",
  ])("%s does not depend on the WorldGame facade", (module) => {
    const source = readFileSync(`src/gameplay/${module}.ts`, "utf8");
    expect(source).not.toMatch(/from\s+["'][^"']*\/WorldGame["']/);
    expect(source).not.toMatch(/(?:from\s*|import\s*\()["'][A-Za-z]:[/\\]/);
  });
});
