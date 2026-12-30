import type { Trace } from "../../../../gameplay/progression/Traces";
import { EvidenceArt } from "./Evidence";
import "./close-up.css";

// Use the dialogue cursor as the timeline. Going back, skipping and resuming
// all reconstruct the same shot without an animation queue.
export function closeUp(id: Trace, line: number, witness?: string) {
  switch (id) {
    case "roster":
      return line === (witness ? 5 : 1) ? "writ" : undefined;
    case "mail":
    case "brand":
      return line >= 2 && line <= 3 ? "plate" : undefined;
    case "wardens":
      return line === 1 ? "roll" : undefined;
    case "free-company":
      return line === 2 || line === 3 ? "toll" : undefined;
    case "red-ledger":
      return line === 5 || line === 6 ? "books" : undefined;
    case "verdict":
      return line === 1 ? "bridge" : undefined;
    case "master":
      return line === 1 || line === 2 ? "cups" : undefined;
    case "trust":
      return line >= 3 && line <= 5 ? "hand" : undefined;
    case "portrait":
      return line === 2 || line === 3 ? "portrait" : undefined;
    case "engraving":
      return line <= 2 ? "clasp" : undefined;
    case "iona":
      return line === 4 ? "tags" : undefined;
    case "iron-widow":
      return line === 2 ? "rings" : undefined;
    case "red-abbot":
      return line === 2 ? "ash" : undefined;
    case "clockmaker":
      return line === 1 || line === 2 ? "bells" : undefined;
    case "nameless-duke":
      return line === 5 ? "arms" : undefined;
    case "register":
      return line >= 3 && line <= 5 ? "leaf" : undefined;
    case "scribe":
      return line === 6 ? "key" : undefined;
    case "door":
      return line >= 1 && line <= 5 ? "lock" : undefined;
    case "elite":
      return line >= 2 && line <= 5 ? "dinner" : undefined;
    case "finale":
      if (line === 2 || line === 14) return "name";
      if (line >= 4 && line <= 8) return "dawn";
  }
}

type Shot = NonNullable<ReturnType<typeof closeUp>>;
const row = (n: number) => Array.from({ length: n }, (_, i) => i);

function Sheet({ x = 26 }: { x?: number }) {
  return (
    <g transform={"translate(" + x + " 6)"}>
      <path d="M1 1h55v4h3v7h-5v42h-3v3H-4v-9h5z" fill="#251722" />
      <path d="M3 2h51v3h3v5h-5v42h-3v3H-2v-5h5z" fill="#b07346" />
      <path d="M5 3h47v5h-2v42H5z" fill="#f3ce8d" />
      <path d="M5 3h47v1H5zM0 50h47v2H0zM6 9h43v35H6z" fill="#ffe1a0" />
      <path
        d="M6 7h44v2H6zM0 53h47v1H0zM49 10h1v29h-1zM6 45h43v2H6z"
        fill="#d89c64"
      />
      <path
        d="M8 16h4v1H8zm37 9h2v1h-2zM12 37h3v1h-3zM28 42h1v1h-1zM6 30h43v1H6z"
        fill="#edc37e"
      />
    </g>
  );
}

function Seal({ x }: { x: number }) {
  return (
    <g transform={"translate(" + x + " 39)"}>
      <path fill="#792739" d="M2 0h8v2h2v7h-2v9l-3-3-3 3v-7H2V9H0V2h2z" />
      <path fill="#cd4937" d="M2 1h7v2h2v5H9v2H3V8H1V3h1z" />
      <path fill="#ffb751" d="M3 4l2 1 1-3 2 3 1-1v3H3z" />
    </g>
  );
}

function Mark({
  x = 42,
  y = 14,
  silent = false,
}: {
  x?: number;
  y?: number;
  silent?: boolean;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path fill="#673336" d="M10 0h4v3h4v3h2v8h2v3h2v3H0v-3h2v-3h2V6h2V3h4z" />
      <path fill="#cc8045" d="M7 6h10v2h1v7H6V8h1zM2 17h20v2H2z" />
      <path
        fill="#ffe5a0"
        d="M8 6h4v2h-2v5H7V8h1zM3 17h3v2H3zm5 0h3v2H8zm5 0h3v2h-3z"
      />
      {!silent && <path fill="#653333" d="M10 20h4v3h-4z" />}
    </g>
  );
}

function Parchment({
  shot,
  line,
  hero,
}: {
  shot: Shot;
  line: number;
  hero: string;
}) {
  if (shot === "books")
    return (
      <>
        {[0, 1].map((i) => (
          <g key={i} transform={"translate(" + (i * 49 + 2) + " 3) scale(.92)"}>
            <Sheet x={2} />
            <path
              d="M14 21h29v2H14zm0 4h19v1H14zm0 3h22v1H14zm0 15h13v1H14z"
              fill="#bd774c"
            />
            <text x="29" y="18">
              {i ? "Король" : "Город"}
            </text>
            <text x="29" y="38">
              {i ? "Сын судьи" : "Мельник"}
            </text>
            {line === 6 && <Seal x={34} />}
          </g>
        ))}
      </>
    );
  return (
    <>
      <Sheet />
      {shot === "hand" ? (
        <g>
          <path
            d="M48 53V43l-9-10v-6h4l4 5V18h4v10h1V15h4v13h1V17h4v14h1V21h4v17l-5 7v8z"
            fill="#624038"
          />
          {line > 3 && (
            <g className="touch">
              <path
                d="M50 68V42L40 32v-4h3l6 7V19h2v10h2V16h3v13h2V18h3v15h2V22h2v16l-5 7v23z"
                fill="#bf7352"
              />
              <path
                d="M50 30h10v10H49v-7h1zM54 17h1v12h-1zM50 20h1v8h-1zM59 19h1v10h-1z"
                fill="#f8bc80"
              />
              <path fill="#443044" d="M47 48h16v20H47z" />
              <path fill="#dfa84f" d="M48 49h14v2H48zm0 6h14v1H48z" />
            </g>
          )}
          {line === 5 && (
            <path
              d="M37 18v-4h4M66 14h4v4M37 39v5h4M67 44h4v-5"
              fill="none"
              stroke="#fff9cf"
              strokeWidth="2"
            />
          )}
        </g>
      ) : shot === "roll" ? (
        <>
          {row(9).map((i) => (
            <path
              key={i}
              transform={"translate(36 " + (18 + i * 4) + ")"}
              fill="#8a493a"
              d={
                "M0 0h" +
                (8 + (i % 3) * 3) +
                "v1H0zm18 0h" +
                (17 - (i % 3) * 2) +
                "v1H18z"
              }
            />
          ))}
        </>
      ) : shot === "toll" ? (
        <>
          <path d="M39 21h27v2H39zm0 4h17v1H39z" fill="#905139" />
          <Seal x={59} />
          {line === 3 && (
            <text x="54" y="35">
              И его сыновья
            </text>
          )}
        </>
      ) : shot === "leaf" && line < 5 ? (
        <>
          {row(5).map((i) => (
            <path
              key={i}
              fill={line === 3 ? "#a68a70" : "#bd9368"}
              transform={"translate(37 " + (19 + i * 6) + ")"}
              d="M1 0h24v1H1zM4 1h27v1H4zM0 2h20v1H0zm25 0h5v1h-5z"
            />
          ))}
        </>
      ) : (
        <>
          <Mark />
          <path fill="#bf8053" d="M34 49h39v1H34zM35 42h1v1h-1z" />
          <g transform="translate(6 10)">
            <Seal x={66} />
          </g>
          <text
            className="name-ink"
            x="54"
            y="46"
            style={{
              fontSize:
                Math.min(7, 55 / Math.max(1, Array.from(hero).length)) + "px",
            }}
          >
            {hero}
          </text>
        </>
      )}
    </>
  );
}

function Lock({ line }: { line: number }) {
  return (
    <>
      {row(7).map((i) => (
        <g key={i} transform={"translate(" + i * 16 + " 0)"}>
          <path fill={i % 2 ? "#643033" : "#542733"} d="M0 0h15v68H0z" />
          <path fill="#402334" d="M3 5h1v26H3zm3 34h1v21H6zm4-20h2v19h-2z" />
          <path fill="#8b4540" d="M0 0h1v68H0zM5 4h1v11H5z" />
        </g>
      ))}
      <path
        fill="#251a29"
        d="M0 4h108v9H0zM0 54h108v9H0zM44 13h20v4h5v33h-5v5H44v-5h-5V17h5z"
      />
      <path fill="#504050" d="M0 6h108v4H0zM0 56h108v4H0z" />
      <path fill="#ae633a" d="M45 15h18v4h4v29h-4v4H45v-4h-4V19h4z" />
      <path fill="#f2b854" d="M45 15h18v2H45zm-4 4h3v26h-3zm6 30h14v2H47z" />
      <path fill="#653339" d="M45 19h18v28H45z" />
      <path fill="#372031" d="M51 36h6v4h-1v4h-4v-4h-1z" />
      {row(6).map((i) => (
        <path
          key={i}
          transform={"translate(" + (6 + 18 * i) + " 7)"}
          d="M0 0h3v2H0zM0 50h3v2H0z"
          fill="#b28b66"
        />
      ))}
      <g className="handle" data-turned={line === 3 || line === 4}>
        <path fill="#2b1d2c" d="M48 21h12v3h26v-2h6v10h-6v-2H60v3H48z" />
        <path fill="#d1823b" d="M49 22h10v4h28v-2h4v6h-4v-2H59v3H49z" />
        <path fill="#ffe588" d="M51 23h6v2h-6zm9 3h26v1H60zm27-2h3v2h-3z" />
      </g>
      {line === 1 &&
        [0, 1, 2].map((n) => (
          <path
            className="knock"
            style={{ animationDelay: n * 0.5 + "s" }}
            key={n}
            fill="#ffd983"
            d={"M" + (47 + 6 * n) + " 8h3v2h-3z"}
          />
        ))}
    </>
  );
}

function Supper({ shot, line }: { shot: Shot; line: number }) {
  const mugs = shot === "cups";
  return (
    <>
      <path fill="#261b2b" d="M4 5h100v53H4zM9 58h9v8H9zm81 0h9v8h-9z" />
      {row(5).map((i) => (
        <g key={i} transform={"translate(7 " + (7 + i * 9) + ")"}>
          <path d="M0 0h94v8H0z" fill={i % 2 ? "#a75d40" : "#915039"} />
          <path d="M0 0h94v1H0zM6 4h11v1H6zm68 1h8v1h-8z" fill="#cb8351" />
          <path d="M28 5h26v1H28zM62 3h8v1h-8z" fill="#743833" />
        </g>
      ))}
      <path fill="#6c3330" d="M7 52h94v4H7z" />
      {mugs ? (
        [22, 62].map((x) => (
          <g key={x} transform={"translate(" + x + " 15)"}>
            <path d="M-3 22h25v3H-3zM0 0h19v5h6v12h-6v6H0z" fill="#3e2430" />
            <path d="M2 3h15v18H2zM19 7h4v8h-4z" fill="#c38552" />
            <path d="M3 5h3v15H3zm6 0h2v15H9zm10 3h3v6h-3z" fill="#754034" />
            <path d="M2 2h15v3H2zM2 17h15v2H2z" fill="#eec48a" />
            {x === 62 && <path d="M11 1h4v4h-2v2h-2z" fill="#3f2330" />}
          </g>
        ))
      ) : (
        <>
          {[14, 68].map((x) => (
            <g key={x} transform={"translate(" + x + " 17)"}>
              <path fill="#713933" d="M0 18h27v4H0z" />
              {(x === 14 || line < 4) && (
                <g className="supper-plate">
                  <path fill="#43232d" d="M4 2h17v3h5v10h-4v4H4v-4H0V5h4z" />
                  <path fill="#ffe9ad" d="M5 3h15v3h4v8h-4v3H5v-3H2V6h3z" />
                  <path fill="#b99577" d="M7 5h11v2h3v6h-3v2H7v-2H5V7h2z" />
                  <path d="M7 9h12v4H7z" fill="#b96c38" />
                </g>
              )}
            </g>
          ))}
          <path fill="#3a2633" d="M47 36h14v4H47zM50 32h8v5h-8z" />
          <path fill="#f1ca85" d="M51 20h6v14h-6z" />
          <path fill="#ff9634" d="M52 11h3v3h2v5h-6v-5h1z" />
          <path fill="#fff3c1" d="M53 15h2v4h-2z" />
        </>
      )}
    </>
  );
}

function Plate({ extra }: { extra: boolean }) {
  return (
    <>
      <path fill="#231c2b" d="M8 12h92v41H8zM15 53h78v3H15zM23 56h62v2H23z" />
      <path fill="#52506a" d="M10 14h88v37H10z" />
      <path fill="#858398" d="M11 15h86v24H11z" />
      <path fill="#c5c6c7" d="M12 15h84v2H12zm0 4h28v1H12zm57 17h24v1H69z" />
      <path fill="#7b4032" d="M9 39h90v10H9z" />
      <path
        fill="#492733"
        d="M9 47h90v2H9zm5-5h2v2h-2zm7 0h2v2h-2zm7 0h2v2h-2zm7 0h2v2h-2z"
      />
      <path fill="#b96643" d="M9 39h90v1H9zm60 5h24v1H69z" />
      <path
        fill="#463748"
        d="M14 18h3v3h-3zm77 0h3v3h-3zM39 18h8v1h-8zm4 1h8v1h-8zm30 14h12v1H73zm-51 1h2v1h-2z"
      />
      <path fill="#ffe1a3" d="M14 18h2v1h-2zm77 0h2v1h-2zM47 38h16v1H47z" />
      <path fill="#fcc86e" d="M46 37h18v14H46z" />
      <path fill="#774037" d="M49 40h12v8H49z" />
      <path fill="#ffd880" d="M47 43h10v2H47z" />
      {row(14).map((i) => (
        <g
          className="notch"
          key={i}
          transform={"translate(" + (17 + 5 * i + (i > 6 ? 5 : 0)) + " 23)"}
          style={{ animationDelay: i * 65 + "ms" }}
        >
          <path fill="#312942" d="M1 0h2v5H2v4H0V5h1z" />
          <path fill="#dbd6bc" d="M3 1h1v5H3zM2 6h1v3H2z" />
        </g>
      ))}
      {extra && <path fill="#ffe488" d="M92 26h2v6h-2z" />}
    </>
  );
}

function Insert({
  shot,
  line,
  hero,
}: {
  shot: Shot;
  line: number;
  hero: string;
}) {
  switch (shot) {
    case "lock":
      return <Lock line={line} />;
    case "plate":
      return <Plate extra={line === 3} />;
    case "bells":
      return (
        <>
          <path
            d="M0 7h108v5H0zM21 11v56m33-56v56m33-56v31h20"
            stroke="#c28862"
            strokeWidth="2"
            fill="#5a3033"
          />
          {[9, 42, 75].map((x) => (
            <Mark x={x} key={x} silent={x === 75} />
          ))}
        </>
      );
    case "cups":
    case "dinner":
      return <Supper shot={shot} line={line} />;
    case "tags":
      return (
        <>
          {[0, 1].map((i) => (
            <g
              key={i}
              transform={
                i ? "translate(6 12) rotate(-8 54 34)" : "rotate(12 54 34)"
              }
            >
              <path d="M28 15h51v19H28l-8-10z" fill="#402634" />
              <path
                d="M30 17h47v15H30l-7-8z"
                fill={i ? "#ffe09b" : "#c48349"}
              />
              <path
                d="M30 23h4v3h-4zM40 23h24v1H40zm0 3h14v1H40z"
                fill="#824430"
              />
              <path d="M32 24H12V0" fill="none" stroke="#c7864e" />
            </g>
          ))}
        </>
      );
    case "rings":
    case "clasp":
    case "key":
    case "arms":
    case "ash":
      return (
        <>
          <path fill="#42202c" d="M21 5h66v57H21z" />
          <path fill="#943648" d="M23 7h62v53H23z" />
          <path fill="#702a40" d="M24 8h9v51h-9zm41 0h14v51H65z" />
          <path stroke="#e6ab61" fill="none" d="M25 9h58v49H25z" />
          <svg x="28" y="6" width="54" height="54" viewBox="0 0 48 48">
            <EvidenceArt id={shot === "clasp" ? "brooch" : shot} />
          </svg>
          {shot === "clasp" && (
            <text
              x="54"
              y="56"
              fill="#ffe38b"
              style={{
                fontSize: Math.min(6, 68 / Array.from(hero).length) + "px",
              }}
            >
              {hero}
            </text>
          )}
        </>
      );
    case "bridge":
    case "dawn":
    case "portrait":
      return null;
    default:
      return <Parchment shot={shot} line={line} hero={hero} />;
  }
}

export function CloseUp({
  shot,
  line,
  hero,
}: {
  shot: Shot;
  line: number;
  hero: string;
}) {
  return (
    <div className="trace-insert" data-shot={shot} aria-hidden="true">
      <svg viewBox="0 0 108 68" shapeRendering="crispEdges">
        <Insert shot={shot} line={line} hero={hero} />
      </svg>
    </div>
  );
}
