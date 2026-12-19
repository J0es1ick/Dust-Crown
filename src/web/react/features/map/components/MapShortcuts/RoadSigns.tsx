import { useGame } from "../../../../app/state/GameContext";
import { places, isLocal, lockedReason, type PlaceId } from "./places";
import "./roads.css";

const training = "daily-actions-section";
const tournaments = "tournaments-section";
const duels = "duels-section";
const roads: Record<PlaceId, [PlaceId, PlaceId]> = {
  [duels]: [training, tournaments],
  [tournaments]: [training, "endgame-section"],
  "endgame-section": [training, tournaments],
  [training]: [duels, tournaments],
  "bosses-section": [training, "dungeons-section"],
  "dungeons-section": ["shop", "contracts"],
  shop: ["dungeons-section", "forge"],
  forge: ["shop", "legacy"],
  legacy: ["forge", "fighters"],
  fighters: ["legacy", "chronicle"],
  chronicle: ["fighters", "contracts"],
  contracts: ["chronicle", "dungeons-section"],
};

export function RoadSigns({ place }: { place: PlaceId }) {
  const { game, navigate } = useGame();
  const targets = [
    ...new Set<PlaceId>([...roads[place], duels, tournaments, training]),
  ]
    .filter((id) => id !== place && !lockedReason(game, id))
    .slice(0, 2);
  return (
    <nav className="road-signs" aria-label="Соседние локации">
      {targets.map((target) => (
        <button
          type="button"
          className="road-arrow"
          key={target}
          aria-label={"Перейти · " + places[target]}
          onClick={() =>
            isLocal(target)
              ? navigate("map", target, true)
              : navigate(target, undefined, true)
          }
        >
          <svg
            aria-hidden="true"
            viewBox="0 5 80 26"
            shapeRendering="crispEdges"
          >
            <path
              fill="#181524"
              d="M0 17h3v-3h4v-3h4V8h4V6h64v24H15v-2h-4v-3H7v-3H3v-2H0z"
            />
            <path
              fill="#64352c"
              d="M4 17h3v-2h4v-3h4V8h62v19H15v-2h-4v-3H7v-2H4z"
            />
            <path fill="#96512f" d="M8 16h6v-4h3V9h59v15H16v-3h-5v-2H8z" />
            <path
              fill="#e69f4c"
              d="M16 8h61v2H16zm-4 3h4v2h-4zm4 13h59v1H16z"
            />
            <path
              fill="#ffda80"
              d="M7 17h3v-2h3v-2h3v3h5v3h-5v3h-3v-2h-3v-1H7zm64-5h2v2h-2zm0 9h2v2h-2z"
            />
          </svg>
          <span>{places[target]}</span>
        </button>
      ))}
    </nav>
  );
}
