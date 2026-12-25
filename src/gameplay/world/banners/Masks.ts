import type { GameSave } from "../../core/WorldTypes";
import { SeededRandom } from "../../core/RandomSource";
import { active } from "../Community";
import { heroMoment } from "../FighterStories";
import { fighter, note, type Notice } from "./Journal";
import { masks } from "./Chronicle";

export function drawMasks(s: GameSave, rng: SeededRandom, notify: Notice) {
  const c = s.banners!.cup;
  const pool = rng.shuffle(
    s.enemies.filter((f) => active(f) && f.arenaIndex <= s.hero.highestArena),
  );
  const known =
    pool.find((f) => f.relationships?.hero || s.hero.rivalries[f.id]) ??
    fighter(s, s.banners!.favor.friend);
  const close = pool
    .filter((f) => f !== known)
    .sort(
      (a, b) =>
        Math.abs(a.level - s.hero.level) - Math.abs(b.level - s.hero.level),
    );
  c.entrants = [...(known ? [known] : []), ...close]
    .slice(0, 8)
    .map((f) => f.id);
  if (c.entrants.length !== 8)
    return note(s, "masks", "Судья не собрал восьмерых.", notify, true);
  c.known = known?.id;
  c.alive = [...c.entrants];
  note(
    s,
    "masks",
    "Восемь масок у чёрного входа. Приз — " +
      (s.banners!.victories
        ? "10 реликтовой пыли."
        : "древняя реликвия «Зуб ночи»."),
    notify,
  );
}
export function maskName(s: GameSave, id: string) {
  return "Маска «" + masks[s.banners!.cup.entrants.indexOf(id)] + "»";
}
export function poison(s: GameSave, id: string) {
  const c = s.banners!.cup;
  return id === c.known ? !c.exposed : c.entrants.indexOf(id) % 3 === 0;
}
export function maskOpponent(s: GameSave) {
  const c = s.banners!.cup;
  return fighter(s, c.alive[0]);
}
// Replace a fallen entrant before the bell. The original slot keeps its alias.
export function substitutes(s: GameSave) {
  const c = s.banners!.cup;
  for (const id of [...c.alive]) {
    if (fighter(s, id)) continue;
    const sub = s.enemies.find(
      (f) =>
        active(f) &&
        !c.entrants.includes(f.id) &&
        f.arenaIndex <= s.hero.highestArena,
    );
    if (!sub) continue;
    if (id === c.known) c.known = undefined;
    c.entrants[c.entrants.indexOf(id)] = sub.id;
    c.alive[c.alive.indexOf(id)] = sub.id;
  }
}
function nextPairs(s: GameSave, ids: string[]) {
  const c = s.banners!.cup;
  const rng = new SeededRandom(
    [s.tournamentRuleSeed, s.banners!.number, c.round, "masks"].join(":"),
  );
  const score = (id: string) => {
    const f = fighter(s, id);
    return f
      ? (f.level + Math.sqrt(Math.max(f.rating, 1))) *
          (poison(s, id) ? 1.15 : 1) *
          rng.int(80, 125)
      : 0;
  };
  const winners: string[] = [];
  for (let i = 0; i < ids.length; i += 2) {
    const a = ids[i],
      b = ids[i + 1];
    winners.push(!b || score(a) >= score(b) ? a : b);
  }
  c.round++;
  return winners;
}
export function finishCup(s: GameSave, notify: Notice) {
  const c = s.banners!.cup;
  // If the hero falls or withdraws, the opponent advances from their pair.
  if (c.joined && c.alive.length % 2 === 1 && c.round < 3) {
    c.alive = [c.alive[0], ...nextPairs(s, c.alive.slice(1))];
  }
  while (c.alive.length > 1) c.alive = nextPairs(s, c.alive);
  const champion = fighter(s, c.alive[0]);
  if (champion) {
    champion.gold = (champion.gold ?? 0) + champion.level * 20;
    champion.history.push("День " + s.worldDay + " · Победа в Чёрном турнире.");
    champion.history = champion.history.slice(-50);
  }
  note(
    s,
    "masks",
    "Победитель снял маску. " +
      (champion?.name ?? "Незнакомец") +
      " уходит с кошелём. Реликвия осталась у судьи.",
    notify,
    true,
  );
}
export function resolveMask(
  s: GameSave,
  won: boolean,
  notify: Notice,
  relic: () => void,
) {
  const b = s.banners!,
    c = b.cup;
  const opponent = maskOpponent(s)!;
  const name = maskName(s, opponent.id);
  if (!c.joined) {
    c.joined = true;
    c.alive.pop(); // The hero takes the eighth seed.
  }
  heroMoment(
    s,
    opponent,
    c.exposed && opponent.id === c.known ? "challenge" : "practice",
  );
  if (!won) {
    note(s, "masks", name + " выбивает вас из сетки.", notify);
    finishCup(s, notify);
    return;
  }
  c.alive = nextPairs(s, c.alive.slice(1));
  if (!c.alive.length) {
    if (!b.victories) relic();
    else s.hero.relicDust += 10;
    b.victories++;
    note(
      s,
      "masks",
      "Три победы! " +
        (b.victories === 1
          ? "«Зуб ночи» теперь принадлежит вам."
          : "Судья передал вам 10 реликтовой пыли."),
      notify,
      true,
    );
  } else
    note(
      s,
      "masks",
      name +
        " снимает маску. Это " +
        opponent.name +
        ". Впереди " +
        maskName(s, c.alive[0]) +
        ".",
      notify,
    );
}
