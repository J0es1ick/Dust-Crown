import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { WorldGame } from "../../../../gameplay/core/WorldGame";
import type { WorldRelicRecord } from "../../../../gameplay/core/WorldTypes";
import { EquipmentArt } from "../../features/equipment/components/Artwork/Artwork";
import { effectChannel } from "../state/NotificationState";
import { gameAudio } from "../audio/GameAudio";
import {
  useAppSelector,
  useGame,
  useUiPreferences,
} from "../state/GameContext";
import "./worldMoments.css";

function standings(game: WorldGame) {
  const elite = Boolean(game.heroEliteRank());
  const board = elite ? game.eliteLeaderboard() : game.leaderboard(Infinity);
  const duelists = game.bladeTable();
  return {
    main: {
      league: elite ? "Элита" : "Общий топ",
      rank: board.findIndex((row) => row.isHero) + 1,
      names: board.map((row) => row.name),
    },
    duels: {
      league: "Дуэльная лига",
      rank: duelists.indexOf(game.save.hero) + 1,
      names: duelists.map((row) => row.name),
    },
  };
}
type Standings = ReturnType<typeof standings>;
type Standing = Standings["main"];
type Move = { from: Standing; to: Standing; day: number };

function RankingReel({ from, to, day }: Move) {
  const { reducedMotion } = useUiPreferences();
  const changed = from.league !== to.league;
  const delta = changed ? 0 : from.rank - to.rank;
  const dir = Math.sign(delta);
  const count = Math.abs(delta);
  const steps = Math.min(36, count);
  const travel = dir * Math.min(2, steps);
  const duration = 500 + Math.min(1400, Math.round(270 * Math.sqrt(count)));
  const number = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (
      !count ||
      reducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      if (number.current) number.current.textContent = "#" + to.rank;
      return;
    }
    let frame = 0;
    const start = performance.now() + 220;
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      if (number.current)
        number.current.textContent =
          "#" + Math.round(from.rank - delta * (t * t * (3 - 2 * t)));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [count, from.rank, delta, duration, reducedMotion, to.rank]);
  const end = 1 + Math.max(0, -dir * steps);
  const rows = Array.from({ length: steps + 3 }, (_, i) => {
    const offset = i - end;
    const distance = Math.abs(offset);
    const shift =
      distance <= 1 || count === steps
        ? offset
        : Math.sign(offset) *
          Math.round(1 + ((distance - 1) * (count - 1)) / (steps - 1));
    const rank = to.rank + shift;
    const name = to.names[rank - 1];
    return (
      <div key={i}>
        {name && offset !== 0 && (
          <>
            <span>#{rank}</span>
            <b>{name}</b>
          </>
        )}
      </div>
    );
  });
  const label = to.league;
  return (
    <section
      className="rank-reel"
      data-duels={label === "Дуэльная лига" || undefined}
      role="status"
      style={
        {
          "--start": String(Math.min(0, -dir * steps)),
          "--stop": String(1 - end),
          "--dir": travel,
          "--roll": duration + "ms",
        } as CSSProperties
      }
    >
      <span className="sr-only">
        {label}, день {day}. Место {to.rank}
        {delta ? ", было " + from.rank : ""}
      </span>
      <div aria-hidden="true">
        <header>
          {label} · День {day}
          {!changed && delta !== 0 && " · с #" + from.rank}
        </header>
        <div className="rank-track">
          <div>{rows}</div>
          <strong data-rise={dir}>
            <span ref={number}>#{to.rank}</span>
            <b>{to.names[to.rank - 1]}</b>
            <em>
              {changed
                ? label === "Элита"
                  ? "В элите"
                  : "В топе"
                : delta
                  ? (dir > 0 ? "▲ " : "▼ ") + count
                  : "—"}
            </em>
          </strong>
        </div>
      </div>
    </section>
  );
}

function RelicBirth({
  record,
  others,
}: {
  record: WorldRelicRecord;
  others: number;
}) {
  const { game } = useGame();
  const owner = game.save.enemies.find(
    (enemy) => enemy.id === record.currentOwnerId,
  );
  useEffect(() => {
    gameAudio.event("loot");
  }, []);
  return (
    <div
      role="status"
      className="relic-birth"
      data-remote={record.currentOwnerId !== "hero" || undefined}
    >
      <div>
        <EquipmentArt
          slot={record.item.slot}
          item={record.item}
          classId={owner?.classId ?? game.save.hero.classId}
        />
      </div>
      <span>Рождение мировой реликвии</span>
      <strong>{record.item.relicName ?? record.item.name}</strong>
      <small>
        {record.currentOwnerName}
        {others > 0 && " · Ещё реликвий в мире +" + others}
      </small>
    </div>
  );
}

export function WorldMoments() {
  const talking = useAppSelector(
    (state) =>
      state.dialogs.some(
        (dialog) =>
          ["story", "farewell", "trace", "quests"].includes(dialog.kind) ||
          (dialog.kind === "blade" && !!dialog.place),
      ) || state.effects.some((notice) => effectChannel(notice) === "banner"),
  );
  const notices = useAppSelector((state) =>
    Boolean(state.effects.length || state.loot.length),
  );
  const { game, revision } = useGame();
  const last = useRef<
    | { created: number; day: number; position: Standings; ids: Set<string> }
    | undefined
  >(undefined);
  const [moves, setMoves] = useState<Move[]>([]);
  const move = moves[0];
  const [birth, setBirth] = useState<WorldRelicRecord[]>();
  useEffect(() => {
    const { hero, worldDay: day, worldRelics = [] } = game.save;
    const prev = last.current;
    const created = hero.createdAt;
    const reset =
      !prev || prev.created !== created || day < prev.day || day > prev.day + 1;
    const next = reset || day !== prev.day ? standings(game) : prev.position;
    if (reset || game.save.pendingBattle) {
      setBirth(undefined);
      setMoves((pending) => (pending.length ? [] : pending));
    } else {
      if (day > prev.day) {
        // Replace stale notices on a new day, then play both tables in order.
        const changes: Move[] = [];
        for (const key of ["main", "duels"] as const) {
          const from = prev.position[key];
          const to = next[key];
          if (to.rank && (from.rank !== to.rank || from.league !== to.league))
            changes.push({ from, to, day });
        }
        setMoves(changes);
      }
      const fresh = worldRelics.filter((r) => !prev.ids.has(r.id));
      if (fresh.length)
        setBirth((pending) =>
          [...(pending ?? []), ...fresh].sort(
            (x, y) =>
              Number(y.currentOwnerId === "hero") -
              Number(x.currentOwnerId === "hero"),
          ),
        );
    }
    last.current = {
      created,
      day,
      position: next,
      ids: new Set(worldRelics.map((r) => r.id)),
    };
  }, [game, revision]);
  useEffect(() => {
    if (!move || talking) return;
    const timer = window.setTimeout(
      () => setMoves((queue) => queue.slice(1)),
      3700,
    );
    return () => window.clearTimeout(timer);
  }, [move, talking]);
  const showBirth = birth && !talking && !move && !notices;
  useEffect(() => {
    if (!showBirth) return;
    const timer = window.setTimeout(() => setBirth(undefined), 4300);
    return () => window.clearTimeout(timer);
  }, [birth, showBirth]);
  if (talking) return null;
  return createPortal(
    <>
      {move && <RankingReel key={move.day + move.to.league} {...move} />}
      {showBirth && (
        <RelicBirth
          key={birth[0].id}
          record={birth[0]}
          others={birth.length - 1}
        />
      )}
    </>,
    document.body,
  );
}
