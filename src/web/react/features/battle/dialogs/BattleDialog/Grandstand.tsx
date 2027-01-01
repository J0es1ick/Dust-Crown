import { memo } from "react";
import type { EnemyProfile } from "../../../../../../gameplay/core/WorldTypes";
import { FighterArt } from "../../../equipment/components/Artwork/Artwork";
import { Scenery } from "../../../../shared/ui/Courtyard";
import { arenaSetting, Standard } from "../../../../shared/ui/Standards";
import { Herald } from "./Rostrum";

const silks: Record<string, string> = {
  yard: "#9b4041",
  quarry: "#43546c",
  harbor: "#277477",
  "red-hall": "#8f2638",
  glass: "#4b8aaa",
  crown: "#703b64",
  "crown-league": "#633552",
};

// Keep the skyline at a distance when the battle is cropped to a wide strip.
export const ArenaVista = memo(function ArenaVista({
  arena,
}: {
  arena: string;
}) {
  return (
    <div className="arena-vista">
      <div className="far-city">
        <Scenery
          place={arena === "crown-league" ? "palace" : arenaSetting(arena)}
          panorama
        />
      </div>
      <svg
        className="ring-sand"
        viewBox="0 0 360 28"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <path fill="#d2a27a" d="M0 0h360v28H0z" />
        <path fill="#966552" d="M0 0h360v4H0zM0 26h360v2H0z" />
        <path fill="#e1ba8b" d="M0 6h360v17H0z" />
        <path fill="#f3ce9c" d="M0 8h360v1H0zm0 14h360v1H0z" />
        {["#b88863", "#f4d2a2"].map((fill, n) => (
          <path
            key={fill}
            fill={fill}
            d={Array.from(
              { length: 104 },
              (_, i) =>
                "M" +
                ((i * 67 + n * 47) % 360) +
                " " +
                (5 + ((i * i + 3 * i + n * 11) % 21)) +
                "h" +
                (1 + (i % 3)) +
                "v1h-" +
                (1 + (i % 3)) +
                "z",
            ).join("")}
          />
        ))}
      </svg>
    </div>
  );
});

const Gallery = memo(function Gallery() {
  return (
    <svg
      viewBox="0 0 144 62"
      className="gallery-wing"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <path fill="#432a37" d="M0 11h142v44H0z" />
      <path fill="#765245" d="M0 26h139v4H0zm0 10h139v4H0zm0 10h139v6H0z" />
      <path fill="#513848" d="M0 28h139v1H0zm0 10h139v1H0zm0 10h139v1H0z" />
      {[0, 70, 133].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path
            fill="#2f2332"
            d="M-1 14h10v45H-1zM-12 17h30v3H-12zm3 3h23v3H-9zm4 3h15v3H-5z"
          />
          <path fill="#95573e" d="M0 17h7v36H0z" />
          <path fill="#c0804a" d="M1 22h2v30H1z" />
          <path fill="#eac182" d="M-1 21h9v2h-9zm0 23h9v2h-9z" />
        </g>
      ))}
      <path fill="#482c36" d="M0 0h137v3h2v4h2v4h2v3h1v5H0z" />
      <path fill="currentColor" d="M0 1h135v2h2v4h2v4h2v4H0z" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={"translate(" + (i * 18 - 3) + " 0)"}>
          <path fill="#ffdd9c" d="M0 1h7v3h1v3h1v4h1v3H3v-3H2V7H1V4H0z" />
          <path fill="#491c354a" d="M0 7h17v4h1v3H0z" />
          <path fill="currentColor" d="M0 15h18v2h-2v2h-3v2H5v-2H2v-2H0z" />
          <path fill="#e7ae65" d="M2 17h2v1h10v-1h2v2h-3v1H5v-1H2z" />
        </g>
      ))}
      <path fill="#efb970" d="M0 1h136v1H0zm0 12h142v2H0z" />
      <path fill="#6c4950" d="M0 54h142v8H0z" />
      <path fill="#af8270" d="M0 54h142v2H0zM0 60h142v1H0z" />
    </svg>
  );
});

export const Grandstand = memo(function Grandstand({
  crowd,
  arena,
  official,
  speaking,
  reaction,
}: {
  crowd: EnemyProfile[];
  arena?: string;
  official: boolean;
  speaking: boolean;
  reaction?: "cheer" | "bow" | "silent";
}) {
  const hasHerald = !!arena || official;
  if (!hasHerald && !crowd.length) return null;
  return (
    <div
      className="arena-rostrum"
      data-speaking={speaking}
      data-reaction={reaction}
      style={{ color: silks[arena ?? ""] ?? "#35425e" }}
    >
      {hasHerald && (
        <>
          <Gallery />
          <Gallery />
        </>
      )}
      {crowd.map((f, i) => (
        <div key={f.id} data-seat={i}>
          <div data-watcher={f.id} title={f.name}>
            <FighterArt fighter={f} view="visitor" facing="front" still />
          </div>
          {f.factionId && <Standard className="seat-colors" id={f.factionId} />}
        </div>
      ))}
      <svg
        className="ring-rail"
        viewBox="0 0 360 15"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <path fill="#412c35" d="M0 2H360V15H0z" />
        <path fill="#85503b" d="M0 2H360V4H0zM0 6H360V13H0z" />
        <path fill="#603b36" d="M0 9H360V10H0z" />
        <path fill="#e2aa68" d="M0 2H360V3H0zM0 12H360V13H0z" />
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={"translate(" + (i * 40 - 2) + " 0)"}>
            <path fill="#4a2d32" d="M0 0h5v15H0z" />
            <path fill="#986146" d="M1 1h3v12H1z" />
            <path fill="#e3b571" d="M0 0h5v1H0zm2 3h1v1H2z" />
          </g>
        ))}
      </svg>
      {hasHerald && (
        <div className="herald-dais">
          <Herald />
          <svg
            className="lectern"
            viewBox="0 0 56 26"
            shapeRendering="crispEdges"
          >
            <path fill="#482638" d="M0 23h56v3H0zM4 5h48v18H4zM1 0h54v6H1z" />
            <path fill="#83503a" d="M6 4h44v18H6zM2 23h52v2H2z" />
            <path fill="#593339" d="M9 6h38v14H9z" />
            <path
              fill="#cb8353"
              d="M2 1h52v3H2zM7 5h1v16H7zm41 0h1v16h-1zM4 22h48v1H4z"
            />
            <path
              fill="#ffdb87"
              d="M2 1h52v1H2zM17 1h22v17h-4v2h-4v2h-6v-2h-4v-2h-4z"
            />
            <path
              fill="currentColor"
              d="M18 1h20v16h-4v2h-4v2h-4v-2h-4v-2h-4z"
            />
            <path
              fill="#ffd67d"
              d="M22 7h2v2h2V7h1V5h2v2h1v2h2V7h2v6H22zm1 7h10v1H23z"
            />
          </svg>
        </div>
      )}
    </div>
  );
});
