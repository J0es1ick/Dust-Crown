import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import type { EnemyProfile } from "../../../../gameplay/core/WorldTypes";
import { ARENAS } from "../../../../catalogs/WorldCatalog";
import { finishChapter } from "../../../../gameplay/progression/FirstChronicle";
import type { WorldGame } from "../../../../gameplay/core/WorldGame";
import { arenaRoute, type Stop } from "./ArenaTours";
import { useAppState, useGame } from "../../app/state/GameContext";
import { useDialogActive } from "../../shared/ui/common";
import { FighterArt } from "../equipment/components/Artwork/Artwork";
import { useTutorialTarget } from "./TutorialDialog/TutorialTarget";
import "./styles/tour.css";

function route(game: WorldGame): Stop[] {
  const { hero, worldDay, story } = game.save;
  if (story?.chapter === "road-tour") return arenaRoute(game, story.stage);
  const cup = ARENAS[0];
  const remaining = cup.winsToAdvance - hero.arenaWins[0];
  const registered = game.registeredTournamentDay(cup.id);
  const due = registered === worldDay;
  const signup = due
    ? "Твоё имя в сетке. Гонг сегодня! Нажми «Начать турнир», когда будешь готов."
    : registered
      ? "Готово! Я вижу твоё имя в сетке на день " +
        registered +
        ". Вернись сюда до гонга."
      : "Следующий кубок на " +
        game.nextTournamentDay(cup.id) +
        "-й день. Нажми «Записаться», и писарь внесёт тебя в сетку.";
  return [
    {
      page: "map",
      target: ".hero-summary",
      title: "Двор новичков",
      line: "Узнал себя? Коснись портрета, и ты в оружейной. Покажи, с чем ты вышел на арену.",
    },
    {
      page: "hero",
      target: '#worn-designs [data-slot="weapon"]',
      title: "Оружейная",
      line: "Нажми на оружие. Примерь добычу или оставь старый клинок. Я подожду.",
    },
    {
      page: "map",
      target: ".game-header .resources",
      title: "Счёт дням",
      line:
        "Сегодня " +
        worldDay +
        "-й день. Коснись монеты или дня. За тренировку и бой время пойдёт по-настоящему.",
    },
    {
      page: "map",
      target: '.realm-pin[data-place="daily-actions-section"]',
      title: "Тренировочный двор",
      line: "Вон там я разбил свой первый щит. Нажми на двор, покажу, где тренироваться.",
    },
    {
      page: "map",
      place: "daily-actions-section",
      target: "#daily-actions-section .yard-actions",
      title: "Подготовка",
      line: due
        ? "Сегодня турнир. Если потратишь день на тренировку, пропустишь выход на арену!"
        : "Тренировка стоит день. Можешь попробовать сейчас. Здесь учат до " +
          game.trainingLevelCap() +
          "-го уровня.",
    },
    {
      page: "map",
      target: '.realm-pin[data-place="duels-section"]',
      title: "Дуэльный круг",
      line: "Слышишь звон стали? Это Дом секундантов. Здесь ведут свой счёт победам. Сильнейшего зовут Первым клинком.",
    },
    {
      page: "map",
      place: "duels-section",
      target: "#duel-route .activity-button",
      title: "Первая ступень",
      line: due
        ? "Сегодня у тебя турнир. Лучше отложить дуэль, иначе пропустишь свой выход."
        : "Можешь вызвать бойца сейчас. Дуэль займёт день. После боя я встречу тебя здесь.",
    },
    {
      page: "map",
      target: '.realm-pin[data-place="tournaments-section"]',
      title: "Турнирная арена",
      line: "Узнаёшь ворота? За ними вывешивают сетку. Пойдём посмотрим, когда следующий кубок.",
    },
    {
      page: "map",
      place: "tournaments-section",
      target: ".notice-register .activity-button",
      title: "Запись в сетку",
      line: signup,
    },
    {
      page: "leaders",
      target: ".ranking-search",
      title: "Топы",
      line:
        "Твоё место в общем топе — №" +
        game.heroRank() +
        ". Введи имя бойца или его класс, чтобы найти его среди ста лучших.",
    },
    {
      page: "settings",
      target: "#battle-settings .setting-row",
      title: "Перед боем",
      line: "Здесь я выключаю автозапуск. Люблю оценить соперника перед боем. Ниже меняют скорость.",
    },
    {
      page: "map",
      target: '.realm-pin[data-place="shop"]',
      title: "За воротами",
      line: hero.highestArena
        ? "Иона уже ждёт тебя. Загляни в лавку, там найдётся снаряжение твоего класса."
        : "У Ионы пока закрыто. Нажми на замок на карте, и узнаешь, как попасть внутрь.",
    },
    {
      page: "map",
      target: "#next-goal",
      title: "Ближайшая цель",
      line: due
        ? "Гонг уже сегодня. Нажми на цель, и попадёшь к своему турниру."
        : remaining <= 0
          ? "Ты уже открыл следующую арену. Проверь свою новую цель и отправляйся в путь."
          : (remaining === 1
              ? "Ещё кубок, и ты в Каменоломне."
              : "Два кубка откроют Каменоломню.") +
            " Тут считай победы. Встретимся у дороги.",
    },
  ];
}

export function CityTour({ guide }: { guide?: EnemyProfile }) {
  const { game, act, revision, store, closeDialog } = useGame();
  const app = useAppState();
  const active = useDialogActive();
  const panel = useRef<HTMLElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const stops = useMemo(() => route(game), [game, revision]);
  const story = game.save.story!;
  const index = Math.min(story.line, stops.length - 1);
  const step = stops[index];
  const last = index === stops.length - 1;
  const here =
    app.page === step.page &&
    app.mapPlace === step.place &&
    !!app.visiting === !!step.walk;
  const rect = useTutorialTarget(step, app.page, active && here, panel);

  function showStep() {
    store.setPage(step.page, step.place, step.walk);
    window.history.replaceState(null, "", "#/map");
    window.scrollTo({ top: 0, behavior: "instant" });
    next.current?.focus({ preventScroll: true });
  }
  function finish(stay = false) {
    if (
      !act((world) => {
        finishChapter(world);
        return true;
      })
    )
      return;
    if (!stay) {
      store.setPage("map");
      window.history.replaceState(null, "", "#/map");
    }
    closeDialog();
  }
  function move(line: number) {
    act(() => {
      story.line = line;
    });
  }
  // An action can re-render the same stop. Only navigate on arrival, never on a stat change.
  useLayoutEffect(() => {
    if (active) showStep();
  }, [active, index]);

  useLayoutEffect(() => {
    // showStep may have already consumed the navigation on this render.
    if (
      !active ||
      here ||
      !app.navigation ||
      store.getSnapshot().navigation !== app.navigation
    )
      return;
    const destination = stops[index + 1];
    if (last) finish(true);
    else if (
      destination.page === app.page &&
      destination.place === app.mapPlace
    ) {
      move(index + 1);
    }
  }, [active, app.navigation, here, index]);

  if (!active) return null;
  return createPortal(
    <aside
      id="city-tour"
      aria-label={
        story.chapter === "road-tour"
          ? ARENAS[story.stage].place
          : "По Нижнему городу"
      }
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          finish();
        }
        if (e.key === "ArrowLeft" && index > 0) {
          e.preventDefault();
          move(index - 1);
        }
        if (e.key === "ArrowRight" && !last) {
          e.preventDefault();
          move(index + 1);
        }
      }}
    >
      {rect && (
        <div
          className="tour-mark"
          style={rect}
          data-above={rect.top > 42 || undefined}
          key={index}
        >
          <i aria-hidden="true" />
        </div>
      )}
      <section
        className="tour-dialog"
        ref={panel}
        data-goal={last || undefined}
      >
        {guide && (
          <div className="tour-face" aria-hidden="true" key={index}>
            <FighterArt fighter={guide} view="speaker" />
          </div>
        )}
        <header>
          <strong>{guide?.name ?? "Глашатай"}</strong>
          <span>{step.title}</span>
          <small id="tutorial-progress">
            {index + 1} / {stops.length}
          </small>
        </header>
        <p key={step.target} tabIndex={0} aria-live="polite">
          {here
            ? step.line
            : "Осмотрись. Когда будешь готов, нажми «К цели», и продолжим."}
        </p>
        <footer>
          <button
            id="tutorial-skip"
            type="button"
            onClick={() => finish(!here)}
          >
            Пропустить
          </button>
          <button
            id="tutorial-back"
            type="button"
            disabled={!index}
            onClick={() => move(index - 1)}
          >
            Назад
          </button>
          <button
            id="tutorial-next"
            ref={next}
            type="button"
            onClick={() =>
              !here ? showStep() : last ? finish() : move(index + 1)
            }
          >
            {!here ? "К цели" : last ? "На карту" : "Далее"}{" "}
            <span aria-hidden="true">▸</span>
          </button>
        </footer>
      </section>
    </aside>,
    document.body,
  );
}
