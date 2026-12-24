import { ARENAS, DUNGEONS } from "../../../../catalogs/WorldCatalog";
import type { WorldGame } from "../../../../gameplay/core/WorldGame";
import {
  isWorldPageAvailable,
  type WorldPageId,
} from "../../app/routing/WorldPageCatalog";
import type { PlaceId } from "../map/components/MapShortcuts/places";

export interface Stop {
  page: WorldPageId;
  place?: PlaceId;
  walk?: boolean;
  target: string;
  title: string;
  line: string;
}
const pin = (id: PlaceId, title: string, line: string): Stop => ({
  page: "map",
  target: '.realm-pin[data-place="' + id + '"]',
  title,
  line,
});

function dungeon(id: string): Stop {
  const site = DUNGEONS.find((d) => d.id === id)!;
  return {
    page: "map",
    place: "dungeons-section",
    target: '[data-route="' + id + '"]',
    title: site.name,
    line:
      (id === "vault"
        ? "За Северными воротами лежат доспехи первого короля."
        : "В Катакомбах ищи след Железной вдовы.") +
      " Выбери «" +
      site.place +
      "». Вход с " +
      site.minLevel +
      "-го уровня, с " +
      site.requiredWorldDay +
      "-го дня.",
  };
}

function discoveries(stage: number): Stop[] {
  switch (stage) {
    case 1:
      return [
        pin(
          "shop",
          "Лавка Ионы",
          "Во дворе ты бился с тем, что дали. Теперь сам выберешь оружие. Загляни к Ионе за прилавок.",
        ),
        {
          page: "shop",
          target: "#shop-grid .stock-rack button",
          title: "Прилавок",
          line: "Выбери вещь на полке, чтобы узнать цену и свойства. Я бы поберёг монеты на печати для кузнеца.",
        },
        {
          page: "arsenal",
          target: "#inventory-items .quick-search",
          title: "Рюкзак",
          line: "Введи часть названия вещи. Кнопка «Сравнить» покажет, что изменится, если её надеть.",
        },
        {
          page: "skills",
          target: "#skill-tactics .tactic-mode-buttons",
          title: "Книга навыков",
          line: "Я люблю сам выбирать приёмы. Попробуй «Свою сборку». Если передумаешь, верни автоподбор.",
        },
        pin(
          "forge",
          "Кузница",
          "Слышишь молот? Сходи к кузнецу с печатями. Их продают в лавке Ионы.",
        ),
        {
          page: "forge",
          target: "#forge-grid .stock-rack button, .forge-summary:has(+ p)",
          title: "Закалка",
          line: "Выбери вещь. Закалка усилит её до +5, перековка заменит одно свойство. День на это не уйдёт.",
        },
        pin(
          "dungeons-section",
          "Спуск под город",
          "Кое-кто зарабатывает под землёй больше, чем на арене. Открой список маршрутов, покажу первый след.",
        ),
        dungeon("catacombs"),
        pin(
          "bosses-section",
          "Первый мастер",
          "Мастера не выходят в общий круг. Здесь узнаешь, кто примет твой вызов и где искать улики.",
        ),
        {
          page: "map",
          place: "bosses-section",
          target: "#boss-route .activity-state",
          title: "Железная вдова",
          line: "Проверь, чего тебе не хватает. После Катакомб и нужного рейтинга расспроси кузнеца об осколке щита.",
        },
      ];
    case 2:
      return [
        pin(
          "contracts",
          "У трёх знамён",
          "Зайдём в таверну. За сегодняшнюю работу можно получить плату дважды, если заранее взять поручение.",
        ),
        {
          page: "contracts",
          walk: true,
          target: '.poi[data-prop="board"]',
          title: "Доска заказов",
          line: "Нажми на доску. Бери заказ по силам и проверь срок. За честь дают больше доверия, за выгоду — больше монет.",
        },
        {
          page: "contracts",
          walk: true,
          target: ".visit-tools [data-factions]",
          title: "Знамёна",
          line: "Открой «Фракции» и сравни привилегии. В битве за знамя ты можешь сменить хозяина земли.",
        },
        pin(
          "legacy",
          "Зал наследия",
          "Видишь камень у реки? У алтаря можно наметить охоту за вещью, которой не хватает в комплекте.",
        ),
        {
          page: "legacy",
          target: ".loot-target-controls select",
          title: "Целевая охота",
          line: "Выбери слот или комплект. Каждая неудача повышает шанс. Меняй цель обдуманно, чтобы не потерять прогресс.",
        },
        {
          page: "collections",
          target: ".collection-filters input",
          title: "Зал доспехов",
          line: "Поищи комплект по имени. Открой стенд и посмотри, какие части ты уже находил.",
        },
        {
          page: "career",
          target: "#hero-rivalries",
          title: "Личные счёты",
          line: "Здесь имена тех, кому ты запомнился. Коснись доски, выбери соперника и вспомни ваши поединки.",
        },
        pin(
          "chronicle",
          "Ратуша",
          "Здесь записывают, чьи знамёна стоят над городом. Узнай, кто держит твою арену.",
        ),
        {
          page: "chronicle",
          target: ".ledger-tabs",
          title: "Летопись",
          line: "Открой «Владения». Хозяева земель влияют на турниры, походы и цены. Условия сезона смотри на соседней странице.",
        },
      ];
    case 3:
      return [
        pin(
          "fighters",
          "Квартал школ",
          "Я начинал у мастера, который неделю учил меня просто стоять. Посмотрим, у кого ты захочешь учиться.",
        ),
        {
          page: "fighters",
          walk: true,
          target: '.poi[data-prop="door"]',
          title: "Школы",
          line: "Выбери дверь. Внутри поговори с наставником, изучи традиции или вызови ученика на спарринг.",
        },
        {
          page: "hero",
          target: ".hero-class-action button",
          title: "Новый стиль",
          line: "Посмотри условия смены класса. До подтверждения проверь, какое снаряжение останется тебе впору.",
        },
        {
          page: "map",
          place: "daily-actions-section",
          walk: true,
          target: '.poi[aria-label="Реванш"]',
          title: "Реванш",
          line: "Если обидчик разгадал твой приём, найди его на доске и подготовься к новой встрече.",
        },
      ];
    case 4:
      return [
        pin(
          "chronicle",
          "Предания о вещах",
          "О подвигах судят и по оружию. Загляни в ратушу, там следят за судьбой мировых реликвий.",
        ),
        {
          page: "chronicle",
          walk: true,
          target: '.poi[data-prop="altar"]',
          title: "Следы реликвий",
          line: "Коснись алтаря. Если вещь утеряна, хранитель подскажет, где её искать. Здесь же можно открыть историю реликвий.",
        },
        {
          page: "relics",
          target: ".world-relics h2",
          title: "Мировые реликвии",
          line: "Посмотри, кому теперь принадлежит легендарная вещь. Если владелец её потерял, ищи след в данжах.",
        },
        pin(
          "duels-section",
          "Чёрная печать",
          "До турнира есть время? В Доме секундантов свой рейтинг. Один поединок может изменить твоё место в нём.",
        ),
        {
          page: "map",
          place: "duels-section",
          target: "#duels-section .blade-bar button",
          title: "Дом секундантов",
          line: "Нажми «Выбрать соперника». Там увидишь таблицу дуэлянтов. За 1400 очков дают Чёрную печать.",
        },
      ];
    case 5:
      return [
        pin(
          "dungeons-section",
          "За Северными воротами",
          "До королевского гонга проверь свои доспехи. Знаю, где искать снаряжение для финала.",
        ),
        dungeon("vault"),
        {
          page: "leaders",
          target: ".ranking-search",
          title: "Путь к короне",
          line: "Найди своё имя. Для входа в Лигу короны нужны и победа в Королевском турнире, и приглашение за первую строчку.",
        },
      ];
    default:
      return [];
  }
}

export function arenaRoute(game: WorldGame, stage: number): Stop[] {
  const arena = ARENAS[stage];
  const day = game.registeredTournamentDay(arena.id);
  const steps = discoveries(stage).filter((step) =>
    isWorldPageAvailable(
      step.page,
      (id) => game.isFeatureUnlocked(id),
      game.save,
    ),
  );
  steps.push(
    pin(
      "tournaments-section",
      arena.place,
      "У писаря новая сетка. Пойдём к доске, посмотрим, когда начнётся «" +
        arena.name +
        "».",
    ),
    {
      page: "map",
      place: "tournaments-section",
      target: `.notice-register [data-route="${arena.id}"][aria-pressed="false"], .notice-register [data-activity-id="${arena.id}"] .activity-button`,
      title: arena.name,
      line:
        day === game.save.worldDay
          ? "Гонг сегодня. Можешь начать турнир прямо сейчас."
          : day
            ? "Твоё имя в списке на день " + day + ". Не опоздай к гонгу!"
            : game.save.hero.level < arena.minLevel
              ? "Для записи нужен " +
                arena.minLevel +
                "-й уровень. Загляни в тренировочный двор, я подожду у ворот."
              : "Турнир на " +
                game.nextTournamentDay(arena.id) +
                "-й день. Проверь условия и нажми «Записаться», если готов.",
    },
  );
  return steps;
}
