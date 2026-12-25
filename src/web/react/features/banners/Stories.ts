import type { GameSave } from "../../../../gameplay/core/WorldTypes";
import {
  calendar,
  deadline,
  favorObjective,
  fronts,
  open,
  phase,
  sides,
  type Front,
} from "../../../../gameplay/world/banners/Chronicle";
import {
  fighter,
  factionName,
} from "../../../../gameplay/world/banners/Journal";
import {
  maskName,
  maskOpponent,
  poison,
} from "../../../../gameplay/world/banners/Masks";
import { sideOf } from "../../../../gameplay/world/banners/Campaign";
import type { Entry } from "../quests/entries";

export const missions = {
  wardens: {
    title: "Удар в колокол",
    task: "Станьте чемпионом любого турнира",
    first:
      "Я таскал раненых с этого моста, когда арен ещё не было. Собери людей на трибунах. Пусть командиры увидят, как один бой заменяет целую войну.",
    last: "Пока звонил колокол, обе стороны сложили оружие. Рота просит открыть мост. Если доверимся им, за нашей спиной останется целая армия.",
    oath: "Запереть мост",
    ally: "Открыть проход беженцам",
    betray: "Впустить отряд Роты",
  },
  "free-company": {
    title: "Цена свободы",
    task: "Победите в дуэли на рейтинг",
    first:
      "На трибунах кричат, что победить может каждый. Только за вход берут месячное жалованье. Выиграй на дворе без покровителей. Люди поверят, что могут сами за себя постоять.",
    last: "Горожане пошли за тобой. Красная книга обещает списать долги, если мы передадим им имена сборщиков. А за имена наших командиров заплатят тебе лично.",
    oath: "Сжечь долговые списки",
    ally: "Выдать сборщиков",
    betray: "Продать имена командиров",
  },
  "red-ledger": {
    title: "Чернила на золоте",
    task: "Выполните любой контракт",
    first:
      "Мой брат выиграл финал. Утром в летописи стояло другое имя. Достань мне расписку с доски контрактов. У поддельных печатей один мастер.",
    last: "Печать та самая. Смотрители готовы открыть архив, если мы скроем имена судей до слушания. Можно и вовсе отдать им подлинник. Они щедро платят за тишину.",
    oath: "Огласить имена",
    ally: "Созвать открытый суд",
    betray: "Отдать подлинник",
  },
};
export const labels: Record<Front, string> = {
  capital: "Столица",
  masks: "Подполье",
  missing: "Розыск",
  school: "Школа",
  favor: "Письмо",
};
export function story(s: GameSave, k: Front, preview = sides[0]) {
  const b = s.banners!,
    { war: w, favor, search: q, hall: h, cup: c } = b;
  const title = calendar[k].title;
  const due = deadline(b, k);
  const start = b.start + calendar[k].from;
  const ended = b.endings[k];
  const archive = b.journal.find((p) => p.front === k && p.ending);
  if (ended)
    return {
      title,
      detail: ended,
      speaker: "Летописец",
      goal: "",
      status: "Завершено",
      due,
      day: archive?.day,
      started: true,
    };
  if (s.worldDay < start)
    return {
      title,
      detail: {
        masks:
          "На чёрной лестнице мелом нарисовали восемь масок. Утром рисунок смыли, но на стене осталась дата.",
        missing:
          "Кто-то скупает копии ключей от казарм элиты. Караульный обещал узнать имя покупателя.",
        school:
          "На воротах старого двора висит приказ о выселении. Скоро там соберутся ученики.",
        capital: "На перевале замечены разведчики.",
        favor: "Гонец ещё в пути.",
      }[k],
      goal: "Вернитесь в день " + start + ".",
      due,
      status: "День " + start,
      speaker: "Слухи",
      started: false,
    };
  const base = { title, due, status: "Ещё " + (due - s.worldDay + 1) + " дн." };
  switch (k) {
    case "capital": {
      const m = w.side && missions[w.side];
      const representative = w.mercenaries.find(
        (id) => fighter(s, id)?.factionId === (sideOf(b) ?? preview),
      );
      const envoy = fighter(
        s,
        w.decision === "betray" ? representative : (w.envoy ?? representative),
      );
      const detail = !m
        ? "Стража бросила посты. Три лагеря у ворот ищут бойцов."
        : w.decision
          ? (w.decision === "betray"
              ? "Твой прежний отряд уже знает, кто его выдал."
              : w.decision === "alliance"
                ? "Два знамени на одном мосту. Давно не видел такого."
                : "В лагере пересказывают твои слова у каждого костра.") +
            " За столицу ещё придётся сражаться."
          : w.deed
            ? m.last
            : m.first;
      return {
        ...base,
        status: phase(s),
        started: !!w.side,
        actor: envoy,
        speaker:
          (!m
            ? (envoy?.name ?? "Дозорный")
            : w.decision === "betray"
              ? (envoy?.name ?? "Связной")
              : (envoy?.name ?? "Связной")) + (m ? " · " + m.title : ""),
        goal: !m
          ? "Выберите лагерь. Ваша присяга сохранится."
          : w.decision === "alliance"
            ? "Если столица достанется любой из двух союзных сторон, вы получите 3 печати и 5 репутации."
            : w.decision
              ? "Помогите «" +
                factionName(sideOf(b)) +
                "» взять столицу. Победа приносит 3 печати и 5 репутации."
              : w.deed
                ? "Решите судьбу договора с «" + factionName(w.partner) + "»."
                : m.task + ". Это даст 4 очка и откроет переговоры.",
        detail,
      };
    }
    case "favor": {
      const actor = fighter(s, favor.friend);
      const clue = {
        duel: [
          "Печать забрал кто-то из дуэлянтов.",
          "Они прячут такие вещи в рукоятях. Возьми верх на дуэльном дворе и осмотри эфес.",
          "Победите в рейтинговой дуэли",
        ],
        dungeon: [
          "Следы ведут под землю.",
          "Наёмники платят за проход печатями. Поищи у хранителя в конце пути.",
          "Завершите поход в данж",
        ],
        tournament: [
          "За ложный приказ заплатил кто-то из судей.",
          "На обороте наградного листа остаётся оттиск. Выиграй кубок, тогда сравним печати.",
          "Победите в любом турнире",
        ],
      }[favorObjective(b)];
      return {
        ...base,
        actor,
        started: !!favor.accepted,
        speaker: actor?.name ?? "Письмо",
        detail: favor.done
          ? "Узнаёшь зарубку у самого края? Они скопировали даже её. Отдай мне эту печать, и я смогу доказать, что приказ написал не я."
          : favor.accepted
            ? clue[1]
            : "Мне приписали приказ бросить ворота. Теперь ищут дезертира с моим именем. " +
              clue[0] +
              " Ты мне поможешь?",
        goal: favor.done
          ? "Верните печать или сдайте товарища за награду."
          : favor.accepted
            ? clue[2] + " и вернитесь с уликой."
            : "Личное поручение. Если дать слово и опоздать, пострадает доверие.",
      };
    }
    case "missing": {
      const final = s.worldDay >= b.start + 13;
      return {
        ...base,
        actor: fighter(s, b.war.mercenaries[1]),
        speaker: "Свидетель у стойки",
        started: !!q.tip,
        detail: !q.tip
          ? "Каждую третью ночь мимо трактира катит пустая повозка. А поутру в списке элиты вычёркивают ещё одно имя."
          : "За места в элите платят до того, как они освободятся. Заказчики хранят ведомость. А если спустишься в подземелье, поищи решётку с двойным замком.",
        goal: !q.tip
          ? "Расспросите свидетеля в таверне."
          : !q.seal || !q.route
            ? "Соберите обе улики в любом порядке. Одной экспедиции хватит, если взять контракт на данж."
            : !final
              ? "Ждите последнюю повозку в день " + (b.start + 13) + "."
              : "Вы нашли тайную тюрьму под ареной. Кому достанутся ключи?",
      };
    }
    case "school": {
      const actor = fighter(s, h?.pupil);
      const name = (id?: string) =>
        s.npcLife?.dynasties.find((d) => d.id === id);
      const d = name(h?.id);
      return {
        ...base,
        actor,
        speaker: actor?.name ?? "Ученик",
        started: !!h?.support,
        detail:
          "Мой учитель — " +
          (d?.founderName ?? "старый мастер") +
          ". В школе «" +
          d?.name +
          "» я один остался у ворот. " +
          (h?.defended
            ? "Я уже разослал приглашения. Скоро здесь снова будут слышны удары клинков."
            : "Соседи требуют отдать им двор за долги. Поможешь защитить имя учителя?"),
        goal: h?.defended
          ? "Новый набор в день " + (h.defended + 3) + "."
          : h?.support
            ? "Победите представителя соседней школы. Чем раньше, тем быстрее откроется двор."
            : "Отстоять двор можно в поединке. Помощь с долгом позволит принять вдвое больше учеников.",
      };
    }
    case "masks": {
      const f = maskOpponent(s);
      return {
        ...base,
        actor: f,
        speaker: f ? maskName(s, f.id) : "Распорядитель",
        started: !!c.joined,
        detail:
          c.exposed && c.known === f?.id
            ? "По походке узнал? Ладно. Положу клинок на стол. Дальше бьёмся честно."
            : (c.known === f?.id
                ? "Ну здравствуй. Тебе всё ещё снятся наши встречи? "
                : "") +
              (f && poison(s, f.id)
                ? "В темноте и яд сойдёт за росу."
                : "Здесь судья не видит лиц. Имена назовём, когда всё закончится."),
        goal:
          "Выиграйте три боя подряд. Один бой занимает день. " +
          (b.victories
            ? "Награда — 10 реликтовой пыли."
            : "Награда — мировая реликвия «Зуб ночи»."),
      };
    }
  }
}
export function chronicleEntries(s: GameSave): Entry[] {
  const b = s.banners;
  if (!b) return [];
  const list: Entry[] = [];
  for (const k of fronts) {
    if (!open(s, k)) continue;
    const leaf = story(s, k);
    list.push({
      id: "banners-" + k,
      front: k,
      category: "banners",
      title: leaf.title,
      kind: leaf.status,
      detail: leaf.detail,
      next: leaf.goal,
      chapter: leaf.started ? "active" : "new",
      due: leaf.due,
      notes: b.journal
        .filter((p) => p.day >= b.start && p.front === k)
        .map((p) => ({ day: p.day, title: p.text })),
    });
  }
  for (const p of b.journal.filter((p) => p.ending)) {
    list.push({
      id: "banners-" + p.front + "-" + p.day,
      category: "banners",
      title: calendar[p.front].title,
      kind: "Развязка",
      detail: p.text,
      chapter: "archive",
      day: p.day,
    });
  }
  return list;
}
