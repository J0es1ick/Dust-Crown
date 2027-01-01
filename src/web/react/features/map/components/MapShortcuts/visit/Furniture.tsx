import { memo } from "react";
import type { Fixture } from "./floorPlan";

const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Keg({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path fill="#392436" d="M1 4h3V1h12v3h3v19h-3v3H4v-3H1z" />
      <path fill="#a75b3e" d="M3 5h14v17H3zM5 22h10v2H5z" />
      <path fill="#6a3833" d="M6 9h2v15H6zM12 9h2v15h-2z" />
      <path fill="#d58c50" d="M3 4h3V3h8v1h3v3H3z" />
      <path fill="#774037" d="M5 5h10v2H5z" />
      <path fill="#53465a" d="M2 9h16v3H2zM2 18h16v3H2z" />
      <path stroke="#b09b86" d="M3 9h12M3 18h12" />
    </g>
  );
}
export function Flora({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path fill="#372635" d="M3 15h18v6h-2v7h-3v2H7v-2H5v-7H3z" />
      <path fill="#ad6151" d="M5 17h14v2H5zM7 21h10v6H7z" />
      <path fill="#edb475" d="M5 17h11v1H5zM7 21h3v4H7z" />
      <path
        fill="#275048"
        d="M3 14H0V8h5v2h3V3h3V0h4v11h3V7h6v5h-3v3h-5v3H7v-4z"
      />
      <path
        fill="#538053"
        d="M1 9h4v2h3v3H4v-2H1zM10 4h4v9h-4zM16 12h3V9h4v2h-2v3h-5z"
      />
      <path
        fill="#97b655"
        d="M10 4h2V1h2v5h-2v4h-2zM18 10h3v2h-3zM2 9h2v2H2z"
      />
    </g>
  );
}
function Bottle({ x, y, hue }: { x: number; y: number; hue: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path fill="#362836" d="M2 0h4v4h2v9H0V4h2z" />
      <path
        fill={["#598a66", "#3b8a98", "#9d4b37", "#d09c47"][hue % 4]}
        d="M3 1h2v4h2v7H1V5h2z"
      />
      <path fill="#f3d9a1" d="M2 0h4v1H2zM2 7h4v3H2zM2 5h1v2H2z" />
    </g>
  );
}
export function Library({ books = false }: { books?: boolean }) {
  return (
    <g>
      <path fill="#332331" d="M0 0h76v50H0z" />
      <path fill="#945139" d="M2 2h72v46H2z" />
      <path fill="#482935" d="M5 5h66v17H5zM5 26h66v17H5z" />
      {[0, 1].map((row) => (
        <g key={row} transform={"translate(6 " + (7 + row * 21) + ")"}>
          {books
            ? sequence(12).map((i) => (
                <g
                  key={i}
                  transform={
                    "translate(" + (i * 5 + 2) + " " + ((i + row) % 3) + ")"
                  }
                >
                  <path
                    fill={
                      ["#b86744", "#739488", "#ae8f56", "#644a66", "#923b38"][
                        (i + 2 * row) % 5
                      ]
                    }
                    d="M0 0h4v14H0z"
                  />
                  <path fill="#e1ae6d" d="M0 2h4v1H0zM1 10h3v1H1z" />
                </g>
              ))
            : [0, 10, 19, 30, 44, 55].map((x, i) => (
                <Bottle key={i} x={x} y={2} hue={i + row} />
              ))}
          <path stroke="#ca8956" strokeWidth="2" d="M-4 16h72" />
        </g>
      ))}
      <path fill="#db9953" d="M2 2h72v2H2zM2 4h2v41H2z" />
    </g>
  );
}
function Candle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path fill="#573340" d="M0 13h8v2H0z" />
      <path fill="#f6ce8e" d="M2 6h4v7H2z" />
      <path fill="#ffb135" d="M2 1h2V0h1v2h1v4H2z" className="flame" />
      <path fill="#fff5aa" d="M3 3h2v3H3z" />
    </g>
  );
}
export function TavernBar() {
  return (
    <svg
      viewBox="0 0 170 46"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#2c1e2c99" d="M1 9h23v14h125V9h20v36H1z" />
      <path fill="#3f2430" d="M2 6h21v16h124V6h21v36H2z" />
      <path fill="#874432" d="M5 27h160v13H5z" />
      {sequence(15).map((i) => (
        <path key={i} fill="#693333" d={"M" + (7 + 11 * i) + " 28h3v12h-3z"} />
      ))}
      <path fill="#4a2830" d="M0 3h25v14h120V3h25v28H0z" />
      <path fill="#b46a41" d="M2 5h21v14h124V5h21v23H2z" />
      <path
        stroke="#794533"
        d="M3 11h20M3 17h20M147 11h20M147 17h20M3 24h164M25 19v8M67 19v8M121 19v8"
      />
      <path stroke="#efb566" strokeWidth="2" d="M3 6h19M148 6h19M2 28h166" />
      <path fill="#bf7549" d="M8 36h154v2H8z" />
      <Bottle x={8} y={0} hue={1} />
      <Bottle x={17} y={10} hue={0} />
      <Candle x={147} y={8} />
      <Candle x={155} y={0} />
      {[44, 105, 117].map((x) => (
        <g key={x} transform={"translate(" + x + " 16)"}>
          <path fill="#704036" d="M0 0h8v2h2v5H8v3H0z" />
          <path fill="#e5a84c" d="M1 0h6v8H1z" />
          <path fill="#fff1bc" d="M0 0h8v3H0zM1 3h2v4H1z" />
        </g>
      ))}
    </svg>
  );
}
function Tabletop({ kind }: { kind: string }) {
  const round = kind === "round";
  return (
    <>
      <path fill="#59303a" d="M11 28h7v13h-7zM54 28h7v13h-7z" />
      {round ? (
        <>
          <path fill="#402733" d="M10 19h6v-5h40v5h6v14h-6v4H16v-4h-6z" />
          <path fill="#deb878" d="M13 21h5v-5h36v5h5v9h-6v4H18v-4h-5z" />
          <path fill="#f7daa0" d="M18 19h36v9H18z" />
        </>
      ) : (
        <>
          <path fill="#382133" d="M1 14h70v23H1z" />
          <path fill="#945037" d="M3 16h66v18H3z" />
          <path fill="#b77249" d="M3 16h66v13H3z" />
          <path stroke="#88432e" d="M3 21h66M3 26h66M13 31h52" />
          <path stroke="#e69f5e" d="M3 16h65M3 28h66" />
        </>
      )}
      {kind === "books" ? (
        <>
          <path fill="#462838" d="M14 12h42v16H14z" />
          <path fill="#fce4a6" d="M15 11h18v15H15zM36 11h18v15H36z" />
          <path
            stroke="#a16b46"
            d="M19 16h10M19 19h10M19 22h7M39 16h10M39 19h10M39 22h10"
          />
          <Candle x={57} y={9} />
        </>
      ) : kind === "cups" ? (
        [9, 28, 47].map((x) => (
          <g key={x} transform={"translate(" + x + " 7)"}>
            <path fill="#5c3337" d="M0 0h17v9h-5v3H9v4h5v3H3v-3h4v-4H4V9H0z" />
            <path
              fill="#e49a39"
              d="M1 1h15v6H1zM4 3h9v6H4zM7 7h3v10H7zM4 16h9v2H4z"
            />
            <path fill="#ffdf72" d="M2 1h13v2H2zM5 3h2v4H5z" />
          </g>
        ))
      ) : kind === "goods" ? (
        [6, 19, 34, 48, 57].map((x, i) => (
          <Bottle key={x} x={x} y={10 + (i % 2) * 4} hue={i} />
        ))
      ) : kind === "cards" ? (
        <>
          {[11, 29, 44].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" +
                x +
                " " +
                (15 + (i % 2) * 4) +
                ") rotate(" +
                (-18 + i * 19) +
                ")"
              }
            >
              <path fill="#f3d7a3" d="M0 0h11v13H0z" />
              <path fill="#a54c46" d="M4 3h3v3H4zM2 6h7v2H2zM4 8h3v2H4z" />
            </g>
          ))}
          <Bottle x={56} y={8} hue={1} />
        </>
      ) : (
        <>
          <Bottle x={round ? 18 : 9} y={10} hue={0} />
          <Candle x={round ? 46 : 57} y={9} />
          <path fill="#715054" d="M26 17h20v12H26z" />
          <path fill="#f1d8b5" d="M25 16h20v11H25z" />
          <path fill="#b15b31" d="M28 17h3v-3h8v3h3v6H28z" />
          <path fill="#e39c49" d="M31 17h6v2h-6zM29 19h2v2h-2z" />
        </>
      )}
    </>
  );
}
function Accessory({ kind, color }: { kind: string; color: string }) {
  const item = () => {
    switch (kind) {
      case "keg":
        return <Keg x={26} y={13} />;
      case "urn":
        return <Flora x={24} y={9} />;
      case "stool":
        return (
          <>
            <path fill="#392434" d="M22 21h28v12h-4v7h-5v-6H31v6h-5v-7h-4z" />
            <path
              fill="#874431"
              d="M24 23h24v7H24zM28 32h2v6h-2zM42 32h2v6h-2z"
            />
            <path fill="#d58d56" d="M24 23h24v4H24z" />
          </>
        );
      case "bones":
        return (
          <>
            <path
              fill="#2d2935"
              d="M21 22h5v-4h14v4h4v11h-5v5H27v-4h-6zM45 31h5v-4h5v4h-3v4h-5v4h-6v-4h4z"
            />
            <path
              fill="#c6b8aa"
              d="M23 23h5v-3h10v3h4v8h-5v5h-8v-4h-6zM46 32h5v-3h2v2h-3v3h-5v3h-2v-3h3z"
            />
            <path
              fill="#473448"
              d="M26 26h5v4h-5zM35 26h5v4h-5zM32 31h2v3h-2z"
            />
          </>
        );
      case "shard":
        return (
          <>
            <path
              fill="#342a4b"
              d="M16 39V24h8v4h4V15h5V7h8v9h3v7h4v-5h7v17h-5v4z"
            />
            <path
              fill="#3ba5a2"
              d="M19 36v-9h3v3h5v6zM31 36V17h4v-7h4v7h3v19zM45 35v-9h5v-6h3v13h-5v2z"
            />
            <path fill="#8ef0c9" d="M32 28V18h4v-7h2v8h-3v9zM48 30v-4h3v4z" />
          </>
        );
      case "quiver":
        return (
          <>
            {[19, 31, 42].map((x) => (
              <g key={x} transform={"translate(" + x + " 0)"}>
                <path fill="#332233" d="M0 10h10v11H7v15H3V21H0z" />
                <path fill="#e2c283" d="M4 13h2v21H4z" />
                <path fill={color} d="M1 12h3v6H1zM6 12h3v6H6z" />
              </g>
            ))}
            <path fill="#412c36" d="M17 24h37v16H17z" />
            <path fill="#9e5534" d="M20 26h31v12H20z" />
            <path fill="#ca915c" d="M20 27h31v2H20zM20 34h31v2H20z" />
          </>
        );
      case "shield":
        return (
          <>
            <path fill="#322539" d="M21 9h30v20h-5v5h-5v4H31v-4h-5v-5h-5z" />
            <path fill="#d79955" d="M23 11h26v17h-5v4h-5v4h-6v-4h-5v-4h-5z" />
            <path fill={color} d="M26 13h20v13h-4v4h-4v3h-4v-3h-4v-4h-4z" />
            <path fill="#ffe49a" d="M34 14h4v14h-4zM29 19h14v3H29z" />
          </>
        );
      case "crate":
      case "chest":
        return (
          <>
            <path fill="#3b2637" d="M15 14h42v25H15z" />
            <path fill="#9b5335" d="M17 16h38v20H17z" />
            <path fill="#6c3834" d="M19 22h34v3H19zM19 29h34v2H19z" />
            <path
              fill="#e29a56"
              d="M18 16h36v3H18zM18 19h3v16h-3zM51 18h3v17h-3z"
            />
            {kind === "chest" ? (
              <>
                <path
                  fill="#39293b"
                  d="M17 25h38v3H17zM23 15h4v22h-4zM45 15h4v22h-4z"
                />
                <path
                  fill="#ffe289"
                  d="M32 24h8v7h-8zM23 17h3v4h-3zM45 17h3v4h-3z"
                />
              </>
            ) : (
              <path stroke="#e29a56" strokeWidth="4" d="M21 34l29-15" />
            )}
          </>
        );
      default:
        return null;
    }
  };
  return <g transform="translate(-12 -13) scale(1.33)">{item()}</g>;
}

export const Furniture = memo(function Furniture({
  prop,
  memory,
  color,
  supplies,
}: {
  prop: Fixture;
  memory?: string;
  supplies?: boolean;
  color: string;
}) {
  const { x, y, w, kind } = prop;
  const accessory = [
    "chest",
    "crate",
    "shield",
    "quiver",
    "urn",
    "keg",
    "bones",
    "stool",
    "shard",
  ].includes(kind);
  return (
    <svg
      className={accessory ? "furniture accent" : "furniture"}
      aria-hidden={!memory}
      role={memory ? "img" : undefined}
      aria-label={memory && "Пустое место за столом · " + memory}
      viewBox="0 0 72 44"
      shapeRendering="crispEdges"
      style={{
        width: w + "%",
        left: x + "%",
        top: y + "%",
        zIndex: Math.round(y),
      }}
    >
      <path fill="#35202e55" d="M5 36h62v6H5z" />
      {accessory ? (
        <>
          <Accessory kind={kind} color={color} />
          {memory && <g>
            <title>Здесь сидел {memory}</title>
            <path fill="#442338" d="M25 25h22v4H25zm7-13h8v13h-8z"/>
            <path fill="#ffd797" d="M34 14h4v11h-4z"/>
            <path fill="#e67638" d="M35 3h2v3h2v6h-6V8h2z"/>
            <path fill="#fff5ac" d="M35 8h2v4h-2z"/>
            <path fill="#262036" d="M26 27h6v9h-3v-2h-3z"/>
          </g>}
        </>
      ) : kind === "armory" || kind === "archive" ? (
        <g>
          <path fill="#342031" d="M5 5h62v6h-3v26h3v4H5v-4h3V11H5z" />
          <path fill="#714039" d="M7 6h58v3H7zM10 10h52v27H10z" />
          <path fill="#402733" d="M13 11h46v25H13z" />
          <path
            fill="#c38449"
            d="M7 6h58v1H7zM10 11h1v24h-1zm51 0h1v24h-1zM7 37h58v2H7z"
          />
          {kind === "archive" ? (
            <>
              {[0, 1].map((row) => (
                <g
                  key={row}
                  transform={"translate(14 " + (row * 13 + 12) + ")"}
                >
                  {Array.from({ length: 11 }, (_, n) => (
                    <g
                      key={n}
                      transform={
                        "translate(" + n * 4 + " " + ((n * 7 + row) % 3) + ")"
                      }
                    >
                      <path
                        fill={
                          [
                            "#a35740",
                            "#697284",
                            "#687652",
                            "#bb874b",
                            "#89404c",
                          ][(n + row * 2) % 5]
                        }
                        d="M0 0h3v10H0z"
                      />
                      <path fill="#e1bf79" d="M0 2h3v1H0z" />
                    </g>
                  ))}
                  <path fill="#b5774e" d="M-1 10h46v2H-1z" />
                </g>
              ))}
              <path fill="#ebb365" d="M14 4h44v2H14zm16-2h12v3H30z" />
            </>
          ) : (
            <>
              {[16, 23, 47, 54].map((x) => (
                <g key={x} transform={"translate(" + x + " 0)"}>
                  <path fill="#292436" d="M0 0h3v9h3v4H4v18H0V13h-2V9h2z" />
                  <path fill="#e7bc6c" d="M-2 9h8v2h-8zM0 1h3v2H0z" />
                  <path fill="#b2c2cb" d="M1 12h2v17H1z" />
                </g>
              ))}
              <path fill="#382130" d="M24 15h24v13h-3v4h-5v3h-8v-3h-5v-4h-3z" />
              <path fill="#ecc577" d="M26 16h20v11h-3v3h-4v3h-6v-3h-4v-3h-3z" />
              <path fill={color} d="M28 18h16v8h-3v3h-4v2h-2v-2h-4v-3h-3z" />
              <path fill="#ffe5ae" d="M35 19h2v3h4v2h-4v4h-2v-4h-4v-2h4z" />
            </>
          )}
        </g>
      ) : supplies ? (
        <svg
          x="4"
          y="6"
          width="64"
          height="34"
          viewBox="0 0 64 34"
          shapeRendering="crispEdges"
        >
          <path
            fill="#291d2e"
            d="M1 30h62v3H1zm6-13h4v11H7zm29-7h4v18h-4zM4 13h40v15H4z"
          />
          <path fill="#945139" d="M6 15h36v11H6z" />
          <path fill="#d58646" d="M6 15h36v2H6zm2 7h30v2H8z" />
          {[12, 22, 32].map((x) => (
            <g key={x} transform={"translate(" + x + " 0)"}>
              <path
                fill="#312036"
                d="M0 5h2V3h2v2h1v12h3v3H4v7H1v-7h-4v-3h3z"
              />
              <path fill="#dce8dc" d="M1 6h1V4h1v14H1z" />
              <path fill="#d8a456" d="M-2 18h9v1h-9zm4 6h1v2H2z" />
            </g>
          ))}
          <path fill="#362333" d="M40 11h20v14h-3v3h-4v3h-6v-3h-4v-3h-3z" />
          <path fill="#ebb266" d="M42 13h16v11h-3v2h-3v3h-4v-3h-3v-2h-3z" />
          <path fill="#96413c" d="M43 14h14v9h-3v2h-3v2h-2v-2h-3v-2h-3z" />
          <path fill="#ffeeaa" d="M49 15h2v3h3v2h-3v4h-2v-4h-3v-2h3z" />
        </svg>
      ) : kind === "cargo" ? (
        <>
          <Keg x={5} y={7} />
          <Keg x={41} y={9} />
          <path fill="#352032" d="M16 19h34v22H16z" />
          <path fill="#924c36" d="M18 21h30v18H18z" />
          <path fill="#cd8750" d="M19 22h28v4H19zM19 31h28v2H19z" />
          <path
            fill="#573340"
            d="M18 27h30v2H18zM21 21h3v18h-3zm21 0h3v18h-3z"
          />
          <path fill="#ffd079" d="M30 26h6v6h-6z" />
        </>
      ) : kind === "piano" ? (
        <>
          <path
            fill="#2c1e2d"
            d="M4 3h64v5h-3v13h3v11h-4v9h-5v-8H13v8H8v-9H4V21h3V8H4z"
          />
          <path
            fill="#623639"
            d="M7 5h58v2H7zm2 4h54v12H9zm-2 14h58v7H7zm3 8h52v6H10z"
          />
          <path
            fill="#c48b51"
            d="M7 5h58v1H7zm3 5h52v1H10zm0 9h52v1H10zM7 30h58v1H7zM32 36h3v3h-3zm6 0h3v3h-3z"
          />
          <path fill="#3c2230" d="M12 12h48v6H12zM9 22h54v7H9z" />
          {Array.from({ length: 18 }, (_, i) => (
            <g key={i} transform={"translate(" + (9 + 3 * i) + " 22)"}>
              <path fill="#ffe1ab" d="M0 0h2v6H0z" />
              {i % 7 !== 2 && i % 7 !== 6 && (
                <path fill="#221d2c" d="M1 0h2v4H1z" />
              )}
            </g>
          ))}
          <path fill="#e1c38f" d="M24 10h10v1h4v-1h10v10H24z" />
          <path
            stroke="#88564a"
            d="M36 11v9m-10-7h7m-6 2h7m-7 2h5m8-4h6m-7 2h6m-6 2h5"
          />
          <Candle x={12} y={4} />
        </>
      ) : kind === "lampstand" ? (
        <g>
          <path
            fill="#392237"
            d="M24 40v-5h7v-4h3V23H21V11h4v8h9V8h4v11h9v-8h4v12H38v8h3v4h7v5z"
          />
          <path
            fill="#d9984b"
            d="M26 36h20v2H26zm9-15h2v14h-2zm-12-1h26v2H23z"
          />
          {[23, 36, 49].map((x) => (
            <g
              key={x}
              transform={"translate(" + x + " " + (x === 36 ? 0 : 4) + ")"}
            >
              <path fill="#f3cb8b" d="M-2 9h4v7h-4z" />
              <path
                className="hearth-light"
                fill="#ff8d37"
                d="M-3 9V4h2V1h2v3h2v5z"
              />
              <path fill="#fff09f" d="M-1 6h2v3h-2z" />
            </g>
          ))}
        </g>
      ) : kind === "dummy" ? (
        <g>
          <path
            fill="#442631"
            d="M19 41v-5h13V16H12v-5h15V3h3V0h12v3h3v8h15v5H40v20h13v5z"
          />
          <path
            fill="#976044"
            d="M22 37h28v2H22zM34 14h4v23h-4zM14 12h44v2H14z"
          />
          <path fill="#633235" d="M22 9h28v19h-6v4H28v-4h-6z" />
          <path fill="#d09955" d="M30 3h12v8H30zm-6 9h24v13h-4v4H28v-4h-4z" />
          <path fill="#b14737" d="M31 14h10v3h3v6h-3v3H31v-3h-3v-6h3z" />
          <path
            fill="#ffda91"
            d="M34 17h4v2h2v3h-2v2h-4v-2h-2v-3h2zM31 4h8v2h-8z"
          />
        </g>
      ) : kind === "bottles" || kind === "workbench" ? (
        <>
          <path fill="#342130" d="M4 16h64v22h-5v3h-6v-3H15v3H9v-3H4z" />
          <path fill="#8a493b" d="M6 17h60v18H6z" />
          <path fill="#d59252" d="M6 17h60v4H6zm2 8h56v1H8zm0 6h56v1H8z" />
          <path fill="#e6bf6c" d="M30 22h12v2H30zm0 6h12v2H30z" />
          {kind === "bottles" ? (
            [9, 22, 34, 48, 56].map((x, i) => (
              <Bottle key={x} x={x} y={i % 2 ? 7 : 4} hue={i % 4} />
            ))
          ) : (
            <>
              <path fill="#4a2d2e" d="M16 7h3v12h-3zm13 7h20v4H29z" />
              <path
                fill="#484051"
                d="M9 3h17v7H9zm18 7h14v8H27zm16-4h15v11H43z"
              />
              <path
                fill="#b9ac94"
                d="M10 4h14v2H10zm19 7h10v3H29zm15-3h12v3H44z"
              />
              <Candle x={56} y={3} />
            </>
          )}
        </>
      ) : kind === "barrels" ? (
        <>
          <Keg x={7} y={9} />
          <Keg x={43} y={10} />
          <Keg x={24} y={16} />
        </>
      ) : kind === "flowers" ? (
        <>
          <Flora x={8} y={9} />
          <Flora x={39} y={9} />
        </>
      ) : kind === "anvil" ? (
        <>
          <path fill="#382533" d="M11 12h55v9H51v11h7v8H12v-8h8V22z" />
          <path fill="#55556a" d="M17 15h47v4H47v15h8v4H15v-4h8V20z" />
          <path
            fill="#aea5a2"
            d="M16 14h48v3H16zM22 20h22v3H22zM16 34h35v2H16z"
          />
        </>
      ) : kind === "bench" ? (
        <>
          <path fill="#462b34" d="M4 20h64v14H4zM9 34h6v6H9zM55 34h6v6h-6z" />
          <path fill="#b67244" d="M6 22h60v7H6z" />
          <path stroke="#f0b660" d="M6 23h60" />
        </>
      ) : kind === "targets" || kind === "flags" || kind === "blades" ? (
        [3, 39].map((i) => (
          <g key={i} transform={"translate(" + i + " 0)"}>
            <path fill="#4c3034" d="M12 13h7v27h-7zM4 36h22v4H4z" />
            {kind === "flags" ? (
              <>
                <path fill="#502f3b" d="M12 1h5v39h-5zM4 4h24v4H4z" />
                <path fill={color} d="M6 8h20v17l-10 5-10-5z" />
                <path fill="#f1c788" d="M14 11h4v12h-4zM10 16h12v3H10z" />
              </>
            ) : kind === "targets" ? (
              <>
                <path fill="#854632" d="M1 5h28v26H1z" />
                <path fill="#e3ac65" d="M3 7h24v21H3z" />
                <path fill="#b24237" d="M7 10h16v15H7z" />
                <path fill="#ffdfab" d="M11 14h8v7h-8z" />
                <path fill="#a84035" d="M13 16h4v3h-4z" />
              </>
            ) : (
              <>
                <path fill="#4d3341" d="M0 19h31v17H0z" />
                {[3, 13, 23].map((j) => (
                  <g key={j} transform={"translate(" + j + " 3)"}>
                    <path fill="#473440" d="M0 27V4l3-4 3 4v23z" />
                    <path fill="#c6d1de" d="M1 24V6l2-4 2 4v18z" />
                    <path fill="#f3c05b" d="M-1 22h8v3h-8zM2 24h2v6H2z" />
                  </g>
                ))}
                <path fill="#ad6741" d="M1 30h29v4H1z" />
              </>
            )}
          </g>
        ))
      ) : ["stones", "fire", "runes"].includes(kind) ? (
        <>
          <path fill="#3d3449" d="M10 27h9V16h8v10h19V14h10v12h7v13H10z" />
          <path
            fill="#73667a"
            d="M13 29h10v6H13zM26 33h14v4H26zM48 18h6v15h-6zM43 32h17v4H43z"
          />
          <path
            fill="#9d8b8b"
            d="M19 16h7v2h-7zM46 14h10v2H46zM13 29h10v2H13zM25 32h14v2H25zM51 25h10v2H51z"
          />
          {kind === "stones" ? (
            <>
              <path fill="#343040" d="M24 28h3V12h3V7h11v4h4v17z" />
              <path fill="#665872" d="M27 27V14h4V9h8v4h3v14z" />
              <path fill="#aa98a4" d="M31 9h8v2h-8zM27 14h3v10h-3z" />
              <path stroke="#ffca78" fill="none" d="M35 14v10m-3-7 3 3 4-4" />
            </>
          ) : (
            <>
              <path
                className="flame"
                fill={kind === "runes" ? "#79efce" : "#ff973e"}
                d="M25 29V17h4v5h3V9h3V3h3v11h4v5h3v10z"
              />
              <path
                fill={kind === "runes" ? "#d2ffea" : "#ffeb81"}
                d="M30 28v-5h3v-6h3v5h3v6z"
              />
            </>
          )}
        </>
      ) : (
        <Tabletop kind={kind} />
      )}
    </svg>
  );
});
