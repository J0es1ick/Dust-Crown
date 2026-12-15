import { ARENAS } from "../../../../../../catalogs/WorldCatalog";
import { useState } from "react";
import { TerritoryArt } from "../../../../shared/ui/Standards";
import { BannerContest } from "./BannerContest";
import { FACTIONS } from "../../../../../../catalogs/WorldExpansionCatalog";
import { useGame } from "../../../../app/state/GameContext";
import { css } from "../../../../shared/ui/common";

export function ControlBoard() {
  const { game } = useGame();
  const [contest, setContest] = useState<string>();
  const leaders = game.worldSeasonLeaderboard();
  return (
    <section
      className="world-control-board paper-panel"
      id="world-control-board"
    >
      <header className="world-control-head">
        <div>
          <p className="eyebrow">БОРЬБА ЗА ГОРОД</p>
          <h2>Кто управляет аренами</h2>
        </div>
        <p className="world-control-copy">
          Турниры, контракты и поединки за знамя меняют влияние фракций. Раз в 7
          дней, а в сезон войны раз в 4 дня, город проверяет, кто удержит арену.
          Владелец влияет на награды и поставки лавки.
        </p>
      </header>
      <div className="world-control-grid">
        {ARENAS.map((arena, index) => {
          const leader = leaders.find((row) => row.arenaId === arena.id);
          const controller = game.factionController(arena.id),
            influence =
              game.save.factionControl?.arenaInfluence[arena.id] ?? {},
            total = Math.max(
              1,
              Object.values(influence).reduce((sum, value) => sum + value, 0),
            );
          return (
            <article
              className="world-control-card"
              key={arena.id}
              style={css({ "--faction-accent": controller.accent })}
            >
              <TerritoryArt id={controller.id} variant={index} />
              <small>{arena.name.toUpperCase()}</small>
              <strong>{controller.name}</strong>
              <small>
                {leader
                  ? "Лидер сезона · " +
                    leader.fighterName +
                    " · " +
                    leader.points
                  : "Сезон ещё не начат"}
              </small>
              <p>{controller.effect}</p>
              <div className="faction-influence-bars">
                {FACTIONS.map((faction) => (
                  <div
                    className="faction-influence-row"
                    key={faction.id}
                    style={css({ "--influence-color": faction.accent })}
                  >
                    <span>{faction.name}</span>
                    <div>
                      <i
                        style={{
                          width: `${Math.max(0, ((influence[faction.id] ?? 0) / total) * 100)}%`,
                        }}
                      />
                    </div>
                    <b>{influence[faction.id] ?? 0}</b>
                  </div>
                ))}
              </div>
              {index <= game.save.hero.highestArena && (
                <button
                  type="button"
                  className="button"
                  onClick={() => setContest(arena.id)}
                >
                  За знамя · {arena.place}
                </button>
              )}
            </article>
          );
        })}
      </div>
      {contest && (
        <BannerContest
          arenaId={contest}
          onClose={() => setContest(undefined)}
        />
      )}
    </section>
  );
}
