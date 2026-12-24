import type {
  EquipmentItem,
  GameSave,
  WorldRelicRecord,
} from "../core/WorldTypes";

// The mechanical history determines a relic's power. Keep narrative entries separate.
export function markItem(s: GameSave, item: EquipmentItem, detail: string) {
  if (
    item.rarity !== "legendary" &&
    item.rarity !== "mythic" &&
    !item.worldRelicId
  )
    return;
  const entry = { cycle: s.legacy.cycle, day: s.worldDay, detail };
  const last = item.annals?.[item.annals.length - 1];
  if (
    last &&
    last.day === entry.day &&
    last.cycle === entry.cycle &&
    last.detail === detail
  )
    return;
  const rows = [...(item.annals ?? []), entry];
  if (rows.length > 24) rows.splice(1, rows.length - 24);
  item.annals = rows;
  if (item.worldRelicId) {
    const record = s.worldRelics?.find((r) => r.id === item.worldRelicId);
    if (record) record.item.annals = rows;
  }
}

export function biography(record: WorldRelicRecord, currentCycle: number) {
  const rows = [...(record.item.annals ?? [])];
  const transition = record.history.find((line) => /^Эпоха [0-9]+/u.test(line));
  let cycle = transition
    ? Math.max(1, Number(transition.match(/[0-9]+/)?.[0]) - 1)
    : currentCycle;
  for (const line of record.history) {
    const stamp = /^(День|Эпоха)\s+(\d+)\s*[:·]\s*(.+)$/u.exec(line);
    if (stamp?.[1] === "Эпоха") cycle = Number(stamp[2]);
    rows.push({
      cycle,
      day: stamp?.[1] === "День" ? Number(stamp[2]) : 0,
      detail: stamp?.[3] ?? line,
    });
  }
  return rows.sort((a, b) => a.cycle - b.cycle || a.day - b.day);
}
