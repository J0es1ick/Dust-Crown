import {
  useProjection,
  type Facing,
  type VisitorAction,
} from "./useProjection";
import { equipmentIconMarkup, sprite } from "./SmallArt";
import { heroFigure } from "../../artwork/HeroFigure";
import { useMemo, type ComponentProps } from "react";
import { useUiPreferences } from "../../../../app/state/GameContext";
import {
  fighterAppearance,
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

export function dollState(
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

const nightMask = {
  mantle: "",
  mask: '<path fill="#191425" d="M22 18V7h2V4h3V2h10v2h3v3h2v11h-4v3H26v-3z"/><path fill="#523658" d="M24 13V6h4V4h9v2h2v6h-3V8h-8v5z"/><path fill="#c19b72" d="M25 9h3v1h8V9h3v6h-2v2h-2v2h-6v-2h-2v-2h-2z"/><path fill="#f3d9a8" d="M26 10h3v1h6v-1h2v5h-3v2h-4v-2h-4z"/><path fill="#291932" d="M26 11h4v2h-3v-1h-1zm8 0h4v1h-1v1h-3zm-3 4h2v2h-2z"/><path fill="#be463d" d="M31 6h2v4h-2z"/>',
};
const championMask = {
  ...nightMask,
  mask: nightMask.mask
    .replace("#523658", "#824229")
    .replace("#c19b72", "#d29135")
    .replace("#f3d9a8", "#ffed9d"),
};
export function CharacterModel({
  classId,
  items,
  appearance,
  className = "paper-doll",
  view = "preview",
  marks = [],
  facing = "front",
  masked,
  visitorAction,
  still,
  id,
}: {
  classId: HeroClass;
  items: readonly EquipmentItem[];
  appearance: HeroAppearance;
  className?: string;
  id?: string;
  marks?: readonly string[];
  facing?: Facing;
  masked?: boolean | "gold";
  visitorAction?: VisitorAction;
  still?: boolean;
  view?: "preview" | "portrait" | "map" | "arena" | "speaker";
}) {
  const project = useProjection(view === "arena" ? "combat" : facing);
  const portrait = view === "portrait" || view === "speaker";
  const slots = Object.fromEntries(
    items
      .filter(
        (item) => !portrait || item.slot === "head" || item.slot === "chest",
      )
      .map((item) => [item.slot, dollState(item, classId)]),
  );
  const signature = JSON.stringify(slots);
  const art = useMemo(() => {
    const markup =
      view === "map"
        ? sprite(classId, slots, appearance, marks)
        : heroFigure(
            classId,
            slots,
            appearance,
            portrait ? "portrait" : view,
            masked === "gold" ? championMask : masked ? nightMask : undefined,
            marks,
            project?.(classId, slots, appearance, marks, visitorAction),
            facing === "front" &&
              (visitorAction === "angry" || visitorAction === "laugh")
              ? visitorAction
              : undefined,
          );
    return still || view === "portrait" || view === "map"
      ? {
          children: (
            <img
              className={still ? "hero-figure" : undefined}
              alt=""
              decoding="async"
              draggable={false}
              src={spriteImage(markup)}
            />
          ),
        }
      : { dangerouslySetInnerHTML: { __html: markup } };
  }, [
    view,
    classId,
    signature,
    still,
    masked,
    visitorAction,
    facing,
    project,
    marks.join(),
    appearance.hairStyle,
    appearance.faceStyle,
    appearance.hairColor,
    appearance.beardStyle,
    appearance.eyeColor,
  ]);
  const Tag = portrait ? "span" : "div";
  return (
    <Tag
      aria-hidden={portrait || view === "map" || undefined}
      id={id}
      className={className}
      data-class={classId}
      data-facing={project ? facing : "front"}
      data-portrait={portrait ? classId : undefined}
      {...art}
    />
  );
}

export function CharacterArt(props: ComponentProps<typeof CharacterModel>) {
  const { hideHelmet } = useUiPreferences();
  return (
    <CharacterModel
      {...props}
      masked={props.masked && "gold"}
      items={
        hideHelmet
          ? props.items.filter((item) => item.slot !== "head")
          : props.items
      }
    />
  );
}

export function FighterArt({
  fighter,
  view = "portrait",
  bareheaded,
  facing,
  masked,
  visitorAction,
  still,
}: {
  still?: boolean;
  facing?: Facing;
  masked?: boolean;
  visitorAction?: VisitorAction;
  fighter: HeroProfile | EnemyProfile;
  bareheaded?: boolean;
  view?: "portrait" | "arena" | "dossier" | "visitor" | "speaker";
}) {
  const look = "mentorLook" in fighter ? fighter.mentorLook : undefined;
  const equipped = equipmentIndex(fighter).equipped;
  const appearance =
    "appearance" in fighter
      ? fighter.appearance
      : (look?.appearance ?? fighterAppearance(fighter.id));
  const Model = fighter.id === "hero" ? CharacterArt : CharacterModel;
  const classes = {
    portrait: "class-art",
    arena: "class-art full-body",
    dossier: "rival-figure",
    visitor: "place-sprite",
    speaker: "speaker-portrait",
  };
  return (
    <Model
      className={classes[view]}
      still={still}
      facing={facing}
      masked={masked}
      visitorAction={visitorAction}
      classId={fighter.classId}
      appearance={look?.silver ? { ...appearance, hairColor: 4 } : appearance}
      marks={fighter.scarIds}
      items={
        look || bareheaded || view === "speaker"
          ? equipped.filter((item) => item.slot !== "head")
          : equipped
      }
      view={view === "visitor" || view === "dossier" ? "preview" : view}
    />
  );
}
