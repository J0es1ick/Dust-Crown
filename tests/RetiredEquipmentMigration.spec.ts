import { WorldGame } from "../src/gameplay/core/WorldGame";
import { HERO_CLASSES } from "../src/gameplay/core/WorldGameConfig";
import { ITEM_TEMPLATES } from "../src/catalogs/WorldCatalog";
import { createItem } from "../src/factories/ItemFactory";
import { SeededRandom } from "../src/gameplay/core/RandomSource";
import type {
  EquipmentItem,
  EquipmentSlot,
  HeroClass,
} from "../src/gameplay/core/WorldTypes";
import { removeRetiredCampaignEquipment } from "../src/gameplay/save/RetiredEquipmentMigration";
import {
  exportWorldSave,
  parseWorldSave,
} from "../src/gameplay/save/WorldSaveStorage";

function trophy(classId: HeroClass, slot: EquipmentSlot): EquipmentItem {
  return {
    ...createItem(12, {
      classId,
      slot,
      rarity: "mythic",
      randomSource: new SeededRandom(718),
    }),
    id: `champion-1-${classId}-${slot}`,
    templateId: `champion-${classId}-0`,
    name: "Алый трофей",
    setId: `champion-${classId}`,
    stats: { health: 250, attack: 90 },
    enhancement: 2,
    relicRenown: 90,
    relicTier: 2,
    relicPath: "might",
    relicName: "Алый трофей · Клятва",
    relicHistory: ["Победа на арене"],
    relicFeats: ["tournament"],
  };
}

describe("Retired campaign equipment migration", () => {
  test.each(HERO_CLASSES)(
    "converts every slot for %s without changing identity or earned progression",
    (classId) => {
      const save = WorldGame.create("Чемпион", classId, 871).save;
      const slots: EquipmentSlot[] = [
        "weapon",
        "offhand",
        "head",
        "chest",
        "hands",
        "feet",
      ];
      save.hero.inventory = slots.map((slot) => trophy(classId, slot));
      save.hero.equipped = Object.fromEntries(
        save.hero.inventory.map((item) => [item.slot, item.id]),
      );
      Object.assign(save.hero, {
        background: "exile",
        championArenaIds: ["lower-city"],
      });
      save.discoveredItems = save.hero.inventory.map((item) => item.templateId);
      const before = structuredClone(save);
      removeRetiredCampaignEquipment(save);
      expect(save.hero).not.toHaveProperty("background");
      expect(save.hero).not.toHaveProperty("championArenaIds");
      expect(save.hero.equipped).toEqual(before.hero.equipped);
      expect(save.randomSnapshots).toEqual(before.randomSnapshots);
      for (const item of save.hero.inventory) {
        expect(
          ITEM_TEMPLATES.some((template) => template.id === item.templateId),
        ).toBe(true);
        expect(
          item.allowedClasses === "all" ||
            item.allowedClasses.includes(classId),
        ).toBe(true);
        expect(item.setId?.startsWith("champion-") ?? false).toBe(false);
        expect(item.stats).not.toEqual({ health: 250, attack: 90 });
        expect(item).toMatchObject({
          enhancement: 2,
          relicRenown: 90,
          relicTier: 2,
          relicPath: "might",
          relicHistory: ["Победа на арене"],
          relicFeats: ["tournament"],
          level: 12,
        });
        expect(item.relicName).toBe(`${item.name} · Клятва`);
      }
      const once = JSON.stringify(save);
      removeRetiredCampaignEquipment(save);
      expect(JSON.stringify(save)).toBe(once);
      const normalized = parseWorldSave(exportWorldSave(save));
      expect(parseWorldSave(exportWorldSave(normalized)).hero.inventory).toEqual(normalized.hero.inventory);
    },
  );

  test("keeps relic ownership copies consistent and an active battle resumable", () => {
    let game = WorldGame.create("Чемпион", "Knight", 872);
    const item = trophy("Knight", "weapon");
    item.worldRelicId = "old-relic";
    game.save.hero.inventory.push(item);
    game.save.hero.equipped.weapon = item.id;
    game.save.worldRelics = [
      {
        id: "old-relic",
        item: structuredClone(item),
        createdDay: 1,
        status: "wielded",
        currentOwnerId: "hero",
        currentOwnerName: game.save.hero.name,
        formerOwners: [],
        history: [],
      },
    ];
    game.beginDuel();
    game.stepPendingBattle();
    const pending = structuredClone(game.save.pendingBattle!);
    game = WorldGame.restore(parseWorldSave(exportWorldSave(game.save)));
    expect(game.save.pendingBattle!.session.hero.health).toBe(
      pending.session.hero.health,
    );
    expect(game.save.pendingBattle!.session.turns).toEqual(
      pending.session.turns,
    );
    expect(game.save.pendingBattle!.session.hero.setCounts).not.toHaveProperty(
      "champion-Knight",
    );
    expect(game.save.worldRelics![0].item.templateId).toBe(
      game.save.hero.inventory.find((entry) => entry.id === item.id)!
        .templateId,
    );
    expect(game.save.hero.equipped.weapon).toBe(item.id);
    game.abortPendingBattle();
    expect(game.save.pendingBattle).toBeUndefined();
    expect(game.save.worldDay).toBe(2);
  });
});
