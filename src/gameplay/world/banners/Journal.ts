import type { GameSave } from "../../core/WorldTypes";
import { FACTIONS } from "../../../catalogs/WorldExpansionCatalog";
import { active } from "../Community";
import { calendar, type Front } from "./Chronicle";

export type Notice = (text: string) => void;
export function note(
  s: GameSave,
  front: Front,
  text: string,
  notify: Notice,
  ending = false,
) {
  const b = s.banners!;
  if (ending) b.endings[front] = text;
  b.journal.unshift({ day: s.worldDay, front, text, ending });
  b.journal.length = Math.min(80, b.journal.length);
  notify(calendar[front].title + " · " + text);
}
export const factionName = (id?: string) =>
  FACTIONS.find((f) => f.id === id)?.name ?? "Без знамени";
export const fighter = (s: GameSave, id?: string) =>
  s.enemies.find((f) => f.id === id && active(f));
