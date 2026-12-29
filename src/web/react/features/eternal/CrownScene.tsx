import { useState } from "react";
import {
  chapterOf,
  conclusions,
  witnessOf,
  finishCrown,
  type CrownStep,
  type Ending,
  type Verdict,
} from "../../../../gameplay/progression/EternalCrown";
import { useGame } from "../../app/state/GameContext";
import {
  CharacterModel,
  FighterArt,
} from "../equipment/components/Artwork/Artwork";
import { Scenery } from "../../shared/ui/Courtyard";
import { backgrounds } from "../map/components/MapShortcuts/LocationScene";
import { Scene, Dialogue, type Line } from "../traces/Scene";
import { Book, Hall } from "../traces/Archive";
import { answers, linesFor, outcome } from "./script";
import "./crown.css";

function Archivist() {
  return (
    <>
      <CharacterModel
        className="place-sprite"
        classId="Wizard"
        facing="diagonal"
        items={[]}
        appearance={{ hairStyle: 3, hairColor: 4, beardStyle: 3, faceStyle: 1 }}
      />
      <svg
        className="echo-desk"
        viewBox="0 0 84 40"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="#261b2b" d="M1 12h82v9h-5v19H6V21H1z" />
        <path fill="#6a3735" d="M8 21h68v17H8z" />
        <path fill="#a4573b" d="M3 14h78v5H3zM11 23h62v12H11z" />
        <path fill="#492431" d="M14 24h56v10H14z" />
        <path fill="#dda05e" d="M3 14h78v2H3zM10 22h2v15h-2zm62 0h2v15h-2z" />
        <path fill="#d19044" d="M37 26h2v2h2v-3h2v3h2v-2h2v5H37z" />
        <path
          fill="#2c1e30"
          d="M14 8h6v6h-6zM9 10h3v4H9zM54 10h16v4H54zM57 6h12v4H57z"
        />
        <path
          fill="#ffefb0"
          d="M15 5h4v8h-4zM16 1h2v3h-2zM58 7h10v2H58zM55 11h14v2H55z"
        />
        <path fill="#ac5044" d="M62 7h2v7h-2z" />
        <path fill="#6dade1" d="M9 11h2v2H9zM10 9V7H8V4H6V2H4v5h2v2z" />
      </svg>
    </>
  );
}

function Seal() {
  return (
    <svg
      className="echo-seal"
      viewBox="0 0 42 46"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M8 3h26v29H8zM10 32h22v3h-5v4H15v-4h-5z" fill="#331c30" />
      <path
        fill="#edb55f"
        fillRule="evenodd"
        d="M9 4h24v27h-4v3h-4v3h-8v-3h-4v-3H9zm2 2v23h4v3h4v3h4v-3h4v-3h4V6z"
      />
      <path fill="#a43f43" d="M12 7h18v21h-4v3H16v-3h-4z" />
      <path
        fill="#ffe38b"
        d="M13 13h2v3h3v-3h2v-3h2v3h2v3h3v-3h2v6h-2v3H15v-3h-2zm3 11h10v2H16z"
      />
      <path fill="#f69747" d="M20 17h2v3h-2z" />
    </svg>
  );
}

export default function CrownScene({ step }: { step: CrownStep }) {
  const { game, act, closeDialog } = useGame();
  const s = game.save,
    chapter = chapterOf(s);
  const [lines] = useState<Line[]>(() => (chapter ? linesFor(s, step) : []));
  const [resolved, setResolved] = useState(false);
  const [index, focus] = useState(0);
  if (!chapter) return null;
  const { prev, final, locations, labels } = chapter;
  const archive = step === "verdict";
  const replay = !!s.eternal?.[step] && !resolved;
  const answer = s.eternal?.ending ?? s.eternal?.choice;
  const mentor =
    prev.worldRole === "mentor" || prev.worldRole === "faction-founder";
  const witness =
    step === "proof" && s.legacy.cycle === 3 ? witnessOf(s, prev) : undefined;
  const options: (Ending | Verdict)[] = final
    ? ["commons", "keeper", "release"]
    : ["inscribe", "shelter"];
  const talking = lines[index][0];
  const finish = (answer?: Ending | Verdict) => {
    if (replay) {
      closeDialog();
      return;
    }
    if (act((w) => finishCrown(w.save, step, answer))) {
      if (answer) setResolved(true);
      else closeDialog();
    }
  };
  return (
    <Scene id="eternal-crown" title={labels[step]} exit={closeDialog}>
      <div
        className="echo-stage"
        data-place={locations[step]}
        data-ending={resolved ? s.eternal?.ending : undefined}
      >
        {archive ? (
          <Hall foreground={false} />
        ) : (
          <Scenery place={backgrounds[locations[step]]} />
        )}
        <div className="echo-title">
          <small>
            Вечная корона · Эпоха {s.legacy.cycle} · {chapter.name}
          </small>
          {labels[step]}
        </div>
        <div className="echo-cast">
          <div data-speaking={!resolved && talking === s.hero.name}>
            <FighterArt fighter={s.hero} view="visitor" facing="quarterRight" />
          </div>
          {archive ? <Book /> : <Seal />}
          <div data-speaking={!resolved && talking !== s.hero.name}>
            {archive ? (
              <Archivist />
            ) : witness ? (
              <FighterArt fighter={witness} view="visitor" facing="diagonal" />
            ) : step === "proof" && s.legacy.cycle === 3 ? (
              <CharacterModel
                className="place-sprite"
                classId="Monk"
                items={[]}
                facing="diagonal"
                appearance={{
                  hairStyle: 2,
                  beardStyle: 2,
                  hairColor: 1,
                  faceStyle: 2,
                }}
              />
            ) : (
              <CharacterModel
                className="place-sprite"
                classId={prev.classId}
                facing="diagonal"
                items={prev.equipment.filter((item) => item.slot !== "head")}
                appearance={
                  mentor
                    ? { ...prev.appearance, hairColor: 4 }
                    : prev.appearance
                }
              />
            )}
          </div>
        </div>
      </div>
      {resolved && answer ? (
        <Dialogue
          key="consequence"
          lines={[
            [
              s.eternal?.ending
                ? conclusions[s.eternal.ending]
                : answers[answer][0],
              outcome(answer),
            ],
          ]}
          finish={closeDialog}
          label="В город"
        />
      ) : (
        <Dialogue
          key="scene"
          lines={lines}
          finish={() => finish()}
          step={focus}
          back={closeDialog}
          backLabel={replay ? "Закрыть" : "Отложить"}
          label={
            replay
              ? "В книгу"
              : step === "meeting"
                ? "Записать в книгу"
                : "Сохранить улику"
          }
          choice={
            archive &&
            !replay && (
              <div className="echo-answers">
                {options.map((key) => (
                  <button key={key} onClick={() => finish(key)}>
                    <strong>{answers[key][0]}</strong>
                    <span>{answers[key][1]}</span>
                  </button>
                ))}
              </div>
            )
          }
        />
      )}
    </Scene>
  );
}
