// Full-length archivist, drawn on the same pixel grid as the fighters.
export function Scribe({ speaking = false }: { speaking?: boolean }) {
  return (
    <svg
      viewBox="-15 -3 94 74"
      preserveAspectRatio="xMidYMax meet"
      className="royal-scribe"
      data-speaking={speaking}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#221b2c" d="M22 51h20v10h2v3h-2v1H31v-3h-2v3H17v-4h3v-2h2z" />
      <path fill="#6c4141" d="M20 61h5v-2h3v4h-9v-1h1zm13-1h7v1h2v2h-9z" />
      <path fill="#bb774e" d="M21 61h4v1h-4zm15 0h4v1h-4z" />
      <path
        fill="#281c31"
        d="M22 28h20v12h2v10h2v7h2v3h-5v1H20v-1h-4v-3h1v-5h1v-5h2v-8h2z"
      />
      <path fill="#522541" d="M23 32h17v8h2v11h2v5h1v3H19v-7h1v-5h2V37h1z" />
      <path
        fill="#88374c"
        d="M23 39h5v5h-2v10h-2v3h-4v-5h1v-5h2zm8-3h8v8h1v6h1v7h-5v-5h-2v-6h-3z"
      />
      <path
        fill="#b35152"
        d="M24 41h2v5h-2v6h-2v3h-1v-7h2zm11 0h2v8h2v6h-2v-4h-2z"
      />
      <path
        fill="#e2a35a"
        d="M19 56h6v1h10v-1h10v2h-9v1H23v-1h-4zM27 37h1v13h-2v6h-1v-9h2zm3 2h1v8h2v8h1v3h-2v-2h-1v-7h-1z"
      />
      <path fill="#ffe294" d="M20 56h4v1h-4zm6 1h6v1h-6zm11-1h4v1h-4z" />
      <g className="scribe-breath">
        <path
          fill="#271c2e"
          d="M21 18h4v-4h10v2h5v2h3v2h2v6h2v10h-2v5h-5v-2H20v-4h-4V24h2v-4h3z"
        />
        <path
          fill="#9e4146"
          d="M22 20h15v-1h4v3h2v6h2v10h-5v-3H21v-4h-3v-6h2v-3h2z"
        />
        <path fill="#542338" d="M28 22h12v10h-4v5H22V27h6z" />
        <path
          fill="#211e34"
          d="M21 18h3v-2h13v1h4v2h2v5h-3v2h-6v2h-6v-2h-5v-2h-4v-4h2z"
        />
        <path
          fill="#397074"
          d="M21 20h6v-2h10v1h4v4h-3v1h-5v3h-4v-2h-4v-2h-4z"
        />
        <path fill="#539596" d="M23 20h4v2h-4zm12-1h4v2h-4z" />
        <path
          fill="#f3c470"
          d="M20 21h2v2h4v1h3v2h-2v-1h-3v-1h-3zm20 1h2v2h-3v1h-4v1h-3v-1h1v-1h4v-1h3z"
        />
        <path fill="#261b2d" d="M20 35h21v5H20z" />
        <path fill="#86523b" d="M22 36h17v2H22z" />
        <path fill="#edb45a" d="M26 35h6v4h-6zm11 3h1v5h-1z" />
        <path fill="#583639" d="M27 36h4v2h-4z" />
        <path fill="#282137" d="M35 41h5v5h-2v2h-3v-3h-1v-3h1z" />
        <path fill="#f8c46c" d="M36 42h3v2h-2v2h-1z" />
        <g className="scribe-head">
          <path
            fill="#271e2f"
            d="M21 4h3V2h9v1h3v2h2v3h1v6h-2v3h-3v3h-2v3h-2v2h-5v-2h-2v-2h-2v-3h-2v-5h-1V7h1V5h2z"
          />
          <path
            fill="#ae9291"
            d="M21 6h2V4h10v1h3v3h1v5h-1v3h-4v4h-2v3h-5v-2h-2v-3h-2v-6h-1V7h1z"
          />
          <path fill="#f2d6ae" d="M21 6h4V4h6v2h-1v2h-8v2h-2V7h1z" />
          <path fill="#ffebbc" d="M23 5h4V4h3v2h-7z" />
          <path
            fill="#bb7257"
            d="M21 8h10v4h4v3h-2v1h-4v3h-6v-3h-3v-3h-1v-2h2z"
          />
          <path
            fill="#eca578"
            d="M22 8h7v3h2v4h-5v1h-5v-3h-1v-2h2zm11 4h2v2h-2z"
          />
          <path fill="#ffdc9b" d="M24 7h4v1h-4zm-1 6h2v2h-2zm5 0h2v1h-2z" />
          <path fill="#a16658" d="M23 8h4v1h-4zm-2 6h2v1h-2zm6 0h1v1h-1z" />
          <path
            fill="#f7e9ca"
            d="M31 5h3v1h2v3h1v3h-2v-2h-2v1h-2zM21 9h3v1h-3zm5 0h4v1h-4zm4 6h2v3h-1v3h-2v2h-3v-2h-2v-1h-1v-2h-2v-2h2v1h3v-1h3v1h1z"
          />
          <path
            fill="#cec1b2"
            d="M30 4h3v2h-3zm2 3h1v2h-1zm-2 11h1v3h-2v2h-2v-2h2zM22 15h3v1h-3zm4 0h3v1h-3z"
          />
          <path
            fill="#514052"
            d="M19 10h5v1h2v-1h5v1h2v1h-2v2h-5v-2h-2v2h-5z"
          />
          <path fill="#c1e1dc" d="M20 11h3v2h-3zm7 0h3v2h-3z" />
          <path
            className="scribe-blink"
            fill="#332038"
            d="M21 11h1v2h-1zm6 0h1v2h-1z"
          />
          <path className="scribe-lip" fill="#79433e" d="M24 17h3v1h-3z" />
        </g>
        <path fill="#251a30" d="M36 24h6v2h2v6h-3v3H30v-6h5z" />
        <path fill="#bb5350" d="M37 24h4v2h1v5h-3v2h-5v-3h2z" />
        <path fill="#ecac58" d="M33 29h2v5h-2zm2-1h2v2h-2z" />
        <path fill="#221826" d="M19 28h13v1h2v7H18v-6h1z" />
        <path fill="#be8445" d="M20 29h11v1h1v4H20z" />
        <path fill="#ffe3a3" d="M21 30h9v3h-9z" />
        <path fill="#a84340" d="M24 29h3v6h-3z" />
        <path fill="#d68557" d="M29 30h4v4h-5v-2h1z" />
        <path fill="#ffce91" d="M30 30h3v2h-3z" />
        <g className="scribe-quill">
          <path
            fill="#37233a"
            d="M19 33 8 14l3-1 11 19zM7 12h5v2h2v4h2v5h-4v-2H9v-3H7z"
          />
          <path fill="#54b5bc" d="M8 13h3v2h2v4h2v3h-2v-2h-3v-3H8z" />
          <path
            fill="#efebbf"
            d="M8 13h2v3h1v2h1v2h-2v-3H8zM13 20l1-1 7 12-1 1z"
          />
          <path fill="#35202d" d="M15 27h6v6h-6z" />
          <path fill="#bb674b" d="M16 28h4v4h-4z" />
          <path fill="#ffd293" d="M16 28h3v2h-3z" />
        </g>
      </g>
    </svg>
  );
}
export function Archivist({ speaking }: { speaking: boolean }) {
  return (
    <>
      <Scribe speaking={speaking} />
      <svg
        className="echo-desk"
        viewBox="0 0 84 40"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="#261b2b" d="M1 12h82v9h-5v19H6V21H1z" />
        <path fill="#6a3735" d="M8 21h68v17H8z" />
        <path fill="#a4573b" d="M3 14h78v5H3zM11 23h62v12H11z" />
        <path fill="#492431" d="M14 24h56v10H14z" />
        <path fill="#dda05e" d="M3 14h78v2H3zM10 22h2v15h-2zm62 0h2v15h-2z" />
        <path fill="#d19044" d="M37 26h2v2h2v-3h2v3h2v-2h2v5H37z" />
        <path
          fill="#2c1e30"
          d="M14 8h6v6h-6zM9 10h3v4H9zM54 10h16v4H54zM57 6h12v4H57z"
        />
        <path
          fill="#ffefb0"
          d="M15 5h4v8h-4zM16 1h2v3h-2zM58 7h10v2H58zM55 11h14v2H55z"
        />
        <path fill="#ac5044" d="M62 7h2v7h-2z" />
        <path fill="#6dade1" d="M9 11h2v2H9zM10 9V7H8V4H6V2H4v5h2v2z" />
      </svg>
    </>
  );
}
