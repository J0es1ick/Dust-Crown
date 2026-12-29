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
        <span className="frontier-label">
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
      </span>
    </button>
  );
}
