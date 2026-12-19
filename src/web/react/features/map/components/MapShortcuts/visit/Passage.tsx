import { memo } from "react";

export const Passage = memo(function Passage({ ruins }: { ruins: boolean }) {
  const glow = ruins ? "#ff9249" : "#5ce9c7";
  const shade = ruins ? "#903c37" : "#257384";
  const light = ruins ? "#ffc25e" : "#99fff5";
  const wall = ruins ? "#6e4a4b" : "#575369";
  const face = ruins ? "#916055" : "#736c80";
  const edge = ruins ? "#c58961" : "#9d92a1";
  return (
    <svg
      className="rock-mouth"
      viewBox="0 0 232 64"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <path
        fill="#211f30"
        d="M1 56V43h8V30h11V17h13V8h20V3h24v7h16V6h35V2h23v5h15v6h21V8h20v7h10v12h8v14h6v15z"
      />
      <path
        fill={wall}
        d="M3 53V44h8V32h11V20h13V10h19V5h20v7h20V8h31V4h23v5h14v6h26v-5h17v7h10v11h8v14h5v11z"
      />
      <path
        fill={face}
        d="M12 46V33h10V21h14V11h19V6h16v6H58v8H44v9H31v8H17v9zM149 11h10v5h26v8h-18v4h-13v-9h-5zM189 11h16v6h8v10h-14v-8h-10zM52 39V24h8V14h9v17H58v8z"
      />
      <path
        fill={edge}
        d="M12 33h11v2H12zM23 20h13v2H23zM36 11h19v2H36zM55 5h16v2H55zM188 10h17v2h-17zM147 9h12v2h-12zM169 15h15v2h-15z"
      />
      <path
        fill="#302b41"
        d="M28 52V41h8v-6h10v7h7v10zM171 50V33h6v-8h12v9h5v8h12V30h5v13h5v7zM48 53V42h13v-7h9V24h13v-8h10v-6h50v6h11v16h8v8h14v13z"
      />
      <path
        fill="#171629"
        d="M74 56V35h7v-9h8v-7h13v-5h25v3h12v6h11v10h7v23z"
      />
      <path fill="#0b0d1e" d="M84 55V40h6V29h12v-5h23v4h11v6h6v21z" />
      <path
        fill={face}
        d="M60 51V39h11V27h11V17h11v-6h14v6H98v6h-9v8h-8v13h-8v7zM124 12h16v6h11v7h6v9h7v15h-9V38h-6V27h-7v-5h-10v-5h-8z"
      />
      <path
        fill={edge}
        d="M72 27h10v2H72zM82 17h11v2H82zM93 11h13v2H93zM140 18h10v2h-10zM153 34h10v2h-10z"
      />
      <path
        fill="#393447"
        d="M90 25h5v8h-2v5h-2V27h-1zM101 18h4v11h-2v-5h-2zM133 21h5v10h-2v6h-2V26h-1zM122 16h4v8h-2v-4h-2z"
      />
      <path
        fill={wall}
        d="M23 48h18v-5h17v-6h8v15h10v-5h11v5h11v7H24zM137 58v-7h12v-5h13v-5h13v4h11v6h17v6z"
      />
      <path
        fill="#292638"
        d="M20 53h21v-3h11v4h18v-3h19v6h10v5H71v-3H38v-2H20zM134 61v-7h9v-4h13v4h15v-3h10v4h22v4h-40v2z"
      />
      <path fill="#413d51" d="M79 64v-4h8v-5h8v-5h8v-5h26v5h8v5h8v5h8v4z" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          fill={i === 0 ? shade : i === 1 ? wall : face}
          d={
            "M" +
            (103 - 8 * i) +
            " " +
            (45 + 5 * i) +
            "h" +
            (26 + 16 * i) +
            "v2h-" +
            (26 + 16 * i) +
            "z"
          }
        />
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(232 0) scale(-1 1)" : undefined}>
          <path fill="#211e33" d="M62 54v-4h4V39h-3v-6h15v6h-3v11h4v4z" />
          <path
            fill="#ac7451"
            d="M64 34h13v2H64zM69 40h3v10h-3zM65 51h11v1H65z"
          />
          <path
            className="flame"
            fill={glow}
            d="M66 33v-7h2v2h1v-8h3v4h2v4h2v5z"
          />
          <path fill={light} d="M69 33v-4h2v-3h1v4h2v3z" />
          <path
            fill={shade}
            d="M42 49v-6h3v-7h4v-3h2v4h2v9h2v-4h4v7zM81 52v-7h2v-5h3v6h3v6z"
          />
          <path
            fill={glow}
            d="M46 47V37h3v9h2v2h-4zM55 44h2v3h-2zM82 45h2v6h-2z"
          />
          <path fill={light} d="M46 37h2v5h-2zM82 44h2v3h-2z" />
          <path
            stroke={face}
            strokeWidth="2"
            d="M29 56h9m11 1h6m13 1h8M23 51h5M8 57h7M59 60h4"
          />
        </g>
      ))}
    </svg>
  );
});
