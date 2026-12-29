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
import { Stage, Archivist, Local } from "../traces/Stage";
import { descriptions } from "../traces/Evidence";
import { proofFor } from "../../../../gameplay/progression/StoryItems";
import { Scene, Dialogue, type Line } from "../traces/Scene";
import { answers, linesFor, outcome } from "./script";
import { crownQuestions } from "../traces/Questions";
import "./crown.css";

export default function CrownScene({ step }: { step: CrownStep }) {
  const { game, act, closeDialog } = useGame();
  const s = game.save,
    chapter = chapterOf(s);
  const [lines] = useState<Line[]>(() => (chapter ? linesFor(s, step) : []));
  const [resolved, setResolved] = useState(false);
  const [index, focus] = useState(0);
  const [answering, setAnswering] = useState(false);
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
  const talking = answering ? lines[0][0] : lines[index][0];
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
      <Stage
        beat={index}
        cue={
          (step === "proof" && index === 2 && s.legacy.cycle === 5) ||
          (resolved && answer === "release")
            ? "bell"
            : undefined
        }
        turn={step === "proof" && index === 2}
        title={
          resolved && s.eternal?.ending
            ? conclusions[s.eternal.ending]
            : labels[step]
        }
        chapter={
          "Вечная корона · Эпоха " + s.legacy.cycle + " · " + chapter.name
        }
        place={locations[step]}
        archive={archive || (final && step === "proof")}
        river={
          (s.legacy.cycle === 5 && step === "proof" && index >= 2) ||
          (resolved && answer === "release")
        }
        talking={talking === s.hero.name && !resolved}
        prop={
          step === "proof" || (archive && !resolved)
            ? proofFor(s.legacy.cycle)
            : undefined
        }
        actor={
          archive ? (
            <Archivist speaking={!resolved && talking !== s.hero.name} />
          ) : witness ? (
            <FighterArt
              fighter={witness}
              view="visitor"
              facing="diagonal"
              visitorAction={talking !== s.hero.name ? "talk" : undefined}
            />
          ) : step === "proof" && s.legacy.cycle === 3 ? (
            <Local kind="Хранитель стойки" speaking={talking !== s.hero.name} />
          ) : (
            <CharacterModel
              className="place-sprite"
              classId={prev.classId}
              facing="diagonal"
              visitorAction={talking !== s.hero.name ? "talk" : undefined}
              items={prev.equipment.filter((item) => item.slot !== "head")}
              appearance={
                mentor ? { ...prev.appearance, hairColor: 4 } : prev.appearance
              }
            />
          )
        }
      />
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
          questions={crownQuestions(s, step)}
          respondent={lines[0][0]}
          onInquiry={setAnswering}
          lines={lines}
          finish={() => finish()}
          step={focus}
          keepsake={
            !replay && step === "proof"
              ? descriptions[proofFor(s.legacy.cycle)][0]
              : undefined
          }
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
