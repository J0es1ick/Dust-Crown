const glyphs = {
  quests: [
    "M1 3h6v1h2V3h6v10H9v1H7v-1H1Z",
    "M2 2h4v1h1v9H6v-1H2zm7 1h1V2h4v9h-4v1H9Z",
    "M3 5h3v1H3zm0 3h3v1H3zm7-5h2v6h-1V8h-1Z",
  ],
  map: [
    "M1 3h4V2h2v1h3v1h2V3h3v10h-3v1h-2v-1H6v-1H4v1H1Z",
    "M2 4h3v7H2zm5 0h2v8H7zm5 1h2v7h-2Z",
    "M3 6h2v2H3zm8 2h2v2h-2Z",
  ],
  hero: [
    "M3 5h1V3h2V2h4v1h2v2h1v7h-2v2H9v-4H7v4H5v-2H3Z",
    "M4 5h1V4h2V3h2v4H4zm6 0h2v2h-2Z",
    "M4 8h8v2h-2v2H9V9H7v3H6v-2H4Z",
  ],
  arsenal: [
    "M5 2h6v2h2v2h1v8H2V6h1V4h2ZM7 3v1h2V3Z",
    "M4 5h8v3H4zm-1 5h10v3H3Z",
    "M7 7h2v4H7zm-3 3h2v2H4zm6 0h2v2h-2Z",
  ],
  leaders: [
    "M4 2h8v1h3v4h-1v1h-2v1h-2v1H9v2h2v1h1v1H4v-1h1v-1h2v-2H6V9H4V8H2V7H1V3h3ZM2 4v2h1v1h1V4Zm10 0v3h1V6h1V4Z",
    "M5 3h2v5H6V6H5zm1 10h4v1H6Z",
    "M10 4h1v4h-1V9H8V8h2Z",
  ],
  chronicle: [
    "M3 2h11v12H3v-1H2V3h1Z",
    "M4 3h1v8H4zm0 9h9v1H4zm4-8h3v1h1v3h-1v1H8V8H7V5h1Z",
    "M9 5h1v3H9zm1 6h2v4h-1v-1h-1Z",
  ],
  settings: [
    "M6 1h4v2h2V2h1v1h1v1h-1v2h2v4h-2v2h1v1h-1v1h-1v-1h-2v2H6v-2H4v1H3v-1H2v-1h1v-2H1V6h2V4H2V3h1V2h1v1h2ZM6 6v4h4V6Z",
    "M6 4h4v1H6zM4 6h1v4H4Z",
    "M6 11h4v1H6zm5-5h1v4h-1Z",
  ],
  gold: [
    "M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2Z",
    "M5 3h5v1H5v1H4v3H3V5h1V4h1Z",
    "M7 5h2v6H7zm4 6h1V8h1v3h-1v1H8v-1Z",
  ],
  day: [
    "M7 1h2v3H7zM1 7h3v2H1zm11 0h3v2h-3zm-5 5h2v3H7zm-2-7h6v6H5zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2Z",
    "M6 6h3v1H7v2H6Z",
    "M7 10h4V8h-1v1H7Z",
  ],
  seal: [
    "M5 1h6v2h2v6h-2v6l-3-2-3 2V9H3V3h2Z",
    "M5 3h6v1H5zM4 4h1v3H4z",
    "M5 8h6v1H5zm2-4h2v3H7Z",
  ],
  save: [
    "M2 2h10v1h1v1h1v10H2Z",
    "M4 3h7v4H4zm1 6h6v4H5Z",
    "M8 3h2v3H8zm-2 7h4v1H6Z",
  ],
  help: [
    "M4 2h8v1h1v5h-2v1H9v2H6V8h2V7h2V4H6v2H3V3h1zm2 10h3v2H6Z",
    "M5 2h6v1H5Z",
    "M10 6h2v2h-2Z",
  ],
  back: [
    "M1 7h1V6h1V5h1V4h1V3h1v3h6v1h2v2h1v5h-2v-2h-1v-1h-2v-1H6v3H5v-1H4v-1H3v-1H2V9H1Z",
    "M5 7h7v1H5Z",
    "M9 9h4v1H9Z",
  ],
};
export function HudIcon({ name }: { name: keyof typeof glyphs }) {
  const [outline, light, shade] = glyphs[name];
  const steel = name === "hero" || name === "settings" || name === "save";
  return (
    <svg
      className="hud-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill={
          steel
            ? "#9fc3d5"
            : name === "chronicle"
              ? "#da7752"
              : name === "arsenal"
                ? "#d7823b"
                : "#ffc659"
        }
        fillRule="evenodd"
        d={outline}
      />
      <path fill={steel ? "#f0fcff" : "#fff2b0"} d={light} />
      <path
        fill={steel ? "#51667f" : name === "map" ? "#4d9763" : "#98483a"}
        d={shade}
      />
    </svg>
  );
}
