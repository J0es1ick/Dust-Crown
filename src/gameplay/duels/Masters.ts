import type {
  GameSave,
  BossDefinition,
  EquipmentItem,
} from "../core/WorldTypes";
import { DUEL_BOSSES } from "../../catalogs/WorldCatalog";
import { learn, signature, arts } from "./Arts";
import { points } from "./Ratings";
import type { Fate, League } from "./Pact";
import { active } from "../world/Community";

export const challenges = [
  {
    hall: "Орден колец",
    steps: [
      [
        "forge",
        "Кузница",
        "Осколок щита",
        "Кузнец",
        "Дай сюда эту железку из катакомб. Видишь три кольца? Я ставил их на свадебный щит. Отнеси его тому, кто учит новобранцев.",
      ],
      [
        "daily-actions-section",
        "Тренировка",
        "Свидетель",
        "Мастер двора",
        "Я был у неё секундантом. Назови меня у часовни. И не пытайся пробить латы одним сильным ударом.",
      ],
    ],
  },
  {
    hall: "Братья колокола",
    steps: [
      [
        "contracts",
        "Таверна",
        "Немая медь",
        "Хозяин таверны",
        "Твой звонарь из Вдовы ни слова не вытянул. А вот я знаю, кто снял язык с колокола. Поспроси в ратуше.",
      ],
      [
        "chronicle",
        "Ратуша",
        "Старая опись",
        "Писарь",
        "Сам настоятель. Отвечал он лишь тем, кто не повторялся. Вот пропуск на колокольню.",
      ],
    ],
  },
  {
    hall: "Часовая стража",
    steps: [
      [
        "shop",
        "Лавка Ионы",
        "Сломанные часы",
        "Иона",
        "В архиве их выбросили. А если сжать пружину, стрелка делает два шага разом. Покажи мастеру.",
      ],
      [
        "forge",
        "Кузница",
        "Заводной ключ",
        "Кузнец",
        "Вставь этот ключ в замок в час после полуночи. Часовщик всегда стреляет раньше, чем ждёшь.",
      ],
    ],
  },
  {
    hall: "Бессловесный двор",
    steps: [
      [
        "legacy",
        "Наследие",
        "Пустой герб",
        "Хранитель",
        "Полагаешь, в хранилище висело пустое зеркало? Оно сберегло твой замах. За ответом иди к герольду.",
      ],
      [
        "tournaments-section",
        "Турниры",
        "Последний вызов",
        "Герольд",
        "Герцог ждёт на балконе. Осторожно с приёмами. Часть первого удара он вернёт тебе.",
      ],
    ],
  },
] as const;
export function track(s: GameSave, b: BossDefinition) {
  const index = DUEL_BOSSES.findIndex((boss) => boss.id === b.id),
    q = challenges[index];
  const mult = s.legacy.activeBoonId === "hunters-notes" ? 0.8 : 1;
  const need = Math.ceil(b.requiredRating * mult);
  const level = Math.ceil(b.requiredLevel * mult);
  const next = q.steps.find((step) => !s.blades?.clues?.includes(step[2]));
  const hasRating = (s.hero.blade?.peak ?? points(s.hero)) >= need;
  const eligible =
    s.hero.highestArena >= b.requiredArena &&
    (!b.requiredBoss || s.defeatedBosses.includes(b.requiredBoss)) &&
    (!b.requiredDungeon || !!s.dungeonClears[b.requiredDungeon]) &&
    !s.defeatedBosses.includes(b.id) &&
    hasRating;
  return { next, eligible, hasRating, need, level, ...q };
}
export function localClue(s: GameSave, place: string) {
  for (const b of DUEL_BOSSES) {
    if (b.requiredArena > s.hero.highestArena) continue;
    const { eligible, next } = track(s, b);
    if (eligible && next?.[0] === place) return { boss: b, step: next };
  }
}
export function takeClue(s: GameSave, place: string, name: string) {
  if (localClue(s, place)?.step[2] !== name)
    throw new Error("Свидетель уже дал показания.");
  ((s.blades ??= {}).clues ??= []).push(name);
}
export const fates: Record<Fate, string> = {
  spare: "Пощадить · +2 печати",
  execute: "Казнить · +1 убийство",
  mentor: "Позвать наставником · новая школа",
  claim: "Забрать оружие · полный комплект",
};
export function decide(
  s: GameSave,
  b: BossDefinition,
  fate: Fate,
  item: () => EquipmentItem,
) {
  const state: League = (s.blades ??= {});
  if (
    state.awaiting !== b.id ||
    state.fates?.[b.id] ||
    !s.defeatedBosses.includes(b.id) ||
    !Object.prototype.hasOwnProperty.call(fates, fate)
  )
    throw new Error("Судьба мастера уже решена.");
  const i = DUEL_BOSSES.findIndex((x) => x.id === b.id);
  const id = "boss-" + b.id;
  let msg = "";
  if (fate === "mentor") {
    if (!s.npcLife) throw new Error("Школы недоступны.");
    const name = challenges[i].hall,
      dynastyId = "circle-" + b.id;
    const students = s.enemies
      .filter((f) => active(f) && !f.mentorId && f.classId === b.classId)
      .slice(0, 3);
    const factionId = students[0]?.factionId ?? "wardens";
    const lesson = (["wall", "chain", "rush", "bind"] as const)[i];
    (s.mentors ??= []).push({
      id,
      fighterId: id,
      lesson,
      name: b.name,
      level: b.level,
      classId: b.classId,
      factionId,
      goal: "champion",
      rating: 1000,
      retiredDay: s.worldDay,
      studentIds: students.map((f) => f.id),
      legacy: "Мастер Дома секундантов · " + arts[signature[b.id]][0],
      schoolName: name,
      competes: false,
      dynastyId,
      role: "mentor",
    });
    for (const f of students) {
      f.mentorId = id;
      f.lesson = lesson;
    }
    s.npcLife.dynasties.push({
      id: dynastyId,
      name,
      founderId: id,
      founderName: b.name,
      factionId,
      foundedDay: s.worldDay,
      memberIds: [id, ...students.map((f) => f.id)],
      prestige: 30,
    });
    msg = "Открыта школа «" + name + "».";
  } else if (fate === "spare") {
    s.hero.temperingMarks += 2;
    msg = "Мастер оставляет две печати.";
  } else if (fate === "claim") {
    msg = "Добыча · " + item().name + ".";
  } else {
    s.hero.kills++;
    if (s.hero.rivalries[id]) s.hero.rivalries[id].killed = true;
    msg = "Мастер казнён.";
  }
  (state.fates ??= {})[b.id] = fate;
  delete state.awaiting;
  return msg;
}
export function masterWon(s: GameSave, b: BossDefinition) {
  (s.blades ??= {}).awaiting = b.id;
  return learn(s.hero, signature[b.id]);
}
