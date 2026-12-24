import { DUEL_BOSSES } from "../../../../catalogs/WorldCatalog";
import {
  BossFigure,
  opponentCostume,
} from "../equipment/components/Artwork/BossFigure";
import { useState } from "react";
import { useGame } from "../../app/state/GameContext";
import {
  completeTrace,
  traceRelic,
  traces,
  type Trace,
  type StopId,
  type Opinion,
} from "../../../../gameplay/progression/Traces";
import {
  FighterArt,
  EquipmentArt,
} from "../equipment/components/Artwork/Artwork";
import { SetDesign } from "../map/components/MapShortcuts/visit/Set";
import type { PlaceId } from "../map/components/MapShortcuts/places";
import { cast, script } from "./Script";
import { Scene, Dialogue } from "./Scene";
import { Archive, Book, Hall, Scribe } from "./Archive";

const background: Partial<Record<Trace, PlaceId>> = {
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
  elite: "endgame-section",
};
const opinions: Record<Opinion, string> = {
  wardens: "За мир",
  "free-company": "За свободный мост",
  "red-ledger": "За правду",
  none: "Промолчать",
};
function Bell() {
  return (
    <svg className="royal-bell" viewBox="0 0 42 46" shapeRendering="crispEdges">
      <path
        fill="#623537"
        d="M17 0h8v6h6v4h4v8h2v13h4v7H1v-7h4V18h2v-8h4V6h6zm-1 39h10v4h-3v2h-4v-2h-3z"
      />
      <path
        fill="#c47a3e"
        d="M19 1h4v6h6v4h4v8h2v12H7V19h2v-8h4V7h6zM3 32h36v4H3zm15 7h6v3h-6z"
      />
      <path
        fill="#ffda82"
        d="M15 10h10v2H15zm-3 3h4v5h-4zm-2 6h4v8h-4zm-3 9h28v2H7zm-4 4h35v1H3z"
      />
      <path
        fill="#834334"
        d="M28 12h3v7h2v8h-6V17h-2v-4h3zm-7 5 4 5-4 4-4-4z"
      />
    </svg>
  );
}
function Tableau({
  id,
  speaker,
  at,
}: {
  id: Trace;
  speaker?: string;
  at: number;
}) {
  const { game } = useGame(),
    s = game.save,
    person = cast(s, id, speaker);
  const relic = id === "iona" ? traceRelic(s) : undefined;
  const boss = DUEL_BOSSES.find((b) => b.id === id);
  const costume = boss && opponentCostume("boss", id, undefined);
  const royal = id === "scribe" || id === "register" || id === "door";
  if (id === "finale")
    return (
      <div className="third-stroke">
        <Bell />
        <div className="last-page">
          <Book />
          <strong>{s.hero.name}</strong>
        </div>
      </div>
    );
  return (
    <div className="trace-tableau visit" data-scene={id}>
      {royal ? (
        <Hall />
      ) : (
        <SetDesign
          place={background[id] ?? "bosses-section"}
          inside={id === "trust" || id === "master"}
          banner={person?.factionId}
        />
      )}
      <div className="trace-actors">
        <FighterArt fighter={s.hero} view="visitor" facing="quarterRight" />
        {person ? (
          <FighterArt fighter={person} view="visitor" facing="diagonal" />
        ) : boss && costume ? (
          <BossFigure {...costume} classId={boss.classId} />
        ) : royal ? (
          <Scribe />
        ) : id === "portrait" ? (
          <div className="old-portrait">
            <FighterArt fighter={s.hero} view="speaker" />
          </div>
        ) : relic ? (
          <div className="trace-relic">
            <EquipmentArt
              item={relic.item}
              slot={relic.item.slot}
              classId={
                relic.item.allowedClasses === "all"
                  ? s.hero.classId
                  : relic.item.allowedClasses[0]
              }
            />
          </div>
        ) : id === "mail" || id === "brand" || id === "engraving" ? (
          <div className="trace-plate">
            <Bell />
          </div>
        ) : (
          <Book />
        )}
      </div>
      <div className="archive-title">
        {traces[id]} · {at + 1}
      </div>
    </div>
  );
}
export default function TraceDialog({
  scene,
  school,
  speaker,
}: {
  scene: StopId;
  school?: string;
  speaker?: string;
}) {
  const { game, act, closeDialog } = useGame(),
    s = game.save;
  const [id, select] = useState<Trace | undefined>(
    scene === "archive" ? undefined : scene,
  );
  const [at, step] = useState(0);
  const [who] = useState(() =>
    scene === "archive"
      ? undefined
      : (cast(s, scene, speaker)?.name ?? speaker),
  );
  const replay = !!(id && s.traces?.read[id]);
  const voice = (id && s.traces?.names?.[id]) ?? who;
  function leave() {
    if (id === "finale" && !replay && s.traces?.summitDay)
      act((w) => {
        if (w.save.traces) w.save.traces.declined = true;
      });
    if (scene === "archive" && id) {
      select(undefined);
      step(0);
    } else closeDialog();
  }
  function finish(answer?: Opinion) {
    if (!id) return;
    if (
      !replay &&
      !act((w) => completeTrace(w.save, id, school, voice, answer))
    )
      return;
    if (scene === "archive") {
      select(undefined);
      step(0);
    } else closeDialog();
  }
  const notes = id ? script(s, id, voice) : [];
  if (id === "verdict" && s.traces?.opinion)
    notes.push([
      s.hero.name,
      s.traces.opinion === "none" ? "…" : opinions[s.traces.opinion],
    ]);
  return (
    <Scene
      id="trace-scene"
      title={id ? traces[id] : "Королевский архив"}
      exit={leave}
    >
      {scene === "archive" && <Archive open={select} paused={!!id} />}
      {id && (
        <div className="trace-stage" key={id} data-scene={id}>
          <Tableau id={id} speaker={voice} at={at} />
          <Dialogue
            step={step}
            lines={notes}
            finish={() => finish()}
            back={replay ? undefined : leave}
            label={
              scene === "archive"
                ? "В зал"
                : id === "mail"
                  ? "Взять пластину"
                  : id === "portrait"
                    ? "Взять застёжку"
                    : "Вернуться"
            }
            choice={
              id === "verdict" && !replay
                ? (Object.keys(opinions) as Opinion[]).map((key) => (
                    <button
                      key={key}
                      className="next"
                      onClick={() => finish(key)}
                    >
                      {opinions[key]}
                    </button>
                  ))
                : undefined
            }
          />
        </div>
      )}
    </Scene>
  );
}
