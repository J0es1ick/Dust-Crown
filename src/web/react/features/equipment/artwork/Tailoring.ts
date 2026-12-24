import type { VisualProfile } from "./CharacterIllustration";
import { box, tile, sigils } from "./Pixels";

const details = {
  mantle: [
    "......ggg",
    "...gggllm",
    ".ggllmmmd",
    "glmmmdggg",
    "dmdgggllm",
    ".gllmmmd.",
    ".mmdggg..",
    "..dg.....",
  ],
  bastion: [
    "..ggggggg",
    ".glwwlllm",
    "dllllllll",
    "dmmmmdggg",
    "dlggggddd",
    "dmllllmd.",
    "ddmmmmdd.",
    "ggggggg..",
  ],
  wing: [
    "l........",
    "gl....ggg",
    "lgl..gllm",
    ".lglglmmm",
    "l.llglmdg",
    ".llglmdg.",
    "..ldmdg..",
    "....dg...",
  ],
  fur: [
    "..l..l..l",
    "..wlwllwl",
    ".lwllmlll",
    "lwllmlmlm",
    ".llmmmmdd",
    "lmllmdmd.",
    ".mlmd.d..",
    "..d......",
  ],
  silk: [
    ".......gg",
    ".....glgg",
    "...ggmlmd",
    "..glmlmg.",
    ".glmldg..",
    "..gldg...",
    "..lg.....",
    "..g......",
    "..m......",
  ],
  spire: [
    ".g....g..",
    ".lg...lg.",
    ".glg..mgg",
    ".glmlglmg",
    "..glglllm",
    "..dmlgmdg",
    "...dggdg.",
    "....dd...",
  ],
  fan: [
    "....g.g..",
    "..g.lglm.",
    "..lglmmdg",
    ".gllllmgg",
    "lggllggmm",
    ".ddllmmmd",
    "lgggggmd.",
    "..ddddd..",
  ],
  chain: [
    "...gggggg",
    "..dllmllm",
    ".dlmgmmmm",
    "dmmgmmddg",
    "dmgdgggg.",
    ".gggg.g..",
    ".g..g.g..",
    ".g..g....",
    "....g....",
  ],
};
export type ArmorCut = keyof typeof details;
export function shoulder(p: VisualProfile, tier: number) {
  const shape = details[p.cut];
  const x = 15 - Math.min(tier, 4);
  const y = 19 - Math.floor(tier / 2);
  const base = tile(x, y, tier === 0 ? shape.slice(2) : shape, "mantle");
  const piping =
    tier >= 1 ? tile(15, 26, ["...dggg", ".ggllmd", "glmmd..", ".ddd..."]) : "";
  const tip =
    tier >= 2
      ? tile(x + 2, y, ["...g.", ".gglg", "gldmd", ".dmd.", "..d.."])
      : "";
  const crest =
    tier >= 3
      ? tile(
          x,
          y - 3,
          p.cut === "fur" || p.cut === "silk"
            ? [
                ".....l..l.",
                "..l.lwllwl",
                ".lwllwwllm",
                "llwlmllmmm",
                ".lmlmmmd..",
                "lmmd.d....",
              ]
            : [
                "g.......g.",
                "lg...g.glg",
                ".lg.glglmd",
                ".glglmlmd.",
                "..dlmmd...",
                "...dg.....",
              ],
        )
      : "";
  const trim =
    tier >= 4
      ? tile(x - 1, y + 4, [
          ".g...",
          ".lg..",
          "glldg",
          ".llg.",
          ".dg..",
          "..r..",
        ])
      : "";
  const layers =
    tier < 3
      ? ""
      : tile(
          x - 1,
          y + 4,
          [
            ".....ggggggg",
            "....glllllmd",
            "...gllllmmdd",
            "..gllmmmdd..",
            "gllmmmdd....",
            ".lmmdd......",
            "..dd........",
          ].slice(0, 2 * tier - 3),
        );
  return (
    tile(18, 18, [
      "......ddd",
      "...dddllm",
      ".ddllmmmd",
      "dlmmmmd..",
      "dmmmgd...",
      "ddggd....",
    ]) +
    layers +
    base +
    piping +
    tip +
    crest +
    trim +
    (tier === 5
      ? tile(
          x - 2,
          y - 6,
          p.cut === "wing" || p.cut === "fan" || p.cut === "silk"
            ? [
                ".......gl",
                ".....ggll",
                "l...gllmd",
                "ll.ggld..",
                "llgllg...",
                "glwmg....",
                ".grg.....",
                "..g......",
              ]
            : [
                "...gg....",
                "..gwlg...",
                "..glmg...",
                "..glmg..g",
                "..glmdggl",
                ".llrrllmd",
                "gllwwmmd.",
                ".gllmmd..",
                "..gdd....",
              ],
        )
      : "")
  );
}

export function tailoring(p: VisualProfile, tier: number, back = false) {
  const band = Array.from({ length: 13 }, (_, i) => ".".repeat(i) + "gmdg");
  const mirror = (s: string) =>
    s + '<g transform="translate(64 0) scale(-1 1)">' + s + "</g>";
  const decoration = {
    mantle: () =>
      mirror(
        tile(22, 22, [
          "ggg.......",
          "dlmgg.....",
          ".dlllgg...",
          "..dmmmmgg.",
          "....ddmmmg",
          "......ddmg",
          "........dg",
        ]),
      ),
    bastion: () =>
      mirror(
        tile(22, 23, [
          "gggggggggg",
          "dmmmmmmllm",
          "dgddddddlm",
          "dllllllgdm",
          ".mmmmmmglg",
          ".ddddddgmm",
          "..gggggggg",
        ]),
      ),
    wing: () =>
      tile(24, 22, band) +
      tile(26, 27, [".gggg.", "gwllmg", ".gmmd.", "..dd.."]),
    fur: () =>
      mirror(
        tile(21, 19, [
          "...wlwll..",
          ".wllwwllwl",
          "llwllllmlw",
          ".llmlmllll",
          "..mlmmmlml",
          "...md.mmmm",
          "....d.dmmd",
          ".......dd.",
        ]),
      ),
    silk: () =>
      mirror(
        tile(
          23,
          21,
          Array.from(
            { length: 14 },
            (_, i) => ".".repeat(Math.min(i, 6)) + "glmd",
          ),
        ),
      ),
    spire: () =>
      mirror(
        tile(22, 22, [
          "gg........",
          ".lg..g....",
          "..lg.gl...",
          "...lgglg..",
          "....llmmg.",
          ".....dglmg",
          ".......dgm",
          "........dg",
        ]),
      ),
    fan: () =>
      mirror(
        tile(22, 21, [
          "glg.......",
          ".llgg.....",
          "g.dllgg...",
          "lg.ddlmg..",
          ".llggddmg.",
          "...dlggllg",
          "....ddgmmg",
          "......ddmg",
        ]),
      ),
    chain: () =>
      mirror(
        tile(23, 21, [
          "g........",
          ".g.......",
          "..g......",
          "g..g.....",
          ".g..gg...",
          "..gg..gg.",
          "....gg..g",
          "......ggg",
        ]),
      ),
  }[p.cut]();
  const tabs = mirror(
    tile(
      24,
      30,
      Array.from(
        { length: 6 },
        (_, i) => ".".repeat((p.variant % 4) + 1) + (i % 2 === 0 ? "gg" : "dm"),
      ),
    ),
  );
  const flap =
    back || tier < 2
      ? ""
      : tile(
          28,
          39,
          Array.from({ length: 3 + tier + (p.variant % 5) }, (_, i) =>
            i === tier + 2 + (p.variant % 5)
              ? ".gggggg."
              : i === tier + 1 + (p.variant % 5)
                ? "glmrrmlg"
                : p.variant % 2
                  ? "gllmmdmg"
                  : "gmdllmdg",
          ),
          "tabard",
        );
  const chain =
    tier < 3
      ? ""
      : mirror(tile(21, 37, ["g.....g", ".g....g", "..g..g.", "...gg.."]));
  const crest =
    tier < 4
      ? ""
      : mirror(
          tile(26, 27, [
            "gg....",
            ".llg..",
            "..dlg.",
            "g..dll",
            ".gg..g",
            "...ggg",
          ]),
        );
  return (
    decoration +
    tabs +
    flap +
    chain +
    crest +
    (!back && tier === 5 ? tile(30, 40, [".gg.", "gwwg", "grrg", ".gg.", "..g."]) : "")
  );
}

export function headTrim(
  p: VisualProfile,
  tier: number,
  view: "front" | "back" | "side" | "diagonal" = "front",
) {
  const style = p.cut;
  const metal = p.head === "helmet" || p.head === "mask";
  const crestDetail =
    p.variant === 77
      ? tile(17, 2, [".g.g.", "glwlg", ".gmg.", "..g..", "..g.."])
      : "";
  const side = tile(
    9,
    5,
    {
      fur: ["..l..", "..wl.", ".lwml", "llmlm", ".lmmg", "lmmd.", ".md.."],
      wing: ["g....", "lg...", "llg..", ".llg.", "lgllg", ".llg.", "..dg."],
      mantle: [".g...", ".lg..", "..lg.", "..dg.", "..gg.", "..g.."],
      bastion: ["..ggg", "..gll", ".gllm", ".gmmg", ".dggd", ".dd.."],
      fan: [".g.g.", "glglg", ".lll.", ".mmg.", "..dg."],
      spire: [".g...", ".lg..", ".lg..", ".lmg.", ".glm.", "..dg."],
      chain: ["..ggg", "..gm.", ".ggg.", "..g..", "..g..", "..r.."],
      silk: ["..lg.", "..gm.", ".gll.", ".gm..", ".g...", "g...."],
    }[style],
  );
  const pair = (s: string) => {
    const reflected = '<g transform="translate(36 0) scale(-1 1)">' + s + "</g>";
    return view === "side" ? reflected : s + reflected;
  };
  const trim = p.shoulders === "asymmetric" ? side : pair(side);
  const crest = metal
    ? tile(
        13,
        1,
        [
          [".....g....", "...gglg...", "..glmmmg..", ".gllmmmdg."],
          ["..g....g..", "..lg..gl..", "..glgglg..", "...gllg..."],
          ["......ggg.", "....gllmmd", "...gmmddd.", "...gmd...."],
          [".....g....", "..g.glg.g.", "..lgllglg.", ".gllmlmmmg"],
        ][p.variant % 4],
      )
    : tile(
        14,
        5,
        [
          ["...gg...", "..gllg..", ".gdmmdg.", "gg.gr.gg"],
          ["g......g", "gg....gg", ".gllllg.", "..gggg.."],
          [".llllll.", ".gggggg.", "..lmdl..", "...gg..."],
          ["..g..g..", ".glgglg.", "g..gg..g", "...ll..."],
          ["...gl...", "..gmdl..", ".gl..gl.", "gg....gg"],
          [".......g", "....gggl", "..ggllm.", "ggllmd.."],
        ][p.variant % 6],
      );
  const gem =
    tier === 0 ? "" : tile(15, 5, [".gggg.", "glwwmg", ".grrg.", "..gg.."]);
  const tassel =
    tier < 3
      ? ""
      : pair(
          tile(9, 9, [".gg.", "gllg", ".gd.", ".g..", ".m..", ".l..", "..g."]),
        );
  const horns =
    tier < 4
      ? ""
      : pair(
          tile(
            7,
            1,
            metal
              ? [
                  "g.....",
                  "lg....",
                  "dlg...",
                  "dlg..g",
                  ".glggl",
                  "..glml",
                  "...dgd",
                ]
              : style === "silk" || style === "fur"
                ? [
                    ".....l",
                    "....lg",
                    "...llg",
                    "..lllm",
                    ".llmlm",
                    "llmmlm",
                    ".mlmdg",
                  ]
                : ["....g.", "..g.gl", "g.lglg", "lgllml", ".glmml", "..dgmd"],
          ),
        );
  if (view !== "front") {
    const band = view === "back" ? trim : pair(side);
    return (tier >= 2 ? band : "") + tassel + horns +
      (tier === 5 ? pair(tile(9, 0, ["g..g.", "lg.gl", ".grlg", "..gg."])) : "");
  }
  const clasp = tile(11, 6 + (Math.floor(p.variant / 6) % 3), sigils[p.motif]);
  return (
    (tier >= 2
      ? trim
      : p.variant % 2 && p.shoulders !== "asymmetric"
        ? side
        : "") +
    crest +
    crestDetail +
    clasp +
    gem +
    tassel +
    horns +
    (tier === 5
      ? tile(11, -1, [
          "g.....ww.....g",
          "lg...grrg...gl",
          ".lg.glwwlg.gl.",
          ".glgglrrlgglg.",
          "..gllgwwgllg..",
          "...gggllggg...",
          ".....gggg.....",
        ])
      : "")
  );
}

export function bracer(p: VisualProfile, tier: number, foot: boolean) {
  const x = foot ? 19 : 14,
    y = foot ? 49 : 29;
  const band = tile(
    x,
    y,
    [
      ["...lggggg", "..gllmmmd", ".gldddgg.", ".ddggg..."],
      [".g.....g.", ".lg...gl.", ".glggglm.", "..dlmmd.."],
      ["....ggg..", "..gglllmg", ".gllmmd..", "gldddg..."],
      ["..g....g.", "..lg..gl.", ".glggggg.", "..dgggd.."],
      ["..l...ll.", "..wl.llw.", ".llwlwlml", "llmlmmd.."],
    ][p.variant % 5],
  );
  const seam = tile(
    x + 1,
    y + 2,
    [
      ["l...g", ".g.g.", "..g.."],
      ["..gl.", "..lg.", "..gl."],
      ["..g..", ".gmg.", "..g.."],
      [".g.g.", "gl.gl", "g...g"],
    ][Math.floor(p.variant / 5) % 4],
  );
  const sole = tile(
    x,
    y + 6,
    [
      ["..gggg", ".dllll"],
      ["..g..g", ".gl..g", "lg...g"],
      ["gggg..", ".llgg.", "...llg"],
      [".ggggg", ".g...g", "..ggg."],
    ][Math.floor(p.variant / 20)],
  );
  return (
    band +
    seam +
    sole +
    (tier ? box(x + 1, y + 5, 5, 1, "g") : "") +
    (tier >= 2
      ? tile(x + 1, y + 1, ["..gg.", "glwmg", ".gmmd", "..dd."])
      : "") +
    (tier >= 3
      ? tile(x - 1, y - 2, ["g....", "gl...", ".glg.", ".dlmg", "..dg."])
      : "") +
    (tier >= 4
      ? tile(x - 1, y + 4, [".ggggg", "glmrmg", ".dggg.", ".dg..."])
      : "") +
    (tier === 5 ? tile(x, y + 7, [".g..g.", ".lggl.", "..ww.."]) : "")
  );
}
