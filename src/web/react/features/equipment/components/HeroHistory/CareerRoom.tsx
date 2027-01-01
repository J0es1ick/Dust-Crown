import { useState, type ReactNode } from "react";
import { ARENAS } from "../../../../../../catalogs/WorldCatalog";
import type { RivalryRecord } from "../../../../../../gameplay/core/WorldTypes";
import { useGame } from "../../../../app/state/GameContext";
import { Interior } from "../Interior/Interior";
import { pageSlice } from "../../utils/model";
import { Pagination } from "../EquipmentShared/EquipmentShared";
import "./career.css";

type View = "board" | "cups" | "graves" | "rivals";

function Trophy({ shade }: { shade: string }) {
  return (
    <svg
      viewBox="0 0 16 17"
      width="16"
      height="17"
      y="0"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="#382436"
        d="M2 0h12v2h2v6h-3v2h-2v2h2v2h1v3H2v-3h1v-2h2v-2H3V8H0V2h2z"
      />
      <path
        fill={shade}
        d="M3 1h10v2h2v4h-3v1h-2v2H9v2h2v1H5v-1h2v-2H6V8H4V7H1V3h2zM2 4v2h2V4zm10 0v2h2V4z"
        fillRule="evenodd"
      />
      <path
        fill="#fff6bb"
        d="M3 1h10v1H3zm2 2h2v4H5zm2 4h1v1H7zm0 4h1v1H7zM4 13h8v1H4z"
      />
      <path fill="#884333" d="M11 3h1v4h-2v1H9V6h2zM3 14h10v2H3z" />
      <path fill="#ffbc51" d="M6 14h4v1H6z" />
    </svg>
  );
}

function useWins() {
  const { game } = useGame();
  const hero = game.save.hero;
  const wins = ARENAS.map((arena, i) => ({
    name: arena.name,
    count: hero.arenaWins[i] ?? 0,
  }));
  if (game.isFeatureUnlocked("crown-league") || hero.crownLeagueWins)
    wins.push({ name: "Лига короны", count: hero.crownLeagueWins });
  return wins;
}

function Cabinet({ large = false }: { large?: boolean }) {
  const wins = useWins();
  const metal = [
    "#d68948",
    "#a9bdcb",
    "#e5b553",
    "#7fc6a3",
    "#b291cb",
    "#ffce61",
    "#e47a4d",
  ];
  if (!large)
    return (
      <svg
        className="cabinet-art"
        aria-hidden="true"
        viewBox="0 0 98 144"
        preserveAspectRatio="xMidYMax meet"
        shapeRendering="crispEdges"
      >
        <path
          fill="#241823"
          d="M1 142V12h7V8h16V5h14V1h22v4h14v3h16v4h7v130H85v-4H13v4z"
        />
        <path
          fill="#8d5135"
          d="M4 139V15h7v-4h16V8h14V4h16v4h14v3h16v4h7v124h-6v-4H10v4z"
        />
        <path fill="#b57743" d="M9 19v-3h5v-3h15v-3h14V7h12v3h14v3h15v3h5v3z" />
        <path fill="#42262a" d="M5 19h88v4H5zm4 4h80v87H9zm0 90h80v21H9z" />
        <path fill="#d29552" d="M4 18h90v2H4zm0 5h2v109H4zm86 0h2v109h-2z" />
        <path fill="#593329" d="M10 24h78v84H10z" />
        {[11, 50].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path fill="#2c1d24" d="M0 24h37v84H0z" />
            {[0, 1, 2, 3].map((i) => {
              const row = i + (x === 11 ? 0 : 4);
              const count = wins[row]?.count ?? 0;
              return (
                <g key={i} transform={"translate(0 " + (24 + i * 21) + ")"}>
                  <path fill="#47302a" d="M1 3h35v15H1z" />
                  <path fill="#71432c" d="M1 16h35v2H1z" />
                  <path fill="#c69455" d="M0 18h37v2H0z" />
                  {row === 7 ? (
                    <path
                      fill="#b78348"
                      d="M3 5h4v13H3zm6 2h3v11H9zm6-3h4v14h-4zm8 7h11v3H23zm-2 4h14v3H21z"
                    />
                  ) : (
                    Array.from({ length: Math.min(count, 3) }, (_, n) => (
                      <g
                        key={n}
                        transform={
                          "translate(" +
                          (count === 1
                            ? 11
                            : count === 2
                              ? 3 + n * 16
                              : n * 12) +
                          " 5) scale(.75)"
                        }
                      >
                        <Trophy shade={metal[row]} />
                      </g>
                    ))
                  )}
                </g>
              );
            })}
            <path fill="#ab673e" d="M1 115h35v16H1z" />
            <path fill="#834c32" d="M3 117h31v12H3z" />
            <path fill="#462433" d="M14 121h10v5H14z" />
            <path fill="#deb767" d="M15 121h8v3h-8z" />
          </g>
        ))}
        <path
          fill="#ffce73"
          d="M48 7h2v3h3v2h-3v3h-2v-3h-3v-2h3zM6 110h86v2H6z"
        />
      </svg>
    );
  return (
    <div className="cupboard close-up">
      {wins.map(({ name, count }, row) => (
        <div className="cup-shelf" key={name}>
          <div>
            {name} <b>× {count}</b>
          </div>
          <span className="cup-display" aria-hidden="true">
            {Array.from({ length: Math.min(count, 3) }, (_, i) => (
              <Trophy key={i} shade={metal[row]} />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function Cemetery({ records }: { records: RivalryRecord[] }) {
  const [page, setPage] = useState(0);
  const [selected, select] = useState<string>();
  const shown = pageSlice(records, page, 12);
  const focus = shown.items.find((r) => r.enemyId === selected);
  return (
    <div className="memorial" id="hero-necrology">
      <div className="burial-ground">
          <div className="rainfall" aria-hidden="true"/>
        <svg
          className="inside-art"
          aria-hidden="true"
          viewBox="0 0 360 200"
          shapeRendering="crispEdges"
          preserveAspectRatio="none"
        >
          <path fill="#475276" d="M0 0h360v200H0z" />
          <path fill="#807ba1" d="M0 25h360v50H0z" />
          <path fill="#b4909e" d="M0 38h360v37H0z" />
          <path
            fill="#ffd7a3"
            d="M243 15h18v4h4v4h4v17h-4v4h-4v4h-18v-4h-4v-4h-4V23h4v-4h4z"
          />
          <path
            fill="#e1afb1"
            d="M177 30h25v-4h11v-3h10v5h15v3h15v2h-76zm86-12h16v-4h19v3h26v3h-61z"
          />
          <path
            fill="#615b79"
            d="M0 28l60 20 18-9 44 14 29-20 23 14 45 13 40-20 28 5 37-27 36 8v62H0z"
          />
          <path fill="#343a54" d="M0 41l105 19 75-6 28 7 87-12 65-10v95H0z" />
          {Array.from({ length: 32 }, (_, i) => (
            <g
              key={i}
              transform={
                "translate(" + i * 12 + " " + (18 + ((i * 19) % 23)) + ")"
              }
            >
              <path
                fill={i % 3 ? "#27394b" : "#1d303e"}
                d="M0 0h2v8h2v5h2v4h-2v3h4v6H6v3h4v6H7v4h5v8H-9v-7h4v-4h-3v-6h4v-4h-2v-5h4v-4h-2v-4h2V8h2z"
              />
            </g>
          ))}
          <path fill="#162435" d="M0 62h360v9H0z" />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              fill="#1c2335"
              key={i}
              transform={"translate(" + i * 6 + " 51)"}
              d="M0 18V4h-1V2h1V0h1v2h1v2H1v5h6v1H1v8z"
            />
          ))}
          <path fill="#354a50" d="M0 69h360v131H0z" />
          <path
            fill="#41585a"
            d="M0 76h360v42l-96-16-116 9L0 99zm0 82 360-24v66H0z"
          />
          <path
            fill="#52625c"
            d="M0 81h360v5H0zm0 39h360v9H0zm0 44h360v11H0z"
          />
          <path
            fill="#756964"
            d="M175 69h10l10 40-3 17 10 54 6 20h-57l8-40 7-21-2-26z"
          />
          <path
            fill="#5a5657"
            d="M175 79h10v3h-10zm-4 22h12v3h-12zm5 18h15v4h-15zm-8 19h17v4h-17zm-6 28h23v5h-23zm14 13h20v7h-20z"
          />
          <path fill="#223339" d="M0 69h54v4H0zm213 0h146v5H213z" />
          <path
            fill="#171e2e"
            d="M161 72V49h-2v-3h3v-6h2v6h3v3h-2v23zm34 0V49h-2v-3h3v-6h2v6h3v3h-2v23zM162 48v-9h5v-5h7v-3h12v3h7v5h5v9h-3v-7h-5v-5h-20v5h-5v7z"
          />
          <path fill="#e8a65f" d="M161 50h4v6h-4zm34 0h4v6h-4z" />
          {Array.from({ length: 345 }, (_, i) => (
            <path
              key={i}
              fill={["#607264", "#2b4044", "#61736b", "#364345"][i % 4]}
              d={
                "M" +
                (((i * 53) % 331) + (i % 2 ? 29 : 0)) +
                " " +
                (74 + ((i * 31 + Math.floor(i / 11) * 7) % 126)) +
                "h" +
                ((i % 8) + 1) +
                "v1h-3v-2h-1v1z"
              }
            />
          ))}
          {[false, true].map((flip) => (
            <g
              key={String(flip)}
              transform={flip ? "translate(360) scale(-1 1)" : undefined}
            >
              <path
                fill="#222332"
                d="M0 110V0h19v16l12 9 10-13 3 3-9 13 24-4 1 4-23 6-16 30 3 33 12 13H21l-7-5-7 7z"
              />
              <path
                fill="#433947"
                d="M8 92V48l6-18 10 5 5-4-7 13-7 10-2 28 3 18z"
              />
              <path
                fill="#283341"
                d="M0 0h74v7h14v10H64v6H49v-7H29v5H17v8H0zM0 194v-41h9v-6h13v13h10v8h9v7h14v8h12v11h12v6H0z"
              />
              <path
                fill="#384850"
                d="M0 0h45v4H33v7H12v3H0zm0 149h9v7h8v8h12v6H10v-6H0zm34 26h11v5H34zm21 13h10v3H55z"
              />
            </g>
          ))}
        </svg>
        <div className="plot-grid">
          {shown.items.map((r, i) => {
            const row = Math.floor(i / 4);
            const col = i % 4;
            return (
              <button
                type="button"
                className="headstone"
                aria-label={r.name}
                key={r.enemyId}
                onClick={() => select(r.enemyId)}
                aria-pressed={focus === r}
                style={{
                  left:
                    50 + [-29, -12, 12, 29][col] * (0.94 + row * 0.085) + "%",
                  bottom: [46, 25, 2][row] + "%",
                  height: [15, 19, 23][row] + "%",
                  width: [14, 16, 19][row] + "%",
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 54 46"
                  preserveAspectRatio="xMidYMax meet"
                  shapeRendering="crispEdges"
                >
                  <path
                    fill="#1e343a"
                    d="M1 40h8v-4h25v2h12v2h5v2H40v2H11v-2H1z"
                  />
                  <path
                    fill="#27353d"
                    d="M10 40v-5h4V12h3V8h5V5h10v3h5v4h3v23h4v5z"
                  />
                  <path
                    fill={["#606b74", "#727577", "#68747b"][i % 3]}
                    d="M12 38v-2h4V13h3V9h5V7h6v2h5v4h3v23h4v2z"
                  />
                  <path
                    fill="#939497"
                    d="M16 33V13h3V9h5V7h6v2h-5v2h-5v4h-2v18zm-3 2h25v1H13z"
                  />
                  <path
                    fill="#3c4954"
                    d="M26 14h2v3h4v2h-4v5h-2v-5h-4v-2h4zM21 27h12v1H21zm2 3h8v1h-8z"
                  />
                  <path
                    fill="#374b46"
                    d="M7 39v-7h2v3h3v-7h3v6h3v-2h4v7h12v-3h4v-5h2v4h4v-5h2v10H7z"
                  />
                  <path
                    fill="#657754"
                    d="M8 40v-4h3v2h3v-5h2v6h2v-2h2v4zm29 2v-6h2v3h3v-6h2v7h2v2z"
                  />
                  {focus === r ? (
                    <g className="grave-candle">
                      <path fill="#fff3c1" d="M39 32h4v8h-4z" />
                      <path fill="#ffc056" d="M39 30v-3h1v-3h2v3h1v3z" />
                    </g>
                  ) : (
                    <path fill="#b49667" d="M39 32h2v3h-2z" />
                  )}
                </svg>
              </button>
            );
          })}
        </div>
      </div>
      <div className="epitaph" aria-live="polite">
        {focus ? (
          <>
            <strong>{focus.name}</strong> · день гибели {focus.lastMetDay}
            <span>
              {focus.deathRank
                ? (focus.deathRank.league === "elite"
                    ? "Элита"
                    : "Мировой рейтинг") +
                  " · №" +
                  focus.deathRank.position
                : "Место в рейтинге не записано в старом сохранении"}
            </span>
            <span>
              {focus.firstMetDay && "Первый бой · день " + focus.firstMetDay + " · "}
              Счёт встреч {focus.wins} – {focus.losses}
              {!!(focus.finalWins || focus.finalLosses) && " · Финалы " + (focus.finalWins ?? 0) + " – " + (focus.finalLosses ?? 0)}
            </span>
          </>
        ) : records.length ? (
          "Выберите надгробие, чтобы прочесть имя."
        ) : (
          "В этой карьере ещё нет смертельных побед."
        )}
      </div>
      <Pagination
        {...shown}
        onChange={(n) => {
          select(undefined);
          setPage(n);
        }}
      />
    </div>
  );
}

export function CareerRoom({
  children,
  rivals,
  dead,
}: {
  children: ReactNode;
  rivals: ReactNode;
  dead: RivalryRecord[];
}) {
  const [view, setView] = useState<View>();
  const { game, navigate } = useGame();
  const wins = useWins();
  const total = wins.reduce((n, w) => n + w.count, 0);
  const title =
    view === "board"
      ? "Доска достижений"
      : view === "cups"
        ? "Шкаф с кубками"
        : view === "graves"
          ? "Кладбище"
          : view === "rivals"
            ? "Личные встречи"
            : "Карьера";
  return (
    <section className="quarters" data-view={view}>
      <div className="room-header">
        <button
          type="button"
          onClick={() => (view ? setView(undefined) : navigate("map"))}
        >
          ← {view ? "В комнату" : "На карту"}
        </button>
        <h1>{title}</h1>
        <span>День {game.save.worldDay}</span>
      </div>
      <div className="room-stage">
        <div className="room-camera" inert={!!view}>
          <Interior variant="room" />
          <button
            type="button"
            className="room-object records-board"
            onClick={() => setView("board")}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 96 76"
              preserveAspectRatio="none"
              shapeRendering="crispEdges"
            >
              <path fill="#241926" d="M0 0h96v76H0z" />
              <path fill="#a76337" d="M2 2h92v72H2z" />
              <path fill="#57302d" d="M5 5h86v66H5z" />
              <path fill="#244143" d="M7 7h82v62H7z" />
              <path fill="#315053" d="M9 9h80v60H9z" />
              <path
                fill="#ffcc73"
                d="M3 3h90v1H3zm0 68h90v1H3zM13 18h28v2H13zm0 5h19v1H13zM16 55V44h4v11zm7 0V39h4v16zm7 0V33h4v22zm7 0V29h4v26z"
              />
              <path
                fill="#b8d5bb"
                d="M13 58h31v1H13zM50 52h32v1H50zm0 5h21v1H50zm0 4h28v1H50z"
              />
              <path fill="#c59861" d="M48 13h23v26H48z" />
              <path fill="#f3d9a1" d="M62 19h20v26H62z" />
              <path
                fill="#914436"
                d="M56 11h4v4h-4zm14 6h4v4h-4zM65 26h13v1H65zm0 4h10v1H65zm6 6h6v6h-6z"
              />
            </svg>
            <span>Статистика</span>
          </button>
          <button
            id="hero-rivalries"
            type="button"
            className="room-object rivals-board"
            onClick={() => setView("rivals")}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 96 54"
              preserveAspectRatio="none"
              shapeRendering="crispEdges"
            >
              <path fill="#221928" d="M0 0h96v54H0z" />
              <path fill="#b17140" d="M2 2h92v50H2z" />
              <path fill="#5c3431" d="M4 5h88v44H4z" />
              <path
                fill="#7f4632"
                d="M6 7h84v9H6zm0 10h84v9H6zm0 10h84v9H6zm0 10h84v9H6z"
              />
              <path fill="#f3b864" d="M3 2h90v1H3zm0 47h90v1H3z" />
              {[12, 37, 62].map((x, i) => (
                <g
                  key={x}
                  transform={"translate(" + x + " " + [11, 7, 10][i] + ")"}
                >
                  <path fill="#422433" d="M2 2h23v34H2z" />
                  <path
                    fill={i === 1 ? "#fbe2a9" : "#c9935e"}
                    d="M0 0h22v33H0z"
                  />
                  <path fill="#693333" d="M3 26h16v1H3zm3 3h10v1H6z" />
                  <path
                    fill={["#5e3d39", "#42404a", "#874730"][i]}
                    d="M3 23v-5h3v-2h3v-2H7V7h2V5h5v2h2v7h-3v2h3v2h3v5z"
                  />
                  <path fill="#a33725" d="M9 -1h5v4H9z" />
                  <path fill="#ffd482" d="M9 -1h3v2H9z" />
                </g>
              ))}
            </svg>
            <span>Соперники</span>
          </button>
          <button
            type="button"
            className="room-object lookout"
            onClick={() => setView("graves")}
          >
            <span>Кладбище · {dead.length}</span>
          </button>
          <button
            type="button"
            className="room-object trophies"
            onClick={() => setView("cups")}
          >
            <Cabinet />
            <span>Кубки · {total}</span>
          </button>
          <div className="name-carving">{game.save.hero.name}</div>
        </div>
        {view && (
          <div
            className={"room-focus view-" + view}
            key={view}
            tabIndex={0}
            role="region"
            aria-label={title}
          >
            {view === "graves" ? (
              <Cemetery records={dead} />
            ) : view === "cups" ? (
              <Cabinet large />
            ) : view === "rivals" ? (
              rivals
            ) : (
              <div className="chalk-panel">
                {children}
                <div>
                  <h2>Победы по турнирам</h2>
                  {wins.map((w) => (
                    <div key={w.name}>
                      <span>{w.name}</span>
                      <b>{w.count}</b>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
