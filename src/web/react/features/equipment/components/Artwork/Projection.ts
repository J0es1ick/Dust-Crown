import { Matrix4 } from "three/src/math/Matrix4.js";
import { Vector3 } from "three/src/math/Vector3.js";
import type {
  HeroAppearance,
  HeroClass,
} from "../../../../../../gameplay/core/WorldTypes";
import {
  engraving,
  itemStyle,
  profileFor,
  rarityTier,
  stowed,
  type DollSlots,
} from "../../artwork/CharacterIllustration";
import { box, sigils, tile } from "../../artwork/Pixels";
import { coatLength, type FigureProjection } from "../../artwork/HeroFigure";
import { headTrim, tailoring } from "../../artwork/Tailoring";
import type { Direction, Facing, VisitorAction } from "./useProjection";

import { turnedHead } from "./TurnedHead";
import { arm, angledLegs, doublet, previewBody, hemLayers } from "./TurnedBody";

function turn(degrees: number) {
  const matrix = new Matrix4().makeRotationY((-degrees * Math.PI) / 180);
  const x = (lateral: number, depth: number) =>
    Math.round(new Vector3(lateral, 0, depth).applyMatrix4(matrix).x);
  return {
    lead: x(-12, 3) + 12,
    rear: x(12, -2) - 12,
    step: x(-6, 2) + 6,
    cape: x(0, -7),
  };
}
function wrap(name: string, art: string) {
  return '<g class="' + name + '">' + art + "</g>";
}
function paint(item: DollSlots["head"], art: string) {
  return item ? '<g style="' + itemStyle(item) + '">' + art + "</g>" : art;
}

function backHead(
  helmet: DollSlots["head"],
  hair: number,
  turned = false,
  beard = 0,
) {
  const profile = helmet && profileFor(helmet);
  const type = profile?.head;
  const covered =
    type === "helmet" || type === "hood" || type === "mask" || type === "hat";
  let art = tile(25, 5, [
    "...uuuuuuuu...",
    ".uaassssssaau.",
    ".uassvvvvssau.",
    ".uassvvvvssau.",
    ".uassvvvvssau.",
    ".uassssssssau.",
    "uassssssssssau",
    "uassssssssssau",
    ".uassssssssau.",
    ".uuaassssaauu.",
    "...uaaaaaau...",
  ]);
  if (!covered && hair !== 5) {
    const style =
      [
        [
          "......HHHHHH...",
          "....HHHHHHHHHH.",
          "..HHGGGGHHHHHHH",
          ".HHHHHHHHHGGHHH",
        ],
        [
          ".....HH....HHHH",
          "..HHHHHHHHHHHH.",
          "HHHGGHHHGGGHHHH",
          ".HHHHHHHHHHHHHH",
        ],
        [
          ".....HHHHHHH...",
          "...HHHHHHHHHH..",
          ".HHGGGGHHHHHHH.",
          "HHHHHHHHHHGGHHH",
        ],
        [
          "..........HHHHH",
          ".........HGGHHH",
          "....HHHHHHHHHHH",
          "..HHHHGGHHHHHH.",
        ],
        [
          "...HH....HHH...",
          "HHHHHHHHHHHHHH.",
          "HHGGHHHHHGGHHHH",
          ".HHHHGGHHHHHHHH",
        ],
      ][hair] ?? [];
    art += tile(24, 3, style);
    art += tile(24, 7, [
      ".HHHHHHHHHHHHHH",
      ".HHGHHHHHHHHHHH",
      ".HHHHHHHHHHHGHH",
      ".HHHHHHHHHHHHHH",
      "..HHHHHHHHHHHH.",
      "..HHHHHHHHHHHH.",
      "..HHHHHHHHHHHH.",
      "...HHHHHHHHHH..",
      "....HHHHHHHH...",
    ]);
    if (hair === 2)
      art += tile(
        25,
        12,
        Array.from(
          { length: 10 },
          (_, i) => "HHGGHHHH" + (i === 9 ? ".HH.." : "HHHGH"),
        ),
      );
  }
  if (turned && !covered) {
    art += tile(23, 8, [
      "..uuHHH",
      ".ussHHH",
      ".ussHau",
      ".uvvsau",
      "uvvHsau",
      ".svsHHH",
      ".assuHH",
      "..auuHH",
      "..uuu..",
    ]);
    if (beard)
      art += tile(24, 13, [
        "..HH",
        ".HHH",
        "HHHH",
        beard > 1 ? ".HHH" : ".HH.",
      ]);
  }
  if (helmet && profile) {
    const tier = rarityTier[helmet.rarity];
    const band = tile(24, 7, [
      ".dddddddddddddd.",
      "gllllllllmmmmmgd",
      "gggmmmmmmddddggd",
      "dddddddddddddddd",
    ]);
    const shell = tile(24, 3, [
      "......dddd......",
      "...dddllllddd...",
      "..dllmllllmmmd..",
      ".dlmlgmmmmmmddd.",
      "dllmmgmmmmmmmddd",
      "dlmmdgmmmmmmddmd",
      "dgllgggggggggggd",
      "ddmmmmmmmmmmdmdd",
    ]);
    const neck = tile(24, 11, [
      "dmmmmmmmmmmmmddd",
      "dlmmmmmmmdmmmddd",
      "dlmmmdmmmdmmdddd",
      "dmmmdmmmdmmddmmd",
      "ddmmmdmmmmddmmdd",
      "..dggggggggggd..",
      "...dddddddddd...",
    ]);
    let gear = covered ? shell + neck : band;
    if (type === "hat") gear += box(21, 9, 22, 2, "d") + box(22, 9, 19, 1, "g");
    if (type === "hood")
      gear += tile(34, 12, [
        "..mmd.",
        "..mmd.",
        "..lmd.",
        "..lmmd",
        ".mlmmd",
        "mlmmdd",
        "gggggd",
      ]);
    if (turned && covered)
      gear += tile(23, 7, [
        "..dll",
        ".dlmm",
        "dgggg",
        ".dddd",
        ".dlmm",
        ".dlgm",
        "..dgm",
        "..ddg",
      ]);
    gear += tile(turned ? 32 : 30, 8, sigils[profile.motif]);
    if (tier >= 2) gear += tile(30, 3, [".gg.", "grrg", ".gg."]);
    if (tier >= 3 && covered)
      gear += tile(31, 0, ["....ggggg", "..ggllmm.", "gglllmd..", "gggddd..."]);
    gear +=
      '<g transform="translate(14 1)">' +
      headTrim(profile, tier, "back") +
      "</g>";
    art += paint(helmet, gear);
  }
  return art;
}

function backHem(chest: NonNullable<DollSlots["chest"]>, turned = false) {
  const p = profileFor(chest);
  const tier = rarityTier[chest.rarity];
  const length = coatLength(p, tier);
  const long = p.coat || p.chest === "haori";
  const flare = p.coat === "floor" ? 11 : p.coat === "calf" ? 9 : long ? 7 : 4;
  const rows = Array.from({ length }, (_, y) => {
    const t = y / (length - 1);
    const width = 10 + Math.round(flare * t * (0.55 + 0.45 * t));
    const crease = Math.round(width * 0.52);
    const half = Array.from({ length: width }, (_, x) => {
      const edge = width - 1 - x;
      const bottom =
        length - 1 - y - (edge < 3 ? 3 - edge : x === crease ? 1 : 0);
      if (bottom < 0) return ".";
      if (!edge || !bottom) return "d";
      if (bottom === 1 || (bottom === 3 && tier >= 3)) return "g";
      if (!long && y % 3 === 1) return "l";
      if (x === crease || x === crease + 1 || x === 0 || edge === 2) return "d";
      if (edge === 1) return tier > 0 ? "g" : "l";
      if (x === crease - 1 || x === 2 || edge === 4) return "l";
      if (tier >= 2 && x === crease - 2 && bottom < 7) return "g";
      return "m";
    });
    if (turned) {
      const near = half.slice();
      near.splice(3, 1);
      const far = half.filter(
        (_, i) => i <= 1 || i === width - 1 || i % 4 !== 2,
      );
      return (
        ".".repeat(22 - near.length + Math.round(2 * t)) +
        near.reverse().join("") +
        far.join("")
      );
    }
    return (
      ".".repeat(21 - width) + [...half].reverse().join("") + half.join("")
    );
  });
  return paint(chest, tile(11, 38, rows, "back-hem"));
}

function backCollar({ chest }: DollSlots) {
  if (!chest) return "";
  const p = profileFor(chest);
  const tier = rarityTier[chest.rarity];
  const raised = p.collar === "high" || p.coat;
  const collar = raised
    ? tile(22, 15, [
        "dddd............dddd",
        "dlmgddddddddddddgmmd",
        ".dlgllllllllllllgmd.",
        ".dlmggggggggggggmmd.",
        "..dlmmmmmmmmmmmmmd..",
        "...ddggmmmmmmggdd...",
        ".....ddggggggdd.....",
        ".......dddddd.......",
      ])
    : tile(24, 18, [
        "dggddddddddddggd",
        ".dllggggggggmmd.",
        "..ddllmmmmmmdd..",
        "....ddggggdd....",
        "......dddd......",
      ]);
  const crest =
    tier > 0 || p.collar === "ceremonial"
      ? tile(29, 18, ["..gg..", ".gllg.", "glddlg", ".gllg.", "..gg.."]) +
        (tier >= 2 ? box(31, 20, 2, 1, "r") : "")
      : "";
  return paint(chest, wrap("back-collar", collar + crest));
}

function backPlate(slots: DollSlots) {
  const chest = slots.chest;
  let art = tile(19, 17, [
    ".........dddddddd.........",
    ".......ddmllllllmdd.......",
    "....dddlmmddddddmmlmdd....",
    "..ddllmmmmlmmmmmmmmmmlmd..",
    ".dllmmmmmmmmmmmmmmmmmmlmd.",
    "dllmmmmmmmmmmmmmmmmmmmmmd.",
    ...Array.from({ length: 13 }, (_, i) => {
      const gap = 1 + Math.floor(i / 3);
      return (
        ".".repeat(gap) +
        "dll" +
        "m".repeat(10 - gap) +
        (i % 3 === 0 ? "gg" : "dd") +
        "m".repeat(9 - gap) +
        "md"
      );
    }),
    "....dddddddddddddddddd....",
    ".....hhhhhhggghhhhhhh.....",
    ".....bbbbbbbbbbbbbbb......",
  ]);
  if (chest) {
    const p = profileFor(chest);
    art += tile(25, 19, [
      "g............g",
      "gg..........gg",
      ".gg........gg.",
      "..gg......gg..",
      "...gg....gg...",
    ]);
    const tier = rarityTier[chest.rarity];
    const yoke = tailoring(p, tier, true);
    art +=
      yoke +
      tile(30, 25, sigils[p.motif], "armor-sigil") +
      engraving("chest", chest, 14, 5);
    art += tile(23, 35, [
      "dddddddddddddddddd",
      "dhhhgghhhhhhgghhhd",
      "dbbbggbbbbbbggbbbd",
      "dddddddddddddddddd",
    ]);
  }
  return paint(chest, art);
}

function quarterCloak(chest: NonNullable<DollSlots["chest"]>) {
  const pattern = profileFor(chest);
  if (!pattern.cape) return "";
  const tier = rarityTier[chest.rarity];
  const length =
    (pattern.coat ? 38 : 34) + (pattern.variant % 4) + Math.min(4, tier);
  const rows = Array.from({ length }, (_, y) => {
    const t = y / length;
    const start = 25 - Math.round(t * 5);
    const width = 17 + Math.round(Math.sqrt(t) * 20);
    const strip = Array.from({ length: width }, (_, x) => {
      const fold = ((x * 5) / width) % 1;
      const edge =
        length - y - Math.round(5 * Math.abs(fold - 0.5) + 4 * (1 - x / width));
      if (edge < 1) return ".";
      if (x === 0 || x === width - 1 || edge === 1) return "d";
      if (edge === 2 || (tier > 1 && (x === 1 || edge === 4))) return "g";
      if (fold < 0.18 || fold > 0.88) return "d";
      return fold < 0.42 ? "l" : "m";
    });
    return ".".repeat(start - 20) + strip.join("");
  });
  return paint(
    chest,
    tile(20, 20, rows, "cape-back") + tile(34, 26, sigils[pattern.motif]),
  );
}

function rearView(
  id: HeroClass,
  slots: DollSlots,
  a: HeroAppearance,
  marks: readonly string[],
  right: boolean,
  mounts: ReturnType<typeof stowed>,
) {
  const chest = slots.chest;
  const panel = tile(20, 17, [
    ".......dddddddddd....",
    ".....ddllmmmmmmmmd...",
    "...ddlllmmmmmmmmmmdd.",
    "..dllmmmmmmmmmmmmmmmd",
    ".dllmmmmmllmmmmmmlmmd",
    "dlmmmmmllmmmggmmmmlmd",
    "dmmmmmllmmggddgmmmmd.",
    "dmmmlmmmggmmddmgmmmd.",
    "dllmmmggmmmmddmmggmd.",
    "dlmgggmmmmmmggmmmmmd.",
    "dggmmmmmmmmmddmmmmd..",
    "dlmmmmmmmmmmddmmmmd..",
    ".dlmmmmmmmmmggmmmmd..",
    ".dlmmmmmmmmmddmmmmd..",
    ".dlmmmmmmlmmddmmmmd..",
    "..dlmmmmmmlmggmmmd...",
    "..dlmmmmmmmlggmmmd...",
    "..dlmmmmmmmmddmmmd...",
    "..dddddddddddddddd...",
    "..dhhhhggghhhhhghd...",
    "..dbbbbgggbbbbbgbd...",
    "..dddddddddddddddd...",
  ]);
  const details = chest
    ? tile(31, 26, sigils[profileFor(chest).motif], "armor-sigil") +
      engraving("chest", chest, 15, 5)
    : "";
  const head = backHead(
    slots.head,
    a.hairStyle,
    true,
    a.beardStyle ?? (id === "Gunsmith" ? 2 : 0),
  );
  return (
    mounts.far +
    angledLegs(slots, false) +
    (chest ? backHem(chest, true) : "") +
    wrap(
      "sprite-upper",
      wrap("rear-arm", arm(slots, false, true, !right, marks)) +
        paint(chest, panel + details) +
        mounts.beltLayer +
        (chest ? quarterCloak(chest) : "") +
        tile(28, 15, [".uaaaauu", "uaaaaauu", "uaaaaauu", "uaaaaauu"], "nape") +
        '<g transform="translate(1 0)">' +
        backCollar(slots) +
        "</g>" +
        mounts.over +
        wrap("lead-arm", arm(slots, false, false, right, marks)) +
        wrap("fighter-head", '<g transform="translate(-1 0)">' + head + "</g>"),
    )
  );
}

const shadow = box(12, 66, 40, 2, "#20192755", "ground-shadow");
type Projector = (
  id: HeroClass,
  slots: DollSlots,
  a: HeroAppearance,
  marks: readonly string[],
  visitorAction?: VisitorAction,
) => FigureProjection;
export function makeProjection(): Record<Direction, Projector | undefined> {
  const angles = [turn(0), turn(46), turn(84)];
  const shifts = angles
    .map((p) => [p.lead, p.rear, p.step, p.cape].join(" "))
    .join(";");
  const project =
    (direction: Facing): Projector =>
    (id, slots, a, marks, visitorAction) => {
      const practicing =
        visitorAction === "practice" &&
        (direction === "right" || direction === "side");
      const mounts = stowed(id, slots, direction, practicing);
      if (direction === "back")
        return ({ lead, rear, cape, legs }) =>
          shadow +
          wrap(
            "fighter-frame",
            legs(false) +
              (slots.chest ? backHem(slots.chest) : "") +
              wrap(
                "sprite-upper",
                backPlate(slots) +
                  mounts.beltLayer +
                  rear +
                  lead +
                  cape +
                  tile(29, 16, ["uaaaau", "uaaaau", "uaaaau"], "nape") +
                  backCollar(slots) +
                  mounts.over +
                  wrap("fighter-head", backHead(slots.head, a.hairStyle)),
              ),
          );
      const side = direction === "side" || direction === "right";
      const right =
        direction === "right" ||
        direction === "quarterRight" ||
        direction === "rearRight";
      const rear = direction === "rearRight" || direction === "rearLeft";
      const body =
        box(
          side ? 15 : 13,
          66,
          side ? 26 : 30,
          2,
          "#20192755",
          "ground-shadow",
        ) +
        (rear
          ? rearView(id, slots, a, marks, right, mounts)
          : previewBody(
              slots,
              side,
              right,
              turnedHead(id, slots, a, marks, side, right, visitorAction),
              marks,
              mounts,
              practicing ? id : undefined,
            ));
      return wrap(
        "fighter-frame",
        right
          ? '<g transform="translate(64 0) scale(-1 1)">' + body + "</g>"
          : body,
      );
    };
  const combat: Projector =
    (id, slots, a, marks) =>
    ({ lead, rear, cape, lining, legs, quiver, face, suit, masked }) => {
      const pose = (name: "front" | "quarter" | "profile") => {
        const side = name === "profile";
        const front = name === "front";
        const bearing = front ? "front" : side ? "side" : "diagonal";
        const mounts = stowed(id, slots, bearing, true);
        const chest = front ? suit : doublet(slots, side);
        const head = masked
          ? ""
          : front
            ? face
            : turnedHead(id, slots, a, marks, side, false);
        return {
          upper: wrap("facing-" + name, chest + head),
          belt: mounts.beltLayer
            ? wrap("facing-" + name, mounts.beltLayer)
            : "",
        };
      };
      const poses = [pose("front"), pose("quarter"), pose("profile")];
      const center = wrap(
        "torso-depth",
        poses.map((p) => p.upper).join("") + (masked ? face : ""),
      );
      const belt = poses.map((p) => p.belt).join("");
      const upper = wrap("far-joint", lead) + center + wrap("near-joint", rear);
      const sideCoat = hemLayers(slots, true).front;
      const lower =
        wrap("mantle-depth", cape + lining + quiver) +
        belt +
        wrap("hip-depth", legs(true)) +
        (sideCoat ? wrap("facing-profile", wrap("side-coat", sideCoat)) : "");
      return (
        shadow +
        '<g class="fighter-frame" data-turn="' +
        shifts +
        '">' +
        lower +
        wrap("sprite-upper", upper) +
        "</g>"
      );
    };
  return {
    front: undefined,
    side: project("side"),
    back: project("back"),
    rearRight: project("rearRight"),
    rearLeft: project("rearLeft"),
    diagonal: project("diagonal"),
    right: project("right"),
    quarterRight: project("quarterRight"),
    combat,
  };
}
