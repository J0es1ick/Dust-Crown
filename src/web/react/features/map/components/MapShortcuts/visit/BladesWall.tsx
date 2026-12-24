import { useId } from "react";

export function BladesWall() {
  const stone = useId();
  return (
    <svg
      className="taproom"
      shapeRendering="crispEdges"
      viewBox="0 0 480 80"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id={stone}
          width="36"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#342736" d="M0 0h36v16H0z" />
          <path
            fill="#584353"
            d="M0 1h16v6H0zM17 1h18v6H17zM0 9h8v6H0zM9 9h17v6H9zM27 9h9v6H27z"
          />
          <path fill="#70505b" d="M1 1h14v1H1zM10 9h12v1H10zM28 9h8v1h-8z" />
        </pattern>
      </defs>
      <path fill={"url(#" + stone + ")"} d="M0 0h480v80H0z" />
      <path fill="#281e30" d="M0 66h480v14H0zM0 0h480v8H0z" />
      <path fill="#996348" d="M0 68h480v3H0zM0 76h480v2H0z" />
      {[16, 104, 197, 283, 376, 464].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path fill="#271c2b" d="M-9 0H9v12H7v54h4v14h-22V66h4V12h-2Z" />
          <path fill="#88604e" d="M-7 0H7v9H5v59h4v10H-9V68h4V9h-2Z" />
          <path fill="#d08a54" d="M-5 10h2v55h-2zM-8 67H8v2H-8zM-8 8H8v2H-8z" />
          <path fill="#3c2231" d="M-5 33H5v13H-5z" />
          <path fill="#dc8141" d="M-4 34H4v9H-4z" />
          <path fill="#fff5a6" d="M-2 34H2v8H-2z" />
        </g>
      ))}
      {[150, 330].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path
            fill="#281f31"
            d="M-34 61V24h5v-6h7v-5h10V9h24v4h10v5h7v6h5v37z"
          />
          <path
            fill="#7c748c"
            d="M-30 56V28h4v-6h7v-5h10v-4H9v4h10v5h7v6h4v28z"
          />
          <path fill="#f3ae7e" d="M-30 34h60v22h-60z" />
          <path fill="#ffe5a0" d="M-30 45h60v11h-60z" />
          <path
            fill="#57364b"
            d="M-30 55v-6h5v-5h8v5h5v-9h8v10H8v-5h10v-6h6v9h6v8z"
          />
          <path
            fill="#39273a"
            d="M-2 12H2v47H-2zM-19 18h3v41h-3zM16 18h3v41h-3zM-31 31h62v3h-62z"
          />
          <path fill="#be8757" d="M-36 59h72v3h-72z" />
        </g>
      ))}
      {[46, 179, 301, 434].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path fill="#642538" d="M-11 0h22v48l-11 9-11-9z" />
          <path fill="#ad3948" d="M-7 0H7v47l-7 5-7-5z" />
          <path
            fill="#ffcf7e"
            d="M-1 16h2v18h3v2h-3v5h-2v-5h-3v-2h3zM-11 45h22v2h-22z"
          />
        </g>
      ))}
      <path fill="#1e1c2a" d="M208 1h64v65l-32 10-32-10z" />
      <path fill="#256064" d="M212 1h56v57l-28 11-28-11z" />
      <path fill="#4a8a82" d="M215 1h2v54h-2zM263 1h2v54h-2z" />
      <path
        fill="#ffd47a"
        d="M231 18l5 4 4-7 4 7 5-4-1 10h-16zM232 30h16v2h-16z"
      />
      <path stroke="#fff1d2" strokeWidth="3" d="M222 27l33 30m3-30-33 30" />
      <path stroke="#e89c44" strokeWidth="3" d="M243 55l12-12m-18 12-12-12" />
    </svg>
  );
}

export function Purse() {
  return (
    <svg aria-hidden="true" viewBox="0 0 56 24" shapeRendering="crispEdges">
      <path fill="#2c1b29" d="M0 8h56v12H0zm3 12h6v4H3zm44 0h6v4h-6z" />
      <path fill="#945039" d="M2 9h52v9H2z" />
      <path fill="#e1a555" d="M2 9h52v2H2zM5 19h2v4H5zm44 0h2v4h-2z" />
      <path fill="#913547" d="M16 9h24v13H16z" />
      <path
        fill="#ffc15d"
        d="M19 11h2v10h-2zm16 0h2v10h-2zM4 5h8v4H4zm9-3h6v7h-6zm28 5h9v2h-9z"
      />
      <path fill="#fff1bb" d="M4 5h7v1H4zm9-3h6v1h-6zm11 2h13v6H24z" />
      <path stroke="#69453e" d="M26 6h7m-7 2h5" />
    </svg>
  );
}
