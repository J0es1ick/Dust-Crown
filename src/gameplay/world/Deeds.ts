import { ARENAS, DUNGEONS } from "../../catalogs/WorldCatalog";
import type { GameSave } from "../core/WorldTypes";

export function deeds(s: GameSave) {
  const life = s.community;
  const faction = life?.faction;
  const control = faction
    ? ARENAS.filter((a) => s.factionControl?.arenaControllers[a.id] === faction)
        .length
    : 0;
  const student = life?.heir
    ? s.enemies.find((e) => e.id === life.heir)
    : undefined;
  return [
    {
      title: "Защитить титул от трёх соперников",
      count: life?.defended.length ?? 0,
      total: 3,
    },
    {
      title: "Освоить три разные традиции",
      count: life?.learned.length ?? 0,
      total: 3,
    },
    {
      title: "Воспитать чемпиона в своей школе",
      count: Number(
        !!student && student.tournamentWins > (life?.initialCups ?? 0),
      ),
      total: 1,
    },
    {
      title: "Удерживать большинство арен под своим знаменем",
      count: control,
      total: Math.floor(ARENAS.length / 2) + 1,
    },
    {
      title: "Подарить пробуждённую мировую реликвию",
      count: Number(!!life?.gifted),
      total: 1,
    },
    {
      title: "Победить всех тайных хранителей",
      count: DUNGEONS.filter(
        (d) => s.dungeonDiscoveries?.[d.id]?.alternateBossDefeated,
      ).length,
      total: DUNGEONS.length,
    },
  ];
}
export function completedDeed(s: GameSave) {
  return s.community?.deed ?? deeds(s).find((d) => d.count >= d.total)?.title;
}
