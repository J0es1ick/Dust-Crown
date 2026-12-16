import { memo, useId } from "react";
import "./interior.css";

export const Lamp = () => (
  <g>
    <path fill="#281d29" d="M-5 0h10v3h-2v3h2v10h-2v2h-6v-2h-2V6h2V3h-2z" />
    <path fill="#b8793c" d="M-3 2h6v2h-6zm0 13h6v1h-6z" />
    <path fill="#ff9d39" d="M-4 7h8v7h-8z" />
    <path fill="#ffef98" className="hearth-light" d="M-2 7h4v7h-4z" />
  </g>
);

export function WindowView() {
  return (
    <g>
      <path fill="#77a6bf" d="M0 0h72v68H0z" />
      <path fill="#a8d1d2" d="M0 16h72v48H0z" />
      <path fill="#ffdda0" d="M0 28h72v30H0z" />
      <path
        fill="#fff5c3"
        d="M40 11h10v3h3v10h-3v3H40v-3h-3V14h3zM0 20h8v-3h6v-3h11v3h6v3h-8v2H0zM58 14h6v-3h8v6H58z"
      />
      <path
        fill="#87869e"
        d="M0 24h9v4h5v3h6v4h9v2h7v-4h5v-3h6v-3h8v-4h4v-3h7v-3h6v40H0z"
      />
      <path
        fill="#596681"
        d="M0 30h6v3h7v5h5v-7h4V21h2v-5h1v5h2v13h4v3h6v3h6v-2h8v-4h7v-4h6v-2h8v30H0z"
      />
      <path fill="#344c60" d="M0 43h10v4h10v3h23v-4h6v-3h10v-4h13v30H0z" />
      <path
        fill="#273842"
        d="M0 53h13v-3h8v5h6v3h14v-3h9v-3h6v-4h7v-5h9v25H0z"
      />
      {[2, 10, 57, 65].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (27 + (i % 3) * 5) + ")"}
        >
          <path
            fill="#304947"
            d="M0 0h2v6h2v6h2v3H4v3h3v5H4v2h4v5H-6v-5h4v-2h-3v-4h3v-4h-2v-3h2V6h2z"
          />
          <path
            fill="#4a7260"
            d="M0 5h2v4h2v3H0zm0 9h4v3h2v2H2zm1 8h4v2h2v3H1z"
          />
        </g>
      ))}
    </g>
  );
}

export const Interior = memo(function Interior({
  variant,
}: {
  variant: "room" | "shop" | "forge" | "legacy";
}) {
  const uid = useId();
  const stone = variant === "legacy" || variant === "forge";
  const night = variant === "legacy";
  return (
    <svg
      className="inside-art"
      aria-hidden="true"
      viewBox="0 0 360 184"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern
          id={uid + "wall"}
          width="46"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <rect width="46" height="18" fill={stone ? "#282538" : "#432734"} />
          <path
            d="M1 0h21v8H1zM23 0h22v8H23zM0 9h10v8H0zM11 9h23v8H11zM35 9h11v8H35z"
            fill={stone ? "#464359" : "#774237"}
          />
          <path
            d="M2 0h19v1H2zm22 0h18v1H24zm-12 9h19v1H12zm24 0h10v1H36zM0 9h8v1H0zM3 3h7v1H3zm19 11h6v1h-6z"
            fill={stone ? "#57566a" : "#97543b"}
          />
          <path
            d="M1 6h21v2H1zm22 0h22v2H23zm-12 9h23v2H11zM0 15h10v2H0zm35 0h11v2H35z"
            fill="#14152c"
            opacity=".22"
          />
        </pattern>
        <radialGradient id={uid + "glow"}>
          <stop stopColor={night ? "#8aefff" : "#ffba43"} stopOpacity=".74" />
          <stop offset="1" stopColor="#ff8c39" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={uid + "shade"} x2="0" y2="1">
          <stop stopColor="#171429" stopOpacity=".82" />
          <stop offset=".45" stopColor="#171429" stopOpacity="0" />
          <stop offset="1" stopColor="#171429" stopOpacity=".54" />
        </linearGradient>
      </defs>
      <rect width="360" height="184" fill={"url(#" + uid + "wall)"} />
      <rect width="360" height="132" fill={"url(#" + uid + "shade)"} />
      <path fill="#211928" d="M0 0h360v12H0zm0 116h360v15H0zM0 14h360v7H0z" />
      <path
        fill={stone ? "#585364" : "#93553b"}
        d="M0 8h360v2H0zm0 7h360v3H0zm0 102h360v4H0zm0 7h360v2H0z"
      />
      <path fill="#211928" d="M0 0h15v132L0 159zm360 0h-15v132l15 27z" />
      {[13, 118, 228, 332].map((x, i) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path
            fill="#281d2a"
            d="M0 0h15v133H0zM-3 15h21v10H-3zm0 91h21v24H-3z"
          />
          <path
            fill={stone ? "#625869" : "#82412e"}
            d="M2 0h10v129H2zM-1 16h17v6H-1zm0 93h17v17H-1z"
          />
          <path
            fill={stone ? "#857981" : "#bc7341"}
            d="M3 26h2v78H3zm-4-10h17v2H-1zm0 92h17v2H-1zm2 4h2v13H1z"
          />
          <path fill="#271c2b" d="M-1 32h17v6H-1zm0 62h17v6H-1z" />
          <path
            fill="#a67c53"
            d="M1 33h2v2H1zm11 0h2v2h-2zM1 95h2v2H1zm11 0h2v2h-2z"
          />
          <g transform={"translate(7 " + (i === 0 || i === 3 ? 55 : 47) + ")"}>
            <circle
              className="hearth-light"
              cy="8"
              r="36"
              fill={"url(#" + uid + "glow)"}
            />
            <Lamp />
          </g>
        </g>
      ))}
      <path fill="#271c27" d="M0 130h360v54H0z" />
      {[130, 136, 144, 155, 169].map((y, i) => (
        <g transform={"translate(0 " + y + ")"} key={y}>
          <path
            fill={stone ? "#514657" : "#814538"}
            d={"M0 0h360v" + [5, 7, 10, 13, 14][i] + "H0z"}
          />
          <path fill={stone ? "#726273" : "#aa633f"} d="M0 0h360v1H0z" />
          {Array.from({ length: 6 }, (_, j) => (
            <path
              key={j}
              d={
                "M" + ((j * 63 + i * 29) % 360) + " 0v" + [6, 8, 11, 14, 15][i]
              }
              stroke="#302032"
            />
          ))}
          {Array.from({ length: 12 }, (_, j) => (
            <path
              key={j}
              d={
                "M" +
                ((j * 37 + i * 93) % 354) +
                " " +
                (2 + (j % (2 + i * 2))) +
                "h" +
                (4 + ((j * 13) % 14))
              }
              stroke="#271e2c"
              opacity=".3"
            />
          ))}
        </g>
      ))}
      {!stone && (
        <g>
          <path fill="#441f29" d="M126 136h108l32 48H94z" />
          <path fill="#983a36" d="M128 138h104l28 46H100z" />
          <path
            stroke="#d6934e"
            strokeWidth="2"
            fill="none"
            d="M108 184l24-43h96l24 43m-119-20 47-18 47 18-47 20zM176 156l4-3 13 10-13 12-13-12z"
          />
        </g>
      )}
      {variant === "room" && (
        <>
          <path fill="#291b26" d="M137 28h86v86h-86z" />
          <path fill="#a5623c" d="M140 30h80v81h-80z" />
          <g transform="translate(144 34)">
            <WindowView />
          </g>
          <path
            fill="#412736"
            d="M178 33h4v70h-4zM141 61h78v4h-78zm-6 44h90v8h-90z"
          />
          <path
            fill="#ffcf77"
            d="M135 105h90v2h-90zm44-70h1v26h-1zm-35 30h34v1h-34z"
          />
          <path
            fill="#782639"
            d="M134 27h92v7h-5v31h-5v8h4v19h5v12h-17V84h-3V69h-3V59h-4V37h-36v22h-4v10h-3v15h-3v20h-17V92h5V73h4v-8h-5V34h-5z"
          />
          <path
            fill="#b83d3f"
            d="M139 30h82v3h-82zm6 6h5v19h3v11h-4V55h-4zm65 0h5v19h-4v10h-4V54h3z"
          />
          <path fill="#e8aa51" d="M140 68h16v3h-16zm64 0h16v3h-16z" />
          <path fill="#ffcf72" opacity=".16" d="M157 109h48l28 75h-98z" />
        </>
      )}
      <rect
        y="129"
        width="360"
        height="55"
        opacity=".54"
        fill={"url(#" + uid + "shade)"}
      />
    </svg>
  );
});
