import { useEffect, useState } from "react";
import type { makeProjection } from "./Projection";

export type Facing = import("../../artwork/CharacterIllustration").Bearing;
export type VisitorAction = "practice" | "laugh" | "angry" | "talk";
export type Direction = Facing | "combat";
type Projectors = ReturnType<typeof makeProjection>;
let loaded: Projectors | undefined;
let pending: Promise<Projectors> | undefined;

function load() {
  return (pending ??= import("./Projection").then(
    ({ makeProjection }) => (loaded = makeProjection()),
  ));
}

export function useProjection(direction: Direction) {
  const [views, setViews] = useState(loaded);
  useEffect(() => {
    if (views || direction === "front") return;
    let live = true;
    load().then(
      (result) => {
        if (live) setViews(result);
      },
      () => {
        pending = undefined;
      },
    );
    return () => {
      live = false;
    };
  }, [direction, views]);
  return views?.[direction];
}
