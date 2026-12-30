import type { GameSave } from "../../../../gameplay/core/WorldTypes";
import {
  chapterOf,
  conclusions,
  type CrownStep,
} from "../../../../gameplay/progression/EternalCrown";
import {
  knewBefore,
  traces,
  type Trace,
} from "../../../../gameplay/progression/Traces";
import {
  finds,
  proofFor,
  storyBag,
  type StoryItem,
} from "../../../../gameplay/progression/StoryItems";
import { opinions } from "../traces/locations";
import { descriptions } from "../traces/Evidence";
import type { Entry } from "./entries";

export function memory(s: GameSave, id: Trace): string {
  const before = (other: Trace) => knewBefore(s.traces, other, id);
  const opinion = s.traces?.opinion;
  const pages: Record<Trace, string> = {
    roster:
      "Моё имя стояло в сетке ещё вчера. Я провёл пальцем по буквам. Чернила давно высохли. Рядом с именем кто-то нарисовал колокол.",
    mail:
      "Снял с кирасы пластину. " +
      (before("roster")
        ? "Колокол как на моей заявке."
        : "На груди знак колокола.") +
      " Ниже ножом выведено «Не буди меня, пока не позовут по имени». Перечитал дважды.",
    brand:
      "Кузнец узнал клеймо королевской стражи. Её распустили двести лет назад. А я всё думаю о застёгнутой пряжке. Кто снял эту броню со стражника?",
    wardens:
      "Держал край свитка, пока смотритель читал имена погибших. Целые семьи. Дальше шла чистая бумага. Там, где король велел вместо войска выставить двух бойцов.",
    "free-company":
      "За право перейти мост платили победителю, потом его сыновьям. Одной семье хватало денег на встречу раз в год. Представляю, как долго они прощались.",
    "red-ledger":
      "Сверил обе ведомости. В одной победил мельник, в другой сын судьи. Обе скреплены настоящей печатью. А мальчик, которого вытащили из воды, вырос и сам показал мне эти бумаги.",
    verdict:
      opinion && opinion !== "none"
        ? "У стойки я высказался " +
          opinions[opinion].toLowerCase() +
          ". Интересно, что бы я ответил, если бы сам стоял на мосту?"
        : "Когда спросили, за что бы я вышел на мост, я промолчал.",
    master:
      "Наставник поставил вторую кружку прежде, чем разглядел моё лицо. Узнал по левой руке. Хотелось спросить, как звали того, кого он ждал.",
    trust:
      (s.traces?.lesson === "pupil"
        ? "Меня приняли в школу. "
        : s.traces?.lesson === "rival"
          ? "После моей победы наставник сдержал слово. "
          : "") +
      "Я приложил руку к оттиску его ученика. Палец к пальцу. А потом услышал звон. В тот миг мы оба замолчали.",
    portrait:
      "У всех чемпионов ладонь у левого уха. Под свежей краской проступило моё лицо. Я унёс застёжку с рамы.",
    engraving:
      "Под кристаллом смог прочесть имя. Моё. За день до первой эпохи. Я даже знал заранее, где у пера сорвётся кончик.",
    iona: s.traces?.label
      ? "Иона узнала вещь «" +
        s.traces.label.item +
        "». Запишу её слова. «" +
        s.traces.label.origin +
        "» Старый ярлык остался под новым."
      : "Иона оставила под новым ярлыком старый. Говорит, в следующий раз я буду знать, о чём спросить. Пока помню, запишу это здесь.",
    "iron-widow":
      "Одна дата смерти на всех кольцах. Но одно кольцо после неё носили ещё долгие годы. Золото стало тонким, как бумага.",
    "red-abbot":
      "Настоятель трижды сжигал книгу. В последний раз сохранил полоску бумаги. Надо запомнить дом с тремя ставнями.",
    clockmaker:
      "У третьего колокола нет языка. Часовщик провёл линию к столу писаря. На полях записал, что звонит последнее имя.",
    "nameless-duke":
      "Герцог отдал за трон своё имя. Я обещал вернуть его на пустой герб. Судя по дыркам от гвоздей, уже обещал.",
    scribe:
      "Писарь держал страницу, пока шёл финал. Он узнал меня, отдал ключ и сказал, что этот вопрос я задавал и в прошлый раз.",
    register:
      "Разглядел бороздки на кальке. Целые эпохи выскобленных имён. Перечитал последнюю строку. Моя ещё цела.",
    door: "Ключ повернулся, но ручку держат изнутри. Под пальцами я почувствовал третий удар. Писарь заговорил о втором бойце элиты.",
    elite:
      "Когда его брат стал первым, за ужином для него уже не поставили тарелку. Теперь я понимаю, почему ветеран хочет просто состариться.",
    finale:
      "Это писарь внёс меня в сетку. Он помнит ночь, когда я попросил его об этом. Я помню только утро.",
  };
  return pages[id];
}

const later = [
  [
    "Прежний чемпион хочет забрать подпись. Говорит, ею записали меня на турнир.",
    "Приложил заявки друг к другу. Даже клякса совпала. Даты разделяет целая эпоха.",
    "Мы оба просили ещё один день. Писарь дал его обоим. Строка у него была одна.",
  ],
  [
    "На дворе меня спросили, кто научил меня считать до трёх перед выпадом. Никого не могу вспомнить.",
    "На щепке от стойки под каждым именем три зарубки. Листы сменили, а дерево осталось.",
    "Писарь подтвердил, что чужую память можно передать. Вспоминаю свои первые уроки.",
  ],
  [
    "У столба две тени. Одна тянется к солнцу. Сколько раз здесь уже наступало сегодняшнее утро?",
    "В одной половине формы город с воротами. В другой на их месте улица. Оба оттиска открывают один замок.",
    "У писаря есть двойник. Один вычёркивает имена, другой возвращает их синими чернилами.",
  ],
  [
    "Под настилом арены нашли ступени. Вода стёрла края там, где толпа спускалась к реке.",
    "Из платы за переправу первый король отлил колокол. В бронзе остался жетон с отверстием для шнурка.",
    "Имя победителя стало залогом мира. Чтобы залог жил вечно, колокол возвращает чемпиона под другим именем.",
  ],
  [
    "За столом писаря прежний чемпион начал выводить моё имя. Он пришёл проститься.",
    "Сложили вместе то, что пережило смену эпох. По ту сторону двери всё это время стояли мы.",
    "Я узнал руку, которая держала дверь. Моя собственная.",
  ],
];
export function crownMemory(s: GameSave, step: CrownStep) {
  const c = s.eternal;
  const text =
    later[Math.min(s.legacy.cycle, 6) - 2][
      { meeting: 0, proof: 1, verdict: 2 }[step]
    ];
  if (step === "proof" && c?.witness)
    return c.witness + " вспомнил ту ночь. " + text;
  if (step !== "verdict") return text;
  return (
    text +
    (c?.ending
      ? " Мой выбор — «" + conclusions[c.ending] + "»."
      : c?.choice === "inscribe"
        ? " Я оставил имя на полях."
        : " Я доверил лист ученику.")
  );
}

export function looseEnds(s: GameSave): string[] {
  const r = s.traces?.read ?? {};
  const questions: string[] = [];
  if (s.legacy.cycle === 1) {
    if (r.roster && !r.finale)
      questions.push("Кто вписал меня в сетку до пробуждения?");
    if (r.mail && !r.brand)
      questions.push("Кому принадлежала кираса из осыпи?");
    if (r.master && !r.trust)
      questions.push("Кого наставник узнал по моей стойке?");
    if (r.trust && !r.portrait)
      questions.push("Почему наставник отправил меня в галерею?");
    if (r.portrait && !r.engraving)
      questions.push("Что под ржавчиной на застёжке?");
    if (r["red-ledger"] && !r.verdict)
      questions.push("Почему у одного боя два победителя?");
    if (r.door && !r.elite && !r.finale)
      questions.push("Почему второй в элите уступает первому?");
    if (r.finale) questions.push("Зачем я сам попросил писаря вернуть меня?");
  } else if (chapterOf(s) && !s.eternal?.verdict && s.eternal?.meeting) {
    questions.push(
      [
        "Почему под моей заявкой стоит чужая подпись?",
        "Чьи воспоминания я ношу с собой?",
        "Какой из двух городов настоящий?",
        "Как связаны переправа и арена?",
        "Кому я могу доверить ключ?",
      ][Math.min(6, s.legacy.cycle) - 2],
    );
  }
  return questions;
}

export type PageLine = {
  title: string;
  text: string;
  day: number;
  cycle: number;
  owner: string;
  replay?: Trace;
  crown?: CrownStep;
  item?: StoryItem;
};

// An archive dates the end of the era, not the moment of each decision.
// Keep this summary separate from the dated entries.
export function legacyNotes(s: GameSave) {
  return s.legacy.archives.flatMap(({ cycle, name, testament: t }) => {
    if (!t) return [];
    const notes: string[] = [];
    if (t.opinion)
      notes.push(
        t.opinion === "none"
          ? "У стойки я промолчал."
          : "В споре у стойки я высказался " +
              opinions[t.opinion].toLowerCase() +
              ".",
      );
    if (t.school) notes.push("Оставляю ученикам школу «" + t.school + "».");
    if (t.choice === "inscribe") notes.push("Я вписал имя на полях книги.");
    if (t.choice === "shelter") notes.push("Я спрятал лист у ученика.");
    if (t.ending)
      notes.push("Мой последний выбор — «" + conclusions[t.ending] + "».");
    return notes.length ? [{ cycle, name, notes }] : [];
  });
}

export function diary(s: GameSave) {
  const cycle = s.legacy.cycle,
    owner = s.hero.name;
  const pages: PageLine[] = [];
  for (const item of storyBag(s)) {
    if (item.cycle === cycle) continue;
    const [title, , text] = descriptions[item.id];
    pages.push({
      title,
      text,
      day: item.day,
      owner: item.owner,
      cycle: item.cycle,
      item: item.id,
    });
  }
  if (cycle === 1 && s.traces) {
    for (const id of Object.keys(s.traces.read) as Trace[]) {
      const who = s.traces.names?.[id];
      pages.push({
        title: traces[id] + (who ? " · " + who : ""),
        day: s.traces.read[id]!,
        cycle,
        owner,
        replay: id,
        text: memory(s, id),
        item: id in finds ? finds[id as keyof typeof finds] : undefined,
      });
    }
  }
  const ch = chapterOf(s);
  if (ch)
    for (const key of ["meeting", "proof", "verdict"] as const) {
      const day = s.eternal?.[key];
      if (day)
        pages.push({
          title: ch.labels[key],
          cycle,
          owner,
          day,
          crown: key,
          text: crownMemory(s, key),
          item: key === "proof" ? proofFor(cycle) : undefined,
        });
    }
  // Reverse insertion order within the same day. Separate epochs can share a day number.
  return pages.reverse().sort((a, b) => b.cycle - a.cycle || b.day - a.day);
}

export function continueWith(entries: Entry[]) {
  const available = entries.filter((q) => q.chapter !== "archive" && q.next);
  return (
    available.find(
      (q) => q.category === "story" && q.chapter === "active" && q.place,
    ) ??
    available.find((q) => q.category === "story" && q.place) ??
    available.find((q) => q.category === "story") ??
    available.find((q) => q.chapter === "active")
  );
}
