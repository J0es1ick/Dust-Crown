import type { Front } from "../../../../gameplay/world/banners/Chronicle";

const tones = {
  capital: [
    "#664764",
    "#b56054",
    "#e8915c",
    "#ffd392",
    "#80505a",
    "#532f45",
    "#513644",
    "#9c6751",
  ],
  masks: [
    "#19152c",
    "#292349",
    "#524172",
    "#bd6580",
    "#49385d",
    "#2f243f",
    "#241a32",
    "#604557",
  ],
  school: [
    "#396887",
    "#769eaf",
    "#e0bc90",
    "#ffd893",
    "#96747a",
    "#65425a",
    "#684244",
    "#be835d",
  ],
  missing: [
    "#192a42",
    "#235468",
    "#338284",
    "#94cbac",
    "#36506a",
    "#28394f",
    "#29323e",
    "#496168",
  ],
  favor: [
    "#4c2940",
    "#a34c3b",
    "#cb6d47",
    "#f4a957",
    "#814547",
    "#56303a",
    "#532d38",
    "#a3573e",
  ],
};
export function Panorama({
  front: k,
  siege = false,
}: {
  front: Front;
  siege?: boolean;
}) {
  const [night, mid, dawn, sun, far, wall, shade, ground] = tones[k];
  const vault = k === "masks" || k === "missing";
  const yard = k === "school",
    tavern = k === "favor";
  return (
    <svg
      className="standards-panorama"
      viewBox="0 0 320 88"
      aria-hidden="true"
      shapeRendering="crispEdges"
      preserveAspectRatio="none"
    >
      {[night, mid, dawn, sun].map((c, i) => (
        <rect key={i} width="320" height="70" y={i * 15} fill={c} />
      ))}
      <path
        d="M0 13h68V9h26v3h18v2h-11v2H0zm169 0h38v-2h10V9h31v3h25v2H169zM46 23h89v2H46zm180 9h94v2h-94z"
        fill={night}
        opacity=".35"
      />
      <path d="M85 17h5v-3h14v3h5v5h3v14H82V22h3z" fill="#ffebae" />
      {Array.from({ length: 29 }, (_, i) => (
        <g
          key={i}
          transform={"translate(" + i * 12 + " " + (28 + ((i * 83) % 14)) + ")"}
        >
          <path d="M-3 5H0V2h3V0h6v2h4v3h4v28H-3z" fill={far} />
          <path d="M2 9h2v3H2zm5 2h2v4H7z" fill={sun} />
        </g>
      ))}
      <path d="M0 45h320v24H0zM64 32h22v18H64zm170 1h22v15h-22z" fill={wall} />
      {!vault && !tavern && (
        <>
          {Array.from({ length: 26 }, (_, i) => (
            <path key={i} d={"M" + i * 13 + " 41h7v5h-7z"} fill={wall} />
          ))}
          <path d="M0 48h320v2H0zm0 9h320v2H0z" fill={night} opacity=".55" />
          {siege &&
            [39, 80, 228, 267].map((x, i) => (
              <g
                key={x}
                transform={"translate(" + x + " " + (i % 2 ? 34 : 42) + ")"}
              >
                <path
                  className="ash"
                  d="M-5 0v-12h6v-8h8v-9h16v6h-6v8h-7v7H4v8z"
                  fill="#433045"
                  opacity=".8"
                />
                <path
                  className="ember"
                  d="M-8 0v-8h3v-6h2v4h3v-9h2v4h3v9h3v-3h2v9z"
                  fill="#ed633b"
                />
                <path d="M-4 0v-6h4v-5h2v6h3v5z" fill="#ffdb72" />
              </g>
            ))}
          {[0, 1].map((i) => (
            <g key={i} transform={i ? "translate(320 0) scale(-1 1)" : ""}>
              {yard ? (
                <>
                  <path
                    fill={shade}
                    d="M0 11h49v4h6v4h7v4h6v5H0zM50 28h7v35h-7zM0 26h8v36H0z"
                  />
                  <path
                    d="M0 6h42v5h8v4h6v3h-8v-4h-8v-3H0zM0 29h63v3H0z"
                    fill={ground}
                  />
                  <path d="M9 29h39v31H9z" fill={far} />
                </>
              ) : (
                <>
                  <path
                    d="M9 63V27H4v-3h5v-4h4v-5h5v-5h4V6h6v4h5v5h4v5h5v4h4v3h-5v36z"
                    fill={shade}
                  />
                  <path
                    d="M9 28h32v3H9zm5 7h3v7h-3zm9 0h3v7h-3zm9 0h3v7h-3zM27 8V5h13v5H27z"
                    fill={sun}
                  />
                </>
              )}
              <path
                d="M0 63V49h19v-4h12v-8h18v-6h14v5h8v7h14v8h12v12z"
                fill={night}
              />
              <path d="M0 62V52h33v-3h17v-6h13v5h10v5h7v8z" fill={shade} />
            </g>
          ))}
        </>
      )}
      {vault &&
        Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={"translate(" + i * 64 + " 0)"}>
            <path d="M0 0h64v63H0z" fill={wall} />
            <path d="M7 64V27h4v-8h7v-5h8v-3h12v3h8v5h7v8h4v37z" fill={far} />
            <path d="M10 64V29h5v-8h6v-5h22v5h6v8h5v35z" fill={night} />
            {k === "missing" ? (
              [14, 22, 30, 38, 46].map((x) => (
                <rect key={x} x={x} y="25" width="3" height="37" fill={wall} />
              ))
            ) : (
              <path d="M19 11h26v27h-4v4h-5v3h-8v-3h-5v-4h-4z" fill="#783349" />
            )}
            <path d="M23 18h18v8h-3v4h-4v3h-4v-3h-4v-4h-3z" fill={sun} />
            <path d="M25 21h5v3h-5zm9 0h5v3h-5z" fill={night} />
            <path d="M0 17h6v4H0zM0 56h7v4H0zM0 25h3v25H0z" fill={far} />
          </g>
        ))}
      {tavern && (
        <>
          <rect width="320" height="64" fill={wall} />
          {Array.from({ length: 3 }, (_, i) => (
            <g key={i} transform={"translate(0 " + (i * 17 + 10) + ")"}>
              <path d="M0 0h320v3H0zm0 12h320v4H0z" fill={shade} />
              {Array.from({ length: 26 }, (_, j) => (
                <path
                  key={j}
                  d={"M" + j * 13 + " 12v-6h2V3h3v3h2v6z"}
                  fill={["#a07546", "#51706a", "#73343f"][(i + j) % 3]}
                />
              ))}
            </g>
          ))}
          <path
            d="M8 0h7v62H8zm49 0h9v62h-9zm197 0h9v62h-9zm51 0h7v62h-7zM0 48h320v13H0z"
            fill="#3c2231"
          />
          <path d="M0 48h320v3H0z" fill="#dd9155" />
        </>
      )}
      <path d="M0 61h320v27H0z" fill={ground} />
      <path d="M0 62h320v2H0zM0 77h320v1H0zM0 85h320v3H0z" fill={shade} />
      {Array.from({ length: 60 }, (_, i) => (
        <rect
          key={i}
          y={65 + ((i * 53) % 20)}
          x={(i * 89) % 320}
          width={(i % 8) + 3}
          height="1"
          fill={i % 3 ? shade : sun}
          opacity=".55"
        />
      ))}
      <path
        d="M99 88l17-26h88l17 26z"
        fill={k === "missing" ? mid : "#8d3c42"}
      />
      <path d="M106 88l15-26h2l-15 26zm106 0l-15-26h2l15 26z" fill={sun} />
      {[16, 68, 252, 304].map((x) => (
        <g key={x} transform={"translate(" + x + " 36)"}>
          <path d="M-8 30v-3h4v-3h2V8h-4V3H6v5H2v16h2v3h4v3z" fill="#281e31" />
          <path d="M-4 6h9v2h-9zM0 9h1v13H0z" fill="#cd8351" />
          <path
            className="ember"
            d="M-4 4v-8h3v-6h2v3h2v6h2v5z"
            fill="#f28843"
          />
          <path d="M-2 4v-5h2v-3h1v4h2v4z" fill="#ffea95" />
        </g>
      ))}
    </svg>
  );
}
