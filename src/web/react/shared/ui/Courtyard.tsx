import { memo, type ReactNode } from "react";
import { BackgroundFighter, Portrait } from "./Emblem";
import type { HeroClass } from "../../../../gameplay/core/WorldTypes";

type Place =
  | "yard"
  | "shop"
  | "forge"
  | "arena"
  | "woods"
  | "hall"
  | "palace"
  | "shrine"
  | "caves"
  | "ruins"
  | "academy"
  | "training"
  | "guild";
const positions = (count: number) => Array.from({ length: count }, (_, i) => i);
function stones(count: number, start: number, depth: number, seed: number) {
  return positions(count)
    .map(
      (i) =>
        "M" +
        ((i * 47 + seed * 3) % 358) +
        " " +
        (start + ((i * i * 11 + i * 3 + seed) % depth)) +
        "h" +
        (1 + ((i + seed) % 5)) +
        "v1h-" +
        (1 + ((i + seed) % 5)) +
        "z",
    )
    .join("");
}
function hills(seed: number, base: number) {
  return (
    "M0 85" +
    positions(121)
      .map((x) => {
        const y = Math.round(
          base +
            9 * Math.sin(x * 0.15 + seed) +
            4 * Math.cos(x * 0.34 + seed * 2) +
            Math.sin(x * 1.6),
        );
        return "V" + y + "h3";
      })
      .join("") +
    "V85Z"
  );
}
function Sky() {
  return (
    <>
      {["#81b5cf", "#8ebfd4", "#a1cbd9", "#b3d5db", "#c8dfd8", "#f4e3bf"].map(
        (fill, i) => (
          <rect key={fill} fill={fill} y={i * 10} width={360} height={11} />
        ),
      )}
      <path
        fill="#fff3cd"
        d="M259 9h12v2h4v4h2v11h-2v4h-4v2h-12v-2h-4v-4h-2V15h2v-4h4z"
      />
      <path fill="#ffda91" d="M253 23h24v3h-2v4h-4v2h-12v-2h-4v-4h-2z" />
      <g className="yard-clouds">
        {[
          [2, 23],
          [70, 9],
          [128, 29],
          [204, 17],
          [281, 9],
          [311, 26],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path
              fill="#f3f1de"
              d="M0 0h4v-2h7v-4h6v-3h10v2h3v3h7v3h5v2H0zm43 0h6v1h-6Z"
            />
            <path
              fill="#d4e4dd"
              d="M5 0h12v-2h7v-3h5v2h7v2h6v3H5zm37 2h10v1H42z"
            />
          </g>
        ))}
      </g>
      <path fill="#99b7c1" d={hills(4, 42)} />
      <path fill="#819ea9" d={hills(2, 51)} />
      <path fill="#7d9996" d={hills(6, 60)} />
      <g className="yard-birds">
        {[
          [142, 28],
          [151, 24],
          [158, 29],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path
              className="yard-wings"
              fill="#4a687d"
              d="M0 0h2v1h2V0h2v1H4v1H2V1H0Z"
            />
          </g>
        ))}
      </g>
    </>
  );
}
function Castle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#70889b" d="M-23 42V24h8V14h10v5h12v-9h12v15h6v17Z" />
      {[
        [0, 0],
        [13, 7],
        [-13, 11],
        [21, 17],
        [-21, 20],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#879fac" d="M-4 14h8v20h-8z" />
          <path fill="#b9bbc0" d="M-4 14h4v20h-4zM-5 21h7v1h-7z" />
          <path
            fill="#627990"
            d="M-6 14v-2h2V9h2V6h1V3h2v3h1v3h2v3h2v3H-6zm3 3h1v3h-1zm5 0h1v3H2zM0 4v-7h1v7z"
          />
          <path className="yard-flags" fill="#b46b52" d="M1-3h6v1h3v1H7v1H1Z" />
        </g>
      ))}
    </g>
  );
}
function Tree({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#77845e" d="M-10 0h23v1h-23z" />
      <path
        fill="#755346"
        d="M-4 0v-2h2v-14h-3v-4h3v3h3v-3h5v3H3v4H2v11h2v2Z"
      />
      <path fill="#a9734e" d="M-2-12h2v10h-2z" />
      <g className="yard-foliage">
        <path
          fill="#385e58"
          d="M-13-13v-8h3v-5h6v-5H5v3h6v7h3v8h-4v3H3v2h-5v-2h-8v-3Z"
        />
        <path
          fill="#588967"
          d="M-14-15v-7h4v-6h5v-4H6v4h4v5h3v6h-3v3H6v-2H2v4h-8v-3z"
        />
        <path
          fill="#86ac63"
          d="M-13-18v-5h3v-5h5v-4H5v3h3v4H4v3h-6v4h-4v-2h-3v2zM3-17h4v2H3zm6-6h2v3H9z"
        />
        <path
          fill="#bace78"
          d="M-9-24v-4h4v-4H3v2h-5v4h-4v2zm-4 4v-2h3v2zM0-26h3v1H0z"
        />
        <path fill="#779d54" d="M-11-16h4v1h-4zm7 0h2v2h-2zm9-5h2v2H5z" />
      </g>
    </g>
  );
}
function Cottage({ x, roof }: { x: number; roof: string }) {
  return (
    <g transform={`translate(${x} 59)`}>
      <path fill="#92644b" d="M0 0h31v17H0zm23-13h4v9h-4zm-1-2h6v2h-6z" />
      <path fill="#edcf9f" d="M1 1h18v16H1z" />
      <path fill="#c49170" d="M20 2h10v15H20z" />
      <path
        fill="#825949"
        d="M0 1h31v2H0zm3 3h4v4H3zm9 0h4v4h-4zM0 9h31v1H0zm9-7h1v15H9zm3 9h5v6h-5z"
      />
      <path fill="#ffe1a0" d="M4 5h2v2H4zm9 0h2v2h-2zM23 6h4v3h-4z" />
      <path
        fill={roof}
        d="M-2 1v-3h2v-3h3v-3h3v-3h3v-3h12v3h3v3h3v3h3v3h3v3Z"
      />
      <path
        fill="#512f424f"
        d="M11-11h13v3h3v3h3v3h3v3H20v-3h-2v-3h-3v-3h-3z"
      />
      <path fill="#f2bc7e" d="M0-4h3v1H0zm7-6h4v1H7zm0 6h6v1H7z" />
    </g>
  );
}
function Gate() {
  return (
    <g transform="translate(180 41)">
      <path
        fill="#704a43"
        d="M-30 0h5v44h-5zm55 0h5v44h-5zM-34-1h68v6h-68zm9 6h10v3h-3v3h-3v3h-4zm40 0h10v9h-4v-3h-3V8h-3Z"
      />
      <path fill="#bc7e57" d="M-30 3h3v40h-3zm55 0h3v40h-3zM-34-1h68v3h-68Z" />
      <path fill="#dba766" d="M-34-1h68v1h-68zm4 31h5v2h-5zm55 0h5v2h-5z" />
      <path
        fill="#495061"
        d="M-32 37h9v7h-9zm55 0h9v7h-9zM-36 0v-3h5v-2h62v2h5v3Z"
      />
      <path fill="#9495a0" d="M-32 37h9v2h-9zm55 0h9v2h-9zM-32-4h64v2h-64Z" />
      {[-24, 14].map((x) => (
        <g key={x} transform={`translate(${x} 4)`}>
          <g className="yard-flags">
            <path fill="#9d4042" d="M0 0h10v23H8v-2H6v-2H4v2H2v2H0Z" />
            <path fill="#ca6346" d="M1 0h6v17H1z" />
            <path
              fill="#ffd47a"
              d="M1 2h8v1H1zm1 4h1v2h1V6h2v2h1V6h1v5H2zm0 6h6v1H2z"
            />
          </g>
        </g>
      ))}
    </g>
  );
}
function Stands() {
  return (
    <g>
      <path fill="#657181" d="M0 55h360v28H0z" />
      {positions(3).map((i) => (
        <g key={i} transform={`translate(0 ${52 + i * 7})`}>
          <path fill="#505666" d="M0 0h360v6H0z" />
          <path fill="#a49789" d="M0 5h360v2H0z" />
          {["#a26a5d", "#537181", "#d9a971", "#707885", "#678579"].map(
            (fill, j) => (
              <path
                key={j}
                fill={fill}
                d={positions(12)
                  .map(
                    (k) =>
                      "M" +
                      (k * 30 + 6 * j + ((k * 7 + i * 2 + j) % 3)) +
                      " " +
                      ((j + k + i) % 2) +
                      "h3v2h1v2h-5v-2h1z",
                  )
                  .join("")}
              />
            ),
          )}
        </g>
      ))}
      <path fill="#aa8a72" d="M0 73h360v11H0z" />
      <path fill="#816757" d={stones(64, 74, 9, 3)} />
      <path fill="#d1ac85" d="M0 73h360v2H0z" />
      {[52, 112, 180, 248, 308].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill="#796253" d="M0 28h2v31H0z" />
          <path
            className="yard-flags"
            fill={x < 180 ? "#427b82" : "#b84f4a"}
            d="M2 28h18v2h-3v2h-4v2h4v2h3v2H2z"
          />
          <path fill="#c5a084" d="M-5 65H7v18H-5z" />
          <path fill="#edd4ae" d="M-7 64H9v3H-7z" />
        </g>
      ))}
    </g>
  );
}

function Market() {
  return (
    <g transform="translate(180 0)">
      <path fill="#724b43" d="M-50 34H50v49H-50z" />
      <path
        fill="#a96c48"
        d="M-50 42H50v6H-50zm0 14H50v3H-50zm0 12H50v15H-50z"
      />
      {positions(10).map((i) => (
        <g key={i} transform={`translate(${i * 10 - 48} ${i % 2 ? 48 : 59})`}>
          <path
            fill={["#d97f56", "#63a297", "#9986b3", "#d6a858"][i % 4]}
            d="M2 0h3v3h2v5H0V3h2z"
          />
          <path fill="#ffe5aa" d="M1 4h1v2H1zm1-4h3v1H2z" />
        </g>
      ))}
      {positions(11).map((i) => (
        <g key={i} transform={`translate(${i * 10 - 55} 22)`}>
          <path
            fill={i % 2 ? "#b74c43" : "#f2cd88"}
            d="M7 0h10L10 15v5H8v2H2v-2H0v-5z"
          />
          <path fill="#642e3644" d="M0 15h10v5H8v2H2v-2H0z" />
        </g>
      ))}
      <path fill="#e1ae6e" d="M-52 67H52v3H-52zm4 5h2v10h-2zm92 0h2v10h-2z" />
      <path fill="#4a373a" d="M-51 81H51v3H-51z" />
    </g>
  );
}
function Forge() {
  return (
    <g transform="translate(180 0)">
      <path fill="#635867" d="M-42 85V42h14V30h10V3h33v28h11v10h14v44z" />
      {positions(9).map((i) => (
        <path
          key={i}
          transform={`translate(0 ${43 + i * 5})`}
          fill="#827478"
          d={positions(7)
            .map((j) => "M" + (-40 + j * 11 + (i % 2) * 3) + " 0h10v4h-10z")
            .join("")}
        />
      ))}
      <path
        fill="#b39a8b"
        d="M-43 40h84v3h-84zm24-35h35v4h-35zm2 10h11v2h-11zm18 8h13v2H1z"
      />
      <path fill="#453342" d="M-25 85V59h6v-6h7v-4h24v4h7v6h6v26z" />
      <path fill="#ad5144" d="M-19 84V63h4v-5h6v-3H9v3h6v5h4v21z" />
      <g className="yard-fire">
        <path
          fill="#ff864a"
          d="M-17 84V68h4v4h4V62h4v7h6V58h4v9h5v5h4V62h2v22Z"
        />
        <path fill="#ffdf77" d="M-13 84v-9h6v-4h3v7h5V67h3v6h6v-4h2v15Z" />
      </g>
      <path fill="#41303a" d="M-26 82h52v4h-52z" />
      <path
        className="forge-embers"
        fill="#ffd478"
        d="M-8 73h2v2h-2zM2 67h1v2H2zm8 7h1v2h-1zm-11-3h2v1h-2Z"
      />
      <path fill="#575466" d="M-60 70h30v5h-5v7h5v4h-20v-4h4v-7h-8v-2h-6Z" />
      <path fill="#acafb2" d="M-60 69h30v2h-30z" />
    </g>
  );
}
function Ground({ arena }: { arena: boolean }) {
  return (
    <>
      <path fill={arena ? "#cc9f7d" : "#d9b78c"} d="M0 85h360v23H0z" />
      <path fill="#f3ce9c" d={stones(145, 85, 22, 17)} />
      <path fill="#a77c63" d={stones(130, 87, 20, 20)} />
      <path fill="#bb976e" d="M0 84h360v2H0zm0 18h360v3H0z" />
      <path fill={arena ? "#937565" : "#81955a"} d="M0 104h360v4H0z" />
      {!arena && (
        <>
          <path fill="#a2b961" d={stones(165, 103, 4, 36)} />
          <path
            fill="#738d54"
            d={positions(71)
              .map(
                (i) =>
                  "M" +
                  ((i * 47) % 360) +
                  " " +
                  (105 + (i % 4)) +
                  "h4v-1h-2v-2h-1v2H" +
                  ((i * 47) % 360) +
                  "z",
              )
              .join("")}
          />
        </>
      )}
    </>
  );
}
export const Scenery = memo(function Scenery({
  place = "yard",
  panorama = false,
}: {
  place?: Place;
  panorama?: boolean;
}) {
  const trees =
    place === "woods" ||
    place === "training" ||
    place === "academy" ||
    place === "shrine";
  const town =
    place === "yard" ||
    place === "shop" ||
    place === "hall" ||
    place === "guild";
  return (
    <svg
      className="scenery"
      aria-hidden="true"
      viewBox="0 0 360 108"
      preserveAspectRatio={panorama ? "none" : "xMidYMax slice"}
      shapeRendering="crispEdges"
    >
      <Sky />
      {!trees && (
        <>
          <Castle x={78} y={26} />
          <Castle x={278} y={34} />
        </>
      )}
      <path
        fill="#668778"
        d={positions(91)
          .map(
            (i) =>
              "M" +
              i * 4 +
              " 72v-" +
              (7 + ((i * i * 73 + 3 * i) % 9)) +
              "h4v18z",
          )
          .join("")}
      />
      <path fill="#97ac69" d="M0 68h360v18H0z" />
      <path fill="#b8c878" d="M0 76h360v10H0z" />
      <path fill="#869958" d={stones(200, 68, 16, 2)} />
      <path fill="#e2da84" d={stones(125, 68, 16, 7)} />
      {town && (
        <>
          <Cottage x={91} roof="#ac614e" />
          <Cottage x={66} roof="#57758a" />
          <Cottage x={239} roof="#b75e49" />
          <Cottage x={271} roof="#546d86" />
        </>
      )}
      {trees && (
        <>
          {[123, 143, 158, 192, 209, 221, 235].map((x, i) => (
            <Tree
              key={x}
              x={x}
              y={71 + (i % 3)}
              scale={1.18 + ((i * 17) % 8) * 0.11}
            />
          ))}
          <path fill="#9dcacc" d="M117 66h130v10H117z" />
          <path fill="#d2e3c2" d={stones(130, 68, 7, 9)} />
        </>
      )}
      {[8, 46, 89, 125, 223, 285, 311, 354].map((x, i) => (
        <Tree
          key={x}
          x={x}
          y={74 + (i % 3) * 3}
          scale={0.88 + ((i * 13) % 4) * 0.17}
        />
      ))}
      {trees && (
        <>
          <Tree x={136} y={83} scale={2.56} />
          <Tree x={225} y={82} scale={2.23} />
        </>
      )}
      {place === "yard" && <Gate />}
      {place === "shop" && <Market />}
      {place === "arena" && <Stands />}
      {place === "forge" && <Forge />}
      {!(panorama && (place === "caves" || place === "ruins")) && (
        <District place={place} />
      )}
      <Ground arena={place === "arena"} />
      {place !== "arena" &&
        [125, 224, 87, 269, 133, 229].map((x, i) => (
          <g key={x} transform={`translate(${x} ${51 + (i % 3) * 3})`}>
            <path
              className="yard-leaf"
              style={{ animationDelay: -i * 1.35 + "s" }}
              fill={i % 2 ? "#77955f" : "#b3c374"}
              d="M0 0h3v1H1v1H0Z"
            />
          </g>
        ))}
    </svg>
  );
});
export function Courtyard({
  children,
  place = "yard",
}: {
  children?: ReactNode;
  place?: Place;
}) {
  return (
    <div className="courtyard" data-place={place} aria-hidden="true">
      <Scenery place={place} />
      {children}
        <div className="rainfall" />
    </div>
  );
}
export function Company({
  members,
  featured = false,
}: {
  members: HeroClass[];
  featured?: boolean;
}) {
  return (
    <div className="yard-party">
      {members.map((id) =>
        featured ? (
          <Portrait key={id} id={id} full />
        ) : (
          <BackgroundFighter key={id} id={id} />
        ),
      )}
    </div>
  );
}

function District({ place }: { place: Place }) {
  if (place === "ruins" || place === "caves") {
    const fire = place === "ruins" ? "#fe8942" : "#70e1cf";
    return (
      <g>
        <path
          fill="#42485a"
          d="M66 90V52h22V23h22V8h26v12h14v16h15v-7h36V16h24V4h30v20h19v36h17v30z"
        />
        <path
          fill="#635c67"
          d="M98 85V42h20V20h10v22h20v7h11v-9h42V29h12v-8h8v37h9V19h10v13h19v53z"
        />
        <path
          fill="#827478"
          d="M133 80V52h12v-6h10v-9h15v-6h30v7h15v12h8v34h-90z"
        />
        <path fill="#282d41" d="M151 90V58h7V48h11v-6h22v6h12v10h6v32z" />
        <path fill="#151f32" d="M162 85V64h5V51h26v13h5v21z" />
        {[128, 152, 209, 231].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path fill="#392f3d" d="M-1 75V55h3v20z" />
            <path
              className="yard-fire"
              fill={fire}
              d="M-3 55v-5h2v-6h3v5h2v6z"
            />
            <path fill="#ffefac" d="M0 55v-4h2v4z" />
          </g>
        ))}
        {place === "ruins" && (
          <path
            fill="#f3d4a0"
            d="M168 21h5v-6h14v6h5v11h-7v5h-10v-5h-7zm4 2v5h5v-5zm11 0v5h5v-5z"
            fillRule="evenodd"
          />
        )}
      </g>
    );
  }
  if (place === "training")
    return (
      <g>
        {[121, 151, 213, 244].map((x) => (
          <g key={x} transform={"translate(" + x + " 54)"}>
            <path fill="#734839" d="M-3 31V0h6v31z" />
            {[11, 8, 6, 3].map((r, i) => (
              <rect
                key={r}
                x={-r}
                y={-r}
                width={r * 2}
                height={r * 2}
                fill={["#634443", "#f7dfb4", "#ad4939", "#ffe59f"][i]}
              />
            ))}
          </g>
        ))}
      </g>
    );
  if (place === "shrine")
    return (
      <g>
        {[138, 157, 200, 219].map((x) => (
          <g key={x}>
            <rect x={x} y="35" width="8" height="48" fill="#74687f" />
            <rect x={x} y="34" width="4" height="48" fill="#cfbab0" />
            <rect x={x - 2} y="32" width="12" height="5" fill="#efd5a1" />
          </g>
        ))}
        <g className="shrine-gem">
          <path d="M180 20l12 15-12 22-12-22z" fill="#574887" />
          <path d="M180 20v37l-12-22z" fill="#bbb2fe" />
          <path d="M180 20l12 15h-24z" fill="#e1cfef" />
        </g>
      </g>
    );
  if (!["hall", "palace", "academy", "guild"].includes(place)) return null;
  const roof =
    place === "palace"
      ? "#a34846"
      : place === "guild"
        ? "#853e57"
        : place === "academy"
          ? "#246456"
          : "#415677";
  return (
    <g>
      {place === "palace" && (
        <>
          <Castle x={132} y={18} />
          <Castle x={205} y={18} />
        </>
      )}
      <path d="M120 84V40h120v44z" fill="#845947" />
      <path d="M122 84V43h116v41z" fill="#d8ab74" />
      <path d="M115 46v-6h9v-6h12v-6h20v-6h48v6h20v6h12v6h9v6z" fill={roof} />
      <path
        fill="#f4ce80"
        d="M115 45h130v2H115zm12-10h106v2H127zm29-14h48v3h-48z"
      />
      <path d="M163 83V58h6v-8h22v8h6v25z" fill="#513745" />
      {[127, 146, 209, 228].map((x, i) => (
        <g key={x}>
          <rect x={x} y="47" width="7" height="39" fill="#80573f" />
          <rect x={x} y="48" width="3" height="33" fill="#efcb97" />
          <path
            className="yard-flags"
            transform={"translate(" + (x - 2) + " 45)"}
            fill={
              place === "guild"
                ? ["#398568", "#b45848", "#3c7483", "#b45848"][i]
                : roof
            }
            d="M0 0h11v22H8v3H3v-3H0z"
          />
          <rect x={x + 1} y="51" width="4" height="6" fill="#f7cf79" />
        </g>
      ))}
      {place === "hall" ? (
        <>
          <rect x="171" y="23" width="18" height="18" fill="#704741" />
          <rect x="173" y="25" width="14" height="14" fill="#ffedb3" />
          <path d="M179 26h2v6h4v2h-6z" fill="#835136" />
        </>
      ) : place === "academy" ? (
        <path fill={roof} d="M143 26v-5h16v-6h42v6h16v5z" />
      ) : (
        <path fill="#edb65f" d="M167 29l8 6 5-9 5 9 8-6v10h-26z" />
      )}
    </g>
  );
}
