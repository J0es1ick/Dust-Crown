import type { VisitorAction } from "./useProjection";
import type {
  HeroAppearance,
  HeroClass,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  dressed,
  engraving,
  profileFor,
  rarityTier,
  type DollSlots,
} from "../../artwork/CharacterIllustration";
import { box, sigils, tile } from "../../artwork/Pixels";
import { headTrim } from "../../artwork/Tailoring";

function quarterHair(style: HeroAppearance["hairStyle"]) {
  if (style === 5) return "";
  const crown = [
    [
      "..........HHHH....",
      "......HHHHHGHHH...",
      "...HHHGGGGGHHHHH..",
      ".HHGGGHHHHHHHGGHH.",
      "HHHHHHHHHHHHHHHHH.",
      ".HHHH..HHH...HHHHH",
      "..HH....HH....HHHH",
      "..H...........HHHH",
      "..............HHHH",
    ],
    [
      "...HH...HHHHH.....",
      "..HHHHHHHHHHHHHH..",
      ".HHGGGGGHHHHHHHHH.",
      "HHHHHHHHHGGGHHHHH.",
      ".HHGGHHHHHHHHHHHHH",
      "..HHHHH......HHHHH",
      "..HHH.........HHHH",
      "..HH..........HHHH",
      "..H...........HHHH",
    ],
    [
      "......HHHHHHH.....",
      "....HHGGGGGHHHH...",
      "..HHGGHHHHHHHHHH..",
      ".HHGHHHHHHHHGGHHH.",
      ".HGHHHH...HHHHHHH.",
      ".HHHH.......HHHHHH",
      ".HHH.........HHHHH",
      ".HH..........HHHHH",
      ".HH...........HHHH",
    ],
    [
      "..........HHHHH...",
      ".........HGGGHHH..",
      ".........HHHHHHH..",
      ".....HHHHHHHHHH...",
      "...HHGGGHHHHHHHH..",
      "..HGGHHHHHHHHGHHH.",
      "..HHH........HHGHH",
      "..HH..........HHHH",
      "..H...........HHHH",
    ],
    [
      "......HH.HHHH.....",
      "...HHHHHHHHHHHH...",
      "..HHGGHHHHHGHHHHH.",
      "HHGGHHHHGGHHHHGHH.",
      ".HHHHHHHHHHHHHHHHH",
      ".HHH...HHH...HHHHH",
      "..HH...HHH..HHHHHH",
      "..H.....HH....HHHH",
      "..............HHHH",
    ],
  ][style];
  const temple =
    style === 2
      ? [
          "HHHGHH.",
          "HH.HGH.",
          "H..HGH.",
          "H..HHGH",
          "...HHGH",
          "..HHHGH",
          "..HHGHH",
          "..HHGHH",
          ".HHHH.H",
          ".HHH..H",
          ".H.H...",
        ]
      : ["HHHHH", "HH..H", "H...H", "....H", "...HH", "..HH."];
  return tile(22, 2, crown) + tile(35, 10, temple);
}

function quarterBeard(style: number) {
  const shape = [
    ["..HH.HH......", ".HHHHHHHH....", "H.......HH..."],
    [
      "..HH.HH....HH",
      "HHHHHHHH..HHH",
      "HH....HHHHHH.",
      ".HHHHHHHHHH..",
      "..HHHHHHH....",
      "....HHH......",
    ],
    [
      "..HHHHH......",
      ".HH...HH.....",
      ".HH....H.....",
      "..HHHHHH.....",
      "...HGGH......",
      "....HH.......",
    ],
    [
      "...HHH.....HH",
      ".HHHHHHH..HHH",
      "HH...HHHHHHH.",
      ".HHHHHHHHHH..",
      ".HHGHHHHGH...",
      "..HHGHHGH....",
      "...HHHHH.....",
      "....HHH......",
    ],
  ][style - 1];
  return tile(24, 14, shape, "quarter-beard");
}

function hair(style: HeroAppearance["hairStyle"], side: boolean) {
  if (style === 5) return "";
  if (!side) return quarterHair(style);
  const top = [
    [
      "..........HHH...",
      ".....HHHHHHHHH..",
      "..HHHGGGGGHHHHH.",
      "HHGGGHHHHHHHHHHH",
      ".HHHHHHHHHHHHHHH",
    ],
    [
      "..HHH...HHH.....",
      ".HHHHHHHHHHHHHH.",
      "HHHGGGGHHHHHHHHH",
      ".HHHHHHHHGGHHHH.",
      ".HHGGHHHHHHHHHHH",
    ],
    [
      ".....HHHHHH.....",
      "...HHGGGGHHHH...",
      ".HHGGHHHHHHHHHH.",
      ".HGGHHHHHHHHHHH.",
      "HHGHHHHHHHHHHHHH",
    ],
    [
      "..........HHHHH.",
      ".........HGGHHHH",
      ".....HHHHHHHHHHH",
      "...HHGGGHHHHHHH.",
      ".HHGGHHHHHHHHHHH",
    ],
    [
      ".....HH..HHHH...",
      "..HHHHHHHHHHHHH.",
      ".HHGGHHGGGHHHHHH",
      "HHGHHHHHHHHHGGHH",
      "HHHHHHHHHHHHHHHH",
    ],
  ][style];
  const fringe = [
    [".HHHH..HHHH.HHHH", "..HH....HH..HHHH", "..H......H...HHH"],
    ["..HHHHH....HHHHH", "..HH.......HHHHH", "..H.........HHHH"],
    ["HHHH.......HHHHH", "HH..........HHHH", "H...........HHHH"],
    [".HH.........HHHH", ".H...........HHH", ".............HHH"],
    [".HHH..HHHH.HHHHH", "..H....HH...HHHH", ".......H.....HHH"],
  ][style];
  return (
    tile(23, 2, [...top, ...fringe]) +
    tile(31, 7, [
      "..HHHHHH",
      ".HHHHHHH",
      "HHHHHGHH",
      "HHHHHHHH",
      "H..HHHHH",
      "H...HHHH",
      "....HHHH",
      "....HHH.",
      "...HHHH.",
      "....HH..",
    ]) +
    (style === 2
      ? tile(34, 9, [
          "HHHHH",
          "HHGHH",
          "HHGHH",
          "HHGHH",
          "HHGHH",
          "HHGHH",
          "HHGHH",
          "HHHGH",
          "HHHHH",
          "HHHHH",
          "HH.HH",
          "H..H.",
        ])
      : "")
  );
}
function beard(style: number, side: boolean) {
  if (!style) return "";
  if (!side) return quarterBeard(style);
  const chin = [
    ".HHHHHHH.",
    "..HGGHH..",
    "..HHHH...",
    "...HHH...",
    "...HH....",
  ];
  const lip = ["HHHH.....", "...HH....", "....H...."];
  const jaw = ["...HH..HH", "HHHHHHHH.", ".HHHHHH.."];
  return tile(
    24,
    14,
    style === 1
      ? lip
      : style === 3
        ? [...lip, ...chin.slice(0, 3)]
        : [...jaw, ...chin.slice(0, style === 4 ? 5 : 2)],
  );
}

function helm(item: NonNullable<DollSlots["head"]>, side: boolean) {
  const profile = profileFor(item),
    type = profile.head,
    tier = rarityTier[item.rarity];
  const closed = type === "helmet" || type === "mask";
  const covered = closed || type === "hat" || type === "hood";
  let gear = covered
    ? tile(
        22,
        2,
        side
          ? [
              ".......dddddd....",
              ".....ddlllllmdd..",
              "...ddlllgmlmmmd..",
              "..dllmmmgmmmmmmdd",
              ".dllmmmgmmmmmmmmd",
              ".dlmmmgmmmmmmdmmd",
              ".dmmmggmmmmmmdmmd",
              "dgggggggggggggggd",
              "ddddddddddmdmmmmd",
              ".........dgdmmdmd",
              ".........dgdmmddd",
              ".........dgdmmmmd",
              ".........dmdmmmmd",
              ".........dmdmmmd.",
              "..........dggggd.",
              "...........dddd..",
            ]
          : [
              "......dddddd.....",
              "....ddllgllmdd...",
              "..dllmlgmmllmmdd.",
              ".dllmmmgmmmmmmmd.",
              "dllmmmgmmmmmmlmmd",
              "dlmmmdgdmmmmmmlmd",
              "dmmmdgggdmmmmmmmd",
              "dgggggggggggggggd",
              "ddddddddddddddmmd",
              "............dgmd.",
              "............dgmd.",
              "............dgmd.",
              "............dgmd.",
              "............dmd..",
              "............ddd..",
            ],
      )
    : tile(22, 7, [
        ".ddddddddddddddd.",
        "dgllllmgllmmmmmgd",
        "dgggmmmmmmddggggd",
        ".ddddddddddddddd.",
      ]);
  if (type === "hat")
    gear += tile(18, 9, [
      "...ggggggggggggggggggg...",
      "ddllllllllllllllllmmmmddd",
      ".dddddddddddddddddddddd..",
    ]);
  if (type === "hood")
    gear += tile(side ? 31 : 34, 10, [
      "dmlmmmd",
      "dlmmmdd",
      "dlmmmmd",
      "dlmmmd.",
      "dlmmmd.",
      "dlmmmmd",
      "dlmmmmmdd",
      "dlmmmmmmmd",
      "dggggggggd",
    ]);
  if (type === "helmet") {
    gear += tile(side ? 23 : 26, 9, ["dld", "dld", "dld", "dgd", ".d."]);
    gear += tile(side ? 30 : 34, 10, ["dlmd", "dlmd", "dgmd", "dmd.", "dd.."]);
    if (profile.variant % 2)
      gear += tile(28, 1, ["...gggggg", ".ggllmm..", "gggmmm...", "gdd......"]);
  }
  if (type === "mask")
    gear += tile(
      23,
      13,
      side
        ? ["dgggggggd", "dlmmmdmd.", ".dlmdmd..", ".dggggd..", "..dddd..."]
        : [
            "dgggggggggggd",
            "dlmlgllmdmmd.",
            ".dmdgmdmdmd..",
            ".dgmlglmgd...",
            "..dgggggd....",
          ],
    );
  if (type === "goggles")
    gear += tile(
      23,
      10,
      side
        ? [".ggggg", "dwlldg", "dmmmdg", ".ggggg"]
        : ["gggg.ggggg", "dwldgdwlld", "dmmd.dmmmd", "gggg.ggggg"],
    );
  gear += tile(side ? 31 : 25, 8, sigils[profile.motif]);
  if (tier >= 2) gear += tile(side ? 29 : 25, 5, [".gg.", "grrg", ".gg."]);
  if (tier >= 3 && covered)
    gear += tile(29, 0, ["....ggggg", "..ggllmm.", "gglllmd..", "gggddd..."]);
  gear +=
    '<g transform="translate(12 1)">' +
    headTrim(profile, tier, side ? "side" : "diagonal") +
    "</g>";
  return dressed(
    "head",
    item,
    gear + engraving("head", item, side ? 12 : 8, 0),
  );
}

export function turnedHead(
  id: HeroClass,
  slots: DollSlots,
  a: HeroAppearance,
  marks: readonly string[],
  side: boolean,
  right: boolean,
  mood?: VisitorAction,
) {
  const helmet = slots.head;
  const type = helmet && profileFor(helmet).head;
  const covered = type && ["helmet", "mask", "hood", "hat"].includes(type);
  const skin = side
    ? tile(23, 5, [
        "......uuuuuu....",
        "....uassssssau..",
        "...uavvvvvsssau.",
        "..usvvvvvvsssaau",
        "..usvvvvvvsssaau",
        "..usvvvvvvsssaau",
        "..uHHHsvssaaasau",
        "..assssvsauusaau",
        ".asssssssauassau",
        "uasssvvssasauau.",
        "..ussssssaaauu..",
        "..uuusssaauau...",
        "..ussasaauuau...",
        "...uaaaauuauu...",
      ])
    : tile(23, 5, [
        "....uuuuuuuu...",
        "..uasssssssauu.",
        ".uassvvvvvsssaau",
        ".ussvvvvvvvssaau",
        "uasvvvvvvvvssauu",
        "uasvvvvvvvvssauu",
        "uHHHsvvHHHsssaau",
        "uasssvvvvvsssasu",
        "uasssvvvvvssauau",
        "uassavvssssssau.",
        "uasssssssssaaau.",
        ".uassuusssaauu..",
        "..uassssaaau....",
        "...uaaaaauu.....",
      ]);
  const eye = (x: number) =>
    box(x, 12, 2, 2, "var(--iris)") + box(x, 12, 1, 1, "e");
  const eyes =
    '<g class="sprite-eyes">' + (side ? eye(26) : eye(24) + eye(30)) + "</g>";
  const scar =
    marks.includes("scar-brow") && (!side || right)
      ? tile(
          side ? 26 : right ? 30 : 24,
          9,
          ["..u", ".up", "u..", "...", "u.."],
          "brow-mark",
        )
      : "";
  const expression =
    a.faceStyle === 1
      ? box(side ? 27 : 29, 11, 2, 1, "H")
      : a.faceStyle === 2 && (!side || !right)
        ? tile(side ? 26 : right ? 24 : 31, 12, ["..u", ".u.", "u.."])
        : "";
  return (
    '<g class="fighter-head"><g class="sprite-face">' +
    skin +
    eyes +
    expression +
    scar +
    (covered ? "" : hair(a.hairStyle, side)) +
    beard(a.beardStyle ?? (id === "Gunsmith" ? 2 : 0), side) +
    (side || !mood || mood === "practice" ? "" : expressionArt(mood)) +
    "</g>" +
    (helmet ? helm(helmet, side) : "") +
    "</g>"
  );
}

// Draw over hair and beard but under the helmet, in the turned head's pixel grid.
function expressionArt(mood: Exclude<VisitorAction, "practice">) {
  if (mood === "talk")
    return (
      '<g class="speaking-lips" opacity="0">' +
      tile(27, 15, [".uuu.", "unnnu", ".upu."]) +
      "</g>"
    );
  const laugh = mood === "laugh";
  return (
    '<g class="guest-expression">' +
    (laugh
      ? tile(24, 11, [
          "sssvvsss",
          ".nnsvvnnn",
          "nssnvsasn",
          "ppssvsspp",
          ".unccccnu",
          "..unnnnu.",
          "...uppu..",
        ])
      : tile(24, 10, [
          "nssvvsssn",
          "nnsavvann",
          "cnnsvnncn",
          "snsavssns",
          "ssasvssas",
          "..unnnnu.",
          ".uncccnu.",
        ])) +
    "</g>"
  );
}
