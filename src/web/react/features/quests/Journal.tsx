import { HeraldBook } from "./HeraldBook";
import { useMemo, useState } from "react";
import { useGame } from "../../app/state/GameContext";
import { descriptions, EvidenceArt } from "../traces/Evidence";
import { diary, continueWith, legacyNotes, looseEnds } from "./diary";
import type { Entry } from "./entries";
import "./journal.css";

export function Journal({
  entries,
  follow,
}: {
  entries: Entry[];
  follow: (q: Entry) => void;
}) {
  const { game, revision, openDialog, closeDialog } = useGame();
  const s = game.save;
  const [chapter, setChapter] = useState(0);
  const pages = useMemo(() => diary(s), [s, revision]);
  const pastNotes = useMemo(() => legacyNotes(s), [s, revision]);
  const archive = pastNotes.find((p) => p.cycle === chapter);
  const cycles = Array.from(
    new Set([
      s.legacy.cycle,
      ...pages.map((p) => p.cycle),
      ...pastNotes.map((p) => p.cycle),
    ]),
  ).sort((a, b) => b - a);
  const recent = pages.filter((p) => p.cycle === (chapter || s.legacy.cycle));
  const shown = chapter ? recent : recent.slice(0, 2);
  const next = continueWith(entries);
  const unresolved = looseEnds(s);
  const past = chapter > 0 && chapter !== s.legacy.cycle;
  const name = past ? (archive?.name ?? recent[0]?.owner) : s.hero.name;
  return (
    <section
      className="quest-spread chronicle-journal"
      aria-label="Личный дневник"
    >
      <aside>
        <div className="journal-owner">
          <span aria-hidden="true">✦</span> {name}
        </div>
        <select
          aria-label="Страницы дневника"
          className="quest-filter"
          value={chapter}
          onChange={(event) => setChapter(Number(event.target.value))}
        >
          <option value="0">На чём я остановился</option>
          <option value="-1">Голоса арены</option>
          {cycles.map((c) => (
            <option key={c} value={c}>
              Эпоха {c} · {c === s.legacy.cycle ? "Все записи" : "Из архива"}
            </option>
          ))}
        </select>
        {chapter === -1 && <p className="journal-intro">Объявления глашатая, ваши финалы и вести о бойцах этой эпохи.</p>}
        {!past && chapter !== -1 && next && (
          <div className="journal-next">
            <small>Следующий шаг</small>
            <h3>{next.title}</h3>
            <p>{next.next}</p>
            <button onClick={() => follow(next)}>К заданию →</button>
          </div>
        )}
        {!past && chapter !== -1 && !!unresolved.length && (
          <div className="journal-doubts">
            <h4>Хочу выяснить</h4>
            <ul>
              {unresolved.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
        )}
        {archive && (
          <div className="journal-doubts">
            <h4>Завещание</h4>
            <ul>
              {archive.notes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        )}
        {past && !!recent.length && (
          <p>
            Листы из рюкзака прежнего героя. На каждом осталась дата находки.
          </p>
        )}
      </aside>
      <div
        key={chapter}
        className="journal-pages"
        role="region"
        aria-label="Записи по дням"
        tabIndex={0}
      >
        {chapter === -1 ? <HeraldBook /> : <>
        <h3>{chapter ? "Эпоха " + chapter : "На чём я остановился"}</h3>
        {past && !shown.length && (
          <p>В архиве осталось только завещание. Датированных находок нет.</p>
        )}
        {!past && !shown.length && (
          <p>
            Пока чистый лист. Когда найду первый след, запишу здесь всё, что
            удастся узнать.
          </p>
        )}
        {shown.map(({ day, title, text, item, replay, crown }, index) => (
          <article key={index}>
            <small>
              День {day} · {title}
            </small>
            {item && (
              <button
                className="journal-art"
                aria-label={"Осмотреть · " + descriptions[item][0]}
                onClick={() => openDialog({ kind: "evidence", item })}
              >
                <EvidenceArt id={item} />
              </button>
            )}
            <p>{text}</p>
            <footer>
              {item && (
                <button onClick={() => openDialog({ kind: "evidence", item })}>
                  Рассмотреть
                </button>
              )}
              {replay && (
                <button
                  onClick={() => openDialog({ kind: "trace", scene: replay })}
                >
                  Вспомнить разговор
                </button>
              )}
              {crown && (
                <button
                  onClick={() => openDialog({ kind: "eternal", step: crown })}
                >
                  Вспомнить разговор
                </button>
              )}
            </footer>
          </article>
        ))}
        {!chapter && recent.length > shown.length && (
          <button
            className="journal-more"
            onClick={() => setChapter(s.legacy.cycle)}
          >
            Все записи эпохи · {recent.length} →
          </button>
        )}
        {!chapter && (
          <button className="journal-close" onClick={closeDialog}>
            Закрыть дневник
          </button>
        )}
        </>}
      </div>
    </section>
  );
}
