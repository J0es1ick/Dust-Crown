import type { HeroAppearance } from "./WorldTypes";

export function normalizeAppearance(
  raw?: Partial<HeroAppearance>,
): HeroAppearance {
  const appearance: HeroAppearance = { hairStyle: 0, faceStyle: 0 };
  for (const [key, max] of Object.entries({
    hairStyle: 5,
    faceStyle: 2,
    beardStyle: 4,
    hairColor: 7,
    eyeColor: 5,
  } satisfies Record<keyof HeroAppearance, number>)) {
    const value = raw?.[key as keyof HeroAppearance];
    if (
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= 0 &&
      value <= max
    )
      Object.assign(appearance, { [key]: value });
  }
  return appearance;
}
