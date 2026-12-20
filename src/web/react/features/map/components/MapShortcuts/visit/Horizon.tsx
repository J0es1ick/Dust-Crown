import { useId } from "react";
import type { PlaceId } from "../places";

export function Horizon({ place }: { place: PlaceId }) {
  const uid = useId();
  const night = place === "endgame-section" || place === "chronicle";
  const yard = place === "daily-actions-section";
  const tournament =
    place === "tournaments-section" || place === "endgame-section";
  const duels = place === "duels-section";
  const roof = night
    ? "#555188"
    : yard
      ? "#38695c"
      : duels
        ? "#a84b42"
        : "#465679";
  return (
    <svg
      className="district-view"
      viewBox="0 0 816 90"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor={night ? "#292f5b" : duels ? "#6493b2" : "#68aec7"} />
          <stop
            offset=".64"
            stopColor={night ? "#bc829b" : duels ? "#ffcd90" : "#ffebc5"}
          />
        </linearGradient>
        <pattern
          id={uid + "city"}
          width="139"
          height="70"
          patternUnits="userSpaceOnUse"
          y="23"
        >
          <path
            fill={night ? "#645887" : "#8687a0"}
            d="M0 50V25H7v-5h10v5h5v-9h2V9h2v7h2v13h9v-6h7v4h7v-9h3v-6h3v6h3v12h21V17h9v-5h4v5h6v6h9V11h4V2h2v9h3v9h2v7h5v-5h9v3h5v25z"
          />
          <path
            fill={night ? "#494566" : "#626b84"}
            d="M0 50V33h16v-4h14v4h11v-5h5v-5h3v5h5v3h17v-6h6v-6h2v6h6v7h12v-6h11v2h4v6h12v-3h15v19z"
          />
        </pattern>
        <pattern
          id={uid + "wall"}
          width="34"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <rect width="34" height="12" fill="#584755" />
          <path
            fill={night ? "#706582" : "#a68875"}
            d="M0 0h16v5H0zm17 0h16v5H17zM0 6h7v5H0zm8 0h17v5H8zm18 0h8v5h-8z"
          />
          <path
            fill="#f3c997"
            opacity=".58"
            d="M0 0h16v1H0zm18 0h15v1H18zM9 6h14v1H9z"
          />
        </pattern>
        <pattern
          id={uid + "crowd"}
          width="29"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <rect width="29" height="12" fill="#463648" />
          <path fill="#d08e6b" d="M2 3h4v4H2zm14 1h3v4h-3zm7-2h3v4h-3z" />
          <path fill="#b4a07f" d="M9 1h4v5H9zm10 6h6v5h-6z" />
          <path fill={roof} d="M0 7h7v5H0zm13 1h8v4h-8z" />
          <path fill="#667d83" d="M7 6h7v6H7zm15 0h6v6h-6z" />
        </pattern>
      </defs>
      <rect width="816" height="90" fill={"url(#" + uid + ")"} />
      <path
        fill="#fff3ba"
        d="M447 12h12v2h4v4h2v12h-2v4h-4v2h-12v-2h-4v-4h-2V18h2v-4h4z"
      />
      {[3, 150, 219, 332, 416, 524, 713].map((x, i) => (
        <path
          key={x}
          transform={"translate(" + x + " " + (8 + ((i * 19) % 26)) + ")"}
          fill="#fff1d2"
          opacity=".65"
          d="M0 5h14V3h9V0h19v3h8v2h17v1H0zm15 4h26v1H15z"
        />
      ))}
      <path
        fill="#4a4057"
        d="M374 21h3v2h-3zm3 2h3v2h-3zm3-2h3v2h-3zm-16 7h2v1h3v-1h2v2h-7z"
      />
      <rect y="23" width="816" height="50" fill={"url(#" + uid + "city)"} />
      {Array.from({ length: 24 }, (_, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (i * 36 - 7) +
            " " +
            (yard ? 26 + ((i * 7) % 14) : 41 + ((i * 19) % 10)) +
            ")"
          }
        >
          <path fill="#344c50" d="M0 38V21h4v-7h4V6h6V2h12v4h5v7h4v6h5v20z" />
          <path
            fill={night ? "#3e5260" : "#567745"}
            d="M0 21h5V11h6V5h4V1h9v5h6v6h4v5h-6v5h-8v4h-6v-6h-4v4H0z"
          />
          <path
            fill={night ? "#596881" : "#90a34e"}
            d="M7 12V8h5V4h4V0h8v5h3v2h-9v5h-4v4H9v-4zm14 4h7v2h-7z"
          />
        </g>
      ))}
      {tournament && (
        <>
          <rect
            y="46"
            width="816"
            height="28"
            fill={"url(#" + uid + "crowd)"}
          />
          <path fill="#c37850" d="M0 56h816v2H0zm0-13h816v3H0z" />
        </>
      )}
      <rect y="67" width="816" height="23" fill={"url(#" + uid + "wall)"} />
      <path fill="#66434a" d="M0 64h816v6H0zM0 82h816v8H0z" />
      <path fill="#e1ae76" d="M0 64h816v2H0zM0 83h816v3H0z" />
      {[-326, -218, -106, 106, 218, 326].map((dx, i) => (
        <g key={dx} transform={"translate(" + (408 + dx) + " 0)"}>
          <path
            fill="#483340"
            d="M-22 86v-5h3V43h-6v-6h5v-6h7v-5h8v-6H5v6h8v5h7v6h5v6h-6v38h3v5z"
          />
          <path fill={"url(#" + uid + "wall)"} d="M-17 42h34v37h-34z" />
          <path fill={roof} d="M-23 39h5v-6h7v-5h8v-6h6v6h8v5h7v6h5v2h-46z" />
          <path
            fill="#e09b6c"
            d="M-18 33h7v-5h8v-6h4v3h-2v5h-8v5h-7v4h-5v-1h3zM-22 40h45v1h-45zM-19 79h38v2h-38z"
          />
          <path
            fill="#453342"
            d="M-18 43h36v5h-36zm4 5h3v31h-3zm24 0h4v31h-4zM-6 69V55h3v-4h6v4h3v14z"
          />
          <path fill="#ffca78" d="M-4 66v-9h2v-3h4v3h2v9H1v-8h-2v8z" />
          {i % 2 === 0 && (
            <>
              <path fill="#503344" d="M0 6h2v16H0z" />
              <path fill={roof} d="M2 7h12v2h9l-5 4 5 4H12v-2H2z" />
            </>
          )}
        </g>
      ))}
      {duels && (
        <g transform="translate(408 0)">
          <path
            fill="#443044"
            d="M-48 89V57h-6V46H54v11h-6v32h-10V57h-76v32z"
          />
          <path
            fill="#b65c42"
            d="M-53 47H53v3H-53zM-46 56h6v27h-6zm86 0h6v27h-6z"
          />
          <path stroke="#e6ac64" d="M-50 52H50M-45 58v24m86 0V58" />
        </g>
      )}
    </svg>
  );
}
