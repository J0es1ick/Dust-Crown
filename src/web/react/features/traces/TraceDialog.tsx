import { DUEL_BOSSES } from "../../../../catalogs/WorldCatalog";
import {
  BossFigure,
  opponentCostume,
} from "../equipment/components/Artwork/BossFigure";
import { useState } from "react";
import { useGame } from "../../app/state/GameContext";
import {
  completeTrace,
  deferTrace,
  resumeTrace,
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
import { finds } from "../../../../gameplay/progression/StoryItems";
import { Stage, Archivist, Local } from "./Stage";
import { descriptions } from "./Evidence";
import { tracePlaces, opinions } from "./locations";
import { cast, script, verdictLines } from "./Script";
import { questions } from "./Questions";
import { Scene, Dialogue } from "./Scene";
import { Archive } from "./Archive";
import { Barracks } from "../onboarding/Barracks";
import { Scribe } from "./Scribe";
import { closeUp, CloseUp } from "./CloseUp";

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
function keepsake(id: Trace) {
  return id in finds ? finds[id as keyof typeof finds] : undefined;
}
function revealAt(id: Trace, witness?: string) {
  switch (id) {
    case "roster":
      return witness ? 5 : 1;
    case "brand":
    case "engraving":
      return 0;
    case "trust":
      return 3;
    case "portrait":
      return 4;
    case "scribe":
      return 6;
    case "register":
      return 2;
    case "red-ledger":
      return 5;
    case "finale":
      return Infinity;
    default:
      return 1;
  }
}

function Tableau({
  id,
  speaker,
  at,
  talking,
  inquiry,
}: {
  id: Trace;
  speaker?: string;
  at: number;
  talking: boolean;
  inquiry: boolean;
}) {
  const { game } = useGame(),
    s = game.save,
    person = cast(s, id, speaker);
  const shot = inquiry ? undefined : closeUp(id, at, speaker);
  const insert = shot === "bridge" || shot === "portrait" ? undefined : shot;
  const firstGuide =
    shot === "dawn" && at >= 7
      ? s.enemies.find((f) => f.id === s.story?.firstGuideId)
      : undefined;
  const relic = id === "iona" ? traceRelic(s) : undefined;
  const boss = DUEL_BOSSES.find((b) => b.id === id);
  const costume = boss && opponentCostume("boss", id, undefined);
  const royal = ["scribe", "register", "door", "finale"].includes(id);
  const faction = ["wardens", "free-company", "red-ledger"].includes(id);
  const item =
    id === "brand" ? "plate" : id === "engraving" ? "brooch" : keepsake(id);
  const actor = person ? (
    <FighterArt
      fighter={person}
      view="visitor"
      facing={id === "elite" && at === 4 ? "side" : "diagonal"}
      visitorAction={
        talking ? undefined : id === "master" && at === 2 ? "laugh" : "talk"
      }
    />
  ) : boss && costume ? (
    <BossFigure {...costume} classId={boss.classId} />
  ) : royal ? (
    <Archivist speaking={!talking} />
  ) : id === "portrait" ? (
    <div className="old-portrait" data-painted={at < 2}>
      <FighterArt fighter={s.hero} view="speaker" />
    </div>
  ) : ["mail", "engraving", "roster"].includes(id) ? null : (
    <Local
      kind={
        id === "brand"
          ? "Кузнец"
          : id === "verdict"
            ? "Хозяин таверны"
            : id === "iona"
              ? "Иона"
              : (speaker ?? "")
      }
      speaking={!talking}
    />
  );
  return (
    <Stage
      beat={at}
      cutaway={!!insert}
      cue={
        id === "door" && at === 1
          ? "knock"
          : (id === "finale" && at === 2) || (id === "trust" && at === 5)
            ? "bell"
            : id === "brand" && at === 0
              ? "forge"
              : undefined
      }
      turn={
        (id === "portrait" && at === 2) ||
        (id === "door" && at === 1) ||
        (id === "trust" && at === 5)
      }
      expression={id === "roster" && at === 4 ? "angry" : undefined}
      title={traces[id]}
      chapter="Пробуждение"
      place={tracePlaces[id]}
      actor={actor}
      underground={id === "portrait" || id === "mail"}
      archive={royal}
      river={(faction && at >= 2) || shot === "bridge"}
      talking={talking}
      prop={!shot && at >= revealAt(id, speaker) ? item : undefined}
    >
      {insert === "dawn" ? (
        <div className="trace-memory" aria-hidden="true">
          <Barracks
            save={s}
            beat={{
              by: at === 7 && !firstGuide ? "hero" : "guide",
              pose: at < 6 ? "rest" : "seated",
              text: "",
            }}
            memory={!firstGuide && <Scribe speaking={!talking} />}
            guide={firstGuide}
          />
        </div>
      ) : insert ? (
        <CloseUp key={insert} shot={insert} line={at} hero={s.hero.name} />
      ) : null}
      {id === "finale" && !shot && (
        <div className="third-stroke">
          <Bell />
          {at >= 2 && <strong>{s.hero.name}</strong>}
        </div>
      )}
      {relic && !shot && (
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
      )}
    </Stage>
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
  const [line, step] = useState<number>();
  const [answering, setAnswering] = useState(false);
  const [who] = useState(() =>
    scene === "archive"
      ? undefined
      : (cast(s, scene, speaker)?.name ?? speaker),
  );
  const replay = !!(id && s.traces?.read[id]);
  const voice = (id && s.traces?.names?.[id]) ?? who;
  const item = id && keepsake(id);
  const notes = id ? script(s, id, voice) : [];
  const choiceIndex = notes.length;
  if (id === "verdict" && s.traces?.opinion) {
    const [reply, reaction] = verdictLines[s.traces.opinion];
    notes.push([s.hero.name, reply], ["Хозяин таверны", reaction]);
  }
  const at = id
    ? Math.min(
        notes.length - 1,
        line ?? (replay ? 0 : resumeTrace(s, id, school, voice)),
      )
    : 0;
  function leave() {
    if (id && !replay && (at || id === "finale" || s.traces?.paused?.[id]))
      act((w) => deferTrace(w.save, id, at, school, voice));
    returnToPlace();
  }
  function returnToPlace() {
    setAnswering(false);
    if (scene === "archive" && id) {
      select(undefined);
      step(undefined);
    } else closeDialog();
  }
  function finish(answer?: Opinion) {
    if (!id) return;
    if (
      !replay &&
      !act((w) => completeTrace(w.save, id, school, voice, answer))
    )
      return;
    if (answer) step(choiceIndex);
    else returnToPlace();
  }
  const respondent =
    notes.find(([speaker]) => speaker !== s.hero.name)?.[0] ?? voice;

  return (
    <Scene
      id="trace-scene"
      title={id ? traces[id] : "Королевский архив"}
      exit={leave}
    >
      {scene === "archive" && <Archive open={select} paused={!!id} />}
      {id && (
        <div className="trace-stage" key={id} data-scene={id}>
          <Tableau
            id={id}
            speaker={voice}
            at={at}
            inquiry={answering}
            talking={!answering && notes[at]?.[0] === s.hero.name}
          />
          <Dialogue
            questions={questions(s, id, voice)}
            respondent={respondent}
            onInquiry={setAnswering}
            step={step}
            position={at}
            keepsake={!replay && item ? descriptions[item][0] : undefined}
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
