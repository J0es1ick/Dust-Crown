import { memo, type CSSProperties } from "react";
import "./styles/watch.css";

export function Seal() {
  return (
    <svg
      className="watch-seal"
      aria-hidden="true"
      viewBox="0 0 74 28"
      shapeRendering="crispEdges"
    >
      <path
        fill="#9c6942"
        d="M0 16h21v1H0zm53 0h21v1H53zM19 14h2v2h2v1h-2v2h-2zM55 14h-2v2h-2v1h2v2h2z"
      />
      <path
        fill="#edb765"
        d="M26 8h3v3h3v3h2v-4h2V5h2v5h2v4h2v-3h3V8h3v4h-1v6h-1v2H28v-2h-1v-6h-1zM28 22h18v2H28z"
      />
      <path
        fill="#fff5be"
        d="M36 0h2v3h-2zM30 16h2v2h-2zm12 0h2v2h-2zM36 14h2v4h-2z"
      />
    </svg>
  );
}

export const Dust = memo(function Dust() {
  return (
    <div className="watch-dust" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: ((i * 37) % 100) + "%",
              top: ((i * 19) % 98) + "%",
              animationDelay: -((i * 17) % 23) + "s",
              animationDuration: 7 + (i % 6) + "s",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
});

function Lamp({ x }: { x: number }) {
  return (
    <g transform={"translate(" + x + " 108)"}>
      <rect x="-2" y="12" width="4" height="22" fill="#100f1c" />
      <rect x="-7" y="29" width="14" height="3" fill="#574052" />
      <path fill="#b27145" d="M-9 13H9v2H7v3H5v2H-5v-2H-7v-3H-9z" />
      <g className="watch-flame">
        <path fill="#ea653a" d="M-7 13V6h2V2h2V-5h2v2h2V0h1v5h3V2h1v6h1v5z" />
        <path fill="#ffc14a" d="M-5 13V8h2V5h2V1h1v5h2v3h2v4z" />
        <path fill="#fff7a4" d="M-2 13V9h2V6h1v4h1v3z" />
      </g>
    </g>
  );
}

function Wing({ room }: { room: boolean }) {
  return (
    <>
      <g clipPath="url(#watch-stone)">
        <rect width="180" height="180" fill="#19182b" />
        {Array.from({ length: 18 }, (_, i) => (
          <g key={i} transform={"translate(0 " + 10 * i + ")"}>
            {Array.from({ length: 8 }, (_, j) => (
              <g
                key={j}
                transform={"translate(" + (j * 26 - (i % 2) * 13) + " 0)"}
              >
                <rect
                  width="25"
                  height="9"
                  fill={
                    ["#302e46", "#373249", "#41384c", "#363047"][
                      (i * i + 3 * j + i * j) % 4
                    ]
                  }
                />
                <path d="M1 0h23v1H1z" fill="#55475d" opacity=".65" />
              </g>
            ))}
          </g>
        ))}
      </g>
      <path
        fill="#191529"
        d="M92 180V61h4V49h6V38h9V28h10V19h13v-6h15V9h32V0H0v180z"
        opacity=".26"
      />
      <path
        fill="#191622"
        d="M91 180V60h3V48h6V37h9V27h10V18h13v-6h15V8h33v6h-32v5h-13v6h-11v8h-10v10h-8v10h-5v127z"
      />
      <path
        fill="#867083"
        d="M103 178V64h3V52h5V42h8v-9h9v-7h11v-6h14v-3h27v6h-25v4h-12v5h-10v7h-9v8h-7v9h-5v10h-3v112z"
      />
      <path
        fill="#1e1a2e"
        d="M86 63h25v6H86zM88 70h21v88H88zM84 158h28v6H84zM80 164h36v16H80z"
      />
      <path
        fill="#635268"
        d="M88 63h22v3H88zM91 70h11v87H91zM85 158h26v3H85zM82 165h28v12H82z"
      />
      <path
        fill="#c29272"
        d="M105 70h3v87h-3zM106 68h5v2h-5zM110 165h2v12h-2z"
      />
      <g className="watch-banner">
        <path
          fill="#1a1424"
          d="M31 18h50v6H31zM36 24h40v63H36zM41 87h30v4H41zM46 91h20v4H46zM51 95h10v4H51z"
        />
        <path
          fill="#852e43"
          d="M38 22h36v62h-5v4h-5v4h-5v3h-6v-3h-5v-4h-5v-4h-5z"
        />
        <path fill="#b9484c" d="M44 23h5v60h-5zM55 23h12v60H55z" />
        <path
          fill="#d99857"
          d="M30 18h52v2H30zM41 22h1v60h-1zM70 22h1v60h-1zM55 38h2v5h3v6h4v-3h3v-4h2v8h-2v7H45v-7h-2v-8h2v4h3v3h4v-6h3zM46 59h20v2H46zM55 65h2v6h-2z"
        />
      </g>
      <path fill="#251e30" d="M0 147h83v32H0z" />
      <path fill="#634051" d="M0 147h82v3H0zM2 151h78v1H2z" />
      <g className="watch-lamp">
        <Lamp x={56} />
      </g>
      {room && (
        <g transform="translate(-24 134)">
          <path fill="#211626" d="M0 0h7v10h69v-5h6v49h-6v-9H7v9H0z" />
          <path
            fill="#93553e"
            d="M2 2h3v50H2zM77 7h3v45h-3zM7 36h69v6H7zM7 12h69v4H7z"
          />
          <path fill="#dbb67e" d="M7 24h62v3h7v8H7z" />
          <path fill="#a14a4c" d="M25 25h46v2h4v14H25z" />
          <path fill="#dd885a" d="M29 25h2v15h-2zM34 25h1v15h-1z" />
          <path fill="#f3dcab" d="M8 22h2v-2h14v2h3v5H8z" />
        </g>
      )}
    </>
  );
}

export const Archway = memo(function Archway({
  room = false,
}: {
  room?: boolean;
}) {
  return (
    <svg
      className="night-watch"
      viewBox="0 0 360 224"
      preserveAspectRatio={room ? "xMidYMid slice" : "none"}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="watch-stone">
          <path d="M0 0H180V18H149V24H136V31H126V41H117V52H109V180H0z" />
        </clipPath>
      </defs>
      {[
        "#262443",
        "#373358",
        "#514573",
        "#765578",
        "#ae666e",
        "#da8566",
        "#ffb065",
        "#ffdd94",
      ].map((fill, i) => (
        <rect key={fill} width="360" y={i * 16} height={17} fill={fill} />
      ))}
      <path
        fill="#ffe0a2"
        d="M170 40h20v2h4v3h4v4h3v6h2v15h-2v6h-3v4h-4v3h-4v2h-20v-2h-4v-3h-4v-4h-3v-6h-2V55h2v-6h3v-4h4v-3h4z"
      />
      <path
        fill="#ffb483"
        opacity=".65"
        d="M106 58h35v3h26v2h-61zM192 70h65v5h-70v-2h5zM118 82h31v-3h32v3h11v2h-74zM207 43h38v3h-38z"
      />
      <path
        fill="#935671"
        d="M90 105h31v-8h10v-9h14v6h10v6h33v-7h9v-7h13v7h11v-5h23v89H90z"
      />
      {Array.from({ length: 19 }, (_, i) => (
        <g
          key={i}
          transform={
            "translate(" + (100 + 9 * i) + " " + (103 + ((i * 19) % 21)) + ")"
          }
        >
          <path fill="#503755" d="M0 0h2v-2h2v-2h2V0h3v50H0z" />
          <path fill="#e89369" d="M2 5h1v3H2z" />
        </g>
      ))}
      <path
        fill="#302840"
        d="M90 179v-59h24v-10h18v4h6V88h-2v-4h3v-6h3v-5h2v-8h2v8h2v5h3v6h3v4h-2v38h70V99h-2v-4h4v-7h4v-9h2v9h4v7h4v4h-2v25h28v55z"
      />
      <path
        fill="#f2ba70"
        d="M143 94h2v6h-2zM148 94h1v6h-1zM226 104h2v5h-2zM232 104h1v5h-1z"
      />
      <path fill="#292234" d="M0 146h360v78H0z" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          fill={i % 2 ? "#463348" : "#50384a"}
          d={"M0 " + (148 + i * 10) + "h360v9H0z"}
        />
      ))}
      <path
        fill="#312331"
        d="M134 154h92v6h6v6h8v8h10v10h12v10h15v12h18v12h19v6H46v-6h19v-12h18v-12h15v-10h12v-10h10v-8h8v-6h6z"
      />
      <path
        fill="#7f3849"
        d="M139 155h82v6h6v6h8v8h10v10h12v10h15v12h18v12h19v5H51v-5h19v-12h18v-12h15v-10h12v-10h10v-8h8v-6h6z"
      />
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(360) scale(-1 1)" : undefined}
        >
          <path
            fill="#c18059"
            d="M142 158h3v7h-6v6h-7v8h-10v10h-12v10H96v11H80v12H67v-3h10v-12h16v-11h14v-10h12v-10h10v-8h7v-6h6z"
          />
          <Wing room={room} />
        </g>
      ))}
      {!room && (
        <g>
          <defs>
            <pattern
              id="gallery-bricks"
              width="52"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <rect width="52" height="20" fill="#171626" />
              <path
                fill="#363246"
                d="M0 0h25v9H0zM26 0h25v9H26zM13 10h25v9H13zM39 10h13v9H39zM0 10h12v9H0z"
              />
              <path
                fill="#514255"
                d="M0 0h25v1H0zM26 0h25v1H26zM13 10h25v1H13zM39 10h13v1H39zM0 10h12v1H0z"
              />
            </pattern>
          </defs>
          <path fill="url(#gallery-bricks)" d="M360 0h116v180H360z" />
          <path fill="#22192b" d="M359 147h117v77H359z" />
          <path fill="#775664" d="M359 147h117v3H359zM359 151h117v1H359z" />
          <path
            fill="#5b4452"
            d="M359 180h117v7H359zM359 189h117v8H359zM359 199h117v8H359zM359 209h117v8H359z"
          />
          <path fill="#211a2d" d="M412 0h34v11h-5v151h5v18h-35v-18h5V11h-4z" />
          <path
            fill="#665064"
            d="M417 0h26v8h-26zM419 13h8v147h-8zM414 165h29v11h-29z"
          />
          <Lamp x={428} />
        </g>
      )}
      <path fill="#110e20" d="M0 0h476v9H0z" />
    </svg>
  );
});
