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
      "9be637165cdf18b5d897e2aa400712a63f34e339d1ebf8ed9be3116852d56244",
    );
    game.save.hero.temperingMarks = 10;
    game.save.hero.arenaWins[1] = 1;
    game.upgradeItem(game.save.hero.inventory[0].id);
    game.equipBest("set");
    game.setLootTarget({ slot: "weapon" });
    expect(hash()).toBe(
      "7a1301711059952a7b3db6e303f1873e3acc44f4692a200acfc2c6b907a6797a",
    );
    game.duel();
    expect(hash()).toBe(
      "7246b275d9f178ff3961a3bda6c60cbf7cc399fd3662157b1bae2a2cb1ad7b31",
    );
    game.save.hero.level = 8;
    game.save.hero.highestArena = 1;
    game.startExpedition(DUNGEONS[0].id);
    game.advanceExpeditionNode(game.reachableExpeditionNodes()[0].id);
    if (game.save.activeExpedition) game.retreatExpedition();
    expect(hash()).toBe(
      "6753a6574721fd53de6d55e4f9ed3958d616e0e2720180e40f15f2257ac078e7",
    );
    game.save.lastSimulatedAt = now - 14 * 600000;
    game.simulateElapsed(now);
    expect(hash()).toBe(
      "2e477345f8fc01e7e31e5fba4834177571da7e288b41ce6f942019569748073f",
    );
    game.save.worldDay = game.save.worldSeason!.endsDay;
    game.save.lastSimulatedAt = now - 600000;
    game.simulateElapsed(now);
    expect(hash()).toBe(
      "b5c5541ae5631bd9ff66401a3d4de45d59a9c08846dbc816895c999bd862ec90",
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
    ).toBe("fc30152a75def19fe536aa5c066e6f020d947723cb24bb40ee7c9e7d4c83742f");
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
