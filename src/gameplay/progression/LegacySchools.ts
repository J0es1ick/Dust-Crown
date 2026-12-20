import { FACTIONS } from "../../catalogs/WorldExpansionCatalog";
import type {
  GameSave,
  LegacyHeroRecord,
  MentorRecord,
} from "../core/WorldTypes";
import { describeLegacyArchiveInfluence } from "./NewGamePlus";

export function heroSchoolFounder(id: string) {
  return /^(legacy-hero|patron)-\d+$/.test(id);
}

export function openLegacySchool(
  save: GameSave,
  archive: LegacyHeroRecord,
  studentIds: string[],
  lesson?: MentorRecord["lesson"],
) {
  const { mentor, factionTradition, summary } =
    describeLegacyArchiveInfluence(archive);
  if (!save.npcLife || (!mentor && !factionTradition)) return;
  const cycle = archive.cycle;
  const fighterId = "legacy-hero-" + cycle;
  const dynastyId = (mentor ? "legacy-school-" : "legacy-tradition-") + cycle;
  const name = mentor?.schoolName ?? factionTradition!.name;
  const factionId =
    factionTradition?.factionId ??
    FACTIONS[Math.max(0, cycle - 1) % FACTIONS.length].id;
  const master: MentorRecord = {
    id: mentor?.id ?? "legacy-founder-" + cycle,
    fighterId,
    lesson,
    name: archive.name,
    classId: archive.classId,
    factionId,
    goal: mentor ? "champion" : "elite",
    level: mentor?.level ?? archive.level,
    rating: mentor?.rating ?? archive.rating,
    retiredDay: 1,
    studentIds,
    legacy:
      summary +
      (mentor
        ? " " + name + "."
        : " Поручения этой традиции дают наследнику больше доверия и влияния."),
    schoolName: name,
    competes: false,
    dynastyId,
    role: mentor ? "mentor" : "faction-founder",
  };
  (save.mentors ??= []).unshift(master);
  save.npcLife.dynasties.unshift({
    id: dynastyId,
    name,
    founderId: fighterId,
    founderName: archive.name,
    factionId,
    foundedDay: 1,
    memberIds: [fighterId, ...studentIds],
    prestige: mentor
      ? Math.max(
          20,
          Math.round(archive.rating / 75) + archive.tournamentWins * 4,
        )
      : Math.max(
          35,
          Math.round(archive.rating / 55) + archive.crownLeagueWins * 15,
        ),
  });
  return master;
}

export function restoreLegacySchools(save: GameSave) {
  if (!save.npcLife) return;
  for (const archive of save.legacy.archives) {
    if (
      !Number.isInteger(archive.cycle) ||
      archive.cycle < 1 ||
      archive.cycle >= save.legacy.cycle
    )
      continue;
    const ids = ["legacy-hero-" + archive.cycle, "patron-" + archive.cycle];
    if (
      save.npcLife.dynasties.some((d) => ids.includes(d.founderId)) ||
      save.mentors?.some((m) => ids.includes(m.fighterId))
    )
      continue;
    const students = save.enemies.filter(
      (f) =>
        f.mentorId === "legacy-mentor-" + archive.cycle ||
        f.mentorId === "legacy-founder-" + archive.cycle,
    );
    openLegacySchool(
      save,
      archive,
      students.map((f) => f.id),
    );
  }
}
