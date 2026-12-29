import { useGame } from "../../app/state/GameContext";
import { Standard } from "../../shared/ui/Standards";
import {
  open,
  phase,
  warStage,
  type Front,
} from "../../../../gameplay/world/banners/Chronicle";
import { sideOf } from "../../../../gameplay/world/banners/Campaign";
import type { PlaceId } from "../map/components/MapShortcuts/places";
import "./frontier.css";

const links: Partial<Record<PlaceId, Front>> = {
  chronicle: "capital",
  contracts: "favor",
  fighters: "school",
  "dungeons-section": "missing",
  "duels-section": "masks",
  "tournaments-section": "capital",
  shop: "capital",
};
export function Frontier({ place }: { place?: PlaceId }) {
  const { game, openDialog } = useGame();
  const s = game.save,
    b = s.banners;
  if (!b) return null;
  const front = place && links[place];
  const war = open(s, "capital");
  const stage = warStage(s);
  const fire = stage === "siege" || stage === "assault";
  if (place === "shop" && !fire) return null;
  if (
    place &&
    (!front ||
      (!open(s, front) && !(place === "contracts" && open(s, "missing"))))
  )
    return null;
  const title = place === "contracts" && !open(s, "favor") ? "missing" : front;
  return (
    <>
      {place === "shop" && fire && (
        <span className="supply-cargo" aria-hidden="true">
          <svg viewBox="0 0 64 34" shapeRendering="crispEdges">
            <path
              fill="#291d2e"
              d="M1 30h62v3H1zm6-13h4v11H7zm29-7h4v18h-4zM4 13h40v15H4z"
            />
            <path fill="#945139" d="M6 15h36v11H6z" />
            <path fill="#d58646" d="M6 15h36v2H6zm2 7h30v2H8z" />
            {[12, 22, 32].map((x) => (
              <g key={x} transform={"translate(" + x + " 0)"}>
                <path
                  fill="#312036"
                  d="M0 5h2V3h2v2h1v12h3v3H4v7H1v-7h-4v-3h3z"
                />
                <path fill="#dce8dc" d="M1 6h1V4h1v14H1z" />
                <path fill="#d8a456" d="M-2 18h9v1h-9zm4 6h1v2H2z" />
              </g>
            ))}
            <path fill="#362333" d="M40 11h20v14h-3v3h-4v3h-6v-3h-4v-3h-3z" />
            <path fill="#ebb266" d="M42 13h16v11h-3v2h-3v3h-4v-3h-3v-2h-3z" />
            <path fill="#96413c" d="M43 14h14v9h-3v2h-3v2h-2v-2h-3v-2h-3z" />
            <path fill="#ffeeaa" d="M49 15h2v3h3v2h-3v4h-2v-4h-3v-2h3z" />
          </svg>
        </span>
      )}
      <button
        className={place ? "standard-stop" : "camp-post"}
        aria-label="Век знамён"
        title={war ? phase(s) : "Век знамён"}
        onClick={(e) => {
          e.stopPropagation();
          openDialog({ kind: "banners", front: title });
        }}
      >
        <span>
          <Standard id={b.war.winner ?? sideOf(b) ?? "crown"} />
          {place
            ? {
                capital:
                  place === "shop" ? "Обоз" : fire ? "Осада" : "Сбор войск",
                missing: "Розыск",
                favor: "Письмо",
                school: "Вызов",
                masks: "Маски",
              }[title!]
            : war
              ? stage === "muster"
                ? "Сбор войск"
                : phase(s)
              : "Век знамён"}
        </span>
      </button>
    </>
  );
}
