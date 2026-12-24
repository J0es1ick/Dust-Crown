import {
  bossFigure,
  opponentCostume,
} from "../src/web/react/features/equipment/components/Artwork/BossFigure";
import { makeProjection } from "../src/web/react/features/equipment/components/Artwork/Projection";
import { hemLayers } from "../src/web/react/features/equipment/components/Artwork/TurnedBody";
import {
  CLASS_DEFINITIONS,
  DUEL_BOSSES,
  DUNGEONS,
  EQUIPMENT_SETS,
  ITEM_TEMPLATES,
} from "../src/catalogs/WorldCatalog";
import {
  heroFigure,
  classFigure,
} from "../src/web/react/features/equipment/artwork/HeroFigure";
import {
  createEquipmentIcon,
  equipmentIconMarkup,
  sprite,
  renderCharacterIllustration,
} from "../src/web/react/features/equipment/components/Artwork/SmallArt";
import {
  rarityTier,
  itemStyle,
  profileFor,
  type DollEquipmentState,
} from "../src/web/react/features/equipment/artwork/CharacterIllustration";
import type {
  EquipmentSlot,
  HeroClass,
  Rarity,
} from "../src/gameplay/core/WorldTypes";

interface FakeElement {
  className: string;
  dataset: Record<string, string>;
  innerHTML: string;
  style: {
    values: Record<string, string>;
    setProperty(name: string, value: string): void;
  };
}

function fakeElement(): FakeElement {
  const values: Record<string, string> = {};
  return {
    className: "",
    dataset: {},
    innerHTML: "",
    style: {
      values,
      setProperty(name, value) {
        values[name] = value;
      },
    },
  };
}

function equipment(
  slot: EquipmentSlot,
  setId: string,
  rarity: Rarity = "common",
): DollEquipmentState {
  return {
    name: `${setId}-${slot}`,
    rarity,
    rarityColor: "#9a7650",
    setId,
    templateId: `${setId}-${slot}`,
  };
}

function render(
  slots: Partial<Record<EquipmentSlot, DollEquipmentState>>,
  classId: HeroClass = "Knight",
): string {
  const container = fakeElement();
  renderCharacterIllustration(
    container as unknown as HTMLElement,
    classId,
    slots,
  );
  return container.innerHTML;
}

function fittedSleevePaths(markup: string): string[] {
  return Array.from(
    markup.matchAll(/<g class="fitted-sleeve">([\s\S]*?)<\/g>/g),
    (m) => m[1],
  );
}

describe("2D character illustration contracts", () => {
  it("draws the equipped main and off hand once in both practice directions", () => {
    const projections = makeProjection();
    const look = { hairStyle: 0, faceStyle: 0 } as const;
    for (const id of Object.keys(CLASS_DEFINITIONS) as HeroClass[]) {
      const slots = {
        weapon: equipment("weapon", "wanderer", "epic"),
        offhand: equipment("offhand", "ink-marshal", "legendary"),
      };
      for (const view of ["side", "right"] as const) {
        const pose = projections[view]!(id, slots, look, [], "practice");
        const art = heroFigure(id, slots, look, "preview", undefined, [], pose);
        for (const item of Object.values(slots))
          expect(art.split("<title>" + item.name + "</title>")).toHaveLength(2);
        expect(art).toContain("drill-grip");
        expect(art).not.toContain('data-mount="back"');
        const empty = projections[view]!(id, {}, look, [], "practice");
        expect(
          heroFigure(id, {}, look, "preview", undefined, [], empty),
        ).not.toContain("drill-grip");
      }
    }
  });
  it("changes faces for banter in either direction and keeps the helmet above the face", () => {
    const projections = makeProjection();
    const look = { hairStyle: 0, faceStyle: 0 } as const;
    const slots = { head: equipment("head", "wanderer") };
    for (const view of ["diagonal", "quarterRight"] as const) {
      const expressions = ["laugh", "angry", "talk"] as const;
      const poses = expressions.map((mood) =>
        heroFigure(
          "Knight",
          slots,
          look,
          "preview",
          undefined,
          [],
          projections[view]!("Knight", slots, look, [], mood),
        ),
      );
      expect(new Set(poses).size).toBe(3);
      for (const pose of poses) {
        expect(pose).toMatch(/guest-expression|speaking-lips/);
        expect(pose.search(/guest-expression|speaking-lips/)).toBeLessThan(
          pose.indexOf('data-slot="head"'),
        );
      }
    }
  });
  it("keeps all hairstyles and beards distinct in both three-quarter views", () => {
    const projections = makeProjection();
    for (const view of ["diagonal", "quarterRight"] as const) {
      const drawings = new Set<string>();
      for (const hairStyle of [0, 1, 2, 3, 4, 5] as const) {
        for (const beardStyle of [0, 1, 2, 3, 4] as const) {
          const appearance = { hairStyle, beardStyle, faceStyle: 0 } as const;
          const projection = projections[view]!("Knight", {}, appearance, []);
          const art = heroFigure(
            "Knight",
            {},
            appearance,
            "preview",
            undefined,
            [],
            projection,
          );
          expect(art.includes('class="quarter-beard"')).toBe(beardStyle !== 0);
          drawings.add(art);
        }
      }
      expect(drawings.size).toBe(30);
    }
  });

  it("uses a single back hem and keeps the collar and engravings when turning", () => {
    const projections = makeProjection();
    const appearance = { hairStyle: 0, faceStyle: 0 } as const;
    for (const setId of ["wanderer", "ink-marshal", "crown-sovereign"]) {
      const slots = {
        chest: { ...equipment("chest", setId, "legendary"), relicTier: 2 },
      };
      for (const view of [
        "side",
        "right",
        "diagonal",
        "quarterRight",
        "rearRight",
        "rearLeft",
        "back",
      ] as const) {
        const art = heroFigure(
          "Knight",
          slots,
          appearance,
          "preview",
          undefined,
          [],
          projections[view]!("Knight", slots, appearance, []),
        );
        expect(art).toContain('class="relic-engraving"');
        expect(art).not.toMatch(/undefined|NaN/);
        if (view === "back" || view === "rearLeft" || view === "rearRight") {
          expect(art.match(/class="back-hem"/g)).toHaveLength(1);
          expect(art).toContain('class="back-collar"');
          const nape = art.indexOf('class="nape"');
          expect(nape).toBeGreaterThan(0);
          expect(nape).toBeLessThan(art.indexOf('class="back-collar"'));
          expect(art.indexOf('class="back-collar"')).toBeLessThan(
            art.indexOf('class="fighter-head"'),
          );
          expect(art).not.toMatch(/class="coat-(front|tail|skirt)"/);
        } else {
          expect(art).toContain('class="lapel"');
          expect(art).toContain('class="mantle"');
        }
      }
    }
  });

  it("keeps a continuous hem in profile for every coat length and rarity", () => {
    for (const set of EQUIPMENT_SETS) {
      for (const rarity of Object.keys(rarityTier) as Rarity[]) {
        const chest = equipment("chest", set.id, rarity);
        if (!profileFor(chest).coat) continue;
        const { front } = hemLayers({ chest }, true);
        const rows = new Map<number, Set<number>>();
        for (const [, left, top, width] of front.matchAll(
          /M(\d+) (\d+)h(\d+)v1/g,
        )) {
          const row = rows.get(+top) ?? new Set<number>();
          for (let x = +left; x < +left + +width; x++) row.add(x);
          rows.set(+top, row);
        }
        expect(rows.size).toBeGreaterThan(0);
        for (const row of rows.values()) {
          expect(row.size).toBe(Math.max(...row) - Math.min(...row) + 1);
        }
      }
    }
  });

  it("draws belt mounts below a cape and legs, and back mounts over the cape", () => {
    const projections = makeProjection();
    const appearance = { hairStyle: 0, faceStyle: 0 } as const;
    const slots = {
      chest: equipment("chest", "crown-sovereign"),
      weapon: equipment("weapon", "wanderer"),
      offhand: equipment("offhand", "wanderer"),
    };
    for (const id of Object.keys(CLASS_DEFINITIONS) as HeroClass[]) {
      const renderAngle = (angle: "back" | "combat" | "side" | "right") =>
        heroFigure(
          id,
          slots,
          appearance,
          angle === "combat" ? "arena" : "preview",
          undefined,
          [],
          projections[angle]!(id, slots, appearance, []),
        );
      const rear = renderAngle("back");
      const cape = rear.indexOf('class="cape-back"');
      expect(cape).toBeGreaterThan(0);
      if (id === "Gunsmith" || id === "Swordsman") {
        expect(rear.match(/data-mount="belt"/g)).toHaveLength(2);
        expect(rear.lastIndexOf('data-mount="belt"')).toBeLessThan(cape);
        const combat = renderAngle("combat");
        expect(combat).toContain('data-mount="belt"');
        expect(combat.lastIndexOf('data-mount="belt"')).toBeLessThan(
          combat.indexOf('class="lead-leg"'),
        );
        expect(renderAngle("right")).toContain('data-slot="weapon"');
        expect(renderAngle("right")).not.toContain('data-slot="offhand"');
        expect(renderAngle("side")).toContain('data-slot="offhand"');
        expect(renderAngle("side")).not.toContain('data-slot="weapon"');
      } else {
        expect(rear.match(/data-mount="back"/g)).toHaveLength(2);
        expect(rear.indexOf('data-mount="back"')).toBeGreaterThan(cape);
      }
    }
  });

  it("shows individual choices on the full figure and the map sprite", () => {
    for (const draw of [heroFigure, sprite]) {
      for (const [field, count] of [
        ["hairStyle", 6],
        ["beardStyle", 5],
        ["hairColor", 8],
        ["eyeColor", 6],
      ] as const) {
        const drawings = Array.from({ length: count }, (_, index) =>
          draw("Knight", {}, { hairStyle: 0, faceStyle: 0, [field]: index }),
        );
        expect(new Set(drawings).size).toBe(count);
      }
    }
  });

  it("renders each catalog set on every compatible class at both scales", () => {
    const palettes = new Set<string>();
    for (const set of EQUIPMENT_SETS) {
      const pieces = ITEM_TEMPLATES.filter((piece) => piece.setId === set.id);
      const slots = Object.fromEntries(
        pieces.map((piece) => [
          piece.slot,
          {
            ...equipment(piece.slot, set.id, "legendary"),
            templateId: piece.id,
            name: piece.name,
          },
        ]),
      );
      expect(Object.keys(slots).sort()).toEqual([
        "chest",
        "feet",
        "hands",
        "head",
        "offhand",
        "weapon",
      ]);
      const profile = profileFor(slots.chest);
      const style = itemStyle(slots.chest);
      palettes.add(style);
      for (const piece of Object.values(slots))
        expect(profileFor(piece)).toBe(profile);
      const classes =
        set.classes === "all"
          ? (Object.keys(CLASS_DEFINITIONS) as HeroClass[])
          : set.classes;
      for (const id of classes) {
        const art = [
          heroFigure(id, slots, { hairStyle: 0, faceStyle: 0 }),
          sprite(id, slots),
          heroFigure(id, slots, { hairStyle: 0, faceStyle: 0 }, "arena"),
        ];
        for (const preview of art.slice(0, 2)) {
          expect(preview.match(/class="weapon-mount"/g)).toHaveLength(2);
          expect(preview).not.toContain("floating-gear");
          expect(preview).not.toContain("hand-prop");
        }
        expect(art[2]).toContain("hand-prop");
        expect(art[2]).not.toContain("floating-gear");
        for (const markup of art) {
          expect(markup).not.toMatch(/undefined|NaN/);
          expect(markup.split('class="doll-slot"').length).toBe(7);
          expect(markup).toContain(style);
        }
      }
    }
    expect(palettes.size).toBe(EQUIPMENT_SETS.length);
  });
  it("changes the pixel geometry across sets and rarity levels without relying on colors", () => {
    const shapes = new Set<string>();
    for (const set of EQUIPMENT_SETS) {
      const classes =
        set.classes === "all"
          ? (Object.keys(CLASS_DEFINITIONS) as HeroClass[])
          : set.classes;
      const pieces = ITEM_TEMPLATES.filter((piece) => piece.setId === set.id);
      for (const id of classes) {
        // Each master has six different weapons, one for each class.
        const usable = pieces.filter(
          (p) =>
            !p.exclusiveToBoss ||
            p.slot !== "weapon" ||
            p.allowedClasses.includes(id),
        );
        expect(usable.map((p) => p.slot).sort()).toEqual([
          "chest",
          "feet",
          "hands",
          "head",
          "offhand",
          "weapon",
        ]);
        for (const { slot } of usable) {
          const tiers = new Set<string>();
          for (const rarity of Object.keys(rarityTier) as Rarity[]) {
            const icon = equipmentIconMarkup(
              slot,
              id,
              equipment(slot, set.id, rarity),
            );
            const geometry = icon.replace(
              / (?:fill|style|class|viewBox)="[^"]*"/g,
              "",
            );
            const key = [id, slot, rarity, geometry].join(":");
            if (shapes.has(key) || tiers.has(geometry))
              throw new Error(
                `Repeated shape for ${id} / ${set.id} / ${slot} / ${rarity}`,
              );
            shapes.add(key);
            tiers.add(geometry);
          }
        }
      }
    }
  });

  it("renders faction rewards with distinct palettes and silhouettes", () => {
    const variants = [
      "faction-wardens",
      "faction-company",
      "faction-ledger",
    ].map((setId) => render({ chest: equipment("chest", setId, "legendary") }));
    expect(new Set(variants).size).toBe(3);
    expect(
      new Set(
        variants.map(
          (markup) => markup.match(/--item-primary:(#[0-9a-f]{6})/i)?.[1],
        ),
      ).size,
    ).toBe(3);
  });
  it("adds restrained legacy engravings without changing the base body", () => {
    const chest = equipment("chest", "wanderer", "legendary");
    const plain = render({ chest });
    const awakened = render({
      chest: {
        ...chest,
        relicTier: 3,
        relicPath: "guard",
        appearanceVariant: "guard-3-legend-2",
      },
    });
    expect(plain).not.toContain('class="relic-engraving"');
    expect(awakened).toContain('class="relic-engraving" data-relic-tier="3"');
    expect(fittedSleevePaths(awakened)).toEqual(fittedSleevePaths(plain));
    expect(
      render({ chest: { ...chest, relicTier: 1, relicPath: "might" } }),
    ).not.toEqual(
      render({ chest: { ...chest, relicTier: 1, relicPath: "tempo" } }),
    );
  });

  it("renders one SVG illustration and never falls back to a canvas or 3D viewer", () => {
    const markup = render({
      chest: equipment("chest", "wanderer"),
      hands: equipment("hands", "wanderer"),
    });

    expect(markup).toContain('<svg class="character-illustration');
    expect(markup).toContain(" has-chest");
    expect(markup).toContain(" has-hands");
    expect(markup).not.toMatch(/<(?:canvas|model-viewer)\b/i);
    expect(markup).not.toMatch(/class="[^"]*character-3d/i);
  });

  it("exposes the hands flag only when gloves are equipped", () => {
    const bare = render({ chest: equipment("chest", "wanderer") });
    const gloved = render({ hands: equipment("hands", "wanderer") });

    expect(bare).not.toContain(" has-hands");
    expect(gloved).toContain(" has-hands");
    expect(gloved).toContain('data-slot="hands"');
  });

  it("renders a mythic hood as an open hood joined to a mantle, without helmet ornaments", () => {
    const markup = render({ head: equipment("head", "wanderer", "mythic") });
    expect(markup).toContain('class="hood-shell"');
    expect(markup.match(/class="hood-mantle"/g)).toHaveLength(2);
    expect(markup.match(/class="hood-mantle-panel"/g)).toHaveLength(2);
    expect(markup).toContain('class="sprite-eyes"');
    expect(markup).not.toContain("helmet-shell");
    expect(markup).not.toContain("helmet-crest");
    expect(markup).not.toContain("hood-face-shadow");
    expect(markup).not.toContain('class="mythic-flare"');
  });

  it("keeps the same anatomical fitted sleeve outline for every chest cut", () => {
    const representativeSets = [
      "wanderer",
      "argent",
      "ash-hunter",
      "comet",
      "lotus",
      "pilgrim",
    ];
    const pathsBySet = representativeSets.map((setId) =>
      fittedSleevePaths(render({ chest: equipment("chest", setId) })),
    );

    for (const paths of pathsBySet) expect(paths).toHaveLength(2);
    for (const paths of pathsBySet.slice(1))
      expect(paths).toEqual(pathsBySet[0]);
  });

  it("keeps chest collars under equipped helmets", () => {
    for (const setId of [
      "wanderer",
      "argent",
      "ash-hunter",
      "comet",
      "lotus",
      "pilgrim",
    ]) {
      const bareHead = render({ chest: equipment("chest", setId, "epic") });
      const coveredHead = render({
        chest: equipment("chest", setId, "epic"),
        head: equipment("head", setId, "epic"),
      });

      expect(bareHead).toContain('class="armor-collar"');
      expect(coveredHead).toContain('class="armor-collar"');
      expect(coveredHead.indexOf('data-slot="chest"')).toBeLessThan(
        coveredHead.indexOf('data-slot="head"'),
      );
    }
  });

  it("uses classic, raised and ceremonial collar silhouettes across sets", () => {
    expect(render({ chest: equipment("chest", "wanderer", "epic") })).toContain(
      "collar-high",
    );
    expect(
      render({ chest: equipment("chest", "ash-hunter", "epic") }),
    ).toContain("collar-panel");
    expect(render({ chest: equipment("chest", "argent", "epic") })).toContain(
      "collar-ceremonial",
    );
  });

  it("keeps a unique mask for each challenge and dungeon without disguising real rivals", () => {
    const masks = new Set<string>();
    for (const target of [...DUEL_BOSSES, ...DUNGEONS]) {
      const kind = target.kind === "boss" ? "boss" : "expedition";
      const design = opponentCostume(kind, target.id, { nodeKind: "boss" })!;
      const classId = target.kind === "boss" ? target.classId : "Knight";
      const preview = bossFigure(design.costume, design.rank, classId, false);
      const fight = bossFigure(design.costume, design.rank, classId, true);
      const mask = preview.match(/class="warden-mask"[^>]+><g>(.*?)<\/g>/)![1];
      expect(fight).toContain(mask);
      expect(fight).toContain('class="warden-mantle"');
      expect(fight).toContain('class="hand-prop"');
      expect(preview).toContain('class="weapon-mount"');
      for (const slot of ["head", "chest", "hands", "feet"])
        expect(fight).toContain('data-slot="' + slot + '"');
      masks.add(mask);
    }
    expect(masks.size).toBe(DUEL_BOSSES.length + DUNGEONS.length);
    expect(
      opponentCostume("expedition", "cellar", { nodeKind: "alternate-boss" })
        ?.rank,
    ).toBe("hidden");
    expect(
      opponentCostume("expedition", "cellar", { nodeKind: "rival" })?.rank,
    ).toBe("elite");
    expect(
      opponentCostume("expedition", "cellar", {
        nodeKind: "rival",
        persistentEnemyId: "npc",
      }),
    ).toBeUndefined();
    expect(opponentCostume("legacy-champion", "archive", {})).toBeUndefined();
  });

  it("extends asymmetric shoulder pieces beyond the common sleeve silhouette", () => {
    const markup = render({ chest: equipment("chest", "ash-hunter", "epic") });

    expect(markup.match(/class="asymmetric-shoulder"/g)).toHaveLength(1);
    expect(markup).toMatch(/class="asymmetric-shoulder"><path [^>]+M9 /);
  });

  it("keeps the large preview in sync with all six slots and removes coat tails when unequipped", () => {
    const slots = {
      chest: equipment("chest", "wanderer"),
      head: equipment("head", "argent"),
      hands: equipment("hands", "argent"),
      feet: equipment("feet", "wanderer"),
      weapon: equipment("weapon", "ronin"),
      offhand: equipment("offhand", "ronin"),
    };
    const appearance = { hairStyle: 1, faceStyle: 0 } as const;
    const art = heroFigure("Swordsman", slots, appearance);
    for (const slot of Object.keys(slots))
      expect(art).toContain('data-slot="' + slot + '"');
    expect(art).toContain('class="coat-tail"');
    expect(art).toContain('class="lapel"');
    expect(
      heroFigure("Swordsman", { ...slots, chest: undefined }, appearance),
    ).not.toContain('class="coat-tail"');
    expect(classFigure("Wizard")).toContain('class="orb"');
    expect(classFigure("Knight")).toContain('class="shield"');
  });
  it("keeps the coat lining and the cape independent of rarity and footwear", () => {
    for (const [set, coat, cape] of [
      ["wanderer", true, false],
      ["ashen-court", true, false],
      ["mist-watch", false, true],
      ["north-ranger", true, true],
      ["crown-sovereign", true, true],
      ["bastion", false, false],
    ] as const) {
      for (const rarity of ["common", "relic"] as const) {
        const chest = equipment("chest", set, rarity);
        const slots = { chest, feet: equipment("feet", "argent") };
        const appearance = { hairStyle: 0, faceStyle: 0 } as const;
        const small = sprite("Knight", slots, appearance);
        expect(small.includes('class="longcoat-back"')).toBe(coat);
        expect(small.includes('class="cape-back"')).toBe(cape);
        for (const view of ["preview", "arena"] as const) {
          const art = heroFigure("Knight", slots, appearance, view);
          expect(art.includes('class="cape-back"')).toBe(cape);
          expect(art.includes('class="coat-tail"')).toBe(coat);
          if (coat) {
            expect(art.indexOf('class="coat-tail"')).toBeLessThan(
              art.indexOf('class="sprite-legs"'),
            );
            expect(art.match(/class="coat-front"/g)).toHaveLength(2);
            if (cape)
              expect(art.indexOf('class="cape-back"')).toBeLessThan(
                art.indexOf('class="coat-tail"'),
              );
          }
        }
      }
    }
  });

  it("uses mirrored paired accessories and a shared pixel grid", () => {
    const markup = render(
      {
        weapon: equipment("weapon", "brass-storm", "legendary"),
        offhand: equipment("offhand", "brass-storm", "legendary"),
      },
      "Gunsmith",
    );
    expect(markup.match(/class="sidearm"/g)).toHaveLength(2);
    expect(markup).toContain('transform="translate(36 0) scale(-1 1)"');
    expect(markup).toContain('viewBox="0 0 36 36"');
    expect(markup).toContain('shape-rendering="crispEdges"');
  });

  it("gives every equipment set its own palette, including the new shared loot sets", () => {
    const setIds = [
      "wanderer",
      "pilgrim",
      "ash-hunter",
      "argent",
      "sun-guard",
      "moth",
      "thorn",
      "comet",
      "oracle",
      "stone-bell",
      "lotus",
      "brass-storm",
      "silent-machine",
      "moon-scar",
      "ronin",
      "bastion",
      "wind",
      "astral",
      "crane",
      "powder",
      "dusk",
      "verdigris",
      "kingfisher",
      "prism",
      "saffron",
      "cobalt",
      "jade-viper",
      "blood-regent",
      "north-ranger",
      "ink-marshal",
      "white-squall",
      "marsh-lanterns",
      "ivory-choir",
      "coal-dragoons",
      "black-tide",
    ];
    const primaryColors = setIds.map((setId) => {
      const markup = render({ chest: equipment("chest", setId, "rare") });
      const color = markup.match(/--item-primary:(#[0-9a-f]{6})/i)?.[1];
      expect(color).toBeDefined();
      return color;
    });

    expect(new Set(primaryColors).size).toBe(setIds.length);
  });

  it("gives the new shared sets distinct silhouettes and class-appropriate weapons", () => {
    const marsh = render({
      chest: equipment("chest", "marsh-lanterns", "epic"),
      head: equipment("head", "marsh-lanterns", "epic"),
    });
    expect(marsh).toContain("cape-back");
    expect(marsh).toContain("layered-shoulders");
    expect(marsh).toContain("hood-shell");

    const choir = render(
      {
        chest: equipment("chest", "ivory-choir", "legendary"),
        head: equipment("head", "ivory-choir", "legendary"),
      },
      "Wizard",
    );
    expect(choir).toContain("robe-cross");
    expect(choir).toContain("mask-cowl");
    expect(choir).toContain("collar-ceremonial");

    const dragoons = render({
      chest: equipment("chest", "coal-dragoons", "epic"),
      head: equipment("head", "coal-dragoons", "epic"),
    });
    expect(dragoons).toContain("longcoat-back");
    expect(dragoons).toContain("helmet-shell");
    expect(dragoons).toContain("pauldron-shoulders");

    const tide = render(
      {
        chest: equipment("chest", "black-tide", "epic"),
        head: equipment("head", "black-tide", "epic"),
      },
      "Archer",
    );
    expect(tide).toContain("cape-back");
    expect(tide).toContain("hood-shell");
    expect(tide).toContain("asymmetric-shoulder");

    expect(
      render(
        { weapon: equipment("weapon", "marsh-lanterns", "rare") },
        "Knight",
      ),
    ).toContain("scabbard");
    expect(
      render(
        { weapon: equipment("weapon", "marsh-lanterns", "rare") },
        "Archer",
      ),
    ).toContain("bow-limb");
    expect(
      render(
        { weapon: equipment("weapon", "marsh-lanterns", "rare") },
        "Gunsmith",
      ),
    ).toContain("sidearm");
  });

  it("draws selected coats as one long garment with front tails and a back panel", () => {
    for (const setId of [
      "wanderer",
      "ash-hunter",
      "brass-storm",
      "silent-machine",
      "moon-scar",
      "powder",
      "cobalt",
      "blood-regent",
      "north-ranger",
      "ink-marshal",
      "white-squall",
    ]) {
      const markup = render({ chest: equipment("chest", setId, "epic") });
      expect(markup).toContain("longcoat-back");
      expect(markup).toContain("longcoat-front-left");
      expect(markup).toContain("longcoat-front-right");
      expect(markup).toContain("longcoat-lapel");
    }

    const trueCape = render({ chest: equipment("chest", "moth", "legendary") });
    expect(trueCape).toContain("cape-back");
    expect(trueCape).not.toContain("longcoat-front-left");

    const wanderer = render({ chest: equipment("chest", "wanderer", "epic") });
    expect(wanderer).toContain("longcoat-waist");
    expect(wanderer.indexOf("longcoat-back")).toBeLessThan(
      wanderer.indexOf("sprite-legs"),
    );
    expect(wanderer.indexOf("longcoat-front-left")).toBeGreaterThan(
      wanderer.indexOf("sprite-legs"),
    );
    expect(wanderer.indexOf("longcoat-front-right")).toBeLessThan(
      wanderer.indexOf("sprite-face"),
    );
  });

  it("layers gloves over the chest while keeping leg equipment underneath it", () => {
    const markup = render({
      chest: equipment("chest", "wanderer", "epic"),
      hands: equipment("hands", "wanderer", "epic"),
      feet: equipment("feet", "wanderer", "epic"),
    });
    const feet = markup.indexOf('data-slot="feet"');
    const chest = markup.indexOf('data-slot="chest"');
    const hands = markup.indexOf('data-slot="hands"');

    expect(feet).toBeGreaterThan(-1);
    expect(chest).toBeGreaterThan(feet);
    expect(hands).toBeGreaterThan(chest);
  });

  it("frames the full hood mantle in head equipment icons", () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { createElement: () => fakeElement() },
    });

    try {
      const icon = createEquipmentIcon(
        "head",
        "Knight",
        "equipment-art",
        equipment("head", "wanderer", "mythic"),
      ) as unknown as FakeElement;
      const match = icon.innerHTML.match(/viewBox="([^"]+)"/);
      expect(match).not.toBeNull();

      const [x, y, width, height] = match![1].split(/\s+/).map(Number);
      expect(x).toBeLessThanOrEqual(9);
      expect(y).toBeLessThanOrEqual(1);
      expect(x + width).toBeGreaterThanOrEqual(27);
      expect(y + height).toBeGreaterThanOrEqual(18);
      expect(icon.innerHTML).toContain("hood-mantle");
    } finally {
      if (originalDocument)
        Object.defineProperty(globalThis, "document", originalDocument);
      else delete (globalThis as { document?: Document }).document;
    }
  });

  it("keeps the collar visible in chest equipment icons", () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { createElement: () => fakeElement() },
    });

    try {
      const icon = createEquipmentIcon(
        "chest",
        "Knight",
        "equipment-art",
        equipment("chest", "wanderer", "epic"),
      ) as unknown as FakeElement;
      expect(icon.innerHTML).toContain('class="armor-collar"');
      expect(icon.innerHTML).toContain('viewBox="6 13 24 19"');
    } finally {
      if (originalDocument)
        Object.defineProperty(globalThis, "document", originalDocument);
      else delete (globalThis as { document?: Document }).document;
    }
  });
});
