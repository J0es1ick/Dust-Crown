import { ARENAS } from "../../catalogs/WorldCatalog";
import type { GameSave } from "../core/WorldTypes";

export function campaignStage(save: GameSave): number {
  return Math.min(ARENAS.length - 1, Math.max(0, save.hero.highestArena));
}

export function campaignMapSectionAvailable(
  section: string,
  save: GameSave,
): boolean {
  const stage = campaignStage(save);
  if (section === "bosses-section") return stage >= 1;
  if (section === "dungeons-section")
    return stage >= 1 || Boolean(save.activeExpedition);
  return true;
}

export const CAMPAIGN_STAGES = [
  {
    title: "Нижний город",
    opens: "Лавка, кузница, экспедиции и первый мастер",
  },
  {
    title: "Каменная дорога",
    opens: "Фракции, контракты и наследие снаряжения",
  },
  { title: "Медный берег", opens: "Школы и смена класса" },
  { title: "Красный зал", opens: "Мировые реликвии и Чёрная печать" },
  {
    title: "Стеклянный город",
    opens: "Королевское испытание и древнее хранилище",
  },
  { title: "Перед Короной", opens: "Борьба за вершину элиты" },
] as const;
