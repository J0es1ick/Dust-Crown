import { useState, useRef, useLayoutEffect } from "react";
import type {
  EnemyProfile,
  NpcRelationship,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  ambition,
  disposition,
  temperament,
  ties,
} from "../../../../../../gameplay/world/FighterStories";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import { useGame } from "../../../../app/state/GameContext";
import { useBeginBattle } from "../../../../app/state/useBeginBattle";
import { roots, memoryText, dreamLine } from "./Voices";
import { spokenLine } from "./ArenaVoices";
import "./stories.css";

function Bond({ link }: { link?: NpcRelationship }) {
  const warmth = link?.affinity ?? 0;
  const respect = link?.respect ?? 0;
  return (
    <div className="story-bond">
      <strong>К вам · {disposition(link)}</strong>
      <div>
        <span>
          Отношение{" "}
          <b>
            {warmth > 0 ? "+" : ""}
            {warmth}
          </b>
        </span>
        <span className="bond-track" data-two>
          <i
            style={{
              left: Math.min(50, 50 + warmth / 2) + "%",
              width: Math.abs(warmth) / 2 + "%",
              background: warmth < 0 ? "#dc704f" : "#75c898",
            }}
          />
        </span>
      </div>
      <div>
        <span>
          Уважение <b>{respect}</b>
        </span>
        <span className="bond-track">
          <i style={{ width: respect + "%" }} />
        </span>
      </div>
    </div>
  );
}

function TwoSides({
  left,
  right,
}: {
  left: EnemyProfile;
  right: EnemyProfile;
}) {
  const match = ties(left, right.id);
  const meetings = match?.encounters ?? 0;
  const wins = (meetings + (match?.outcomeBalance ?? 0)) / 2;
  const last = left.memories?.find((m) => m.fighterId === right.id);
  return (
    <div className="story-pair">
      {[left, right].map((person, i) => {
        const other = i === 0 ? right : left;
        const link = ties(person, other.id);
        return (
          <div key={person.id}>
            <FighterArt fighter={person} />
            <span>
              <b>
                {person.name} → {other.name}
              </b>
              {link ? disposition(link) : "Нет записи"}
              {link?.affinity !== undefined &&
                " · " + (link.affinity > 0 ? "+" : "") + link.affinity}
            </span>
          </div>
        );
      })}
      {meetings > 0 && (
        <small>
          Личные встречи · {left.name} {wins} — {meetings - wins} {right.name}
        </small>
      )}
      {last && (
        <small>
          День {last.day} · {left.name} вспоминает
          <br />«{memoryText(last)}»
        </small>
      )}
    </div>
  );
}

export function FighterStory({ fighter }: { fighter: EnemyProfile }) {
  const { game } = useGame();
  const s = game.save;
  const [trail, visit] = useState<EnemyProfile[]>([]);
  const previous = trail.length > 1 ? trail[trail.length - 2] : fighter;
  const subject = trail[trail.length - 1] ?? fighter;
  const root = useRef<HTMLElement>(null);
  const changingContact = useRef(false);
  useLayoutEffect(() => {
    if (!changingContact.current) return;
    changingContact.current = false;
    root.current?.scrollIntoView?.({ block: "start" });
  }, [subject.id]);
  function open(next?: EnemyProfile) {
    // The activated contact may disappear on the next render. Keep keyboard
    // focus inside the modal so that Escape and Tab still work.
    root.current?.focus({ preventScroll: true });
    changingContact.current = true;
    visit((path) => {
      if (!next) return path.slice(0, -1);
      if (next.id === fighter.id) return [];
      const index = path.findIndex((f) => f.id === next.id);
      return index >= 0 ? path.slice(0, index + 1) : [...path, next];
    });
    expand(false);
  }
  const [more, expand] = useState(false);
  const dream = ambition(subject);
  const contacts = Object.values(subject.relationships ?? {})
    .filter((l) => l.fighterId !== "hero")
    .sort(
      (a, b) =>
        Math.abs(b.affinity ?? 0) - Math.abs(a.affinity ?? 0) ||
        b.intensity - a.intensity,
    )
    .flatMap((link) => {
      const other = s.enemies.find((f) => f.id === link.fighterId);
      return other ? [{ other, link }] : [];
    });
  const memories = subject.memories ?? [];
  const selected = subject.id !== fighter.id;
  const mention = s.voices?.news.find(n => n.winner === subject.id || n.loser === subject.id);
  const rival = s.hero.rivalries[subject.id];
  return (
    <section
      ref={root}
      tabIndex={-1}
      className="fighter-story"
      aria-label="Личная история"
    >
      {selected && (
        <button className="story-back" onClick={() => open()}>
          ← {previous.name}
        </button>
      )}
      <div className="story-origin">
        <FighterArt fighter={subject} />
        <div>
          <strong>
            {selected ? subject.name + " · " : ""}
            {temperament(subject)}
          </strong>
          <span>
            {subject.origin}
            {subject.missing ? " · Пропал" : subject.retiredDay ? " · Наставник" : !subject.alive && " · Погиб"}
          </span>
        </div>
      </div>
      {selected && <TwoSides left={previous} right={subject} />}
      {rival && <p>Ваши встречи · {rival.wins} – {rival.losses}
        {rival.firstMetDay && " · Первый бой в день " + rival.firstMetDay}
        {!!(rival.finalWins || rival.finalLosses) && " · В финалах " + (rival.finalWins ?? 0) + " – " + (rival.finalLosses ?? 0)}
      </p>}
      {mention && <blockquote>День {mention.day} · {spokenLine(mention.line)}</blockquote>}
      <Bond link={ties(subject, "hero")} />
      <div className="story-dream">
        <strong>
          {dream.title}{" "}
          <small>
            {subject.ambitionDay
              ? "Сбылась · день " + subject.ambitionDay
              : (subject.ambitionProgress ?? 0) + " / " + dream.count}
          </small>
        </strong>
        <blockquote>
          «{roots(subject)} {dreamLine(subject)}»
        </blockquote>
        {!subject.ambitionDay && <span>{dream.task}</span>}
      </div>
      {!!contacts.length && (
        <div>
          <strong>Знакомые · {contacts.length}</strong>
          <div className="story-contacts">
            {contacts
              .slice(0, more ? contacts.length : 4)
              .map(({ other, link }) => (
                <button
                  type="button"
                  key={other.id}
                  onClick={() => open(other)}
                >
                  <FighterArt fighter={other} />
                  <span>
                    {other.name}
                    <small>
                      {disposition(link)}
                      {other.missing ? " · Пропал" : other.retiredDay
                        ? " · Наставник"
                        : !other.alive
                          ? " · Погиб"
                          : ""}
                    </small>
                  </span>
                </button>
              ))}
          </div>
          {contacts.length > 4 && (
            <button className="story-back" onClick={() => expand(!more)}>
              {more ? "Свернуть" : "Все знакомые"}
            </button>
          )}
        </div>
      )}
      {!!memories.length && (
        <details className="story-memories" key={subject.id}>
          <summary>Воспоминания · {memories.length}</summary>
          {memories.map((m, i) => (
            <div key={i}>
              <b>День {m.day}</b>
              <span>{memoryText(m)}</span>
            </div>
          ))}
        </details>
      )}
    </section>
  );
}

export function Acquaintances() {
  const { game } = useGame();
  const begin = useBeginBattle();
  const s = game.save;
  const partner = s.enemies.find(
    (f) => f.id === s.rendezvous?.fighterId && f.alive,
  );
  const known = s.enemies
    .filter(
      (f) =>
        f.relationships?.hero &&
        (f.relationships.hero.lastTalk || f.relationships.hero.affinity),
    )
    .sort(
      (a, b) =>
        b.relationships!.hero.lastChangedDay -
        a.relationships!.hero.lastChangedDay,
    );
  const [selected, pick] = useState<string>();
  const person = known.find((f) => f.id === selected);
  if (!known.length && !partner && !s.farewells?.length) return null;
  return (
    <div className="story-album">
      {partner && (
        <button
          className="story-meet"
          onClick={() => begin((w) => w.beginPractice(partner.id))}
        >
          {partner.name} ждёт до дня {s.rendezvous!.until} · Спарринг · 1 день
        </button>
      )}
      {!!known.length && (
        <details>
          <summary>Знакомые · {known.length}</summary>
          <select
            value={selected ?? ""}
            onChange={(e) => pick(e.target.value)}
            aria-label="Знакомые"
          >
            <option value="">Выберите бойца</option>
            {known.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} · {disposition(f.relationships?.hero)}
                {f.missing ? " · Пропал" : f.retiredDay ? " · Наставник" : !f.alive && " · Погиб"}
              </option>
            ))}
          </select>
          {person && <FighterStory key={person.id} fighter={person} />}
        </details>
      )}
      {!!s.farewells?.length && (
        <details className="story-memories">
          <summary>Память · {s.farewells.length}</summary>
          {s.farewells.map((m) => (
            <div key={m.id}>
              <b>День {m.day}</b>
              <span>
                {m.name} · Победитель — {m.killer}
                {m.answer === "honor" && " · Зажгли свечу"}
                {m.memory && <><br />День {m.memory.day} · {memoryText(m.memory)}</>}
                {m.witness && <><br />На прощании · {m.witness}</>}
              </span>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
