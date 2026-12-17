import { useProjection } from "./useProjection";
import { memo, useMemo } from "react";
import type {
  HeroClass,
  PendingBattle,
} from "../../../../../../gameplay/core/WorldTypes";
import { heroFigure } from "../../artwork/HeroFigure";
import {
  fighterAppearance,
  itemStyle,
  type DollSlots,
} from "../../artwork/CharacterIllustration";
import { tile } from "../../artwork/Pixels";

const costumes = {
  "iron-widow": {
    armor: "boss-widow-mantle",
    trim: "argent",
    gem: "#f45d71",
    mask: [
      ".........ddd",
      ".......ddllm",
      "......dlllmm",
      "..d..dlmlmdm",
      "..lddmlmdldm",
      "...dmlmmddmd",
      "....dmlggggg",
      "...dlddmmdmd",
      "...dlmdmmddm",
      "..dlmdgddddd",
      "..dmmddrrrdm",
      "..dmmdlddddm",
      "..dmmdmlgmlm",
      "..dmmdmmglmg",
      "..dmd.dmdglg",
      "..dm...ddmgl",
      "..d.....ddmg",
      ".........ddd",
    ],
  },
  "red-abbot": {
    armor: "faction-ledger",
    trim: "lotus",
    gem: "#ff9752",
    mask: [
      "..........gg",
      ".........glg",
      "........gggg",
      ".......gdmmm",
      "......gmlmlm",
      ".....gmlmlmm",
      "....gggggdmm",
      "....dmmmdggg",
      "...dmlmssssd",
      "...dmmassssd",
      "...dmmagrggg",
      "...dmmasddds",
      "...dmmasssaa",
      "...dmlmdvvvd",
      "..dmlgmdhmhh",
      "..dmlgddhddh",
      ".dmmgd.dmhhm",
      ".dmmd...dmhm",
      ".........dmd",
    ],
  },
  clockmaker: {
    armor: "brass-storm",
    trim: "silent-machine",
    gem: "#9df9fb",
    mask: [
      ".......ddddd",
      "......dggggg",
      "......dgmlml",
      "......dgmmlm",
      "......dgmmlm",
      "......dgmggg",
      "....dddddddd",
      "...dgggggggg",
      ".....dmlmmmd",
      "....gggggdmm",
      "...gldrrlggg",
      "...glrrwlgmd",
      "...gglrlggml",
      "....dgggdgmm",
      ".....dmddllg",
      "......dmdmdm",
      ".......ddmdg",
      ".........ddd",
    ],
  },
  "nameless-duke": {
    armor: "crown-sovereign",
    trim: "blood-regent",
    gem: "#ed85ff",
    mask: [
      ".....g.....g",
      "g....g..g..g",
      "lg..dg..g.gl",
      "dgg.dlg.gglg",
      ".dlgdlggllgg",
      ".dlgmdgllggg",
      "..dglggggrrr",
      "...dmmlgggrl",
      "...dmmmdgggd",
      "...dldmmdgdm",
      "....dldddddm",
      "....dmgrrrdg",
      "....dmgddmdg",
      "....dmggdmdg",
      ".....dmgmmgg",
      "......dgdggm",
      ".......dddgm",
      ".........ddg",
    ],
  },
  cellar: {
    armor: "black-tide",
    trim: "verdigris",
    gem: "#5cf5dd",
    mask: [
      "..........rd",
      "..r......rrg",
      "..lr....rrgg",
      "..llr..rrggd",
      "..drlrdggdml",
      "...drlgdmlml",
      "...dglggmlmd",
      "..dmlmdgglll",
      "..ddmggddggg",
      "...dlmmddddd",
      "...dmlgrrrdg",
      "...dmldddmdg",
      "...dlmldldmg",
      "..dmldmldgdm",
      "..dmdmlgmmgr",
      "..dddmlgdglg",
      "....dmld.dgm",
      "....dmd...dd",
      "....dd......",
    ],
  },
  catacombs: {
    armor: "ivory-choir",
    trim: "stone-bell",
    gem: "#c6ff8c",
    mask: [
      "...g......dg",
      "...g.....dgg",
      "...dl...ddmm",
      "...dlg..dmmm",
      "....dggdmmmm",
      "....dggggmmm",
      ".....ddggggg",
      "....dlwwmmml",
      "....dwmwwwmm",
      "....dmmmmmml",
      "....dmddddmm",
      "....dmldrrdm",
      "....dmldddmd",
      ".....dmwmwmd",
      "......dmmmwm",
      ".......dmdmd",
      ".......dwdwd",
      "........dmdm",
      ".........ddd",
    ],
  },
  forge: {
    armor: "coal-dragoons",
    trim: "silent-machine",
    gem: "#ff9637",
    mask: [
      "....ddd.....",
      "...dmlmd..gg",
      "...dgmgd.dgk",
      "...dmmdgdgmd",
      "...dmmgggggg",
      "...dddmmmdml",
      "....dlllmdml",
      "...dllllmdml",
      "...dgggggggg",
      "...dmdmmmdml",
      "...ddddddddd",
      "...dgrrrwrrr",
      "...ddddddddd",
      "....dldldldl",
      "....dmdmdmdm",
      "....dmdmdmdm",
      ".....dgggggg",
      "......dlllll",
      ".......ddddd",
    ],
  },
  archive: {
    armor: "ashen-circuit",
    trim: "prism",
    gem: "#e397ff",
    mask: [
      ".........glg",
      "........glgd",
      ".......gldml",
      "......gldmml",
      ".....gldmmlm",
      "....gldmmmlg",
      "...gldmmmmlr",
      "...dldmmddlg",
      "...dmmdggggg",
      "..dmlgdmmddg",
      "..dlmgdddddd",
      "..dmgddrrrdd",
      "..dmgddddddd",
      ".dmlgddllddd",
      ".dmgddmdlggg",
      ".dmgddmmlddd",
      "dmlgddgmlggg",
      "dmgd..dggdml",
      "dgd....ddggg",
    ],
  },
  vault: {
    armor: "sun-guard",
    trim: "ashen-court",
    gem: "#fff99a",
    mask: [
      "g..........g",
      "lg...g...ggl",
      "dlg..lg.glgg",
      "dlgg.dlgglgg",
      ".dlggdlggldm",
      ".dglggggglgg",
      "..dgggggggrr",
      "...dddllgggg",
      "....dmlldggg",
      "....dmdmlgml",
      "....dmdddggg",
      "....dmgrrwdg",
      "....dmldddmg",
      "....dmgldgmg",
      ".....dmgldgg",
      "......dmgdlg",
      ".......dmmgg",
      ".........ddd",
    ],
  },
} as const;

type Costume = keyof typeof costumes;
type Rank = "guard" | "elite" | "lord" | "hidden";

export function opponentCostume(
  kind: PendingBattle["kind"],
  id: string,
  context: PendingBattle["context"],
): { costume: Costume; rank: Rank } | undefined {
  if (!Object.prototype.hasOwnProperty.call(costumes, id)) return;
  const costume = id as Costume;
  if (kind === "boss") return { costume, rank: "lord" };
  if (
    (kind !== "expedition" && kind !== "dungeon") ||
    context?.persistentEnemyId
  )
    return;
  const node = context?.nodeKind;
  return {
    costume,
    rank:
      node === "alternate-boss"
        ? "hidden"
        : node === "boss" || kind === "dungeon"
          ? "lord"
          : node === "elite" || node === "rival"
            ? "elite"
            : "guard",
  };
}

function mirror(half: string) {
  return half + '<g transform="translate(64) scale(-1 1)">' + half + "</g>";
}

export function bossFigure(
  costume: Costume,
  rank: Rank,
  classId: HeroClass,
  arena: boolean,
  project?: ReturnType<typeof useProjection>,
) {
  const { armor, trim, gem, mask } = costumes[costume];
  const hidden = rank === "hidden";
  const lord = rank === "lord" || hidden;
  const slots: DollSlots = {};
  for (const slot of [
    "head",
    "chest",
    "hands",
    "feet",
    "weapon",
    "offhand",
  ] as const) {
    const setId =
      slot === "chest" || slot === "head" || slot === "weapon" ? armor : trim;
    slots[slot] = {
      name: "",
      templateId: setId,
      setId,
      rarity: hidden
        ? "relic"
        : lord
          ? "mythic"
          : rank === "elite"
            ? "legendary"
            : "rare",
      rarityColor: gem,
    };
  }
  const appearance = fighterAppearance(costume);
  const visor = lord
    ? mask
    : rank === "elite"
      ? [
          "......dggggg",
          ".....dmlmlml",
          "....dmlmmmmd",
          "....dmlggggg",
          "....dmmddmmd",
          "....dldmddmg",
          "....dldddddg",
          "....dmgrrrdg",
          "....dmgdddmg",
          "....dmmdldmg",
          ".....dmmdldm",
          "......dmdlmm",
          ".......dddmm",
          "..........dd",
        ]
      : [
          ".......ddddd",
          "......dlmmml",
          ".....dlmmmml",
          ".....dgggggg",
          ".....dmlmmml",
          ".....dmmmmml",
          ".....ddddddd",
          ".....dgrrrdd",
          ".....dmdddmd",
          "......dmmmlm",
          ".......dmmdm",
          "........dddd",
        ];
  const maskArt = mirror(
    tile(20, 19 - visor.length, [...visor]) +
      (hidden
        ? tile(15, 0, [
            ".g.........",
            ".lg........",
            "..lg.......",
            "..dglg.....",
            "...dglggg..",
            "...ddrllggg",
            "....ddglrrr",
            "......ddggg",
            "........ddd",
          ])
        : ""),
  );
  const aura = hidden
    ? tile(1, 6, [
        "....r.........",
        "....w.........",
        "...rwr........",
        "....r.........",
        ".....r........",
        "....rr....r...",
        "....rr....r...",
        "...rlr...rr...",
        "...rwr..rlr...",
        "...rlr..rlr...",
        "....rr..rr....",
        ".....r..r.....",
      ])
    : "";
  const mantle = mirror(
    aura +
      (lord
        ? tile(4, 9, [
            "...g..........",
            "...lg.........",
            "...dlg........",
            "...dlmg.......",
            "....dlmg..g...",
            "....dlmgg.lg..",
            ".....dglggdlg.",
            ".....dmgllgglg",
            ".....dmgllmmgg",
            "......dgglllmg",
            "......ddmggggg",
            "........dddddd",
          ])
        : ""),
  );
  const art = heroFigure(
    classId,
    slots,
    appearance,
    arena ? "arena" : "preview",
    {
      mask:
        '<g class="warden-mask" data-slot="head" style="' +
        itemStyle(slots.head!) +
        '">' +
        maskArt +
        "</g>",
      mantle:
        '<g class="warden-mantle" style="' +
        itemStyle(slots.chest!) +
        '">' +
        mantle +
        "</g>",
    },
    [],
    project?.(classId, slots, appearance, []),
  );
  return art;
}

export const BossFigure = memo(function BossFigure({
  costume,
  rank,
  classId,
  arena = false,
}: {
  costume: Costume;
  rank: Rank;
  classId: HeroClass;
  arena?: boolean;
}) {
  const project = useProjection(arena ? "combat" : "front");
  const markup = useMemo(
    () => ({ __html: bossFigure(costume, rank, classId, arena, project) }),
    [costume, rank, classId, arena, project],
  );
  return (
    <div
      aria-hidden="true"
      className={arena ? "class-art full-body" : "boss-portrait"}
      data-costume={costume}
      data-rank={rank}
      dangerouslySetInnerHTML={markup}
    />
  );
});
