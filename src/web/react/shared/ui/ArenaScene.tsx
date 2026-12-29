import {
  memo,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { playExchange } from "./DuelMotion";
import type { HeroClass } from "../../../../gameplay/core/WorldTypes";
import { Scenery } from "./Courtyard";
import { classOutfit } from "../../features/equipment/artwork/CharacterIllustration";
import { heroFigure } from "../../features/equipment/artwork/HeroFigure";
import { useProjection } from "../../features/equipment/components/Artwork/useProjection";
import "./arena.css";

const ArenaPortrait = memo(function ArenaPortrait({ id }: { id: HeroClass }) {
  const project = useProjection("combat");
  const { slots, appearance } = classOutfit(id);
  const art = heroFigure(
    id,
    slots,
    appearance,
    "arena",
    undefined,
    [],
    project?.(id, slots, appearance, []),
  );
  return (
    <span
      className="class-art full-body"
      dangerouslySetInnerHTML={{ __html: art }}
    />
  );
});
export interface SceneAction {
  turn: number;
  from: "left" | "right";
  damage: number;
  skillId?: string;
  healing?: number;
  critical?: boolean;
}

export function ArenaScene({
  left,
  right,
  actor,
  opponent,
  action,
  speed,
  ending,
  banners,
  speech,
  opponentRemark,
  outdoors=true,
  backdrop,
  place = "arena",
}: {
  left: HeroClass;
  right: HeroClass;
  actor?: ReactNode;
  opponent?: ReactNode;
  action?: SceneAction;
  speed: number;
  ending?: "victory" | "defeat" | "death" | "coronation";
  banners?: ReactNode;
  speech?: ReactNode;
  opponentRemark?: ReactNode;
  outdoors?:boolean;
  backdrop?: ReactNode;
  place?:
    | "arena"
    | "yard"
    | "caves"
    | "palace"
    | "ruins"
    | "training"
    | "guild"
    | "hall";
}) {
  const scene = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (scene.current && action && !ending)
      return playExchange(scene.current, action, { left, right }, speed);
  }, [left, right, action?.turn, action?.from, ending]);
  return (
    <div
      ref={scene}
      className="arena-scene courtyard"
      data-ending={ending}
      aria-hidden="true"
      style={{ "--beat": Math.min(speed, 880) + "ms" } as CSSProperties}
    >
      {backdrop ?? <Scenery place={place} />}
      {outdoors&&<div aria-hidden="true" className="rainfall"/>}
      {banners}
      {speech}
      {(["left", "right"] as const).map((side) => {
        const id = side === "left" ? left : right;
        const won = (side === "left") === (ending !== "defeat");
        const pose = !ending
          ? undefined
          : won
            ? "winner"
            : ending === "death"
              ? "fallen"
              : "kneeling";
        const acts = action?.from === side;
        const skill = acts ? action.skillId : undefined;
        const volley =
          skill === "split-arrow" ||
          skill === "arrow-rain" ||
          skill === "relic-ghost-volley" ||
          skill === "crossfire" ||
          skill === "full-cylinder";
        const hurt = action && !acts && action.damage > 0;
        const kind = acts
          ? action.damage > 0
            ? id === "Wizard"
              ? "spell"
              : id === "Archer" || id === "Gunsmith"
                ? "shot"
                : "strike"
            : action.healing
              ? "heal"
              : "prepare"
          : hurt
            ? "hit"
            : "idle";
        return (
          <div
            key={side}
            className={"arena-side " + side}
            data-class={id}
            data-skill={skill}
          >
            <div
              className={
                "arena-actor " + kind + (action?.critical ? " critical" : "")
              }
              data-turn={action?.turn}
              data-pose={pose}
            >
              {pose === "winner" && <i className="victory-sparks" />}
              {pose === "fallen" && <i className="last-flame" />}
              {pose === "winner" && ending === "coronation" && (
                <svg
                  className="victory-crown"
                  shapeRendering="crispEdges"
                  viewBox="0 0 42 21"
                >
                  <path
                    fill="#482735"
                    d="M10 5h4v2h3V5h2V1h4v4h2v2h3V5h4v6h-2v7H12v-7h-2Z"
                  />
                  <path
                    fill="#ffcd52"
                    d="M11 6h2v2h4v1h1V6h2V2h2v4h2v3h1V8h4V6h2v4h-2v4H13v-4h-2Zm2 9h16v2H13Z"
                  />
                  <path
                    fill="#fff7bc"
                    d="M13 15h15v1H13Zm7-12h2v3h-2Zm-6 7h3v2h-3Zm11 0h3v2h-3Z"
                  />
                  <path fill="#ac3741" d="M20 9h2v1h1v2h-1v1h-2v-1h-1v-2h1Z" />
                  <path
                    fill="#ffda70"
                    d="M0 5h2v2h1v5H1V9H0Zm4 4h2v3H5v2H4Zm-3 4h3v2h2v-2h2v4h2v2H7v-1H5v-2H3v-1H1Z"
                  />
                  <path
                    fill="#ffda70"
                    transform="translate(42) scale(-1 1)"
                    d="M0 5h2v2h1v5H1V9H0Zm4 4h2v3H5v2H4Zm-3 4h3v2h2v-2h2v4h2v2H7v-1H5v-2H3v-1H1Z"
                  />
                </svg>
              )}
              <div className="arena-motion">
                {side === "right" && opponentRemark}
                <div className="arena-model">
                  {(side === "left" ? actor : opponent) ?? (
                    <ArenaPortrait id={id} />
                  )}
                </div>
                {kind === "strike" &&
                  skill !== "shield-bash" &&
                  skill !== "relic-aegis" && (
                    <svg
                      key={action?.turn}
                      className="arena-swing"
                      viewBox="0 0 24 24"
                      shapeRendering="crispEdges"
                    >
                      <path
                        fill="#fff8d6"
                        d="M2 2h7v1h4v2h3v2h2v3h1v5h-2v3h-3v2h-4v1H6v-2h4v-2h3v-2h2v-3h1v-2h-2V7h-3V5H8V4H2Z"
                      />
                    </svg>
                  )}
              </div>
              {(kind === "shot" || kind === "spell") && (
                <i
                  key={action?.turn}
                  className={volley ? "arena-bolt volley" : "arena-bolt"}
                />
              )}
              {(hurt || (acts && Boolean(action.healing))) && (
                <strong key={"impact" + action?.turn} className="arena-damage">
                  {hurt
                    ? `−${action.damage}${action.critical ? "!" : ""}`
                    : `+${action?.healing}`}
                </strong>
              )}
              {hurt && (
                <svg
                  key={action?.turn}
                  className="arena-sparks"
                  viewBox="0 0 25 25"
                  shapeRendering="crispEdges"
                >
                  <path
                    fill={action.critical ? "#ff7249" : "#f5ae47"}
                    d="M10 10 5 3l7 4 2-6 2 7 6-2-4 6 6 3-8 1 1 8-5-6-6 4 2-7-8-1z"
                  />
                  <path
                    fill="#fff6ce"
                    d="m8 10 4 1 2-5 1 6 4 2-5 1-3 4v-5l-6-1z"
                  />
                </svg>
              )}
              {acts && Boolean(action.healing) && (
                <i key={"heal" + action?.turn} className="arena-cure" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
