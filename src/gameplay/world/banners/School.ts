import type { GameSave, EnemyProfile } from "../../core/WorldTypes";
import type { SeededRandom } from "../../core/RandomSource";
import { sides } from "./Chronicle";
import { heroSchoolFounder } from "../../progression/LegacySchools";
import { active, schools, teaching } from "../Community";
import { heroMoment } from "../FighterStories";
import { fighter, note, type Notice } from "./Journal";
import type { NpcDynasty } from "../NpcLifeSimulation";

function enlist(s: GameSave, d: NpcDynasty, f: EnemyProfile) {
  const m = s.mentors?.find(
    (m) => m.dynastyId === d.id || m.fighterId === d.founderId,
  );
  if (!m || !s.npcLife) return;
  f.mentorId = m.id;
  f.lesson = m.lesson;
  if (!m.studentIds.includes(f.id)) m.studentIds.push(f.id);
  if (!d.memberIds.includes(f.id)) d.memberIds.push(f.id);
  const p = (s.npcLife.profiles[f.id] ??= {
    fighterId: f.id,
    career: "active",
    seasonsActive: 0,
  });
  p.dynastyId = d.id;
}
function recruits(s: GameSave) {
  return s.enemies
    .filter(
      (f) =>
        active(f) &&
        !f.mentorId &&
        !s.npcLife?.profiles[f.id]?.dynastyId &&
        !s.eliteLeagueMemberIds.includes(f.id),
    )
    .sort((a, b) => a.level - b.level);
}
export function foundHall(s: GameSave, rng: SeededRandom, notify: Notice) {
  const life = s.npcLife!;
  const old = schools(s)
    .filter(
      (k) =>
        k.mentor &&
        k.mentor.role !== "faction-founder" &&
        k.id !== s.community?.founded,
    )
    .sort(
      (a, b) =>
        Number(a.students.length > 1) - Number(b.students.length > 1) ||
        Number(heroSchoolFounder(b.masterId ?? "")) -
          Number(heroSchoolFounder(a.masterId ?? "")) ||
        a.students.length - b.students.length ||
        a.prestige - b.prestige,
    )[0];
  const pupil = old?.students[0] ?? recruits(s)[0];
  if (!pupil)
    return note(s, "school", "Все дворы закрыты на время осады.", notify, true);
  let d = life.dynasties.find((d) => d.id === old?.id);
  if (!d) {
    const id = "river-yard";
    d = {
      id,
      name: "Двор Семи вёсел",
      founderName: "Старый Мирон",
      founderId: "river-master",
      memberIds: ["river-master"],
      prestige: 2,
      foundedDay: s.worldDay,
      factionId: pupil.factionId ?? "free-company",
    };
    life.dynasties.push(d);
    (s.mentors ??= []).push({
      id: "river-teacher",
      fighterId: d.founderId,
      name: d.founderName,
      schoolName: d.name,
      dynastyId: id,
      classId: pupil.classId,
      factionId: d.factionId,
      goal: "champion",
      level: s.hero.level,
      rating: pupil.rating,
      retiredDay: s.worldDay,
      studentIds: [],
      legacy: "Научил лодочников держать строй.",
      role: "mentor",
      competes: false,
      lesson: teaching(pupil),
    });
  }
  if (!old?.students.length) enlist(s, d, pupil);
  const rivals = schools(s).filter((k) => k.id !== d.id && k.students.length);
  if (!rivals.length)
    return note(s, "school", "Ни одна школа не бросила вызов.", notify, true);
  const rival = rng.pick(rivals);
  s.banners!.hall = { id: d.id, rival: rival.id, pupil: pupil.id };
  note(
    s,
    "school",
    "«" +
      rival.name +
      "» требует отдать двор школы «" +
      d.name +
      "». На защиту ворот вышел только " +
      pupil.name +
      ".",
    notify,
  );
}
export function settleHall(s: GameSave, notify: Notice, yieldCourt = false) {
  const h = s.banners!.hall;
  const d = s.npcLife?.dynasties.find((d) => d.id === h?.id);
  const pupil = fighter(s, h?.pupil);
  if (!d || !h || !pupil)
    return note(s, "school", "Двор потерял своего защитника.", notify, true);
  if (h.defended === undefined) {
    const rival = s.npcLife?.dynasties.find((d) => d.id === h.rival);
    if (rival) rival.prestige += 12;
    else if (h.rival.startsWith("hall-")) {
      const faction = sides.find((side) => "hall-" + side === h.rival);
      const war = s.banners?.war;
      if (war && !war.winner && faction) war.score[faction] += 2;
    }
    d.prestige = Math.max(0, d.prestige - 12);
    if (yieldCourt) {
      s.hero.gold += s.hero.level * 12;
      heroMoment(s, pupil, "broken");
    }
    return note(
      s,
      "school",
      "Соперники заняли двор. «" +
        d.name +
        "» теряет до 12 славы. Традиция сохранилась у учеников.",
      notify,
      true,
    );
  }
  const arrivals = recruits(s).slice(0, h.support === "fund" ? 4 : 2);
  arrivals.forEach((f) => enlist(s, d, f));
  d.prestige += 30;
  heroMoment(s, pupil, "kept");
  s.hero.temperingMarks += 2;
  note(
    s,
    "school",
    "«" +
      d.name +
      "» опять принимает учеников. +30 славы, новых учеников — " +
      arrivals.length +
      ". Вам передали 2 печати.",
    notify,
    true,
  );
}
export function rivalOf(s: GameSave) {
  const school = schools(s).find((d) => d.id === s.banners?.hall?.rival);
  return (
    school?.students
      .slice()
      .sort(
        (a, b) =>
          Math.abs(a.level - s.hero.level) - Math.abs(b.level - s.hero.level),
      )[0] ?? fighter(s, school?.masterId)
  );
}
