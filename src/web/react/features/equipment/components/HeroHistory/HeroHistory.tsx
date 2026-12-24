import { Acquaintances, FighterStory } from "../../../world/components/FighterStories/FighterStory";
import { CareerRoom } from "./CareerRoom";
import { FighterArt } from "../Artwork/Artwork";
import { useMemo, useState, useLayoutEffect, useRef } from "react";
import {
  ARENAS,
  CLASS_DEFINITIONS,
} from "../../../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../../../catalogs/WorldExpansionCatalog";
import { rivalryStatus } from "../../../../../../gameplay/combat/RivalrySystem";
import { useGame } from "../../../../app/state/GameContext";
import { pageSlice } from "../../utils/model";
import { Pagination } from "../EquipmentShared/EquipmentShared";
import { RivalryMemory } from "../RivalryMemory/RivalryMemory";

const factions = new Map(FACTIONS.map((faction) => [faction.id, faction]));

function Rivals() {
  const { game, revision } = useGame();
  const hero = game.save.hero;
  const [sort, setSort] = useState<"recent" | "wins" | "losses">("recent");
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const [selected, select] = useState<string>();
  const root = useRef<HTMLElement>(null);
  const previous = useRef<string>(undefined);
  useLayoutEffect(() => {
    const panel = root.current;
    if (!panel) return;
    const back = panel.querySelector<HTMLButtonElement>(".roster-back");
    if (back) back.focus({ preventScroll: true });
    else if (previous.current)
      Array.from(panel.querySelectorAll<HTMLButtonElement>(".rival-print"))
        .find((b) => b.dataset.rivalId === previous.current)
        ?.focus();
    if (panel.parentElement && (selected || !previous.current))
      panel.parentElement.scrollTop = 0;
    previous.current = selected;
  }, [selected, page]);
  const history = useMemo(() => {
    const enemies = new Map(
      game.save.enemies.map((enemy) => [enemy.id, enemy]),
    );
    const records = Object.values(hero.rivalries);
    const known = records
      .filter((record) => enemies.has(record.enemyId))
      .sort((first, second) =>
        sort === "wins"
          ? second.wins - first.wins || second.lastMetDay - first.lastMetDay
          : sort === "losses"
            ? second.losses - first.losses ||
              second.lastMetDay - first.lastMetDay
            : second.lastMetDay - first.lastMetDay ||
              second.wins + second.losses - (first.wins + first.losses),
      );
    const leaders = new Map(
      game
        .leaderboard()
        .map((entry, index) => [entry.id, { entry, rank: index + 1 }]),
    );
    const elite = new Map(
      game
        .eliteLeaderboard()
        .map((entry, index) => [entry.id, { entry, rank: index + 1 }]),
    );
    return {
      enemies,
      records: known,
      leaders,
      elite,
    };
  }, [game, revision, sort]);
  const search = query.trim().toLocaleLowerCase("ru");
  const matches = history.records.filter((r) =>
    r.name.toLocaleLowerCase("ru").includes(search),
  );
  const shown = pageSlice(matches, page, 12);
  const record = history.records.find((r) => r.enemyId === selected);
  if (record) {
    const fighter = history.enemies.get(record.enemyId)!;
    const ranked = history.leaders.get(record.enemyId);
    const elite = history.elite.get(record.enemyId);
    const relationship = rivalryStatus(record);
    const faction = fighter.factionId
      ? factions.get(fighter.factionId)
      : undefined;
    const features = game
      .fighterFeatures(fighter)
      .slice(0, 2)
      .map((feature) => feature.name)
      .join(" · ");
    const position = elite
      ? `Элита №${elite.rank} · ${game.legendTitle(elite.rank) ?? "участник Лиги короны"} · рейтинг ${elite.entry.rating}`
      : ranked
        ? `№${ranked.rank} в мире · рейтинг ${ranked.entry.rating} · ${ARENAS[ranked.entry.arenaIndex]?.name ?? "Арена не указана"}`
        : fighter.alive
          ? `Вне первой сотни · рейтинг ${fighter.rating} · ${ARENAS[fighter.arenaIndex]?.name ?? "Арена не указана"}`
          : fighter.retiredDay
            ? `Завершил карьеру в день ${fighter.retiredDay} · теперь наставник`
            : "Погиб · исключён из мирового рейтинга";

    return (
      <article ref={root} className="opponent-wall">
        <button
          type="button"
          className="roster-back"
          onClick={() => select(undefined)}
        >
          ← Все соперники
        </button>
        <div className="opponent-sheet">
          <div className="opponent-portrait">
            <FighterArt view="dossier" fighter={fighter} />
            <strong>{record.name}</strong>
            <small>
              {CLASS_DEFINITIONS[record.classId].name} · Ур. {fighter.level}
            </small>
          </div>
          <section className="opponent-notes">
            <div className="meeting-score">
              <strong>Победы · {record.wins}</strong>
              <strong>Поражения · {record.losses}</strong>
            </div>
            <small>
              Встречи · {record.meetings ?? record.wins + record.losses} ·
              Последняя встреча в день {record.lastMetDay}
              {(record.consecutiveLosses ?? 0) >= 2 &&
                ` · Поражений подряд — ${record.consecutiveLosses}`}
            </small>
            {record.killed && (
              <span>
                Погиб в бою с вами
                {record.deathRank &&
                  " · " +
                    (record.deathRank.league === "elite" ? "Элита" : "Мир") +
                    " №" +
                    record.deathRank.position}
              </span>
            )}
            <span className={`rivalry-disposition ${relationship.id}`}>
              {relationship.name} · {relationship.description}
            </span>
            <span
              className={`rivalry-world-rank${elite ? " elite" : ranked ? " ranked" : ""}`}
            >
              {position}
            </span>
            {fighter.carriedFromCycle && (
              <span className="fighter-era-badge">
                Из эпохи {fighter.carriedFromCycle}
              </span>
            )}
            {features && (
              <span className="rivalry-traits">Характер: {features}</span>
            )}
            <span className="rivalry-world-intent">
              {faction?.name ?? "Независимый боец"} ·{" "}
              {game.npcGoal(fighter.goal).name}
            </span>
            {fighter.lastActivity && (
              <span className="rivalry-last-activity">
                {fighter.lastActivity.description}
              </span>
            )}
            <RivalryMemory enemy={fighter} expanded />
            <FighterStory key={fighter.id} fighter={fighter} />
          </section>
        </div>
      </article>
    );
  }
  return (
    <article ref={root} className="opponent-wall">
      <Acquaintances />
      <div className="rivalry-toolbar">
        <input
          aria-label="Найти соперника"
          type="search"
          placeholder="Имя соперника"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
        />
        <select
          aria-label="Сортировка"
          value={sort}
          onChange={(event) => {
            setSort(event.target.value as typeof sort);
            setPage(0);
          }}
        >
          <option value="recent">Сначала новые</option>
          <option value="wins">Больше побед</option>
          <option value="losses">Больше проигрышей</option>
        </select>
      </div>
      <div className="rival-prints">
        {!!history.records.length && !matches.length && (
          <p className="empty-copy">Соперников с таким именем нет.</p>
        )}
        {shown.items.map((r) => (
          <button
            type="button"
            key={r.enemyId}
            className="rival-print"
            data-rival-id={r.enemyId}
            aria-label={r.name}
            onClick={() => select(r.enemyId)}
          >
            <FighterArt
              view="dossier"
              fighter={history.enemies.get(r.enemyId)!}
            />
            <span>{r.name}</span>
          </button>
        ))}
        {!history.records.length && (
          <p className="empty-copy">
            Здесь появятся участники турниров, с которыми герой уже встречался
            на арене или в дуэли.
          </p>
        )}
      </div>
      <Pagination {...shown} onChange={setPage} />
    </article>
  );
}

export function HeroHistory() {
  const { game, revision } = useGame();
  const hero = game.save.hero;
  const dead = useMemo(
    () =>
      Object.values(hero.rivalries)
        .filter((record) => record.killed)
        .sort((a, b) => b.lastMetDay - a.lastMetDay),
    [hero, revision],
  );
  return (
    <CareerRoom dead={dead} rivals={<Rivals />}>
      <article id="hero-career-stats">
        <h2>Статистика героя</h2>
        <div className="career-results">
          <div className="career-results-head">
            <span>Активность</span>
            <span>Победы</span>
            <span>Проигрыши</span>
          </div>
          {[
            ["Все бои", hero.wins, hero.losses],
            ["Турниры", hero.tournamentMatchWins, hero.tournamentMatchLosses],
            ["Дуэли", hero.duelWins, hero.duelLosses],
            ["Данжи", hero.dungeonWins, hero.dungeonLosses],
          ].map(([label, wins, losses]) => (
            <div className="career-results-row" key={label}>
              <span>{label}</span>
              <strong>{wins}</strong>
              <strong>{losses}</strong>
            </div>
          ))}
        </div>
        <div className="career-lethal-wins">
          <span>Смертельные победы</span>
          <strong>{hero.kills}</strong>
        </div>
        <div className="career-lethal-wins">
          <span>Чемпионства</span>
          <strong>
            {hero.arenaWins.reduce((sum, n) => sum + n, 0) +
              hero.crownLeagueWins}
          </strong>
        </div>
        {game.isFeatureUnlocked("crown-league") && (
          <div className="career-lethal-wins">
            <span>Защиты титула</span>
            <strong>{hero.legendDefenses}</strong>
          </div>
        )}
      </article>
    </CareerRoom>
  );
}
