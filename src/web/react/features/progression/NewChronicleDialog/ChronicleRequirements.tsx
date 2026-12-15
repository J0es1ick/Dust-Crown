import { useEffect, useId, useRef, useState } from "react";
import { css } from "../../../shared/ui/common";
import {
  ARENAS,
  CLASS_DEFINITIONS,
  DUNGEONS,
} from "../../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../../catalogs/WorldExpansionCatalog";
import {
  CLASS_CHANGE_GOLD_COST,
  CLASS_CHANGE_MARK_COST,
  HERO_CLASSES,
} from "../../../../../gameplay/core/WorldGameConfig";
import type { WorldGame } from "../../../../../gameplay/core/WorldGame";
import type { NewGamePlusRequirement } from "../../../../../gameplay/core/WorldTypes";
import { ERA_OBJECTIVES } from "../../../../../gameplay/world/EraChallenges";
import { useGame } from "../../../app/state/GameContext";
import type { WorldPageId } from "../../../app/routing/WorldPageCatalog";
import { Portrait } from "../../../shared/ui/Emblem";

type Link = [label: string, page: WorldPageId, anchor?: string];
type Guide = { copy: string; detail?: string; link: Link; extra?: Link };
const league: Link = ["К Лиге короны", "map", "endgame-section"];
const arenas: Link = ["К турнирам", "map", "tournaments-section"];
const duels: Link = ["К дуэлям", "map", "duels-section"];
const dungeons: Link = ["В данжи", "map", "dungeons-section"];
const classes: Link = ["К смене класса", "hero", "class-change-panel"];
const amount = (n: number) => n.toLocaleString("ru-RU");

function guide(game: WorldGame, requirement: NewGamePlusRequirement): Guide {
  const {
    hero,
    eraChallengeProgress: progress,
    dungeonClears,
    pendingEliteChallengeId,
    enemies,
  } = game.save;
  const rank = game.heroEliteRank();
  const id = requirement.id.replace(/^epoch-goal-/, "");
  switch (id) {
    case "many-schools": {
      const known = progress.masteredClassIds;
      const used = known.includes(hero.classId);
      const remaining = Math.max(0, 3 - known.length);
      const short = Math.max(0, CLASS_CHANGE_MARK_COST - hero.temperingMarks);
      const needClass = !requirement.met && used;
      if (
        needClass &&
        (game.save.activeExpedition || !hero.arenaWins[ARENAS.length - 1])
      ) {
        return {
          copy: "Выиграйте по одному бою за три разных класса за эту эпоху. Победа текущим классом уже засчитана.",
          detail: game.classChangeAvailability().reason,
          link: game.save.activeExpedition ? dungeons : arenas,
        };
      }
      const shop: Link = ["К печатям", "shop", "shop-supplies"];
      let detail = "Условие выполнено. Можно играть любым классом.";
      if (needClass) {
        const marks = Math.max(
          0,
          remaining * CLASS_CHANGE_MARK_COST - hero.temperingMarks,
        );
        const price = game.temperingMarkPrice();
        const total = remaining * CLASS_CHANGE_GOLD_COST + marks * price;
        const funds =
          hero.gold < total
            ? " Не хватает " + amount(total - hero.gold) + " монет."
            : "";
        detail = `Герой → Сменить класс. Выберите класс без отметки. Одна смена стоит ${amount(CLASS_CHANGE_GOLD_COST)} монет и ${CLASS_CHANGE_MARK_COST} печатей.`;
        if (short)
          detail += ` Не хватает печатей: ${short}. В лавке они стоят ${amount(price * short)} монет.`;
        if (remaining > 1)
          detail += ` До цели с учётом покупки печатей по текущей цене — ${amount(total)} монет.`;
        detail += funds;
      } else if (!requirement.met) {
        detail = `Сейчас ваш класс — ${CLASS_DEFINITIONS[hero.classId].name}. Сначала выиграйте им бой. Менять класс пока не нужно.`;
      }
      return {
        copy: "В этой эпохе выиграйте по одному бою тремя разными классами героя. Подойдёт вольный спарринг. Повторные победы тем же классом не засчитываются.",
        detail,
        link: needClass ? (short ? shop : classes) : duels,
        extra: needClass ? (short ? classes : duels) : undefined,
      };
    }
    case "final-arena":
      return {
        copy: "Станьте чемпионом последней обычной арены. Запишитесь в календаре турниров, вернитесь в назначенный день и выиграйте финал.",
        detail:
          "Чемпионств на последней арене: " +
          (hero.arenaWins[ARENAS.length - 1] ?? 0) +
          ".",
        link: arenas,
      };
    case "legend-rank":
      return {
        copy: "Войдите в первые 15 из 30 в Лиге короны. Если вы уже в элите, чемпионство поднимет вас как минимум на шестое место. Дальше побеждайте в охоте на легенд по одной ступени до первого места.",
        detail: rank
          ? "Сейчас вы №" + rank + ". Первое место нужно удержать до перехода."
          : "Вы пока вне элитной тридцатки.",
        link: league,
      };
    case "crown-league":
      return {
        copy: "Выиграйте финал Лиги короны. Место в первой половине сетки даёт вход в элиту, но для этого условия нужно чемпионство.",
        detail: "Побед в Лиге: " + hero.crownLeagueWins + ".",
        link: league,
      };
    case "legend-defense":
      return {
        copy: "Войдите в пятёрку элиты и выиграйте бой, когда другой боец вызовет вас на защиту места. Успешная автоматическая защита тоже засчитывается.",
        detail: "Успешных защит: " + hero.legendDefenses + ".",
        link: league,
      };
    case "pending-title-defense":
      return {
        copy: "Перед переходом разрешите уже поступивший вызов в разделе Лиги короны. Здесь важен сам факт завершения боя.",
        detail: pendingEliteChallengeId
          ? "Претендент — " +
            (enemies.find((f) => f.id === pendingEliteChallengeId)?.name ??
              "боец элиты") +
            "."
          : "Открытых вызовов нет.",
        link: league,
      };
    case "active-expedition":
      return {
        copy: "В данжах продолжите текущий поход. Победите хранителя или отступите между боями с частью добычи.",
        detail: requirement.met
          ? "Активного похода нет."
          : DUNGEONS.find((d) => d.id === game.save.activeExpedition?.dungeonId)
              ?.name,
        link: dungeons,
      };
    case "predecessor":
      return {
        copy: "В разделе Лиги короны выберите «Вызвать героя прошлого». Нужна победа над предшественником в Зале отзвуков.",
        detail: game.legacyChampionAvailability().reason,
        link: league,
      };
    case "six-banners":
      return {
        copy: "Выиграйте финал на каждой из шести обычных арен. Повторные чемпионства на одной арене не добавляют знамён.",
        detail: requirement.met
          ? undefined
          : "Остались: " +
            ARENAS.filter((_, i) => !hero.arenaWins[i])
              .map((a) => a.name)
              .join(", ") +
            ".",
        link: arenas,
      };
    case "underworld-map":
      return {
        copy: "Пройдите до конца пять разных подземелий. Повторные походы в тот же данж не продвигают цель.",
        detail: requirement.met
          ? undefined
          : "Остались: " +
            DUNGEONS.filter((d) => !(d.id in dungeonClears))
              .map((d) => d.name)
              .join(", ") +
            ".",
        link: dungeons,
      };
    case "book-of-rivals":
      return {
        copy: "Победите двенадцать разных бойцов из списка живых персонажей. Подойдут дуэли и турниры. Повторная победа над знакомым бойцом не увеличит счётчик.",
        link: duels,
      };
    case "living-arsenal":
      return {
        copy: "Соберите в инвентаре три реликвии не ниже третьей ступени. Используйте их в боях и развивайте в мастерской наследия.",
        link: ["К реликвиям", "legacy", "relic-workshop"],
      };
    case "common-oath":
      return {
        copy: "Наберите по 45 репутации у каждой из трёх фракций. Выполняйте контракты с клятвой чести.",
        detail: FACTIONS.map(
          (f) => f.name + " " + (hero.factionReputation[f.id] ?? 0) + "/45",
        ).join(" · "),
        link: ["К контрактам", "contracts"],
      };
    case "break-evolution":
      return {
        copy: "Одержите 18 побед над противниками с мутациями этой эпохи. Проверяйте особенности противника перед боем.",
        link: duels,
      };
    case "unbroken-road":
      return {
        copy: "Выиграйте 15 боёв подряд. Поражение прерывает текущую серию, но лучший результат эпохи сохраняется.",
        detail:
          "Сейчас подряд: " +
          progress.currentWinStreak +
          ". Рекорд: " +
          (progress.metrics.longestWinStreak ?? 0) +
          ".",
        link: duels,
      };
    default:
      return {
        copy:
          ERA_OBJECTIVES.find((o) => o.id === id)?.description ??
          requirement.label,
        link: league,
      };
  }
}

export function ChronicleRequirements({
  requirements,
}: {
  requirements: NewGamePlusRequirement[];
}) {
  const { game, store, closeDialog } = useGame();
  const [picked, setPicked] = useState(
    () => requirements.find((r) => !r.met)?.id ?? requirements[0].id,
  );
  const current = requirements.find((r) => r.id === picked) ?? requirements[0];
  const info = guide(game, current);
  const helpId = useId();
  const hover = useRef<number | undefined>(undefined);
  const cancelHover = () => window.clearTimeout(hover.current);
  useEffect(() => cancelHover, []);
  const link = ([title, page, anchor]: Link) => (
    <button
      type="button"
      className="button"
      onClick={() => {
        closeDialog();
        store.navigate(page, anchor);
      }}
    >
      {title}
    </button>
  );
  return (
    <div className="epoch-tasks">
      <ul
        className="chronicle-requirements"
        style={css({ "--task-count": requirements.length })}
      >
        {[...requirements]
          .sort((a, b) => Number(a.met) - Number(b.met))
          .map((r) => {
            const active = r === current;
            return (
              <li
                key={r.id}
                className={
                  "chronicle-requirement " +
                  (r.met ? "complete" : "locked") +
                  (active ? " reading" : "")
                }
              >
                <button
                  type="button"
                  data-requirement={r.id}
                  aria-pressed={active}
                  aria-describedby={active ? helpId : undefined}
                  aria-label={
                    (r.met ? "Выполнено. " : "Не выполнено. ") + r.label
                  }
                  onMouseEnter={() => {
                    cancelHover();
                    if (
                      window.matchMedia?.("(hover:hover) and (min-width:761px)")
                        .matches
                    )
                      hover.current = window.setTimeout(
                        () => setPicked(r.id),
                        140,
                      );
                  }}
                  onMouseLeave={cancelHover}
                  onFocus={() => setPicked(r.id)}
                  onClick={(event) => {
                    setPicked(r.id);
                    const node = event.currentTarget;
                    if (window.matchMedia?.("(max-width:760px)").matches)
                      window.requestAnimationFrame(() =>
                        node.scrollIntoView({ block: "start" }),
                      );
                  }}
                >
                  {r.label.replace(/^.+?: /, "")}
                  <b aria-hidden="true">?</b>
                </button>
                {active && (
                  <section
                    className="epoch-notes"
                    id={helpId}
                    aria-label="Как выполнить условие"
                  >
                    <small>{r.met ? "ВЫПОЛНЕНО" : "КАК ВЫПОЛНИТЬ"}</small>
                    <h4>{r.label}</h4>
                    <p>{info.copy}</p>
                    {r.id === "epoch-goal-many-schools" && (
                      <div className="class-roster">
                        {HERO_CLASSES.map((id) => {
                          const mastered =
                            game.save.eraChallengeProgress.masteredClassIds.includes(
                              id,
                            );
                          return (
                            <div
                              key={id}
                              className={mastered ? "mastered" : ""}
                            >
                              <Portrait id={id} />
                              <span>
                                {mastered ? "✓ " : ""}
                                {CLASS_DEFINITIONS[id].name}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {info.detail && <p>{info.detail}</p>}
                    {!r.met && (
                      <div className="epoch-links">
                        {link(info.link)}
                        {info.extra && link(info.extra)}
                      </div>
                    )}
                  </section>
                )}
              </li>
            );
          })}
      </ul>
    </div>
  );
}
