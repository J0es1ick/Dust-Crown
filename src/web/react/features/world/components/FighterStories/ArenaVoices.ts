import type {
  GameSave,
  PendingBattle,
  EnemyProfile,
} from "../../../../../../gameplay/core/WorldTypes";
import { ARENAS } from "../../../../../../catalogs/WorldCatalog";
import { challengeKey } from "../../../../../../gameplay/world/ArenaMemory";
import { temperament } from "../../../../../../gameplay/world/FighterStories";
import { schools } from "../../../../../../gameplay/world/Community";

export const traditions: Record<string, string> = {
  yard: "На крышах Нижнего города сидят даже судьи. Здесь имя победителя кричат трижды, чтобы дома услышали!",
  quarry:
    "Слышите молоты? Каменщики отбивают имена бойцов. В честь чемпиона ударят все разом!",
  harbor:
    "Корабли подняли медные флаги. Пока идёт финал, ни один капитан не отдаст швартовы!",
  "red-hall":
    "Здесь опустят красный полог, едва прольётся кровь. Кто останется за ним, запомните по имени.",
  glass:
    "Не пугайтесь тишины. В Стеклянном зале принято слушать шаги. Аплодисменты берегут до финала.",
  crown:
    "По правую руку от трона оставили пустое кресло. Сегодня победитель сядет рядом с королём!",
  "crown-league":
    "Здесь уже каждый носил венок. Секунданты, снимите с бойцов золото. Начинается Лига короны!",
};
export const arenaName = (id: string) =>
  id === "duel"
    ? "Дом секундантов"
    : (ARENAS.find((a) => a.id === id)?.name ?? "Лига короны");

// First attack, winning, losing and a second meeting, in the fighter's own register.
const character = {
  Открытый: [
    "Давай покажем им!",
    "Дай руку. Хочешь, покажу, где оставил брешь?",
    "Чистая победа. Дай пожму руку!",
    "Думал, разминёмся. Рад тебя видеть!",
  ],
  Гордый: [
    "Смотри на меня!",
    "Запомни, как звучит моё имя с трибун.",
    "Сегодня венок твой. Только сегодня.",
    "В прошлый раз зрители смотрели не туда.",
  ],
  Сдержанный: [
    "Раз. Два.",
    "Ты выдал себя шагом.",
    "Я опоздал на полшага.",
    "Тот же песок. Другая стойка.",
  ],
  Злопамятный: [
    "Запомни этот удар!",
    "Будешь помнить, кому уступил.",
    "Я запомнил. До последнего движения.",
    "Всю ночь повторял, как ты тогда повёл плечом.",
  ],
  Весельчак: [
    "Лови! Сдачи не надо!",
    "Писарь, выдели моё имя покрупнее. Матушке покажу!",
    "Может, просто скажем, что я поскользнулся?",
    "Опять ты? У судьи кончились бумажки с именами?",
  ],
  Заботливый: [
    "Прикрой бок!",
    "Не вставай сразу. Дыши, я подам руку.",
    "Хорошо, что мы оба вышли на своих ногах.",
    "Как рука после прошлого боя?",
  ],
};

export function reunion(s: GameSave, f: EnemyProfile) {
  const r = s.hero.rivalries[f.id],
    link = f.relationships?.hero;
  if (link?.avenging)
    return (
      "Знакомое имя — " +
      link.avenging +
      "? Я вышел за того, кто уже не сможет."
    );
  if (!r) return;
  const gap = s.worldDay - r.lastMetDay;
  if (gap >= 30)
    return (
      "С нашего поединка прошло столько дней — " +
      gap +
      "! А я всё ещё узнаю твой шаг."
    );
  if (r.finalWins && r.finalLosses)
    return (
      "Я помню каждый наш финал. У тебя побед — " +
      r.finalWins +
      ", у меня — " +
      r.finalLosses +
      ". Сверим счёт?"
    );
  if (r.finalLosses)
    return "Помнишь, как я поднял кубок прямо перед тобой? Хочешь поменяться местами?";
  if (r.finalWins)
    return "А я всё вижу твой победный круг после нашего финала.";
  if ((r.consecutiveLosses ?? 0) >= 3)
    return (
      "Ты уступил мне уже " +
      r.consecutiveLosses +
      " раз подряд. Что изменишь сегодня?"
    );
  if (r.wins + r.losses >= 5 && (link?.respect ?? 0) >= 30)
    return "Столько встреч, а я всё ещё стираю ладони на тренировке перед каждым нашим боем.";
  if (r.lastWon !== undefined) return character[temperament(f)][3];
}

const terms = {
  friendly: "Вполсилы, как во дворе!",
  basic: "Только простые удары!",
  blood: "До первой крови!",
  light: "Легко без лат, а?",
  equal: "Теперь мы на равных!",
  series: "Силы на второй оставь!",
  stake: "Зря ты поставил на себя!",
  mortal: "Один из нас останется.",
  lesson: "Повтори за мной!",
  ranked: "",
};

// Return challenge, answer, attack, defeated guardian, victorious guardian.
const bosses: Record<string, string[]> = {
  "iron-widow": [
    "Одно кольцо я всё же вернула. Внук узнал герб. А что останется от тебя?",
    "Пусть останется имя.",
    "Слышишь, звенят?",
    "Возьми кольцо. Найдёшь дом с таким гербом — постучи.",
    "Утром я снова обойду дома.",
  ],
  "red-abbot": [
    "Помнишь пепел той книги? Я нашёл в нём целую страницу.",
    "На ней мы с тобой?",
    "Гори, чернила!",
    "Всё равно наутро принесут новую.",
    "И снова писарь правит строку.",
  ],
  clockmaker: [
    "Ты всё хотел знать, кто звонит в третий. Подойди. Возьмись за верёвку.",
    "Она тёплая… Кто был тут до меня?",
    "Третий удар!",
    "Прислушайся. У колокола нет языка. А он звонит.",
    "Для тебя часы опять стоят.",
  ],
  "nameless-duke": [
    "В прошлый раз ты видел меня впервые. Сейчас тоже?",
    "Нет. Теперь я помню твой голос.",
    "Мы уже были здесь.",
    "Только не забудь меня до следующего раза.",
    "Сколько ещё раз тебе придётся проснуться?",
  ],
  cellar: [
    "На стене ещё одна зарубка. Узнаёшь, где ты стоял?",
    "Вода уже у пояса. С дороги.",
    "Глубже!",
    "Ключ унесло течением…",
    "Уровень воды отмечу здесь.",
  ],
  catacombs: [
    "Младший из братьев проснулся. Говорит, слышал твои шаги.",
    "Пусть знает, что я вернулся.",
    "Караул, встать!",
    "Братья, пропустите его.",
    "Тише. Дайте ему уснуть.",
  ],
  forge: [
    "С прошлого боя я берегу для тебя один уголёк.",
    "Тогда раздувай меха.",
    "Молот, бей!",
    "Видишь, как остывает сталь?",
    "Закройте горн.",
  ],
  archive: [
    "Строка, которую ты просил оставить пустой, всё ещё здесь.",
    "Переверни лист.",
    "Ставлю точку!",
    "Теперь ты держишь перо.",
    "Осталась только дата.",
  ],
  vault: [
    "Кто-то взломал печать изнутри. За тобой пришли?",
    "Я пришёл сам.",
    "Запереть свод!",
    "Бери, пока двери открыты.",
    "Ещё одна вещь в моей сокровищнице.",
  ],
};
export type Voice = { speaker: string; line: string; id?: string };
// An NPC's surname is often an initial with its own full stop.
export const spokenLine = (line: string) => line.replace(/\.\.(?=\s|$|»)/g, ".");
export interface BoutVoices {
  entrance?: Voice;
  debut?: boolean;
  challenge?: readonly [string, string];
  cry?: string;
  win?: Voice;
  loss?: Voice;
  stands?: Voice;
  consolation?: Voice;
}

// Keep the cast fixed for a bout. The tournament may advance while its
// result is still on screen, so only use outcomes from earlier rounds.
export function spectators(s: GameSave, p: PendingBattle, voices: BoutVoices) {
  const t = p.tournament;
  const official = !!t || voices.entrance?.speaker === "Глашатай";
  if (
    !official &&
    (p.kind !== "duel" || p.context?.practice || p.context?.front || p.clash)
  )
    return [];
  const known = new Map(s.enemies.map((f) => [f.id, f]));
  const seats = new Set<string>();
  const invite = (id?: string) => {
    if (
      !id ||
      id === p.enemyId ||
      id === "hero" ||
      id === p.pact?.second ||
      id === p.pact?.otherSecond
    )
      return;
    const f = known.get(id);
    if (f?.alive && !f.missing && f.retiredDay === undefined) seats.add(id);
  };
  invite(voices.stands?.id);
  invite(voices.consolation?.id);
  if (t) {
    for (const match of t.matches) {
      if (match.bye || match.round >= t.round) continue;
      invite(match.firstId === match.winnerId ? match.secondId : match.firstId);
    }
  }
  for (const f of s.enemies) {
    if ((f.relationships?.hero?.affinity ?? 0) >= 35) invite(f.id);
    if (seats.size >= 3) break;
  }
  if (t) {
    for (const id of t.initialSeeds) invite(id);
  }
  return [...seats]
    .slice(0, t ? Math.min(8, 2 + t.round * 2) : 3)
    .map((id) => known.get(id)!);
}

export function boutVoices(s: GameSave, p: PendingBattle): BoutVoices {
  if (p.clash || p.context?.front === "masks") return {};
  const f = p.enemy,
    id = f.id,
    hero = s.hero,
    t = p.tournament;
  const speaks = (line: string): Voice => ({ speaker: f.name, id, line });
  const call = (line: string): Voice => ({ speaker: "Глашатай", line });
  const war = s.banners?.war;
  const sameSide = f.factionId && war?.side === f.factionId;
  const banner =
    war?.lastBattle && f.factionId && war.side
      ? sameSide
        ? "На площади мы стояли под одним знаменем. Здесь судья разведёт нас по углам."
        : war.partner === f.factionId
          ? "Пока наши командиры держат слово, давай обойдёмся без злобы."
          : "Мои ещё не убрали знамёна с площади. Здесь я сражаюсь за себя."
      : undefined;
  if (p.context?.encounterType === "faction-hunter")
    return {
      challenge: [
        banner ?? "Ты дорого обошёлся моим людям. Сегодня я пришёл за долгом.",
        "Скажи им, где меня искать, если сам не справишься.",
      ],
      cry: "За своих!",
      win: speaks("И кто теперь понесёт весть?"),
      loss: speaks("Счёт закрыт."),
    };
  if (p.kind === "legacy-champion") {
    const era = s.legacy.archives.find(
      (a) => "legacy-" + a.cycle === p.activityId,
    );
    if (era)
      return {
        challenge: [
          s.voices?.challenges["boss/" + p.activityId]
            ? "Каждый раз ты чуть дольше смотришь на меня. Узнал?"
            : "Когда закончилась моя эпоха, на листе осталось одно имя. " +
              era.name +
              ". Тебе оно знакомо?",
          "Покажи мне, каким был твой последний бой.",
        ],
        cry: "Не повторяй моих ошибок!",
        win: speaks("Значит, ты пойдёшь дальше меня."),
        loss: speaks("Мой путь ты знаешь. А твой ещё не записан."),
      };
  }
  const key = challengeKey(p);
  if (key) {
    const past = s.voices?.challenges[key];
    const boss = (p.context?.nodeKind === "alternate-boss"
      ? undefined
      : bosses[p.activityId]) ?? [
      "Снова здесь? Я знаю, какой удар ты оставляешь напоследок.",
      "Тогда начну с него.",
      "Вспоминай!",
      "Дальше иди один.",
      "Попробуешь ещё?",
    ];
    return {
      challenge: past
        ? [
            past.wins + past.losses === 1
              ? boss[0]
              : past.lastWon
                ? "Ты победил меня. Зачем вернулся?"
                : "Снова за тем, что не сумел взять?",
            past.wins + past.losses === 1
              ? boss[1]
              : "Остался один вопрос. Слушай мой клинок.",
          ]
        : undefined,
      cry: boss[2],
      win: speaks(boss[3]),
      loss: speaks(boss[4]),
    };
  }
  if (!t && p.kind !== "duel" && !p.kind.startsWith("legend-")) return {};
  const r = hero.rivalries[id],
    link = f.relationships?.hero;
  const old = reunion(s, f);
  const friend = (link?.affinity ?? 0) >= 35;
  const style = character[temperament(f)];
  const grudge = link?.avenging;
  const result: BoutVoices = {
    cry: grudge
      ? "За тебя, " + grudge.replace(/\.$/, "") + "!"
      : p.pact?.form === "series" && p.pact.wins + p.pact.losses
        ? "Помни счёт. " + p.pact.wins + " на " + p.pact.losses + "!"
        : (p.pact && terms[p.pact.form]) ||
          (friend || link?.lastMeeting ? undefined : style[0]),
    win: speaks(
      friend
        ? "Как договаривались, сегодня плачу я. До встречи за столом!"
        : r?.lastWon === false
          ? "Взял реванш. Значит, следующий ход мой."
          : style[2],
    ),
    loss: speaks(
      grudge
        ? "Я сдержал слово. " + grudge + " Теперь можешь покоиться с миром."
        : r?.lastWon === true
          ? "В прошлый раз ты был сильнее. Сегодня мой день."
          : style[1],
    ),
  };
  if (!t) {
    if (p.kind === "legend-defense" || p.kind === "legend-hunt") {
      result.entrance = call(
        p.kind === "legend-defense"
          ? hero.name + " защищает титул легенды. Претендент — " + f.name + "!"
          : "Титул легенды оспаривает " +
              hero.name +
              ". Против него — " +
              f.name +
              "!",
      );
    } else if (!p.context?.practice && !p.pact?.wins && !p.pact?.losses) {
      const personal = old ?? banner;
      if (personal) result.entrance = speaks(personal);
      if (s.blades?.champion === id && !grudge)
        result.entrance = call(
          "Первый клинок — " +
            f.name +
            "! Против него выходит " +
            hero.name +
            "!",
        );
    }
    return result;
  }

  const page = s.voices?.arenas[t.activityId];
  const index = ARENAS.findIndex((a) => a.id === t.activityId);
  const cups = index < 0 ? hero.crownLeagueWins : (hero.arenaWins[index] ?? 0);
  const debut = !t.heroBattles.length && !page?.entered && !cups;
  const final = t.pairs.length === 1;
  const holder = page?.champion === id;
  const levelGap = p.session.enemy.level - p.session.hero.level;
  const upstart = levelGap >= 5;
  const roster = s.community?.school || s.community?.founded ? schools(s) : [];
  const schoolLeader = roster.find(
    (a) => a.id === s.community?.school,
  )?.masterId;
  const master = schoolLeader === id;
  const pupil =
    s.community?.heir === id ||
    roster
      .find((a) => a.id === s.community?.founded)
      ?.students.some((a) => a.id === id);
  const eligible = (a: EnemyProfile) =>
    a.alive && !a.missing && a.retiredDay === undefined && a.id !== id;
  const mentor =
    s.enemies.find((a) => eligible(a) && a.id === schoolLeader) ??
    s.enemies.find((a) => eligible(a) && a.id === s.story?.guideId);
  function introduction() {
    if (debut) return traditions[p.activityId];
    if (holder)
      return (
        "Прошлый кубок здесь поднял " +
        f.name +
        ". За ним уже идёт " +
        hero.name +
        "!"
      );
    if (master || pupil)
      return "Ученик против учителя! Чьей науке сегодня хлопать?";
    if (r?.finalWins || r?.finalLosses)
      return (
        "Они уже встречались в финале. " +
        hero.name +
        " — " +
        (r.finalWins ?? 0) +
        ", " +
        f.name +
        " — " +
        (r.finalLosses ?? 0) +
        "!"
      );
    if (final)
      return (
        "В финале — " +
        hero.name +
        " и " +
        f.name +
        "! " +
        (friend
          ? "Друзья делят стол. Разделят ли славу?"
          : "Трибуны, чей голос громче?")
      );
    if (!t?.heroBattles.length) {
      if (page?.defeats && page.defeats >= 3)
        return (
          hero.name +
          " возвращается. Уже " +
          page.defeats +
          " попыток без кубка. Может быть, сегодня?"
        );
      if (page?.champion === "hero" || (cups && cups % 5 === 0))
        return (
          hero.name + " снова с нами! На этой арене кубков — " + cups + "."
        );
    }
    if (f.carriedFromCycle)
      return f.name + " помнит прошлую эпоху. Узнаёте эту стойку?";
    if (s.eliteLeagueMemberIds[0] === id)
      return "Внимание! " + f.name + " — первый боец элиты!";
  }
  const intro = introduction();
  result.debut = debut;
  result.entrance = intro
    ? call(intro)
    : old && grudge
      ? speaks(old)
      : undefined;
  const verdict = master
    ? "Учитель первым склонил голову перед учеником."
    : pupil
      ? "До чего близко ученик подобрался к мастеру!"
      : holder
        ? "Прошлый чемпион выбывает! " + hero.name + " оставляет его без кубка."
        : upstart
          ? "Разница в уровнях — " +
            levelGap +
            ". А побеждает тот, на кого не ставили!"
          : undefined;
  if (final) {
    result.win = call(
      hero.name +
        "! " +
        (!cups
          ? "Первый кубок на этой арене!"
          : page?.defeats
            ? "После стольких попыток кубок снова твой!"
            : "Ещё одна победа! Кубков на этой арене — " + (cups + 1) + ".") +
        (verdict ? " " + verdict : ""),
    );
    result.loss = call(
      "Кубок поднимает " + f.name + ". А второй круг почёта — для финалиста!",
    );
  } else if (verdict) result.win = call(verdict);
  if (mentor && (final || debut || upstart)) {
    result.stands = {
      speaker: mentor.name,
      id: mentor.id,
      line: final
        ? "Вдохни. Посмотри на трибуны. Этот день ты запомнишь."
        : "Пей маленькими глотками. И следи, кто выйдет из соседней пары.",
    };
    result.consolation = {
      speaker: mentor.name,
      id: mentor.id,
      line: final
        ? "Сейчас больно смотреть на кубок. Смотри на руки победителя. Завтра разберём этот удар."
        : "Вставай. Я помню своё первое поражение лучше, чем первую победу.",
    };
  } else if (final || holder || debut || upstart) {
    result.stands = {
      speaker: "С трибун",
      line: friend
        ? "Друзья, поклонитесь вместе!"
        : "Ещё круг! Мы с галёрки не видели!",
    };
    result.consolation = {
      speaker: "С трибун",
      line: final
        ? "Обоих на круг! Оба заслужили!"
        : "Ничего, мы запомнили твоё имя!",
    };
  }
  const other = t.matches.find(
    (m) => !m.bye && !m.heroInvolved && m.round === t.round,
  );
  if (other && !result.stands) {
    const rival = s.enemies.find((a) => eligible(a) && a.id === other.winnerId);
    if (rival)
      result.stands = {
        speaker: rival.name,
        id: rival.id,
        line:
          (rival.relationships?.hero?.affinity ?? 0) >= 35
            ? "Я тоже прошёл! Если жребий сведёт нас вместе, обещай биться всерьёз."
            : "Мой бой уже кончился. Я успел разглядеть твою стойку.",
      };
  }
  return result;
}
