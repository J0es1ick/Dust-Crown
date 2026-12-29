import { finds, proofFor } from "../../../../gameplay/progression/StoryItems";
import { descriptions, EvidenceArt } from "../traces/Evidence";
import { useMemo, useRef, useState } from "react";
import { useGame } from "../../app/state/GameContext";
import { HudIcon } from "../../app/Header/HudIcon";
import { Modal } from "../../shared/ui/common";
import {
  isLocal,
  lockedReason,
  places,
} from "../map/components/MapShortcuts/places";
import {
  categories,
  questEntries,
  type Category,
  type Chapter,
  type Entry,
} from "./entries";
import "./questBook.css";
import { Journal } from "./Journal";

const chapters: [Chapter, string, string][] = [
  [
    "active",
    "В пути",
    "Здесь появятся начатые истории, договорённости и поручения. Загляните в раздел «Новые».",
  ],
  [
    "new",
    "Новые",
    "Свежих зацепок пока нет. Побеждайте в турнирах и присматривайтесь к колокольчикам в городе.",
  ],
  [
    "archive",
    "Архив",
    "Здесь сохранятся завершённые истории и исходы контрактов.",
  ],
];
function Stamp({ entry }: { entry: Entry }) {
  const { game } = useGame();
  if (entry.due)
    return (
      <small className="quest-due">
        {entry.due === game.save.worldDay
          ? "Сегодня"
          : (entry.kind === "Турнир" ? "День " : "До дня ") + entry.due}
      </small>
    );
  return (
    <small>
      {entry.chapter === "archive" && entry.day
        ? "День " + entry.day
        : entry.progress}
    </small>
  );
}
function Leaf({ entry, back }: { entry: Entry; back: () => void }) {
  const { game, navigate, openDialog, closeDialog } = useGame();
  const place = entry.place;
  const lock = place && lockedReason(game, place);
  function go() {
    if (!place || lock) return;
    closeDialog();
    if (isLocal(place)) navigate("map", place, entry.walk);
    else
      navigate(
        place,
        entry.anchor ?? (entry.walk ? "quest-stop" : undefined),
        entry.walk,
      );
  }
  return (
    <section className="quest-leaf" aria-label="Запись">
      <button className="quest-back" onClick={back}>
        ← К списку
      </button>
      <div
        key={entry.id}
        tabIndex={0}
        role="region"
        aria-label="Подробности задания"
      >
        <div className="quest-meta">
          <div className="quest-kind">{entry.kind}</div>
          {entry.progress && (
            <strong className="quest-progress">{entry.progress}</strong>
          )}
          {(entry.due || (entry.chapter === "archive" && entry.day)) && (
            <Stamp entry={entry} />
          )}
        </div>
        <h3>{entry.title}</h3>
        <p>{entry.detail}</p>
        {entry.next && (
          <div className="quest-goal">
            <b>Следующий шаг</b>
            <p>{entry.next}</p>
            {lock && <p>{lock}</p>}
          </div>
        )}
        {!!entry.notes?.length && (
          <>
            <h4>Уже известно</h4>
            <ol>
              {entry.notes.map((note, index) => {
                const scene = note.replay;
                const crown = note.crown;
                const item =
                  scene && scene in finds
                    ? finds[scene as keyof typeof finds]
                    : crown === "proof"
                      ? proofFor(game.save.legacy.cycle)
                      : undefined;
                return (
                  <li key={index}>
                    {item && (
                      <button
                        className="quest-token"
                        title={descriptions[item][0]}
                        aria-label={"Осмотреть · " + descriptions[item][0]}
                        onClick={() => openDialog({ kind: "evidence", item })}
                      >
                        <EvidenceArt id={item} />
                      </button>
                    )}
                    {note.day && <small>День {note.day}</small>}
                    <b>{note.title}</b>
                    {note.text && <p>{note.text}</p>}
                    {(crown || scene) && (
                      <button
                        className="quest-replay"
                        onClick={() => {
                          if (crown)
                            openDialog({ kind: "eternal", step: crown });
                          else if (scene) openDialog({ kind: "trace", scene });
                        }}
                        aria-label={"Перечитать · " + note.title}
                      >
                        Перечитать ›
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
      {entry.front && (
        <button
          className="quest-go"
          onClick={() => {
            closeDialog();
            openDialog({ kind: "banners", front: entry.front });
          }}
        >
          Век знамён · Перейти <span>→</span>
        </button>
      )}
      {place && !lock && (
        <button className="quest-go" onClick={go}>
          <HudIcon name="map" />
          Перейти · {places[place]} <span>→</span>
        </button>
      )}
    </section>
  );
}
export default function QuestBook({ recap = false }: { recap?: boolean }) {
  const { game, revision, closeDialog } = useGame();
  const entries = useMemo(() => questEntries(game), [game, revision]);
  const [chapter, setChapter] = useState<Chapter>(
    () =>
      chapters.find(([key]) => entries.some((q) => q.chapter === key))?.[0] ??
      "new",
  );
  const [filter, setFilter] = useState<Category | "">("");
  const [current, select] = useState<string>();
  const [reading, read] = useState(recap);
  const last = useRef<HTMLButtonElement>(null);
  const byType = (Object.keys(categories) as Category[])
    .map((id) => ({
      id,
      items: entries.filter((q) => q.category === id && q.chapter === chapter),
    }))
    .filter((group) => group.items.length);
  const selected = byType.find((group) => group.id === filter);
  const groups = selected ? [selected] : byType;
  const rows = groups.flatMap((group) => group.items);
  const entry = rows.find((q) => q.id === current) ?? rows[0];
  const empty = chapters.find(([id]) => id === chapter)![2];
  return (
    <Modal id="quest-book" title="Книга заданий" onClose={closeDialog}>
      <div className="quest-tabs">
        <button aria-pressed={reading} onClick={() => read(true)}>
          Дневник
        </button>
        {chapters.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={!reading && id === chapter}
            onClick={() => {
              read(false);
              setChapter(id);
              setFilter("");
              select(undefined);
            }}
          >
            {label}{" "}
            <span>{entries.filter((q) => q.chapter === id).length}</span>
          </button>
        ))}
        <small>День {game.save.worldDay}</small>
      </div>
      {reading ? (
        <Journal
          entries={entries}
          follow={(q) => {
            setChapter(q.chapter);
            setFilter("");
            select(q.id);
            read(false);
          }}
        />
      ) : (
        <div className="quest-spread" data-open={!!current || undefined}>
          <section className="quest-index" aria-label="Список заданий">
            {byType.length > 1 && (
              <select
                className="quest-filter"
                aria-label="Тип задания"
                value={selected?.id ?? ""}
                onChange={(e) => {
                  setFilter(e.target.value as Category | "");
                  select(undefined);
                }}
              >
                <option value="">
                  Все задания ·{" "}
                  {byType.reduce((n, group) => n + group.items.length, 0)}
                </option>
                {byType.map(({ id, items }) => (
                  <option key={id} value={id}>
                    {categories[id]} · {items.length}
                  </option>
                ))}
              </select>
            )}
            <div className="quest-scroll" key={chapter + filter}>
              {groups.map(({ id, items }) => (
                <section
                  key={id}
                  data-category={id}
                  aria-label={categories[id]}
                >
                  <h3>
                    {categories[id]} <span>{items.length}</span>
                  </h3>
                  {items.map((q) => (
                    <button
                      key={q.id}
                      data-entry={q.id}
                      aria-current={entry === q ? "true" : undefined}
                      onClick={(e) => {
                        last.current = e.currentTarget;
                        select(q.id);
                        if (window.matchMedia("(max-width: 700px)").matches)
                          requestAnimationFrame(() =>
                            document
                              .querySelector<HTMLButtonElement>(
                                "#quest-book .quest-back",
                              )
                              ?.focus(),
                          );
                      }}
                    >
                      <span className="quest-ribbon" aria-hidden="true">
                        {chapter === "archive"
                          ? "✓"
                          : chapter === "new"
                            ? "!"
                            : "◆"}
                      </span>
                      <span>
                        <small>{q.kind}</small>
                        <b>{q.title}</b>
                        <span className="quest-info">
                          {q.place && <span>{places[q.place]}</span>}
                          <Stamp entry={q} />
                        </span>
                      </span>
                    </button>
                  ))}
                </section>
              ))}
              {!rows.length && <p>{empty}</p>}
            </div>
          </section>
          {entry ? (
            <Leaf
              entry={entry}
              back={() => {
                select(undefined);
                requestAnimationFrame(() => last.current?.focus());
              }}
            />
          ) : (
            <div className="quest-empty">
              <HudIcon name="quests" />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
