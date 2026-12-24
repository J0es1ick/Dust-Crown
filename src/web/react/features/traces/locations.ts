import type { Trace, Opinion } from "../../../../gameplay/progression/Traces";
import type { PlaceId } from "../map/components/MapShortcuts/places";

export const tracePlaces: Record<Trace, PlaceId> = {
  roster: "tournaments-section",
  mail: "dungeons-section",
  brand: "forge",
  wardens: "contracts",
  "free-company": "contracts",
  "red-ledger": "contracts",
  verdict: "contracts",
  master: "fighters",
  trust: "fighters",
  portrait: "dungeons-section",
  engraving: "legacy",
  iona: "shop",
  "iron-widow": "bosses-section",
  "red-abbot": "bosses-section",
  clockmaker: "bosses-section",
  "nameless-duke": "bosses-section",
  register: "chronicle",
  scribe: "chronicle",
  door: "chronicle",
  finale: "endgame-section",
  elite: "endgame-section",
};
export const opinions: Record<Opinion, string> = {
  wardens: "За мир",
  "free-company": "За свободный мост",
  "red-ledger": "За правду",
  none: "Промолчать",
};
