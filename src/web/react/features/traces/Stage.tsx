import { memo, useEffect, type ReactNode } from "react";
import { gameAudio } from "../../app/audio/GameAudio";
import { useGame } from "../../app/state/GameContext";
import { Scenery } from "../../shared/ui/Courtyard";
import {
  FighterArt,
  CharacterModel,
} from "../equipment/components/Artwork/Artwork";
import { Dust } from "../onboarding/NightWatch";
import {
  backgrounds,
  isOutdoor,
} from "../map/components/MapShortcuts/LocationScene";
import type { PlaceId } from "../map/components/MapShortcuts/places";
import { CaveBackground } from "../battle/dialogs/DungeonDialog/CaveBackground";
import { Interior } from "../equipment/components/Interior/Interior";
import { Backdrop, Merchant } from "../equipment/components/Interior/Workshop";
import { localBanner } from "../../shared/ui/Standards";
import { Hall } from "./Archive";
import { Archivist } from "./Scribe";
export { Archivist };
import { River } from "./River";
import { EvidenceArt } from "./Evidence";
import type { StoryItem } from "../../../../gameplay/progression/StoryItems";
import "./stage.css";

export function Local({ kind, speaking }: { kind: string; speaking: boolean }) {
  if (kind === "Писарь") return <Archivist speaking={speaking} />;
  if (kind === "Иона")
    return (
      <svg
        className="merchant"
        viewBox="41 14 107 70"
        shapeRendering="crispEdges"
        preserveAspectRatio="xMidYMax meet"
      >
        <Merchant owner="" alone />
      </svg>
    );
  const forge = kind === "Кузнец";
  const inn = kind.includes("таверн") || kind.includes("стойки");
  return (
    <CharacterModel
      className="place-sprite"
      classId={forge ? "Knight" : inn ? "Monk" : "Wizard"}
      items={[]}
      facing="diagonal"
      visitorAction={speaking ? "talk" : undefined}
      appearance={{
        hairStyle: forge ? 1 : inn ? 2 : 3,
        hairColor: forge ? 0 : inn ? 1 : 4,
        beardStyle: forge ? 3 : inn ? 2 : 1,
        faceStyle: forge ? 2 : 1,
      }}
    />
  );
}

function Inn() {
  return (
    <>
      <Interior variant="room" />
      <svg
        className="inn-shelf"
        viewBox="0 0 302 78"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
        shapeRendering="crispEdges"
      >
        {[0, 214].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path fill="#2b1926" d="M0 0h88v72H0z" />
            <path fill="#764236" d="M2 2h84v68H2z" />
            <path fill="#41232b" d="M6 6h76v26H6zm0 32h76v26H6z" />
            <path fill="#edac66" d="M2 2h84v2H2zm0 30h84v2H2zm0 32h84v2H2z" />
            {Array.from({ length: 12 }, (_, i) => (
              <g
                key={i}
                transform={
                  "translate(" +
                  (9 + (i % 6) * 12) +
                  " " +
                  (i < 6 ? 31 : 63) +
                  ") scale(1 " +
                  (0.69 + ((i * 7) % 5) / 10) +
                  ")"
                }
              >
                <path
                  fill={
                    ["#a45439", "#40736a", "#415472", "#a38346", "#6a9066"][
                      i % 5
                    ]
                  }
                  d="M0 0v-13h2v-3h1v-8h3v8h1v3h2V0z"
                />
                <path fill="#ffda94" d="M3-23h3v3H3zM1-12h6v5H1z" />
              </g>
            ))}
          </g>
        ))}
        <path d="M0 72h302v6H0z" fill="#61302a" />
        <path d="M0 71h302v2H0z" fill="#f3b577" />
      </svg>
    </>
  );
}
const Location = memo(function Location({ place }: { place: PlaceId }) {
  const { game } = useGame();
  if (place === "contracts") return <Inn />;
  if (place === "shop" || place === "forge" || place === "legacy")
    return (
      <Backdrop
        conversation
        place={place}
        owner={localBanner(game.save, place) ?? "wardens"}
      />
    );
  if (place === "fighters") return <Interior variant="room" />;
  return <Scenery place={backgrounds[place]} />;
});

export function Stage({
  title,
  chapter,
  place,
  actor,
  talking,
  prop,
  archive,
  river,
  underground,
  background,
  masked,
  beat,
  cue,
  turn,
  expression,
  cutaway,
  children,
}: {
  title: string;
  chapter: string;
  place?: PlaceId;
  actor?: ReactNode;
  talking: boolean;
  prop?: StoryItem;
  archive?: boolean;
  river?: boolean;
  underground?: boolean;
  background?: ReactNode;
  masked?: boolean;
  beat?: number;
  cue?: "bell" | "forge" | "knock";
  turn?: boolean;
  expression?: "laugh" | "angry";
  cutaway?: boolean;
  children?: ReactNode;
}) {
  const { game } = useGame();
  useEffect(() => {
    if (cue === "bell") gameAudio.bell();
    if (cue === "forge") gameAudio.event(cue);
    if (cue === "knock") {
      gameAudio.bell();
      const second = window.setTimeout(() => gameAudio.bell(), 500);
      return () => window.clearTimeout(second);
    }
  }, [cue]);
  const heading = (
    <div className="tale-title">
      <small>{chapter}</small>
      {title}
    </div>
  );
  // Full-frame inserts replace the cast and weather for the duration of the shot.
  if (cutaway)
    return (
      <div className="tale-stage">
        {heading}
        {children}
      </div>
    );
  return (
    <div
      className="tale-stage"
      data-frame={
        beat === undefined
          ? undefined
          : !beat
            ? "wide"
            : turn
              ? "turn"
              : prop && beat === 2
                ? "detail"
                : talking
                  ? "hero"
                  : "guest"
      }
      data-place={place}
      data-shot={river ? "river" : archive ? "archive" : "town"}
    >
      <div className="tale-view" key={river ? "bank" : "site"}>
        {river ? (
          <River />
        ) : (
          (background ??
          (archive ? (
            <Hall foreground={false} />
          ) : underground ? (
            <CaveBackground stage={1} count={1} />
          ) : (
            <Location place={place ?? "daily-actions-section"} />
          )))
        )}
      </div>
      {(river ||
        (!archive &&
          !underground &&
          place &&
          (isOutdoor(place) || place === "duels-section"))) && (
        <div className="rainfall" aria-hidden="true" />
      )}
      <Dust />
      {heading}
      <div className="trace-actors" data-solo={!actor || undefined}>
        <div className="tale-person walker" data-speaking={talking || !actor}>
          <FighterArt
            fighter={game.save.hero}
            view="visitor"
            masked={masked}
            facing={turn ? "right" : "quarterRight"}
            visitorAction={expression ?? (talking ? "talk" : undefined)}
          />
        </div>
        {actor && (
          <div className="tale-person" data-speaking={!talking}>
            {actor}
          </div>
        )}
      </div>
      {prop && (
        <div className="tale-prop" key={prop}>
          <EvidenceArt id={prop} />
        </div>
      )}
      {children}
    </div>
  );
}
