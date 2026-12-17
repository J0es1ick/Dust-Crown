import type { EquipmentItem, GameSave, Rarity } from "../core/WorldTypes";

export function recordDiscovery(save: GameSave, item: EquipmentItem) {
  if (item.isVisualTestItem) return;
  const { templateId, rarity } = item;
  if (!save.discoveredItems.includes(templateId))
    save.discoveredItems.push(templateId);
  const variants = (save.discoveredRarities ??= {});
  const known = Object.prototype.hasOwnProperty.call(variants, templateId)
    ? variants[templateId]
    : [];
  if (!known.includes(rarity)) {
    Object.defineProperty(variants, templateId, {
      value: [...known, rarity],
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
}

export function mergeDiscoveries(previous: GameSave, next: GameSave) {
  const variants = new Map<string, Rarity[]>();
  for (const save of [previous, next]) {
    for (const [id, tiers] of Object.entries(save.discoveredRarities ?? {})) {
      variants.set(id, [...new Set([...(variants.get(id) ?? []), ...tiers])]);
    }
  }
  next.discoveredRarities = Object.fromEntries(variants);
}
