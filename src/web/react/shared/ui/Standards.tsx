import type { GameSave } from "../../../../gameplay/core/WorldTypes";
import { ARENAS, DUNGEONS } from "../../../../catalogs/WorldCatalog";
import { FACTIONS } from "../../../../catalogs/WorldExpansionCatalog";
import "./standards.css";

export const factionById = (id?: string) => FACTIONS.find((f) => f.id === id);

export function arenaSetting(arenaId: string) {
  const index = ARENAS.findIndex((arena) => arena.id === arenaId);
  return (
    (["yard", "training", "guild", "arena", "hall", "palace"] as const)[
      index
    ] ?? "arena"
  );
}

export function localDungeon(save: GameSave) {
  return save.activeExpedition
    ? DUNGEONS.find((d) => d.id === save.activeExpedition?.dungeonId)
    : [...DUNGEONS]
        .reverse()
        .find((d) => d.requiredArena <= save.hero.highestArena);
}

export function localBanner(save: GameSave, place: string) {
  const control = save.factionControl;
  if (!control) return;
  const arena = ARENAS[save.hero.highestArena];
  if (place === "shop") return control.shopControllerId;
  if (place === "tournaments-section")
    return control.arenaControllers[arena.id];
  if (place === "dungeons-section") {
    const dungeonId = localDungeon(save)?.id;
    return dungeonId && control.dungeonControllers?.[dungeonId];
  }
  if (place === "contracts") return save.activeContract?.factionId;
  if (place === "endgame-section") return "crown";
}

export function Standard({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 26 34"
      className={"standard " + className}
      data-banner={id}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <StandardCloth id={id} />
    </svg>
  );
}

export function StandardCloth({ id }: { id: string }) {
  const crown = id === "crown";
  const wardens = id === "wardens";
  const free = id === "free-company";
  const color = crown
    ? "#66519c"
    : wardens
      ? "#268379"
      : free
        ? "#ca732d"
        : "#b74344";
  const shadow = crown
    ? "#342952"
    : wardens
      ? "#144559"
      : free
        ? "#80412d"
        : "#77283a";
  const lit = crown
    ? "#aca2e1"
    : wardens
      ? "#7ed5b9"
      : free
        ? "#f6bb56"
        : "#ef8461";
  return (
    <>
      <path
        fill="#302031"
        d="M11 0h4v2h2v2h7v1h2v4h-3v19h-3v2h-4v2h-2v2h-2v-2h-2v-2H6v-2H3V9H0V5h2V4h7V2h2z"
      />
      <path fill="#a86639" d="M1 6h24v2H1zm10-3h4v2h-4z" />
      <path fill="#ffda79" d="M2 5h22v1H2zm10-4h2v3h-2z" />
      <g className="standard-fabric">
        <path fill={shadow} d="M4 7h18v20h-3v2h-4v2h-4v-2H7v-2H4z" />
        <path fill={color} d="M6 7h14v18h-2v2h-4v2h-2v-2H8v-2H6z" />
        <path
          fill={lit}
          d="M6 7h2v16H6zm2 17h3v2H8zm8 0h3v2h-3zm3-17h1v15h-1zM11 26h4v1h-4z"
        />
        <path fill="#ffd176" d="M5 5h2v5H5zm14 0h2v5h-2z" />
        <path
          fill="#fff1ba"
          fillRule="evenodd"
          d={
            crown
              ? "M8 14h2v2h2v-4h2v4h2v-2h2v6H8zm1 7h8v1H9z"
              : wardens
                ? "M10 12h6v2h2v6h-2v2h-6v-2H8v-6h2zm1 2v2h-1v2h1v2h4v-2h1v-2h-1v-2zm1 2h2v2h-2z"
                : free
                  ? "M8 13h8v2h-2v2h-2v2h2v-2h2v-2h2v4h-2v2h-4v2H9v-4h1v-2H8z"
                  : "M8 13h4v1h2v-1h4v8h-4v1h-2v-1H8zm2 2v4h2v-4zm4 0v4h2v-4z"
          }
        />
      </g>
    </>
  );
}

export function TerritoryArt({
  id,
  variant,
  dungeon = false,
}: {
  id: string;
  variant: number;
  dungeon?: boolean;
}) {
  const sky = [
    "#86bace",
    "#daa478",
    "#6295ae",
    "#bf7970",
    "#7b89bd",
    "#50548b",
  ][variant % 6];
  const wall = [
    "#ddae74",
    "#aa8d7e",
    "#9db9af",
    "#cb8062",
    "#a4b8db",
    "#daba95",
  ][variant % 6];
  const flag =
    id === "wardens" ? "#277871" : id === "red-ledger" ? "#973943" : "#ce722f";
  return (
    <div className="territory-art" data-controller={id} aria-hidden="true">
      <svg
        viewBox="0 0 160 42"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
      >
        <path fill={dungeon ? "#272640" : sky} d="M0 0h160v42H0z" />
        {dungeon ? (
          <>
            <path
              fill="#484369"
              d="M0 9h30v4h16v6h20v7h6v8h32v-8h16V11h23v-5h17v36H0z"
            />
            <path
              fill="#726793"
              d="M0 4h16v7h7v11h3V8h10V3h8v12h4v-5h5V0H0zm160 0h-18v15h-4V9h-8v13h-4v-9h-8V0h42z"
            />
            <path
              fill="#26263d"
              d="M0 29h32v-5h11v5h10v5h46v-8h16v-3h17v9h28v10H0z"
            />
            {[14, 22, 44, 106, 119, 145].map((x, i) => (
              <g key={x} transform={`translate(${x} ${27 + (i % 3) * 3})`}>
                <path
                  fill={i % 2 ? "#40a7b0" : "#8864cb"}
                  d="M0 8V0h2v-4h2v4h2v8z"
                />
                <path fill="#a3e6dc" d="M2 0h2v6H2z" />
              </g>
            ))}
          </>
        ) : (
          <>
            <path fill="#ffe1a0" d="M117 5h8v2h2v8h-2v2h-8v-2h-2V7h2z" />
            <path
              fill="#ffecbe"
              opacity=".65"
              d="M0 10h14V7h13v2h14v3H0zm129 4h11v-4h12v2h8v5h-31z"
            />
            <path
              fill="#474465"
              opacity=".58"
              d="M0 25h10v-4h6v-6h4v-3h6v5h6v6h16v-5h8v-3h9v5h8v5h21v-4h10v-3h10v4h10v3h11v-7h6v-4h8v6h11v22H0z"
            />
            <path fill="#4a3743" d="M0 27h160v15H0z" />
            {Array.from({ length: 15 }, (_, i) => (
              <path key={i} fill={wall} d={`M${i * 11} 24h7v5h4v9h-11z`} />
            ))}
            {[12, 42, 99, 134].map((x, i) => (
              <g
                key={x}
                transform={`translate(${x} ${(variant * 5 + i * 7) % 11})`}
              >
                <path
                  fill="#423041"
                  d="M0 16h15v23H0zM2 12h2v-2h2V8h3v2h2v2h2v3h3v3H-1v-3h3z"
                />
                <path fill={wall} d="M1 19h12v20H1z" />
                <path fill={flag} d="M1 15h2v-2h2v-2h2V9h1v2h2v2h2v2h2v1H1z" />
                <path fill="#684859" d="M10 19h3v18h-3zM4 22h3v6H4z" />
                <path fill="#ffe099" d="M4 23h2v4H4z" />
              </g>
            ))}
            <path fill="#704858" d="M0 35h160v3H0zm65 1V23h4v-5h22v5h4v13z" />
            <path fill="#372b3d" d="M71 38V28h3v-4h12v4h3v10z" />
          </>
        )}
        <path fill="#382737" d="M0 39h160v3H0z" />
        <path fill={flag} d="M0 40h160v2H0z" />
      </svg>
      <Standard id={id} />
    </div>
  );
}
