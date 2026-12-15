import { classFigure } from "../../features/equipment/artwork/HeroFigure";
import { spriteImage } from "../../features/equipment/artwork/CharacterIllustration";
import { memo } from "react";
import type {
  HeroClass,
  HeroAppearance,
} from "../../../../gameplay/core/WorldTypes";

const marks = {
  crown: "M3 17 1.5 6l5.8 5L12 3l4.7 8 5.8-5L21 17H3Zm1 3h16M12 12v2",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17",
  arsenal:
    "M5 8V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2M4 8h16l1 12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2L4 8Zm0 5h16M9 12v3m6-3v3M10 3V1h4v2",
  hero: "M12 2c5 0 8 4 8 9v7l-6 4v-8l4-3-6 1-6-1 4 3v8l-6-4v-7c0-5 3-9 8-9Zm0 1v5",
  shop: "M4 3h16l2 6a3.3 3.3 0 0 1-5 3 4 4 0 0 1-5 0 4 4 0 0 1-5 0 3.3 3.3 0 0 1-5-3l2-6Zm0 10v8h16v-8m-11 8v-5h6v5",
  leaders:
    "M6 3h12v5c0 5-2 7-6 8-4-1-6-3-6-8zM6 5H2c0 6 2 7 5 7m11-7h4c0 6-2 7-5 7m-5 4v5m-5 0h10",
  chronicle:
    "M12 21c-3-2-7-3-10-2V4c4-1 7 0 10 2 3-2 6-3 10-2v15c-3-1-7 0-10 2Zm0-15v15M5 8l4 1m-4 3 4 1",
  settings:
    "m10 2-.7 2.5L7 6l-2.8-.5-2 3.5L4 11v2l-1.8 2 2 3.5L7 18l2.3 1.5L10 22h4l.7-2.5L17 18l2.8.5 2-3.5-1.8-2v-2l1.8-2-2-3.5L17 6l-2.3-1.5L14 2zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
  duel: "M14 9 20 3h1v4l-5 5M10 15l-4 4m-2-6 7 7M3 21l2-2M3 3l4 1 11 12-2 2L4 7 3 3Zm10 17 7-7m-3 4 4 4",
  boss: "M3 4l5 4 4-2 4 2 5-4-2 8-2 6-5 4-5-4-2-6zM8 12l2 2m4 0 2-2",
  cave: "M1 20 9 4l3 5 3-6 8 17h-7l-3-7-2 2-3 5z",
  arrow: "M3 12h17M14 5l7 7-7 7",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  muted: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6",
  enter: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  exit: "M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3v.2",
  back: "M10 4 2 12l8 8m-8-8h14a5 5 0 0 1 5 5v2",
  save: "M3 3h14l4 4v14H3V3Zm4 0v6h9V3M7 21v-8h10v8",
  coins:
    "M2 8a7 3 0 1 0 14 0A7 3 0 1 0 2 8m0 0v8c0 4 14 4 14 0V8M2 12c0 4 14 4 14 0m3-5c4 1 4 4 0 5m3-2v5q0 2-3 2",
  day: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2m0-16-2 2M6 18l-2 2",
  level: "m3 13 9-9 9 9m-18 7 9-9 9 9",
  seal: "M12 2 5 6v8l7 5 7-5V6zM9 17l-1 5 4-2 4 2-1-5M12 7v6m-3-3h6",
  check: "M4 12l5 5L20 6",
  moon: "M21 13A9.5 9.5 0 0 1 11 3a9.5 9.5 0 1 0 10 10Z",
};

export function Icon({
  name,
  size = 20,
}: {
  name: keyof typeof marks;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={marks[name]} />
    </svg>
  );
}

export function Crest() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 30 20"
      shapeRendering="crispEdges"
      className="royal-crest"
    >
      <path fill="#925338" d="M2 5h4v3h5V5h2V2h4v3h2v3h5V5h4v8h-2v6H4v-6H2z" />
      <path
        fill="#f3b657"
        d="M2 4h3v2h2v2h4V4h2V1h4v3h2v4h4V6h2V4h3v6h-2v6H4v-6H2z"
      />
      <path
        fill="#ffdd87"
        d="M2 4h3v4H2zm11-3h4v4h-4zm12 3h3v4h-3zM4 13h22v3H4z"
      />
      <path fill="#c46145" d="M13 8h4v4h-4z" />
    </svg>
  );
}
const portraits = new Map<string, string>();
function portraitImage(id: HeroClass, whole = false) {
  const key = whole ? id + "-body" : id;
  let image = portraits.get(key);
  if (!image) {
    image = spriteImage(
      classFigure(id, undefined, undefined, whole ? "preview" : "portrait"),
    );
    portraits.set(key, image);
  }
  return image;
}

export function BackgroundFighter({ id }: { id: HeroClass }) {
  return (
    <span className="class-art full-body extra">
      <img alt="" draggable={false} src={portraitImage(id, true)} />
    </span>
  );
}

export const Portrait = memo(function Portrait({
  id,
  full = false,
  arena = false,
  hair,
  appearance,
}: {
  id: HeroClass;
  full?: boolean;
  arena?: boolean;
  hair?: HeroAppearance["hairStyle"];
  appearance?: HeroAppearance;
}) {
  if (!full)
    return (
      <span aria-hidden="true" className="class-art" data-portrait={id}>
        <img alt="" draggable={false} src={portraitImage(id)} />
      </span>
    );
  return (
    <span
      aria-hidden="true"
      className="class-art full-body"
      data-portrait={id}
      dangerouslySetInnerHTML={{
        __html: classFigure(
          id,
          appearance?.hairStyle ?? hair,
          appearance,
          arena ? "arena" : "preview",
        ),
      }}
    />
  );
});
