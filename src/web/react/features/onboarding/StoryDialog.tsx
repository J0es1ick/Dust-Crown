import { useRef, useEffect, useMemo, useSyncExternalStore } from "react";
import { ARENAS } from "../../../../catalogs/WorldCatalog";
import {
  finishChapter,
  startChapter,
} from "../../../../gameplay/progression/FirstChronicle";
import { useGame } from "../../app/state/GameContext";
import { Modal, useDialogActive } from "../../shared/ui/common";
import { Scenery } from "../../shared/ui/Courtyard";
import { FighterArt } from "../equipment/components/Artwork/Artwork";
import { Archway, Dust } from "./NightWatch";
import { CityTour } from "./CityTour";
import { awakening, exchange, storyLines } from "./Stories";
import { Barracks } from "./Barracks";
import { Ink } from "../traces/Scene";
import { gameAudio } from "../../app/audio/GameAudio";
import "./styles/story.css";

export default function StoryDialog() {
  const { game, act, closeDialog, openDialog, store } = useGame();
  const line = useSyncExternalStore(
    store.subscribe,
    store.getStoryLine,
    store.getStoryLine,
  );
  const active = useDialogActive();
  const { story, hero, enemies } = game.save;
  const next = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (active) {
      next.current?.focus({ preventScroll: true });
      if (text.current) text.current.scrollTop = 0;
    }
  }, [active, story?.chapter, line]);
  const guideId = story?.guideId;
  const guide = enemies.find(
    (f) =>
      f.id === guideId && f.alive && !f.missing && f.retiredDay === undefined,
  );
  const name = guide?.name ?? "Глашатай";
  const beats =
    story?.chapter === "barracks" ? awakening(hero.name, name) : undefined;
  const beat = beats?.[Math.min(line, beats.length - 1)];
  useEffect(() => {
    if (active && beat?.sound) gameAudio.barracks(beat.sound);
  }, [active, beat?.sound]);
  const elite = guideId
    ? game.save.eliteLeagueMemberIds.includes(guideId)
    : false;
  const rank = useMemo(
    () =>
      guideId
        ? (elite
            ? game.eliteLeaderboard()
            : game.leaderboard(Infinity)
          ).findIndex((row) => row.id === guideId) + 1
        : 0,
    [game, guideId, elite],
  );
  if (!story?.chapter || story.chapter === "cup") return null;
  const chapter = story.chapter;
  const waking = chapter === "barracks";
  if (chapter === "tour" || chapter === "road-tour")
    return <CityTour guide={guide} line={line} />;
  const returning = chapter === "recognition";
  const turns = exchange(game.save, chapter);
  const lines = turns.length
    ? turns.map(([, words]) => words)
    : (beats?.map((line) => line.text) ?? storyLines(game.save, chapter, name));
  const oldGuide =
    story.firstGuideId !== story.guideId &&
    enemies.find((e) => e.id === story.firstGuideId);
  if (oldGuide && !oldGuide.alive && chapter === "road" && story.stage === 0) {
    lines.unshift(
      "Я знал того, кто встретил тебя в казарме. " +
        oldGuide.name.replace(/\.$/, "") +
        " просил присмотреть за тобой, если не вернётся. Теперь буду встречать тебя я.",
    );
  }
  const index = Math.min(line, lines.length - 1);
  const by =
    beat?.by ?? turns[index - (lines.length - turns.length)]?.[0] ?? "guide";
  const last = index === lines.length - 1;
  const place = returning
    ? "Казармы · Эпоха " + game.save.legacy.cycle
    : waking
      ? "Казармы · Двор новичков"
      : chapter === "debrief"
        ? "У ворот арены"
        : chapter === "world"
          ? "Ратуша"
          : chapter === "crown-league"
            ? "Письмо без подписи"
            : chapter === "adaptation"
              ? "Тренировочный двор"
              : ARENAS[hero.highestArena].place;
  function finish() {
    const advanced = act((w) => {
      finishChapter(w);
      return true;
    });
    if (advanced && chapter !== "debrief") closeDialog();
  }
  const advance = () => {
    if (!last) {
      store.setStoryLine(index + 1);
    } else if (chapter === "road") {
      act((world) => startChapter(world, "road-tour"));
    } else if (waking) {
      if (act((w) => w.beginOpeningCup(), { deferFeatureUnlocks: true })) {
        closeDialog();
        openDialog({ kind: "battle" });
      }
    } else finish();
  };
  return (
    <Modal
      id="story-scene"
      className="story-layer"
      title={place}
      dismissible={false}
      onClose={finish}
    >
      <div className="story-frame" data-chapter={chapter}>
        <div className="story-landscape" aria-hidden="true">
          {beat ? (
            <Barracks beat={beat} save={game.save} guide={guide} />
          ) : (
            <>
              {!returning && <div className="rainfall" />}
              {returning ? (
                <Archway room />
              ) : (
                <Scenery
                  place={
                    chapter === "world"
                      ? "guild"
                      : chapter === "road"
                        ? (
                            [
                              "yard",
                              "woods",
                              "guild",
                              "academy",
                              "ruins",
                              "palace",
                            ] as const
                          )[hero.highestArena]
                        : chapter === "adaptation"
                          ? "training"
                          : chapter === "debrief"
                            ? "arena"
                            : "palace"
                  }
                />
              )}
              <Dust />
              <div className="story-cast" data-speaker={by}>
                <div className="story-player">
                  <FighterArt
                    fighter={hero}
                    view="visitor"
                    facing="quarterRight"
                    visitorAction={by === "hero" ? "talk" : undefined}
                  />
                </div>
                {guide && (
                  <div className="story-guide" key={index} data-step={index}>
                    <div
                      className={
                        returning && (index === 0 || last)
                          ? "walker is-walking"
                          : undefined
                      }
                    >
                      <FighterArt
                        fighter={guide}
                        view="visitor"
                        facing="diagonal"
                        visitorAction={
                          by === "hero"
                            ? undefined
                            : chapter === "debrief" &&
                                index === 0 &&
                                story.placement === 1
                              ? "laugh"
                              : "talk"
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        <section className="story-letter">
          <header>
            <strong>
              {by === "hero" ? hero.name : by === "unknown" ? "???" : name}
            </strong>
            {rank > 0 && by === "guide" && (
              <span>
                {elite ? "Элита" : "Общий топ"} · #{rank}
              </span>
            )}
            <small id="tutorial-progress">
              {index + 1} / {lines.length}
            </small>
          </header>
          <p ref={text} key={index} aria-live="polite" tabIndex={0}>
            <Ink words={lines[index]} />
          </p>
          <footer>
            <button
              type="button"
              className="story-skip"
              onClick={finish}
              title={
                waking
                  ? "Пропустить вступление и начать на карте"
                  : chapter === "road"
                    ? "Пропустить знакомство с новой ареной"
                    : "Завершить разговор"
              }
            >
              Пропустить
            </button>
            <div>
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => store.setStoryLine(index - 1)}
                >
                  Назад
                </button>
              )}
              <button
                type="button"
                ref={next}
                className="story-next"
                onClick={advance}
              >
                {!last
                  ? "Далее"
                  : chapter === "road"
                    ? "Покажи мне"
                    : waking
                      ? "На арену"
                      : chapter === "debrief" || returning
                        ? "На карту"
                        : "До встречи"}{" "}
                <i aria-hidden="true">▸</i>
              </button>
            </div>
          </footer>
        </section>
      </div>
    </Modal>
  );
}
