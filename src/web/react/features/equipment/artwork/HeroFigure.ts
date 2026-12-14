import type {
  EquipmentSlot,
  HeroAppearance,
  HeroClass,
} from "../../../../../gameplay/core/WorldTypes";
import {
  baseStyle,
  box,
  classOutfit,
  dressed,
  engraving,
  headFront,
  itemStyle,
  looks,
  profileFor,
  placeGear,
  rarityTier,
  sigils,
  tile,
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
function legs() {
  return both(
    tile(18, 37, [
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
      ]),
  );
}
function boots(p: VisualProfile, tier: number) {
  const greave = p.chest === "plate" || p.chest === "brigandine";
  return both(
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
      box(17, 64, 3, 1, "w"),
  );
}
function undercoat() {
  return (
    both(
      tile(15, 18, [
        "............aaaaa",
        "..........dddaaaa",
        "......ddddllmdddd",
        "....ddlllmmmllmmm",
        "...dllmmmmmmlmmmm",
        "..dllmmmmmmmmmmmm",
        "..dmmmmmmmmmmmmmm",
        "..dmmmdmmmmmmmmmm",
        "..dmmd.dmmmmmmmmm",
        "..dmmd.dmmmmmmmmm",
        ".uaaaaudmmmmmmmmm",
        ".avvvau.dmmmmmmmm",
        ".asssau.dmmmmmmmm",
        "uasssau.dmmmmmmmm",
        "uasvaau.dmmmmmmmm",
        "uasvau..dmmmmmmmm",
        "uasvau..dmmmmmmmm",
        ".uaau...ddddddddd",
        ".uaau...dhhhhhhhg",
        "..uau...dbbbbbbbg",
        "........ddddddddd",
      ]),
    ) +
    both(
      tile(15, 36, [
        ".uaaaau",
        "uavvssu",
        "uassssu",
        "uasssuu",
        ".uaauu.",
        "..uuu..",
      ]),
    )
  );
}
function gauntlets(p: VisualProfile, tier: number) {
  const inlay = tier > 1 ? "r" : "l";
  return both(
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
      box(16, 38, 1, 1, "g"),
  );
}
function tails(p: VisualProfile, tier: number) {
  const long =
    p.outerwear === "longcoat" || p.chest === "coat" || p.chest === "robe";
  const cape = p.outerwear === "cape";
  if (!long && !cape && p.chest !== "haori") return "";
  const rows = long || cape ? 23 : 12;
  const hem = tile(
    11,
    38,
    Array.from({ length: rows }, (_, i) => {
      const offset = Math.floor((i + 1) / (cape ? 2.1 : 2.6));
      const width =
        10 +
        offset -
        (long
          ? Math.floor(i * 0.38)
          : p.chest === "haori"
            ? Math.floor(i * 0.7)
            : 0);
      const cloth = i === rows - 2 ? "g" : "m";
      return (
        ".".repeat(11 - offset) +
        "d" +
        cloth +
        "ll" +
        cloth.repeat(width - 6) +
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
  const rows = long ? 18 : p.chest === "haori" ? 10 : plate ? 7 : 8;
  const side = tile(
    15,
    38,
    Array.from({ length: rows }, (_, i) => {
      const width = 10 - Math.floor(i / 3);
      const trim = i === rows - 2 || (plate && i % 3 === 2);
      const cloth = trim ? "l" : "m";
      const strip = Array<string>(width).fill(cloth);
      strip[0] = strip[width - 1] = "d";
      strip[width - 2] = plate ? "l" : "g";
      if (i % 6 < 4) strip[2] = "l";
      if (tier >= 2 && i === rows - 3) strip.fill("g", 2, width - 2);
      return ".".repeat(7 - Math.floor(i / 2.5)) + strip.join("");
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
  const shoulder = tile(
    15,
    19,
    [
      ".......ddddd",
      ".....ddllllm",
      "...ddllllmmm",
      "..dlwwwllmmm",
      ".dlllmmlmmdd",
      ".dlmmmmdmd..",
      "dlmmmdgdd...",
      "dmmmdgd.....",
      "ddggdd......",
      "..dd........",
    ],
    "shoulder",
  );
  const sleeves = tile(15, 21, [
    "......dddd",
    "...ddllllm",
    "..dllmmmmm",
    "..dlmmmmmd",
    "..dlmmmdmd",
    ".dlmmmd.dm",
    ".dmmmd..dm",
    ".dlmmmd..d",
    "dlmmmmd..d",
    "dlmmmd...d",
    "dmmmd....d",
    "dlgmd....d",
    "ddgmd....d",
    ".ddd.....d",
  ]);
  const body = tile(21, 19, [
    ".....dddddd",
    "..dddlmmmmg",
    ".dlllmmlmmm",
    "dllmmmmmlmm",
    "dmmmmmmmlmm",
    "dmlmmmmmmmm",
    "dmlmmmmmlll",
    "dmmllllmmlm",
    ".dmmlmmmdmm",
    ".dmmmmmddmm",
    ".ddlmmmdmmm",
    "..dlmmdmmmm",
    "..dmmmdmmmm",
    "..dmmmdmmmm",
    "..dlmmddmmm",
    "..dmmmmdmmm",
    "..dmmmmdmmm",
    ".dddddddddd",
    ".dhhhhhhhgg",
    ".dbbbbbbbgg",
    ".dddddddddd",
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
  const mail = tile(22, 22, [
    ".llllmmmmd",
    "llwwlllmmm",
    "llllmmmmmm",
    "mlmmmmmmmd",
    "dmmmmmdddl",
    ".dddddlllm",
    ".llmmmmmmd",
    "..dddddlll",
    "..lmmmmmmm",
    "..dddddlll",
    "..lmmmmmmm",
    "..dddddlll",
    "..lmmmmmmm",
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
  const shoulders =
    p.shoulders === "soft"
      ? both(box(18, 23, 4, 1, "l") + box(17, 26, 4, 1, "g"))
      : p.shoulders === "asymmetric"
        ? shoulder
        : both(
            shoulder +
              (p.shoulders === "layered"
                ? tile(15, 26, [".llllmd", "lmmmdg.", "ddggd.."])
                : p.shoulders === "pauldron"
                  ? box(17, 21, 4, 1, "g")
                  : ""),
          );
  return (
    both(sleeves + body) +
    suit +
    both(collar) +
    shoulders +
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
function accessory(
  id: HeroClass,
  p: VisualProfile,
  secondary: boolean,
  tier: number,
) {
  const bright = tier > 1 ? "r" : "g";
  if (secondary) {
    if (id === "Knight")
      return (
        tile(
          39,
          30,
          [
            ".......gg......",
            "....gggllggg...",
            "..ggllwwllllgg.",
            ".glwllmmmmmmmlg",
            "glwllmmmmdmmmdg",
            "glllmmmdmdmmmdg",
            "glmmmdmmmmmmmdg",
            "glmmmdmmmmmmmdg",
            "glmmmdmmmmmmmdg",
            "glmmmdmmmmmmmdg",
            ".glmmmdmmmmmdg.",
            ".gllmmmdmmmdgg.",
            "..gllmmmmmddg..",
            "...gglmmmdgg...",
            ".....ggddg.....",
            ".......gg......",
          ],
          "shield",
        ) + tile(45, 36, sigils[p.motif])
      );
    if (id === "Wizard")
      return tile(
        42,
        29,
        [
          "...rrr...",
          ".rrwwwrr.",
          "rrwwllmmr",
          "rwlllmmmd",
          "rlllmmmmd",
          "rllmmmmmd",
          ".rmmddmd.",
          "..rdddd..",
          "...rrr...",
        ],
        "orb",
      );
    if (id === "Archer")
      return tile(
        40,
        13,
        [
          "..g..gg..g",
          ".lg.lgl.lg",
          ".l..l...l.",
          ".l..l..l..",
          "ggggggggg.",
          "lmmlmmmd..",
          "lmmlmmmd..",
          "lddddmd...",
          "lmmlmmd...",
          "lmmmmd....",
          "lmmmmd....",
          "lmmmd.....",
          "lmmmd.....",
          "lggd......",
        ],
        "quiver",
      );
    if (id === "Monk")
      return tile(42, 39, [
        "g..gg.g",
        "g.....g",
        ".g...g.",
        "..g.g..",
        "...g...",
        "...r...",
        "...g...",
      ]);
  }
  let art = "";
  if (id === "Archer") {
    art =
      tile(
        8,
        22,
        Array.from(
          { length: 33 },
          (_, i) =>
            ".".repeat(Math.round(Math.pow((i - 16) / 16, 2) * 9)) +
            (i % 12 < 2 ? "gm" : "lm"),
        ),
      ) +
      box(17, 23, 1, 31, "w") +
      box(8, 36, 2, 6, "g");
  } else if (id === "Wizard" || id === "Monk") {
    art =
      box(13, 16, 2, 46, "b") +
      box(13, 17, 1, 44, "h") +
      box(12, 58, 4, 4, "g") +
      box(12, 59, 4, 1, "d") +
      box(12, 21, 4, 3, "g") +
      (id === "Wizard"
        ? tile(
            8,
            11,
            [
              ".....rr.....",
              "....rwwr....",
              "...rwllmr...",
              "..grllmmrg..",
              ".gl.rmmr.lg.",
              ".gl..rr..lg.",
              "..gl....lg..",
              "...gl..lg...",
              "....gggg....",
              ".....gg.....",
            ],
            "staff",
          )
        : box(12, 15, 4, 5, "g") +
          box(12, 18, 4, 1, "d") +
          box(13, 15, 1, 3, "w"));
  } else if (id === "Gunsmith") {
    art = tile(
      6,
      34,
      [
        ".ggggglllggg...",
        "dlllmllllllld..",
        "mmmmmmmmmmdmd..",
        ".dddddddggddd..",
        "..........mmmd.",
        "...........mmd.",
        "...........ddd.",
      ],
      "sidearm",
    );
  } else {
    art =
      tile(11, 10, ["..w..", ".wwl.", "wwlld"], "blade-ridge") +
      box(11, 13, 5, 21, "d") +
      box(11, 13, 4, 21, "l") +
      box(11, 13, 1, 21, "w") +
      box(13, 16, 1, 17, tier > 1 ? "g" : "m") +
      tile(8, 33, [
        "g...ggg...g",
        "gggglllgggg",
        ".gllgwgllg.",
        "....dgd....",
        "....dmd....",
        "....dmd....",
        "....dmd....",
        "....dmd....",
        "....ggg....",
        ".....g.....",
      ]) +
      box(13, 35, 1, 1, bright);
  }
  return secondary ? reflect(art) : art;
}
export function heroFigure(
  id: HeroClass,
  slots: DollSlots,
  appearance: HeroAppearance,
) {
  const [dark, main, light, gold] = looks[id];
  const chest = slots.chest;
  const item = (slot: EquipmentSlot) => {
    const state = slots[slot];
    if (!state) return "";
    const p = profileFor(state),
      tier = rarityTier[state.rarity],
      owner = state.visualClassId ?? id;
    let art = "";
    switch (slot) {
      case "head":
        art = move(headFront(p, tier), 14, 1);
        break;
      case "chest":
        art = skirts(p, tier) + jacket(p, tier);
        break;
      case "hands":
        art = gauntlets(p, tier);
        break;
      case "feet":
        art = boots(p, tier);
        break;
      default:
        art = accessory(owner, p, slot === "offhand", tier);
    }
    const [dx, dy] = {
      head: [14, 1],
      chest: [14, 5],
      hands: [6, 10],
      feet: [7, 23],
      weapon: [5, 9],
      offhand: [20, 13],
    }[slot];
    const mark = engraving(slot, state, dx, dy);
    return placeGear(slot, owner, dressed(slot, state, art + mark), "full");
  };
  const covered =
    slots.head &&
    ["helmet", "hood", "mask", "hat"].includes(profileFor(slots.head).head);
  const rear = (slots.offhand?.visualClassId ?? id) === "Archer";
  const cloak = chest
    ? '<g style="' +
      itemStyle(chest) +
      '">' +
      tails(profileFor(chest), rarityTier[chest.rarity]) +
      "</g>"
    : "";
  return (
    '<svg class="character-illustration hero-figure" viewBox="0 0 64 70" role="img" aria-label="Герой в выбранном снаряжении" shape-rendering="crispEdges" style="' +
    baseStyle(id, appearance) +
    ";--item-dark:" +
    dark +
    ";--item-primary:" +
    main +
    ";--item-secondary:" +
    light +
    ";--item-accent:" +
    gold +
    '">' +
    box(12, 66, 40, 2, "#29233440") +
    box(16, 65, 32, 1, "#29233430") +
    cloak +
    '<g class="sprite-legs">' +
    legs() +
    item("feet") +
    "</g>" +
    '<g class="sprite-upper">' +
    (rear ? item("offhand") : "") +
    undercoat() +
    item("chest") +
    item("hands") +
    head(id, appearance, Boolean(covered)) +
    item("head") +
    '<g class="sprite-held">' +
    item("weapon") +
    (rear ? "" : item("offhand")) +
    "</g></g></svg>"
  );
}
export function classFigure(
  id: HeroClass,
  hair?: HeroAppearance["hairStyle"],
  custom?: HeroAppearance,
) {
  const { slots, appearance } = classOutfit(id, hair);
  return heroFigure(id, slots, custom ?? appearance);
}
