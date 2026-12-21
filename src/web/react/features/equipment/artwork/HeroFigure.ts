import { bracer, shoulder, tailoring } from "./Tailoring";
import { box, tile, sigils } from "./Pixels";
import type {
  HeroAppearance,
  HeroClass,
} from "../../../../../gameplay/core/WorldTypes";
import {
  baseStyle,
  classOutfit,
  dressed,
  engraving,
  headFront,
  itemStyle,
  looks,
  profileFor,
  carried,
  stowed,
  rarityTier,
  type DollSlots,
  type VisualProfile,
} from "./CharacterIllustration";

const reflect = (art: string) =>
  '<g transform="translate(64 0) scale(-1 1)">' + art + "</g>";
const both = (art: string) => art + reflect(art);
const move = (art: string, x: number, y: number) =>
  '<g transform="translate(' + x + " " + y + ')">' + art + "</g>";
function beard(id: HeroClass, appearance: HeroAppearance) {
  const choice = appearance.beardStyle ?? (id === "Gunsmith" ? 2 : 0);
  if (!choice) return "";
  return tile(
    26,
    14,
    choice === 1
      ? ["...HH..HH...", "..HHHHHHHH..", ".H........H."]
      : choice === 2
        ? [
            "H..........H",
            "HH..HHHH..HH",
            ".HHH....HHH.",
            "..HHHHHHHH..",
            "....HHHH....",
          ]
        : choice === 3
          ? [
              "...HHHHHH...",
              "..HH....HH..",
              "...H....H...",
              "...HHHHHH...",
              "....HGGH....",
              ".....HH.....",
            ]
          : [
              "HH..HHHH..HH",
              "HHHH....HHHH",
              ".HHHHHHHHHH.",
              ".HHGHHHHGHH.",
              "..HHGHHGHH..",
              "...HHHHHH...",
              "....HHHH....",
              ".....HH.....",
            ],
  );
}
type Expression = "angry" | "laugh";
function head(
  id: HeroClass,
  appearance: HeroAppearance,
  covered: boolean,
  mood?: Expression,
) {
  const hair =
    appearance.hairStyle === 5
      ? []
      : appearance.hairStyle === 3
        ? [
            ".....HHHHHH......",
            "....HGGGGHHH.....",
            "....HGGHHHHH.....",
            ".....HHHHHH......",
            "...HHHHHHHHHHH...",
            "..HHGGGHHHHHHHH..",
            "..HHHHHHHHHHHHH..",
            "..HH.........HH..",
            "..HH.........HH..",
            "..H...........H..",
          ]
        : appearance.hairStyle === 4
          ? [
              "....HH..HHHH.....",
              "..HHHHHHHHHHHH...",
              "..HGGHHGGGHHHHHH.",
              "HHHGGHHHHHHHGGHH.",
              "HHHHHHHHHHHHHHHHH",
              ".HHHH..HHHH.HHHHH",
              ".HHH...HHH...HHH.",
              "..HH....H....HHH.",
              "..H..........HH..",
            ]
          : appearance.hairStyle === 2
            ? [
                "....HHHHHHHHH....",
                "..HHHGGGGHHHHHH..",
                ".HHGGGHHHHHHHHHH.",
                ".HGGHHHHHHHHHHHH.",
                "HGGHHHHH...HHHHH.",
                "HGHHHHH.....HHHHH",
                "HHHHHH.......HHHH",
                "HHHH..........HHH",
                "HHH...........HHH",
                "HHH...........HHH",
                "HHH...........HHH",
                "HH............HHH",
                "HH.............HH",
                "HH.............HH",
                "HH.............HH",
                "H...............H",
              ]
            : appearance.hairStyle === 1
              ? [
                  "...HH...HHHHH....",
                  "..HHHHHHHHHHHHHH.",
                  "HHHGGGGGHHHHHHHHH",
                  ".HHHHHHHHHHHHHH..",
                  "..HHGGHHHHHHHHHH.",
                  "..HHHHH......HHH.",
                  "..HHH.........HH.",
                  "..HH..........HH.",
                  "..HH..........H..",
                ]
              : [
                  "..........HHH....",
                  "......HHHHHHHH...",
                  "..HHHHGGGGGHHHH..",
                  ".HHGGGHHHHHHHHHH.",
                  ".HHHHHHHHHHHHHHH.",
                  "..HHHH..HHHH.HH..",
                  "..HHH....HH..HH..",
                  "..HH.........HH..",
                  "...H.........HH..",
                ];
  return (
    '<g class="sprite-face">' +
    tile(25, 6, [
      "..uuuuuuuuuu..",
      ".uassssssssau.",
      ".assssssssssa.",
      ".assvvvvvvssa.",
      ".asvvvvvvvssa.",
      ".asvvvvvvvssa.",
      "uasvvvvvvvssau",
      "uasssvvsvssssu",
      ".uasssvasssau.",
      "..assssssssa..",
      "..uassuuassa..",
      "...uassssau...",
      "....uaaaau....",
    ]) +
    box(27, 11, 3, 1, "H") +
    box(34, 11, 3, 1, "H") +
    '<g class="sprite-eyes">' +
    box(28, 12, 2, 2, "var(--iris)") +
    box(34, 12, 2, 2, "var(--iris)") +
    box(28, 12, 1, 1, "e") +
    box(34, 12, 1, 1, "e") +
    "</g>" +
    beard(id, appearance) +
    (mood
      ? tile(
          27,
          10,
          mood === "laugh"
            ? [
                ".sssvvsss.",
                "sssvvvvsss",
                ".nnsvvsnn.",
                "nssnvsnssn",
                "ppssvssspp",
                ".unccccnu.",
                "..unnnnu..",
                "...uppu...",
              ]
            : [
                "nsavvvvasn",
                "nnsavvasnn",
                "ccnnvvnncc",
                "snssvsssns",
                "ssasvsssas",
                "..unnnnu..",
                ".unccccnu.",
              ],
          "speaker-expression",
        )
      : "") +
    '<g class="speaking-mouth" opacity="0"><path fill="#622f32" d="M30 16h4v2h-4z"/><path fill="#df8b74" d="M31 17h2v1h-2z"/></g>' +
    (appearance.faceStyle === 1
      ? box(29, 12, 2, 1, "H") + box(33, 12, 2, 1, "H")
      : appearance.faceStyle === 2
        ? tile(34, 12, ["..u", ".u.", "u.."])
        : "") +
    (covered ? "" : tile(24, 2, hair)) +
    "</g>"
  );
}
function thigh() {
  return tile(18, 37, [
    "...nnnnnnnnnnn",
    "...neeeeeeefee",
    "...neffffeeeee",
    "...neeffeeeenn",
    "..nneeefeeeen.",
    "..nefffeeeeen.",
    "..neeeeeeeenn.",
    "..nefffeeeen..",
    "..neeffeeeen..",
    "..neeeeenen...",
    "..neffeenen...",
    ".nneeeeeeen...",
    ".nfffeeeeen...",
    ".neeeeeeenn...",
    ".neeeeennn....",
    ".nnnnnnnn.....",
  ]);
}
function shin() {
  return (
    tile(18, 51, [
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".neeeeen......",
      ".nnnnnnn......",
      ".neeeenn......",
      "nneeeeen......",
      "neeeeenn......",
      "nnnnnnnn......",
    ]) +
    tile(15, 62, [
      "....nnnnnnn",
      "..nneeeeeen",
      ".neefeeeeen",
      "neeeeeeeeen",
      "nnnnnnnnnnn",
    ])
  );
}
function boots(p: VisualProfile, tier: number) {
  const greave = p.chest === "plate" || p.chest === "brigandine";
  return (
    tile(
      15,
      49,
      [
        "......ddddddd",
        ".....dlllmmd.",
        "....dllllmmd.",
        "....dlmmmmd..",
        "....ddmmmmd..",
        "....dgggggd..",
        "....dlmmmd...",
        "....dlmmmd...",
        "....dlmmmd...",
        "....dlmmmd...",
        "....dlmmmd...",
        "....ddmmdd...",
        "....dlmmmd...",
        "...dgggggd...",
        "..dllmmmmd...",
        ".dllllmmmd...",
        "dlmmmmmddd...",
        "dddddddddd...",
      ],
      "boot",
    ) +
    (greave
      ? tile(20, 50, ["..wwg.", "lwllmg", "lllmmd", "dlmmd.", ".dmd.."])
      : box(20, 51, 6, 1, "g")) +
    box(20, 55 + (p.variant % 3), 4, 1, "d") +
    box(19, 56 + (p.variant % 3), 2, 1, tier > 1 ? "r" : "g") +
    box(17, 64, 3, 1, "w") +
    bracer(p, tier, true)
  );
}
function undercoat() {
  return both(
    tile(18, 17, [
      ".........ddaaa",
      ".......ddlluaa",
      ".....ddllmmddd",
      "..dddllmmmmmll",
      ".dllmmmmmmmmmm",
      "dllmmllllmmmmm",
      "dlmmmmmmmllmmm",
      "dmmmmmmmmmmmmm",
      "ddmmmmmmmmmmmm",
      ".dmmmmmmmmmmmd",
      "..ddmmmmmmmddm",
      "..ddmddddddmmm",
      "...ddmmmmmmmmm",
      "...ddmlmmmmmmm",
      "....dmmllmmmmm",
      "....ddmmmmmmmm",
      ".....dmmmmmmmm",
      ".....ddmmmmmmm",
      ".....ddddddddd",
      ".....dhhhhhhhg",
      ".....dbbbbbbbg",
      ".....ddddddddd",
    ]),
  );
}
function gauntlets(p: VisualProfile, tier: number) {
  const inlay = tier > 1 ? "r" : "l";
  return (
    tile(
      14,
      29,
      [
        "..ddddddd",
        ".dlmmmmd.",
        ".dgggggd.",
        ".dlmmmd..",
        "dlmmmmd..",
        "dlmmmmd..",
        "ddmmmd...",
        ".dggggd..",
        ".dmmllmd.",
        "dlmmmmd..",
        "dlmlmmd..",
        ".dmmmd...",
        "..ddd....",
      ],
      "glove",
    ) +
    box(16, 32, 1 + (p.variant % 3), 2, inlay) +
    box(16, 38, 1, 1, "g") +
    bracer(p, tier, false)
  );
}
function capeBack(p: VisualProfile, tier: number) {
  if (!p.cape) return "";
  const length = (p.coat ? 38 : 34) + (p.variant % 4) + Math.min(tier, 4);
  const hem = Array.from({ length }, (_, y) => {
    const t = y / length;
    const width = Math.round(11 + (p.coat ? 15 * Math.sqrt(t) : 12 * t));
    return Array.from({ length: 26 }, (_, i) => {
      const x = 26 - i;
      if (x > width) return ".";
      const fold = ((x * 3) / width) % 1;
      const edge =
        length -
        y -
        Math.round(
          Math.abs(fold - 0.5) * 5 + (x / width) * 2 + (x < 4 ? 4 - x : 0),
        );
      if (edge < 1) return ".";
      if (edge === 1 || x === width) return "d";
      if (edge === 2 || (tier >= 3 && (edge === 4 || x === width - 1)))
        return "g";
      if (fold < 0.29 || fold > 0.88) return "d";
      return fold > 0.59 && fold < 0.78 && x > width / 2 ? "l" : "m";
    }).join("");
  });
  return joint("cape-back", both(tile(6, 21, hem)));
}

export function coatLength(p: VisualProfile, tier: number) {
  if (p.coat === "floor") return 29;
  const extra = (p.variant % 3) + Math.min(3, tier);
  if (p.coat === "calf") return 19 + extra;
  if (p.coat === "knee") return 14 + extra;
  if (p.chest === "haori") return 10 + extra;
  return 6 + extra;
}

function lining(p: VisualProfile, length: number, tier: number) {
  if (!p.coat && p.chest !== "haori") return "";
  const rows = Array.from({ length }, (_, y) => {
    const width = 10 + Math.round(((p.coat ? 10 : 6) * y) / length);
    const fold = 2 + Math.floor((4 * y) / length);
    return Array.from({ length: 20 }, (_, i) => {
      const x = 20 - i;
      const edge = length - y - Math.max(0, 5 - x) - (x === fold ? 1 : 0);
      if (x > width || edge < 1) return ".";
      if (edge === 1 || x === width) return "d";
      if (edge === 2 || (tier >= 3 && edge === 4 && x > 3)) return "g";
      if (x === fold - 1 || x === width - 1) return "l";
      return x === 1 || x === fold || x === fold + 1 || x > 10 ? "d" : "m";
    }).join("");
  });
  return joint("coat-tail", both(tile(12, 38, rows)));
}

function frontPanel(p: VisualProfile, length: number, tier: number) {
  const plate = p.chest === "plate" || p.chest === "brigandine";
  const cloth = p.coat || p.chest === "haori";
  const flare =
    p.coat === "floor" ? 13 : p.coat === "calf" ? 11 : p.coat ? 8 : 5;
  const opening = flare + (p.coat === "floor" ? 3 : p.coat ? 2 : 1);
  const rows = Array.from({ length }, (_, y) => {
    const t = y / (length - 1);
    const outer = 22 - Math.round(flare * (t * 0.6 + t * t * 0.4));
    const inner = 31 - Math.round(opening * t);
    const edge = length - y;
    const band = plate && y < (p.coat ? 7 : length);
    const strip = Array<string>(inner - outer + 1).fill("m");
    if (band && y % 3 === 2) strip.fill("l");
    if (edge === 2 || (tier >= 3 && edge === 4)) strip.fill("g");
    if (edge === 1) strip.fill("d");
    strip[0] = strip[strip.length - 1] = "d";
    if (edge > 2) {
      strip[1] = "l";
      strip[strip.length - 2] = band ? "l" : "g";
      if (band || p.cut === "chain") strip[3] = y % 3 === 1 ? "g" : "m";
      else if (p.cut === "fur" && edge <= 5)
        strip.fill(y % 2 ? "w" : "l", 1, -1);
      else if (y % 7 < 5) strip[3] = "d";
      if (tier >= 2 && (edge === 5 || edge === 7)) strip[4] = "g";
      if (tier >= 2 && edge === 6) strip[4] = tier >= 4 ? "r" : "l";
    }
    if (p.coat && edge < 4) {
      const point = p.cut === "wing" || p.cut === "spire";
      const notch = (4 - edge) * (point ? 2 : 1);
      const end = Math.max(2, strip.length - notch);
      strip.fill(".", end);
      strip[end - 1] = "d";
    }
    return ".".repeat(outer - 9) + strip.join("");
  });
  const upper = tile(9, 38, rows.slice(0, 13));
  const lower =
    length > 13 ? joint("coat-hem", tile(9, 50, rows.slice(12))) : "";
  return joint(cloth ? "coat-front" : "coat-skirt", upper + lower);
}

function jacket(p: VisualProfile, tier: number) {
  const plate = p.chest === "plate" || p.chest === "brigandine";
  const lapel = p.collar === "high" || p.coat;
  const body = tile(18, 17, [
    ".........ddddd",
    "......dddllmmg",
    "....ddllmmdddd",
    "..ddllmmmlmmmg",
    ".dllmmlllmmlmm",
    "dllmmmmmmmmlmm",
    "dlmmllllmmmlmm",
    "dmlmmmlmmmmmmm",
    "ddmmmlmmmmmmll",
    ".dmmmllllmmlmm",
    ".ddmmmlmmmmdmm",
    "..dmmmmmmdmmmd",
    "..ddlmmlmmdmmm",
    "...ddlmmlmmmmm",
    "....dlmmmdmmmm",
    "....ddmmmdmmmm",
    ".....dlmmddmmm",
    ".....dmmmmdmmm",
    ".....dmmmmdmmm",
    "....dddddddddd",
    "....dhhhhhhhgg",
    "....dbbbbbbbgg",
    "....dddddddddd",
  ]);
  const collar = lapel
    ? tile(
        21,
        16,
        [
          ".ddddd.....",
          "..dllmd....",
          "...dlmmd...",
          "....dlmmd..",
          ".....dgmmd.",
          "....dgmmlmd",
          ".....dgmlmd",
          "......dglmd",
          ".......dgmd",
          "........dgd",
          ".........dg",
        ],
        "lapel",
      )
    : tile(23, 18, [
        "..dddd...",
        "..dlmmd..",
        "...dlmgd.",
        "....dgmmd",
        ".....ddmg",
        ".......dd",
      ]);
  const mail = tile(19, 22, [
    "..glllllmmmmd",
    ".glwwlllllmmm",
    "dllwwllllmmmm",
    "dllllllllmmmd",
    ".dlmmmmmmdddl",
    "..dmmddddlllm",
    "..gddllmmmmmd",
    "...gmmddddlll",
    "....dllmmmmmm",
    "....ddddddlll",
    ".....lmmmmmmm",
    ".....dddddlll",
    ".....lmmmmmmm",
  ]);
  const suit =
    p.chest === "robe" || p.chest === "haori"
      ? tile(
          25,
          21,
          Array.from({ length: 12 }, (_, i) => ".".repeat(11 - i) + "gdd"),
        )
      : plate
        ? both(mail)
        : tile(
            23,
            21,
            Array.from({ length: 15 }, (_, i) => ".".repeat(i) + "hbb"),
          );
  return (
    both(body) +
    suit +
    both(collar) +
    tailoring(p, tier) +
    (p.chest === "brigandine"
      ? both(
          [25, 28, 31, 34]
            .map((y) => box(26, y, 1, 1, "g") + box(29, y, 1, 1, "g"))
            .join(""),
        )
      : "") +
    (tier > 0
      ? both(
          box(20, 23, 1, 2, "r") +
            box(27, 30, 1, 1, "g") +
            box(27, 33, 1, 1, "g"),
        )
      : "") +
    (p.collar === "ceremonial"
      ? both(tile(23, 18, ["glg..", ".glg.", "..glg"]))
      : "") +
    tile(30, 25, sigils[p.motif], "armor-sigil") +
    tile(29, 36, [".gggg.", "gwmmgg", "gmmmdg", ".gggg."]) +
    box(31, 37, 2, 1, tier > 1 ? "r" : "l") +
    tile(23, 36, ["dddd", "dhhd", "dggd", "dhhd", ".dd."])
  );
}
const joint = (name: string, art: string) => `<g class="${name}">${art}</g>`;

function arm(
  slots: DollSlots,
  id: HeroClass,
  secondary: boolean,
  armed: boolean,
  marks: readonly string[],
) {
  const { chest, hands } = slots;
  const sleeve = tile(15, 19, [
    ".......ddd.",
    "....dddllmm",
    "..ddllllmmm",
    ".dllmmmmmmd",
    "dllmmmmmmdd",
    "dlmmmmmmmd.",
    "dmmmmmlmd..",
    "dmmllmmd...",
    ".dlmmmmmdd.",
    ".dmmmmmmd..",
    ".dllllmmd..",
    ".ddddddd...",
  ]);
  const bare = tile(14, 29, [
    "..uaaaau.",
    ".uavvvau.",
    ".uasssau.",
    ".uasssau.",
    "uasssau..",
    "uasvaau..",
    "uasvau...",
    "uasvau...",
    ".uaaaau..",
    "uavvssu..",
    "uassssu..",
    ".uasssu..",
    "..uuuu...",
  ]);
  const mantle =
    chest && (!secondary || profileFor(chest).shoulders !== "asymmetric")
      ? shoulder(profileFor(chest), rarityTier[chest.rarity])
      : "";
  const [dark, main, light] = looks[id];
  const upper = chest
    ? `<g style="${itemStyle(chest)}" data-slot="chest">${sleeve + mantle}</g>`
    : marks.includes("scar-shoulder")
      ? tile(15, 20, [
          "....uuuuaau",
          "..uuvvvvssu",
          ".usvvvvvssu",
          "uasvvvvssa.",
          "uasssssaau.",
          "uasssssaau.",
          "uassssaau..",
          ".uavssaau..",
          ".uavssau...",
          ".uaaaaau...",
        ]) +
        (secondary
          ? ""
          : tile(
              17,
              22,
              ["..auu.", ".uuua.", "uaaup.", "...ua."],
              "shoulder-mark",
            ))
      : `<g style="--item-dark:${dark};--item-primary:${main};--item-secondary:${light}">${sleeve}</g>`;
  const wrist = hands
    ? `<g style="${itemStyle(hands)}" data-slot="hands">${gauntlets(profileFor(hands), rarityTier[hands.rarity]) + engraving("hands", hands, 6, 10, false)}</g>`
    : bare +
      (!secondary && marks.includes("scar-palm")
        ? tile(15, 37, ["..u", ".u.", "u.."], "palm-mark")
        : "");
  const slot = secondary ? "offhand" : "weapon";
  const state = slots[slot];
  const owner = state?.visualClassId ?? id;
  let held = "";
  if (armed && state && !(owner === "Archer" && secondary)) {
    const { art } = carried(slot, owner, state);
    const facing =
      owner === "Gunsmith" || (owner === "Archer" && !secondary)
        ? "scale(-1 1)"
        : "";
    const pose =
      owner === "Knight" && secondary
        ? "translate(-3 -2)"
        : owner === "Gunsmith"
          ? "rotate(-40)"
          : owner === "Wizard" && secondary
            ? "translate(-5 -6)"
            : owner === "Monk" && secondary
              ? "translate(0 6)"
              : owner === "Archer"
                ? "rotate(-6)"
                : owner === "Knight" || owner === "Swordsman"
                  ? "rotate(-132)"
                  : "rotate(-12)";
    const grip =
      secondary &&
      (owner === "Wizard" || owner === "Knight" || owner === "Monk")
        ? ""
        : tile(
            -2,
            -1,
            hands
              ? [".gggg", "gllmm", "dmmmd", ".ddd."]
              : [".vsss", "vssaau", "assau", ".uau."],
          );
    held = joint(
      "grip",
      move(
        dressed(
          slot,
          state,
          `<g class="hand-prop" transform="${pose}"><g transform="${facing}">${art}</g></g>`,
        ) + grip,
        17,
        38,
      ),
    );
  }
  const forearm = joint("forearm", wrist + held);
  const piece = joint("arm", upper + forearm);
  return joint(
    secondary ? "rear-arm" : "lead-arm",
    secondary ? reflect(move(piece, -2, 0)) : move(piece, -2, 0),
  );
}

export interface FigureLayers {
  face: string;
  suit: string;
  cape: string;
  lining: string;
  lead: string;
  rear: string;
  legs: (showFront: boolean) => string;
  quiver: string;
  masked: boolean;
}
export type FigureProjection = string | ((layers: FigureLayers) => string);
type FigureView = "preview" | "portrait" | "arena";

export function heroFigure(
  id: HeroClass,
  slots: DollSlots,
  appearance: HeroAppearance,
  view: FigureView = "preview",
  costume?: { mask: string; mantle: string },
  marks: readonly string[] = [],
  project?: FigureProjection,
  mood?: Expression,
) {
  const armed = view === "arena";
  const [dark, main, light, gold] = looks[id];
  const { chest, hands, feet, head: helm, offhand } = slots;
  const covered =
    helm && ["helmet", "hood", "mask", "hat"].includes(profileFor(helm).head);
  const face =
    project && !armed
      ? ""
      : joint(
          "fighter-head",
          costume?.mask ??
            head(id, appearance, Boolean(covered), mood) +
              (marks.includes("scar-brow")
                ? tile(28, 9, ["..u", ".up", "u..", "...", "u.."], "brow-mark")
                : "") +
              (helm
                ? dressed(
                    "head",
                    helm,
                    move(
                      headFront(profileFor(helm), rarityTier[helm.rarity]) +
                        engraving("head", helm),
                      14,
                      1,
                    ),
                  )
                : ""),
        );
  const frame =
    view === "portrait" ? "23 2 28 28" : armed ? "0 0 74 74" : "-10 0 94 74";
  const style =
    baseStyle(id, appearance) +
    `;--item-dark:${dark};--item-primary:${main};--item-secondary:${light};--item-accent:${gold}`;
  const opening =
    `<svg class="character-illustration hero-figure" viewBox="${frame}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Герой в выбранном снаряжении" shape-rendering="crispEdges" style="${style}">` +
    '<g transform="translate(5 3)">';
  if (view === "portrait") {
    const shoulders = chest
      ? dressed(
          "chest",
          chest,
          jacket(profileFor(chest), rarityTier[chest.rarity]),
        )
      : undercoat();
    return opening + shoulders + face + "</g></svg>";
  }
  const complete = (body: string) => opening + body + "</g></svg>";
  if (typeof project === "string") return complete(project);
  const profile = chest && profileFor(chest);
  const tier = chest ? rarityTier[chest.rarity] : 0;
  const length = profile ? coatLength(profile, tier) : 0;
  const layer = (slot: "chest" | "feet", art: string) => {
    const item = slots[slot];
    return item && art
      ? `<g style="${itemStyle(item)}" data-slot="${slot}">${art}</g>`
      : "";
  };
  const cape =
    (profile ? layer("chest", capeBack(profile, tier)) : "") +
    (costume?.mantle ?? "");
  const liningArt = profile
    ? layer("chest", lining(profile, length, tier))
    : "";
  const panel = profile
    ? layer("chest", frontPanel(profile, length, tier))
    : "";
  const archer = (offhand?.visualClassId ?? id) === "Archer";
  const quiver =
    armed && archer && offhand
      ? dressed(
          "offhand",
          offhand,
          move(carried("offhand", "Archer", offhand).art, 43, 26),
        )
      : "";
  const footwear = feet
    ? boots(profileFor(feet), rarityTier[feet.rarity]) +
      engraving("feet", feet, 7, 23, false)
    : "";
  const upperLeg = thigh();
  const lowerLeg = shin();
  const legs = (showFront: boolean) => {
    const leg = (boot: string) =>
      joint(
        "thigh",
        upperLeg +
          joint("shin", joint("greave", lowerLeg + boot)) +
          (showFront ? panel : ""),
      );
    return (
      joint("lead-leg", leg(feet ? dressed("feet", feet, footwear) : "")) +
      joint("rear-leg", reflect(leg(layer("feet", footwear))))
    );
  };
  const rear = arm(slots, id, true, armed, marks);
  const lead = arm(slots, id, false, armed, marks);
  const suit =
    chest && profile
      ? dressed(
          "chest",
          chest,
          jacket(profile, tier) + engraving("chest", chest, 14, 5),
        )
      : undercoat();
  if (project)
    return complete(
      project({
        face,
        suit,
        masked: Boolean(costume),
        cape,
        lining: liningArt,
        lead,
        rear,
        legs,
        quiver,
      }),
    );
  const mounts = stowed(id, slots, "front", armed);
  const arms = rear + lead;
  return complete(
    box(12, 66, 40, 2, "#29233440") +
      box(16, 65, 32, 1, "#29233430") +
      joint(
        "fighter-frame",
        mounts.behind +
          cape +
          liningArt +
          mounts.beltLayer +
          joint("sprite-legs", legs(true)) +
          joint(
            "sprite-upper",
            quiver +
              suit +
              face +
              mounts.over +
              (hands ? dressed("hands", hands, arms) : arms),
          ),
      ),
  );
}

export function classFigure(
  id: HeroClass,
  hair?: HeroAppearance["hairStyle"],
  custom?: HeroAppearance,
  view: FigureView = "preview",
) {
  const { slots, appearance } = classOutfit(id, hair);
  return heroFigure(id, slots, custom ?? appearance, view);
}
