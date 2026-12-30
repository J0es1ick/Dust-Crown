import { memo } from "react";
import type {
  GameSave,
  EnemyProfile,
} from "../../../../gameplay/core/WorldTypes";
import { FighterArt } from "../equipment/components/Artwork/Artwork";
import { Dust } from "./NightWatch";
import type { WakeBeat } from "./Stories";
import "./styles/barracks.css";

// All the floor marks, the cast and the bed share the same 400 × 160 stage.
const Hall = memo(function Hall() {
  return (
    <svg
      className="barrack-hall"
      viewBox="0 0 400 160"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern
          id="barrack-stone"
          width="48"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#292336" d="M0 0h48v14H0z" />
          <path
            fill="#494052"
            d="M0 0h21v6H0zM22 0h26v6H22zM0 7h8v6H0zM9 7h22v6H9zM32 7h16v6H32z"
          />
          <path
            fill="#3b3348"
            d="M0 5h21v1H0zM22 3h26v3H22zM9 12h22v1H9zM32 11h16v2H32zM0 11h8v2H0z"
          />
          <path fill="#584958" d="M4 1h11v1H4zM10 8h6v1h-6zM36 8h12v1H36z" />
        </pattern>
        <pattern
          id="barrack-oak"
          width="94"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#402737" d="M0 0h94v18H0z" />
          <path
            fill="#805044"
            d="M0 0h60v8H0zM62 0h32v8H62zM0 9h20v8H0zM22 9h72v8H22z"
          />
          <path
            fill="#99634d"
            d="M0 0h60v1H0zM62 0h32v1H62zM0 9h20v1H0zM22 9h72v1H22zM30 13h21v1H30zM69 4h16v1H69z"
          />
          <path
            fill="#603a37"
            d="M4 5h22v1H4zM26 4h9v1H26zM56 2h2v2h-2zM24 13h2v2h-2zM56 15h28v1H56z"
          />
        </pattern>
        <linearGradient id="barrack-dawn" x2="0" y2="1">
          <stop stopColor="#7274a6" />
          <stop offset=".46" stopColor="#f79579" />
          <stop offset=".8" stopColor="#ffe99c" />
        </linearGradient>
        <g id="barrack-window">
          <path fill="#241c2a" d="M0 56V13h4V7h5V3h5V0h11v3h5v4h5v6h4v43z" />
          <path
            fill="url(#barrack-dawn)"
            d="M3 53V15h4V9h5V6h5V3h5v3h5v3h5v6h4v38z"
          />
          <path fill="#ffd291" d="M3 27h9v-2h7v4H3zM27 21h9v2h-9z" />
          <path
            fill="#81516b"
            d="M3 53V37h5v5h5v-8h2v-5h2v5h2v10h6v-8h11v17z"
          />
          <path
            fill="#392739"
            d="M18 2h3v52h-3zM3 20h33v2H3zM3 37h33v2H3zM-3 54h45v4H-3z"
          />
          <path fill="#ae6852" d="M-3 54h45v1H-3zM4 56h32v1H4z" />
        </g>
        <g id="barrack-beam">
          <path
            fill="#271c2b"
            d="M0 0h17v101H0zM-22 8H3v22H0v-5h-6v-5h-6v-5h-6z"
          />
          <path fill="#693a36" d="M2 0h12v96H2zM0 94h17v6H0z" />
          <path fill="#a26240" d="M12 0h2v96h-2zM6 37h1v41H6zM0 94h17v2H0z" />
          {[18, 78].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path fill="#312331" d="M0 0h17v7H0z" />
              <path fill="#6d5260" d="M0 1h16v3H0z" />
              <path fill="#dba366" d="M3 2h2v2H3zM11 2h2v2h-2z" />
            </g>
          ))}
        </g>
        <g id="kit">
          <path fill="#271e2c" d="M0 0h34v23H0z" />
          <path fill="#824239" d="M2 2h30v6H2zM2 10h30v10H2z" />
          <path fill="#c47d4a" d="M2 2h30v2H2zM2 10h30v1H2z" />
          <path fill="#503747" d="M5 0h4v21H5zM25 0h4v21h-4z" />
          <path fill="#e69f52" d="M14 6h6v6h-6z" />
        </g>
      </defs>
      <path fill="url(#barrack-stone)" d="M0 0h400v109H0z" />
      <path fill="#271c2b" d="M0 0h400v12H0zM0 89h400v15H0z" />
      <path fill="#633735" d="M0 2h400v5H0zM0 91h400v5H0z" />
      <path fill="#965a43" d="M0 7h400v1H0zM0 91h400v1H0z" />
      <path fill="url(#barrack-oak)" d="M0 99h400v61H0z" />
      <path fill="#2a1726" opacity=".45" d="M0 99h400v6H0z" />
      <use href="#barrack-window" x="23" y="23" />
      <use href="#barrack-window" x="103" y="23" />
      <use href="#barrack-window" x="182" y="23" />
      <use href="#barrack-window" x="345" y="23" />
      {[1, 73, 154, 235, 315, 390].map((x) => (
        <use key={x} href="#barrack-beam" x={x} />
      ))}
      <path
        fill="#271925"
        d="M257 100V38h6V27h7v-5h11v-5h9v5h10v5h7v11h5v62z"
      />
      <path
        fill="url(#barrack-dawn)"
        d="M262 99V40h5V29h7v-4h21v4h7v11h5v59z"
      />
      <path fill="#b46b6a" d="M262 93V65h8V53h4v16h8v-6h9v-9h5v18h11v21z" />
      <path fill="#83485a" d="M262 93V77h45v16z" />
      <path fill="#fff1ba" d="M262 96h45v3h-45zM278 40h29v2h-29z" />
      <path fill="#eea14d" d="M262 99h45l35 61H180z" opacity=".28" />
      <path
        fill="#ffd879"
        opacity=".21"
        d="M262 99h20l-56 61h-46zM301 99h6l35 61h-16z"
      />
      <use href="#kit" x="11" y="87" />
      <use href="#kit" x="45" y="90" />
      <path fill="#372536" d="M20 78h44v8H20zM114 85h34v15h-34z" />
      <path fill="#b66341" d="M21 79h42v2H21zM116 86h30v2h-30z" />
      <path fill="#3d2430" d="M338 64h50v7h-50zm0 26h50v10h-50z" />
      {[342, 355, 368, 381].map((x) => (
        <g key={x} transform={`translate(${x} 39)`}>
          <path fill="#211929" d="M1 0h3v13h5v4H5v35H0V17h-5v-4h6z" />
          <path fill="#9ea3aa" d="M1 17h3v34H1z" />
          <path fill="#ffcc72" d="M-4 14H8v2H-4zM1 0h3v3H1z" />
        </g>
      ))}
      <path
        fill="#ffcf83"
        opacity=".09"
        d="M103 76h39l-65 74H5zM182 76h39l-60 84H96z"
      />
    </svg>
  );
});
function Cot({ cover }: { cover?: "rest" | "seated" }) {
  return (
    <svg
      className="barrack-cot"
      viewBox="0 0 116 48"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      {cover === "rest" ? (
        <>
          <path fill="#381e31" d="M31 3v-6h4v-5h7v-3h15v2h7v3h9v3h12v-2h10v3h6v6h3v34H31z" />
          <path fill="#913746" d="M33 4v-5h4v-5h7v-3h11v2h7v3h9v3h16v-2h6v3h6v6h3v30H33z" />
          <path fill="#ba594a" d="M33 4v-5h4v-5h7v-3h11v2h7v3h9v3h16v-2h6v3h6v6h3v6H81v-2H67V8H51v3H33z" />
          <path fill="#702b3c" d="M33 18h5v18h-5zM47 8h4v10h2v18h-5V18h-1zM66 14h4v11h3v11h-7zM93 9h3v7h2v20h-5z" />
          <path fill="#e3935b" d="M44-9h11v2H44zM55-7h6v2h-6zM72 1h9v1h-9zM87-2h6v2h-6zM33 30h69v2H33z" />
          <path fill="#ffd388" d="M39 36V3h2v-5h2v-4h2v5h-2v5h-2v32zM33 30h14v2H33zM53 30h13v2H53zM73 30h20v2H73z" />
        </>
      ) : cover === "seated" ? (
        <>
          <path fill="#381e31" d="M26 14h5V9h6V6h9V3h15v3h9v2h14v1h12v3h5v26H26z" />
          <path fill="#ba594a" d="M28 16h5v-5h6V8h9V5h11v3h9v2h14v1h12v3h5v6H28z" />
          <path fill="#913746" d="M28 18h14v-3h14v2h15v2h28v17H28z" />
          <path
            fill="#702b3c"
            d="M39 19h3v17h-3zM58 14h4v22h-4zM82 21h3v15h-3zM93 14h3v22h-3z"
          />
          <path fill="#ffc272" d="M33 16h2v20h-2zM35 12h2v5h-2zM37 11h4v2h-4zM28 30h71v2H28z" />
          <path fill="#e3935b" d="M48 5h11v2H48zM39 8h7v1h-7zM61 8h5v1h-5z" />
        </>
      ) : (
        <>
          <path fill="#22172b" d="M1 43h112v5H1z" opacity=".6" />
          <path fill="#2c1f2c" d="M5 10h106v27H5zM0 0h8v45H0zM108 6h8v39h-8z" />
          <path fill="#a15b39" d="M2 2h4v41H2zM110 8h4v35h-4zM8 28h100v6H8z" />
          <path fill="#e39953" d="M2 2h4v3H2zM110 8h4v3h-4zM8 28h100v1H8z" />
          <path fill="#c79873" d="M8 12h100v13H8z" />
          <path fill="#f3cf96" d="M8 12h100v5H8z" />
          <path fill="#75434a" d="M8 13V5h5V2h25v3h6v10H8z" />
          <path fill="#ffe2b7" d="M9 12V6h5V3h23v4h5v5z" />
          <path fill="#e0aa7f" d="M9 10h6V8h4v2h15v2H9z" />
          <path fill="#381e31" d="M48 9h52v29H48z" />
          <path fill="#943744" d="M50 11h48v25H50z" />
          <path fill="#ba594a" d="M50 11h48v7H50z" />
          <path fill="#6d2b3c" d="M62 15h4v21h-4zM89 18h3v18h-3z" />
          <path fill="#f4ad62" d="M54 11h2v25h-2zM50 30h48v2H50z" />
        </>
      )}
      <path
        fill="#fff2cb"
        d="M77 14h2v1h-2zM83 11h2v1h-2zM86 16h1v1h-1zM80 17h1v1h-1zM88 13h2v1h-2z"
      />
    </svg>
  );
}

export function Barracks({
  beat,
  save,
  guide,
  memory,
}: {
  beat: WakeBeat;
  save: GameSave;
  guide?: EnemyProfile;
  memory?: React.ReactNode;
}) {
  const standing = beat.pose === "standing";
  const walking = beat.move === "leave" || beat.move === "follow";
  const ready = memory
    ? []
    : save.enemies
        .filter(
          (f) =>
            f.id !== guide?.id &&
            f.alive &&
            !f.missing &&
            f.retiredDay === undefined,
        )
        .slice(0, 2);
  return (
    <div
      className="barrack-shot"
      data-pose={beat.pose}
      data-move={beat.move}
      data-dark={beat.by === "unknown"}
    >
      <div className="barrack-set">
        <Hall />
        <svg
          className="barrack-bell"
          data-ringing={beat.sound === "bell" || beat.sound === "dawn"}
          viewBox="0 0 27 35"
          shapeRendering="crispEdges"
        >
          <path
            fill="#261b2d"
            d="M10 0h7v10h4v4h2v11h3v6h-9v3h-7v-3H1v-6h3V14h2v-4h4z"
          />
          <path fill="#b05931" d="M12 1h3v11h5v4h1v10h3v3H3v-3h3V16h2v-4h4z" />
          <path fill="#e89c44" d="M8 14h11v10H8zM3 26h21v2H3zM12 31h3v2h-3z" />
          <path fill="#ffe098" d="M8 15h3v8H8zM4 26h5v2H4zM10 12h6v1h-6z" />
          <path fill="#753333" d="M11 20h1v4h-1zM14 20h1v4h-1zM17 22h1v2h-1z" />
        </svg>
        {ready.map((f, i) => (
          <div key={f.id} className={"barrack-extra extra-" + i}>
            <FighterArt
              fighter={f}
              view="visitor"
              facing={i ? "rearLeft" : "back"}
            />
          </div>
        ))}
        <Cot />
        <div className="barrack-hero">
          <div
            className={beat.move === "follow" ? "walker is-walking" : undefined}
          >
            <FighterArt
              fighter={save.hero}
              bareheaded={!standing}
              view="visitor"
              facing={beat.move === "follow" ? "right" : "quarterRight"}
              visitorAction={beat.by === "hero" ? "talk" : undefined}
            />
          </div>
        </div>
        {beat.pose !== "standing" && <Cot cover={beat.pose} />}
        {memory && <div className="barrack-guide">{memory}</div>}
        {guide && (
          <div className="barrack-guide">
            <div
              key={beat.text}
              className={walking ? "walker is-walking" : undefined}
            >
              <FighterArt
                fighter={guide}
                view="visitor"
                facing={
                  walking ? "right" : beat.move === "turn" ? "side" : "diagonal"
                }
                visitorAction={beat.by === "guide" ? "talk" : undefined}
              />
            </div>
          </div>
        )}
        <Dust />
      </div>
    </div>
  );
}
