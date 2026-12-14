import { ArenaScene } from "../../../../shared/ui/ArenaScene";
import { Icon } from "../../../../shared/ui/Emblem";
import type { Player } from "../../../../../../abstract/Player";
import type { Game } from "../../../../../../gameplay/core/Game";
import type { PlayerClass } from "../../../../../../factories/PlayerFactory";
import { BASIC_CLASS_LABELS } from "../BasicPlayerForm/BasicPlayerForm";
import { BattleSpeedSelect } from "../../../settings/BattleSpeedSelect";

export interface BasicMatchEntry {
  round: number;
  match: number;
  first: string;
  second: string;
  winner: string;
}

function Fighter({
  fighter,
  prefix,
}: {
  fighter?: Player;
  prefix: "first" | "second";
}) {
  return (
    <article>
      {!fighter && <Icon name="hero" size={60} />}
      <small>БОЕЦ {prefix === "first" ? "I" : "II"}</small>
      <h3 id={`basic-${prefix}`}>{fighter?.name ?? "—"}</h3>
      <p>
        {fighter
          ? `${BASIC_CLASS_LABELS[fighter.className as PlayerClass]} · ${fighter.weapon.name}`
          : "В ожидании жеребьёвки"}
      </p>
      <div className="basic-health">
        <i
          style={{
            width: fighter
              ? `${Math.max(0, (fighter.health / fighter.initialHealth) * 100)}%`
              : "0%",
          }}
        />
      </div>
      <footer>
        {fighter
          ? `HP ${Math.ceil(fighter.health)} / ${fighter.initialHealth} · Сила ${fighter.strength}`
          : "Место свободно"}
      </footer>
    </article>
  );
}

export function BasicArenaBoard({
  game,
  playerCount,
  arena,
  automatic,
  speed,
  matches,
  onArenaChange,
  onStart,
  onStep,
  onSkip,
  onToggleAutomatic,
}: {
  game: Game | null;
  playerCount: number;
  arena: string;
  automatic: boolean;
  speed: number;
  matches: readonly BasicMatchEntry[];
  onArenaChange: (value: string) => void;
  onStart: () => void;
  onStep: () => void;
  onSkip: () => void;
  onToggleAutomatic: () => void;
}) {
  const running = game?.state === "battle";
  const finished = game?.state === "finished";
  const [left, right] = game?.battleFighters ?? [];
  const report = game?.lastTurnReport;
  return (
    <section className="paper-panel basic-arena-board">
      <header>
        <div>
          <p className="eyebrow">
            {finished
              ? "ТУРНИР ЗАВЕРШЁН"
              : running
                ? `РАУНД ${game!.round}`
                : "АРЕНА"}
          </p>
          <h2 id="basic-status">
            {finished
              ? `Чемпион: ${game?.champion?.name}`
              : running
                ? game?.currentArena?.name
                : "Турнир не запущен"}
          </h2>
          <small>
            {finished
              ? "Последний соперник побеждён."
              : (game?.currentArena?.description ??
                "Добавьте участников и запустите сетку.")}
          </small>
        </div>
        <span id="basic-match">
          ХОД {String(game?.turn ?? 0).padStart(3, "0")}
        </span>
      </header>
      {left && right && (
        <ArenaScene
          left={left.className as PlayerClass}
          right={right.className as PlayerClass}
          speed={speed}
          place={
            arena === "Учебный двор"
              ? "arena"
              : arena === "Древние руины"
                ? "ruins"
                : "caves"
          }
          action={
            report && !report.skipped && !report.battleFinished
              ? {
                  turn: game!.turn,
                  from: report.attacker === left ? "left" : "right",
                  damage: report.damage,
                }
              : undefined
          }
        />
      )}
      <div className="basic-versus">
        <Fighter fighter={game?.battleFighters[0]} prefix="first" />
        <b>VS</b>
        <Fighter fighter={game?.battleFighters[1]} prefix="second" />
      </div>
      <div className="basic-control-deck">
        <label>
          Арена
          <select
            id="basic-arena"
            value={arena}
            disabled={running}
            onChange={(event) => onArenaChange(event.target.value)}
          >
            {["Учебный двор", "Вулканический кратер", "Древние руины"].map(
              (name) => (
                <option key={name}>{name}</option>
              ),
            )}
          </select>
        </label>
        <button
          className="button primary"
          id="basic-create"
          disabled={playerCount < 2 || running}
          onClick={onStart}
        >
          Начать турнир
        </button>
        <button
          className="button"
          id="basic-step"
          disabled={!running}
          onClick={onStep}
        >
          Выполнить ход
        </button>
        <button
          className="button"
          id="basic-auto"
          disabled={!running}
          onClick={onToggleAutomatic}
        >
          {automatic ? "Приостановить" : "Автовыполнение"}
        </button>
        <label>
          Скорость боя
          <BattleSpeedSelect />
        </label>
        {running && (
          <button className="button" type="button" onClick={onSkip}>
            Пропустить бой
          </button>
        )}
        <small>Автозапуск можно включить в настройках.</small>
      </div>
      {matches.length > 0 && (
        <details className="basic-bracket">
          <summary>Турнирная сетка · боёв {matches.length}</summary>
          <div className="bracket-strip">
            {matches.map((match) => (
              <article key={`${match.round}-${match.match}`}>
                <small>
                  РАУНД {match.round} · БОЙ {match.match}
                </small>
                <span>
                  {match.first} × {match.second}
                </span>
                <strong>→ {match.winner}</strong>
              </article>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
