import { CharacterArt } from "../../features/equipment/components/Artwork/Artwork";
import { equipmentIndex } from "../../features/equipment/utils/model";
import { campaignStage } from "../../../../gameplay/progression/CampaignProgression";
import { useLayoutEffect, useRef } from "react";
import { CLASS_DEFINITIONS } from "../../../../catalogs/WorldCatalog";
import {
  WORLD_PAGE_IDS,
  WORLD_PAGE_NAV_GROUP,
  isWorldPageAvailable,
  type WorldPageId,
} from "../routing/WorldPageCatalog";
import { useAppSelector, useGame } from "../state/GameContext";
import { HudIcon } from "./HudIcon";
import { SaveActions } from "../../features/settings/SaveActions";

const groups = [
  { label: "Карта", page: "map" },
  { label: "Снаряжение", page: "arsenal" },
  { label: "Герой", page: "hero" },
  { label: "Топы", page: "leaders" },
  { label: "Мир", page: "chronicle" },
  { label: "Настройки", page: "settings" },
] as const satisfies ReadonlyArray<{
  label: string;
  page: WorldPageId;
}>;
const labels: Record<WorldPageId, string> = {
  map: "Карта окрестностей",
  hero: "Облик и класс",
  career: "Карьера",
  "class-change": "Смена класса",
  arsenal: "Инвентарь",
  forge: "Кузница",
  legacy: "Наследие",
  skills: "Навыки",
  contracts: "Контракты",
  collections: "Коллекции",
  shop: "Лавка Ионы",
  leaders: "Сотня лучших",
  elite: "Элита",
  chronicle: "Обзор мира",
  fighters: "Бойцы и школы",
  relics: "Реликвии",
  history: "Архив эпох",
  settings: "Настройки",
};
const pageDescriptions: Partial<Record<WorldPageId, string>> = {
  career: "Соперники, достижения и последствия",
  "class-change": "Новая специализация без потери прогресса",
  chronicle: "Сезон и контроль фракций",
  fighters: "Соперники, наставники и школы",
  relics: "Мировые реликвии и ветераны эпох",
  contracts: "Поручения и репутация фракций",
  history: "Итоги завершённых эпох",
};

function itemCount(count: number): string {
  const hundred = count % 100;
  const ten = count % 10;
  const noun =
    hundred >= 11 && hundred <= 14
      ? "предметов"
      : ten === 1
        ? "предмет"
        : ten >= 2 && ten <= 4
          ? "предмета"
          : "предметов";
  return `${count} ${noun}`;
}

export function Header() {
  const { game, navigate, openDialog } = useGame();
  const page = useAppSelector((state) => state.page);
  const header = useRef<HTMLElement>(null),
    nav = useRef<HTMLElement>(null);
  const hero = game.save.hero;
  const stage = campaignStage(game.save);
  const eliteRank = game.heroEliteRank();
  const group = WORLD_PAGE_NAV_GROUP[page];
  const secondaryPages = WORLD_PAGE_IDS.filter(
    (id) =>
      id !== "shop" &&
      id !== "class-change" &&
      WORLD_PAGE_NAV_GROUP[id] === group &&
      isWorldPageAvailable(
        id,
        (feature) => game.isFeatureUnlocked(feature),
        game.save,
      ),
  );
  const primaryStatus: Record<(typeof groups)[number]["page"], string> = {
    map: `${stage + 1} / 6 · арены`,
    hero: `ур. ${hero.level}`,
    arsenal: itemCount(hero.inventory.length),
    leaders: eliteRank ? `элита #${eliteRank}` : `место #${game.heroRank()}`,
    chronicle: `день ${game.save.worldDay}`,
    settings: "тема и управление",
  };
  useLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const headerRect = header.current?.getBoundingClientRect();
      const navRect = nav.current?.getBoundingClientRect();
      const root = document.documentElement;
      root.style.setProperty(
        "--game-header-height",
        `${headerRect?.height ?? 0}px`,
      );
      root.style.setProperty("--main-nav-height", `${navRect?.height ?? 0}px`);
      root.style.setProperty(
        "--announcement-top",
        `${Math.max(0, headerRect?.bottom ?? 0, navRect && navRect.top < window.innerHeight / 2 ? navRect.bottom : 0, nav.current?.querySelector(".nav-secondary:not([hidden])")?.getBoundingClientRect().bottom ?? 0) + 12}px`,
      );
    };
    const scheduleMeasure = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const menu = header.current?.querySelector("details");
    const dismiss = (event: Event) => {
      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      )
        menu.open = false;
    };
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu?.open) {
        event.preventDefault();
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", close);
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(scheduleMeasure);
    if (header.current) observer?.observe(header.current);
    if (nav.current) observer?.observe(nav.current);
    const tabs = nav.current?.querySelector(".nav-secondary");
    if (tabs) observer?.observe(tabs);
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", close);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure);
    };
  }, [group]);
  return (
    <>
      <header className="game-header" ref={header}>
        <button
          type="button"
          className="hero-summary"
          onClick={() => navigate("hero")}
          aria-label={"Открыть персонажа · " + hero.name}
        >
          <span className="portrait">
            <CharacterArt
              className="class-art"
              view="portrait"
              classId={hero.classId}
              marks={hero.scarIds}
              appearance={hero.appearance}
              items={equipmentIndex(hero).equipped}
            />
          </span>
          <span className="hud-name">
            <strong>{hero.name}</strong>
            <small>
              <span>{CLASS_DEFINITIONS[hero.classId].name} · </span>Ур.{" "}
              {hero.level}
            </small>
            <span
              className="hud-exp"
              title={
                hero.experience + " / " + hero.experienceToNextLevel + " опыта"
              }
            >
              <i
                style={{
                  width:
                    Math.min(
                      100,
                      (100 * hero.experience) /
                        Math.max(1, hero.experienceToNextLevel),
                    ) + "%",
                }}
              />
            </span>
          </span>
        </button>
        <dl className="resources">
          <div>
            <dt data-term="gold" tabIndex={0}>
              <HudIcon name="gold" />
              <span>Монеты</span>
            </dt>
            <dd>{hero.gold.toLocaleString("ru-RU")}</dd>
          </div>
          <div className="hud-marks" hidden={stage === 0}>
            <dt data-term="marks" tabIndex={0}>
              <HudIcon name="seal" />
              <span>Печати</span>
            </dt>
            <dd>{hero.temperingMarks ?? 0}</dd>
          </div>
          <div>
            <dt data-term="rank" tabIndex={0}>
              <HudIcon name="leaders" />
              <span>Место</span>
            </dt>
            <dd>
              <button
                type="button"
                onClick={() => navigate(eliteRank ? "elite" : "leaders")}
                aria-label={eliteRank ? "Открыть элиту" : "Открыть рейтинг"}
              >
                #{eliteRank ?? game.heroRank()}
              </button>
            </dd>
          </div>
          <div>
            <dt data-term="day" tabIndex={0}>
              <HudIcon name="day" />
              День мира
            </dt>
            <dd>{game.save.worldDay}</dd>
          </div>
        </dl>
        <div className="header-actions">
          <button
            className="plain-button quest-toggle"
            aria-label="Книга заданий"
            title="Книга заданий"
            onClick={() => openDialog({ kind: "quests" })}
          >
            <HudIcon name="quests" />
          </button>
          <button
            className="plain-button"
            aria-label="Как играть"
            title="Как играть"
            onClick={() => openDialog({ kind: "tutorial", id: "base" })}
          >
            <HudIcon name="help" />
          </button>
          <details className="header-save-menu">
            <summary
              className="plain-button"
              aria-label="Сохранение"
              title="Сохранение"
            >
              <HudIcon name="save" />
            </summary>
            <div className="header-save-popover">
              <SaveActions />
            </div>
          </details>
        </div>
      </header>
      <nav className="main-nav" ref={nav} aria-label="Разделы игры">
        <div className="nav-primary">
          {groups
            .filter(
              (entry) =>
                isWorldPageAvailable(
                  entry.page,
                  (feature) => game.isFeatureUnlocked(feature),
                  game.save,
                ) &&
                (entry.page !== "arsenal" || stage > 0),
            )
            .map((entry) => (
              <button
                key={entry.page}
                data-page={entry.page}
                title={entry.label + " · " + primaryStatus[entry.page]}
                className={
                  WORLD_PAGE_NAV_GROUP[entry.page] === group ? "active" : ""
                }
                aria-current={
                  WORLD_PAGE_NAV_GROUP[entry.page] === group
                    ? "page"
                    : undefined
                }
                aria-label={entry.label}
                onClick={() => navigate(entry.page)}
              >
                <span className="nav-icon" aria-hidden="true">
                  <HudIcon name={entry.page} />
                </span>
                <span className="nav-copy">
                  <b>{entry.label}</b>
                </span>
              </button>
            ))}
        </div>
        <div
          className="nav-secondary"
          data-group={group}
          hidden={secondaryPages.length < 2}
        >
          {secondaryPages.map((id) => (
            <button
              key={id}
              data-page={id}
              className={page === id ? "active" : ""}
              aria-current={page === id ? "page" : undefined}
              title={pageDescriptions[id]}
              onClick={() => navigate(id)}
            >
              {labels[id]}
              {id === "arsenal" && <span>{hero.inventory.length}</span>}
              {id === "elite" && <span>30</span>}
              {id === "collections" && (
                <span>{game.save.discoveredItems.length}</span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
