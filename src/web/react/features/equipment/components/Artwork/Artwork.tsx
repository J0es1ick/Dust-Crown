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

export function CharacterModel({
  classId,
  items,
  appearance,
  className = "paper-doll",
  view = "preview",
  marks = [],
  facing = "front",
  visitorAction,
  id,
}: {
  classId: HeroClass;
  items: readonly EquipmentItem[];
  appearance: HeroAppearance;
  className?: string;
  id?: string;
  marks?: readonly string[];
  facing?: Facing;
  visitorAction?: VisitorAction;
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
            undefined,
            marks,
            project?.(classId, slots, appearance, marks, visitorAction),
            facing === "front" &&
              (visitorAction === "angry" || visitorAction === "laugh")
              ? visitorAction
              : undefined,
          );
    return view === "portrait" || view === "map"
      ? {
          children: (
            <img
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
  facing,
  visitorAction,
}: {
  facing?: Facing;
  visitorAction?: VisitorAction;
  fighter: HeroProfile | EnemyProfile;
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
      facing={facing}
      visitorAction={visitorAction}
      classId={fighter.classId}
      appearance={look?.silver ? { ...appearance, hairColor: 4 } : appearance}
      marks={fighter.scarIds}
      items={
        look || view === "speaker"
          ? equipped.filter((item) => item.slot !== "head")
          : equipped
      }
      view={view === "visitor" || view === "dossier" ? "preview" : view}
    />
  );
}
