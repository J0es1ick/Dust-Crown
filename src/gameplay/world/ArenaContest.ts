import { ARENAS } from "../../catalogs/WorldCatalog";
import { FACTIONS } from "../../catalogs/WorldExpansionCatalog";
import type { GameSave } from "../core/WorldTypes";
import { worldFeatureAvailability } from "./WorldFeatureProgression";

export const CONTEST_INFLUENCE = 6;

export function arenaContest(save: GameSave, arenaId: string, sideId: string) {
  if (
    save.hero.highestArena < 2 ||
    !worldFeatureAvailability(save, "contracts").unlocked ||
    !save.factionControl
  )
    return;
  const index = ARENAS.findIndex((arena) => arena.id === arenaId);
  if (index < 0 || index > save.hero.highestArena) return;
  const arena = ARENAS[index];
  const side = FACTIONS.find((f) => f.id === sideId);
  const owner = save.factionControl.arenaControllers[arenaId];
  if (!side || !owner) return;
  const influence = save.factionControl.arenaInfluence[arenaId] ?? {};
  const local = save.enemies.filter(
    (e) =>
      e.alive &&
      e.retiredDay === undefined &&
      e.arenaIndex === index &&
      !save.eliteLeagueMemberIds.includes(e.id),
  );
  const defender = FACTIONS.filter((f) => f.id !== sideId)
    .sort(
      (a, b) =>
        Number(b.id === owner) - Number(a.id === owner) ||
        (influence[b.id] ?? 0) - (influence[a.id] ?? 0),
    )
    .find((f) => local.some((e) => e.factionId === f.id));
  if (!defender) return;
  const cap = arena.enemyLevel[1] + 1;
  const distance = (level: number) =>
    Math.abs(Math.min(level, cap) - Math.min(save.hero.level, cap));
  const opponent = local
    .filter((e) => e.factionId === defender.id)
    .sort(
      (a, b) => distance(a.level) - distance(b.level) || b.rating - a.rating,
    )[0];
  return { arena, side, defender, opponent, cap };
}
