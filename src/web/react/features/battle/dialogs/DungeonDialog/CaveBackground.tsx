import { memo, useId } from "react";
import "./cavern.css";

export function Torch({ camp = false }: { camp?: boolean }) {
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
export const passageX = (i: number, count: number) =>
  180 + (i - (count - 1) / 2) * (count === 3 ? 112 : 158);

export const CaveBackground = memo(function CaveBackground({
  count = 0,
  selected = -1,
  dungeon,
  stage,
}: {
  count?: number;
  selected?: number;
  dungeon?: string;
  stage: number;
}) {
  const uid = useId();
  return (
    <svg
      className={dungeon ? "scenery cave-depth" : "cave-depth"}
      data-dungeon={dungeon}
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
        <radialGradient id={uid + "flame"}>
          <stop stopColor="#ffba58" stopOpacity=".7" />
          <stop offset="1" stopColor="#ee5e39" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="180" fill={"url(#" + uid + "rock)"} />
      <rect width="360" height="110" fill={"url(#" + uid + "shade)"} />
      {dungeon && (
        <g>
          {[40, 110, 180, 250, 320].map((x, i) => (
            <g key={x} transform={"translate(" + x + " 18)"}>
              <path
                fill="#202032"
                d="M-31 86V25h7v-8h8v-6h10V7H6v4h10v6h8v8h7v61Z"
              />
              <path fill="#3c3b52" d="M-29 85V27h7v-8h8v-6H14v6h8v8h7v58Z" />
              <path fill="#101426" d="M-21 85V32h6v-8h8v-5H7v5h8v8h6v53Z" />
              <path
                fill="var(--water)"
                opacity=".55"
                d="M-21 85V51h5v15h4V41h3v30h4v-9h5v11h6V55h3v12h5V44h3v15h4v26z"
              />
              <path
                fill="#27273b"
                d="M-33 32h12v8h-12zm54 0h12v8H21zM-32 73h12v13h-12zm52 0h12v13H20z"
              />
              <path
                fill="#555369"
                d="M-32 32h11v2h-11zm53 0h11v2H21zM-31 74h11v2h-11zm51 0h11v2H20z"
              />
              <path
                stroke="#181726"
                strokeWidth="2"
                strokeDasharray="3 1"
                d="M0 -12V35"
              />
              <g transform={"translate(0 " + (i % 2 ? 34 : 27) + ")"}>
                <circle
                  className="fire-glow"
                  r="26"
                  fill={"url(#" + uid + "flame)"}
                />
                <path fill="#1e1a26" d="M-6 3H6V8H4v3h-8V8h-2z" />
                <Torch camp />
                <path fill="#a45b37" d="M-5 2H5v2H-5z" />
              </g>
            </g>
          ))}
        </g>
      )}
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
      {dungeon ? (
        <g>
          <path
            fill="#1a192a"
            d="M0 129h35v-4h39v-3h40v4h38v-4h58v3h18v-4h52v5h37v-3h43v57H0z"
          />
          <path
            fill="#514e60"
            d="M0 132h37v-4h41v-3h32v4h46v-4h51v3h25v-4h44v5h45v-3h39v54H0z"
          />
          <path fill="#393748" d="M0 139h101v-4h53v2h72v-2h49v3h85v42H0z" />
          {[0, 1, 2].map((n) => (
            <g
              key={n}
              transform={"translate(" + -n * 22 + " " + (138 + n * 14) + ")"}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <g key={i} transform={"translate(" + i * 46 + " 0)"}>
                  <path
                    fill={(i + n) % 2 ? "#655e6a" : "#605966"}
                    d="M1 3h4V1h40v9h-3v3H1z"
                  />
                  <path fill="#8d7f79" d="M6 1h33v1H6zM2 3h4v1H2z" />
                  <path
                    fill="#4a4655"
                    d={
                      i % 3
                        ? "M15 5h8v1h-8zM36 8h6v2h-6z"
                        : "M4 10h14v1H4zM31 3h5v2h-5z"
                    }
                  />
                </g>
              ))}
            </g>
          ))}
        </g>
      ) : (
        <>
          <path
            fill="#1b1b2b"
            d="M0 176h36v-11h29v-7h20v-6h36v-9h22v-6h77v5h19v7h35v8h33v7h28v6h25v10H0z"
          />
          <path
            fill="#464454"
            d="M28 180v-9h35v-8h19v-7h33v-5h19v-6h21v-6h55v5h17v6h34v5h14v6h34v7h29v12z"
          />
          <path
            fill="#63606a"
            d="M113 159h25v-6h22v-7h44v4h19v6h18v8h22v5H103z"
          />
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
        </>
      )}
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
