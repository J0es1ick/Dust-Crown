import { useState } from "react";
import { useGame } from "../../app/state/GameContext";
import { arenaSetting } from "../../shared/ui/Standards";
import { Scenery } from "../../shared/ui/Courtyard";
import { Herald } from "../battle/dialogs/BattleDialog/Rostrum";
import { FighterArt } from "../equipment/components/Artwork/Artwork";
import {
  arenaName,
  spokenLine,
  traditions,
} from "../world/components/FighterStories/ArenaVoices";

export function HeraldBook() {
  const { game } = useGame();
  const s = game.save;
  const book = s.voices;
  const [picked, pick] = useState("");
  const halls = Object.keys(traditions).filter(
    (id) => book?.arenas[id]?.entered,
  );
  const arena = halls.includes(picked) ? picked : halls[0];
  const page = book?.arenas[arena];
  const dispatches = [...(book?.cups ?? []), ...(book?.news ?? [])].sort(
    (a, b) => b.day - a.day,
  );
  return (
    <>
      <h3>Голоса арены</h3>
      {page && (
        <>
          <select
            aria-label="Вспомнить выход на арену"
            className="quest-filter"
            value={arena}
            onChange={(event) => pick(event.target.value)}
          >
            {halls.map((id) => (
              <option value={id} key={id}>
                {arenaName(id)}
              </option>
            ))}
          </select>
          <div className="herald-replay" key={arena}>
            <Scenery place={arenaSetting(arena)} panorama />
            <Herald />
            <p>«{traditions[arena]}»</p>
          </div>
          <p>
            Первое выступление в записях · день {page.entered}
            {page.firstCup && " · Победа в день " + page.firstCup}
          </p>
        </>
      )}
      {!dispatches.length && (
        <p>
          Здесь глашатай запишет финалы ваших турниров и вести о встречах других
          бойцов.
        </p>
      )}
      {dispatches.map((note, i) => (
        <article key={i}>
          <small>
            День {note.day} · {arenaName(note.arena)}
          </small>
          <div className="herald-match">
            {[note.winner, note.loser].map((id) => {
              const fighter =
                id === "hero" ? s.hero : s.enemies.find((f) => f.id === id);
              return (
                fighter && (
                  <FighterArt key={id} fighter={fighter} view="speaker" still />
                )
              );
            })}
            <p>{spokenLine(note.line)}</p>
          </div>
        </article>
      ))}
    </>
  );
}
