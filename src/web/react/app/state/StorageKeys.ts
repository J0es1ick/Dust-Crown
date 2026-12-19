export const SAVE_KEY = "dust-and-crown-save-v2";

export function hasCampaign(storage: Pick<Storage, "getItem">): boolean {
  return [SAVE_KEY, SAVE_KEY + ".backup", SAVE_KEY + ".temporary"].some(
    (key) => storage.getItem(key) !== null,
  );
}
