import type {
  EquipmentSlot,
  HeroAppearance,
  HeroClass,
} from "../../../../../../gameplay/core/WorldTypes";
import { box, sigils, tile } from "../../artwork/Pixels";
type ChestCut = VisualProfile["chest"];
import { bracer, shoulder, tailoring } from "../../artwork/Tailoring";
import {
  baseStyle,
  looks,
  pair,
  mirror,
  headFront,
  dressed,
  carried,
  engraving,
  profileFor,
  rarityTier,
  itemStyle,
  stowed,
  type DollEquipmentState,
  type DollSlots,
  type VisualProfile,
} from "../../artwork/CharacterIllustration";
function miniBeard(id: HeroClass, appearance: HeroAppearance) {
  const kind = appearance.beardStyle ?? (id === "Gunsmith" ? 2 : 0);
  if (!kind) return "";
  return tile(
    13,
    14,
    kind === 1
      ? ["..HH..HH..", ".H......H."]
      : kind === 2
        ? ["H........H", ".HHHHHHHH.", "...HHHH..."]
        : kind === 3
          ? ["..HHHHHH..", "...H..H...", "...HHHH...", "....HH...."]
          : [
              "HH.HHHH.HH",
              "HHH....HHH",
              ".HHHHHHHH.",
              "..HHGGHH..",
              "...HHHH...",
            ],
  );
}
function face(id: HeroClass, appearance: HeroAppearance, covered: boolean) {
  const hair = "var(--hair)",
    shine = "var(--glint)";
  const long = appearance.hairStyle === 2;
  const swept = appearance.hairStyle === 1;
  const top =
    covered || appearance.hairStyle === 5
      ? ""
      : appearance.hairStyle === 3
        ? box(14, 3, 7, 3, hair) +
          box(12, 6, 12, 3, hair) +
          box(15, 4, 4, 1, shine) +
          box(12, 9, 2, 2, hair)
        : appearance.hairStyle === 4
          ? box(12, 5, 12, 4, hair) +
            box(14, 4, 8, 2, hair) +
            box(11, 7, 3, 4, hair) +
            box(21, 8, 4, 3, hair) +
            box(14, 5, 4, 1, shine) +
            box(18, 9, 3, 2, hair)
          : box(11, 5, 14, 4, hair) +
            box(13, 4, 10, 1, hair) +
            box(12, 9, 3, 1, hair) +
            box(20, 9, 4, 1, hair) +
            box(12, 6, 6, 1, shine) +
            box(18, 5, 3, 1, shine) +
            (swept
              ? box(11, 3, 9, 3, hair) +
                box(9, 3, 4, 1, hair) +
                box(12, 4, 5, 1, shine) +
                box(13, 8, 7, 1, "s")
              : long
                ? box(10, 6, 2, 12, hair) +
                  box(24, 6, 2, 12, hair) +
                  box(11, 7, 1, 8, shine) +
                  box(15, 9, 1, 2, hair)
                : box(16, 8, 3, 2, hair) + box(16, 10, 1, 1, hair));
  return (
    '<g class="sprite-face">' +
    box(12, 7, 12, 8, "s") +
    box(14, 15, 8, 1, "s") +
    box(15, 16, 6, 1, "a") +
    pair(
      box(11, 12, 1, 2, "a") +
        (appearance.hairStyle === 5 ? "" : box(11, 8, 2, 4, hair)) +
        box(13, 13, 2, 1, "p"),
    ) +
    box(22, 9, 1, 3, "a") +
    box(17, 14, 2, 1, "a") +
    '<g class="sprite-eyes">' +
    pair(box(14, 11, 1, 2, "var(--iris)")) +
    "</g>" +
    (appearance.faceStyle === 1
      ? box(13, 10, 3, 1, hair) + box(20, 10, 3, 1, hair)
      : appearance.faceStyle === 2
        ? box(15, 12, 1, 2, "a") + box(16, 11, 1, 1, "a")
        : "") +
    miniBeard(id, appearance) +
    top +
    "</g>"
  );
}
function chestBack(p: VisualProfile, tier: number) {
  const cape = p.cape
    ? '<g class="cape-back">' +
      pair(
        tile(7, 18, [
          "......ddmmm",
          ".....ddmmmd",
          "....ddmmmmd",
          "....dmlmmdm",
          "...ddmlmmdm",
          "...dmlmmdmm",
          "..ddmlmmdmm",
          "..dmlmmdmmm",
          ".ddmlmmdmmd",
          ".dmlmmdmlmd",
          "dglmmgdmlgd",
          "dmgmgddmgd.",
          "ggdgd..dd..",
          tier > 1 ? "dd.d......." : "...........",
        ]),
      ) +
      "</g>"
    : "";
  if (!p.coat && p.chest !== "haori") return cape;
  const lining = [
    "....dmmmd",
    "...dmlmmd",
    "..ddmlmmd",
    "..dmlmmdm",
    ".ddmlmmdm",
    ".dmlmmdmm",
    "ddmlmmdmm",
    "dmlmmddmm",
    "dglmmgdmg",
    ".ddggddd.",
  ];
  const rows = p.coat === "floor" ? 10 : p.coat === "calf" ? 8 : p.coat ? 6 : 5;
  return (
    cape +
    `<g class="${p.coat ? "longcoat-back" : "coat-back"}">` +
    pair(tile(9, 23, [...lining.slice(0, rows - 2), ...lining.slice(-2)])) +
    "</g>"
  );
}
function chestFront(p: VisualProfile, tier: number) {
  const collar =
    p.collar ??
    (p.chest === "plate"
      ? "ceremonial"
      : p.chest === "robe"
        ? "high"
        : "classic");
  const sleeves = tile(
    10,
    18,
    [".lll", "lmmm", "mmmd", "mmdd", "llld"],
    "fitted-sleeve",
  );
  const shoulders =
    p.shoulders === "soft"
      ? ""
      : p.shoulders === "asymmetric"
        ? tile(
            9,
            17,
            ["..ggg", ".lllm", "llmmd", "mmmdd", "ggggg"],
            "asymmetric-shoulder",
          ) + box(22, 18, 4, 2, "m")
        : pair(
            tile(
              9,
              17,
              p.shoulders === "layered"
                ? ["..lll", ".llmm", ".mmmd", "lllmd", "mmmdd", "ggggg"]
                : p.shoulders === "pauldron"
                  ? [".gggg", "llmmm", "lmmmd", "mmmdd", "ggggg"]
                  : ["..lll", ".lmmm", ".mmdd"],
              p.shoulders + "-shoulders",
            ),
          );
  const tail =
    p.coat === "floor"
      ? [
          "...dlmmm",
          "..dlmmg.",
          "..dlmmg.",
          ".dlmmg..",
          ".dlmmg..",
          "dlmmg...",
          "dggg....",
          "ddd.....",
        ]
      : p.coat === "calf"
        ? [
            "...dlmmm",
            "..dlmmg.",
            "..dlmmg.",
            ".dlmmg..",
            ".dlmg...",
            "dggg....",
          ]
        : ["...dlmmm", "..dlmmg.", "..dlmg..", ".dggg..."];
  const coat = p.coat
    ? tile(10, 25, tail, "longcoat-front-left") +
      mirror(tile(10, 25, tail, "longcoat-front-right")) +
      pair(box(14, 18, 1, 5, "l", "longcoat-lapel"))
    : "";
  const cuts: Record<ChestCut, string> = {
    plate:
      pair(tile(14, 19, ["llmm", "lmmd", "mmdm", "ddmm", "lllm"])) +
      pair(box(13, 25, 4, 2, "l")),
    tunic: box(14, 24, 8, 3, "m") + box(14, 26, 8, 1, "l"),
    brigandine:
      pair(tile(14, 19, ["lmlm", "mmmm", "mlml", "mmmm", "lmlm"])) +
      box(14, 25, 8, 2, "d"),
    haori:
      tile(
        14,
        18,
        [
          "lg....gl",
          ".lg..gl.",
          "..lggl..",
          "...gl...",
          "..gl....",
          "..g.....",
        ],
        "haori-left",
      ) + pair(box(13, 25, 4, 3, "m") + box(13, 25, 1, 3, "g")),
    coat: pair(box(14, 19, 1, 6, "d") + box(15, 20, 1, 4, "l")),
    robe:
      tile(
        14,
        18,
        [
          "l......g",
          ".l....g.",
          "..l..g..",
          "...gg...",
          "..g..l..",
          ".g....l.",
        ],
        "robe-cross",
      ) +
      box(13, 24, 10, 5, "m") +
      box(13, 28, 10, 1, "g") +
      box(17, 25, 2, 4, "l"),
  };
  return (
    pair(sleeves) +
    box(13, 17, 10, 9, "d") +
    box(14, 17, 8, 7, "m") +
    box(14, 18, 2, 5, "l") +
    cuts[p.chest] +
    '<g transform="translate(2 8) scale(.5)">' +
    tailoring(p, tier) +
    "</g>" +
    coat +
    shoulders +
    '<g transform="translate(2 7) scale(.5)">' +
    shoulder(p, tier) +
    (p.shoulders === "asymmetric"
      ? ""
      : '<g transform="translate(64 0) scale(-1 1)">' +
        shoulder(p, tier) +
        "</g>") +
    "</g>" +
    '<g class="armor-collar">' +
    pair(
      box(13, 17, 5, 1, "d", "collar-panel") +
        (collar === "high"
          ? box(13, 16, 3, 2, "l", "collar-high")
          : collar === "ceremonial"
            ? tile(12, 15, ["g..", "lg.", "mlg"], "collar-ceremonial")
            : ""),
    ) +
    "</g>" +
    box(13, 24, 10, 1, "b", "longcoat-waist") +
    box(17, 24, 2, 1, "g") +
    tile(16, 20, sigils[p.motif], "armor-sigil") +
    (tier ? pair(box(10, 19, 1, 1, "r")) : "") +
    (tier >= 3 ? pair(box(13, 17, 3, 1, "g") + box(14, 23, 2, 1, "g")) : "")
  );
}
function itemArtwork(slot: EquipmentSlot, state: DollEquipmentState) {
  const p = profileFor(state),
    tier = rarityTier[state.rarity];
  let shape: string;
  switch (slot) {
    case "head":
      shape = headFront(p, tier);
      break;
    case "chest":
      shape = chestFront(p, tier);
      break;
    case "hands": {
      const cuffs = [
        [".gggg", ".lmmd", "llmmd", "lmmdd", ".ddd."],
        ["dgggd", "gllmg", ".mmmd", "lmlmd", ".ddmd"],
        [".llld", ".lggd", "lmmdg", "llmd.", ".ddd."],
        ["..gm.", ".gggg", ".lmmd", "lmmd.", ".dda."],
      ];
      shape = pair(
        tile(9, 22, cuffs[p.variant % 4], "glove") +
          box(10 + (p.variant % 3), 23, 1, 1, tier > 1 ? "r" : "l"),
      );
      break;
    }
    case "feet": {
      const boots = [
        [".ggggg", ".lmmm.", ".lmmd.", ".lmmm.", "llmmm.", "ddddd."],
        ["..llm.", ".llmd.", ".lggd.", ".lmmd.", "glmmm.", "ddddd."],
        [".lmmg.", "llmgd.", ".lgmd.", ".lmmd.", "llmmd.", "ggddd."],
        [".l..g.", ".llgd.", ".mmmd.", ".gggg.", "lmmmd.", "ddddd."],
      ];
      const boot =
        tile(12, 28, boots[p.variant % 4], "boot") +
        box(14, 29 + (p.variant % 3), 2, 1, tier > 1 ? "g" : "l");
      shape =
        '<g class="front-leg">' +
        boot +
        '</g><g class="back-leg">' +
        mirror(boot) +
        "</g>";
      break;
    }
    default:
      return "";
  }
  if (slot === "hands" || slot === "feet") {
    const foot = slot === "feet";
    const detail = `<g transform="translate(${foot ? 3 : 2} ${foot ? 4 : 8}) scale(.5)">${bracer(p, tier, foot)}</g>`;
    shape += pair(detail);
  }
  return shape + engraving(slot, state);
}
function slotGroup(slot: EquipmentSlot, slots: DollSlots) {
  const state = slots[slot];
  if (!state) return "";

  return dressed(slot, state, itemArtwork(slot, state));
}
export function sprite(
  id: HeroClass,
  slots: DollSlots,
  appearance: HeroAppearance = { hairStyle: 0, faceStyle: 0 },
  marks: readonly string[] = [],
) {
  const chest = slots.chest;
  const cover =
    slots.head &&
    ["helmet", "hood", "mask", "hat"].includes(profileFor(slots.head).head);
  const [dark, main, light, gold] = looks[id];
  const upper =
    box(13, 17, 10, 9, main) +
    box(15, 17, 6, 1, "s") +
    box(13, 24, 10, 1, dark) +
    box(17, 24, 2, 1, gold) +
    pair(
      box(10, 18, 4, 5, main) +
        box(10, 18, 3, 1, light) +
        box(10, 22, 3, 2, "a") +
        box(10, 23, 3, 3, "s") +
        box(13, 23, 1, 2, "a"),
    );
  const foot =
    box(13, 26, 4, 7, "t") + box(13, 31, 4, 3, "k") + box(12, 32, 1, 2, "k");
  const feet =
    '<g class="front-leg">' +
    foot +
    '</g><g class="back-leg">' +
    mirror(foot) +
    "</g>";
  const part = (slot: EquipmentSlot) => slotGroup(slot, slots);
  const { behind, over } = stowed(id, slots, "front");
  const mini = (value: string) =>
    value ? '<g transform="translate(5.2 9) scale(.4)">' + value + "</g>" : "";
  return `<svg class="character-illustration hair-style-${appearance.hairStyle} face-style-${appearance.faceStyle}${slots.chest ? " has-chest" : ""}${slots.hands ? " has-hands" : ""}" viewBox="0 0 36 36" shape-rendering="crispEdges" role="img" aria-label="Персонаж и надетое снаряжение" style="${baseStyle(id, appearance)}">
 ${box(10, 33, 16, 2, "#22253b38")}
 ${mini(behind)} ${chest ? `<g style="${itemStyle(chest)}">${chestBack(profileFor(chest), rarityTier[chest.rarity])}</g>` : ""}
 <g class="sprite-legs">${feet}${part("feet")}</g>
 <g class="sprite-upper">${upper}${part("chest")}${part("hands")}${face(id, appearance, Boolean(cover))}${marks.includes("scar-brow") ? tile(13, 9, ["..u", ".u.", "u.."], "brow-mark") : ""}${part("head")}
 </g>${mini(over)}</svg>`;
}
export function renderCharacterIllustration(
  container: HTMLElement,
  id: HeroClass,
  slots: DollSlots,
  appearance?: HeroAppearance,
) {
  container.dataset.class = id;
  container.innerHTML = sprite(id, slots, appearance);
}
const iconFrames = {
  head: "6 -1 24 21",
  chest: "6 13 24 19",
  hands: "7 20 22 9",
  feet: "10 26 16 10",
};
export function equipmentIconMarkup(
  slot: EquipmentSlot,
  classId: HeroClass,
  state?: DollEquipmentState,
) {
  const id = state?.visualClassId ?? classId;
  const item = state ?? {
    name: "",
    templateId: slot,
    rarity: "common",
    rarityColor: "#96a4a8",
  };
  if (slot === "weapon" || slot === "offhand") {
    const { art, frame } = carried(slot, id, item);
    return `<svg class="equipment-illustration" viewBox="${frame.join(" ")}" shape-rendering="crispEdges" aria-hidden="true" style="${itemStyle(item)}">${art}</svg>`;
  }
  const back =
    slot === "chest"
      ? chestBack(profileFor(item), rarityTier[item.rarity])
      : "";
  const frame =
    slot === "chest" && profileFor(item).coat === "floor"
      ? "6 13 24 21"
      : iconFrames[slot];
  return `<svg class="equipment-illustration" viewBox="${frame}" shape-rendering="crispEdges" aria-hidden="true" style="${itemStyle(item)}">${back}${itemArtwork(slot, item)}</svg>`;
}
export function createEquipmentIcon(
  slot: EquipmentSlot,
  classId: HeroClass,
  className = "equipment-art",
  state?: DollEquipmentState,
): HTMLSpanElement {
  const icon = document.createElement("span");
  icon.className = className;
  icon.dataset.slot = slot;
  icon.innerHTML = equipmentIconMarkup(slot, classId, state);
  return icon;
}
