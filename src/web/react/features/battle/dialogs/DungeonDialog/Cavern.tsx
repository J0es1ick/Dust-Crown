import { memo, useId, useState } from "react";
import type {
  DungeonNodeKind,
  DungeonRouteNode,
} from "../../../../../../gameplay/dungeons/DungeonRoute";
import { useGame } from "../../../../app/state/GameContext";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import "./cavern.css";

export interface Passage {
  id: string;
  kind: DungeonNodeKind | "healing" | "supplies" | "leave";
  label: string;
  title: string;
  detail: string;
  effect: string;
  danger: string;
  disabled?: boolean;
  enter: () => void;
}

function Torch({ camp = false }: { camp?: boolean }) {
  return (
    <g>
      {!camp && (
        <>
          <path fill="#171421" d="M-3 1h6v4H2v10h-4V5h-1z" />
          <path fill="#915235" d="M-1 5h2v8h-2z" />
          <path fill="#f69736" d="M-2 2h4v1h-4z" />
        </>
      )}
      <g className="torch-tip">
        <path fill="#f45b2a" d="M-3 1v-3h-1v-5h2v2h1v-6h2v4h2v3h1v3H2v2z" />
        <path fill="#ffb632" d="M-2 1v-4h1v-3h2v3h1v4z" />
        <path fill="#ffefae" d="M-1 1v-3h2v3z" />
      </g>
    </g>
  );
}
const passageX = (i: number, count: number) =>
  180 + (i - (count - 1) / 2) * (count === 3 ? 112 : 158);

const CaveBackground = memo(function CaveBackground({
  count,
  selected,
  stage,
}: {
  count: number;
  selected: number;
  stage: number;
}) {
  const uid = useId();
  return (
    <svg
      className="cave-depth"
      aria-hidden="true"
      viewBox="0 0 360 180"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern
          id={uid + "rock"}
          width="57"
          height="43"
          patternUnits="userSpaceOnUse"
        >
          <rect width="57" height="43" fill="#252436" />
          <path
            fill="#333348"
            d="M0 0h18v10h-4v7H0zm20 0h37v13H46v7H18v-8h2zM0 19h12v10h6v12H0zm16 4h27v6h-5v12H21V28h-5zm29-1h4v-6h8v25H41V30h4z"
          />
          <path
            fill="#404359"
            d="M1 0h4v13H0zm15 15h-4V1h4zm10-2h10v2H26zm24 3h7v4h-7zM0 20h10v3H0zm18 3h22v2H18zm5 4h4v10h-4zm22 5h3v7h-3z"
          />
          <path
            fill="#171b2d"
            d="M12 17h4v9h-3v-6h-1zm18 3h12v-2h5v4H30zM0 40h8v-2h8v3H0z"
          />
        </pattern>
        <linearGradient id={uid + "shade"} x2="0" y2="1">
          <stop stopColor="#0d0f20" />
          <stop offset=".76" stopColor="#181a2d" stopOpacity=".22" />
          <stop offset="1" stopColor="#0f1022" stopOpacity=".8" />
        </linearGradient>
      </defs>
      <rect width="360" height="180" fill={"url(#" + uid + "rock)"} />
      <rect width="360" height="110" fill={"url(#" + uid + "shade)"} />
      <path fill="#161c2e" d="M0 98h360v82H0z" />
      <path fill="var(--water)" d="M0 102h360v78H0z" />
      {Array.from({ length: 120 }, (_, i) => (
        <path
          key={i}
          d={
            "M" +
            ((i * 47 + stage * 19) % 360) +
            " " +
            (103 + ((i * 29) % 80)) +
            "h" +
            (2 + (i % 8))
          }
          stroke={i % 3 ? "#080f22" : "var(--crystal)"}
          opacity={i % 3 ? 0.36 : 0.45}
        />
      ))}
      <g fill="#29293c" stroke="#181c2e" strokeWidth="2">
        {Array.from({ length: count }, (_, i) => {
          const x = passageX(i, count);
          return (
            <g key={i} className={i === selected ? "lit-path" : undefined}>
              <path d={"M" + (x - 22) + " 97h44l" + (188 - x) + " 56h-60z"} />
              <path
                fill="none"
                stroke={i === selected ? "#908176" : "#56576a"}
                strokeWidth="34"
                d={"M" + x + " 98L180 151"}
              />
              {Array.from({ length: 11 }, (_, k) => (
                <path
                  key={k}
                  d={
                    "M" +
                    (x + ((180 - x) * k) / 11 - 15) +
                    " " +
                    (101 + k * 4.6) +
                    "h" +
                    (28 + ((k * 5) % 6))
                  }
                  stroke={i === selected ? "#534445" : "#303344"}
                  strokeWidth="1.5"
                />
              ))}
              {Array.from({ length: 15 }, (_, j) => (
                <path
                  key={j}
                  stroke="none"
                  fill="#292338"
                  opacity=".5"
                  d={
                    "M" +
                    (x + ((180 - x) * j) / 15 - 13 + ((j * 7) % 25)) +
                    " " +
                    (102 + j * 3) +
                    "h4v1h-4z"
                  }
                />
              ))}
            </g>
          );
        })}
      </g>
      <path
        fill="#1b1b2b"
        d="M0 176h36v-11h29v-7h20v-6h36v-9h22v-6h77v5h19v7h35v8h33v7h28v6h25v10H0z"
      />
      <path
        fill="#464454"
        d="M28 180v-9h35v-8h19v-7h33v-5h19v-6h21v-6h55v5h17v6h34v5h14v6h34v7h29v12z"
      />
      <path fill="#63606a" d="M113 159h25v-6h22v-7h44v4h19v6h18v8h22v5H103z" />
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          fill={i % 3 ? "#353042" : "#817777"}
          d={
            "M" +
            (95 + ((i * 23) % 170)) +
            " " +
            (152 + ((i * 7) % 27)) +
            "h" +
            ((i % 8) + 3) +
            "v2h-6z"
          }
        />
      ))}
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(360) scale(-1 1)" : undefined}
        >
          <path
            fill="#191828"
            d="M0 0h33v32H21v27h-4v27h7v13h10v10h10v8H29v-6H0zM0 157h17v-9h9v-9h18v6h10v13h14v9h17v13H0z"
          />
          <path
            fill="#373247"
            d="M0 90h7v-8h9v10h6v9h9v6H6v-8H0zM17 150h12v-8h11v5h9v11H38v-6H17z"
          />
          <g fill="var(--crystal)">
            <path d="M20 148l-8-27 6-7 6 6 2 24zm8-5 3-12 6-3 2 8-6 7zM5 89 2 68l5-6 5 5-2 18z" />
            <path
              opacity=".6"
              d="M47 148l3-12 7-4 1 7-6 11zM8 145 1 128h5l7 13z"
            />
          </g>
          <path
            fill="#e1fffc"
            opacity=".55"
            d="M18 115v6l4 24-9-24zM7 64l-1 18-3-14zM37 129l-6 10 1-7z"
          />
          <path fill="#101321" d="M0 177v-21h24v7h26v-6h11v8h12v7h23v8H0z" />
        </g>
      ))}
      {Array.from({ length: 44 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            i * 9 +
            " " +
            ((i * 11) % 9) +
            ") scale(1 " +
            (1 + ((stage * 7 + i * 19) % 19) / 12) +
            ")"
          }
          fill={i % 3 ? "#191828" : "#222338"}
          d="M-5-8h16V8H6v6H4v7H2v-9H0V8h-5z"
        />
      ))}
      <path
        fill="#0f101e"
        d="M0 0h360v25h-17v6h-11v8h-5V28h-14v-7h-28V15h-57v6h-17v6h-8v10h-4V25h-18V14h-37v4h-14v7h-5v-6H62v6H43v8H27v10H13v7H0z"
      />
    </svg>
  );
});

function Marker({ kind }: { kind: Passage["kind"] }) {
  if (kind === "healing")
    return (
      <g>
        <path fill="#f3bd72" d="M-5-29h10v6h-10z" />
        <path
          fill="#b3d4d7"
          d="M-7-25h14v4H5v4h4v3h3v11H9v3H-9v-3h-3v-11h3v-3h4v-4h-2z"
        />
        <path fill="#c6434f" d="M-9-13H9v9H6v2H-6v-2h-3z" />
        <path fill="#fff2b7" d="M-2-13h4v3h3v3H2v3h-4v-3h-3v-3h3z" />
      </g>
    );
  if (kind === "supplies")
    return (
      <g>
        <path fill="#ad6236" d="M-12-22h24v20h-24z" />
        <path fill="#e1a34b" d="M-14-20h28v8h-28zM-8-26H8v3H-8z" />
        <path fill="#59352c" d="M-9-22h4v20h-4zm14 0h4v20H5z" />
        <path fill="#ffe2a2" d="M-10-15h6v4h-6zm14 0h6v4H4z" />
      </g>
    );
  if (kind === "leave")
    return (
      <path
        fill="#bed7b2"
        d="M-5-22h5v-4h5v-3h9v9h-3v5H7v-5H4v3h-4v4h-4v4h-5v-5h4v-4h4v-1h-4z"
      />
    );
  if (kind === "cache" || kind === "merchant")
    return (
      <g>
        <path fill="#74382c" d="M-14-19h28v18h-28z" />
        <path
          fill="#eeb562"
          d="M-14-19h28v2h-28zm0 7h28v2h-28zm3-7h2v17h-2zm20 0h2v17H9zM-2-13h4v5h-4z"
        />
        {kind === "merchant" && (
          <>
            <path fill="#538e83" d="M-8-18v-7h2v-6h3v-3h7v3h3v6h2v7z" />
            <path fill="#141323" d="M-4-28h8v6h-8z" />
            <path fill="#fff1bc" d="M-3-27h2v2h-2zm4 0h2v2H1z" />
          </>
        )}
      </g>
    );
  if (kind === "camp")
    return (
      <g>
        <path fill="#8d6948" d="M-13-4h26v3h-26zM-10-7h20v3h-20z" />
        <g transform="translate(0 -7) scale(2)">
          <Torch camp />
        </g>
      </g>
    );
  if (kind === "shrine")
    return (
      <g>
        <path fill="#716581" d="M-12 0v-4h4v-9h-3v-3h22v3H8v9h4v4z" />
        <path fill="#86ffce" d="M0-33l6 8-6 7-6-7z" />
      </g>
    );
  if (kind === "trap")
    return <path fill="#afa9a7" d="M-14-1l4-16 4 16L0-21 6-1l4-16 4 16z" />;
  const lord = kind === "boss" || kind === "alternate-boss";
  return (
    <g transform={lord ? "scale(1.3)" : undefined}>
      <path
        fill="#0d0e1e"
        d="M-9 0v-19h-3v-6h5v-10h3v-3h8v3h3v10h5v6H9V0H3v-12h-6V0z"
      />
      <path
        fill={lord ? "#c55d44" : "#66728c"}
        d="M-12-25h6v5h-6zm18 0h6v5H6zm-12-8H6v2H-6zm0 12h12v8H-6z"
      />
      <path fill="#ff9952" d="M-4-30h3v2h-3zm5 0h3v2H1zM-6-14H6v1H-6z" />
      {lord && <path fill="#fac45e" d="M-8-41l5 4 3-6 3 6 5-4v7H-8z" />}
    </g>
  );
}

function Portal({ kind }: { kind: Passage["kind"] }) {
  const uid = useId();
  return (
    <svg
      className="portal"
      aria-hidden="true"
      viewBox="0 0 96 84"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <radialGradient id={uid + "fire"}>
          <stop stopColor="#ff9926" stopOpacity=".8" />
          <stop offset="1" stopColor="#ff6022" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={uid + "fog"} x2="0" y2="1">
          <stop stopColor="#121225" />
          <stop offset="1" stopColor="var(--glow)" />
        </linearGradient>
      </defs>
      <path
        fill="#151524"
        d="M4 82V34h4V24h8V13h12V7h10V3h20v4h10v6h12v11h8v10h4v48z"
      />
      <path fill="#090c1a" d="M17 79V37h5V27h8v-6h9v-5h18v5h9v6h8v10h5v42z" />
      <path
        fill={"url(#" + uid + "fog)"}
        d="M22 79V48h6V36h7v-7h9v-4h9v5h6v5h10v8h5v36z"
      />
      <path
        fill="#131524"
        d="M19 67h5V52h4v8h6v10h6v5h14v-7h8V56h5V44h4v23h6v12H19z"
      />
      <path fill="#786471" d="M20 79h56v3H20zm7-4h42v2H27zm7-4h28v2H34z" />
      {[false, true].map((side) => (
        <g
          key={String(side)}
          transform={side ? "translate(96) scale(-1 1)" : undefined}
        >
          <path
            fill="#504c61"
            d="M6 80V69h12v11zM7 67V54h11v13zm1-15V37h10v15zm2-17V25h10v10zm8-12V14h10v10zm12-3V9h9v8z"
          />
          <path
            fill="#827379"
            d="M7 69h11v2H7zm0-15h11v2H7zm1-17h10v2H8zm2-12h10v2H10zm8-11h10v2H18zm12-5h9v2h-9z"
          />
          <g transform="translate(15 50)">
            <circle
              className="fire-glow"
              r="22"
              fill={"url(#" + uid + "fire)"}
            />
            <Torch />
          </g>
        </g>
      ))}
      <path fill="#70657a" d="M41 6h14v10H41z" />
      <path fill="var(--glow)" d="M46 8h4v5h-4z" />
      <g transform="translate(48 75)">
        <Marker kind={kind} />
      </g>
    </svg>
  );
}

export function CaveChart({
  chosen,
  nodes,
  visited,
  reachable,
  labels,
  effect,
}: {
  chosen?: string;
  nodes: DungeonRouteNode[];
  visited: string[];
  reachable: DungeonRouteNode[];
  labels: Record<DungeonNodeKind, string>;
  effect: (node: DungeonRouteNode) => string;
}) {
  const [selected, select] = useState(chosen);
  const current = visited[visited.length - 1];
  const focus =
    nodes.find((node) => node.id === selected) ??
    reachable[0] ??
    nodes.find((node) => node.id === current) ??
    nodes[0];
  if (!focus) return <p>Нет разведанных проходов.</p>;
  const depthCount = 1 + Math.max(...nodes.map((node) => node.depth));
  const points = new Map(
    nodes.map((node) => {
      const column = nodes
        .filter((n) => n.depth === node.depth)
        .sort((a, b) => a.lane - b.lane);
      return [
        node.id,
        {
          x: ((node.depth + 0.5) * 100) / depthCount,
          y: 50 + (column.indexOf(node) - (column.length - 1) / 2) * 31,
        },
      ];
    }),
  );
  const status = (node: DungeonRouteNode) =>
    node.id === current
      ? "Вы здесь"
      : visited.includes(node.id)
        ? "Пройдено"
        : reachable.some((other) => other.id === node.id)
          ? "Можно пройти"
          : "Путь закрыт";
  return (
    <>
      <div
        className="cave-view chart"
        role="group"
        aria-label="Разведанные проходы"
      >
        <div className="cave-plan">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {nodes.flatMap((node) =>
              node.connections.map((id) => {
                const start = points.get(node.id)!;
                const end = points.get(id);
                return (
                  end && (
                    <line
                      key={node.id + "-" + id}
                      x1={start.x}
                      y1={start.y}
                      x2={end.x}
                      y2={end.y}
                      stroke={
                        visited.includes(node.id) && visited.includes(id)
                          ? "#85cbb6"
                          : node === focus || id === focus.id
                            ? "#ffcf7e"
                            : "#736c7b"
                      }
                      vectorEffect="non-scaling-stroke"
                      strokeWidth="3"
                      strokeDasharray={
                        visited.includes(node.id) && visited.includes(id)
                          ? undefined
                          : "6 4"
                      }
                    />
                  )
                );
              }),
            )}
          </svg>
          {nodes.map((node) => {
            const point = points.get(node.id)!;
            const name = [node.title, labels[node.kind], status(node)].join(
              " · ",
            );
            return (
              <button
                type="button"
                key={node.id}
                style={{ left: point.x + "%", top: point.y + "%" }}
                title={name}
                aria-label={name}
                aria-pressed={focus === node}
                data-visited={visited.includes(node.id) || undefined}
                onClick={() => select(node.id)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="-25 -58 50 62"
                  shapeRendering="crispEdges"
                >
                  <Marker kind={node.kind} />
                </svg>
              </button>
            );
          })}
        </div>
      </div>
      <div className="path-hud">
        <div aria-live="polite">
          <h3>
            {focus.title} · {status(focus)}
          </h3>
          <p>{focus.description}</p>
          <strong>
            {labels[focus.kind]} ·{" "}
            {focus.danger ? "Опасность " + focus.danger + "/5" : "Без боя"} ·{" "}
            {effect(focus)}
          </strong>
        </div>
      </div>
    </>
  );
}

export function Cavern({
  chosen,
  select,
  paths,
  action,
}: {
  chosen?: string;
  select: (id: string) => void;
  paths: Passage[];
  action: string;
}) {
  const { game } = useGame();
  const selected = Math.max(
    0,
    paths.findIndex((p) => p.id === chosen),
  );
  const focus = paths[selected];
  if (!focus)
    return <p role="status">Проходы недоступны. Можно вернуться с добычей.</p>;
  return (
    <>
      <div className="cave-view" data-count={paths.length}>
        <CaveBackground
          count={paths.length}
          selected={selected}
          stage={game.save.activeExpedition!.stage}
        />
        {paths.map((path, i) => (
          <button
            type="button"
            className="cave-passage"
            aria-label={[path.label, path.title, path.danger, path.effect]
              .filter(Boolean)
              .join(" · ")}
            aria-pressed={i === selected}
            key={path.id}
            onClick={() => select(path.id)}
            style={{
              left: (passageX(i, paths.length) / 360) * 100 + "%",
            }}
          >
            <Portal kind={path.kind} />
            <span>{path.label}</span>
          </button>
        ))}
        <div className="cave-hero">
          <FighterArt fighter={game.save.hero} view="visitor" />
        </div>
      </div>
      <div className="path-hud">
        <div aria-live="polite">
          <h3>{focus.title}</h3>
          <p>{focus.detail}</p>
          <strong>
            {[focus.danger, focus.effect].filter(Boolean).join(" · ")}
          </strong>
        </div>
        <button type="button" disabled={focus.disabled} onClick={focus.enter}>
          {focus.disabled
            ? "Не хватает монет"
            : focus.kind === "leave"
              ? "Дальше"
              : action}
        </button>
      </div>
    </>
  );
}
