import type { CSSProperties, ReactNode } from "react";
import type { HeroClass } from "../../../../gameplay/core/WorldTypes";
import { Scenery } from "./Courtyard";
import { Portrait } from "./Emblem";
import "./arena.css";

export interface SceneAction {
  turn: number;
  from: "left" | "right";
  damage: number;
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
}: {
  left: HeroClass;
  right: HeroClass;
  actor?: ReactNode;
  opponent?: ReactNode;
  action?: SceneAction;
  speed: number;
}) {
  return (
    <div
      className="arena-scene courtyard"
      aria-hidden="true"
      style={{ "--beat": Math.min(speed, 760) + "ms" } as CSSProperties}
    >
      <Scenery place="arena" />
      {(["left", "right"] as const).map((side) => {
        const id = side === "left" ? left : right;
        const acts = action?.from === side;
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
          <div key={side} className={"arena-side " + side}>
            <div
              className={
                "arena-actor " + kind + (action?.critical ? " critical" : "")
              }
              key={action?.turn ?? 0}
            >
              <div className="arena-motion">
                <div className="arena-model">
                  {(side === "left" ? actor : opponent) ?? (
                    <Portrait id={id} full miniature />
                  )}
                </div>
                {kind === "strike" && (
                  <svg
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
                <i className="arena-bolt" />
              )}
              {hurt && (
                <svg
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
              {acts && Boolean(action.healing) && <i className="arena-cure" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
