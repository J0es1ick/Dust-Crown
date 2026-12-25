import { useGame } from "../../app/state/GameContext";
import { Standard } from "../../shared/ui/Standards";
import { open, type Front } from "../../../../gameplay/world/banners/Chronicle";
import { sideOf } from "../../../../gameplay/world/banners/Campaign";
import type { PlaceId } from "../map/components/MapShortcuts/places";
import "./frontier.css";

function Encampment({ fire }: { fire: boolean }) {
  return (
    <svg viewBox="0 0 64 34" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 30h62v2H1z" fill="#313231" opacity=".6" />
      <path d="M5 30V19H2v-3h4v-3h3V9h9v5h5v5h-3v11z" fill="#553743" />
      <path d="M7 29V19h10v10zm3-14v-3h5v3z" fill="#ac745b" />
      {fire && (
        <g className="camp-flame">
          <path d="M5 18V9h3v3h2V5h2V1h2v7h2v4h2v-2h1v8z" fill="#e15334" />
          <path d="M8 18v-3h3v-4h3v3h2v4z" fill="#ffce6d" />
        </g>
      )}
      <path d="M18 29v-3h3v-4h3v-4h3v-4h15v3h3v5h3v4h3v4z" fill="#402e37" />
      <path d="M20 28v-1h3v-4h3v-5h2v-3h13v3h3v5h2v4h2v1z" fill="#c38f66" />
      <path d="M19 28h3v-4h3v-5h3v-4h2v5h3v4h3v4h-5v-2h-4v2z" fill="#f3d9a0" />
      <path d="M26 30v-4h2v-4h2v4h2v4zM30 15V2h2v13z" fill="#4a3041" />
      <path d="M32 2h13v2h-4v3h3v1H32z" fill="#b13b35" />
      <g className="camp-patrol">
        {[0, 7].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path d="M49 32v-8h1v-5h5v5h1v8h-3v-2h-1v2z" fill="#262438" />
            <path d="M50 20h5v2h-5zM52 25h3v4h-3z" fill="#adc2c0" />
            <path d="M48 23h3v6h-3z" fill="#bf584a" />
            <path d="M54 23h1v1h-1zM56 17h1v13h-1z" fill="#e9be78" />
          </g>
        ))}
      </g>
    </svg>
  );
}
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
  const fire = war && s.worldDay - b.start >= 7;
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
      {!place && war && (
        <div className="hill-watch" aria-hidden="true">
          <Encampment fire={false} />
        </div>
      )}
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
        title="Век знамён"
        onClick={(e) => {
          e.stopPropagation();
          openDialog({ kind: "banners", front: title });
        }}
      >
        {!place && war && <Encampment fire={fire} />}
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
            : "Век знамён"}
        </span>
      </button>
    </>
  );
}
