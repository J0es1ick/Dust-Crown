import { chapterOf, steps as crownSteps, conclusions, lastEnding, type CrownStep } from "../../../../gameplay/progression/EternalCrown";
import { chronicleEntries } from "../banners/Stories";
import type { WorldGame } from "../../../../gameplay/core/WorldGame";
import type {
  GameSave,
  ContractOffer,
} from "../../../../gameplay/core/WorldTypes";
import {
  ARENAS,
  DUNGEONS,
  DUEL_BOSSES,
} from "../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../catalogs/WorldExpansionCatalog";
import {
  canRead,
  traceAt,
  traces,
  factions,
  archiveStops,
  bosses,
  type Trace,
} from "../../../../gameplay/progression/Traces";
import { track, fates } from "../../../../gameplay/duels/Masters";
import {
  schools,
  warrants,
  contractValid,
  active,
} from "../../../../gameplay/world/Community";
import { FACTION_CAMPAIGN_STAGES } from "../../../../gameplay/world/FactionCampaign";
import {
  contractDestinations,
  type PlaceId,
} from "../map/components/MapShortcuts/places";
import { tracePlaces, opinions } from "../traces/locations";

type Note = { crown?:CrownStep; title: string; text?: string; day?: number; replay?: Trace };
export type Chapter = "active" | "new" | "archive";
export const categories = {
  story: "Сюжет",
  banners: "Век знамён",
  side: "Второстепенные",
  contracts: "Контракты",
  factions: "Фракции",
  duels: "Дуэли и мастера",
  tournaments: "Турниры",
  expeditions: "Экспедиции",
} as const;
export type Category = keyof typeof categories;
export interface Entry {
  front?: import("../../../../gameplay/world/banners/Chronicle").Front;
  category: Category;
  id: string;
  chapter: Chapter;
  title: string;
  kind: string;
  detail: string;
  progress?: string;
  due?: number;
  day?: number;
  notes?: Note[];
  next?: string;
  place?: PlaceId;
  walk?: boolean;
  anchor?: string;
}

const stories: ["story" | "side", string, string, Trace[]][] = [
  [
    "story",
    "Знак колокола",
    "Кто вписал моё имя в турнирный список ещё до того, как я проснулся?",
    ["roster", "mail", "brand"],
  ],
  [
    "side",
    "Спор у стойки",
    "В таверне рассказывают три разные истории об одном поединке на мосту.",
    [...factions, "verdict"],
  ],
  [
    "story",
    "Старый знакомый",
    "Кого наставник узнал по моей стойке?",
    ["master", "trust"],
  ],
  [
    "story",
    "Галерея чемпионов",
    "Под ареной сохранились портреты былых чемпионов.",
    ["portrait", "engraving"],
  ],
  [
    "side",
    "Знакомая работа",
    "В старой книге Ионы может найтись прежний владелец реликвии.",
    ["iona"],
  ],
  [
    "story",
    "Королевский архив",
    "У победителя Королевского турнира есть право попросить ключ в ратуше.",
    [...archiveStops],
  ],
  [
    "story",
    "Вторая строка",
    "Что удерживает ветерана на второй ступени элиты?",
    ["elite"],
  ],
  ["story", "Последний звон", "На вершине элиты меня ждёт писарь.", ["finale"]],
];
const findings: Partial<Record<Trace, string>> = {
  roster: "В списке рядом с моим именем нарисован колокол.",
  mail: "На нагруднике тот же знак. Я забрал пластину с клеймом.",
  brand: "Кузнец узнал знак королевской стражи, распущенной двести лет назад.",
  wardens: "Один бой сохранил оба села на берегах реки.",
  "free-company":
    "Победитель и его сыновья получили право собирать плату за мост.",
  "red-ledger":
    "Подлинные печати стоят на двух списках с разными победителями.",
  master: "Наставник знал бойца, который так же держал левую руку.",
  trust:
    "Тот боец прикрывал ухо, когда слышал звон. Стоит осмотреть галерею под ареной.",
  portrait: "На портрете моё лицо. Я снял с рамы застёжку.",
  engraving:
    "На обороте застёжки сохранилась запись о чемпионе до первой эпохи.",
  register: "Из книги выскоблены имена чемпионов. Моя строка уцелела.",
  scribe: "Писарь узнал меня и дал ключ.",
  door: "За дверью нет эха. Писарь советует поговорить со вторым бойцом элиты.",
};
function note(s: GameSave, replay: Trace): Note {
  const who = s.traces?.names?.[replay];
  return {
    title: traces[replay] + (who ? " · " + who : ""),
    day: s.traces?.read[replay],
    replay,
    text:
      replay === "verdict" && s.traces?.opinion
        ? "Мой выбор — " + opinions[s.traces.opinion].toLowerCase() + "."
        : findings[replay],
  };
}

function investigations(s: GameSave, list: Entry[]) {
  if (s.legacy.cycle !== 1) return;
  const school =
    s.hero.highestArena >= 3
      ? schools(s).find((h) =>
          s.traces?.school
            ? h.id === s.traces.school
            : h.id !== s.community?.founded,
        )
      : undefined;
  for (const [category, title, detail, steps] of stories) {
    const read = steps.filter((id) => s.traces?.read[id]);
    const remaining = steps.filter((id) => !s.traces?.read[id]);
    const ready = remaining.find((id) => canRead(s, id, school?.id));
    if (!read.length && !ready) continue;
    const goal = ready ?? remaining[0];
    const notes = read.map((id) => note(s, id)).sort((a, b) => a.day! - b.day!);
    const entry: Entry = {
      id: "story-" + steps[0],
      category,
      title,
      detail,
      notes,
      kind: "Следы прошлого",
      day: notes[notes.length - 1]?.day,
      progress: read.length + " / " + steps.length,
      chapter: !remaining.length ? "archive" : read.length ? "active" : "new",
    };
    if (goal) {
      const place = tracePlaces[goal];
      const marker = traceAt(s, place, school?.id);
      entry.walk = true;
      entry.place = place;
      entry.next =
        !ready && goal === "mail"
          ? "Начните экспедицию и осмотрите осыпь у входа в данж."
          : !ready && goal === "trust"
            ? school
              ? "Вступите в школу «" +
                school.name +
                "» или победите её, затем вернитесь к наставнику."
              : "Школу из первой встречи больше не найти. В архиве школ можно узнать о её судьбе."
            : place === "fighters"
              ? "В школе «" +
                school?.name +
                "» поговорите с наставником. Ищите колокольчик «" +
                traces[goal] +
                "»."
              : marker === "archive"
                ? "Откройте Королевский архив. Следующая зацепка — «" +
                  traces[goal] +
                  "»."
                : marker && marker !== goal
                  ? "Сначала осмотрите «" +
                    traces[marker] +
                    "». Затем ищите «" +
                    traces[goal] +
                    "»."
                  : "Найдите колокольчик «" + traces[goal] + "».";
      if (place === "fighters" && school) entry.anchor = "school-" + school.id;
    }
    list.push(entry);
  }
}

function masters(game: WorldGame, list: Entry[]) {
  const s = game.save;
  for (const boss of DUEL_BOSSES) {
    const path = track(s, boss);
    const won = s.defeatedBosses.includes(boss.id);
    const fate = s.blades?.fates?.[boss.id];
    const notes: Note[] = path.steps
      .filter((step) => s.blades?.clues?.includes(step[2]))
      .map((step) => ({
        title: step[2] + " · " + step[3],
        text: step[4],
      }));
    if (
      !won &&
      !notes.length &&
      (boss.requiredArena > s.hero.highestArena ||
        (boss.requiredBoss && !s.defeatedBosses.includes(boss.requiredBoss)))
    )
      continue;
    const entry: Entry = {
      id: "master-" + boss.id,
      category: "duels",
      title: boss.name,
      detail: boss.description,
      kind: "Первый клинок · " + path.hall,
      chapter: won || notes.length ? "active" : "new",
      notes,
      progress: "Улики " + notes.length + " / " + path.steps.length,
    };
    if (won) {
      const scene = bosses.find((id) => id === boss.id);
      notes.push({
        title: "Победа · " + boss.place,
        text: fate ? "Решение — " + fates[fate] : undefined,
      });
      if (scene && s.traces?.read[scene]) notes.push(note(s, scene));
      if (!fate) {
        entry.next = "Вернитесь к доске вызовов и решите судьбу мастера.";
        entry.place = "bosses-section";
      } else if (scene && canRead(s, scene) && !s.traces?.read[scene]) {
        const first = traceAt(s, "bosses-section");
        entry.next =
          first && first !== "archive" && first !== scene
            ? "Сперва прочтите «" +
              traces[first] +
              "», затем «" +
              traces[scene] +
              "»."
            : "После боя остался след. Найдите «" + traces[scene] + "».";
        entry.place = "bosses-section";
        entry.walk = true;
      } else entry.chapter = "archive";
    } else if (path.eligible && path.next) {
      entry.next =
        path.next[3] + " ждёт вас. Найдите знак «✦ " + path.next[2] + "».";
      entry.place = path.next[0];
      entry.walk = true;
    } else {
      const status = game.availability(boss);
      entry.next = status.unlocked
        ? "Вызовите мастера на бой. Место встречи — " + boss.place + "."
        : status.reason;
      entry.place = status.unlocked
        ? "bosses-section"
        : s.hero.level < path.level
          ? game.trainingLevelCap() > s.hero.level
            ? "daily-actions-section"
            : "tournaments-section"
          : path.hasRating
            ? "dungeons-section"
            : "duels-section";
    }
    list.push(entry);
  }
}

const outcomes = {
  completed: "Выполнен",
  expired: "Срок истёк",
  abandoned: "Отказ",
  withdrawn: "Отозван",
};
const faction = (id: string) =>
  FACTIONS.find((f) => f.id === id)?.name ?? "Фракция";
function contract(c: ContractOffer, accepted: boolean): Entry {
  const hunt = !!c.fighterId;
  return {
    id: c.id,
    category: "contracts",
    title: c.title,
    chapter: accepted ? "active" : "new",
    kind: (hunt ? "Розыск" : "Контракт") + " · " + faction(c.factionId),
    detail: c.description,
    progress: c.progress + " / " + c.target,
    due: c.expiresDay,
    next: accepted
      ? hunt
        ? "На доске поручений выберите «Выследить». Обычная дуэль не засчитывается."
        : "Продолжайте поручение. Награду выдадут сразу после выполнения."
      : (hunt ? "На доске розыска" : "На доске поручений") +
        " выберите «" +
        c.title +
        "» и условия награды.",
    place: accepted && !hunt ? contractDestinations[c.objective] : "contracts",
    anchor: accepted
      ? hunt
        ? "active-contract"
        : undefined
      : (hunt ? "wanted-" : "orders-") + c.id,
  };
}

function business(game: WorldGame, list: Entry[]) {
  const s = game.save;
  if (s.activeContract) list.push(contract(s.activeContract, true));
  if (game.isFeatureUnlocked("contracts")) {
    if (!s.activeContract) {
      for (const c of [...s.contractOffers, ...warrants(s)])
        if (c.expiresDay >= s.worldDay && contractValid(s, c))
          list.push(contract(c, false));
    }
    for (const campaign of game.factionCampaigns()) {
      const {
        factionId: id,
        current,
        completedStages,
        completed,
        progress,
        claimable,
        unlocked,
      } = campaign;
      const notes = FACTION_CAMPAIGN_STAGES.filter(
        (stage) => stage.factionId === id,
      )
        .slice(0, completedStages)
        .map((stage) => ({ title: stage.title, text: "Награда получена." }));
      const reputation = s.hero.factionReputation[id] ?? 0;
      if (
        !completed &&
        !unlocked &&
        !completedStages &&
        !progress &&
        !reputation
      )
        continue;
      const destination =
        completed || claimable || !unlocked || current.event === "contract"
          ? "contracts"
          : contractDestinations[current.event];
      list.push({
        id: "campaign-" + id,
        category: "factions",
        title: faction(id),
        kind: "Кампания фракции",
        chapter: completed
          ? "archive"
          : progress || completedStages
            ? "active"
            : "new",
        detail: completed
          ? "Все поручения фракции выполнены."
          : current.title + " · " + current.description + ".",
        progress: completed ? undefined : progress + " / " + current.required,
        next: completed
          ? undefined
          : claimable
            ? "Заберите награду за этап у фракции в таверне."
            : !unlocked
              ? "Повысьте репутацию у фракции до " +
                current.reputation +
                ". Сейчас " +
                reputation +
                "."
              : current.description +
                " (" +
                progress +
                " / " +
                current.required +
                ").",
        notes,
        place: completed ? undefined : destination,
        anchor: claimable
          ? "factions"
          : destination === "contracts"
            ? "orders"
            : undefined,
      });
    }
  }
  s.contractHistory?.forEach((c, i) =>
    list.push({
      id: "history-" + i,
      category: "contracts",
      chapter: "archive",
      kind: faction(c.factionId),
      title: c.title,
      detail: c.description,
      progress: outcomes[c.result],
      day: c.day,
    }),
  );
}

function crownQuest(s: GameSave, list: Entry[]) {
  const ch = chapterOf(s),
    log = s.eternal;
  if (!ch) {
    const ending = lastEnding(s);
    if (ending)
      list.push({
        id: "eternal-finale",
        title: conclusions[ending],
        kind: "Вечная корона",
        category: "story",
        chapter: "archive",
        detail:
          "История короны завершена. В летописи осталось последнее решение.",
        notes: [
          {
            title: conclusions[ending],
            text: s.legacy.archives.find((a) => a.testament?.ending)?.name,
          },
        ],
      });
    return;
  }
  const { step, prev, locations, labels } = ch;
  const completed = crownSteps.filter((k) => !!log?.[k]);
  const decision = log?.ending
    ? conclusions[log.ending]
    : log?.choice === "inscribe"
      ? "Имя осталось на полях книги."
      : log?.choice === "shelter"
        ? "Лист хранит ученик."
        : undefined;
  list.push({
    id: "eternal-crown",
    category: "story",
    kind: "Вечная корона · Эпоха " + s.legacy.cycle,
    title: ch.name,
    chapter: step ? "active" : "archive",
    day: log?.verdict,
    detail:
      decision ??
      (step === "meeting"
        ? "На тренировочном дворе ждёт " +
          prev.name +
          ". В официальной летописи его имя выскоблено."
        : step === "proof"
          ? "След прежнего чемпиона ведёт дальше. Улика поможет понять, почему в книге оказалось ваше имя."
          : "Улика у вас. Писарь ждёт в ратуше. Какое имя останется на следующей странице?"),
    progress: completed.length + " / 3",
    next: step
      ? ch.need || "Найдите колокольчик «" + labels[step] + "»."
      : undefined,
    place: step && !ch.need ? locations[step] : undefined,
    walk: true,
    notes: completed.map((k) => ({
      title: labels[k],
      crown: k,
      day: log?.[k],
      text:
        k === "verdict" ? decision : k === "meeting" ? prev.name : log?.witness,
    })),
  });
}

export function questEntries(game: WorldGame): Entry[] {
  const s = game.save,
    list: Entry[] = [];
  crownQuest(s,list);
  if (s.rendezvous && s.rendezvous.until >= s.worldDay) {
    const fighter = s.enemies.find(
      (f) => f.id === s.rendezvous!.fighterId && active(f),
    );
    if (fighter)
      list.push({
        id: "meeting",
        category: "side",
        title: fighter.name,
        kind: "Договорённость",
        chapter: "active",
        due: s.rendezvous.until,
        detail: "Мы договорились встретиться на тренировочном дворе.",
        next: "Выберите «Спарринг» и проведите дружеский бой.",
        place: "daily-actions-section",
        walk: true,
      });
  }
  for (const f of s.enemies) {
    for (const [index, m] of (f.memories ?? []).entries()) {
      if (
        m.fighterId !== s.hero.id ||
        (m.kind !== "kept" && m.kind !== "broken")
      )
        continue;
      list.push({
        id: "promise-" + f.id + "-" + index,
        category: "side",
        chapter: "archive",
        title: f.name,
        kind: "Договорённость",
        day: m.day,
        detail:
          m.kind === "kept"
            ? "Мы встретились на тренировочном дворе и провели спарринг."
            : "Я не пришёл на обещанный спарринг.",
      });
    }
  }
  const guest =
    s.blades?.invite &&
    s.enemies.find((f) => f.id === s.blades?.invite && active(f));
  if (guest)
    list.push({
      id: "envoy",
      category: "duels",
      title: "Две вершины",
      kind: "Приглашение",
      chapter: "active",
      detail: guest.name + " предлагает встречу двух чемпионов.",
      next: "В дуэлях выберите «Две вершины», чтобы обсудить условия.",
      place: "duels-section",
    });
  const crownDay = game.registeredCrownLeagueDay();
  if (crownDay && crownDay >= s.worldDay)
    list.push({
      id: "crown",
      category: "tournaments",
      title: "Лига короны",
      chapter: "active",
      kind: "Турнир",
      detail: "Вы записаны на турнир Лиги короны.",
      due: crownDay,
      next: "В день турнира явитесь в Лигу короны.",
      place: "endgame-section",
      walk: true,
    });
  for (const arena of ARENAS) {
    const day = game.registeredTournamentDay(arena.id);
    if (day && day >= s.worldDay)
      list.push({
        id: arena.id,
        category: "tournaments",
        title: arena.name,
        chapter: "active",
        kind: "Турнир",
        detail:
          "Вы записаны на турнир. Место проведения — " + arena.place + ".",
        due: day,
        next:
          day === s.worldDay
            ? "Начните турнир сегодня."
            : "Приходите на арену в день турнира.",
        place: "tournaments-section",
      });
  }
  const trip = s.activeExpedition;
  if (trip)
    list.push({
      id: "trip",
      category: "expeditions",
      title:
        DUNGEONS.find((d) => d.id === trip.dungeonId)?.name ?? "Экспедиция",
      chapter: "active",
      kind: "Поход",
      progress: trip.stage + " / " + trip.maxStages,
      detail: "Пройдено этапов — " + trip.stage + ".",
      next: "Вернитесь к развилке, чтобы продолжить поход.",
      place: "dungeons-section",
    });
  list.push(...chronicleEntries(s));
  investigations(s, list);
  masters(game, list);
  business(game, list);
  return list.sort(
    (a, b) =>
      (a.due ?? Number.MAX_SAFE_INTEGER) - (b.due ?? Number.MAX_SAFE_INTEGER) ||
      (b.day ?? 0) - (a.day ?? 0),
  );
}
