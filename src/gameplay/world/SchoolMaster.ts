import { createItem } from "../../factories/ItemFactory";
import { createEnemyStyleMemory } from "../combat/EnemyMemory";
import { SeededRandom } from "../core/RandomSource";
import type { GameSave, EnemyProfile, HeroClass } from "../core/WorldTypes";
import type { schools } from "./Community";

type School = ReturnType<typeof schools>[number];

function schoolUniform(id: string, level: number, classId: HeroClass) {
  const randomSource = new SeededRandom("school:" + id);
  const slots = ["chest", "hands", "feet", "weapon", "offhand"] as const;
  return slots
    .map((slot) =>
      createItem(level, { classId, slot, rarity: "epic", randomSource }),
    )
    .filter((item, i) => item.slot === slots[i]);
}

export function schoolMaster(save: GameSave, school: School): EnemyProfile {
  const { mentor, lesson } = school;
  const id = school.masterId ?? "master-" + school.id;
  const founder = save.enemies.find((f) => f.id === id);
  const archive = save.legacy.archives.find(
    (a) => id === "legacy-hero-" + a.cycle || id === "patron-" + a.cycle,
  );
  const hero = id === "patron-" + save.legacy.cycle ? save.hero : undefined;
  const silver =
    !!archive ||
    !!founder?.carriedFromCycle ||
    (!hero && save.legacy.cycle > 1 && mentor?.retiredDay === 1);
  const appearance = archive?.appearance ?? hero?.appearance;
  const source = archive ?? hero ?? founder;
  const classId = source?.classId ?? mentor?.classId ?? "Knight";
  const level = source?.level ?? mentor?.level ?? save.hero.level;
  const equipment =
    archive?.equipment ??
    mentor?.regalia ??
    (hero
      ? hero.inventory.filter((item) => hero.equipped[item.slot] === item.id)
      : founder
        ? founder.equipment.filter(
            (item) => founder.equipped[item.slot] === item.id,
          )
        : schoolUniform(id, level, classId));
  return {
    id,
    name: source?.name ?? school.master,
    title: "Наставник",
    origin: school.name,
    level,
    classId,
    lesson,
    mentorLook: { appearance, silver },
    equipment,
    equipped: Object.fromEntries(equipment.map((item) => [item.slot, item.id])),
    experience: 0,
    rating: source?.rating ?? mentor?.rating ?? 0,
    wins: source?.wins ?? 0,
    losses: source?.losses ?? 0,
    kills: source?.kills ?? 0,
    tournamentWins: archive?.tournamentWins ?? founder?.tournamentWins ?? 0,
    arenaTournamentWins: founder?.arenaTournamentWins ?? [],
    arenaIndex: founder?.arenaIndex ?? save.hero.highestArena,
    arenaWins: 0,
    alive: true,
    traitIds: hero?.traitIds ?? founder?.traitIds ?? [],
    scarIds: hero?.scarIds ?? founder?.scarIds ?? [],
    history: [],
    injuries: [],
    adaptationIds: founder?.adaptationIds ?? [],
    tacticalStyle: founder?.tacticalStyle ?? "balanced",
    heroMemory:
      founder?.heroMemory ??
      archive?.heroMemory ??
      createEnemyStyleMemory(save.worldDay),
    factionId: school.factionId,
  };
}
