import type {
  EnemyProfile,
  GameSave,
  HeroProfile,
  MemoryKind,
  NpcRelationship,
  Farewell,
} from "../core/WorldTypes";

// Stable across loads, career changes and eras. Never advance the combat or loot RNG.
function identity(id: string) {
  let n = 2166136261;
  for (let i = 0; i < id.length; i++)
    n = Math.imul(n ^ id.charCodeAt(i), 16777619);
  return n >>> 0;
}
export const temperaments = [
  "Открытый",
  "Гордый",
  "Сдержанный",
  "Злопамятный",
  "Весельчак",
  "Заботливый",
] as const;
export function temperament(f: EnemyProfile) {
  return temperaments[identity(f.id) % temperaments.length];
}

export const dreams = [
  {
    title: "Кубок для отца",
    kind: "cup",
    count: 1,
    focus: "arena",
    task: "Выиграть турнир",
    line: "Отец бил в колокол на арене. Однажды я принесу ему кубок, чтобы он сам ударил по нему ложкой.",
    ending:
      "Дал отцу ударить по кубку. Сказал, звук дрянной. А потом заплакал.",
  },
  {
    title: "Своя мастерская",
    kind: "forge",
    count: 4,
    focus: "forging",
    task: "Выполнить четыре закалки",
    line: "Днём бьюсь, ночью учусь у кузнеца. Сделаю четыре удачные закалки, и он отдаст мне второй горн.",
    ending:
      "Теперь у меня свой горн. Знаешь, что я первым делом выковал? Ключ от мастерской.",
  },
  {
    title: "Дорога вдвоём",
    kind: "expedition",
    count: 3,
    focus: "dungeon",
    task: "Вернуться из трёх походов с напарником",
    line: "Когда-то меня вынесли из завала на руках. Я пообещал трижды провести людей под землёй и вернуть домой.",
    ending:
      "Три раза мы вышли на свет вместе. Больше мне по ночам тот завал не снится.",
  },
  {
    title: "Вернуть должок",
    kind: "rematch",
    count: 1,
    focus: "arena",
    task: "Отыграться после поражения у того же бойца",
    line: "Дома у меня на стене список тех, кто уложил меня на песок. Хочу хоть одно имя зачеркнуть.",
    ending:
      "Зачеркнул первое имя. А потом подумал, снял список со стены и растопил им печь.",
  },
  {
    title: "Второе дыхание",
    kind: "training",
    count: 5,
    focus: "training",
    task: "Провести пять совместных тренировок",
    line: "Мне одному за рассветом не угнаться. Хочу пять раз выйти во двор с товарищем, как мы с братом в детстве.",
    ending:
      "Мы уже пять раз встречали рассвет во дворе. Теперь я первым прихожу открывать ворота.",
  },
  {
    title: "Родня по выбору",
    kind: "friends",
    count: 1,
    focus: "training",
    task: "Найти близкого товарища",
    line: "Всю жизнь переезжаю из казармы в казарму. Хоть бы раз кто-нибудь оставил мне место за столом.",
    ending:
      "Сегодня пришёл последним. На лавке у окна меня уже ждали. Даже кружку поставили.",
  },
] as const;
export function ambition(f: EnemyProfile) {
  return dreams[(identity(f.id) >>> 8) % dreams.length];
}

const clamp = (n: number, min = 0) => Math.min(100, Math.max(min, n));
export const MAX_RELATIONSHIPS = 24;
export function relationshipRank(relationship: NpcRelationship): number {
  const kind =
    relationship.kind === "mentor"
      ? 300
      : relationship.kind === "rival"
        ? 200
        : 100;
  if (relationship.fighterId === "hero") return 600;
  if ((relationship.affinity ?? 0) >= 35) return 400 + relationship.intensity;
  return kind + relationship.intensity;
}

export function trimRelationships(enemy: EnemyProfile, latest?: string): void {
  if (
    !enemy.relationships ||
    Object.keys(enemy.relationships).length <= MAX_RELATIONSHIPS
  )
    return;
  const rank = (l: NpcRelationship) =>
    l.fighterId === latest ? 550 : relationshipRank(l);
  const entries = Object.entries(enemy.relationships)
    .sort(
      ([, first], [, second]) =>
        rank(second) - rank(first) ||
        second.lastChangedDay - first.lastChangedDay,
    )
    .slice(0, MAX_RELATIONSHIPS);
  enemy.relationships = Object.fromEntries(entries);
}

export function remember(
  f: EnemyProfile,
  day: number,
  kind: MemoryKind,
  name: string,
  fighterId?: string,
) {
  const list = (f.memories ??= []);
  const last = list[0];
  if (
    last &&
    last.kind === kind &&
    last.name === name &&
    last.fighterId === fighterId &&
    last.day === day
  )
    return;
  list.unshift({ day, kind, name, fighterId });
  if (list.length > 8) {
    // Keep room for personal encounters even in a busy tournament season.
    let index = 8;
    for (let i = 8; i >= 4; i--) {
      if (
        [
          "training",
          "expedition",
          "victory",
          "defeat",
          "cup",
          "rematch",
        ].includes(list[i].kind)
      ) {
        index = i;
        break;
      }
    }
    list.splice(index, 1);
  }
}

export function progressDream(
  f: EnemyProfile,
  kind: (typeof dreams)[number]["kind"],
  day: number,
) {
  if (f.ambitionDay) return;
  const dream = ambition(f);
  if (kind !== dream.kind) return;
  f.ambitionProgress = (f.ambitionProgress ?? 0) + 1;
  if (f.ambitionProgress >= dream.count) {
    f.ambitionDay = day;
    f.history.push("День " + day + " · Сбылась мечта «" + dream.title + "».");
    if (f.history.length > 50) f.history.shift();
  }
}

export function disposition(link?: NpcRelationship) {
  if (!link) return "Незнакомец";
  if (link.kind === "mentor") return "Наставник";
  const a = link.affinity ?? 0;
  if (a <= -50) return "Враг";
  if (a <= -20) return "Недоброжелатель";
  if (a >= 65) return "Близкий друг";
  if (a >= 35) return "Друг";
  if (a >= 15) return "Приятель";
  if (link.kind === "rival" && (link.encounters ?? 0) >= 2) return "Соперник";
  if ((link.respect ?? 0) >= 30) return "Уважает";
  if (link.kind === "ally" && link.affinity === undefined) return "Союзник";
  return "Знакомый";
}
export function ties(f: EnemyProfile, id: string) {
  return f.relationships?.[id];
}

type Person = Pick<EnemyProfile | HeroProfile, "id" | "name">;
function adjust(
  f: EnemyProfile,
  other: Person,
  link: NpcRelationship,
  day: number,
  kind: MemoryKind,
  warmth: number,
  respect: number,
) {
  const old = link.affinity ?? 0;
  link.affinity = clamp(old + warmth, -100);
  link.respect = clamp((link.respect ?? 0) + respect);
  link.lastMeeting = kind;
  link.lastChangedDay = day;
  if (link.kind !== "mentor") {
    if (link.affinity >= 15) link.kind = "ally";
    if (link.affinity <= -12) link.kind = "rival";
  }
  if (link.affinity >= 35 && old < 35) {
    remember(f, day, "friends", other.name, other.id);
    progressDream(f, "friends", day);
  }
  if (link.affinity <= -50 && old > -50)
    remember(f, day, "foes", other.name, other.id);
}
export function sharedDay(
  f: EnemyProfile,
  other: Person,
  link: NpcRelationship,
  day: number,
  kind: "training" | "expedition",
) {
  const warm = temperament(f) === "Открытый" || temperament(f) === "Заботливый";
  adjust(
    f,
    other,
    link,
    day,
    kind,
    (kind === "training" ? 9 : 15) + (warm ? 4 : 0),
    6,
  );
  progressDream(f, kind, day);
  if (!f.memories?.some((m) => m.kind === kind && m.fighterId === other.id))
    remember(f, day, kind, other.name, other.id);
}

export function rememberBout(
  f: EnemyProfile,
  other: Person,
  link: NpcRelationship,
  day: number,
  won: boolean,
  friendly = false,
) {
  const comeback =
    won &&
    (link.lastBoutWon === false ||
      (link.lastBoutWon === undefined && (link.outcomeBalance ?? 0) < 0));
  link.lastBoutWon = won;
  const proud = temperament(f) === "Гордый" || temperament(f) === "Злопамятный";
  link.encounters = (link.encounters ?? 0) + 1;
  link.outcomeBalance = (link.outcomeBalance ?? 0) + (won ? 1 : -1);
  const kind = comeback ? "rematch" : won ? "victory" : "defeat";
  const warmth = friendly
    ? 10
    : won
      ? 2
      : proud
        ? -14
        : (link.affinity ?? 0) >= 35
          ? 1
          : -5;
  adjust(f, other, link, day, kind, warmth, won ? 4 : 11);
  if (comeback) progressDream(f, "rematch", day);
  if (
    other.id === "hero" ||
    comeback ||
    link.encounters === 3 ||
    !f.memories?.length
  )
    remember(f, day, kind, other.name, other.id);
}

type HeroMoment =
  | "greeting"
  | "taunt"
  | "promise"
  | "kept"
  | "broken"
  | "practice"
  | "gift"
  | "lesson"
  | "oath"
  | "toast"
  | "challenge"
  | "mercy"
  | "ransom"
  | "tribute"
  | "mourning"
  | "victory"
  | "defeat";
const feelings: Record<HeroMoment, [number, number]> = {
  greeting: [10, 2],
  taunt: [-16, 0],
  promise: [0, 0],
  kept: [26, 14],
  broken: [-28, -12],
  practice: [12, 7],
  gift: [45, 20],
  lesson: [16, 13],
  oath: [18, 15],
  toast: [14, 8],
  challenge: [-12, 8],
  mercy: [24, 10],
  ransom: [-36, -4],
  tribute: [16, 6],
  mourning: [-52, 0],
  victory: [0, 0],
  defeat: [0, 0],
};
export function heroMoment(s: GameSave, f: EnemyProfile, kind: HeroMoment) {
  const links = (f.relationships ??= {});
  const rival = s.hero.rivalries[f.id];
  const known = !!links.hero;
  const fought = kind === "victory" || kind === "defeat";
  const link = (links.hero ??= {
    fighterId: "hero",
    kind: fought ? "rival" : "ally",
    intensity: 1,
    lastChangedDay: s.worldDay,
    encounters: Math.max(
      0,
      (rival?.meetings ?? (rival?.wins ?? 0) + (rival?.losses ?? 0)) -
        (fought ? 1 : 0),
    ),
    outcomeBalance:
      (rival?.losses ?? 0) -
      (rival?.wins ?? 0) -
      (fought ? (kind === "victory" ? 1 : -1) : 0),
  });
  if (!known) trimRelationships(f, "hero");
  if (fought) {
    if ((link.affinity ?? 0) < 15 && link.kind !== "mentor")
      link.kind = "rival";
    rememberBout(f, s.hero, link, s.worldDay, kind === "victory");
    if (kind === "victory") delete link.avenging;
  } else {
    const [warmth, respect] = feelings[kind];
    const grudge = temperament(f) === "Злопамятный" && warmth < 0;
    adjust(
      f,
      s.hero,
      link,
      s.worldDay,
      kind,
      warmth - (grudge ? 6 : 0),
      respect,
    );
    if (kind === "greeting" || kind === "taunt") link.lastTalk = s.worldDay;
    if (kind === "lesson" || kind === "oath") link.kind = "mentor";
    if (kind === "gift") link.intensity = Math.max(link.intensity, 60);
    if (kind === "practice" || kind === "kept")
      progressDream(f, "training", s.worldDay);
    remember(f, s.worldDay, kind, s.hero.name, s.hero.id);
  }
  link.intensity = clamp(
    Math.max(
      link.intensity + 5,
      Math.abs(link.affinity ?? 0),
      link.respect ?? 0,
    ),
  );
}

export function settlePromise(s: GameSave, practiceId?: string) {
  const p = s.rendezvous;
  if (!p) return;
  const f = s.enemies.find((e) => e.id === p.fighterId);
  if (!f?.alive || f.retiredDay !== undefined) {
    delete s.rendezvous;
    return;
  }
  const met = practiceId === f.id && s.worldDay <= p.until;
  if (!met && s.worldDay <= p.until) return;
  delete s.rendezvous;
  heroMoment(s, f, met ? "kept" : "broken");
  return (
    f.name +
    (met
      ? " запомнит, что вы сдержали слово."
      : " ждал вас во дворе. Обещание нарушено.")
  );
}

export function rememberDeath(
  s: GameSave,
  fallen: EnemyProfile,
  killer: Person,
) {
  const day = s.worldDay;
  const relation = ties(fallen, "hero");
  const rivalry = s.hero.rivalries[fallen.id];
  const school = s.mentors?.find((m) => m.fighterId === fallen.id);
  const role: Farewell["role"] | undefined =
    fallen.id === s.story?.firstGuideId || fallen.id === s.story?.guideId
      ? "guide"
      : s.community?.heir === fallen.id ||
          (s.community?.founded &&
            s.mentors?.some(
              (m) =>
                m.dynastyId === s.community?.founded &&
                m.studentIds.includes(fallen.id),
            ))
        ? "student"
        : school &&
            s.community?.school &&
            school.dynastyId === s.community.school
          ? "teacher"
          : (relation?.affinity ?? 0) >= 35
            ? "friend"
            : (rivalry?.meetings ??
                  (rivalry?.wins ?? 0) + (rivalry?.losses ?? 0)) >= 4 ||
                (relation?.affinity ?? 0) <= -50
              ? "rival"
              : undefined;
  const byHero = killer.id === "hero";
  if (s.rendezvous?.fighterId === fallen.id) delete s.rendezvous;
  if (s.narrativeRivalId === fallen.id) {
    delete s.pendingNarrativeEventId;
    delete s.narrativeRivalId;
  }
  let witness: EnemyProfile | undefined;
  for (const other of s.enemies) {
    if (!other.alive || other.id === killer.id || other.id === fallen.id)
      continue;
    const link = ties(other, fallen.id);
    if (
      !link ||
      (link.kind !== "mentor" &&
        (link.affinity ?? 0) < 35 &&
        !(link.kind === "ally" && link.intensity >= 55))
    )
      continue;
    if (!witness || link.intensity > (ties(witness, fallen.id)?.intensity ?? 0))
      witness = other;
    remember(other, day, "loss", fallen.name, fallen.id);
    if (byHero) {
      heroMoment(s, other, "mourning");
      const grudge = other.relationships?.hero;
      if (grudge) grudge.avenging = fallen.name;
    }
    else {
      const links = (other.relationships ??= {});
      const vengeance = links[killer.id] ?? {
        fighterId: killer.id,
        kind: "rival",
        intensity: 1,
        lastChangedDay: day,
      };
      adjust(other, killer, vengeance, day, "mourning", -55, 4);
      vengeance.intensity = Math.max(70, vengeance.intensity);
      vengeance.avenging = fallen.name;
      links[killer.id] = vengeance;
      trimRelationships(other, killer.id);
      if (vengeance.kind === "rival") other.goal = "vengeance";
    }
  }
  if (!role || s.farewells?.some((entry) => entry.id === fallen.id)) return;
  const memory = fallen.memories?.find(
    (m) =>
      m.fighterId === s.hero.id &&
      m.kind !== "mourning" &&
      !(byHero && m.day === day && m.kind === "defeat"),
  );
  const letters = (s.farewells ??= []);
  letters.unshift({
    day,
    id: fallen.id,
    name: fallen.name,
    killer: killer.name,
    killerId: killer.id,
    byHero,
    role,
    memory,
    witnessId: witness?.id,
    witness: witness?.name,
  });
  if (letters.length > 32) letters.length = 32;
}

export function acknowledgeLoss(
  s: GameSave,
  id: string,
  answer: "honor" | "leave",
) {
  const entry = s.farewells?.find((m) => m.id === id);
  if (!entry || entry.answer) return false;
  entry.answer = answer;
  const survivor = s.enemies.find((f) => f.id === entry.witnessId && f.alive);
  if (survivor && answer === "honor") heroMoment(s, survivor, "tribute");
  return true;
}
