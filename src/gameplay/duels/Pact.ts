import type {
  EnemyProfile,
  HeroProfile,
  GameSave,
  EquipmentItem,
  HeroClass,
  BattleTurn,
} from "../core/WorldTypes";
import { transferWorldRelic } from "../equipment/WorldRelics";
import { CROWN_SET_ID } from "../core/WorldGameConfig";
import { active } from "../world/Community";
import { arts, learn, specialty, type Art } from "./Arts";
import { points, quote } from "./Ratings";

export const forms = {
  ranked: ["Рейтинговая", "Поединок за место в Доме секундантов."],
  friendly: ["Дружеская", "Спарринг на меньшем уровне. Без рейтинга и призов."],
  blood: ["До первой крови", "Сними четверть здоровья противника раньше него."],
  light: ["Без доспехов", "Останутся только оружие и вторая рука."],
  equal: ["На равных", "Уровни бойцов и вещей ограничены меньшим уровнем."],
  basic: ["Без приёмов", "Только обычные атаки и классовые особенности."],
  series: [
    "На выносливость",
    "До двух побед. Тактику можно сменить в перерыве.",
  ],
  stake: ["На ставку", "Ставки переходят победителю. Подпись обязательна."],
  mortal: [
    "Насмерть",
    "Проигравший погибает навсегда. Поражение или сдача завершит карьеру.",
  ],
  lesson: ["Урок", "Выполни испытание учителя, чтобы изучить его технику."],
} as const;
export type Form = keyof typeof forms;
export type Fate = "spare" | "execute" | "mentor" | "claim";
export interface League {
  qualifyingWins?: number;
  champion?: string;
  championSince?: number;
  crowned?: number;
  beatenLeader?: string;
  seasons?: {
    number: number;
    id: string;
    name: string;
    classId: HeroClass;
    score: number;
  }[];
  invite?: string;
  duelDay?: number;
  met?: string;
  death?: { day: number; killer: string };
  clues?: string[];
  fates?: Record<string, Fate>;
  awaiting?: string;
}
export interface Offer {
  form: Form;
  second?: string;
  gold?: number;
  mine?: string;
  theirs?: string;
  confirm?: boolean;
}
export interface Pact extends Offer {
  wins: number;
  losses: number;
  assist?: Support;
  otherSecond?: string;
  otherAssist?: Support;
  forfeit?: boolean;
}
export const support = {
  friend: [
    "Друг",
    "Один раз смягчает несмертельный удар ниже половины здоровья на 6% HP.",
  ],
  teacher: ["Наставник", "Подсказывает следующий ход оппонента."],
  student: ["Ученик", "Настраивает оружие. Первый удар сильнее на 12%."],
  rival: ["Знаток соперника", "Первый приём соперника слабее на 20%."],
  faction: ["Соратник", "Снижает встречную цену на 15%."],
  star: ["Мастер круга", "Поможет договориться с несговорчивым бойцом."],
};
export type Support = keyof typeof support;
export function role(
  s: GameSave,
  f: EnemyProfile,
  op: EnemyProfile,
): Support | undefined {
  if (!active(f) || f.id === op.id) return;
  const affinity = f.relationships?.hero?.affinity ?? 0;
  if (affinity < 0) return;
  if (
    s.mentors?.some(
      (m) =>
        m.fighterId === f.id &&
        m.dynastyId &&
        m.dynastyId === s.community?.school,
    )
  )
    return "teacher";
  if (
    s.mentors?.some(
      (m) =>
        m.dynastyId &&
        m.dynastyId === s.community?.founded &&
        m.studentIds.includes(f.id),
    )
  )
    return "student";
  if (affinity >= 35) return "friend";
  if (
    !s.hero.rivalries[f.id] &&
    !f.relationships?.hero &&
    f.id !== s.story?.guideId
  )
    return;
  if (points(f) >= 1000) return "star";
  if (f.relationships?.[op.id]) return "rival";
  if (f.factionId && f.factionId === s.community?.faction) return "faction";
  return f.id === s.story?.guideId ? "teacher" : "friend";
}
export function otherRole(f: EnemyProfile): Support {
  if (f.goal === "champion") return "student";
  return f.tacticalStyle === "control"
    ? "teacher"
    : f.tacticalStyle === "defensive"
      ? "rival"
      : "friend";
}
export function backup(s: GameSave, f: EnemyProfile, except?: string) {
  return s.enemies.find(
    (p) =>
      p.id !== except &&
      p.id !== f.id &&
      active(p) &&
      ((p.relationships?.[f.id]?.affinity ?? 0) >= 35 || p.id === f.mentorId),
  );
}
export function wagerable(x: EquipmentItem) {
  return x.setId !== CROWN_SET_ID && !x.isVisualTestItem && x.price > 0;
}
export function worth(x?: EquipmentItem) {
  return x
    ? Math.ceil(
        x.price * (1 + (x.enhancement ?? 0) * 0.16) * (x.worldRelicId ? 2 : 1),
      )
    : 0;
}
export function stakePrice(s: GameSave, f: EnemyProfile, p: Offer) {
  const theirs = f.equipment.find((i) => i.id === p.theirs);
  const mine = s.hero.inventory.find((i) => i.id === p.mine);
  const ally = s.enemies.find((x) => x.id === p.second);
  const money = Math.min(f.gold ?? 0, 100 + f.level * 35);
  const value = theirs ? worth(theirs) : money;
  const risk = Math.min(
    1.5,
    Math.max(
      0,
      (s.hero.level - f.level) * 0.15 + (points(s.hero) - points(f)) / 1200,
    ),
  );
  const margin =
    (f.goal === "wealth" ? 0.22 : 0) +
    ((f.relationships?.hero?.affinity ?? 0) < 0 ? 0.2 : 0);
  const minimum = Math.ceil(
    value *
      Math.max(
        1,
        (1 + margin + risk) *
          (ally && role(s, ally, f) === "faction" ? 0.85 : 1),
      ),
  );
  return {
    mine,
    theirs,
    money: theirs ? 0 : money,
    minimum,
    short: Math.max(0, minimum - worth(mine)),
  };
}
export function lesson(s: GameSave, f: EnemyProfile) {
  const id = specialty(f),
    aff = f.relationships?.hero?.affinity ?? 0;
  const trial =
    id === "read" || id === "last"
      ? "fast"
      : id === "guard" || id === "disrupt"
        ? "healthy"
        : "clean";
  const fee = f.goal === "wealth" && aff < 35 ? f.level * 20 : 0;
  const text =
    trial === "fast"
      ? "Победи за 16 ходов."
      : trial === "healthy"
        ? "Победи, сохранив хотя бы 30% здоровья."
        : "Победи без лечения.";
  return {
    id,
    trial,
    fee,
    free: aff >= 35,
    text:
      aff >= 35
        ? "Для тебя урок бесплатный."
        : text +
          (fee ? " Цена урока даже при поражении — " + fee + " монет." : ""),
  };
}
export function terms(
  s: GameSave,
  f: EnemyProfile,
  p: Offer,
): { error?: string; counter?: Form; text: string } {
  const reject = (error: string, counter?: Form) => ({
    error,
    text: error,
    counter,
  });
  if (!active(f) || s.blades?.death)
    return reject("Этот боец больше не выходит в круг.");
  if (s.pendingEliteChallengeId)
    return reject("Сначала ответь на вызов в элите.");
  const ally = s.enemies.find((x) => x.id === p.second);
  const assist = ally && role(s, ally, f);
  if (p.second && !assist)
    return reject("Нужен знакомый, готовый за тебя поручиться.");
  const h = s.hero,
    kind = p.form;
  if (!Object.prototype.hasOwnProperty.call(forms, kind))
    return reject("Неизвестный договор.");
  if (
    f.arenaIndex > h.highestArena &&
    s.blades?.invite !== f.id &&
    kind !== "friendly"
  )
    return reject(
      "Доберись до моей арены. А пока можем потренироваться.",
      "friendly",
    );
  if (kind === "friendly")
    return { text: "Без обид? Я как раз хотел размяться." };
  if (kind === "lesson") {
    const pet = lesson(s, f);
    if (h.mastery?.includes(pet.id)) return reject("Ты уже освоил мой приём.");
    if ((f.relationships?.hero?.affinity ?? 0) < -25)
      return reject("Я не стану учить своего врага. Найди другого мастера.");
    if (pet.fee > h.gold) return reject("За урок беру " + pet.fee + " монет.");
    return { text: pet.text };
  }
  if (kind === "mortal") {
    if (points(h) < 700)
      return reject("До таких вызовов дорасти до Мастера · 700 очков.");
    if (s.eliteLeagueMemberIds.includes(f.id))
      return reject("Элита под защитой Короны. Сойдёмся за титул.", "ranked");
    if (
      (f.relationships?.hero?.affinity ?? 0) > 15 ||
      (f.goal !== "vengeance" &&
        f.tacticalStyle !== "aggressive" &&
        (f.relationships?.hero?.affinity ?? 0) > -25)
    )
      return reject(
        "Моя жизнь дороже чужой гордости. До первой крови?",
        "blood",
      );
    if (f.level + 3 < h.level)
      return reject("Я вижу, когда меня ведут на казнь.", "equal");
  }
  if (kind === "stake") {
    if (points(h) < 400) return reject("Стол ставок открывается с 400 очков.");
    if (!Number.isSafeInteger(p.gold) || p.gold! < 0 || p.gold! > h.gold)
      return reject("Проверь сумму и запас монет.");
    const { theirs, mine, money, short } = stakePrice(s, f, p);
    if (
      (p.theirs && !theirs) ||
      (p.mine && !mine) ||
      [theirs, mine].some((i) => i && !wagerable(i))
    )
      return reject("Этот предмет нельзя поставить.");
    if (!theirs && !money) return reject("Кошель пуст. Выбери мою вещь.");
    if (h.level > f.level + 4 || points(h) > points(f) + 550)
      return reject(
        "С такой разницей в силе я на кон не поставлю и медяка.",
        "equal",
      );
    if (p.gold! < short)
      return reject("Добавь ещё " + (short - p.gold!) + " монет, и я подпишу.");
    return { text: "Согласен. Кто победит, забирает обе ставки." };
  }
  if (
    assist !== "star" &&
    (f.relationships?.hero?.affinity ?? 0) < 35 &&
    s.blades?.invite !== f.id
  ) {
    if (kind === "light" && f.classId === "Knight")
      return reject(
        "Без лат? Тогда и уровни уравняем. Иначе отказываюсь.",
        "equal",
      );
    if (kind === "basic" && f.classId === "Wizard")
      return reject("Запрещать магу чары? Лучше до первой крови.", "blood");
    if (kind === "series" && f.tacticalStyle === "aggressive")
      return reject("Зачем тянуть? Решим одним поединком.", "ranked");
  }
  return {
    text:
      (kind === "mortal"
        ? "Один из нас сегодня не вернётся."
        : f.tacticalStyle === "aggressive"
          ? "Хватит говорить. Обнажай клинок."
          : "Принимаю вызов. Секунданты, запишите условия.") +
      " Победа +" +
      quote(h, f, s.worldDay) +
      " · поражение −" +
      Math.min(points(h), quote(f, h, s.worldDay)) +
      ".",
  };
}
export function contract(s: GameSave, f: EnemyProfile, p: Offer): Pact {
  const deal = terms(s, f, p);
  if (deal.error) throw new Error(deal.error);
  if ((p.form === "mortal" || p.form === "stake") && p.confirm !== true)
    throw new Error("Сначала подпишите договор.");
  const ally = s.enemies.find((x) => x.id === p.second);
  const other = p.form === "lesson" ? undefined : backup(s, f, p.second);
  return {
    form: p.form,
    second: p.second,
    assist: ally && role(s, ally, f),
    otherSecond: other?.id,
    otherAssist: other && otherRole(other),
    wins: 0,
    losses: 0,
    ...(p.form === "mortal" || p.form === "stake" ? { confirm: true } : {}),
    ...(p.form === "stake"
      ? { mine: p.mine, theirs: p.theirs, gold: p.gold }
      : {}),
  };
}
export function gear<F extends EnemyProfile | HeroProfile>(
  f: F,
  form: Form,
): F {
  if (form !== "light") return f;
  const { weapon, offhand } = f.equipped;
  return { ...f, equipped: { weapon, offhand } };
}
export function finishLesson(
  s: GameSave,
  f: EnemyProfile,
  won: boolean,
  turns: BattleTurn[],
  health: number,
) {
  const { trial, id, fee } = lesson(s, f);
  s.hero.gold -= fee;
  const win =
    won &&
    (trial === "clean"
      ? !turns.some((t) => t.actorId === "hero" && t.healing > 0)
      : trial === "fast"
        ? turns.length <= 16
        : health >= 0.3);
  return win
    ? "Испытание пройдено." + learn(s.hero, id)
    : "Испытание не пройдено. " + lesson(s, f).text;
}
export function awardStake(
  s: GameSave,
  f: EnemyProfile,
  p: Pact,
  won: boolean,
  add: (x: EquipmentItem) => void,
) {
  const { mine, theirs, money } = stakePrice(s, f, p);
  const change = won ? money : -p.gold!;
  const item = won ? theirs : mine;
  const owner = won ? s.hero : f,
    loser = won ? f : s.hero;
  let trophy = item;
  if (item?.worldRelicId) {
    const record = s.worldRelics?.find(
      (r) => r.id === item.worldRelicId && r.currentOwnerId === loser.id,
    );
    if (!record) throw new Error("Реликвия сменила владельца.");
    const transfer = transferWorldRelic(
      record,
      item,
      owner.id,
      owner.name,
      "День " +
        s.worldDay +
        ": " +
        owner.name +
        " выиграл реликвию у " +
        loser.name +
        " в Доме секундантов.",
    );
    Object.assign(record, transfer.record);
    trophy = transfer.item;
  }
  s.hero.gold += change;
  f.gold = (f.gold ?? 0) - change;
  if (trophy) {
    if (loser.equipped[trophy.slot] === trophy.id)
      delete loser.equipped[trophy.slot];
    if (won) {
      f.equipment = f.equipment.filter((i) => i.id !== trophy!.id);
      add(trophy);
    } else {
      s.hero.inventory = s.hero.inventory.filter((i) => i.id !== trophy!.id);
      f.equipment.push(trophy);
      if (
        trophy.allowedClasses === "all" ||
        trophy.allowedClasses.includes(f.classId)
      )
        f.equipped[trophy.slot] = trophy.id;
    }
  }
  return (
    (won ? "Выигрыш" : "Потеря") +
    " · " +
    [trophy?.name, change ? Math.abs(change) + " монет" : ""]
      .filter(Boolean)
      .join(" и ") +
    "."
  );
}
