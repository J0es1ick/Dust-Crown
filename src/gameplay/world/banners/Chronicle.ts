import type { GameSave } from "../../core/WorldTypes";
import type { FactionId } from "../FactionEconomy";

export const fronts = [
  "capital",
  "masks",
  "missing",
  "school",
  "favor",
] as const;
export type Front = (typeof fronts)[number];
export const sides: FactionId[] = ["wardens", "free-company", "red-ledger"];
export const calendar = {
  capital: { title: "Война трёх знамён", from: 0, to: 23 },
  masks: { title: "Чёрный турнир", from: 4, to: 18 },
  missing: { title: "Исчезновение чемпионов", from: 7, to: 32 },
  school: { title: "Последний ученик", from: 11, to: 37 },
  favor: { title: "Слово товарища", from: 0, to: 14 },
};
export const interval = 56;
export const masks = [
  "Ворон",
  "Зола",
  "Медяк",
  "Филин",
  "Шип",
  "Туман",
  "Шакал",
  "Лис",
];
export type Decision = "oath" | "alliance" | "betray";
export interface Page {
  day: number;
  front: Front;
  text: string;
  ending?: boolean;
}
export interface Banners {
  start: number;
  through: number;
  number: number;
  journal: Page[];
  endings: Partial<Record<Front, string>>;
  victories: number;
  war: {
    score: Record<FactionId, number>;
    side?: FactionId;
    envoy?: string;
    mercenaries: string[];
    hired?: string;
    deed?: boolean;
    decision?: Decision;
    partner?: FactionId;
    winner?: FactionId;
    lastBattle?: number;
  };
  favor: { friend: string; accepted?: boolean; done?: boolean };
  cup: {
    entrants: string[];
    alive: string[];
    known?: string;
    joined?: boolean;
    exposed?: boolean;
    round: number;
  };
  search: { ids: string[]; tip?: boolean; seal?: boolean; route?: boolean };
  hall?: {
    id: string;
    rival: string;
    pupil: string;
    defended?: number;
    support?: "fund" | "teach";
  };
}
export function favorObjective(b: Banners) {
  return (["duel", "dungeon", "tournament"] as const)[(b.number - 1) % 3];
}
export function deadline(b: Banners, k: Front) {
  const limit = b.start + calendar[k].to;
  return k === "school" && b.hall?.defended !== undefined
    ? b.hall.defended + 3
    : limit;
}
export function ready(s: GameSave) {
  return s.hero.highestArena >= 2 && s.hero.arenaWins.some((n) => n > 0);
}
export function open(s: GameSave, front: Front) {
  const b = s.banners,
    range = calendar[front];
  return (
    !!b &&
    !b.endings[front] &&
    s.worldDay >= b.start + range.from &&
    s.worldDay <= deadline(b, front)
  );
}
export function enoughTime(s: GameSave) {
  const b = s.banners;
  return !!b && deadline(b, "masks") - s.worldDay >= 2 - b.cup.round;
}
const phases = {
  muster: "Сбор ополчения",
  siege: "Осада",
  assault: "Штурм",
  peace: "Перемирие",
};
export function warStage(s: GameSave) {
  if (!s.banners || !open(s, "capital")) return "peace";
  const day = s.worldDay - s.banners.start;
  return day < 7 ? "muster" : day < 16 ? "siege" : "assault";
}
export function phase(s: GameSave) {
  return phases[warStage(s)];
}

export function validChronicle(value: unknown, day: unknown): value is Banners {
  if (!value || typeof value !== "object" || typeof day !== "number")
    return false;
  const b = value as Banners;
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0;
  const id = (v: unknown) => typeof v === "string" && v.length > 0;
  const ids = (v: string[], max: number) =>
    Array.isArray(v) &&
    v.length <= max &&
    v.every(id) &&
    new Set(v).size === v.length;
  const flags = (...v: unknown[]) =>
    v.every((f) => f === undefined || typeof f === "boolean");
  const { war, cup, hall, favor, search } = b;
  return !!(
    nat(b.start) &&
    nat(b.through) &&
    b.start <= b.through &&
    b.through <= day &&
    b.through < b.start + interval &&
    nat(b.number) &&
    b.number > 0 &&
    nat(b.victories) &&
    Array.isArray(b.journal) &&
    b.journal.length <= 80 &&
    b.journal.every(
      (p) =>
        p &&
        fronts.includes(p.front) &&
        nat(p.day) &&
        id(p.text) &&
        flags(p.ending),
    ) &&
    b.endings &&
    typeof b.endings === "object" &&
    fronts.every((k) => b.endings[k] === undefined || id(b.endings[k])) &&
    war &&
    ids(war.mercenaries, 3) &&
    (war.hired === undefined || war.mercenaries.includes(war.hired)) &&
    (war.envoy === undefined || id(war.envoy)) &&
    (!war.side || (war.partner && war.side !== war.partner)) &&
    (!war.decision || (war.side && war.deed)) &&
    sides.every((k) => nat(war.score?.[k])) &&
    [war.side, war.partner, war.winner].every(
      (k) => k === undefined || sides.includes(k),
    ) &&
    (war.decision === undefined ||
      ["oath", "alliance", "betray"].includes(war.decision)) &&
    (war.lastBattle === undefined || nat(war.lastBattle)) &&
    favor &&
    typeof favor.friend === "string" &&
    search &&
    ids(search.ids, 3) &&
    cup &&
    ids(cup.entrants, 8) &&
    ids(cup.alive, 8) &&
    cup.alive.every((k) => cup.entrants.includes(k)) &&
    nat(cup.round) &&
    cup.round <= 3 &&
    (cup.known === undefined || cup.entrants.includes(cup.known)) &&
    (b.endings.masks ||
      b.through - b.start < calendar.masks.from ||
      (cup.entrants.length === 8 &&
        cup.alive.length === [8, 3, 1][cup.round] &&
        !!cup.joined === cup.round > 0)) &&
    (b.endings.school || b.through - b.start < calendar.school.from || hall) &&
    flags(
      war.deed,
      favor.accepted,
      favor.done,
      search.tip,
      search.seal,
      search.route,
      cup.joined,
      cup.exposed,
    ) &&
    (hall === undefined ||
      (hall &&
        id(hall.id) &&
        id(hall.rival) &&
        id(hall.pupil) &&
        (hall.defended === undefined || nat(hall.defended)) &&
        (hall.support === undefined ||
          ["fund", "teach"].includes(hall.support))))
  );
}
