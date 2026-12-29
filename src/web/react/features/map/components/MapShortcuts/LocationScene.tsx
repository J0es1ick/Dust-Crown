import type { PlaceId } from "./places";
import "./realm.css";

export const backgrounds = {
  "duels-section": "yard",
  "tournaments-section": "arena",
  "daily-actions-section": "training",
  "dungeons-section": "caves",
  "bosses-section": "ruins",
  "endgame-section": "palace",
  chronicle: "hall",
  fighters: "academy",
  forge: "forge",
  shop: "shop",
  contracts: "guild",
  legacy: "shrine",
} as const satisfies Record<PlaceId, string>;

export function isOutdoor(place: PlaceId) {
  return ![
    "contracts",
    "fighters",
    "shop",
    "legacy",
    "forge",
    "duels-section",
  ].includes(place);
}
