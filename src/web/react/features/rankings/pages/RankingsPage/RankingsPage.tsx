import {
  arts,
  specialty,
  teachers,
} from "../../../../../../gameplay/duels/Arts";
import {
  points,
  title,
  type Fighter,
} from "../../../../../../gameplay/duels/Ratings";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import { Portrait } from "../../../../shared/ui/Emblem";
import { Courtyard } from "../../../../shared/ui/Courtyard";
import { Standard } from "../../../../shared/ui/Standards";
import "./podium.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ARENAS,
  CLASS_DEFINITIONS,
} from "../../../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../../../catalogs/WorldExpansionCatalog";
import type { LeaderboardEntry } from "../../../../../../gameplay/core/WorldTypes";
import {
  eraVeteranBadgeCopy,
  loadRankingSnapshot,
  saveRankingSnapshot,
} from "../../utils/LeaderboardView";
import { useGame } from "../../../../app/state/GameContext";
import { PageHeading, StatRow, css } from "../../../../shared/ui/common";

export function RankingsTable({
  onDuel,
  elite = false,
  trackMovement = false,
}: {
  onDuel?: (f: Fighter) => void;
  elite?: boolean;
  trackMovement?: boolean;
}) {
  const { game, revision } = useGame();
  const duel = !!onDuel;
  const entries = useMemo<LeaderboardEntry[]>(() => {
    if (!duel) return elite ? game.eliteLeaderboard() : game.leaderboard();
    return game.bladeTable().map((f) => ({
      id: f.id,
      name: f.name,
      level: f.level,
      classId: f.classId,
      isHero: f === game.save.hero,
      rating: points(f),
      arenaIndex: "arenaIndex" in f ? f.arenaIndex : f.highestArena,
      wins: f.blade?.wins ?? 0,
      losses: f.blade?.losses ?? 0,
      kills: f.kills,
      tournamentWins: 0,
      schoolName: game.fighterSchool(f.id)?.name,
    }));
  }, [game, revision, elite, duel]);
  const fighters = useMemo(
    () => new Map(game.save.enemies.map((fighter) => [fighter.id, fighter])),
    [game, revision],
  );
  const [technique, setTechnique] = useState("");
  const [local, setLocal] = useState(false);
  const clearFilters = () => {
    setLocal(false);
    setTechnique("");
  };
  const storageKey = duel
    ? "dust-and-crown-blade-snapshot-v1-" +
      game.save.hero.createdAt +
      "-" +
      game.save.legacy.cycle
    : elite
      ? "dust-and-crown-elite-snapshot-v1"
      : "dust-and-crown-leader-snapshot-v1";
  const [previous] = useState(() =>
    trackMovement ? loadRankingSnapshot(storageKey) : {},
  );
  const hasPrevious = Object.keys(previous).length > 0;
  const [query, setQuery] = useState("");
  const search = query.trim().toLocaleLowerCase("ru-RU");
  const ranked = entries
    .map((entry, index) => ({ entry, rank: index + 1 }))
    .filter(({ entry }) => {
      if (duel) {
        if (
          local &&
          entry.arenaIndex > game.save.hero.highestArena &&
          game.save.blades?.invite !== entry.id
        )
          return false;
        const npc = fighters.get(entry.id);
        if (technique && (!npc || specialty(npc) !== technique)) return false;
      }
      return (
        !search ||
        [
          entry.name,
          entry.schoolName,
          CLASS_DEFINITIONS[entry.classId].name,
        ].some((value) => value?.toLocaleLowerCase("ru-RU").includes(search))
      );
    });
  const body = useRef<HTMLTableSectionElement>(null);
  useEffect(() => {
    if (!trackMovement) return;
    try {
      saveRankingSnapshot(storageKey, entries);
    } catch {}
  }, [entries, storageKey, trackMovement]);
  const [visible, setVisible] = useState<Set<string> | null>(() =>
    typeof IntersectionObserver === "undefined" ? null : new Set(),
  );
  useEffect(() => {
    if (!window.IntersectionObserver || !body.current) return;
    const animate =
      trackMovement &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      (observations) => {
        const entered = observations.filter((entry) => entry.isIntersecting);
        if (!entered.length) return;
        const ids = entered.map(({ target }) => {
          if (animate) target.classList.add("leader-row-visible");
          observer.unobserve(target);
          return (target as HTMLTableRowElement).dataset.fighter!;
        });
        setVisible((previous) => previous && new Set([...previous, ...ids]));
      },
      { rootMargin: "160px" },
    );
    for (const row of Array.from(body.current.rows)) observer.observe(row);
    return () => observer.disconnect();
  }, [trackMovement, search, entries, technique, local]);
  const columns = duel
    ? [
        "#",
        "Боец",
        "Рейтинг",
        "Класс",
        "Ур.",
        "Победы",
        "Поражения",
        "Серия",
        "Техника",
      ]
    : elite
      ? [
          "Место",
          "Титул",
          "Боец",
          "Класс",
          "Школа",
          "Ур.",
          "Очки элиты",
          "Короны",
          "Победы",
          "Поражения",
          "Убийства",
        ]
      : [
          "#",
          "Боец",
          "Класс",
          "Школа",
          "Арена",
          "Ур.",
          "Турниры",
          "Победы",
          "Поражения",
          "Убийства",
          "Рейтинг",
        ];
  const terms: Record<string, string> = duel
    ? {}
    : {
        "Ур.": "level",
        Турниры: "tournament",
        Убийства: "kill",
        Рейтинг: "rating",
        Титул: "legend",
      };
  const cells = (entry: LeaderboardEntry) =>
    elite
      ? [
          CLASS_DEFINITIONS[entry.classId].name,
          entry.schoolName ?? "—",
          entry.level,
          entry.rating,
          game.save.eliteCrownWins[entry.id] ??
            (entry.isHero ? game.save.hero.crownLeagueWins : 0),
          entry.wins,
          entry.losses,
          entry.kills,
        ]
      : [
          CLASS_DEFINITIONS[entry.classId].name,
          entry.schoolName ?? "—",
          ARENAS[entry.arenaIndex]?.name ?? "—",
          entry.level,
          entry.tournamentWins,
          entry.wins,
          entry.losses,
          entry.kills,
          entry.rating,
        ];
  return (
    <>
      {trackMovement && entries.length >= 3 && (
        <div className="rank-podium" role="group" aria-label="Тройка лидеров">
          <Courtyard place={elite ? "palace" : "arena"} />
          {[1, 0, 2].map((index) => {
            const entry = entries[index];
            const npc = fighters.get(entry.id);
            return (
              <button
                type="button"
                key={entry.id}
                data-rank={index + 1}
                aria-label={`Место ${index + 1}. Показать в рейтинге — ${entry.name}`}
                onClick={() => {
                  clearFilters();
                  setQuery(entry.name);
                  requestAnimationFrame(() => {
                    const row = Array.from(body.current?.rows ?? []).find(
                      (r) => r.dataset.fighter === entry.id,
                    );
                    row?.scrollIntoView({ block: "center", inline: "start" });
                    row?.focus({ preventScroll: true });
                  });
                }}
              >
                <Standard
                  id={index === 0 ? "crown" : (npc?.factionId ?? "crown")}
                />
                {npc || entry.isHero ? (
                  <FighterArt fighter={npc ?? game.save.hero} view="visitor" />
                ) : (
                  <Portrait id={entry.classId} />
                )}
                <strong>
                  <b>{index + 1}</b>
                  {entry.name}
                </strong>
              </button>
            );
          })}
        </div>
      )}
      {trackMovement && (
        <div className="quick-search ranking-search">
          <input
            type="search"
            placeholder="Имя, класс или школа"
            aria-label="Поиск по рейтингу"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {duel && (
            <>
              <select
                value={technique}
                aria-label="Поиск учителя"
                onChange={(e) => setTechnique(e.target.value)}
              >
                <option value="">Все техники</option>
                {teachers.map((id) => (
                  <option key={id} value={id}>
                    {arts[id][0]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-pressed={local}
                onClick={() => setLocal(!local)}
              >
                Открытые арены
              </button>
            </>
          )}
          <span role="status">
            {ranked.length} из {entries.length}
          </span>
          {entries.some((entry) => entry.isHero) && (
            <button
              type="button"
              className="plain-button"
              onClick={() => {
                clearFilters();
                setQuery("");
                requestAnimationFrame(() => {
                  const row =
                    body.current?.querySelector<HTMLElement>(".is-hero");
                  row?.scrollIntoView({ block: "center", inline: "start" });
                  row?.focus({ preventScroll: true });
                });
              }}
            >
              Моё место
            </button>
          )}
        </div>
      )}
      <div className="leader-table-wrap">
        <table className="leader-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  data-term={terms[column]}
                  tabIndex={terms[column] ? 0 : undefined}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            ref={body}
            id={
              duel
                ? "blade-leader-table"
                : elite
                  ? "elite-leader-table"
                  : "leader-table"
            }
          >
            {ranked.map(({ entry, rank }) => {
              const previousRank = previous[entry.id],
                delta = previousRank === undefined ? 0 : previousRank - rank;
              const movement = hasPrevious
                ? previousRank === undefined
                  ? "rank-newcomer"
                  : delta > 0
                    ? "rank-moved-up"
                    : delta < 0
                      ? "rank-moved-down"
                      : ""
                : "";
              const veteran = eraVeteranBadgeCopy(
                  entry.carriedFromCycle,
                  game.save.legacy.cycle,
                ),
                fighter = fighters.get(entry.id),
                faction = FACTIONS.find(
                  (candidate) => candidate.id === fighter?.factionId,
                );
              const duelist = fighter ?? game.save.hero;
              const bladeTitle =
                duel && (rank === 1 ? "Первый клинок" : title(entry.rating));
              return (
                <tr
                  onClick={onDuel ? () => onDuel(duelist) : undefined}
                  key={entry.id}
                  data-fighter={entry.id}
                  tabIndex={trackMovement || entry.isHero ? -1 : undefined}
                  className={`${entry.isHero ? "is-hero" : ""} ${elite && rank <= 5 ? "legend" : ""} ${movement}`}
                  style={css({
                    "--rank-offset": `${Math.max(-72, Math.min(72, delta * 11))}px`,
                  })}
                >
                  <td className="rank-place">{elite ? `#${rank}` : rank}</td>
                  {elite && (
                    <td className={rank <= 5 ? "elite-title" : ""}>
                      {game.legendTitle(rank) ?? "Элита"}
                    </td>
                  )}
                  <td className="leader-name-cell">
                    {visible && !visible.has(entry.id) && !entry.isHero ? (
                      <span className="class-art" aria-hidden="true" />
                    ) : entry.isHero || fighter ? (
                      <FighterArt fighter={fighter ?? game.save.hero} />
                    ) : (
                      <Portrait id={entry.classId} />
                    )}{" "}
                    {onDuel ? (
                      <button
                        type="button"
                        className="blade-challenge"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDuel(duelist);
                        }}
                      >
                        {entry.name}
                        <small>{bladeTitle}</small>
                      </button>
                    ) : (
                      entry.name
                    )}
                    {!duel && veteran && (
                      <span
                        className="era-veteran-badge"
                        title={veteran.label}
                        aria-label={veteran.label}
                      >
                        {veteran.text}
                      </span>
                    )}
                    {!duel && faction && (
                      <span
                        className="fighter-world-badge"
                        style={css({ "--faction-accent": faction.accent })}
                        title={fighter?.lastActivity?.description}
                      >
                        {faction.name}
                      </span>
                    )}
                    {!duel && entry.schoolName && (
                      <span
                        className={`fighter-school-badge ${entry.isMentor ? "mentor" : "student"}`}
                        title={
                          entry.isMentor
                            ? `Наставник школы «${entry.schoolName}» продолжает выступать`
                            : `Ученик наставника ${entry.mentorName ?? "неизвестной школы"}`
                        }
                      >
                        {entry.isMentor ? "наставник" : "ученик"}
                      </span>
                    )}
                    {hasPrevious &&
                      (previousRank === undefined ? (
                        <span
                          className="rank-change newcomer"
                          title="Вошёл в отображаемый рейтинг с прошлого посещения"
                        >
                          вошёл
                        </span>
                      ) : (
                        delta !== 0 && (
                          <span
                            className={`rank-change ${delta > 0 ? "up" : "down"}`}
                            title={`Изменение с прошлого посещения: ${delta > 0 ? "+" : ""}${delta}`}
                          >
                            {delta > 0 ? "↑" : "↓"}
                            {Math.abs(delta)}
                          </span>
                        )
                      ))}
                  </td>
                  {duel ? (
                    <>
                      <td>{entry.rating}</td>
                      <td>{CLASS_DEFINITIONS[entry.classId].name}</td>
                      <td>{entry.level}</td>
                      <td>{entry.wins}</td>
                      <td>{entry.losses}</td>
                      <td>{duelist.blade?.streak ?? 0}</td>
                      <td>
                        {fighter ? arts[specialty(fighter)][0] : "Ваши техники"}
                      </td>
                    </>
                  ) : (
                    cells(entry).map((value, cell) => (
                      <td
                        key={cell}
                        className={
                          cell === 1 ? "leader-school-cell" : undefined
                        }
                      >
                        {value}
                        {cell === 1 && entry.schoolName && (
                          <small>
                            {entry.isMentor
                              ? "ведёт школу и выступает"
                              : `наставник: ${entry.mentorName}`}
                          </small>
                        )}
                      </td>
                    ))
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!ranked.length && (
          <p className="empty-copy">По этому запросу бойцов нет.</p>
        )}
      </div>
    </>
  );
}

export function RankingsPage({ elite = false }: { elite?: boolean }) {
  const { game, navigate, openDialog } = useGame();
  const eliteRank = game.heroEliteRank();
  const entries = elite ? game.eliteLeaderboard() : game.leaderboard();
  return (
    <>
      <PageHeading
        eyebrow={elite ? "ЗАКРЫТАЯ ЛИГА" : "СОПЕРНИКИ ЖИВОГО МИРА"}
        title={elite ? "Тридцать бойцов элиты" : "Сотня лучших бойцов"}
      >
        <p>
          {elite
            ? "Первые пять носят титулы легенд. Боритесь за корону в турнирах и последовательных вызовах."
            : "Рейтинг отражает турнирные результаты всего живого мира. Ученики представляют свои школы, а боевые наставники могут продолжать выступления."}
        </p>
      </PageHeading>
      <div
        className="leader-summary"
        id={elite ? "elite-leader-summary" : "leader-summary"}
      >
        {elite ? (
          <StatRow
            label="Ваше место"
            value={eliteRank ? `#${eliteRank}` : "Не в элите"}
          />
        ) : eliteRank ? (
          <div className="stat-row elite-rank-link">
            <span>Вы находитесь в другом рейтинге</span>
            <button className="plain-button" onClick={() => navigate("elite")}>
              Открыть элиту · #{eliteRank}
            </button>
          </div>
        ) : (
          <StatRow label="Ваше место" value={`#${game.heroRank() ?? "—"}`} />
        )}
        {elite ? (
          <>
            <StatRow label="Участников" value={entries.length} />
            <StatRow label="Легенд" value={Math.min(5, entries.length)} />
            <StatRow label="Первая корона" value={entries[0]?.name ?? "—"} />
          </>
        ) : (
          <>
            <StatRow
              label="Живых бойцов"
              value={game.save.enemies.filter((enemy) => enemy.alive).length}
            />
            <StatRow
              label="Погибло навсегда"
              value={
                game.save.enemies.filter(
                  (enemy) => !enemy.alive && !enemy.retiredDay,
                ).length
              }
            />
            <StatRow label="Активных арен" value={ARENAS.length} />
          </>
        )}
      </div>
      <button className="button" onClick={() => openDialog({ kind: "blade" })}>
        Дуэльная лига · Первый клинок
      </button>
      <RankingsTable
        key={elite ? "elite" : "world"}
        elite={elite}
        trackMovement
      />
    </>
  );
}
