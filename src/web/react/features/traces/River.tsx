import { memo } from "react";

// The same arch, bells and indigo watchtowers appear in the border panorama and the map.
export const River = memo(function River() {
  return (
    <svg
      viewBox="0 0 360 180"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="story-river"
    >
      <defs>
        <linearGradient id="evening-river" x2="0" y2="1">
          <stop stopColor="#455480" />
          <stop offset=".46" stopColor="#e8977f" />
          <stop offset=".62" stopColor="#ffde99" />
          <stop offset="1" stopColor="#735d8a" />
        </linearGradient>
        <linearGradient id="evening-water" x2="0" y2="1">
          <stop stopColor="#ecab84" />
          <stop offset=".23" stopColor="#9b7a89" />
          <stop offset="1" stopColor="#274661" />
        </linearGradient>
        <g id="border-tower">
          <path
            fill="#4a4265"
            d="M-7 0v-30h-2v-4h3v-4h2v-4h2v-5h1v-10h1v15h3v5h2v4h3v4H6V0z"
          />
          <path fill="#776380" d="M-6-29h5V0h-5zM-6-35h2v-3h2v-4h1v9h-5z" />
          <path
            fill="#ebaf88"
            d="M-6-27h1v18h-1zm-2-6h10v1H-8zM-1-57h8v3h-8z"
          />
          <path fill="#ffd18c" d="M-4-24h1v3h-1zM2-18h1v3H2zM-2-10h1v3h-1z" />
        </g>
        <g id="border-tree">
          <path
            fill="#283649"
            d="M0 0h-7v-4h2v-4h-1v-2h3v-5h-1v-2h2v-5h2v-6h1v7h2v6h2v3H4v3h3v3H6v3h2v3z"
          />
          <path fill="#495263" d="M-6-4h3v-4h2v-7h1v13h-6z" />
        </g>
      </defs>
      <path fill="url(#evening-river)" d="M0 0h360v180H0z" />
      <path
        fill="#ffe593"
        d="M172 50h16v3h5v4h4v5h2v15h-3v6h-5v3h-22v-3h-5v-6h-3V62h2v-5h4v-4h5z"
      />
      <path
        fill="#ffd0a1"
        opacity=".63"
        d="M35 42h55v-4h29v4h9v3h31v2H35zM147 61h26v-2h10v4h-36zm44-6h45v-3h16v-3h40v3h32v4H191z"
      />
      <path
        fill="#a47586"
        d="M0 42l22 10 34-11 38 28 24-13 34 31 12-6 28 3 35-20 23 10 21-7 26-18 25 8 38-16v80H0z"
      />
      <path
        fill="#736283"
        d="M0 66l41-7 40 14 43 7 28 12 27-4 24 6 40-22 35 6 32-19 50 18v41H0z"
      />
      <path
        fill="#504561"
        d="M203 105V86h8v-6h4v-6h5v8h14V70h8V58h12V42h5v12h8v13h17v18h36v22z"
      />
      {[207, 219, 238, 248, 255, 269, 282, 296].map((x, i) => (
        <use
          key={x}
          href="#border-tower"
          transform={
            "translate(" +
            x +
            " 96) scale(" +
            [0.52, 0.68, 0.94, 0.87, 1.28, 0.97, 0.74, 0.56][i] +
            ")"
          }
        />
      ))}
      <path
        fill="#3c3b55"
        d="M0 65l46 7 42 17 42-5 30 14 46-3 49-9 45-6 60-10v42H0z"
      />
      {Array.from({ length: 42 }, (_, i) => (
        <use
          key={i}
          href="#border-tree"
          transform={
            "translate(" +
            i * 9 +
            " " +
            (i < 8 || i > 31 ? 92 : 101) +
            ") scale(" +
            (0.3 + ((i * 7) % 11) * 0.045) +
            ")"
          }
        />
      ))}
      <path fill="url(#evening-water)" d="M0 104h360v76H0z" />
      <g className="waterlight">
        {Array.from({ length: 84 }, (_, i) => (
          <rect
            key={i}
            fill={i % 3 === 0 ? "#ffe296" : "#ffba81"}
            x={180 + Math.sin(i * 3.1) * (6 + i * 0.43) - (i % 9)}
            y={104 + i * 0.78}
            width={(i % 13) + 2}
            height="1"
          />
        ))}
      </g>
      {Array.from({ length: 80 }, (_, i) => (
        <rect
          key={i}
          fill={i % 4 ? "#fbe7ba66" : "#513d64"}
          x={(i * 73) % 360}
          y={106 + ((i * 23) % 54)}
          width={(i % 14) + 2}
          height="1"
        />
      ))}
      <g className="tale-speaker-light">
        <path fill="#ffc174" opacity=".36" d="M208 76h9v8h-9z" />
        <path fill="#fffab4" d="M211 78h3v4h-3z" />
      </g>
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(360) scale(-1 1)" : undefined}
        >
          <path
            fill="#302c46"
            d="M0 97h166v6h-5v4h-6v9h-4v18h-22v-18h-4v-6h-7v-4h-10v-2H97v2h-9v4h-7v7h-4v16H0z"
          />
          <path
            fill="#956076"
            d="M0 97h166v2H0zm130 14h5v19h-5zm9 7h8v3h-8zm-6-11h14v3h-14zm15-7h11v3h-11z"
          />
          <path
            fill="#ef9e69"
            d="M0 95h166v2H0zm128 34h25v2h-25zM86 89h2v6h-2zm28 0h2v6h-2zm27 0h2v6h-2zm24 0h2v6h-2z"
          />
          <path fill="#412e42" d="M0 149l58-12 74 28 49 1v14H0z" />
          {[1, 16, 30, 51, 70, 83].map((x, i) => (
            <use
              key={x}
              href="#border-tree"
              transform={
                "translate(" +
                x +
                " " +
                (140 + i * 4) +
                ") scale(" +
                (3.8 - i * 0.44) +
                ")"
              }
            />
          ))}
          <path fill="#bd774f" d="M0 148h72v3h44v3h25v2h40v24H0z" />
          <path fill="#482e3e" d="M0 151h70v3h43v3h24v3h44v20H0z" />
        </g>
      ))}
    </svg>
  );
});
