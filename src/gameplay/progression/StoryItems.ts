import type { GameSave } from "../core/WorldTypes";
import type { Trace } from "./Traces";
import type { CrownStep } from "./EternalCrown";

// These records are evidence, never equipment. The current bag follows the
// journal, so loading an older save, rereading or selling gear cannot change it.
export const finds = {
  roster: "writ",
  mail: "plate",
  portrait: "brooch",
  "red-ledger": "copies",
  trust: "rubbing",
  "iron-widow": "rings",
  "red-abbot": "ash",
  clockmaker: "pendulum",
  "nameless-duke": "arms",
  scribe: "key",
  register: "leaf",
  finale: "name",
} as const satisfies Partial<Record<Trace, string>>;
export const proofs = [
  "signature",
  "notches",
  "mould",
  "bronze",
  "pact",
] as const;
export type StoryItem =
  (typeof finds)[keyof typeof finds] | (typeof proofs)[number];
export type Evidence = Partial<Record<StoryItem, number>>;
export const proofFor = (cycle: number) => proofs[Math.min(cycle, 6) - 2];

export function evidence(s: GameSave): Evidence | undefined {
  const items: Evidence = {};
  if (s.legacy.cycle === 1) {
    for (const id of Object.keys(finds) as (keyof typeof finds)[]) {
      const day = s.traces?.read[id];
      if (day) items[finds[id]] = day;
    }
  } else if (s.eternal?.proof)
    items[proofFor(s.legacy.cycle)] = s.eternal.proof;
  return Object.keys(items).length ? items : undefined;
}

export function validEvidence(value: unknown, day: unknown) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    typeof day !== "number"
  )
    return false;
  const ids: string[] = [...Object.values(finds), ...proofs];
  return Object.entries(value).every(
    ([k, n]) => ids.includes(k) && Number.isSafeInteger(n) && n > 0 && n <= day,
  );
}
export function storyBag(s: GameSave) {
  const bag = new Map<
    StoryItem,
    {
      id: StoryItem;
      cycle: number;
      day: number;
      owner: string;
      trace?: Trace;
      step?: CrownStep;
    }
  >();
  function add(
    items: Evidence | undefined,
    cycle: number,
    owner: string,
    live = false,
  ) {
    if (!items) return;
    for (const id of Object.keys(items) as StoryItem[]) {
      const day = items[id];
      if (!day) continue;
      const trace =
        live && cycle === 1
          ? (Object.keys(finds) as (keyof typeof finds)[]).find(
              (k) => finds[k] === id,
            )
          : undefined;
      bag.set(id, {
        id,
        cycle,
        day,
        owner,
        trace,
        step: live && cycle >= 2 ? "proof" : undefined,
      });
    }
  }
  for (const prev of s.legacy.archives)
    add(prev.evidence, prev.cycle, prev.name);
  add(evidence(s), s.legacy.cycle, s.hero.name, true);
  return [...bag.values()].sort((a, b) => b.cycle - a.cycle || b.day - a.day);
}
