import { useState } from "react";
import type {
  storyBag,
  StoryItem,
} from "../../../../../../gameplay/progression/StoryItems";
import { useGame } from "../../../../app/state/GameContext";
import { EvidenceArt, descriptions } from "../../../traces/Evidence";

export function StoryPocket({ items }: { items: ReturnType<typeof storyBag> }) {
  const { game, openDialog } = useGame();
  const [chosen, select] = useState<StoryItem>();
  const current = items.find((i) => i.id === chosen) ?? items[0];
  const [title, place, text] = descriptions[current?.id ?? "writ"];
  const clue = game.save.traces?.read;
  const extra =
    current?.id === "plate" && current.cycle === 1 && clue?.brand
      ? "Кузнец узнал клеймо распущенной королевской стражи."
      : current?.id === "brooch" && current.cycle === 1 && clue?.engraving
        ? "Под кристаллом проступила надпись «" +
          current.owner +
          ". Чемпион. За день до первой эпохи»."
        : undefined;
  return (
    <section className="story-pocket" aria-label="Сюжетные предметы">
      <div className="evidence-inspect" aria-live="polite">
        <div className="evidence-rest">
          <EvidenceArt key={current?.id} id={current?.id ?? "writ"} />
        </div>
        <div>
          {current ? (
            <>
              <small>
                {place} · Эпоха {current.cycle} · День {current.day}
              </small>
              <h2>{title}</h2>
              <p>{text}</p>
              {extra && <p>{extra}</p>}
              <button onClick={()=>openDialog({kind:"evidence", item:current.id})}>Рассмотреть ▸</button>{" "}
              {current.trace || current.step ? (
                <button
                  onClick={() => {
                    if (current.trace)
                      openDialog({ kind: "trace", scene: current.trace });
                    else if (current.step)
                      openDialog({ kind: "eternal", step: current.step });
                  }}
                >
                  Вспомнить сцену ▸
                </button>
              ) : (
                <small>Из архива героя · {current.owner}</small>
              )}
            </>
          ) : (
            <>
              <h2>Пока здесь пусто</h2>
              <p>
                Здесь останутся улики и памятные вещи из ваших странствий. Ищите
                колокольчики на карте.
              </p>
              <button onClick={() => openDialog({ kind: "quests" })}>
                Книга заданий ▸
              </button>
            </>
          )}
        </div>
      </div>
      {items.length > 0 && (
        <div className="evidence-tray">
          {items.map(({ id }) => (
            <button
              type="button"
              key={id}
              aria-pressed={id === current.id}
              onClick={() => select(id)}
            >
              <EvidenceArt id={id} />
              <span>{descriptions[id][0]}</span>
            </button>
          ))}
        </div>
      )}
      <small>
        Личные вещи хранятся отдельно. Их нельзя продать или разобрать.
      </small>
    </section>
  );
}
