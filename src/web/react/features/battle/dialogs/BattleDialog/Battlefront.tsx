import { memo, useMemo } from "react";
import type {
  BannerClash,
  ClashRound,
  EnemyProfile,
} from "../../../../../../gameplay/core/WorldTypes";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import "./battlefront.css";

const Soldier = memo(FighterArt);
const Street = memo(function Street() {
  return (
    <>
      <svg
        className="siege-ground"
        viewBox="0 0 448 188"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <path fill="#644859" d="M0 0h448v188H0z" />
        <path fill="#985a52" d="M0 39h448v58H0z" />
        <path fill="#dc7951" d="M0 64h448v36H0z" />
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            fill="#3b3041"
            transform={
              "translate(" + i * 29 + " " + (31 + ((i * 31) % 25)) + ")"
            }
            d="M0 64V26h6V15h2V5h2v10h2v11h3V16h3v3h3v-3h3v15h6v36z"
          />
        ))}
        <path fill="#5b3b40" d="M0 90h448v98H0z" />
        <path fill="#8f5844" d="M0 98h448v90H0z" />
        <path fill="#a96b4a" d="M0 102h448v86H0z" />
        <path fill="#c2895a" d="M0 117h448v71H0z" />
        <path fill="#d89c64" d="M0 136h448v52H0z" />
        <path fill="#e1ae74" d="M0 160h448v28H0z" />
        <path fill="#925e47" d="M0 180h448v8H0z" />
        <path fill="#5b3b40" d="M0 184h448v4H0z" />
        {Array.from({ length: 8 }, (_, i) => {
          const y = 100 + i * 7 + i * i * 0.6;
          return (
            <g
              key={i}
              transform={"translate(0 " + y + ")"}
              fill="#77423b"
              opacity=".32"
            >
              <path d="M0 0h448v1H0z" />
              {Array.from({ length: 20 }, (_, j) => (
                <path
                  key={j}
                  d={
                    "M" +
                    (j * (22 + 3 * i) - i * 1.6 - (i % 2 ? 7 : 2)) +
                    " 0h1v" +
                    (7 + 1.3 * i) +
                    "h-1zm4 3h" +
                    (((j * i) % 11) + 2) +
                    "v1h-" +
                    (((j * i) % 11) + 2) +
                    "z"
                  }
                />
              ))}
            </g>
          );
        })}
        {Array.from({ length: 70 }, (_, i) => (
          <path
            key={i}
            transform={
              "translate(" +
              ((i * 97) % 448) +
              " " +
              (103 + ((i * 137) % 76)) +
              ")"
            }
            fill={i % 3 ? "#ffdb8d" : "#573540"}
            opacity=".5"
            d={i % 3 ? "M0 0h6v1H0z" : "M0 0h3v2H0zm5 1h2v1H5z"}
          />
        ))}
      </svg>
      <div className="burning-quarter">
        <svg
          viewBox="0 0 480 106"
          preserveAspectRatio="xMidYMax slice"
          shapeRendering="crispEdges"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={"translate(" + (i * 50 - 10) + " 105)"}>
              <g transform={"scale(1 " + (i % 3 === 0 ? 1 : 0.8) + ")"}>
                <path
                  fill="#312430"
                  d="M1 0v-31h-3v-7h6v-8h8v-6h5v-6h6v-5h7v5h5v-8h7v20h4v8h6v7h-3V0z"
                />
                <path
                  fill="#ae5034"
                  d="M1-36h6v-8h7v-6h5v-6h5v-4h4v5h5v6h6v5h5v8h6v3H1z"
                />
                <path
                  fill="#693538"
                  d="M3-38h44v3H3zm6-6h33v2H9zm8-5h17v2H17zm3-5h11v2H20z"
                />
                <path fill="#a86548" d="M4-30h42v27H4z" />
                <path
                  fill="#4a2a30"
                  d="M4-17h42v2H4zm2-14h3V0H6zm34 0h3V0h-3zm-21 0h3v31h-3zm9 0h3v31h-3zM10-27h8v8h-8zm22 0h7v8h-7zM11-11h6v7h-6zm22 0h6v7h-6zM20-43h10v9H20z"
                />
                <path
                  fill="#ffaf38"
                  d="M12-25h4v5h-4zm22 0h3v5h-3zM13-9h2v4h-2zm10-32h4v5h-4z"
                />
                <path
                  fill="#ffd47b"
                  d="M12-25h1v4h-1zm22 0h1v4h-1zM24-40h2v3h-2z"
                />
                <path fill="#3c2931" d="M21-11h9V0h-9zM0-3h50v4H0z" />
              </g>
              {i !== 2 && i !== 7 && (
                <g
                  transform={
                    "translate(" +
                    (i % 2 ? 4 : 20) +
                    " " +
                    (i % 3 === 0 ? -41 : -31) +
                    ")"
                  }
                >
                  <path
                    fill="#473542"
                    d="M1-15v-19h10v-10h-6v-9h12v-8h13v-6h15v11h-8v13h-9v7h-7v21z"
                  />
                  {[0, 1, 2].map((n) => (
                    <g
                      key={n}
                      transform={
                        "translate(" +
                        n * 8 +
                        " 0) scale(" +
                        (0.62 + n * 0.095) +
                        " " +
                        (n === 1 ? 1.12 : 0.64) +
                        ")"
                      }
                    >
                      <g
                        className="roof-fire"
                        style={{ animationDelay: -i * 0.24 - n * 0.43 + "s" }}
                      >
                        <path
                          fill="#af3120"
                          d="M0 0v-18h4v-9h3v7h2v-13h3v-8h3v13h4v15h3v-7h3V0z"
                        />
                        <path
                          fill="#f97324"
                          d="M2 0v-15h4v5h3v-8h3v-11h2v8h3v11h3v4h2V0z"
                        />
                        <path
                          fill="#ffdc60"
                          d="M5 0v-5h4v-4h3v-7h2v9h3v4h3v3zM5-29h2v3H5zm10-18h2v3h-2z"
                        />
                      </g>
                    </g>
                  ))}
                </g>
              )}
              {i % 2 === 1 && (
                <path
                  fill="#382939"
                  d="M-5-7h14v-5h4v5h5v8H-5zm15-11h2v12h-2z"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
    </>
  );
});
export function Battlefront({
  field,
  fighters,
  paused,
}: {
  field: BannerClash;
  fighters: EnemyProfile[];
  paused: boolean;
}) {
  const roster = useMemo(
    () => new Map(fighters.map((f) => [f.id, f])),
    [fighters],
  );
  return (
    <div className="battlefront" data-paused={paused || undefined}>
      <Street />
      {field.flanks.map((duel, i) => {
        const turn = duel.turns[duel.turns.length - 1];
        return (
          <div
            key={duel.hero.id + duel.enemy.id}
            className="front-pair"
            data-lane={
              field.flanks.length === 1
                ? 1
                : field.flanks.length === 2
                  ? i * 2
                  : i
            }
          >
            {[duel.hero, duel.enemy].map((fighter, j) => {
              const actor = roster.get(fighter.id);
              return (
                actor && (
                  <div
                    key={fighter.id}
                    data-broken={
                      (duel.winnerId && duel.winnerId !== fighter.id) ||
                      undefined
                    }
                    className="front-actor"
                  >
                    <div
                      className={
                        duel.winnerId
                          ? "still"
                          : turn?.actorId === fighter.id
                            ? "press"
                            : "guard"
                      }
                    >
                      <div
                        className="front-figure"
                        data-flip={j === 0 || undefined}
                      >
                        <Soldier fighter={actor} view="arena" />
                      </div>
                      <i
                        key={turn?.turn}
                        className={
                          turn?.targetId === fighter.id && turn.damage
                            ? "spark"
                            : ""
                        }
                      />
                      <b
                        style={{
                          width:
                            Math.max(
                              0,
                              (100 * fighter.health) / fighter.maxHealth,
                            ) + "%",
                        }}
                      />
                    </div>
                  </div>
                )
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function ClashLedger({
  field,
  rounds,
  name,
}: {
  field: BannerClash;
  rounds?: ClashRound[];
  name: (id?: string) => string;
}) {
  const side = (id: string) => (id === "hero" ? "Вы" : name(id));
  return (
    <div className="clash-record">
      {!rounds && (
        <>
          <h4>
            Раунд {field.rounds.length + 1} · {field.left.length} на{" "}
            {field.right.length}
          </h4>
          {Array.from(
            { length: Math.max(field.left.length, field.right.length) },
            (_, i) => (
              <div key={i}>
                <span>{field.left[i] ? side(field.left[i]) : "—"}</span>
                <b>{field.left[i] && field.right[i] ? "⚔" : "ждёт"}</b>
                <span>{field.right[i] ? side(field.right[i]) : "—"}</span>
              </div>
            ),
          )}
        </>
      )}
      {(rounds ?? field.rounds).map((round, i) => (
        <details key={i}>
          <summary>
            Раунд {i + 1} · выстояли {round.left.length} против{" "}
            {round.right.length}
          </summary>
          {round.pairs.map((p) => (
            <div key={p.left}>
              <span data-won={p.left === p.winner}>{side(p.left)}</span>
              <b>⚔</b>
              <span data-won={p.right === p.winner}>{side(p.right)}</span>
            </div>
          ))}
        </details>
      ))}
    </div>
  );
}
