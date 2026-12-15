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
  floatingGear,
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
function head(id: HeroClass, appearance: HeroAppearance, covered: boolean) {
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
function tails(p: VisualProfile, tier: number) {
  const long =
    p.outerwear === "longcoat" || p.chest === "coat" || p.chest === "robe";
  const cape =
    p.outerwear === "cape" || (tier >= 3 && !long && p.chest !== "haori");
  if (!long && !cape && p.chest !== "haori") return "";
  const rows = (long || cape ? 12 : 7) + (p.variant % 4) + tier * 2;
  const hem = tile(
    11,
    38,
    Array.from({ length: rows }, (_, i) => {
      const offset = Math.min(
        13,
        Math.floor((i + 1) / (cape ? (tier === 5 ? 1.65 : 2.1) : 2.6)),
      );
      const width =
        10 +
        offset -
        (long
          ? Math.floor(i * 0.38)
          : p.chest === "haori"
            ? Math.floor(i * 0.7)
            : 0);
      const cloth = i === rows - 2 || (tier >= 4 && i === rows - 5) ? "g" : "m";
      return (
        ".".repeat(Math.max(0, 11 - offset)) +
        "d" +
        cloth +
        "ll" +
        cloth.repeat(Math.max(0, width - 6)) +
        "dd"
      );
    }),
  );
  const fabric =
    cape || long
      ? box(23, 37, 18, 17, "d") +
        both(box(29, 45, 1, 7, "m") + box(27, 53, 5, 1, "m"))
      : "";
  const cloak = cape
    ? both(
        tile(14, 19, [
          "........ddd",
          "......dddmm",
          "....ddmmmmd",
          "...dmmmmd..",
          "..dmmmmd...",
          ".dmmmmm....",
          ".dmmmd.....",
          "dmmmmd.....",
          "dmmmd......",
        ]) + box(14, 27, 9, 15, "d"),
      )
    : "";
  return (
    cloak +
    '<g class="coat-tail">' +
    fabric +
    both(hem + (tier > 1 ? box(20, 35 + rows, 2, 2, "g") : "")) +
    "</g>"
  );
}
function skirts(p: VisualProfile, tier: number) {
  const long =
    p.outerwear === "longcoat" || p.chest === "coat" || p.chest === "robe";
  const plate = p.chest === "plate" || p.chest === "brigandine";
  const rows =
    (long ? 10 : p.chest === "haori" ? 7 : plate ? 4 : 5) +
    (p.variant % 4) +
    Math.round(1.7 * tier);
  const side = tile(
    15,
    38,
    Array.from({ length: rows }, (_, i) => {
      const width = 10 - Math.floor(i / 4) + (p.variant % 2);
      const trim = i === rows - 2 || (plate && i % 3 === 2);
      const cloth = trim ? "l" : "m";
      const strip = Array<string>(width).fill(cloth);
      strip[0] = strip[width - 1] = "d";
      strip[width - 2] = plate ? "l" : "g";
      if (i % 6 < 4) strip[2] = "l";
      if (tier >= 2 && i === rows - 3) strip.fill("g", 2, width - 2);
      return ".".repeat(Math.max(0, 7 - Math.floor(i / 2.5))) + strip.join("");
    }),
  );
  return (
    (long || p.chest === "haori"
      ? '<g class="coat-front">'
      : '<g class="coat-skirt">') +
    both(side) +
    (p.chest === "haori"
      ? tile(28, 39, [
          "..gg.",
          "..mg.",
          "..mg.",
          ".gm..",
          ".mg..",
          "gg...",
          ".g...",
        ])
      : "") +
    "</g>"
  );
}

function jacket(p: VisualProfile, tier: number) {
  const plate = p.chest === "plate" || p.chest === "brigandine";
  const lapel = p.collar === "high" || p.outerwear === "longcoat";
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
    : `<g style="--item-dark:${dark};--item-primary:${main};--item-secondary:${light}">${sleeve}</g>`;
  const wrist = hands
    ? `<g style="${itemStyle(hands)}" data-slot="hands">${gauntlets(profileFor(hands), rarityTier[hands.rarity]) + engraving("hands", hands, 6, 10, false)}</g>`
    : bare;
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

type FigureView = "preview" | "portrait" | "arena";

export function heroFigure(
  id: HeroClass,
  slots: DollSlots,
  appearance: HeroAppearance,
  view: FigureView = "preview",
) {
  const armed = view === "arena";
  const [dark, main, light, gold] = looks[id];
  const { chest, hands, feet, head: helm, offhand } = slots;
  const covered =
    helm && ["helmet", "hood", "mask", "hat"].includes(profileFor(helm).head);
  const face = joint(
    "fighter-head",
    head(id, appearance, Boolean(covered)) +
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
  const cloak = chest
    ? `<g style="${itemStyle(chest)}" data-slot="chest">${tails(profileFor(chest), rarityTier[chest.rarity])}</g>`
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
  const leg =
    thigh() +
    joint(
      "shin",
      shin() +
        (feet
          ? boots(profileFor(feet), rarityTier[feet.rarity]) +
            engraving("feet", feet, 7, 23, false)
          : ""),
    );
  const legs =
    joint("lead-leg", joint("thigh", leg)) +
    joint("rear-leg", reflect(joint("thigh", leg)));
  const suit = chest
    ? dressed(
        "chest",
        chest,
        skirts(profileFor(chest), rarityTier[chest.rarity]) +
          jacket(profileFor(chest), rarityTier[chest.rarity]) +
          engraving("chest", chest, 14, 5),
      )
    : undercoat();
  const arms = arm(slots, id, true, armed) + arm(slots, id, false, armed);
  const display = (slot: "weapon" | "offhand") => {
    const item = slots[slot];
    return item && view === "preview"
      ? dressed(slot, item, floatingGear(slot, id, item))
      : "";
  };
  return (
    opening +
    box(12, 66, 40, 2, "#29233440") +
    box(16, 65, 32, 1, "#29233430") +
    joint(
      "fighter-frame",
      cloak +
        joint("sprite-legs", feet ? dressed("feet", feet, legs) : legs) +
        joint(
          "sprite-upper",
          quiver + suit + face + (hands ? dressed("hands", hands, arms) : arms),
        ),
    ) +
    display("weapon") +
    display("offhand") +
    "</g></svg>"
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
