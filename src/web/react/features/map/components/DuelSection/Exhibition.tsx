import { useEffect, useMemo, useState } from "react";
import { useGame } from "../../../../app/state/GameContext";
import {
  BattleSession,
  combatantSnapshot,
} from "../../../../../../gameplay/combat/AdvancedBattle";
import { SeededRandom } from "../../../../../../gameplay/core/RandomSource";
import { specialty, arts } from "../../../../../../gameplay/duels/Arts";
import { ArenaScene } from "../../../../shared/ui/ArenaScene";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import type { EnemyProfile } from "../../../../../../gameplay/core/WorldTypes";

export function Exhibition({
  pair,
  pick,
  back,
}: {
  pair: EnemyProfile[];
  pick: (f: EnemyProfile) => void;
  back: () => void;
}) {
  const { game } = useGame();
  const [a, b] = pair;
  const [tick, next] = useState(0);
  const [paused, pause] = useState(false);
  const result = useMemo(() => {
    const fighter = (f: EnemyProfile) =>
      combatantSnapshot({ ...f, arts: [specialty(f)] });
    return new BattleSession(fighter(a), fighter(b), {
      randomSource: new SeededRandom(
        "hall:" + game.save.worldDay + ":" + a.id + ":" + b.id,
      ),
    }).runAutomatic();
  }, [game, a, b]);
  const t = result.turns[tick - 1],
    end = tick > result.turns.length;
  useEffect(() => {
    if (end || paused) return;
    const timer = setTimeout(() => next((i) => i + 1), 760);
    return () => clearTimeout(timer);
  }, [tick, paused, end]);
  const win = result.winnerId === a.id;
  return (
    <div className="blade-room">
      <div className="blade-bar">
        <button onClick={back}>← Доска славы</button>Показательный бой · без
        расхода дня
      </div>
      <div className="blade-honor">
        {pair.map((f, i) => (
          <div key={f.id}>
            <strong>
              {f.name} ·{" "}
              {t
                ? t.actorId === f.id
                  ? t.actorHealth
                  : t.targetHealth
                : (i ? result.enemy : result.hero).maxHealth}{" "}
              HP
            </strong>
            <small>{arts[specialty(f)][0]}</small>
          </div>
        ))}
      </div>
      <div className="blade-watch">
        <ArenaScene
          left={a.classId}
          right={b.classId}
          speed={760}
          place="hall"
          actor={<FighterArt fighter={a} view="arena" />}
          opponent={<FighterArt fighter={b} view="arena" />}
          action={
            t
              ? { ...t, from: t.actorId === a.id ? "left" : "right" }
              : undefined
          }
          ending={end ? (win ? "victory" : "defeat") : undefined}
        />
      </div>
      <p>
        {end
          ? "Победитель · " + (win ? a : b).name
          : t
            ? t.actorName + " · " + t.action + " · " + t.detail
            : "Секунданты дают знак…"}
      </p>
      <div className="blade-bar">
        {!end && (
          <>
            <button onClick={() => pause(!paused)}>
              {paused ? "Продолжить" : "Пауза"}
            </button>
            <button onClick={() => next(result.turns.length + 1)}>
              К исходу
            </button>
          </>
        )}
        {end &&
          pair.map((f) => (
            <button key={f.id} onClick={() => pick(f)}>
              Поговорить · {f.name}
            </button>
          ))}
      </div>
    </div>
  );
}
