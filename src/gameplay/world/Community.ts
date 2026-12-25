import { ARENAS } from "../../catalogs/WorldCatalog";
import { FACTIONS } from "../../catalogs/WorldExpansionCatalog";
import type {
  GameSave,
  PendingBattle,
  EnemyProfile,
  EnemyCountermeasureId,
  ContractOffer,
} from "../core/WorldTypes";
import { npcDynasties } from "./WorldQueries";

export const lessons = {
  rush: ["Первый натиск", "Первый удар сильнее на 15%, второй слабее на 8%."],
  wall: [
    "Крепость",
    "После первого попадания по вам следующий удар сильнее на 13%.",
  ],
  bind: [
    "Точные путы",
    "Первый удар по цели с отрицательным эффектом сильнее на 18%.",
  ],
  survive: [
    "Второе дыхание",
    "Ниже трети здоровья активные откаты раз за бой сокращаются на ход.",
  ],
  chain: [
    "Связка",
    "Два разных приёма подряд усиливают второй удар на 14% один раз за бой.",
  ],
  blood: [
    "Алая клятва",
    "Урон по цели ниже четверти здоровья +10%, собственное лечение −8%.",
  ],
} as const;
export type Lesson = keyof typeof lessons;
export const counters: Record<EnemyCountermeasureId, string> = {
  "guarded-opening": "Сменить начало боя",
  "critical-guard": "Скрыть замах",
  "healing-denial": "Сменить ритм лечения",
  "control-discipline": "Обманный контроль",
  "signature-parry": "Ложный выпад",
  "execution-watch": "Скрыть добивание",
};
export type Preparation = {
  enemyId: string;
  counter: EnemyCountermeasureId | "brace";
  coach: string;
};
export interface Community {
  faction?: string;
  school?: string;
  founded?: string;
  learned: Lesson[];
  defeated: string[];
  defended: string[];
  heir?: string;
  initialCups?: number;
  claimed?: string[];
  gifted?: string;
  banner?: string;
  signups?: Record<string, { day: number; owner?: string; banner?: string }>;
  deed?: string;
}
export function community(save: GameSave): Community {
  return (save.community ??= { learned: [], defeated: [], defended: [] });
}
export function active(f: EnemyProfile) {
  return f.alive && !f.missing && f.retiredDay === undefined;
}
export function teaching(f?: EnemyProfile): Lesson {
  return f?.tacticalStyle === "aggressive"
    ? "rush"
    : f?.tacticalStyle === "defensive"
      ? "wall"
      : f?.tacticalStyle === "control"
        ? "bind"
        : f?.goal === "vengeance"
          ? "blood"
          : f?.goal === "wealth"
            ? "survive"
            : "chain";
}
export function restoreSchoolLessons(save: GameSave) {
  const fighters = new Map(save.enemies.map(f=>[f.id,f]));
  for (const mentor of save.mentors ?? []) {
    mentor.lesson ??= teaching(fighters.get(mentor.fighterId));
    for (const id of mentor.studentIds) {
      const pupil = fighters.get(id);
      if (pupil && pupil.mentorId === mentor.id) pupil.lesson ??= mentor.lesson;
    }
  }
}

export function schools(save: GameSave) {
  const current = save.enemies.filter(active);
  const list = npcDynasties(save).map((d) => {
    const mentor = save.mentors?.find(
      (m) => m.dynastyId === d.id || m.fighterId === d.founderId,
    );
    const founder = save.enemies.find((f) => f.id === d.founderId);
    const members = new Set(d.memberIds);
    return {
      id: d.id,
      name: d.name,
      master: mentor?.name ?? founder?.name ?? d.founderName,
      masterId: d.founderId,
      mentor,
      prestige: d.prestige,
      crest: mentor?.crest,
      factionId: d.factionId,
      lesson: mentor?.lesson ?? teaching(founder),
      students: current.filter(
        (f) => members.has(f.id) && f.id !== d.founderId,
      ),
    };
  });
  const basics = ["wall", "chain", "rush"] as const;
  const halls = ["Каменный щит", "Вольный клинок", "Багряный сокол"];
  const sorted = current
    .filter((f) => !f.mentorId)
    .sort((a, b) => a.level - b.level);
  const publicSchools = FACTIONS.map((f, i) => {
    const students = sorted.filter((s) => s.factionId === f.id);
    const instructor = students[students.length - 1] ?? sorted[i] ?? current[i];
    const pupils = (
      students.length ? students : sorted.filter((_, n) => n % 3 === i)
    ).filter((s) => s.id !== instructor?.id);
    return {
      id: "hall-" + f.id,
      name: halls[i],
      master: instructor?.name ?? f.name,
      masterId: instructor?.id,
      mentor: undefined,
      crest: undefined,
      prestige: 0,
      factionId: f.id,
      lesson: basics[i],
      students: pupils,
    };
  });
  return [...publicSchools, ...list];
}
export function practicePlace(context: PendingBattle["context"], fallback:string) {
  return context?.front==="masks" ? "Подземная арена" : context?.front==="school" ? "Двор школы" : fallback;
}
export function practiceTitle(context: PendingBattle["context"]) {
  if (context?.front === "masks") return "Чёрный турнир · " + ["Четвертьфинал", "Полуфинал", "Финал"][Number(context.round)-1];
  if (context?.front === "school") return "Защита школы";
  if (context?.mentorPractice) return "Спарринг с наставником";
  if (context?.schoolId) return context.challenge ? "Вызов школе" : "Испытание школы";
  return "Спарринг";
}
export function contractValid(s: GameSave, c: ContractOffer) {
  if (!c.fighterId) return true;
  return (
    s.enemies.some((f) => f.id === c.fighterId && active(f)) &&
    (!c.relicId ||
      !!s.worldRelics?.some(
        (r) =>
          r.id === c.relicId &&
          r.currentOwnerId === c.fighterId &&
          r.status === "wielded",
      ))
  );
}
export function warrants(s: GameSave): ContractOffer[] {
  const rivals = s.hero.rivalries;
  const quarry = s.enemies.filter(
    (f) => active(f) && f.arenaIndex <= s.hero.highestArena,
  );
  const targets = [
    quarry
      .filter((f) => rivals[f.id]?.losses)
      .sort((a, b) => rivals[b.id].lastMetDay - rivals[a.id].lastMetDay)[0],
    quarry
      .filter((f) => f.carriedFromCycle !== undefined)
      .sort((a, b) => b.rating - a.rating)[0] ??
      quarry.filter((f) => f.kills > 0).sort((a, b) => b.kills - a.kills)[0],
    quarry.find((f) => s.worldRelics?.some((r) => r.currentOwnerId === f.id)) ??
      quarry.sort((a, b) => b.tournamentWins - a.tournamentWins)[0],
  ];
  return targets.flatMap((f, i) => {
    if (
      !f ||
      targets.indexOf(f) !== i ||
      s.community?.claimed?.includes(
        "hunt-" + (s.worldDay - ((s.worldDay - 1) % 7)) + "-" + f.id,
      )
    )
      return [];
    const relic = s.worldRelics?.find(
      (r) => r.currentOwnerId === f.id && r.status === "wielded",
    );
    const arena = ARENAS[f.arenaIndex];
    const start = s.worldDay - ((s.worldDay - 1) % 7);
    const faction = FACTIONS[(i + 2) % 3];
    return [
      {
        id: "hunt-" + start + "-" + f.id,
        fighterId: f.id,
        territoryId: arena.id,
        relicId: relic?.id,
        factionId: faction.id,
        title:
          (relic
            ? "Носитель реликвии"
            : i === 0
              ? "Старые счёты"
              : i === 1
                ? "След прошлого"
                : "Претендент") +
          " · " +
          f.name,
        description:
          "Победите в дуэли на территории «" +
          arena.place +
          "». " +
          (relic
            ? "Трофей — " + relic.item.name + "."
            : "Победа усилит влияние заказчика."),
        objective: "duel" as const,
        target: 1,
        progress: 0,
        rewardExperience: 24 + f.level * 3,
        rewardGold: 100 + f.level * 13,
        rewardReputation: 6,
        createdDay: start,
        expiresDay: start + 6,
      },
    ];
  });
}
export function registeredOwner(s: GameSave, arenaId: string, day: number) {
  const entry = s.community?.signups?.[arenaId];
  return entry?.day === day
    ? entry.owner
    : s.factionControl?.arenaControllers[arenaId];
}
export function housePerk(s: GameSave, id: string) {
  return s.community?.faction === id && s.hero.factionReputation[id] >= 8;
}

export function arenaRisk(save: GameSave, arenaId: string) {
  const owner = registeredOwner(save, arenaId, save.worldDay);
  return owner === "wardens" ? 0.8 : owner === "red-ledger" ? 1.2 : 1;
}
