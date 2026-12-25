import { arts } from "./Arts";
import { forms, support } from "./Pact";
import { challenges, fates } from "./Masters";
import { DUEL_BOSSES } from "../../catalogs/WorldCatalog";
type Fields = Record<string, unknown>;
function object(v: unknown): v is Fields {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
function str(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}
function int(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
}
function key(values: object, v: unknown) {
  return str(v) && Object.prototype.hasOwnProperty.call(values, v);
}
function boss(v: unknown) {
  return DUEL_BOSSES.some((b) => b.id === v);
}
function validFighter(f: unknown) {
  if (!object(f)) return true;
  const row = f.blade;
  if (
    row !== undefined &&
    (!object(row) ||
      ![row.score, row.wins, row.losses, row.peak, row.streak].every(int) ||
      Number(row.peak) < Number(row.score) ||
      (row.lastLoss !== undefined && !int(row.lastLoss)) ||
      !Array.isArray(row.recent) ||
      row.recent.length > 10 ||
      row.recent.some((t) => !object(t) || !str(t.id) || !int(t.day)))
  )
    return false;
  for (const v of [f.arts, f.mastery])
    if (
      v !== undefined &&
      (!Array.isArray(v) ||
        v.some((a) => !key(arts, a)) ||
        new Set(v).size !== v.length)
    )
      return false;
  return (
    (!Array.isArray(f.arts) || f.arts.length <= 2) &&
    (f.firstBlood === undefined || typeof f.firstBlood === "boolean")
  );
}
export function validBlades(s: Fields) {
  const l = s.blades,
    h = s.hero,
    p = s.pendingBattle;
  if (
    !validFighter(h) ||
    (Array.isArray(s.enemies) && !s.enemies.every(validFighter))
  )
    return false;
  if (
    object(h) &&
    Array.isArray(h.arts) &&
    h.arts.some((a) => !Array.isArray(h.mastery) || !h.mastery.includes(a))
  )
    return false;
  if (l !== undefined) {
    if (
      !object(l) ||
      [l.champion, l.invite, l.met, l.beatenLeader].some(
        (k) => k !== undefined && !str(k),
      ) ||
      [l.qualifyingWins, l.championSince, l.crowned, l.duelDay].some(
        (k) => k !== undefined && !int(k),
      )
    )
      return false;
    if (
      l.death !== undefined &&
      (!object(l.death) || !str(l.death.killer) || !int(l.death.day) || !!p)
    )
      return false;
    if (
      l.clues !== undefined &&
      (!Array.isArray(l.clues) ||
        l.clues.some(
          (k) => !challenges.some((q) => q.steps.some((step) => step[2] === k)),
        ))
    )
      return false;
    if (
      l.fates !== undefined &&
      (!object(l.fates) ||
        Object.entries(l.fates).some(([k, v]) => !boss(k) || !key(fates, v)))
    )
      return false;
    if (
      l.awaiting !== undefined &&
      (!boss(l.awaiting) ||
        !Array.isArray(s.defeatedBosses) ||
        !s.defeatedBosses.includes(l.awaiting) ||
        (object(l.fates) && l.fates[String(l.awaiting)]) ||
        !!p)
    )
      return false;
    if (
      l.seasons !== undefined &&
      (!Array.isArray(l.seasons) ||
        l.seasons.length > 12 ||
        l.seasons.some(
          (t) =>
            !object(t) ||
            !int(t.number) ||
            !int(t.score) ||
            !str(t.id) ||
            !str(t.name) ||
            !str(t.classId),
        ))
    )
      return false;
  }
  if (!object(p)) return true;
  if (
    object(p.session) &&
    ![
      p.session.hero,
      p.session.heroBefore,
      p.session.enemy,
      p.session.enemyBefore,
    ].every(validFighter)
  )
    return false;
  const deal = p.pact;
  if (
    object(p.session) &&
    object(p.session.hero) &&
    (p.session.hero.firstBlood === true) !==
      (object(deal) && deal.form === "blood")
  )
    return false;
  if (deal === undefined) return true;
  if (
    !object(deal) ||
    p.kind !== "duel" ||
    p.clash ||
    !key(forms, deal.form) ||
    deal.form === "friendly" ||
    (deal.form !== "stake" &&
      [deal.mine, deal.theirs, deal.gold].some((x) => x !== undefined)) ||
    (deal.forfeit !== undefined && typeof deal.forfeit !== "boolean") ||
    !!deal.second !== !!deal.assist ||
    !!deal.otherSecond !== !!deal.otherAssist ||
    !int(deal.wins) ||
    deal.wins > 1 ||
    !int(deal.losses) ||
    deal.losses > 1 ||
    (deal.form !== "series" && deal.wins + deal.losses > 0) ||
    [deal.assist, deal.otherAssist].some(
      (a) => a !== undefined && !key(support, a),
    ) ||
    [deal.second, deal.otherSecond, deal.theirs, deal.mine].some(
      (id) => id !== undefined && !str(id),
    )
  )
    return false;
  if (!Array.isArray(s.enemies) || !object(h)) return false;
  const f = s.enemies.find((f) => object(f) && f.id === p.enemyId);
  if (
    !object(f) ||
    !f.alive || f.missing ||
    f.retiredDay !== undefined ||
    (object(p.context) &&
      (p.context.practice || p.context.contestArenaId || p.context.warrant))
  )
    return false;
  if (deal.form === "mortal") return deal.confirm === true;
  if (deal.form !== "stake") return true;
  return (
    deal.confirm === true &&
    int(deal.gold) &&
    int(h.gold) &&
    deal.gold <= h.gold &&
    (deal.mine === undefined ||
      (Array.isArray(h.inventory) &&
        h.inventory.some((i) => object(i) && i.id === deal.mine))) &&
    (deal.theirs === undefined ||
      (Array.isArray(f.equipment) &&
        f.equipment.some((i) => object(i) && i.id === deal.theirs)))
  );
}
