import { BattleDialog } from "../../features/battle/dialogs/BattleDialog/BattleDialog";
import { Suspense, lazy } from "react";
import {
  NarrativeDialog,
  SeasonDialog,
} from "../../features/world/WorldDialogs/WorldDialogs";
import { DialogVisibility } from "../../shared/ui/common";
import { useAppSelector } from "../state/GameContext";

const SettingsDialog = lazy(() =>
  import("../../features/settings/SettingsPage").then((module) => ({
    default: module.SettingsDialog,
  })),
);

const DungeonDialog = lazy(() =>
  import("../../features/battle/dialogs/DungeonDialog/DungeonDialog").then(
    (module) => ({
      default: module.DungeonDialog,
    }),
  ),
);
const EquipmentPickerDialog = lazy(() =>
  import("../../features/equipment/components/EquipmentDialogs/EquipmentDialogs").then(
    (module) => ({
      default: module.EquipmentPickerDialog,
    }),
  ),
);
const EquipmentComparisonDialog = lazy(() =>
  import("../../features/equipment/components/EquipmentDialogs/EquipmentDialogs").then(
    (module) => ({
      default: module.EquipmentComparisonDialog,
    }),
  ),
);
const NewChronicleDialog = lazy(() =>
  import("../../features/progression/NewChronicleDialog/NewChronicleDialog").then(
    (module) => ({ default: module.NewChronicleDialog }),
  ),
);
const BladeScene = lazy(
  () => import("../../features/map/components/DuelSection/BladeScene"),
);
const BannersDialog = lazy(
  () => import("../../features/banners/BannersDialog"),
);
const Crossing = lazy(() => import("../../features/traces/Crossing"));
const CrownScene = lazy(() => import("../../features/eternal/CrownScene"));
const QuestBook = lazy(() => import("../../features/quests/QuestBook"));
const Examine = lazy(() => import("../../features/traces/Examine"));
const TraceDialog = lazy(() => import("../../features/traces/TraceDialog"));
const FarewellDialog = lazy(
  () => import("../../features/world/components/FighterStories/FarewellDialog"),
);
const StoryDialog = lazy(() => import("../../features/onboarding/StoryDialog"));
const TutorialDialog = lazy(() =>
  import("../../features/onboarding/TutorialDialog/TutorialDialog").then(
    (module) => ({ default: module.TutorialDialog }),
  ),
);

export function DialogStack() {
  const dialogs = useAppSelector((state) => state.dialogs);
  return (
    <>
      {dialogs.map((dialog, index) => (
        <DialogVisibility.Provider
          value={index === dialogs.length - 1}
          key={dialog.kind}
        >
          <Suspense fallback={null}>
            {dialog.kind === "battle" ? (
              <BattleDialog />
            ) : dialog.kind === "settings" ? (
              <SettingsDialog />
            ) : dialog.kind === "dungeon" ? (
              <DungeonDialog />
            ) : dialog.kind === "equipment" ? (
              <EquipmentPickerDialog slot={dialog.slot} />
            ) : dialog.kind === "comparison" ? (
              <EquipmentComparisonDialog
                itemId={dialog.itemId}
                shopIndex={dialog.shopIndex}
              />
            ) : dialog.kind === "new-chronicle" ? (
              <NewChronicleDialog />
            ) : dialog.kind === "blade" ? (
              <BladeScene {...dialog} />
            ) : dialog.kind === "banners" ? (
              <BannersDialog front={dialog.front} />
            ) : dialog.kind === "crossing" ? (
              <Crossing />
            ) : dialog.kind === "eternal" ? (
              <CrownScene step={dialog.step} />
            ) : dialog.kind === "quests" ? (
              <QuestBook recap={dialog.recap} />
            ) : dialog.kind === "evidence" ? (
              <Examine item={dialog.item} />
            ) : dialog.kind === "trace" ? (
              <TraceDialog {...dialog} />
            ) : dialog.kind === "farewell" ? (
              <FarewellDialog />
            ) : dialog.kind === "story" ? (
              <StoryDialog />
            ) : dialog.kind === "tutorial" ? (
              <TutorialDialog id={dialog.id} firstVisit={dialog.firstVisit} />
            ) : dialog.kind === "season" ? (
              <SeasonDialog notice={dialog.notice} />
            ) : (
              <NarrativeDialog />
            )}
          </Suspense>
        </DialogVisibility.Provider>
      ))}
    </>
  );
}
