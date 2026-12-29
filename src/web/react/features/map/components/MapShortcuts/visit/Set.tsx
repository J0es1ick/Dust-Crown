import { BladesWall } from "./BladesWall";
import { memo, useId } from "react";
import { Keg, Library } from "./Furniture";
import { Backdrop } from "../../../../equipment/components/Interior/Workshop";
import { Horizon } from "./Horizon";
import { Scenery } from "../../../../../shared/ui/Courtyard";
import { Passage } from "./Passage";
import { StandardCloth } from "../../../../../shared/ui/Standards";
import { backgrounds } from "../LocationScene";
import type { PlaceId } from "../places";
const Seq = (size: number) => Array.from({ length: size }, (_, i) => i);
const surfaces: Partial<Record<PlaceId, string[]>> = {
  "dungeons-section": ["#38354a", "#524b64", "#696581", "#454058"],
  "bosses-section": ["#483032", "#684442", "#895251", "#53373a"],
  "tournaments-section": ["#996240", "#c88c54", "#e8ad6b", "#ad733e"],
  "daily-actions-section": ["#ab8657", "#caa471", "#eaca8c", "#b58c63"],
  "duels-section": ["#80695a", "#ac8668", "#d9af83", "#947357"],
  "endgame-section": ["#50516c", "#777697", "#a7a5c1", "#63617c"],
  chronicle: ["#947869", "#bf9e83", "#ddbea0", "#ad866e"],
};
export const SetDesign = memo(function SetDesign({
  place,
  banner,
  inside,
}: {
  place: PlaceId;
  banner?: string;
  inside: boolean;
}) {
  const uid = useId();
  const station = place === "shop" || place === "legacy" || place === "forge";
  const tavern = place === "contracts";
  const school = place === "fighters";
  const ruins = place === "bosses-section" || place === "dungeons-section";
  const ground = surfaces[place] ?? [
    "#967b61",
    "#baa078",
    "#d4b68b",
    "#ae8e6e",
  ];
  const arena =
    place === "tournaments-section" ||
    place === "endgame-section" ||
    place === "duels-section";
  const timber = tavern || school || station;
  return (
    <div
      className={"visit-set" + (timber ? " wood-floor" : "")}
      aria-hidden="true"
    >
      <div className="visit-wall">
        {place === "duels-section" ? (
          <BladesWall />
        ) : station ? (
          <Backdrop place={place} owner={banner ?? "wardens"} />
        ) : timber ? null : ruins ? (
          <Scenery panorama place={backgrounds[place]} />
        ) : (
          <Horizon place={place} />
        )}
        {ruins && <Passage ruins={place === "bosses-section"} />}
        {!timber &&
          !ruins &&
          place !== "duels-section" &&
          [32.5, 67.5].map((x) => (
            <svg
              key={x}
              className="watch-tower"
              style={{ left: x + "%" }}
              viewBox="0 0 42 70"
              preserveAspectRatio="xMidYMax meet"
              shapeRendering="crispEdges"
            >
              <path
                fill="#312638"
                d="M4 70V34H0v-6h5v-6h6v-5h7v-4h6v4h7v5h6v6h5v6h-4v36z"
              />
              <path
                fill={place === "daily-actions-section" ? "#347368" : "#515377"}
                d="M3 30h36v-1h-5v-5h-6v-5h-6v-4h-2v4h-6v5H8v5H3z"
              />
              <path fill="#84626a" d="M6 34h30v35H6z" />
              <path
                fill="#533e52"
                d="M7 36h28v4H7zM10 40h3v29h-3zM29 40h3v29h-3zM16 62V46h3v-4h4v4h3v16z"
              />
              <path
                fill="#e1a66f"
                d="M2 31h38v2H2zM5 67h32v2H5zM19 48h4v11h-4zM20 2h2v12h-2z"
              />
              <path fill="#9a3e39" d="M22 2h16l-4 3 4 3H22z" />
            </svg>
          ))}
        {(tavern || school) && (
          <svg
            className="taproom"
            viewBox="0 0 400 80"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
          >
            <defs>
              <pattern
                id={uid + "plaster"}
                width="74"
                height="46"
                patternUnits="userSpaceOnUse"
              >
                <rect
                  width="74"
                  height="46"
                  fill={tavern ? "#be9070" : "#a68b7c"}
                />
                <path
                  fill="#775051"
                  opacity=".29"
                  d="M10 15h13v3h6v4h-3v4H14v-3H9zM48 38h9v-3h4v5h-2v2H48zM45 3h7v4h-7z"
                />
                <path
                  stroke="#e0b48d"
                  opacity=".55"
                  d="M9 22h3v3h12M48 42h11"
                />
              </pattern>
            </defs>
            <rect width="400" height="80" fill={"url(#" + uid + "plaster)"} />
            <path fill="#4a2d38" d="M0 0H400V11H0zM0 66H400V80H0z" />
            <path fill="#8b513e" d="M0 3H400V7H0zM0 68H400V77H0z" />
            <path fill="#654039" d="M0 71H400V73H0z" />
            {(school && !inside ? [2, 390] : [2, 110, 282, 390]).map((x) => (
              <g key={x} transform={"translate(" + x + " 0)"}>
                <path
                  fill="#432a37"
                  d="M0 0h9v79H0zM9 36V25l15-17h11zM0 36V25L-15 8h-11z"
                />
                <path fill="#86503e" d="M2 1h5v74H2z" />
                <path stroke="#b87448" strokeWidth="2" d="M2 1v72" />
                <path stroke="#51323c" strokeWidth="5" d="M0 13h8M0 68h8" />
              </g>
            ))}
            {/* Wall bays stay solid behind the school doors and the notice boards. */}
            {[11, 291].map((x) => (
              <g key={x} transform={"translate(" + x + " 0)"}>
                <path fill="#6f3b35" d="M0 56h99v11H0zM0 8h99v3H0z" />
                <path fill="#bd774c" d="M0 56h99v2H0z" />
                {Seq(11).map((i) => (
                  <path
                    key={i}
                    fill="#91543a"
                    d={"M" + (i * 9 + 1) + " 59h7v7h-7z"}
                  />
                ))}
                {(tavern || inside) &&
                  [2, 79].map((dx) => (
                    <g
                      className="tap-window"
                      key={dx}
                      transform={"translate(" + dx + " 23)"}
                    >
                      <path fill="#412634" d="M0 31V9h3V5h3V2h6v3h3v4h3v22z" />
                      <path fill="#6e7ea7" d="M2 29V10h3V6h3V4h2v2h3v4h3v19z" />
                      <path fill="#f2bc8c" d="M2 19h14v10H2z" />
                      <path
                        fill="#543341"
                        d="M8 5h2v25H8zM1 14h16v2H1zM1 22h16v2H1zM-1 30h20v3H-1z"
                      />
                      <path fill="#d9935a" d="M0 30h18v1H0z" />
                    </g>
                  ))}
              </g>
            ))}
            {tavern && (
              <>
                <g transform="translate(162 14)">
                  <Library />
                </g>
                <Keg x={125} y={47} />
                <Keg x={141} y={49} />
                <Keg x={242} y={49} />
                <Keg x={258} y={46} />
              </>
            )}
            {inside && (
              <>
                <g transform="translate(122 23) scale(.8)">
                  <Library books />
                </g>
                <g transform="translate(218 23) scale(.8)">
                  <Library books />
                </g>
              </>
            )}
          </svg>
        )}
        {(tavern || inside) && (
          <>
            <i className="visit-lamp" />
            <i className="visit-lamp right-lamp" />
          </>
        )}
      </div>
      <svg
        className="visit-floor"
        viewBox="0 0 400 154"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <defs>
          <pattern
            id={uid}
            width={timber ? 48 : 32}
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <rect
              width="100%"
              height="100%"
              fill={timber ? "#855d51" : ground[0]}
            />
            <path
              fill={timber ? "#a77b61" : ground[1]}
              d="M1 1h47v7H1zM0 9h19v7H0zM20 9h28v7H20z"
            />
            <path
              stroke={timber ? "#bd9070" : ground[2]}
              d="M1 2h46M0 10h18M20 10h28"
            />
            <path
              stroke={timber ? "#946953" : ground[3]}
              d="M2 5h2M27 6h13M13 6h5M32 13h2M8 14h8M40 14h6"
            />
          </pattern>
        </defs>
        <rect width="400" height="154" fill={"url(#" + uid + ")"} />
        <path fill="#31202a55" d="M0 0h400v6H0zM0 6h400v3H0z" />
        {timber ? (
          <g>
            <path
              fill="#412b40"
              d="M126 0h148v26h-6v4h-38v114h-60V30h-38v-4h-6z"
            />
            <path
              fill={
                inside
                  ? "#4d665d"
                  : tavern
                    ? "#575377"
                    : place === "legacy"
                      ? "#504276"
                      : place === "forge"
                        ? "#673735"
                        : "#8c4244"
              }
              d="M128 0h144v25h-6v3h-38v114h-56V28h-38v-3h-6z"
            />
            <path
              fill="none"
              stroke="#dfad72"
              d="M132 0v23h45v116h46V23h45V0M180 31v107m40-107v107"
            />
            {Array.from({ length: 5 }, (_, i) => (
              <path
                key={i}
                transform={"translate(200 " + (39 + i * 21) + ")"}
                fill="none"
                stroke="#e2bb79"
                opacity=".7"
                d="M-13 0 0-9 13 0 0 9zM-6 0 0-5 6 0 0 5z"
              />
            ))}
            <path
              fill="#d5aa70"
              opacity=".68"
              d="M174 7h52v2h-52zM195 14h10v2h-10zm3-4h4v11h-4z"
            />
            {Seq(13).map((i) => (
              <path
                key={i}
                fill="#e4ba78"
                d={"M" + (176 + i * 4) + " 142h2v4h-2z"}
              />
            ))}
            {[5, 301].map((x) => (
              <g key={x} transform={"translate(" + x + " 103)"}>
                <path fill="#69404a" d="M0 0h94v44H0z" />
                <path fill={tavern ? "#696185" : "#7e5149"} d="M2 2h90v40H2z" />
                <path
                  stroke="#d4ab71"
                  fill="none"
                  d="M5 4h84v36H5zM8 6h78v31H8zM13 21l8-6 8 6-8 6zM65 21l8-6 8 6-8 6zM29 21h36"
                />
                <path
                  fill="#dfb478"
                  d="M8 6h6v4H8zm72 0h6v4h-6zM8 34h6v4H8zm72 0h6v4h-6z"
                />
              </g>
            ))}
          </g>
        ) : (
          <>
            {ruins ? (
              <g>
                {Seq(22).map((i) => (
                  <path
                    key={i}
                    transform={
                      "translate(" +
                      ((i * 73 + 21) % 390) +
                      " " +
                      ((i * i * 31 + 8) % 136) +
                      ")"
                    }
                    fill="none"
                    stroke={ground[0]}
                    d="M0 0h6v4h5v2h3v7h7m-10-7h-5v4H2"
                  />
                ))}
                {[0, 1].map((i) => (
                  <g
                    key={i}
                    transform={i ? "translate(400 0) scale(-1 1)" : undefined}
                  >
                    <path
                      fill="#1e1f31"
                      opacity=".8"
                      d="M0 0h58v8H32v7H12v43h10v7h5v7h14v6H28v8H12v40h24v7h50v17H0z"
                    />
                    {Seq(33).map((j) => (
                      <path
                        key={j}
                        fill={ground[2]}
                        d={
                          "M" +
                          (6 + ((j * j * 17) % 19)) +
                          " " +
                          ((j * 23) % 147) +
                          "h6v3h-6z"
                        }
                      />
                    ))}
                    <path
                      stroke={
                        place === "dungeons-section" ? "#6adacc" : "#f98b53"
                      }
                      opacity=".7"
                      fill="none"
                      d="M9 10v50h8v8h8v8h7M12 84v39h9v8h26v6h12"
                    />
                  </g>
                ))}
                <path fill={ground[0]} opacity=".65" d="M158 0h84v153h-84z" />
                {Seq(9).map((i) => (
                  <path
                    key={i}
                    fill={ground[1]}
                    d={"M" + (161 + (i % 2) * 4) + " " + i * 17 + "h71v14h-71z"}
                  />
                ))}
                <g
                  fill="none"
                  stroke={place === "dungeons-section" ? "#87cfc0" : "#ffba73"}
                  opacity=".65"
                >
                  <path d="M200 37l30 32-30 33-30-33zM200 45l23 24-23 24-23-24zM189 69h22l-11 13zM200 57v12" />
                </g>
              </g>
            ) : (
              <>
                <path
                  fill="#5b503f"
                  opacity=".38"
                  d="M0 9H400V14H0zM0 142H400V154H0z"
                />
                <path
                  fill="#ebcc91"
                  opacity=".8"
                  d="M0 14H400V16H0zM0 140H400V142H0z"
                />
                {arena ? (
                  <g stroke="#ffe0a6" fill="none" opacity=".7">
                    <ellipse
                      cx="200"
                      cy="76"
                      rx="112"
                      ry="56"
                      fill={ground[1]}
                      fillOpacity=".52"
                      strokeWidth="2"
                    />
                    <ellipse cx="200" cy="76" rx="105" ry="51" />
                    <path d="M86 76H65m270 0h-21M200 20v16m0 80v16M160 76l40-27 40 27-40 27z" />
                    <path
                      fill="#ffe0a6"
                      d={
                        place === "duels-section"
                          ? "M184 66l4-1 25 21-2 2-23-18zM216 66l-4-1-25 21 2 2 23-18z"
                          : "M184 67l10 8 6-14 6 14 10-8-4 14h-24zM188 84h24v2h-24z"
                      }
                    />
                  </g>
                ) : (
                  <path
                    stroke="#fce2aa"
                    fill="none"
                    opacity=".65"
                    d="M150 0v147M250 0v147M200 45l39 29-39 29-39-29zM200 51l31 23-31 23-31-23z"
                  />
                )}
                {Seq(65).map((i) => (
                  <path
                    key={i}
                    fill={i % 3 ? "#edd99c" : "#856148"}
                    opacity=".64"
                    d={
                      "M" +
                      ((i * 97) % 400) +
                      " " +
                      ((i * i * 31 + 5) % 140) +
                      "h4v1h-4z"
                    }
                  />
                ))}
                {place === "daily-actions-section" &&
                  [0, 1].map((i) => (
                    <g
                      key={i}
                      transform={i ? "translate(400 0) scale(-1 1)" : undefined}
                    >
                      <path
                        fill="#70844e"
                        d="M0 0h157v5H48v4H20v39H12v21h9v14h-5v42h17v24H0z"
                      />
                      {Seq(51).map((j) => (
                        <path
                          key={j}
                          fill={j % 2 ? "#b4be67" : "#89964f"}
                          d={
                            "M" +
                            (4 + ((j * 17) % 13)) +
                            " " +
                            ((j * 43) % 146) +
                            "h4v2h-4z"
                          }
                        />
                      ))}
                    </g>
                  ))}
              </>
            )}
          </>
        )}
        <path fill="#322533" d="M0 0h6v147h157v7H0zM400 0h-6v147H237v7h163z" />
        <path fill="#d0a774" d="M1 0h3v148h156v3H1zM399 0h-3v148H240v3h159z" />
      </svg>
    </div>
  );
});
export function Prop({
  kind,
  color = "#973c39",
  banner,
}: {
  kind: string;
  color?: string;
  banner?: string;
}) {
  if (kind === "standard" || kind === "standards") {
    return (
      <svg
        className="visit-prop"
        preserveAspectRatio="xMidYMax meet"
        viewBox="0 0 84 80"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="#39203166" d="M3 73h79v6H3z" />
        {(kind === "standard"
          ? [banner ?? "wardens"]
          : ["wardens", "free-company", "red-ledger"]
        ).map((flag, i) => (
          <g
            key={flag}
            transform={
              kind === "standard"
                ? "translate(42 0)"
                : "translate(" +
                  (14 + 28 * i) +
                  " " +
                  (i === 1 ? 10 : 17) +
                  ") scale(.75)"
            }
          >
            <path fill="#312133" d="M-5 8h10v56h6v4h9v8h-40v-8h9v-4h6z" />
            <path
              fill="#956042"
              d="M-3 12h6v55h-6zM-9 66H9v4H-9zM-18 70h36v4h-36z"
            />
            <path
              fill="#f3bd68"
              d="M-2 14h2v50h-2zM-9 66H8v2H-9zM-17 70h34v1h-34z"
            />
            <g transform="translate(-19 1) scale(1.46)">
              <StandardCloth id={flag} />
            </g>
            <path fill="#ffce6f" d="M-4 55h8v3h-8zM-4 61h8v2h-8z" />
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg
      className="visit-prop"
      preserveAspectRatio="xMidYMax meet"
      viewBox="0 0 72 76"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#24192966" d="M4 71h65v4H4z" />
      {kind === "seal" ? (
        <>
          <path fill="#381e2b" d="M8 40h56v32H8zM13 25h46v17H13z" />
          <path fill="#a65630" d="M11 45h50v23H11zM16 28h40v11H16z" />
          <path
            fill="#eeaf56"
            d="M14 44h5v24h-5zM53 44h5v24h-5zM31 44h10v9H31z"
          />
          <path fill="#661f36" d="M26 30h8v23l-5-5-3 4zM38 30h8v22l-5-4-3 5z" />
          <path fill="#753828" d="M27 8h18v4h5v17h-5v5H27v-5h-5V12h5z" />
          <path fill="#ffc056" d="M28 11h16v4h3v13h-4v3H29v-3h-4V15h3z" />
          <path fill="#bb422a" d="M29 16h14v11H29z" />
          <path fill="#fff1ab" d="M31 18h3v3h4v-3h3v7H31z" />
        </>
      ) : kind === "crown" ? (
        <>
          <path
            fill="#332238"
            d="M6 74v-8h7v-7h6V40h-4v-8h42v8h-4v19h6v7h7v8z"
          />
          <path
            fill="#8f7071"
            d="M22 40h28v20H22zM15 61h42v6H15zM9 68h54v4H9z"
          />
          <path
            fill="#e2bb8a"
            d="M17 34h38v3H17zM17 61h38v2H17zM11 68h50v2H11z"
          />
          <path fill="#644282" d="M27 37h18v23l-9 6-9-6z" />
          <path fill="#6a381e" d="M14 9l13 9L36 3l9 15 13-9-5 24H19z" />
          <path
            fill="#ffcb67"
            d="M18 14l10 8L36 8l8 14 10-8-4 13H22zM21 29h30v2H21zM34 43h4v11h-4zM30 46h12v2H30z"
          />
          <path fill="#c13034" d="M34 20h4v5h-4z" />
        </>
      ) : kind === "door" ? (
        <>
          <path fill="#221b2a" d="M3 73V21h4v-9h7V6h9V2h26v4h9v6h7v9h4v52z" />
          <path fill="#b99467" d="M6 71V22h4v-9h7V8h9V4h20v4h9v5h7v9h4v49z" />
          <path fill="#402333" d="M12 72V25h4v-8h8v-6h24v6h8v8h4v47z" />
          {Seq(7).map((i) => (
            <rect
              key={i}
              x={15 + i * 6}
              y={15 + Math.abs(3 - i) * 4}
              height={56 - Math.abs(3 - i) * 4}
              width="5"
              fill={i % 2 ? "#78402d" : "#904c32"}
            />
          ))}
          <path fill="#332331" d="M14 30h44v5H14zM14 60h44v5H14z" />
          <path fill={color} d="M27 12h18v27l-9 6-9-6z" />
          <path
            fill="#f3cb73"
            d="M35 17h2v20h-2zM30 29h12v2H30zM48 44h5v5h-5z"
          />
        </>
      ) : kind === "board" || kind === "hunt" ? (
        <>
          <path fill="#382130" d="M2 14h68v44H2zM7 56h7v17H7zM58 56h7v17h-7z" />
          <path fill="#965334" d="M4 16h64v40H4zM9 55h3v17H9zM60 55h3v17h-3z" />
          <path fill="#d48b4e" d="M4 16h64v3H4zM4 53h64v2H4z" />
          <path fill="#562d2a" d="M6 20h60v32H6z" />
          {kind === "hunt" ? (
            <>
              <path fill="#edc383" d="M19 18h34v37H19z" />
              <path fill="#ac4935" d="M23 21h26v3H23zM25 47h22v3H25z" />
              <path fill="#573236" d="M25 44v-5h6v-3h-2V27h14v9h-2v3h6v5z" />
              <path fill="#efb65c" d="M32 31h3v2h-3zM38 31h3v2h-3z" />
            </>
          ) : (
            [9, 27, 45].map((x, i) => (
              <g
                key={x}
                transform={"translate(" + x + " " + (23 + (i % 2) * 4) + ")"}
              >
                <path
                  fill={i === 1 ? "#c9945d" : "#f6d69d"}
                  d="M0 0h16v20H0z"
                />
                <path
                  stroke="#9e5537"
                  strokeWidth="2"
                  d="M3 5h10M3 9h8M3 13h9"
                />
                <path fill="#ba3831" d="M9 15h5v5H9z" />
              </g>
            ))
          )}
        </>
      ) : kind === "arms" ? (
        <>
          <path
            fill="#39222b"
            d="M6 70h60v4H6zM9 31h6v40H9zM57 31h6v40h-6zM6 35h60v8H6z"
          />
          {[17, 33, 49].map((x) => (
            <g key={x} transform={"translate(" + x + " 0)"}>
              <path fill="#d4d7cf" d="M0 59V24l3-6 3 6v35z" />
              <path fill="#777e92" d="M3 24h3v35H3z" />
              <path fill="#f8bc54" d="M-5 55h16v4H-5zM1 60h4v8H1z" />
            </g>
          ))}
          <path fill="#a66440" d="M7 36h58v4H7zM8 68h56v4H8z" />
        </>
      ) : (
        <>
          <path
            fill="#3c2230"
            d="M13 70h46v4H13zM18 45h36v25H18zM14 38h44v10H14z"
          />
          <path fill="#927063" d="M21 47h30v22H21zM16 40h40v5H16z" />
          <path fill="#deb582" d="M16 40h40v2H16zM22 48h4v19h-4z" />
          <path fill={color} d="M21 12h30l8 10-23 23-23-23z" />
          <path
            fill="#ffe199"
            d="M24 13h24v4H24zM18 21h36v2H18zM30 23h3l3 15z"
          />
        </>
      )}
    </svg>
  );
}
