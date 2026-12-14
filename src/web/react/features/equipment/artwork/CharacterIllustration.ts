import type {
  EquipmentSlot,
  HeroAppearance,
  HeroClass,
  Rarity,
} from "../../../../../gameplay/core/WorldTypes";

export interface DollEquipmentState {
  name: string;
  rarityColor: string;
  templateId: string;
  rarity: Rarity;
  setId?: string;
  visualClassId?: HeroClass;
  relicTier?: number;
  relicPath?: "might" | "guard" | "tempo";
  appearanceVariant?: string;
}

export type DollSlots = Partial<Record<EquipmentSlot, DollEquipmentState>>;
type ChestCut = "coat" | "plate" | "tunic" | "robe" | "haori" | "brigandine";
type HeadCut =
  "hood" | "helmet" | "mask" | "hat" | "circlet" | "goggles" | "headband";
type ShoulderCut = "soft" | "guard" | "pauldron" | "layered" | "asymmetric";
type CollarCut = "classic" | "high" | "ceremonial";
type Motif =
  | "road"
  | "cross"
  | "sun"
  | "wing"
  | "thorn"
  | "star"
  | "clock"
  | "bell"
  | "lotus"
  | "gear"
  | "moon"
  | "knot";

export interface VisualProfile {
  palette: number;
  chest: ChestCut;
  head: HeadCut;
  shoulders: ShoulderCut;
  motif: Motif;
  variant: number;
  outerwear?: "longcoat" | "cape";
  collar?: CollarCut;
}

const itemPalettes = [
  {
    primary: "#5b5043",
    secondary: "#93826a",
    dark: "#292722",
    accent: "#c9a868",
  },
  {
    primary: "#59646a",
    secondary: "#99a2a0",
    dark: "#293036",
    accent: "#d2a36b",
  },
  {
    primary: "#5a5550",
    secondary: "#8d7563",
    dark: "#2b2a28",
    accent: "#d28a5d",
  },
  {
    primary: "#687786",
    secondary: "#b3b6b0",
    dark: "#29343e",
    accent: "#d1b167",
  },
  {
    primary: "#a8782f",
    secondary: "#d0b46d",
    dark: "#4a351f",
    accent: "#e8d39c",
  },
  {
    primary: "#655268",
    secondary: "#968096",
    dark: "#302631",
    accent: "#d09a87",
  },
  {
    primary: "#486044",
    secondary: "#7b865c",
    dark: "#243226",
    accent: "#ce8c62",
  },
  {
    primary: "#3d3b5f",
    secondary: "#6f6380",
    dark: "#201f31",
    accent: "#c7c174",
  },
  {
    primary: "#3f6b6d",
    secondary: "#789398",
    dark: "#203637",
    accent: "#d49a62",
  },
  {
    primary: "#5b5c55",
    secondary: "#858976",
    dark: "#2d302c",
    accent: "#c59a52",
  },
  {
    primary: "#753f3e",
    secondary: "#a96d5b",
    dark: "#351f22",
    accent: "#d8b16b",
  },
  {
    primary: "#806a3b",
    secondary: "#5b6c72",
    dark: "#2d2b26",
    accent: "#e0bd68",
  },
  {
    primary: "#485b64",
    secondary: "#7d8c8e",
    dark: "#242b30",
    accent: "#cf7c63",
  },
  {
    primary: "#414c68",
    secondary: "#77718b",
    dark: "#222536",
    accent: "#d3c18d",
  },
  {
    primary: "#744b3e",
    secondary: "#a48568",
    dark: "#342824",
    accent: "#d4ba7c",
  },
  {
    primary: "#526577",
    secondary: "#8997a0",
    dark: "#26323a",
    accent: "#d0aa68",
  },
  {
    primary: "#64755c",
    secondary: "#91a89a",
    dark: "#2f4034",
    accent: "#9ec3cc",
  },
  {
    primary: "#4a5684",
    secondary: "#81799f",
    dark: "#242944",
    accent: "#d2ba69",
  },
  {
    primary: "#a89f86",
    secondary: "#d1c8ac",
    dark: "#34352f",
    accent: "#7f3432",
  },
  {
    primary: "#70483c",
    secondary: "#a46d50",
    dark: "#302522",
    accent: "#d4a45a",
  },
  {
    primary: "#465765",
    secondary: "#776373",
    dark: "#242b33",
    accent: "#ceae7a",
  },
  {
    primary: "#3f756d",
    secondary: "#a36b4c",
    dark: "#1f3936",
    accent: "#e0bc72",
  },
  {
    primary: "#2e638a",
    secondary: "#4c9792",
    dark: "#193447",
    accent: "#ea977c",
  },
  {
    primary: "#684f73",
    secondary: "#91b9a3",
    dark: "#31293e",
    accent: "#c8d56f",
  },
  {
    primary: "#b4772e",
    secondary: "#4d5680",
    dark: "#252b4c",
    accent: "#e7d8b2",
  },
  {
    primary: "#315681",
    secondary: "#d5c9ad",
    dark: "#192a40",
    accent: "#e38c45",
  },
  {
    primary: "#34705d",
    secondary: "#8e678c",
    dark: "#1e352f",
    accent: "#d4b96f",
  },
  {
    primary: "#68343b",
    secondary: "#a99d86",
    dark: "#211d20",
    accent: "#c39a55",
  },
  {
    primary: "#395660",
    secondary: "#74897c",
    dark: "#242b2c",
    accent: "#c59861",
  },
  {
    primary: "#2d3f5b",
    secondary: "#73434a",
    dark: "#181d27",
    accent: "#d1b76e",
  },
  {
    primary: "#b7b1a0",
    secondary: "#526976",
    dark: "#24282b",
    accent: "#a85d45",
  },
  {
    primary: "#6f675b",
    secondary: "#a79b82",
    dark: "#292724",
    accent: "#b66f4c",
  },
  {
    primary: "#315a72",
    secondary: "#8a9b94",
    dark: "#182d38",
    accent: "#d49a54",
  },
  {
    primary: "#704a52",
    secondary: "#b6aa91",
    dark: "#2d2227",
    accent: "#d2b56c",
  },
  {
    primary: "#506257",
    secondary: "#99927d",
    dark: "#26312c",
    accent: "#b98961",
  },
  {
    primary: "#4f5f68",
    secondary: "#8d806d",
    dark: "#252c31",
    accent: "#c9754f",
  },
  {
    primary: "#554566",
    secondary: "#7f8d86",
    dark: "#282331",
    accent: "#c89d5b",
  },
  {
    primary: "#35243f",
    secondary: "#d8c7a1",
    dark: "#15121a",
    accent: "#d6a93f",
  },
  {
    primary: "#4b5842",
    secondary: "#9b875f",
    dark: "#202722",
    accent: "#d6a64c",
  },
  {
    primary: "#c1b89d",
    secondary: "#617487",
    dark: "#29272a",
    accent: "#9d4b45",
  },
  {
    primary: "#7a3d32",
    secondary: "#334b5a",
    dark: "#211d1b",
    accent: "#d08a3f",
  },
  {
    primary: "#274f5d",
    secondary: "#70928a",
    dark: "#15262d",
    accent: "#c6b37a",
  },
  {
    primary: "#7d8176",
    secondary: "#c7b98f",
    dark: "#343b37",
    accent: "#b56d4b",
  },
  {
    primary: "#6f3038",
    secondary: "#c1a985",
    dark: "#271d22",
    accent: "#b88a3b",
  },
  {
    primary: "#315b7a",
    secondary: "#b9824f",
    dark: "#1d2f3d",
    accent: "#d7c688",
  },
  {
    primary: "#5a5361",
    secondary: "#979b9a",
    dark: "#25232a",
    accent: "#b69a65",
  },
  {
    primary: "#4b6871",
    secondary: "#8d7b89",
    dark: "#23363a",
    accent: "#c09b6d",
  },
  {
    primary: "#343957",
    secondary: "#6f806d",
    dark: "#1c1e2d",
    accent: "#c1b37a",
  },
  {
    primary: "#35776c",
    secondary: "#adcfbe",
    dark: "#203c42",
    accent: "#f5d485",
  },
  {
    primary: "#b0603f",
    secondary: "#e4a95c",
    dark: "#3f2a30",
    accent: "#6ec6be",
  },
  {
    primary: "#992f47",
    secondary: "#d86961",
    dark: "#301f33",
    accent: "#f5dda9",
  },
];

const profiles: Record<string, VisualProfile> = {
  "faction-wardens": {
    palette: 48,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "cross",
    variant: 60,
    outerwear: "cape",
    collar: "high",
  },
  "faction-company": {
    palette: 49,
    chest: "brigandine",
    head: "hood",
    shoulders: "asymmetric",
    motif: "knot",
    variant: 61,
    outerwear: "longcoat",
    collar: "classic",
  },
  "faction-ledger": {
    palette: 50,
    chest: "coat",
    head: "hat",
    shoulders: "guard",
    motif: "clock",
    variant: 62,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  wanderer: {
    palette: 0,
    chest: "coat",
    head: "hood",
    shoulders: "soft",
    motif: "road",
    variant: 0,
    outerwear: "longcoat",
    collar: "high",
  },
  pilgrim: {
    palette: 1,
    chest: "brigandine",
    head: "helmet",
    shoulders: "guard",
    motif: "cross",
    variant: 1,
  },
  "ash-hunter": {
    palette: 2,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 2,
    outerwear: "longcoat",
  },
  argent: {
    palette: 3,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "cross",
    variant: 3,
    collar: "ceremonial",
  },
  "sun-guard": {
    palette: 4,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "sun",
    variant: 4,
    collar: "ceremonial",
  },
  moth: {
    palette: 5,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 5,
    outerwear: "cape",
  },
  thorn: {
    palette: 6,
    chest: "tunic",
    head: "hood",
    shoulders: "guard",
    motif: "thorn",
    variant: 6,
  },
  comet: {
    palette: 7,
    chest: "robe",
    head: "circlet",
    shoulders: "layered",
    motif: "star",
    variant: 7,
  },
  oracle: {
    palette: 8,
    chest: "robe",
    head: "goggles",
    shoulders: "guard",
    motif: "clock",
    variant: 8,
  },
  "stone-bell": {
    palette: 9,
    chest: "brigandine",
    head: "headband",
    shoulders: "soft",
    motif: "bell",
    variant: 9,
  },
  lotus: {
    palette: 10,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "lotus",
    variant: 10,
  },
  "brass-storm": {
    palette: 11,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 11,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  "silent-machine": {
    palette: 12,
    chest: "brigandine",
    head: "mask",
    shoulders: "asymmetric",
    motif: "gear",
    variant: 12,
    outerwear: "longcoat",
    collar: "high",
  },
  "moon-scar": {
    palette: 13,
    chest: "coat",
    head: "mask",
    shoulders: "guard",
    motif: "moon",
    variant: 13,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  ronin: {
    palette: 14,
    chest: "haori",
    head: "hat",
    shoulders: "soft",
    motif: "knot",
    variant: 14,
  },
  bastion: {
    palette: 15,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "cross",
    variant: 15,
  },
  wind: {
    palette: 16,
    chest: "tunic",
    head: "mask",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 16,
  },
  astral: {
    palette: 17,
    chest: "robe",
    head: "circlet",
    shoulders: "layered",
    motif: "star",
    variant: 17,
  },
  crane: {
    palette: 18,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "wing",
    variant: 18,
  },
  powder: {
    palette: 19,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 19,
    outerwear: "longcoat",
  },
  dusk: {
    palette: 20,
    chest: "brigandine",
    head: "mask",
    shoulders: "asymmetric",
    motif: "moon",
    variant: 20,
  },
  verdigris: {
    palette: 21,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "knot",
    variant: 22,
  },
  kingfisher: {
    palette: 22,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 23,
  },
  prism: {
    palette: 23,
    chest: "robe",
    head: "circlet",
    shoulders: "asymmetric",
    motif: "star",
    variant: 27,
  },
  saffron: {
    palette: 24,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "sun",
    variant: 30,
  },
  cobalt: {
    palette: 25,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 32,
    outerwear: "longcoat",
    collar: "high",
  },
  "jade-viper": {
    palette: 26,
    chest: "haori",
    head: "mask",
    shoulders: "asymmetric",
    motif: "thorn",
    variant: 34,
  },
  "blood-regent": {
    palette: 27,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "cross",
    variant: 35,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  "north-ranger": {
    palette: 28,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 36,
    outerwear: "longcoat",
    collar: "high",
  },
  "ink-marshal": {
    palette: 29,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 37,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  "white-squall": {
    palette: 30,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "moon",
    variant: 38,
    outerwear: "longcoat",
    collar: "high",
  },
  "free-company": {
    palette: 31,
    chest: "coat",
    head: "hood",
    shoulders: "soft",
    motif: "road",
    variant: 41,
    outerwear: "longcoat",
    collar: "classic",
  },
  "storm-courier": {
    palette: 32,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 42,
    outerwear: "cape",
  },
  "duelist-oath": {
    palette: 33,
    chest: "brigandine",
    head: "mask",
    shoulders: "layered",
    motif: "cross",
    variant: 43,
    collar: "ceremonial",
  },
  "quiet-scholar": {
    palette: 34,
    chest: "robe",
    head: "hood",
    shoulders: "soft",
    motif: "knot",
    variant: 44,
    collar: "high",
  },
  "border-watch": {
    palette: 35,
    chest: "brigandine",
    head: "helmet",
    shoulders: "guard",
    motif: "road",
    variant: 45,
    collar: "classic",
  },
  "ashen-circuit": {
    palette: 36,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "gear",
    variant: 46,
    outerwear: "longcoat",
    collar: "high",
  },
  "marsh-lanterns": {
    palette: 38,
    chest: "brigandine",
    head: "hood",
    shoulders: "layered",
    motif: "bell",
    variant: 48,
    outerwear: "cape",
    collar: "high",
  },
  "ivory-choir": {
    palette: 39,
    chest: "robe",
    head: "mask",
    shoulders: "layered",
    motif: "knot",
    variant: 49,
    outerwear: "cape",
    collar: "ceremonial",
  },
  "coal-dragoons": {
    palette: 40,
    chest: "coat",
    head: "helmet",
    shoulders: "pauldron",
    motif: "gear",
    variant: 50,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  "black-tide": {
    palette: 41,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "moon",
    variant: 51,
    outerwear: "cape",
    collar: "high",
  },
  "salt-road": {
    palette: 42,
    chest: "coat",
    head: "hood",
    shoulders: "guard",
    motif: "road",
    variant: 52,
    outerwear: "longcoat",
    collar: "high",
  },
  "scarlet-archive": {
    palette: 43,
    chest: "brigandine",
    head: "mask",
    shoulders: "layered",
    motif: "knot",
    variant: 53,
    outerwear: "cape",
    collar: "ceremonial",
  },
  "blue-caravan": {
    palette: 44,
    chest: "tunic",
    head: "hat",
    shoulders: "soft",
    motif: "sun",
    variant: 54,
    collar: "classic",
  },
  "ashen-court": {
    palette: 45,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "cross",
    variant: 55,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
  "mist-watch": {
    palette: 46,
    chest: "tunic",
    head: "goggles",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 56,
    outerwear: "cape",
    collar: "high",
  },
  "moon-cloister": {
    palette: 47,
    chest: "haori",
    head: "hood",
    shoulders: "layered",
    motif: "moon",
    variant: 57,
    collar: "high",
  },
  "crown-sovereign": {
    palette: 37,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "sun",
    variant: 47,
    outerwear: "longcoat",
    collar: "ceremonial",
  },
};

export const rarityTier: Record<Rarity, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  legendary: 3,
  mythic: 4,
  relic: 5,
};

export function fighterAppearance(id: string): HeroAppearance {
  const hash = stableHash(id);
  const choices = [0, 1, 2] as const;
  return { hairStyle: choices[hash % 3], faceStyle: choices[(hash >>> 4) % 3] };
}
function stableHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function profileFor(state: DollEquipmentState): VisualProfile {
  if (state.templateId === "boss-widow-mantle")
    return {
      palette: 20,
      chest: "plate",
      head: "hood",
      shoulders: "layered",
      motif: "moon",
      variant: 31,
      outerwear: "cape",
    };
  const known =
    state.setId && Object.prototype.hasOwnProperty.call(profiles, state.setId)
      ? profiles[state.setId]
      : undefined;
  if (known) return known;
  const hash = stableHash(state.templateId);
  const chests: ChestCut[] = [
    "coat",
    "plate",
    "tunic",
    "robe",
    "haori",
    "brigandine",
  ];
  const heads: HeadCut[] = [
    "hood",
    "helmet",
    "mask",
    "hat",
    "circlet",
    "goggles",
    "headband",
  ];
  const shoulders: ShoulderCut[] = [
    "soft",
    "guard",
    "pauldron",
    "layered",
    "asymmetric",
  ];
  const motifs: Motif[] = [
    "road",
    "cross",
    "sun",
    "wing",
    "thorn",
    "star",
    "clock",
    "bell",
    "lotus",
    "gear",
    "moon",
    "knot",
  ];
  return {
    palette: hash % itemPalettes.length,
    chest: chests[hash % chests.length],
    head: heads[(hash >>> 3) % heads.length],
    shoulders: shoulders[(hash >>> 5) % shoulders.length],
    motif: motifs[(hash >>> 7) % motifs.length],
    variant: hash % 37,
  };
}

export function itemStyle(state: DollEquipmentState): string {
  const palette = itemPalettes[profileFor(state).palette];
  return [
    `--item-primary:${palette.primary}`,
    `--item-secondary:${palette.secondary}`,
    `--item-dark:${palette.dark}`,
    `--item-accent:${palette.accent}`,
    `--rarity-color:${state.rarityColor}`,
  ].join(";");
}

const inks: Record<string, string> = {
  d: "var(--item-dark)",
  m: "var(--item-primary)",
  l: "var(--item-secondary)",
  g: "var(--item-accent)",
  r: "var(--rarity-color)",
  k: "#303140",
  s: "#f6c6a0",
  a: "#cf8769",
  p: "#e9937c",
  w: "#fff0c1",
  b: "#65454a",
  h: "#b0764e",
  t: "#515567",
  H: "var(--hair)",
  G: "var(--glint)",
  u: "#a05c4f",
  v: "#ffd9ae",
  n: "#1e2432",
  e: "#494659",
  f: "#686579",
  c: "#fff6de",
  o: "#d89961",
};
export function box(
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  tag = "",
): string {
  return `<rect ${tag ? 'class="' + tag + '" ' : ""}x="${x}" y="${y}" width="${width}" height="${height}" fill="${inks[color] ?? color}"/>`;
}
export function tile(x: number, y: number, rows: string[], tag = "") {
  const paths = new Map<string, string>();
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length;) {
      const key = row[i];
      let end = i + 1;
      while (row[end] === key) end++;
      if (key !== ".")
        paths.set(
          key,
          (paths.get(key) ?? "") +
            `M${x + i} ${y + j}h${end - i}v1h-${end - i}z`,
        );
      i = end;
    }
  });
  return (
    `<g${tag ? ' class="' + tag + '"' : ""}>` +
    Array.from(
      paths,
      ([key, path]) => `<path fill="${inks[key]}" d="${path}"/>`,
    ).join("") +
    "</g>"
  );
}
function mirror(shape: string) {
  return `<g transform="translate(36 0) scale(-1 1)">${shape}</g>`;
}
function pair(shape: string) {
  return shape + mirror(shape);
}
export const looks: Record<
  HeroClass,
  [string, string, string, string, string, string]
> = {
  Knight: ["#414960", "#8190aa", "#b9cada", "#ffcb71", "#5d3935", "#9c6045"],
  Archer: ["#284642", "#508568", "#9bb87b", "#ffd38a", "#874730", "#d77e48"],
  Wizard: ["#443f66", "#70629d", "#b4a1db", "#f4cd81", "#4a364b", "#836186"],
  Monk: ["#873e32", "#d27a42", "#f3ac5b", "#ffe7a4", "#3c2d32", "#785042"],
  Gunsmith: ["#463345", "#97624a", "#e09558", "#ffda80", "#4b383c", "#916148"],
  Swordsman: ["#30364e", "#486c87", "#74b2b1", "#f17860", "#272738", "#45445c"],
};
export const hairColors = [
  ["#202237", "#494e65"],
  ["#543332", "#935743"],
  ["#9a482c", "#e9864e"],
  ["#c08c4b", "#f9d689"],
  ["#9b9ba3", "#e6e5d7"],
  ["#652845", "#b84462"],
  ["#414178", "#8078c6"],
  ["#235051", "#5b9c89"],
] as const;
export const eyeColors = [
  "#231f31",
  "#924722",
  "#347bca",
  "#13865e",
  "#9855b6",
  "#d58b23",
] as const;
export function baseStyle(id: HeroClass, appearance: HeroAppearance) {
  const [, , , , base, shine] = looks[id];
  const [hair, glint] = (appearance.hairColor === undefined
    ? undefined
    : hairColors[appearance.hairColor]) ?? [base, shine];
  const iris = eyeColors[appearance.eyeColor ?? 0] ?? eyeColors[0];
  return "--hair:" + hair + ";--glint:" + glint + ";--iris:" + iris;
}
function miniBeard(id: HeroClass, appearance: HeroAppearance) {
  const kind = appearance.beardStyle ?? (id === "Gunsmith" ? 2 : 0);
  if (!kind) return "";
  return tile(
    13,
    14,
    kind === 1
      ? ["..HH..HH..", ".H......H."]
      : kind === 2
        ? ["H........H", ".HHHHHHHH.", "...HHHH..."]
        : kind === 3
          ? ["..HHHHHH..", "...H..H...", "...HHHH...", "....HH...."]
          : [
              "HH.HHHH.HH",
              "HHH....HHH",
              ".HHHHHHHH.",
              "..HHGGHH..",
              "...HHHH...",
            ],
  );
}
function face(id: HeroClass, appearance: HeroAppearance, covered: boolean) {
  const hair = "var(--hair)",
    shine = "var(--glint)";
  const long = appearance.hairStyle === 2;
  const swept = appearance.hairStyle === 1;
  const top =
    covered || appearance.hairStyle === 5
      ? ""
      : appearance.hairStyle === 3
        ? box(14, 3, 7, 3, hair) +
          box(12, 6, 12, 3, hair) +
          box(15, 4, 4, 1, shine) +
          box(12, 9, 2, 2, hair)
        : appearance.hairStyle === 4
          ? box(12, 5, 12, 4, hair) +
            box(14, 4, 8, 2, hair) +
            box(11, 7, 3, 4, hair) +
            box(21, 8, 4, 3, hair) +
            box(14, 5, 4, 1, shine) +
            box(18, 9, 3, 2, hair)
          : box(11, 5, 14, 4, hair) +
            box(13, 4, 10, 1, hair) +
            box(12, 9, 3, 1, hair) +
            box(20, 9, 4, 1, hair) +
            box(12, 6, 6, 1, shine) +
            box(18, 5, 3, 1, shine) +
            (swept
              ? box(11, 3, 9, 3, hair) +
                box(9, 3, 4, 1, hair) +
                box(12, 4, 5, 1, shine) +
                box(13, 8, 7, 1, "s")
              : long
                ? box(10, 6, 2, 12, hair) +
                  box(24, 6, 2, 12, hair) +
                  box(11, 7, 1, 8, shine) +
                  box(15, 9, 1, 2, hair)
                : box(16, 8, 3, 2, hair) + box(16, 10, 1, 1, hair));
  return (
    '<g class="sprite-face">' +
    box(12, 7, 12, 8, "s") +
    box(14, 15, 8, 1, "s") +
    box(15, 16, 6, 1, "a") +
    pair(
      box(11, 12, 1, 2, "a") +
        (appearance.hairStyle === 5 ? "" : box(11, 8, 2, 4, hair)) +
        box(13, 13, 2, 1, "p"),
    ) +
    box(22, 9, 1, 3, "a") +
    box(17, 14, 2, 1, "a") +
    '<g class="sprite-eyes">' +
    pair(box(14, 11, 1, 2, "var(--iris)")) +
    "</g>" +
    (appearance.faceStyle === 1
      ? box(13, 10, 3, 1, hair) + box(20, 10, 3, 1, hair)
      : appearance.faceStyle === 2
        ? box(15, 12, 1, 2, "a") + box(16, 11, 1, 1, "a")
        : "") +
    miniBeard(id, appearance) +
    top +
    "</g>"
  );
}
export const sigils: Record<Motif, string[]> = {
  road: ["g..g", ".gg.", "g..g"],
  cross: [".gg.", "gggg", ".gg."],
  sun: [".gg.", "gwwg", ".gg."],
  wing: ["g..g", "gggg", ".ww."],
  thorn: ["gg..", ".gg.", "..gg"],
  star: ["g..g", ".ww.", "g..g"],
  clock: ["gggg", ".ww.", "gggg"],
  bell: [".gg.", "gggg", "w..w"],
  lotus: ["g..g", "gwwg", ".gg."],
  gear: [".gg.", "g..g", ".gg."],
  moon: [".gg.", "g...", "ggg."],
  knot: ["gg.g", "g..g", "g.gg"],
};
function chestBack(profile: VisualProfile, tier: number) {
  if (!profile.outerwear && !["robe", "haori", "coat"].includes(profile.chest))
    return "";
  const cape = profile.outerwear === "cape";
  return (
    `<g class="${cape ? "cape-back" : profile.outerwear === "longcoat" ? "longcoat-back" : "coat-back"}">` +
    pair(
      box(11, 18, 7, 12, "d") +
        box(10, 24, 2, 6, "m") +
        box(10, 29, 5, 1, tier > 1 ? "g" : "l") +
        (cape
          ? box(8, 26, 3, 4, "m") +
            box(8, 29, 3, 1, "g") +
            box(7, 28, 2, 1, "l")
          : ""),
    ) +
    "</g>"
  );
}
function chestFront(p: VisualProfile, tier: number) {
  const collar =
    p.collar ??
    (p.chest === "plate"
      ? "ceremonial"
      : p.chest === "robe"
        ? "high"
        : "classic");
  const sleeves = tile(
    10,
    18,
    [".lll", "lmmm", "mmmd", "mmdd", "llld"],
    "fitted-sleeve",
  );
  const shoulders =
    p.shoulders === "soft"
      ? ""
      : p.shoulders === "asymmetric"
        ? tile(
            9,
            17,
            ["..ggg", ".lllm", "llmmd", "mmmdd", "ggggg"],
            "asymmetric-shoulder",
          ) + box(22, 18, 4, 2, "m")
        : pair(
            tile(
              9,
              17,
              p.shoulders === "layered"
                ? ["..lll", ".llmm", ".mmmd", "lllmd", "mmmdd", "ggggg"]
                : p.shoulders === "pauldron"
                  ? [".gggg", "llmmm", "lmmmd", "mmmdd", "ggggg"]
                  : ["..lll", ".lmmm", ".mmdd"],
              p.shoulders + "-shoulders",
            ),
          );
  const coat =
    p.outerwear === "longcoat"
      ? '<g class="longcoat-front-left">' +
        tile(11, 25, ["..lmm", "..lmm", ".lmmd", ".mmd.", "lgd.."]) +
        '</g><g class="longcoat-front-right">' +
        mirror(tile(11, 25, ["..gmm", "..gmd", ".gmdd", ".mdd.", "ggd.."])) +
        "</g>" +
        pair(box(14, 18, 1, 5, "l", "longcoat-lapel"))
      : "";
  const cuts: Record<ChestCut, string> = {
    plate:
      pair(tile(14, 19, ["llmm", "lmmd", "mmdm", "ddmm", "lllm"])) +
      pair(box(13, 25, 4, 2, "l")),
    tunic: box(14, 24, 8, 3, "m") + box(14, 26, 8, 1, "l"),
    brigandine:
      pair(tile(14, 19, ["lmlm", "mmmm", "mlml", "mmmm", "lmlm"])) +
      box(14, 25, 8, 2, "d"),
    haori:
      tile(
        14,
        18,
        [
          "lg....gl",
          ".lg..gl.",
          "..lggl..",
          "...gl...",
          "..gl....",
          "..g.....",
        ],
        "haori-left",
      ) + pair(box(13, 25, 4, 3, "m") + box(13, 25, 1, 3, "g")),
    coat: pair(box(14, 19, 1, 6, "d") + box(15, 20, 1, 4, "l")),
    robe:
      tile(
        14,
        18,
        [
          "l......g",
          ".l....g.",
          "..l..g..",
          "...gg...",
          "..g..l..",
          ".g....l.",
        ],
        "robe-cross",
      ) +
      box(13, 24, 10, 5, "m") +
      box(13, 28, 10, 1, "g") +
      box(17, 25, 2, 4, "l"),
  };
  return (
    pair(sleeves) +
    box(13, 17, 10, 9, "d") +
    box(14, 17, 8, 7, "m") +
    box(14, 18, 2, 5, "l") +
    cuts[p.chest] +
    coat +
    shoulders +
    '<g class="armor-collar">' +
    pair(
      box(13, 17, 5, 1, "d", "collar-panel") +
        (collar === "high"
          ? box(13, 16, 3, 2, "l", "collar-high")
          : collar === "ceremonial"
            ? tile(12, 15, ["g..", "lg.", "mlg"], "collar-ceremonial")
            : ""),
    ) +
    "</g>" +
    box(13, 24, 10, 1, "b", "longcoat-waist") +
    box(17, 24, 2, 1, "g") +
    tile(16, 20, sigils[p.motif], "armor-sigil") +
    (tier ? pair(box(10, 19, 1, 1, "r")) : "") +
    (tier >= 3 ? pair(box(13, 17, 3, 1, "g") + box(14, 23, 2, 1, "g")) : "")
  );
}
export function headFront(p: VisualProfile, tier: number) {
  const gem = box(17, 7, 2, 2, tier > 0 ? "r" : "g") + box(17, 7, 1, 1, "w");
  const crown =
    box(12, 5, 12, 4, "m") +
    box(14, 4, 8, 1, "l") +
    box(13, 5, 4, 1, "l") +
    box(11, 8, 14, 1, "d");
  const wing = tier >= 2 ? pair(tile(9, 5, ["g..", "lg.", ".lg"])) : "";
  switch (p.head) {
    case "hood":
      return (
        '<g class="hood-shell">' +
        crown +
        pair(
          tile(
            10,
            6,
            [
              ".lll.",
              ".lmmm",
              "lmmdd",
              "lmd..",
              "lmd..",
              "mmd..",
              "mmd..",
              "mmd..",
              "mmd..",
              "dmm..",
              "..dm.",
            ],
            "hood-mantle",
          ),
        ) +
        pair(
          box(12, 16, 4, 2, "m", "hood-mantle-panel") + box(13, 17, 4, 1, "l"),
        ) +
        (tier > 1 ? gem : "") +
        "</g>"
      );
    case "helmet":
      return (
        '<g class="helmet-shell">' +
        crown +
        box(11, 6, 14, 4, "m") +
        box(12, 6, 3, 3, "l") +
        box(11, 9, 14, 1, "g") +
        pair(
          box(11, 10, 2, 5, "d") +
            box(11, 10, 1, 4, "l") +
            box(13, 14, 2, 1, "m"),
        ) +
        box(17, 5, 2, 8, "l") +
        gem +
        wing +
        (p.variant % 2 === 1
          ? tile(
              15,
              1,
              ["...gggg", "..gggmm", "..gg...", "..mm..."],
              "helmet-crest",
            )
          : box(16, 3, 4, 1, "g")) +
        "</g>"
      );
    case "mask":
      return (
        '<g class="mask-cowl">' +
        crown +
        pair(box(11, 8, 2, 7, "d")) +
        box(13, 13, 10, 3, "m") +
        box(15, 16, 6, 1, "d") +
        box(17, 13, 2, 3, "g") +
        gem +
        wing +
        "</g>"
      );
    case "hat":
      return (
        crown +
        box(9, 8, 18, 2, "d") +
        box(8, 8, 20, 1, "l") +
        box(12, 7, 12, 1, "g") +
        box(13, 4, 9, 3, "m") +
        box(15, 3, 6, 2, "l") +
        gem
      );
    case "circlet":
      return pair(box(11, 8, 6, 1, "g") + box(13, 7, 1, 1, "l")) + gem + wing;
    case "goggles":
      return (
        box(11, 7, 14, 2, "d", "goggle-strap") +
        pair(tile(12, 6, ["ggggg", "gwlmg", "glmmd", "dgddd"]))
      );
    case "headband":
      return (
        box(11, 8, 14, 2, "m") +
        box(12, 8, 12, 1, "l") +
        box(22, 8, 2, 2, "g") +
        tile(25, 9, ["mm..", ".mm.", "..mm", ".l.."]) +
        (tier >= 2 ? gem : "")
      );
  }
}

function heldItem(
  p: VisualProfile,
  id: HeroClass,
  offhand: boolean,
  tier: number,
) {
  const jewel = tier >= 2 ? "r" : "g";
  const charm = box(8, 21, 1, 1, jewel);
  if (offhand) {
    if (id === "Knight")
      return (
        tile(
          22,
          20,
          [
            ".gggggg.",
            "glllllmg",
            "glmmmmmg",
            "gmmmmmdg",
            "gmmmmmdg",
            "gmmmmmdg",
            ".gmmmdg.",
            "..gmdg..",
            "...gg...",
          ],
          "shield",
        ) + tile(24, 22, sigils[p.motif])
      );
    if (id === "Wizard")
      return (
        tile(
          23,
          18,
          ["..ww..", ".wllg.", "wlmmmg", "glmmmd", ".gmmd.", "..dd.."],
          "orb",
        ) + box(25, 20, 1, 1, jewel)
      );
    if (id === "Monk")
      return tile(
        23,
        22,
        [".g.g.", "g...g", "g...g", ".g.g.", "..g..", "..r.."],
        "beads",
      );
    if (id === "Archer")
      return tile(
        24,
        12,
        [
          "l..g.l",
          "l.gl.l",
          ".l.l.l",
          ".l.l.l",
          ".ggggg",
          ".lmmmd",
          ".lmmmd",
          ".lmmd.",
          ".lmmd.",
          ".lmmd.",
          "..gg..",
        ],
        "quiver",
      );
  }
  let art: string;
  if (id === "Wizard")
    art =
      box(8, 13, 1, 19, "h") +
      tile(
        6,
        9,
        ["..w..", ".wlg.", "wlmlg", ".gmg.", "g.d.g", ".gdg.", "..g.."],
        "staff",
      ) +
      box(8, 11, 1, 1, jewel);
  else if (id === "Monk")
    art = box(8, 14, 1, 17, "m") + pairTip(14) + pairTip(29);
  else if (id === "Archer")
    art = tile(
      5,
      14,
      [
        "....g.",
        "...lh.",
        "..lh.h",
        ".lh..h",
        ".lh..h",
        "lh...h",
        "lh...h",
        "lh...h",
        "gh...h",
        "gh...h",
        "lh...h",
        "lh...h",
        ".lh..h",
        ".lh..h",
        "..lh.h",
        "...lh.",
        "....g.",
      ],
      "bow-limb",
    );
  else if (id === "Gunsmith")
    art =
      tile(
        4,
        20,
        ["..llllll", "gggmmmmd", ".ddddmd.", ".....mm.", ".....dd."],
        "sidearm",
      ) + charm;
  else
    art =
      tile(
        6,
        12,
        [
          "..w..",
          ".wl..",
          ".wll.",
          ".wll.",
          ".wll.",
          ".wll.",
          ".wll.",
          ".wll.",
          ".wll.",
          "ggggg",
          "..d..",
          "..d..",
          "..g..",
        ],
        "blade-ridge",
      ) +
      box(9, 15, 1, 6, tier > 2 ? "g" : "l") +
      charm;
  const decorated = art + box(8, 22, 1, 1, "g");
  return offhand ? mirror(decorated) : decorated;
  function pairTip(y: number) {
    return box(8, y, 1, 2, "g") + box(8, y, 1, 1, jewel);
  }
}
function itemArtwork(
  slot: EquipmentSlot,
  state: DollEquipmentState,
  classId: HeroClass,
) {
  const p = profileFor(state),
    tier = rarityTier[state.rarity];
  let shape: string;
  switch (slot) {
    case "head":
      shape = headFront(p, tier);
      break;
    case "chest":
      shape = chestFront(p, tier);
      break;
    case "hands": {
      const cuffs = [
        [".gggg", ".lmmd", "llmmd", "lmmdd", ".ddd."],
        ["dgggd", "gllmg", ".mmmd", "lmlmd", ".ddmd"],
        [".llld", ".lggd", "lmmdg", "llmd.", ".ddd."],
        ["..gm.", ".gggg", ".lmmd", "lmmd.", ".dda."],
      ];
      shape = pair(
        tile(9, 22, cuffs[p.variant % 4], "glove") +
          box(10 + (p.variant % 3), 23, 1, 1, tier > 1 ? "r" : "l"),
      );
      break;
    }
    case "feet": {
      const boots = [
        [".ggggg", ".lmmm.", ".lmmd.", ".lmmm.", "llmmm.", "ddddd."],
        ["..llm.", ".llmd.", ".lggd.", ".lmmd.", "glmmm.", "ddddd."],
        [".lmmg.", "llmgd.", ".lgmd.", ".lmmd.", "llmmd.", "ggddd."],
        [".l..g.", ".llgd.", ".mmmd.", ".gggg.", "lmmmd.", "ddddd."],
      ];
      const boot =
        tile(12, 28, boots[p.variant % 4], "boot") +
        box(14, 29 + (p.variant % 3), 2, 1, tier > 1 ? "g" : "l");
      shape =
        '<g class="front-leg">' +
        boot +
        '</g><g class="back-leg">' +
        mirror(boot) +
        "</g>";
      break;
    }
    default:
      shape = heldItem(p, classId, slot === "offhand", tier);
  }
  return shape + engraving(slot, state);
}
export function engraving(
  slot: EquipmentSlot,
  state: DollEquipmentState,
  dx = 0,
  dy = 0,
) {
  const deed = state.appearanceVariant?.match(
    /(championship|lethal|survival|legend)-([1-3])$/,
  );
  const tier = Math.min(
    3,
    Math.max(state.relicTier ?? 0, Number(deed?.[2] ?? 0)),
  );
  if (!tier) return "";
  const [x, y] = {
    head: [17, 6],
    chest: [17, 20],
    hands: [11, 23],
    feet: [14, 30],
    weapon: [7, 20],
    offhand: [24, 21],
  }[slot];
  const marks = {
    might: [".w.", "wrw", ".w."],
    guard: ["www", "wrw", ".w."],
    tempo: ["www", ".w.", "www"],
    legacy: [".w.", "wrw", "wrw"],
  };
  const glyph =
    tile(x + dx, y + dy, marks[state.relicPath ?? "legacy"]) +
    (tier >= 2 ? box(x + dx - 1, y + dy, 1, 1, "g") : "") +
    (tier >= 3 ? box(x + dx + 3, y + dy, 1, 1, "g") : "") +
    (deed
      ? box(
          x + dx + 1,
          y + dy + 3,
          1,
          1,
          {
            championship: "#ffca6a",
            lethal: "#ff7674",
            survival: "#80e5b3",
            legend: "#cf9aff",
          }[deed[1]] ?? "g",
        )
      : "");
  return `<g class="relic-engraving" data-relic-tier="${tier}">${slot === "hands" || slot === "feet" ? (dx ? glyph + '<g transform="translate(64 0) scale(-1 1)">' + glyph + "</g>" : pair(glyph)) : glyph}</g>`;
}
export function dressed(
  slot: EquipmentSlot,
  state: DollEquipmentState,
  art: string,
) {
  const title = state.name
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<g class="doll-slot" data-slot="${slot}" style="${itemStyle(state)}"><title>${title}</title>${art}</g>`;
}
export function placeGear(
  slot: EquipmentSlot,
  owner: HeroClass,
  art: string,
  size: "small" | "full",
) {
  if (slot !== "weapon" && slot !== "offhand") return art;
  const secondary = slot === "offhand";
  const [small, full] = secondary
    ? (
        {
          Knight: [4, 8],
          Archer: [1, 2],
          Monk: [3, 8],
          Wizard: [3, 8],
          Swordsman: [2, 4],
          Gunsmith: [2, 4],
        } as const
      )[owner]
    : owner === "Archer"
      ? [2, 5]
      : [2, 4];
  const offset = (secondary ? 1 : -1) * (size === "small" ? small : full);
  return '<g transform="translate(' + offset + ' 0)">' + art + "</g>";
}
function slotGroup(slot: EquipmentSlot, slots: DollSlots, id: HeroClass) {
  const state = slots[slot];
  if (!state) return "";
  const owner = state.visualClassId ?? id;
  return placeGear(
    slot,
    owner,
    dressed(slot, state, itemArtwork(slot, state, owner)),
    "small",
  );
}
export function spriteImage(art: string) {
  const xml = art.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  return "data:image/svg+xml," + encodeURIComponent(xml);
}
export function sprite(
  id: HeroClass,
  slots: DollSlots,
  appearance: HeroAppearance = { hairStyle: 0, faceStyle: 0 },
  portrait = false,
) {
  const chest = slots.chest;
  const cover =
    slots.head &&
    ["helmet", "hood", "mask", "hat"].includes(profileFor(slots.head).head);
  const rear = (slots.offhand?.visualClassId ?? id) === "Archer";
  const [dark, main, light, gold] = looks[id];
  const upper =
    box(13, 17, 10, 9, main) +
    box(15, 17, 6, 1, "s") +
    box(13, 24, 10, 1, dark) +
    box(17, 24, 2, 1, gold) +
    pair(
      box(10, 18, 4, 5, main) +
        box(10, 18, 3, 1, light) +
        box(10, 22, 3, 2, "a") +
        box(10, 23, 3, 3, "s") +
        box(13, 23, 1, 2, "a"),
    );
  const foot =
    box(13, 26, 4, 7, "t") + box(13, 31, 4, 3, "k") + box(12, 32, 1, 2, "k");
  const feet =
    '<g class="front-leg">' +
    foot +
    '</g><g class="back-leg">' +
    mirror(foot) +
    "</g>";
  const part = (slot: EquipmentSlot) => slotGroup(slot, slots, id);
  return `<svg class="character-illustration hair-style-${appearance.hairStyle} face-style-${appearance.faceStyle}${slots.chest ? " has-chest" : ""}${slots.hands ? " has-hands" : ""}" viewBox="${portrait ? "6 0 24 24" : "0 0 36 36"}" shape-rendering="crispEdges" ${portrait ? 'aria-hidden="true"' : 'role="img" aria-label="Персонаж и надетое снаряжение"'} style="${baseStyle(id, appearance)}">
 ${portrait ? "" : box(10, 33, 16, 2, "#22253b38")}
 ${rear ? part("offhand") : ""}
 ${chest ? `<g style="${itemStyle(chest)}">${chestBack(profileFor(chest), rarityTier[chest.rarity])}</g>` : ""}
 <g class="sprite-legs">${feet}${part("feet")}</g>
 <g class="sprite-upper">${upper}${part("chest")}${part("hands")}${face(id, appearance, Boolean(cover))}${part("head")}
 <g class="sprite-held">${part("weapon")}${rear ? "" : part("offhand")}</g></g></svg>`;
}
export function renderCharacterIllustration(
  container: HTMLElement,
  id: HeroClass,
  slots: DollSlots,
  appearance?: HeroAppearance,
) {
  container.dataset.class = id;
  container.innerHTML = sprite(id, slots, appearance);
}
export function classOutfit(
  id: HeroClass,
  hairStyle?: HeroAppearance["hairStyle"],
) {
  const setId = {
    Knight: "argent",
    Archer: "ash-hunter",
    Wizard: "comet",
    Monk: "lotus",
    Gunsmith: "brass-storm",
    Swordsman: "ronin",
  }[id];
  const slots: DollSlots = {};
  for (const slot of [
    "head",
    "chest",
    "hands",
    "feet",
    "weapon",
    "offhand",
  ] as const) {
    if (
      slot === "head" &&
      (hairStyle !== undefined || id === "Swordsman" || id === "Archer")
    )
      continue;
    slots[slot] = {
      name: "",
      templateId: setId + "-" + slot,
      setId,
      rarity: "epic",
      rarityColor: looks[id][3],
    };
  }
  return {
    slots,
    appearance: {
      hairStyle:
        hairStyle ?? (id === "Archer" ? 2 : id === "Swordsman" ? 1 : 0),
      faceStyle: 0,
    } as HeroAppearance,
  };
}
export function classSprite(
  id: HeroClass,
  portrait = false,
  hairStyle?: HeroAppearance["hairStyle"],
) {
  const { slots, appearance } = classOutfit(id, hairStyle);
  return sprite(id, slots, appearance, portrait);
}
function iconViewBox(slot: EquipmentSlot, id: HeroClass) {
  if (slot === "chest") return "6 13 24 19";
  if (slot === "head") return "7 0 22 20";
  if (slot === "hands") return "8 21 7 7";
  if (slot === "feet") return "11 27 7 8";
  if (slot === "weapon")
    return id === "Gunsmith"
      ? "2 17 12 12"
      : id === "Wizard"
        ? "1 7 15 27"
        : "1 10 15 23";
  if (id === "Swordsman") return "21 10 14 17";
  if (id === "Archer") return "19 10 16 15";
  return "19 15 15 16";
}
export function equipmentIconMarkup(
  slot: EquipmentSlot,
  classId: HeroClass,
  state?: DollEquipmentState,
) {
  const id = state?.visualClassId ?? classId;
  const item = state ?? {
    name: "",
    templateId: slot,
    rarity: "common",
    rarityColor: "#96a4a8",
  };
  const back =
    slot === "chest"
      ? chestBack(profileFor(item), rarityTier[item.rarity])
      : "";
  return `<svg class="equipment-illustration" viewBox="${iconViewBox(slot, id)}" shape-rendering="crispEdges" aria-hidden="true" style="${itemStyle(item)}">${back}${itemArtwork(slot, item, id)}</svg>`;
}
export function createEquipmentIcon(
  slot: EquipmentSlot,
  classId: HeroClass,
  className = "equipment-art",
  state?: DollEquipmentState,
): HTMLSpanElement {
  const icon = document.createElement("span");
  icon.className = className;
  icon.dataset.slot = slot;
  icon.innerHTML = equipmentIconMarkup(slot, classId, state);
  return icon;
}
