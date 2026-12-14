import { heroFigure } from "../../artwork/HeroFigure";
import { useMemo } from "react";
import {
  equipmentIconMarkup,
  fighterAppearance,
  sprite,
  spriteImage,
  type DollEquipmentState,
} from "../../artwork/CharacterIllustration";
import type {
  EnemyProfile,
  HeroProfile,
  EquipmentItem,
  EquipmentSlot,
  HeroAppearance,
  HeroClass,
} from "../../../../../../gameplay/core/WorldTypes";
import { equipmentIndex, rarityColors, visualClass } from "../../utils/model";

export type EquipmentVisual = Pick<
  EquipmentItem,
  | "name"
  | "templateId"
  | "rarity"
  | "setId"
  | "allowedClasses"
  | "relicTier"
  | "relicPath"
  | "appearanceVariant"
>;

function dollState(
  item: EquipmentVisual,
  classId: HeroClass,
): DollEquipmentState {
  return {
    name: item.name,
    templateId: item.templateId,
    rarity: item.rarity,
    rarityColor: rarityColors[item.rarity],
    setId: item.setId,
    visualClassId: visualClass(item, classId),
    relicTier: item.relicTier,
    relicPath: item.relicPath,
    appearanceVariant: item.appearanceVariant,
  };
}

export function EquipmentArt({
  item,
  slot,
  classId,
  className = "equipment-art",
}: {
  item?: EquipmentVisual;
  slot: EquipmentSlot;
  classId: HeroClass;
  className?: string;
}) {
  const state = item ? dollState(item, classId) : undefined;
  const signature = JSON.stringify(state);
  const art = useMemo(
    () => ({ __html: equipmentIconMarkup(slot, classId, state) }),
    [slot, classId, signature],
  );
  return (
    <span
      className={className}
      data-slot={slot}
      dangerouslySetInnerHTML={art}
    />
  );
}

export function CharacterArt({
  classId,
  items,
  appearance,
  className = "paper-doll",
  portrait = false,
  miniature = false,
  compact = false,
  id,
}: {
  classId: HeroClass;
  items: readonly EquipmentItem[];
  appearance: HeroAppearance;
  className?: string;
  id?: string;
  portrait?: boolean;
  miniature?: boolean;
  compact?: boolean;
}) {
  const slots = Object.fromEntries(
    items.map((item) => [item.slot, dollState(item, classId)]),
  );
  const signature = JSON.stringify(slots);
  const art = useMemo(() => {
    const markup =
      portrait || miniature
        ? sprite(classId, slots, appearance, portrait)
        : heroFigure(classId, slots, appearance);
    return portrait || compact
      ? { children: <img alt="" draggable={false} src={spriteImage(markup)} /> }
      : { dangerouslySetInnerHTML: { __html: markup } };
  }, [
    compact,
    classId,
    signature,
    appearance.hairStyle,
    appearance.faceStyle,
    appearance.hairColor,
    appearance.beardStyle,
    appearance.eyeColor,
    portrait,
    miniature,
  ]);
  const Tag = portrait ? "span" : "div";
  return (
    <Tag
      aria-hidden={portrait || compact || undefined}
      id={id}
      className={className}
      data-class={classId}
      data-portrait={portrait ? classId : undefined}
      {...art}
    />
  );
}

export function FighterArt({
  fighter,
  view = "portrait",
}: {
  fighter: HeroProfile | EnemyProfile;
  view?: "portrait" | "arena" | "dossier" | "visitor";
}) {
  const appearance =
    "appearance" in fighter
      ? fighter.appearance
      : fighterAppearance(fighter.id);
  const classes = {
    portrait: "class-art",
    arena: "class-art full-body",
    dossier: "rival-figure",
    visitor: "place-sprite",
  };
  return (
    <CharacterArt
      className={classes[view]}
      classId={fighter.classId}
      appearance={appearance}
      items={equipmentIndex(fighter).equipped}
      portrait={view === "portrait"}
      miniature={view === "visitor"}
      compact={view === "visitor"}
    />
  );
}
