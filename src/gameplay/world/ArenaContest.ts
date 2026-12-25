import { open } from "./banners/Chronicle";
import { SeededRandom } from "../core/RandomSource";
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
  const available = save.enemies.filter(
    (e) => e.alive && !e.missing && e.retiredDay === undefined,
  );
  const roster = (id: string) => available.filter((e) => e.factionId === id);
  const war = open(save, "capital") ? save.banners?.war : undefined;
  const ally =
    war?.decision === "alliance"
      ? sideId === war.side
        ? war.partner
        : sideId === war.partner
          ? war.side
          : undefined
      : undefined;
  const defender = FACTIONS.filter((f) => f.id !== sideId && f.id !== ally)
    .sort(
      (a, b) =>
        Number(b.id === owner) - Number(a.id === owner) ||
        (influence[b.id] ?? 0) - (influence[a.id] ?? 0),
    )
    .find((f) => roster(f.id).length > 0);
  if (!defender) return;
  const cap = arena.enemyLevel[1] + 1;
  const random = new SeededRandom(
    [save.tournamentRuleSeed, save.worldDay, arenaId, sideId, defender.id].join(
      ":",
    ),
  );
  const home = roster(sideId);
  const away = roster(defender.id);
  const size = Math.min(home.length + 1, away.length);
  const allies = random.shuffle(home).slice(0, size - 1);
  const [opponent, ...opponents] = random.shuffle(away).slice(0, size);
  return {
    arena,
    side,
    defender,
    cap,
    opponent,
    opponents,
    allies,
    size,
    homeCount: home.length + 1,
    awayCount: away.length,
  };
}
