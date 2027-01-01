import { reunion } from "./ArenaVoices";
import type {
  EnemyProfile,
  GameSave,
  MemoryKind,
  PersonalMemory,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  ambition,
  temperament,
  ties,
} from "../../../../../../gameplay/world/FighterStories";

const childhood: Record<string, string> = {
  "Нижний город":
    "У нас с крыши видно половину арены. Первые свои бои я смотрел, свесившись с водостока.",
  "Пепельная слобода":
    "Дома бельё к полудню чернело от копоти. Зато по звону молота я до сих пор узнаю каждого соседа.",
  "Северный тракт":
    "Я ходил с обозами. Научился спать на ходу, а просыпаться от звука чужого шага.",
  "Рыбацкий квартал":
    "Первые деньги я заработал, распутывая сети. Всё собирался купить лодку, а купил билет на турнир.",
  "Старые казармы":
    "Кашу нам выдавали на четверых. Кто последним вернулся со двора, тому оставалось мыть котелок.",
  "Чёрный хребет":
    "Дома на перевале такой ветер, что первый месяц в городе мне было трудно заснуть в тишине.",
};
export function roots(f: EnemyProfile) {
  if (f.carriedFromCycle)
    return "Я помню арены прошлой эпохи. Если поднять доску у ворот, там ещё вырезаны наши имена.";
  return (
    (Object.prototype.hasOwnProperty.call(childhood, f.origin)
      ? childhood[f.origin]
      : undefined) ?? "Каждый раз перед выходом на песок я вспоминаю дом."
  );
}
export function dreamLine(f: EnemyProfile) {
  const d = ambition(f);
  return f.ambitionDay ? d.ending : d.line;
}
const entries: Record<MemoryKind, string> = {
  greeting: "Подбодрил меня",
  taunt: "Высмеял меня",
  promise: "Дал слово выйти на спарринг",
  kept: "Сдержал слово и пришёл во двор",
  broken: "Зря я ждал его во дворе",
  practice: "Мы провели спарринг",
  gift: "Передал мне реликвию",
  lesson: "Дал мне урок",
  mercy: "Пощадил меня",
  ransom: "Взял с меня выкуп",
  victory: "Моя победа",
  defeat: "Моё поражение",
  rematch: "Я взял реванш",
  training: "Тренировались вместе",
  expedition: "Вернулись из похода вдвоём",
  friends: "Мы стали друзьями",
  foes: "Теперь мы враги",
  loss: "Погиб близкий человек",
  mourning: "От его руки погиб мой товарищ",
  tribute: "Разделил мою скорбь",
  mentor: "Мой первый урок у мастера",
  cup: "Поднял кубок",
  oath: "Основали школу вместе",
  toast: "Поднял за меня кубок",
  challenge: "Бросил мне вызов за столом чемпионов",
};
export function memoryText(m: PersonalMemory) {
  return entries[m.kind] + " · " + m.name;
}

export function greeting(s: GameSave, f: EnemyProfile) {
  const l = ties(f, "hero");
  if (s.rendezvous?.fighterId === f.id)
    return (
      "Я уже занял место во дворе. Жду тебя до дня " +
      s.rendezvous.until +
      " включительно."
    );
  switch (l?.lastMeeting) {
    case "toast":
      return "Слышал, ты поднял за меня кубок. В следующий раз выпьем вместе.";
    case "challenge":
      return "Вызов я помню. В следующий раз поговорим на песке.";
    case "oath":
      return "Учитель, а помнишь наш первый день? Целая школа на двоих!";
    case "mourning":
      return l.avenging ? "Раньше здесь сидел " + l.avenging + " Сядешь на его место после того, что сделал?" :
        "У меня за столом теперь пустое место. Ты знаешь, по чьей вине.";
    case "tribute":
      return "Спасибо, что постоял со мной у могилы. Одному было тяжело.";
    case "kept":
      return "Помнишь наш уговор? Ты тогда пришёл. С тех пор я за тебя ручаюсь.";
    case "broken":
      return "Прождал тебя до темноты. Потом тренировался один.";
    case "gift":
      return "Ту реликвию я запомню. Никто ещё не доверял мне такую вещь.";
    case "mercy":
      return "В тот день ты мог забрать у меня всё. Чем я могу отплатить?";
    case "ransom":
      return "Я до сих пор возвращаю долги за тот выкуп. Доволен?";
    case "taunt":
      return "Опять пришёл смеяться? Прибереги остроты для трибун.";
  }
  const encounter = s.hero.rivalries[f.id];
  if (l?.avenging || (encounter && s.worldDay - Math.max(encounter.lastMetDay, l?.lastTalk ?? 0) >= 30))
    return reunion(s, f);
  if ((l?.affinity ?? 0) <= -20)
    return (l?.respect ?? 0) >= 30
      ? "Будь ты хоть лучшим клинком города, руки я тебе не подам."
      : "Говори, чего хотел. И разойдёмся.";
  if (s.eliteLeagueMemberIds[0] === "hero")
    return (l?.affinity ?? 0) >= 35
      ? "За первым бойцом элиты целая толпа ходит, а поесть ему негде. Садись, я тебе оставил."
      : "Даже в моём квартале знают твоё имя. Каково это, когда все метят на твоё место?";
  if ((l?.affinity ?? 0) >= 35)
    return "А я как раз про тебя рассказывал. Подсаживайся, друг.";
  if (s.hero.crownLeagueWins > 0)
    return "В Лиге короны за тебя болела вся наша улица. Слышал, как мы кричали?";
  if (s.hero.arenaWins[f.arenaIndex] > 0 && !l)
    return "Узнаю тебя! Видел, как тебе вручали кубок. У самого ладони горели, так хлопал.";
  if (l?.lastMeeting === "greeting")
    return "После твоих слов даже дышать полегче. Спасибо.";
  if (!l && f.memories?.[0]?.kind === "loss")
    return "С утра не могу собраться. " + f.memories[0].name + " погиб.";
}

export function personalLine(f: EnemyProfile) {
  return {
    Открытый:
      "Поговорим? После боя всегда хочется с кем-нибудь разделить и радость, и синяки.",
    Гордый: "Когда выйду на песок, выкрикивай моё имя погромче. Я тебя услышу.",
    Сдержанный: "Не привык о себе говорить. Но раз уж спрашиваешь…",
    Злопамятный: "Я помню каждое слово, сказанное у этих стен. Хорошее тоже.",
    Весельчак:
      "Слышал, писарь опять перепутал мой вес с числом побед? Не спеши его поправлять!",
    Заботливый: "Ты сегодня ел? У меня ещё полкаравая в сумке. Бери.",
  }[temperament(f)];
}

export function companionStory(f: EnemyProfile, s: GameSave) {
  const loss = f.memories?.find((m) => m.kind === "loss");
  if (loss && s.worldDay - loss.day <= 4)
    return loss.name + " погиб. Всё ещё по привычке заказываю две кружки.";
  const links = Object.values(f.relationships ?? {})
    .filter((l) => l.fighterId !== "hero")
    .sort(
      (a, b) =>
        Math.abs(b.affinity ?? 0) - Math.abs(a.affinity ?? 0) ||
        b.intensity - a.intensity,
    );
  for (const l of links) {
    const other = s.enemies.find((c) => c.id === l.fighterId);
    if (!other?.alive) continue;
    const name = other.name;
    if (l.kind === "mentor")
      return name + " первым показал, как стоять, когда колени уже дрожат.";
    if (l.lastMeeting === "mourning")
      return name + " убил близкого мне человека. Хочу встретить его на песке.";
    if ((l.affinity ?? 0) <= -20)
      return (
        name +
        " мне поперёк горла. " +
        ((l.respect ?? 0) >= 30
          ? "А бьётся, чтоб его, прекрасно."
          : "Подожди до нашей следующей встречи.")
      );
    if ((l.affinity ?? 0) >= 35)
      return (
        name +
        " знает, когда надо меня встряхнуть, а когда просто посидеть рядом. Таких друзей мало."
      );
    if (l.lastMeeting === "expedition")
      return name + " шёл впереди с факелом. Обратно я вывел нас сам.";
    if (l.kind === "ally")
      return (
        name +
        " и я теперь вместе ходим на тренировки. Договорились будить друг друга."
      );
    return (
      name +
      (l.lastBoutWon
        ? " наверняка уже думает, как взять реванш."
        : " уложил меня на песок. До сих пор разбираю тот бой.")
    );
  }
  return "Пока здесь никого толком не знаю. Может, выйдем как-нибудь вместе во двор?";
}

export function personalReply(f: EnemyProfile, choice: "greeting" | "taunt") {
  const warmth = ties(f, "hero")?.affinity ?? 0;
  if (choice === "greeting" && warmth < -10)
    return "Красиво говоришь. А я помню и другие твои слова.";
  if (choice === "taunt" && warmth >= 35)
    return "Дружище, я бы и сам посмеялся. Только ты в этот раз перегнул.";
  const replies: Record<ReturnType<typeof temperament>, [string, string]> = {
    Открытый: [
      "Спасибо! А теперь давай и ты расскажи, что у тебя на душе.",
      "Я-то думал, мы с тобой ладим. Видно, ошибся.",
    ],
    Гордый: [
      "Слышали, господа? Вот кто умеет ценить мастерство!",
      "Повтори это, когда встретимся на песке.",
    ],
    Сдержанный: [
      "Спасибо. Мне важно было это услышать.",
      "Я тебя услышал. Достаточно.",
    ],
    Злопамятный: [
      "За добро плачу добром. Запомнил.",
      "Слово в слово запомню. Особенно то, как они смеялись.",
    ],
    Весельчак: [
      "Поверю тебе на слово. У зеркала на мой счёт другое мнение!",
      "Шутку я бы тебе простил. Но такую скверную?",
    ],
    Заботливый: [
      "Теперь и я смогу кого-нибудь подбодрить. Спасибо.",
      "Я ведь и тебе помог бы. Зачем ты так?",
    ],
  };
  return replies[temperament(f)][choice === "greeting" ? 0 : 1];
}

export function overheard(a: EnemyProfile, b: EnemyProfile, day: number) {
  const link = ties(a, b.id),
    other = ties(b, a.id);
  if (!link && !other) return;
  const one = link ?? other!;
  const recent = (
    one.lastChangedDay >= (other?.lastChangedDay ?? 0) ? one : other
  )!;
  const line = (
    left: string,
    right: string,
    mood: "angry" | "laugh" | "talk",
  ) => ({ left, right, mood });
  if (link?.lastMeeting === "mourning")
    return line("Я помню его.", "Я тоже.", "angry");
  if (other?.lastMeeting === "mourning")
    return line("Прости.", "Я помню его.", "angry");
  if (link?.avenging || other?.avenging)
    return link?.avenging ? line("Я за друга.", "Знаю.", "angry") : line("Знаю.", "Я за друга.", "angry");
  if (recent.encounters && recent.encounters >= 5 && (recent.respect ?? 0) >= 30 && day % 2)
    return line("Всё помнишь?", "Каждый удар.", "talk");
  if (a.factionId && b.factionId && a.factionId !== b.factionId && (recent.affinity ?? 0) >= 35 && day % 3 === 0)
    return line("Снимем ленты?", "До рассвета!", "laugh");
  if (one.kind === "mentor")
    return link
      ? line("Ещё раз?", "Локоть выше.", "talk")
      : line("Локоть выше.", "Ещё раз?", "talk");
  if (recent.lastMeeting === "rematch")
    return line("Кто теперь?", "До двух побед!", "angry");
  if ((one.affinity ?? 0) <= -20 || (other?.affinity ?? 0) <= -20)
    return day % 2
      ? line("Отойди.", "Заставь!", "angry")
      : line("На арену?", "Хоть сейчас!", "angry");
  if (recent.lastMeeting === "expedition")
    return line("Факел взял?", "В этот раз да!", "laugh");
  if ((one.affinity ?? 0) >= 35)
    return day % 2
      ? line("Как рука?", "Уже лучше.", "talk")
      : line("Я угощаю!", "Идёт!", "laugh");
  if (one.kind === "ally")
    return line("Снова во двор?", "На рассвете!", "talk");
  if ((one.encounters ?? 0) > 1)
    return line("Ещё один бой?", "До звонка!", "talk");
}
