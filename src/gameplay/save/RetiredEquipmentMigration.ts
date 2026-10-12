import { CLASS_DEFINITIONS, ITEM_TEMPLATES } from "../../catalogs/WorldCatalog";
import { RELIC_PATHS } from "../../catalogs/WorldExpansionCatalog";
import { calculateItemPrice, createItem } from "../../factories/ItemFactory";
import { SeededRandom } from "../core/RandomSource";
import type {
  BattleReport,
  CombatantSnapshot,
  EquipmentItem,
  GameSave,
  HeroClass,
  Stats,
} from "../core/WorldTypes";

function replaceTrophy(item: EquipmentItem): void {
  if (!item.templateId.startsWith("champion-")) return;
  const classId = item.templateId.split("-")[1] as HeroClass;
  if (!(classId in CLASS_DEFINITIONS)) return;
  const template = ITEM_TEMPLATES.find(
    (entry) =>
      entry.slot === item.slot &&
      !entry.exclusiveToBoss &&
      !entry.exclusiveToElite &&
      !entry.exclusiveToFaction &&
      (entry.allowedClasses === "all" ||
        entry.allowedClasses.includes(classId)),
  );
  if (!template) return;
  const enhancement = Math.min(5, Math.max(0, item.enhancement ?? 0));
  const replacement = createItem(Math.max(1, item.level - enhancement), {
    classId,
    templateId: template.id,
    rarity: item.rarity,
    randomSource: new SeededRandom(`retired-trophy:${item.id}`),
  });
  for (let step = 0; step < enhancement; step++) {
    replacement.stats = Object.fromEntries(
      Object.entries(replacement.stats).map(([stat, value]) => [
        stat,
        Math.max(Number(value) + 1, Math.ceil(Number(value) * 1.08)),
      ]),
    );
  }
  for (let tier = 1; tier <= Math.min(3, item.relicTier ?? 0); tier++) {
    replacement.stats = Object.fromEntries(
      Object.entries(replacement.stats).map(([stat, value]) => [
        stat,
        Math.max(
          Number(value) + 1,
          Math.round(Number(value) * (1 + [0, 0.04, 0.06, 0.08][tier])),
        ),
      ]),
    );
  }
  const path = RELIC_PATHS.find((entry) => entry.id === item.relicPath);
  for (const [stat, value] of Object.entries(path?.stats ?? {})) {
    const key = stat as keyof Stats;
    replacement.stats[key] = (replacement.stats[key] ?? 0) + Number(value);
  }
  if (item.relicName)
    item.relicName = item.relicName.replace(item.name, replacement.name);
  item.templateId = replacement.templateId;
  item.name = replacement.name;
  item.stats = replacement.stats;
  item.allowedClasses = replacement.allowedClasses;
  item.price = calculateItemPrice(item.level, item.rarity);
  item.setId = replacement.setId;
  item.affix = replacement.affix;
  item.grantedSkillId = replacement.grantedSkillId;
}

function removeSetEffects(fighter: CombatantSnapshot): void {
  for (const id of Object.keys(fighter.setCounts ?? {})) {
    if (id.startsWith("champion-")) delete fighter.setCounts![id];
  }
  if (fighter.equipmentResonance?.setId.startsWith("champion-")) {
    fighter.equipmentResonance = undefined;
  }
}

function normalizeReport(report: BattleReport): void {
  removeSetEffects(report.heroBefore);
  removeSetEffects(report.enemyBefore);
  if (report.rewards.item) replaceTrophy(report.rewards.item);
  report.rewards.items?.forEach(replaceTrophy);
}

export function removeRetiredCampaignEquipment(save: GameSave): void {
  const hero = save.hero as GameSave["hero"] & {
    background?: unknown;
    championArenaIds?: unknown;
  };
  delete hero.background;
  delete hero.championArenaIds;
  hero.inventory.forEach(replaceTrophy);
  save.enemies.forEach((enemy) => enemy.equipment.forEach(replaceTrophy));
  save.legacy?.archives?.forEach((archive) =>
    archive.equipment.forEach(replaceTrophy),
  );
  save.worldRelics?.forEach((record) => replaceTrophy(record.item));
  save.shopOffers?.forEach((offer) => replaceTrophy(offer.item));
  save.activeExpedition?.loot.forEach(replaceTrophy);
  const pending = save.pendingBattle;
  if (pending) {
    pending.enemy.equipment.forEach(replaceTrophy);
    const session = pending.session;
    [
      session.hero,
      session.enemy,
      session.heroBefore,
      session.enemyBefore,
    ].forEach(removeSetEffects);
    pending.tournament?.heroBattles.forEach(normalizeReport);
    pending.tournament?.matches.forEach((match) => {
      if (match.battle) normalizeReport(match.battle);
    });
  }
  if (save.discoveredItems?.some((id) => id.startsWith("champion-"))) {
    save.discoveredItems = [
      ...new Set([
        ...save.discoveredItems.filter((id) => !id.startsWith("champion-")),
        ...hero.inventory.map((item) => item.templateId),
      ]),
    ];
  }
}
