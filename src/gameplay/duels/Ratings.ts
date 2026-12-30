import type { EnemyProfile, HeroProfile, GameSave } from "../core/WorldTypes";
import { SeededRandom } from "../core/RandomSource";
import { BattleSession, combatantSnapshot } from "../combat/AdvancedBattle";
import { active } from "../world/Community";
import { specialty } from "./Arts";
import { nextPrize } from "../../catalogs/BladeSets";

export interface Standing {
  score: number;
  wins: number;
  losses: number;
  peak: number;
  streak: number;
  lastLoss?: number;
  recent: { id: string; day: number }[];
}
export type Fighter = HeroProfile | EnemyProfile;
export const ranks = [
  "Безымянный",
  "Знакомый клинок",
  "Дуэлянт",
  "Мастер",
  "Грандмастер",
  "Чёрная печать",
];
export const cuts = [0, 200, 400, 700, 1000, 1400];
export function nextHouseGift(s: GameSave) {
  const wins = s.blades?.qualifyingWins ?? 0;
  if (wins % 2 === 0) return;
  return nextPrize(
    s.hero.classId,
    "circle",
    s.discoveredItems,
    s.hero.inventory.map((item) => item.templateId),
    Math.floor(wins / 2),
  );
}

export const title = (points: number) =>
  ranks[cuts.filter((n) => points >= n).length - 1];
export function points(f: Fighter) {
  // Pre-league veterans receive a provisional seed, never a reconstructed bout history.
  return (
    f.blade?.score ??
    Math.min(
      1440,
      Math.max(
        0,
        ("arenaIndex" in f
          ? 180 * f.arenaIndex + Math.min(300, f.level * 8)
          : 0) +
          (f.duelWins ?? 0) * 20 -
          (f.duelLosses ?? 0) * 5,
      ),
    )
  );
}
export function ledger(f: Fighter): Standing {
  const score = points(f);
  return (f.blade ??= {
    score,
    peak: score,
    wins: 0,
    losses: 0,
    streak: 0,
    recent: [],
  });
}
export function rankOrder(a: Fighter, b: Fighter) {
  return (
    points(b) - points(a) ||
    (b.blade?.wins ?? 0) - (a.blade?.wins ?? 0) ||
    a.id.localeCompare(b.id, "en")
  );
}
export function board(s: GameSave): Fighter[] {
  const rows: Fighter[] = s.enemies.filter(active);
  if (!s.blades?.death) rows.push(s.hero);
  return rows.sort(rankOrder);
}
export function first(s: GameSave) {
  let leader: Fighter | undefined = s.blades?.death ? undefined : s.hero;
  for (const f of s.enemies)
    if (active(f) && (!leader || rankOrder(f, leader) < 0)) leader = f;
  return leader;
}
export function quote(a: Fighter, b: Fighter, day: number) {
  const repeated =
    a.blade?.recent.filter((t) => t.id === b.id && day - t.day < 10).length ??
    0;
  const chance = 1 / (1 + 10 ** ((points(a) - points(b)) / 480));
  const gap = Math.max(0, a.level - b.level - 2);
  return Math.max(
    0,
    Math.round(
      (100 * chance * ([1, 0.45, 0.15][repeated] ?? 0)) / (1 + gap * 0.45),
    ),
  );
}
export function scoreBout(won: Fighter, lost: Fighter, day: number) {
  const earned = quote(won, lost, day);
  for (const f of [won, lost]) {
    const row = ledger(f);
    row.recent = row.recent.filter((t) => day - t.day < 10).slice(-9);
    row.recent.push({ id: f === won ? lost.id : won.id, day });
    if (f === won) {
      row.score += earned;
      row.wins++;
      row.streak++;
      row.peak = Math.max(row.peak, row.score);
    } else {
      row.score = Math.max(0, row.score - earned);
      row.streak = 0;
      row.losses++;
      row.lastLoss = day;
    }
  }
}
export function rankHero(s: GameSave, enemy: EnemyProfile, won: boolean) {
  const h = s.hero,
    before = points(h);
  const champ = first(s);
  scoreBout(won ? h : enemy, won ? enemy : h, s.worldDay);
  const delta = points(h) - before;
  const league: NonNullable<GameSave["blades"]> = (s.blades ??= {});
  if (won && champ === enemy) league.beatenLeader = enemy.name;
  if (league.invite === enemy.id) {
    delete league.invite;
    league.duelDay = s.worldDay;
  }
  if (first(s) === h) league.crowned ??= s.worldDay;
  return (
    "Дуэльный рейтинг " +
    (delta > 0 ? "+" : "") +
    delta +
    " · " +
    points(h) +
    " очк. · " +
    (first(s) === h ? "Первый клинок" : title(points(h))) +
    "."
  );
}
export function seasonClose(s: GameSave) {
  const season = s.worldSeason;
  if (!season || season.endsDay !== s.worldDay) return;
  const champ = first(s);
  if (!champ) return;
  const history = ((s.blades ??= {}).seasons ??= []);
  if (history[0]?.number === season.number) return;
  history.unshift({
    number: season.number,
    name: champ.name,
    id: champ.id,
    classId: champ.classId,
    score: points(champ),
  });
  history.length = Math.min(12, history.length);
}
// Two quick, replay-free pairings using a separate seed. No loot, XP or arena points.
export function leagueDay(s: GameSave) {
  const list = s.enemies.filter(active);
  if (list.length < 2) return;
  const rng = new SeededRandom(
    "fencing:" + s.tournamentRuleSeed + ":" + s.worldDay,
  );
  const used = new Set<string>();
  for (let i = 0; i < 2; i++) {
    const a =
      i === 0 && s.worldDay % 4 === 0
        ? list.reduce((best, f) => (rankOrder(f, best) < 0 ? f : best))
        : list[rng.int(0, list.length - 1)];
    if (
      used.has(a.id) ||
      a.blade?.recent[a.blade.recent.length - 1]?.day === s.worldDay
    )
      continue;
    const b = list
      .filter(
        (f) =>
          f !== a &&
          !used.has(f.id) &&
          f.blade?.recent[f.blade.recent.length - 1]?.day !== s.worldDay &&
          !a.blade?.recent.some((t) => t.id === f.id && s.worldDay - t.day < 4),
      )
      .reduce<EnemyProfile | undefined>(
        (best, f) =>
          !best ||
          Math.abs(points(f) - points(a)) < Math.abs(points(best) - points(a))
            ? f
            : best,
        undefined,
      );
    if (!b) continue;
    used.add(a.id);
    used.add(b.id);
    const snap = (f: EnemyProfile) =>
      combatantSnapshot({ ...f, arts: [specialty(f)] });
    const bout = new BattleSession(snap(a), snap(b), {
      randomSource: rng,
      recordTurns: false,
    });
    const win = bout.runToWinner() === a.id;
    scoreBout(win ? a : b, win ? b : a, s.worldDay);
  }
  const champ = first(s);
  if (!champ) return;
  const league: NonNullable<GameSave["blades"]> = (s.blades ??= {});
  if (league.champion !== champ.id) {
    league.champion = champ.id;
    league.championSince = s.worldDay;
    delete league.invite;
    if (champ === s.hero) league.crowned ??= s.worldDay;
  }
  const duelChampion = champ === s.hero;
  const peer = duelChampion
    ? list.find((f) => f.id === s.eliteLeagueMemberIds[0])
    : s.eliteLeagueMemberIds[0] === "hero"
      ? champ
      : undefined;
  if (league.invite && peer?.id !== league.invite) delete league.invite;
  if (peer && !league.duelDay && !league.invite) league.invite = peer.id;
}
