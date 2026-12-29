import { memo, useState, useLayoutEffect, useRef } from "react";
import { useGame } from "../../app/state/GameContext";
import { css } from "../../shared/ui/common";
import { CharacterArt } from "../equipment/components/Artwork/Artwork";
import { equipmentIndex } from "../equipment/utils/model";
import {
  useWalk,
  strideMs,
} from "../map/components/MapShortcuts/visit/useWalk";
import {
  archiveStops,
  canRead,
  traces,
  type Trace,
} from "../../../../gameplay/progression/Traces";
import { Dialogue } from "./Scene";

import "../map/components/MapShortcuts/visit/visit.css";
import "./archive.css";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const stacks = [
  "#823e43",
  "#aa6439",
  "#396469",
  "#65527b",
  "#ba8a50",
  "#486588",
];
export const Hall = memo(function Hall({ foreground = true }: {foreground?:boolean}) {
  return (
    <svg
      viewBox="0 0 360 202"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="archive-art"
    >
      <defs>
        <pattern
          id="royal-stone"
          width="36"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#342b40" d="M0 0h36v14H0z" />
          <path
            fill="#514458"
            d="M0 0h17v6H0zM18 0h17v6H18zM-9 7H8v6H-9zM9 7h17v6H9zM27 7h9v6H27z"
          />
          <path fill="#625564" d="M1 0h15v1H1zM10 7h14v1H10z" />
        </pattern>
        <pattern
          id="slates"
          width="44"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#43384d" d="M0 0h44v22H0z" />
          <path
            fill="#655569"
            d="M0 0h21v10H0zM22 0h21v10H22zM0 11h10v10H0zM11 11h21v10H11zM33 11h11v10H33z"
          />
          <path fill="#786776" d="M1 0h19v1H1zm11 11h19v1H12zm13-7h4v1h-4z" />
        </pattern>
        <linearGradient id="glass" x2="0" y2="1">
          <stop stopColor="#383863" />
          <stop offset="1" stopColor="#ffc288" />
        </linearGradient>
        <radialGradient id="candle">
          <stop stopColor="#ffba58" stopOpacity=".73" />
          <stop offset="1" stopColor="#f19429" stopOpacity="0" />
        </radialGradient>
        <g id="shelf">
          <path fill="#231927" d="M-31-68h62V0h-62z" />
          <path
            fill="#9d5940"
            d="M-30-67h60v3h-60zM-29-64h3v61h-3zm55 0h3v61h-3z"
          />
          {range(4).map((j) => (
            <g key={j} transform={"translate(-25 " + (-51 + j * 14) + ")"}>
              {range(12).map((i) => (
                <g key={i} transform={"translate(" + i * 4 + " 0)"}>
                  <rect
                    y={-7 - ((i * 7 + j) % 5)}
                    height={7 + ((i * 7 + j) % 5)}
                    width="3"
                    fill={stacks[(i * 13 + j * 7 + Math.floor(i / 4)) % 6]}
                  />
                  <path fill="#eaba70" d="M0-6h3v1H0zm0 4h3v1H0z" />
                </g>
              ))}
              <path fill="#693638" d="M-1 0h52v3H-1z" />
              <path fill="#b5774e" d="M-1 0h52v1H-1z" />
            </g>
          ))}
          <path fill="#74403a" d="M-30-6h60v4h-60z" />
          <path fill="#b7794b" d="M-30-6h60v1h-60z" />
        </g>
        <g id="lamp">
          <circle r="23" fill="url(#candle)" />
          <path
            fill="#382536"
            d="M-1-26h2v18h2v2h2v12H2v3h-4V6h-3V-6h2v-2h2z"
          />
          <path fill="#ed904b" d="M-3-4h6v8h-6z" />
          <path fill="#ffe393" d="M-2-3h4v6h-4z" />
        </g>
        <g id="seal">
          <path fill="none" stroke="#dc985a" d="M0-9l13 9L0 9-13 0z" />
          <path fill="#fbca7a" d="M-6-3l4 2 2-4 2 4 4-2-1 6H-5z" />
        </g>
      </defs>
      <path fill="url(#royal-stone)" d="M0 0h360v100H0z" />
      <path fill="url(#slates)" d="M0 88h360v114H0z" />
      <path fill="#2c2336" d="M0 83h360v7H0zM0 0h360v8H0z" />
      <path fill="#3c273c" d="M6 97h348v43H224v62h-88v-62H6z" />
      <path
        fill="#883442"
        stroke="#cc8a51"
        strokeWidth="2"
        d="M10 101h340v35H220v68h-80v-68H10z"
      />
      <path
        fill="none"
        stroke="#c0774a"
        d="M14 105h332v27H216v72h-72v-72H14z"
      />
      {[160, 180, 200].map((x) => (
        <path key={x} fill="#913a45" d={"M" + (x - 10) + " 106h11v96h-11z"} />
      ))}
      {[35, 80, 125, 180, 235, 280, 325].map((x) => (
        <use key={x} href="#seal" x={x} y="118" />
      ))}
      {[153, 183].map((y) => (
        <use key={y} href="#seal" x="180" y={y} />
      ))}
      {[27, 67, 180, 293, 333].map((x) => (
        <g key={x} transform={"translate(" + x + " 31)"}>
          <path
            fill="url(#glass)"
            stroke="#2c243a"
            strokeWidth="3"
            d="M-13 40V-5h3v-4h5v-4H5v4h5v4h3v45z"
          />
          <path
            fill="#443044"
            d="M-1-13h2v54h-2zM-13 4h26v2h-26zM-13 26h26v2h-26z"
          />
        </g>
      ))}
      {[2, 87, 143, 217, 273, 358].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path fill="#2c2134" d="M-9 6h18v9H6v63h4v10h-20V78h4V15h-3z" />
          <path fill="#827073" d="M-4 15h8v64h-8zM-8 9H8v4H-8zm0 72H8v5H-8z" />
          <path fill="#dab178" d="M-7 12H7v2H-7zm0 67H7v2H-7zM-4 15h2v63h-2z" />
        </g>
      ))}
      {[115, 245].map((x) => (
        <use key={x} href="#shelf" x={x} y="89" />
      ))}
      <path
        fill="#261b2c"
        stroke="#a46745"
        strokeWidth="3"
        d="M282 86V43h4v-6h6v-5h9v-5h11v5h9v5h6v6h4v43z"
      />
      {range(7).map((i) => (
        <rect
          key={i}
          fill={i % 2 ? "#63353a" : "#703b38"}
          x={286 + i * 6}
          y={45 - Math.min(i, 6 - i) * 4}
          height={40 + Math.min(i, 6 - i) * 4}
          width="5"
        />
      ))}
      <path
        fill="#302436"
        d="M285 54h18v4h-18zm24 0h18v4h-18zm-24 19h18v4h-18zm24 0h18v4h-18z"
      />
      <path fill="#ce9157" d="M302 61h9v10h-9z" />
      <path fill="#291e2c" d="M305 63h3v5h-3z" />
      {[12, 83, 147, 213, 277, 348].map((x) => (
        <use key={x} href="#lamp" x={x} y="33" />
      ))}
      <path fill="#281927" d="M147 76h66v19h-66zM31 77h46v18H31z" />
      <path fill="#99503a" d="M149 79h62v13h-62zM33 79h42v13H33z" />
      <path fill="#ce8550" d="M147 77h66v3h-66zM31 78h46v3H31z" />
      {foreground && [12, 280].map((x) => (
        <g key={x} transform={"translate(" + x + " 183)"}>
          <use href="#shelf" transform="scale(.85 .47) translate(31 0)" />
          <use href="#shelf" transform="scale(.85 .47) translate(49 10)" />
        </g>
      ))}
    </svg>
  );
});

export function Scribe() {
  return (
    <svg
      viewBox="0 0 40 40"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="royal-scribe"
    >
      <path
        fill="#271c2b"
        d="M2 40V29h5v-4h6v-4h-3V8h3V5h3V3h8v2h3v3h3v13h-3v4h6v4h5v11z"
      />
      <path fill="#763741" d="M4 40V30h5v-3h21v3h6v10z" />
      <path
        fill="#e8aa55"
        d="M9 27h3v4h3v4h3v4h-3v-3h-3v-4H9zm22 0h-3v4h-3v4h-3v4h3v-3h3v-4h3z"
      />
      <path fill="#96858b" d="M11 19V9h3V6h12v3h3v10h-2v7h-3v4h-8v-4h-3v-7z" />
      <path
        fill="#efe1c8"
        d="M12 16V9h3V6h10v3h3v7h-2v8h-2v3h-2v3h-4v-3h-2v-3h-2v-8z"
      />
      <path fill="#d58c64" d="M14 11h12v9H14z" />
      <path fill="#ffc48b" d="M15 10h10v8H15z" />
      <path
        fill="#332038"
        d="M14 14h5v1h2v-1h5v4h-5v-2h-2v2h-5zM18 21h4v1h-4z"
      />
      <path fill="#94c2c7" d="M15 15h3v2h-3zm7 0h3v2h-3z" />
      <path fill="#f3c583" d="M0 37h40v3H0zM5 33h6v4H5zm23 0h6v4h-6z" />
    </svg>
  );
}
export function Book() {
  return (
    <svg
      viewBox="0 0 56 26"
      shapeRendering="crispEdges"
      className="royal-book"
      aria-hidden="true"
    >
      <path fill="#421f36" stroke="#b87746" d="M0 3h56v21H32v2h-8v-2H0z" />
      {[false, true].map((f) => (
        <g
          key={String(f)}
          transform={f ? "translate(56) scale(-1 1)" : undefined}
        >
          <path fill="#c49869" d="M3 3h21v2h4v18h-4v-2H3z" />
          <path fill="#f9da9e" d="M4 1h19v1h4v19h-3v-2H4z" />
          <path
            fill="#8f5446"
            d="M7 5h14v1H7zm0 3h16v1H7zm0 3h12v1H7zm0 3h14v1H7z"
          />
        </g>
      ))}
    </svg>
  );
}
const spots = [
  { x: 15, y: 52 },
  { x: 50, y: 52 },
  { x: 85, y: 52 },
  { x: 50, y: 65 },
];
const furniture = [
  { kind: "shelf", x: 12, y: 89, w: 21, h: 13 },
  { kind: "shelf", x: 87, y: 89, w: 21, h: 13 },
];
export function Archive({
  open,
  paused,
}: {
  open: (id: Trace) => void;
  paused: boolean;
}) {
  const { game } = useGame(),
    s = game.save,
    hero = s.hero;
  const [locked, setLocked] = useState(false);
  const stops = [...archiveStops, "index"] as const;
  function inspect(i: number) {
    const id = stops[i];
    if (id === "index") return show(true);
    if (canRead(s, id)) open(id);
    else setLocked(true);
  }
  const [index, show] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!paused)
      room.current
        ?.querySelector<HTMLElement>(
          index ? ".archive-return" : locked ? ".next" : ".archive-stop",
        )
        ?.focus({ preventScroll: true });
  }, [index, paused, locked]);
  const w = useWalk(
    spots,
    furniture,
    paused || index || locked,
    inspect,
    "royal-archive",
  );
  return (
    <div className="archive-room visit" ref={room} inert={paused}>
      <div
        className="street"
        ref={w.field}
        onClick={w.floor}
        inert={paused || locked || index}
      >
        <Hall />
        {["Knight", "Archer", "Monk"].map((c, i) => (
          <div
            className="archive-portrait"
            key={c}
            style={{ left: 8 + i * 7 + "%" }}
          >
            <CharacterArt
              classId={c as "Knight" | "Archer" | "Monk"}
              view="portrait"
              items={[]}
              appearance={{
                hairStyle: i === 1 ? 3 : 1,
                faceStyle: i === 0 ? 0 : 1,
                hairColor: i === 2 ? 2 : 4,
                beardStyle: i === 0 ? 1 : 0,
              }}
              className="portrait-king"
            />
          </div>
        ))}
        {stops.map((id, i) => (
          <button
            key={id}
            className="archive-stop"
            data-near={w.near === i || undefined}
            style={{ left: spots[i].x + "%", top: i === 3 ? "65%" : "48%" }}
            onClick={() => inspect(i)}
          >
            {i === 0 && <Book />}
            {i === 1 && <Scribe />}
            <span>
              {id === "index" ? "Ваши находки" : traces[id]}
              {id !== "index" && s.traces?.read[id] ? " ✓" : ""}
            </span>
          </button>
        ))}
        <div
          className="traveller"
          ref={w.avatar}
          style={css({ "--pace": strideMs + "ms" })}
        >
          <CharacterArt
            className={"walker" + (w.walking ? " is-walking" : "")}
            facing={w.facing}
            classId={hero.classId}
            appearance={hero.appearance}
            marks={hero.scarIds}
            items={equipmentIndex(hero).equipped}
          />
        </div>
      </div>
      <div className="archive-title">Королевский архив</div>
      {locked && (
        <Dialogue
          lines={[
            ["Писарь", "Сначала прочти книгу чемпионов и попроси у меня ключ."],
          ]}
          finish={() => setLocked(false)}
          label="Понятно"
        />
      )}
      {index && (
        <div className="trace-index">
          <button className="archive-return" onClick={() => show(false)}>
            ← В зал
          </button>
          <h2>Следы прошлого</h2>
          {(Object.keys(traces) as Trace[])
            .filter((id) => s.traces?.read[id])
            .map((id) => (
              <button
                key={id}
                onClick={() => {
                  show(false);
                  open(id);
                }}
              >
                {traces[id]}
                <small>День {s.traces?.read[id]}</small>
              </button>
            ))}
          {!Object.keys(s.traces?.read ?? {}).length && (
            <p>
              Прочти книгу на столе у портретов. Здесь можно будет перечитать
              разговоры и находки.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
