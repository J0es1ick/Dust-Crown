import type { HeroClass } from "../../../../../gameplay/core/WorldTypes";
import type { VisualProfile } from "./CharacterIllustration";
import { box, sigils, tile } from "./Pixels";

type Piece = {
  art: string;
  frame: [number, number, number, number];
  mark: [number, number];
};
const rows = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i));

function blade(p: VisualProfile, tier: number, short: boolean): Piece {
  const shape = p.variant % 7;
  const length =
    [17, 20, 14, 23, 18, 19, 20][shape] +
    tier * 2 +
    (p.variant % 3) +
    (shape === 1 ? Math.floor(p.variant / 14) : 0) -
    (short ? 6 : 0);
  const width = [4, 3, 6, 5, 3, 4, 5][shape] + (tier >= 3 ? 1 : 0);
  const edge = rows(length, (i) => {
    const t = i / length;
    const curve =
      shape === 1 || shape === 5
        ? Math.round((1 - t) ** 2 * 4)
        : shape === 4
          ? Math.round(Math.sin(t * 5) * 1.5)
          : 0;
    const leaf =
      shape === 2 || shape === 6 ? (t > 0.6 ? -2 : t > 0.18 ? 1 : 0) : 0;
    const n = Math.min(width + leaf, i + 1);
    const x =
      9 - Math.floor(n / 2) + curve + (shape === 5 ? Math.max(0, 3 - i) : 0);
    const enamel = tier > 0 && i > 4 && i < length - 2;
    const line = Array<string>(n).fill("l");
    line[0] = "w";
    if (n > 1) line[n - 1] = "d";
    if (n > 2) line[n - 2] = "m";
    if (n >= 4)
      line[Math.floor((n - 1) / 2)] = enamel
        ? tier >= 4 && i % 4 < 2
          ? "r"
          : "g"
        : "m";
    if (tier === 5 && n > 1 && i % 4 === 0) line[1] = "w";
    return ".".repeat(x) + line.join("");
  });
  const guards = [
    ["d...........d", "ggg.......ggg", ".dlgggggggld.", "...ddmmmdd..."],
    ["...l.....l...", "..glggggglg..", "..dmmlllmmd..", "...ddgggdd..."],
    ["..g.......g..", "..lg.....gl..", "..dllggglld..", "..gglmmmlgg.."],
    ["gg.........gg", ".dlgggggggld.", "..dmmlllmmmd.", "...dddggddd.."],
  ];
  const guard =
    tier === 0
      ? tile(-4, -5, ["llgggggll", "ddddddddd"])
      : tile(-6, -7, guards[(p.variant + tier) % 4]);
  const jewel =
    tier > 1 ? tile(-2, -6, [".ggg.", "glwmg", ".grg.", "..g.."]) : "";
  const pommel =
    tier >= 3
      ? tile(-2, 4, [".ggg.", "glrmd", ".ggg.", "..d.."])
      : tile(-1, 4, ["ggg", "dmd"]);
  const trim =
    tier >= 4
      ? tile(-5, -12, [
          ".....w.....",
          ".g.......g.",
          ".lg.....gl.",
          "..lm...ml..",
          "..dlg.gld..",
        ])
      : "";
  const fuller = tile(
    -1,
    -length + 1,
    rows(4 + Math.floor(p.variant / 7), (i) => (i % 4 === 0 ? "g." : ".l")),
  );
  return {
    art:
      tile(-9, -5 - length, edge, "blade-ridge") +
      tile(
        -1,
        -4,
        rows(9, (i) => (i % 3 ? "hbd" : "gmd")),
      ) +
      guard +
      (p.variant === 78
        ? tile(-6, -9, [
            ".g.........g.",
            ".lg.......gl.",
            "..g.g...g.g..",
            "..dlgggggld..",
            "...ddmmmdd...",
          ])
        : "") +
      jewel +
      pommel +
      trim +
      (shape === 1 || shape === 5
        ? tile(
            -2,
            -3,
            rows(1 + (Math.floor(p.variant / 7) % 4), (i) =>
              i === 0 ? "ggggg" : "gd..g",
            ),
          )
        : fuller),
    frame: [-8, -length - 6, 17, length + 15],
    mark: [-1, -10],
  };
}

function shield(p: VisualProfile, tier: number): Piece {
  const kind =
    (
      { 3: 0, 4: 2, 15: 3, 22: 4, 35: 0, 45: 5, 47: 5, 55: 1, 60: 2 } as Record<
        number,
        number
      >
    )[p.variant] ?? p.variant % 6;
  const r = [7, 7, 6, 8, 7, 6][kind] + Math.ceil(tier / 2);
  const h =
    [16, 20, 13, 17, 20, 14][kind] + tier * 2 + (Math.floor(p.variant / 6) % 3);
  const face = rows(h, (i) => {
    const t = i / (h - 1);
    const span = [
      1 - Math.max(0, (t - 0.48) * 1.8),
      t < 0.16 ? 0.65 + t * 2.2 : 1 - (t - 0.16) ** 1.5 * 1.25,
      Math.sqrt(1 - (2 * t - 1) ** 2),
      0.98 - Math.max(0, Math.abs(t - 0.5) - 0.32) * 1.9,
      1 - t * 0.75,
      Math.min(1, 0.51 + Math.min(t, 1 - t) * 2.1),
    ][kind];
    const half = Math.max(1, Math.round(r * span));
    const row = rows(half * 2 + 1, (j) => {
      const x = j - half;
      const rim = Math.min(i, h - i - 1, half - Math.abs(x));
      if (rim === 0) return "d";
      if (rim === 1) return tier > 0 ? "g" : "l";
      if (rim === 2 && tier >= 2) return i % 4 === 0 ? "w" : "d";
      if (
        (kind === 3 && Math.abs(x) < 2) ||
        (kind === 1 && i < 6) ||
        (kind === 0 && (Math.abs(x) < 1 || i === 6))
      )
        return "g";
      if (kind === 2 && x * x + (i - Math.floor(h / 2)) ** 2 < 20) return "d";
      if (kind === 4 && Math.abs(x) === Math.round((1 - t) * 5)) return "l";
      return x < 0 ? (j === 3 ? "w" : "l") : "m";
    });
    return ".".repeat(r - half) + row.join("");
  });
  const top = -Math.floor(h / 2);
  const crest =
    tier >= 3
      ? tile(-5, top - 3, [
          "g....g....g",
          "lg..gwg..gl",
          ".ggggrgggg.",
          ".dlgggggld.",
        ])
      : "";
  const boss =
    tile(-3, -4, [
      "..ggg..",
      ".gllmg.",
      "gldddmg",
      "gddddmg",
      "gddddmg",
      ".gdddg.",
      "..ggg..",
    ]) + tile(-2, -2, sigils[p.motif]);
  const wings =
    tier >= 4
      ? tile(
          -r - 1,
          -5,
          rows(
            9,
            (i) =>
              (i % 3 === 0 ? "gwl" : "..g") +
              ".".repeat(2 * r - 3) +
              (i % 3 === 0 ? "lwg" : "g.."),
          ),
        )
      : "";
  const heraldry = tile(
    -5,
    top + 3,
    [
      ["g........g", ".g......g.", "..g....g.."],
      ["..g....g..", ".glg..glg.", "..g....g.."],
      ["gggggggggg", ".dlm..mld.", "..g....g.."],
      ["..g....g..", "..lg..gl..", "...lggl..."],
    ][Math.floor(p.variant / 6) % 4],
  );
  return {
    art: tile(-r, top, face, "shield") + heraldry + crest + boss + wings,
    frame: [-r - 2, top - 4, 2 * r + 5, h + 5],
    mark: [-1, -2],
  };
}

function pistol(p: VisualProfile, tier: number): Piece {
  const kind =
    ({ 11: 0, 19: 1, 32: 2, 37: 3, 50: 4, 54: 1 } as Record<number, number>)[
      p.variant
    ] ?? p.variant % 5;
  const series = Math.floor(p.variant / 5);
  const size = [11, 14, 9, 13, 10][kind] + tier + (series % 4);
  const barrel = [
    [".....lll", "lllllllm", "mmmmmddd", "dddddd.."],
    ["llmmmmml", "gggggggl", "dddddddd", "mlmmmmmd", "dddddddd"],
    ["......d.", "lllmmmlm", "mmmmmmmd", "mmmddddd", "gggggddd"],
    ["......g.", "gggggggl", "ddddddmd", "..llllld", "..dddddd"],
    [".llllll.", "llllllll", "mmmmmmdm", "gggmmgdd", "dddddddd"],
  ][kind].map((line, i) =>
    line.padEnd(
      size,
      i === 0 ? "." : i === 1 ? "l" : i === 2 ? "m" : i === 3 ? "d" : ".",
    ),
  );
  const body = [
    ["dg......", "gdgggggg", ".glllmmd", "dmmlmmmd", ".ddmmddd", "..dggd.."],
    ["g.......", "dgllllll", ".gmmllmm", "dggggggg", ".dmddddd", "..dd..d."],
    [".ld.....", "dgglllll", "dmdlmmml", ".dgggmmd", ".dmmmddd", "..ddd..."],
    ["d.g.....", "ldgllglg", "dglmlmlm", ".dmggggd", "..dddddd", "...g..d."],
    [".gg....g", "dllllllg", "dmgdgdmm", ".dlglgld", "..dgggdd", "..dd...."],
  ][kind];
  const grip = tile(-4, -3, [
    "..dhhbd..",
    "..dhhbdgg",
    ".dhhbdg.g",
    ".dhgbd.gg",
    "dhhbbd...",
    "dhbbd....",
    "dgbbd....",
    ".ddd.....",
  ]);
  const muzzle = tile(
    size - 2,
    -8,
    kind === 1
      ? [".nd.", "gllg", "gmmd", "dddd", "gmmd", "dddd"]
      : kind === 2
        ? [".nd.", "lll", "mmd", "ddd"]
        : [".d.", "glg", "gmd", "ddd"],
  );
  const crest = tier >= 2 ? tile(1, -10, ["..gl.", "gggmd", "dlmmd"]) : "";
  const trim = tier >= 3 ? tile(5, -5, ["gggggg", "..bbbd", "...gg."]) : "";
  const profile = tile(
    5,
    -9,
    [
      [".....g", "..llll", "..mmmm"],
      ["...l..", "..lml.", "gggggg"],
      ["lllll.", "mmmdg.", "dgddd."],
      [".g..g.", ".lggl.", "gmmmmg"],
    ][Math.floor(series / 4)],
  );
  const stock = tile(
    -6,
    -1,
    [
      ["..dd", "..lb", ".hbg", "hbbg", "bbdd"],
      [".ggd", "glld", "gmmg", ".dmd"],
      ["..bg", ".gbg", "hhbg", "bbdg", "ddd."],
      ["..gl", "..lb", ".hbg", ".bgd", ".gd."],
    ][series % 4],
  );
  return {
    art:
      '<g class="sidearm">' +
      stock +
      grip +
      tile(0, -8, barrel) +
      muzzle +
      tile(-3, -8, body) +
      profile +
      (tier >= 3
        ? tile(
            size - 6,
            -6,
            [
              ["gllmg", "dgmd.", "..d.."],
              ["gggggg", "mmlmmd", "dddddd"],
              ["..gg.", "glwmg", ".gmd.", "..d.."],
              ["...ggg", "..glm.", "ggmd..", "dd...."],
              ["g....g", "llggll", "gmmmmd", ".gggd."],
            ][kind],
          )
        : "") +
      crest +
      trim +
      (tier >= 4 ? tile(size - 6, -10, ["..r..", ".grg.", "ggggg"]) : "") +
      (tier === 5
        ? tile(1, -12, [
            ".....gggg",
            "....glmd.",
            "...glmd..",
            "ggglmdggg",
            "ggggggggg",
          ])
        : "") +
      "</g>",
    frame: [-7, -13, size + 10, 19],
    mark: [0, -7],
  };
}

function bow(p: VisualProfile, tier: number): Piece {
  const k = p.variant % 5;
  const radius = 14 + k + tier + (Math.floor(p.variant / 5) % 4);
  const draw = [7, 10, 9, 6, 8][k];
  const curve = (i: number) => {
    const t = Math.abs(i - radius) / radius;
    return (
      Math.round(draw * t ** (k === 1 ? 1.5 : 2.4)) -
      (k === 2 || k === 4
        ? Math.max(0, 3 - Math.abs(Math.abs(i - radius) - radius + 3))
        : 0)
    );
  };
  const wood = rows(2 * radius + 1, (i) => {
    const bend = curve(i);
    return (
      ".".repeat(draw - bend) +
      (Math.abs(i - radius) < 4
        ? "dghd"
        : i % 7 === 0
          ? "glg"
          : tier > 1 && Math.abs(i - radius) > radius * 0.52
            ? "dmlg"
            : "dml")
    );
  });
  const fins = [-1, 1]
    .map((dir) =>
      tile(
        -curve(6),
        dir * (radius - 6) - 2,
        [
          ["..g.", ".glg", "gl.."],
          ["..g.", "gglg", ".lg."],
          [".ggg", "gld.", ".g.."],
          ["...g", "..gl", ".glg", "gl.."],
        ][Math.floor(p.variant / 20)],
      ),
    )
    .join("");
  const ends =
    tier >= 3
      ? [-1, 1]
          .map((dir) =>
            tile(-curve(3) - 1, dir * (radius - 3) - 2, [
              ".g.g.",
              "glgld",
              ".lrg.",
              ".g...",
            ]),
          )
          .join("")
      : "";
  return {
    art:
      box(-draw, -radius, 1, radius, "w", "bow-top") +
      box(-draw, 0, 1, radius + 1, "w", "bow-bottom") +
      tile(-draw, -radius, wood, "bow-limb") +
      fins +
      ends,
    frame: [-draw - 2, -radius - 2, draw + 8, 2 * radius + 5],
    mark: [0, -2],
  };
}

function staff(p: VisualProfile, tier: number, arcane: boolean): Piece {
  const span = 17 + (p.variant % 4) + Math.round(1.5 * tier);
  const top = arcane
    ? [
        [
          "....g....",
          "...gwg...",
          "..gwlmg..",
          "g.glrmg.g",
          "lg.gmg.gl",
          ".lg.g.gl.",
          "..lgggl..",
          "...dgd...",
        ],
        [
          "..ggggg..",
          ".gl...lg.",
          "gl..w..lg",
          "g..wrm..g",
          "g...m...g",
          ".gl...lg.",
          "..ggggg..",
          "...dgd...",
        ],
        [
          "..g...g..",
          ".gg...gg.",
          ".gl.w.lg.",
          ".glwrmlg.",
          "..glmlg..",
          "...glg...",
          "...gmg...",
          "...dgd...",
        ],
        [
          "...g.g...",
          "..glwlg..",
          ".glmdmlg.",
          "gl..r..lg",
          ".glmdmlg.",
          "..glmlg..",
          "...ggg...",
          "...dgd...",
        ],
      ][p.variant % 4]
    : ["..ggg..", ".gllmd.", ".glmmg.", ".dmmmd.", ".ggggg."];
  const rank = Math.floor(p.variant / 4);
  const bands = tile(
    -2,
    -span + 7 + (rank % 4),
    [
      ["ggggg", "dglgd"],
      ["..g..", ".glg.", "gldlg", ".ggg."],
      ["g...g", "lgggl", ".gmg.", ".ggg."],
      [".ggg.", "glmlg", ".gmg.", "glmlg", "ggggg"],
      ["ggggg", "lg.gl", "g...g", "lg.gl", "ggggg", "..g.."],
    ][Math.floor(rank / 4)],
  );
  return {
    art:
      box(-1, -span, 3, span * 2, "d") +
      box(-1, -span, 1, span * 2, "h") +
      box(0, -span, 1, span * 2, "b") +
      tile(
        -Math.floor(top[0].length / 2),
        -span - top.length + 1,
        top,
        "staff",
      ) +
      tile(-2, span - 4, ["ggggg", ".llm.", ".dmd.", ".ggg."]) +
      bands +
      (tier >= 3
        ? tile(-6, -span - 4, [
            "g...........g",
            "lg.........gl",
            ".lg.......gl.",
            ".glg.....glg.",
            "..glg...glg..",
            "...glggglg...",
            "....dgggd....",
          ])
        : "") +
      tile(
        -2,
        -span + 1,
        rows(2 + tier, (i) => (i % 2 ? ".lmd." : "ggggg")),
      ) +
      (tier > 1 ? tile(-2, 5, ["ggrgg", ".lml.", "ggggg"]) : ""),
    frame: [-7, -span - top.length, 15, span * 2 + top.length + 1],
    mark: [-1, -span],
  };
}

export function armament(
  id: HeroClass,
  p: VisualProfile,
  secondary: boolean,
  tier: number,
): Piece {
  if (secondary) {
    if (id === "Knight") return shield(p, tier);
    if (id === "Archer") {
      const arrows = rows(2 + tier, (i) =>
        tile(-4 + i, -14 + ((i + Math.floor(p.variant / 6)) % 3), [
          "gw",
          "lg",
          "l.",
          "h.",
          "h.",
          "h.",
          "h.",
        ]),
      ).join("");
      return {
        art:
          arrows +
          tile(
            -5,
            -8,
            [
              "gggggggggg",
              "dllllmmmd.",
              "dmlmmmmd..",
              ...rows(10, (i) =>
                i === (p.variant % 6) + 2 ? ".ggggggd.." : ".dlmmmd...",
              ),
              ".gggggd...",
              ".ddddd....",
            ],
            "quiver",
          ) +
          tile(-4, -6, sigils[p.motif]) +
          box(
            -4,
            1 + Math.floor(p.variant / 18),
            3 + (Math.floor(p.variant / 6) % 3),
            1,
            "g",
          ),
        frame: [-6, -15, 12, 23],
        mark: [-2, -3],
      };
    }
    if (id === "Wizard" || id === "Monk") {
      const r = 3 + Math.floor(tier / 2);
      const orb = rows(2 * r + 1, (i) =>
        rows(2 * r + 1, (j) => {
          const d = (i - r) ** 2 + (j - r) ** 2;
          return d > r * r + 1
            ? "."
            : d > (r - 1) ** 2
              ? "g"
              : id === "Monk"
                ? "."
                : i + j < r + 1
                  ? "w"
                  : i + j < r * 2
                    ? "l"
                    : "m";
        }).join(""),
      );
      const gem =
        tile(
          -2,
          r - 1,
          [
            ["ggggg", ".lrd.", "..g.."],
            ["glglg", ".g.g."],
            ["lg.gl", "ggggg", "g...g"],
            [".ggg.", "glrlg", ".gdg."],
            ["g...g", "lg.gl", ".ggg."],
            ["..g..", ".glg.", "ggggg"],
            ["gg.gg", ".glg.", "..r..", "..g.."],
          ][Math.floor(p.variant / 12)],
        ) +
        tile(-r - 1, -1, [".g.", "gl.", "..g"].slice(0, 1 + (p.variant % 3))) +
        box(2, -r + 1, 1, 1 + (Math.floor(p.variant / 3) % 4), "g");
      return {
        art:
          tile(-r, -r, orb, id === "Monk" ? "beads" : "orb") +
          tile(-2, -1, sigils[p.motif]) +
          gem +
          (tier % 2 ? tile(-2, -r - 2, ["..w..", ".grg.", "ggggg"]) : ""),
        frame: [-r - 1, -r - 3, 2 * r + 3, 2 * r + 7],
        mark: [-1, -1],
      };
    }
  }
  switch (id) {
    case "Gunsmith":
      return pistol(p, tier);
    case "Wizard":
    case "Monk":
      return staff(p, tier, id === "Wizard");
    case "Archer":
      return bow(p, tier);
    default:
      return blade(p, tier, secondary);
  }
}
