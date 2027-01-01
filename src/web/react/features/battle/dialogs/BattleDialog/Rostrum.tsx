import type { GameSave } from "../../../../../../gameplay/core/WorldTypes";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import { spokenLine, type Voice } from "../../../world/components/FighterStories/ArenaVoices";
import "./rostrum.css";

export function Herald() {
  return (
    <svg
      className="herald"
      aria-hidden="true"
      viewBox="0 0 56 68"
      shapeRendering="crispEdges"
    >
      <path fill="#241828" d="M12 64h32v3H12zM18 45h20v19H18zM14 56h28v8H14z" />
      <path fill="#694035" d="M17 57h7v4h-9v-2h2zm15 0h7v2h2v2h-9z" />
      <path fill="#311b30" d="M15 25h23v3h5v9h-3v11h3v7H11v-6h3V37h-3v-9h4z" />
      <path fill="#8d2940" d="M15 29h23v10h-2v8h2v5H14v-3h2V39h-2V29z" />
      <path fill="#d74e4a" d="M15 29h6v9h-6zm16 2h7v6h-7zM20 44h5v7h-5z" />
      <path fill="#2a445e" d="M20 28h13v23H20z" />
      <path
        fill="#efb857"
        d="M19 30h2v21h-2zm13 0h2v22h-2zM13 51h27v2H13zM13 28h28v3H13z"
      />
      <path fill="#ffe991" d="M23 33h2v2h2v-3h2v3h2v-2h1v5h-9z" />
      <path fill="#3c202a" d="M17 11h20v12h-2v4h-5v3h-8v-3h-4v-5h-2v-7h1z" />
      <path fill="#bb6e4b" d="M18 14h16v6h-2v4H20v-3h-3v-4h1z" />
      <path fill="#ffca8b" d="M21 15h13v6H21zm4 5h5v3h-5z" />
      <path
        fill="#372035"
        d="M21 16h4v1h-1v2h-2v-2h-1zm8 0h4v1h-1v2h-2v-2h-1z"
      />
      <path
        fill="#f3d9ac"
        d="M19 21h7v2h-4v2h-4v-2h1zm10 0h6v2h2v2h-4v-2h-4zm-7 5h10v2H22z"
      />
      <path className="herald-lips" fill="#db7b63" d="M25 23h5v2h-5z" />
      <path fill="#341b30" d="M13 8h4V5h15v2h5v3h2v5H13z" />
      <path fill="#ba3344" d="M15 9h4V7h11v2h5v3H15z" />
      <path fill="#ffca60" d="M14 12h23v2H14zM15 10h4v5h-4z" />
      <path fill="#bf7146" d="M4 1h8v2h3v3h2v5h-3V9h-4V7H6V5H4z" />
      <path fill="#ffedad" d="M3 0h7v2h3v2h2v3h-4V5H7V3H3z" />
      <path fill="#291a2a" d="M5 33h11v3h5v10H9v-3H5z" />
      <path fill="#c94d44" d="M8 35h7v6H8z" />
      <path fill="#ffd290" d="M14 38h5v5h-5z" />
      <path fill="#442236" d="M6 31h12v2h-1v16h-4v-4h-3v4H7V33H6z" />
      <path fill="#ffe8b1" d="M7 32h10v2H7zm1 3h7v9H8z" />
      <path fill="#ad3941" d="M10 40h4v3h-4z" />
      <g className="herald-arm">
        <path fill="#341b30" d="M35 30h6v-3h3v-5h8v8h-2v6h-5v4H34z" />
        <path fill="#d34847" d="M36 32h7v-2h5v4h-5v3h-7z" />
        <path fill="#ffca60" d="M41 30h2v3h3v2h-4v-2h-1z" />
        <path fill="#ffc383" d="M45 24h5v4h-2v3h-3z" />
      </g>
    </svg>
  );
}

export function Speaker({
  voice,
  save,
  inScene,
}: {
  voice: Voice;
  save: GameSave;
  inScene?: boolean;
}) {
  const who = voice.id && save.enemies.find((f) => f.id === voice.id);
  return (
    <div className="arena-quote">
      {who ? (
        <FighterArt fighter={who} view="speaker" still />
      ) : (
        !inScene && voice.speaker === "Глашатай" && <Herald />
      )}
      <div>
        <b>{voice.speaker}</b>
        <span>{spokenLine(voice.line)}</span>
      </div>
    </div>
  );
}

export function Callout({
  voice,
  skip,
  save,
}: {
  voice: Voice;
  skip: () => void;
  save: GameSave;
}) {
  return (
    <div
      className="roll-call"
      data-herald={voice.speaker === "Глашатай"}
      role="status"
    >
      <div className="roll-banner">
        <Speaker voice={voice} save={save} inScene />
        <button type="button" className="plain-button" onClick={skip}>
          К бою ▸
        </button>
      </div>
    </div>
  );
}
