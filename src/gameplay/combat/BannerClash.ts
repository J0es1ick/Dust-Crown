import { ARENAS } from "../../catalogs/WorldCatalog";
import { SeededRandom } from "../core/RandomSource";
import type { BannerClash, GameSave, PendingBattle } from "../core/WorldTypes";
import { eraLawModifiers } from "../progression/NewGamePlus";
import {
  BattleSession,
  combatantSnapshot,
  type BattleSessionSnapshot,
} from "./AdvancedBattle";

type Formation = Omit<BannerClash, "flanks" | "distant">;

export function deploy(
  save: GameSave,
  pending: PendingBattle,
  formation: Formation,
): BannerClash {
  const { left, right, health, rounds } = formation;
  const arena = ARENAS.find((a) => a.id === pending.context?.contestArenaId)!;
  const multiplier =
    1 + eraLawModifiers(save.legacy.activeLawIds).allFighterDefenseFlat / 100;
  const fighters = new Map(save.enemies.map((f) => [f.id, f]));
  const soldier = (id: string) => {
    const profile = fighters.get(id)!;
    const stats = combatantSnapshot(profile, arena.enemyLevel[1] + 1);
    stats.defense = Math.round(stats.defense * multiplier);
    stats.health = Math.max(1, Math.round(stats.maxHealth * (health[id] ?? 1)));
    return stats;
  };
  const count = Math.min(left.length, right.length);
  const seed = (i: number) =>
    new SeededRandom(pending.id + ":" + rounds.length + ":" + i);
  const bout = (i: number) => {
    const session =
      left[i] === "hero"
        ? pending.session
        : new BattleSession(soldier(left[i]), soldier(right[i]), {
            randomSource: seed(i),
          }).snapshot();
    for (const side of ["hero", "enemy"] as const) {
      const fighter = session[side];
      const ratio = health[fighter.id] ?? 1;
      fighter.health = Math.max(1, Math.round(fighter.maxHealth * ratio));
      session[side === "hero" ? "heroBefore" : "enemyBefore"].health =
        fighter.health;
    }
    return session;
  };
  pending.session = bout(0);
  const flanks = Array.from({ length: Math.min(3, count - 1) }, (_, i) =>
    bout(i + 1),
  );
  const distant: BannerClash["distant"] = [];
  for (let i = flanks.length + 1; i < count; i++) {
    const duel = new BattleSession(soldier(left[i]), soldier(right[i]), {
      randomSource: seed(i),
      recordTurns: false,
    });
    const winner = duel.runToWinner();
    const fighter = duel.fighterState(winner);
    distant.push({
      winner,
      ratio: Math.max(1, fighter.health) / fighter.maxHealth,
    });
  }
  return { ...formation, flanks, distant };
}

function advance(snapshot: BattleSessionSnapshot, finish: boolean) {
  if (snapshot.winnerId) return snapshot;
  const duel = new BattleSession(snapshot);
  if (finish) duel.runToWinner();
  else duel.step();
  return duel.snapshot();
}

export function tickFlanks(pending: PendingBattle) {
  const field = pending.clash;
  if (field)
    field.flanks = field.flanks.map((s) =>
      advance(s, !!pending.session.winnerId),
    );
}

export function survivors(pending: PendingBattle): Formation {
  const field = pending.clash!;
  const health = { ...field.health };
  const pairs = [pending.session, ...field.flanks].map((snapshot) => {
    const { hero, enemy, winnerId } = advance(snapshot, true);
    const winner = winnerId === hero.id ? hero : enemy;
    health[winner.id] = Math.max(1, winner.health) / winner.maxHealth;
    return { left: hero.id, right: enemy.id, winner: winner.id };
  });
  for (const { winner, ratio } of field.distant) {
    const i = pairs.length;
    health[winner] = ratio;
    pairs.push({ left: field.left[i], right: field.right[i], winner });
  }
  const standing = (ids: string[]) =>
    ids.filter((id, i) => !pairs[i] || pairs[i].winner === id);
  const left = standing(field.left),
    right = standing(field.right);
  return {
    left,
    right,
    health,
    rounds: [...field.rounds, { pairs, left, right }],
  };
}
