import type { HeroClass } from "../../../../../../gameplay/core/WorldTypes";
import {
  carried,
  dressed,
  engraving,
  itemStyle,
  profileFor,
  rarityTier,
  type stowed,
  type DollSlots,
} from "../../artwork/CharacterIllustration";
import { coatLength } from "../../artwork/HeroFigure";
import { box, sigils, tile } from "../../artwork/Pixels";
import { bracer, shoulder } from "../../artwork/Tailoring";

const shift = (x: number, y: number, art: string) =>
  '<g transform="translate(' + x + " " + y + ')">' + art + "</g>";
export function doublet({ chest }: DollSlots, side: boolean) {
  const base = side
    ? tile(22, 16, [
        ".......uuuuuu....",
        "......uaaaaauu...",
        ".....ddaaaauudd..",
        "....dlllldddllmd.",
        "...dllmmllllmmmd.",
        "..dlmmmmmmmmmmmmd",
        ".dllmmmmmmmmmmmmd",
        ".dllmmmmmmdmmmmmd",
        "dlmmmmmmmmdmmmmmd",
        "dlmmmmmmmdmmmmmd.",
        "dlmmmmmmdmmmmmmd.",
        "dllllmmdmmmmmmmd.",
        ".dmmmmmmmmmmmmd..",
        ".dmmmmmmmmmmdmd..",
        "..dlmmmmmmmmmd...",
        "..dlmmmmmmmmmd...",
        "..dlmmmmmmdmmd...",
        "..dmmmmmmmmmmmd..",
        "..dmmmmmmmmmmmd..",
        "..ddddddddddddd..",
        "..dghhhhhhhhhhd..",
        "..dgbbbbbbbbbbd..",
        "..ddddddddddddd..",
      ])
    : tile(18, 16, [
        "..........uuuuuu........",
        ".........uaaaaauu.......",
        ".......dddaaaaauudd.....",
        ".....ddmllddddllmmldd...",
        "...ddlmlllllllmmlmmmmd..",
        "..dllmmmmmmmmmmmmmmmmd..",
        "..dllllmmmmmmllllmmmmmd.",
        ".dlllmmmmmlmmmllmmmmmmd.",
        ".dllllmmmmmmmmmmmmmmmmd.",
        ".dlmmmmdmmmmmmmmmmmmmd..",
        ".dlmmmmdmmmmmmmmmmddmd..",
        ".dmmmmmdmmmmmmmdddmmmd..",
        "..dmmmdmddmmdddmmmmmd...",
        "..ddmmmmmmddmmmmmmmmd...",
        "...dlmmmmmmmmmmmmmmmd...",
        "...dlmmmmmmmmmmmdmmd....",
        "....dlmmmmmmmmmmmmmd....",
        "....dlmmmmmmmmmmdmmd....",
        "....dmmmmmmmmmmmmmmd....",
        "....dddddddddddddddd....",
        "....dhhgghhhhhhhhhhd....",
        "....dbbggbbbbbbbbbbd....",
        "....dddddddddddddddd....",
      ]);
  if (!chest) return base;
  const p = profileFor(chest),
    tier = rarityTier[chest.rarity];
  const layered = p.chest === "brigandine" || p.chest === "plate";
  const seam = side ? 23 : 25;
  const trim = side
    ? tile(22, 17, [
        "...........dggggd",
        ".....ddddggllllld",
        "....ggggllllmmmmd",
        "...ggmmmmlmmmmmd.",
        "..ggmmmdmmmd.....",
        ".ggmmmdgmd.......",
        "dgmmmdgmd........",
        "dgmmmdgmd........",
        "dgmmmdgmd........",
        "dgmmmgdd.........",
        "dgddgdd..........",
        "dgggdd...........",
      ])
    : tile(19, 17, [
        "...............dggggd.",
        "....d..........glmlmd.",
        "...dgd.......gglmmmd..",
        "..dlggd....ggllmmmd...",
        ".dlmmggd.ggllmmmmd....",
        "dllmmmdgglmmmmmmd.....",
        "dlmmmmdgdmmmmmmmd.....",
        "dmmmmmgggmmmmmmd......",
        "dmmmmdgmgdmmmmmd......",
        "dmmmdgmdmgdmmmd.......",
        "dmmggmd.dmggmd........",
        ".ggllmd.dmmgg........",
        "..ddgmd.dmlld.........",
        "...dgmd.dmllgg........",
        "....dgd.dglld.........",
      ]);
  let art =
    base +
    trim +
    box(seam + 1, 28, 1, 7, "g") +
    tile(seam, 35, ["dgggd", "gmlmg", "gdddg", "dgggd"]);
  if (layered)
    art += tile(side ? 26 : 29, 29, [
      ".ddddd..",
      "glllllgg",
      "dmmmmmmg",
      "dddddddd",
      "llllllgg",
      "mmmmmmd.",
    ]);
  const high = p.collar === "high" || p.coat;
  if (high || p.collar === "ceremonial") {
    const collar = side
      ? tile(32, 15, [
          "....dddd.",
          "...dglmd.",
          "..dglmd..",
          ".dglmd...",
          "dglmd....",
          "dmmd.....",
          "ddd......",
        ])
      : tile(31, 15, [
          "......dddd.",
          ".....dglmd.",
          "....dglmd..",
          "...dglmd...",
          "..dglmd....",
          ".dglmd.....",
          "dglmd......",
          "dmmd.......",
          "ddd........",
        ]) + tile(19, 16, ["ddddd", "dmlgd", ".dmlg", "..dml", "...dd"]);
    art += '<g class="lapel">' + collar + "</g>";
  }
  if (p.chest === "brigandine") {
    for (const y of [26, 29, 32])
      art += box(seam + 3, y, 1, 1, "g") + box(seam + 7, y, 1, 1, "g");
  }
  if (tier >= 1) art += tile(seam, 23, sigils[p.motif], "armor-sigil");
  if (tier >= 2 && !side)
    art += tile(seam + 4, 29, [".g...", "glg..", ".glg.", "..ggg", "...dd"]);
  if (tier >= 4) art += tile(seam, 34, [".ggg.", "glwlg", "dgrgd", ".ggg."]);
  art += engraving("chest", chest, seam - 17, 5);
  if (tier >= 3) art += tile(seam, 29, [".g.", ".r.", "grg", ".r.", ".g."]);
  return dressed("chest", chest, art);
}

export function arm(
  { chest, hands }: DollSlots,
  side: boolean,
  near: boolean,
  primary: boolean,
  marks: readonly string[],
) {
  const p = chest && profileFor(chest);
  const x = side ? 29 : near ? 36 : 14;
  const sleeve = tile(0, 0, [
    ".....ddd....",
    "...ddllmdd..",
    "..dllmmmmd..",
    ".dllmmllmmd.",
    ".dlmmmmmmd..",
    ".dlmmmmdmd..",
    "..dmmllmmd..",
    "..dllllmd...",
    "..dmmmmmdd..",
    "..dlmmmmmd..",
    "..ddllllmd..",
    "...dddddd...",
  ]);
  const bareArm =
    tile(1, 1, [
      "....uuuu..",
      "..uuvssau.",
      ".uavvvvsau",
      ".usvvvssau",
      "uassvssaau",
      "uasssssaau",
      ".uasssaau.",
      "..uasssau.",
      "..uvvssau.",
      "..uvssau..",
      "..uassau..",
    ]) +
    (primary && marks.includes("scar-shoulder")
      ? tile(3, 3, ["..auu.", ".uuua.", "uaaup.", "...ua."], "shoulder-mark")
      : "");
  let upper = marks.includes("scar-shoulder") ? bareArm : sleeve;
  if (chest && p) {
    const tier = rarityTier[chest.rarity];
    const decorated = p.shoulders !== "asymmetric" || primary;
    const plate = decorated ? shift(-14, -19, shoulder(p, tier)) : "";
    const guard =
      near && !side
        ? '<g transform="translate(11 0) scale(-1 1)">' + plate + "</g>"
        : plate;
    upper =
      '<g data-slot="chest" style="' +
      itemStyle(chest) +
      '">' +
      sleeve +
      guard +
      (guard && tier >= 1 ? tile(4, 3, sigils[p.motif]) : "") +
      "</g>";
  }
  let wrist =
    tile(-1, 10, [
      ".....uaauu.",
      "....uavvsau",
      "...uavvsaau",
      "...uavvsau.",
      "..uavvsaau.",
      "..uavvsau..",
      ".uasssaau..",
      ".uasssau...",
      "uavvvssu...",
      "uassassu...",
      "uasassaau..",
      ".uaaaaau...",
      "..uuuuu....",
    ]) +
    (primary && marks.includes("scar-palm")
      ? tile(1, 18, ["..u", ".u.", "u.."], "palm-mark")
      : "");
  if (hands)
    wrist = dressed(
      "hands",
      hands,
      tile(-1, 10, [
        "....ddddddd",
        "...dgllllgd",
        "..dggmmmgd.",
        "..dlmmmmd..",
        ".dlmmmlgd..",
        ".dlmmmgd...",
        "dggggggd...",
        "dmmmmmd....",
        "dlllmmmd...",
        "dlmgmmmd...",
        "dmmdmmd....",
        ".ddmmmd....",
        "...ddd.....",
      ]) +
        shift(
          -15,
          -19,
          bracer(profileFor(hands), rarityTier[hands.rarity], false),
        ) +
        engraving("hands", hands, -9, -8, false) +
        (rarityTier[hands.rarity] >= 2
          ? tile(2, 13, sigils[profileFor(hands).motif])
          : ""),
    );
  return shift(x, near ? 19 : 18, upper + wrist);
}

export function angledLegs(slots: DollSlots, side: boolean) {
  const rows = side
    ? [
        "....nnnnnnnnnnnnn....",
        "....nkkekeeeeeeen....",
        "....neekneefffeen....",
        "...nkeekneeefeeeen...",
        "...nkeeekneeeeeeen...",
        "...neeeekneeeeeeen...",
        "..nkeeekknneeffeen...",
        "..nkeeeekkneeeefeen..",
        "..nkkeeekkneeeeeeen..",
        "..nkeekkknneeeeeeenn.",
        "..nkeeekkn.neefffeen.",
        ".nkeeekkn..neeeeeeen.",
        ".nkkeeeen..nfeeeeeen.",
        ".nkeeeeen..neeeeffen.",
        "..nkeeekn..nneeeeeen.",
        "..nnnnnnn...nnnnnnn..",
      ]
    : [
        ".....nnnnnnnnnnnnnnnn....",
        ".....neeeeeeeeekeeeen....",
        ".....neefeeekneeffeeen...",
        "....neeeeffeeneeeffeeen..",
        "....neeeeeeeeeneeeeeeen..",
        "...neeeeeeeeekneeeeeeen..",
        "...neeffeeeeekneeeefeen..",
        "...neeeeeeeeknnneeefeeen.",
        "..neeeefeeekn..neeeeeeen.",
        "..neeeeeeeekn..neeeffeen.",
        "..neeffeeekn....neeeeeen.",
        ".neeeeeeekkn....neeeeeen.",
        ".neeeeffeenn....nneffeen.",
        ".nneeeeeeen......nfeeeen.",
        "..neeeeeeen......neeeeen.",
        "..nnnnnnnn.......nnnnnnn.",
      ];
  const split = side ? 10 : 13;
  const x = side ? 20 : 17;
  const leg = (near: boolean) => {
    const thigh = tile(
      x + (near ? split : 0),
      37,
      rows.map((row) => (near ? row.slice(split) : row.slice(0, split))),
    );
    return (
      '<g class="' +
      (near ? "rear-leg" : "lead-leg") +
      '">' +
      thigh +
      '<g class="shin">' +
      shoe(slots, near, side) +
      "</g></g>"
    );
  };
  return box(x + split - 4, 38, 8, 6, "k") + leg(false) + leg(true);
}

function shoe({ feet }: DollSlots, near: boolean, side: boolean) {
  const ankle = side ? (near ? 35 : 25) : near ? 37 : 23;
  if (!feet)
    return tile(
      ankle - 9,
      51,
      [
        "......neeeeen",
        "......neeeeen",
        "......neefeen",
        ".......nefeen",
        ".......neeeen",
        ".......neeeen",
        ".......neeeen",
        ".......neeeen",
        ".......neeeen",
        "......nnnnnnn",
        "......neeeeen",
        ".....neeeeeen",
        "...nneeefeeen",
        ".nneeffeeeeen",
        "neeeeeeeeeeen",
        "nnnnnnnnnnnnn",
      ].map((row) => (near ? row : row.replace(/e/g, "k").replace(/f/g, "e"))),
    );
  const profile = profileFor(feet);
  const tier = rarityTier[feet.rarity];
  const boot = tile(
    -9,
    49,
    [
      ".....dddddddd",
      "....dglmmllmgd",
      "....dlmmlmmmgd",
      "....dgllmmmgd.",
      ".....dggggggd.",
      "......dlmmmgd.",
      "......dlmmmgd.",
      "......dlmmmgd.",
      ".......dlmmgd.",
      ".......dlmmgd.",
      ".......dggggd.",
      "......dllmmgd.",
      ".....dlmmmdgd.",
      "...ddllmmdmmd.",
      "..dggggggmmmd.",
      ".dllmmmmmmmmd.",
      "dllllllllllld.",
      "ddddddddddddd.",
    ].map((row) => (near ? row : row.replace(/m/g, "d").replace(/l/g, "m"))),
  );
  const trim =
    shift(-23, 0, bracer(profile, tier, true)) +
    (tier > 1 ? tile(-2, 50, sigils[profile.motif]) : "") +
    engraving("feet", feet, -16, 23, false);
  return shift(ankle, 0, dressed("feet", feet, boot + trim));
}

export function hemLayers({ chest }: DollSlots, side: boolean) {
  if (!chest) return { front: "", back: "" };
  const p = profileFor(chest),
    tier = rarityTier[chest.rarity];
  const length = coatLength(p, tier) - 2;
  const capeHeight = p.cape
    ? Math.max(36 + Math.min(4, tier) + (p.coat ? 3 : 0), length + 20)
    : length;
  const capeStart = p.cape ? 20 : 39;
  const capeLeft = side ? 30 : 32;
  const width = (row: number) =>
    10 + Math.round((side ? 13 : 10) * Math.pow(row / capeHeight, 0.8));
  const wrap = (art: string) =>
    '<g class="turned-cloth" data-slot="chest" style="' +
    itemStyle(chest) +
    '">' +
    art +
    "</g>";
  const backing =
    p.cape || (!side && p.coat)
      ? Array.from({ length: capeHeight }, (_, i) => {
          const w = width(i);
          return Array.from({ length: w }, (_, x) => {
            const edge =
              capeHeight - i - Math.round(2.4 * Math.abs(Math.sin(x * 0.48)));
            if (edge < 0) return ".";
            if (edge === 0 || x === w - 1) return "d";
            if (edge === 1 || (x === w - 2 && tier >= 2)) return "g";
            const fold = Math.round((x / w) * 20) % 7;
            return fold < 3 ? "d" : fold === 5 ? "l" : "m";
          }).join("");
        })
      : [];
  const start = side ? 18 : 16;
  const rows = Array.from({ length }, (_, i) => {
    const t = i / (length - 1);
    const limit = capeLeft + width(39 + i - capeStart) - 4;
    if (side) {
      const left = 24 - Math.round(4 * t);
      const right = Math.min(38 + Math.round(9 * t * t), p.cape ? limit : 48);
      const w = right - left;
      const cloth = Array.from({ length: w }, (_, x) => {
        if (i === length - 1 || x === 0 || x === w - 1) return "d";
        if (i === length - 2 || x === 1 || (tier > 2 && x === w - 3))
          return "g";
        if (i === length - 3 && tier > 1) return "l";
        const fold = Math.round((24 * x) / w);
        if (fold === 7 || fold === 16 || fold > 20) return "d";
        return fold < 5 || fold === 11 || fold === 19 ? "l" : "m";
      });
      return ".".repeat(left - start) + cloth.join("");
    }
    const swing = Math.round(t * 3);
    const gap = Math.min(5, Math.floor(t * 6));
    const line =
      "dg" +
      (tier >= 2 ? "ll" : "mm") +
      "mmmmdmmd" +
      (tier >= 3 ? "gl" : "mm") +
      "mmd";
    const panelWidth = p.cape
      ? Math.min(line.length, limit - start - 10 - swing)
      : line.length;
    const hem = i === length - 1 ? "d" : i === length - 2 ? "g" : "";
    const panel = (pattern: string) =>
      hem ? hem.repeat(pattern.length) : pattern;
    return (
      ".".repeat(5 - gap) +
      panel("dglmd") +
      ".".repeat(gap + swing) +
      panel(line.slice(0, panelWidth - 1) + "d")
    );
  });
  const hem =
    rows.length > 12
      ? '<g class="profile-hem">' + tile(start, 51, rows.slice(12)) + "</g>"
      : "";
  const front = side
    ? '<g class="coat-front">' +
      tile(start, 39, rows.slice(0, 13)) +
      hem +
      "</g>"
    : tile(start, 39, rows, "coat-front");
  return {
    front: wrap(front),
    back: backing.length
      ? wrap(tile(capeLeft, capeStart, backing, "cape-back"))
      : "",
  };
}

export function previewBody(
  slots: DollSlots,
  side: boolean,
  right: boolean,
  head: string,
  marks: readonly string[],
  mounts: ReturnType<typeof stowed>,
  practice?: HeroClass,
) {
  const near = practice
    ? drillArm(slots, practice, "weapon", marks)
    : '<g class="rear-arm">' + arm(slots, side, true, right, marks) + "</g>";
  const far = practice
    ? drillArm(slots, practice, "offhand", marks)
    : side
      ? ""
      : '<g class="lead-arm">' +
        arm(slots, false, false, !right, marks) +
        "</g>";
  const cloth = hemLayers(slots, side);
  const lower = cloth.back + angledLegs(slots, side) + cloth.front;
  const upper = far + doublet(slots, side) + head + mounts.over + near;
  return (
    mounts.behind +
    mounts.far +
    (practice ? mounts.beltLayer : "") +
    lower +
    '<g class="sprite-upper">' +
    upper +
    "</g>"
  );
}

// The hand and its equipped item rotate about the same shoulder. No inventory mutation.
function drillArm(
  slots: DollSlots,
  id: HeroClass,
  slot: "weapon" | "offhand",
  marks: readonly string[],
) {
  const primary = slot === "weapon";
  const item = slots[slot];
  const owner = item?.visualClassId ?? id;
  if (!primary && !item) return "";
  if (item && !primary && owner === "Archer")
    return shift(41, 25, dressed(slot, item, carried(slot, owner, item).art));
  const limb = arm(slots, true, primary, primary, marks);
  const sword = owner === "Swordsman" || (owner === "Knight" && primary);
  const mirror = owner === "Gunsmith" || owner === "Archer";
  const angle = sword
    ? -115
    : primary && (owner === "Wizard" || owner === "Monk")
      ? -104
      : -76;
  const grip = item
    ? dressed(
        slot,
        item,
        '<g class="drill-grip"><g transform="rotate(' +
          angle +
          ") scale(" +
          (mirror ? -1 : 1) +
          ' 1)">' +
          carried(slot, owner, item).art +
          "</g></g>",
      )
    : "";
  const hand =
    item && (primary || sword || mirror)
      ? tile(
          -1,
          -1,
          slots.hands ? [".ggg", "dmmm", "ddd."] : [".vss", "assa", "uuu."],
        )
      : "";
  const parts =
    shift(-34, primary ? -22 : -21, limb) + shift(-2, 16, grip + hand);
  return shift(
    primary ? (owner === "Archer" ? 30 : 34) : 30,
    primary ? 22 : 25,
    '<g class="drill-arm ' +
      (primary ? "near-hand" : "far-hand") +
      '">' +
      parts +
      "</g>",
  );
}
