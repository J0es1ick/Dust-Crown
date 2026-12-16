import { memo, useId } from "react";
import "./armory.css";

export const Armory = memo(function Armory() {
  const id = useId();
  return (
    <svg
      className="armory-hall"
      viewBox="0 0 168 144"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={id + "wall"}
          width="32"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#302537" d="M0 0H32V16H0z" />
          <path
            fill="#4a4153"
            d="M0 0h15v7H0zm16 0h16v7H16zM0 8h7v7H0zm8 0h16v7H8zm17 0h7v7h-7z"
          />
          <path
            fill="#625768"
            d="M0 0h14v1H0zm16 0h16v1H16zM8 8h16v1H8zm17 0h7v1h-7zM0 8h7v1H0z"
          />
          <path
            fill="#3c354a"
            d="M0 5h9v1h6v1H0zm17 0h9v1h6v1H16V2h1zM9 10h2v1H9zm5 3h7v2h-7z"
          />
        </pattern>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#6381a1" />
          <stop offset=".55" stopColor="#ffc17a" />
          <stop offset="1" stopColor="#ff8662" />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#ffbb67" stopOpacity=".95" />
          <stop offset="1" stopColor="#f56d33" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + "arch"}>
          <path d="M43 101V51h3V41h5v-6h6v-5h7v-4h10v-3h20v3h10v4h7v5h6v6h5v10h3v50z" />
        </clipPath>
      </defs>
      <rect width="168" height="144" fill={"url(#" + id + "wall)"} />
      <path
        fill="#211e31"
        d="M32 109V43h3V32h7v-7h6v-5h9v-5h11v-4h32v4h11v5h9v5h6v7h7v11h3v66z"
      />
      <path
        fill="#756375"
        d="M35 105V46h3V35h7v-7h6v-5h9v-5h11v-4h26v4h11v5h9v5h6v7h7v11h3v59z"
      />
      <path
        fill="#3c344a"
        d="M39 105V49h4V39h5v-6h7v-6h8v-4h10v-3h22v3h10v4h8v6h7v6h5v10h4v56z"
      />
      <g clipPath={"url(#" + id + "arch)"}>
        <path fill={"url(#" + id + "sky)"} d="M42 20h84v83H42z" />
        <path fill="#ffe5a0" d="M98 49h4v-3h9v3h4v10h-4v3h-9v-3h-4z" />
        <path
          className="yard-clouds"
          fill="#ffe2bb"
          opacity=".8"
          d="M5 45h11v-2h10v-2h16v3h8v1h12v2H5zm43-9h9v-3h13v2h8v2H48zm35 16h18v-3h13v3h18v2H83zM11 55h18v-2h4v-1h12v3h14v2H11z"
        />
        <path
          fill="#aa737a"
          d="M41 62h9v-4h6v-3h3v-4h3v4h4v5h8v3h13v-3h5v-5h3v-4h3v4h3v5h6v5h17v24H41z"
        />
        <path
          fill="#75546a"
          d="M41 72h10V58l4-9 4 9v9h5v-3h3v3h6v-4h3v4h7V53h4v-6l4-9 4 9v7h3v16h8v-6h3v-4l4-9 4 9v15h10v18H41z"
        />
        <path fill="#ffc77b" d="M54 60h1v4h-1zm36-10h2v3h-2zm22 12h2v4h-2z" />
        <path
          fill="#484057"
          d="M40 68h5v4h5v4h5v-3h7v-5h4v-8h2v8h4v3h7v9h11v-4h9v-4h5v-5h2v3h4v3h5v-5h9v-3h4v39H40z"
        />
        <path fill="#382939" d="M58 25h3v70h-3zm49 0h3v70h-3zM42 70h85v3H42z" />
      </g>
      <path fill="#2a2030" d="M0 96h168v48H0z" />
      <path fill="#836455" d="M0 97h168v4H0zm0 12h168v35H0z" />
      <path
        fill="#644949"
        d="M0 115h168v2H0zm0 9h168v2H0zm0 12h168v2H0zM30 109h4l-20 35h-5zM134 109h4l21 35h-5z"
      />
      <path fill="#402232" d="M57 109h54l27 35H29z" />
      <path fill="#c48b4e" d="M60 109h48l25 35H34z" />
      <path fill="#923e40" d="M62 109h44l23 35H38z" />
      <path
        fill="#3a2531"
        d="M18 127h10v-6h14v-5h84v5h14v6h10v9h-10v4H28v-4H18z"
      />
      <path
        fill="#78606a"
        d="M20 128h10v-6h14v-4h80v4h14v6h10v6h-10v4H30v-4H20z"
      />
      <path
        fill="#c8996e"
        d="M20 128h10v-6h14v-4h80v4h14v6h10v3h-10v3H30v-3H20z"
      />
      <path
        fill="#674c59"
        d="M26 128h8v-4h12v-4h76v4h12v4h8v2h-9v2H34v-2h-8z"
      />
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(168) scale(-1 1)" : undefined}
        >
          <path fill="#292335" d="M30 112V98h3V56h-3V45h16v11h-2v42h3v14z" />
          <path fill="#756477" d="M32 109v-9h3V55h7v45h3v9zM32 47h13v6H32z" />
          <path
            fill="#b28b7d"
            d="M32 47h13v2H32zm3 8h2v42h-2zm-2 45h12v2H33z"
          />
          <path
            fill="#241929"
            d="M4 13h25v6h-3v37h-4v3h-4v4h-4v-4h-4v-3H6V19H4z"
          />
          <path fill="#a3393d" d="M8 14h16v40h-4v3h-4v3h-1v-3h-4v-3H8z" />
          <path fill="#782639" d="M9 17h3v36H9zm11 0h3v36h-3z" />
          <path
            fill="#e1a452"
            d="M4 14h24v2H4zm5 7h1v31H9zm13 0h1v31h-1zM11 51h3v3h-3zm7 0h3v3h-3zM14 54h4v3h-4z"
          />
          <path
            fill="#ffda77"
            d="M11 32h2v2h2v-5h2v5h2v-2h2v7H11zm1 8h8v2h-8z"
          />
          <circle cx="15" cy="74" r="26" fill={"url(#" + id + "glow)"} />
          <path fill="#281d2c" d="M9 79h12v5h-3v4h-2v7h-2v-7h-2v-4H9z" />
          <path fill="#bf7542" d="M10 80h10v2H10zm4 5h2v2h-2z" />
          <g className="yard-fire">
            <path fill="#fa702a" d="M11 79v-7h2v2h1v-7h2v3h1v4h2v5z" />
            <path fill="#ffe28a" d="M13 79v-4h2v-3h1v4h1v3z" />
          </g>
        </g>
      ))}
    </svg>
  );
});
