import { armament } from "./Armory";
import { type ArmorCut, headTrim } from "./Tailoring";
import { box, tile } from "./Pixels";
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
  cut: ArmorCut;
  coat?: "knee" | "calf" | "floor";
  cape?: boolean;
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
  {
    primary: "#596b84",
    secondary: "#94b9c9",
    dark: "#232739",
    accent: "#f8c477",
  },
  {
    primary: "#425282",
    secondary: "#859de7",
    dark: "#221b40",
    accent: "#9efff0",
  },
  {
    primary: "#965034",
    secondary: "#e68e4d",
    dark: "#3e2032",
    accent: "#fff2b0",
  },
  {
    primary: "#415c49",
    secondary: "#87aa57",
    dark: "#1b2634",
    accent: "#f7838c",
  },
  {
    primary: "#5e4169",
    secondary: "#b27694",
    dark: "#281930",
    accent: "#fee59f",
  },
  {
    primary: "#30568a",
    secondary: "#75c5be",
    dark: "#1c223b",
    accent: "#edc6fd",
  },
  {
    primary: "#477b75",
    secondary: "#99c392",
    dark: "#1c3037",
    accent: "#ffe4a2",
  },
  {
    primary: "#713b39",
    secondary: "#c4763b",
    dark: "#2c1f2c",
    accent: "#ffc64f",
  },
  {
    primary: "#3c5870",
    secondary: "#7099b4",
    dark: "#1a2331",
    accent: "#ff9a56",
  },
  {
    primary: "#825540",
    secondary: "#c88d49",
    dark: "#302538",
    accent: "#76f3df",
  },
  {
    primary: "#9f3855",
    secondary: "#d16c77",
    dark: "#381931",
    accent: "#ffd799",
  },
  {
    primary: "#392f47",
    secondary: "#816f9e",
    dark: "#171426",
    accent: "#ffdd98",
  },
  {
    primary: "#393449",
    secondary: "#787692",
    dark: "#1f192c",
    accent: "#ebd9c7",
  },
  {
    primary: "#952f32",
    secondary: "#dc6246",
    dark: "#3a1c2b",
    accent: "#f6ca74",
  },
  {
    primary: "#42656a",
    secondary: "#8aa595",
    dark: "#272337",
    accent: "#ffc06e",
  },
  {
    primary: "#615284",
    secondary: "#beaed4",
    dark: "#211b38",
    accent: "#f9e5a5",
  },
];

const profiles: Record<string, VisualProfile> = {
  portcullis: {
    palette: 51,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "cross",
    cut: "bastion",
    collar: "high",
    variant: 63,
    coat: "knee",
  },
  stormwall: {
    palette: 52,
    chest: "brigandine",
    head: "mask",
    shoulders: "layered",
    motif: "wing",
    cut: "chain",
    collar: "ceremonial",
    variant: 64,
    cape: true,
  },
  kestrel: {
    palette: 53,
    chest: "tunic",
    head: "headband",
    shoulders: "asymmetric",
    motif: "wing",
    cut: "wing",
    collar: "classic",
    variant: 65,
    coat: "knee",
  },
  briar: {
    palette: 54,
    chest: "coat",
    head: "hood",
    shoulders: "layered",
    motif: "thorn",
    cut: "fur",
    collar: "high",
    variant: 66,
    coat: "calf",
    cape: true,
  },
  lexicon: {
    palette: 55,
    chest: "robe",
    head: "circlet",
    shoulders: "soft",
    motif: "star",
    cut: "silk",
    collar: "ceremonial",
    variant: 67,
    coat: "floor",
  },
  geode: {
    palette: 56,
    chest: "tunic",
    head: "mask",
    shoulders: "asymmetric",
    motif: "moon",
    cut: "spire",
    collar: "high",
    variant: 68,
    cape: true,
  },
  reed: {
    palette: 57,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "lotus",
    cut: "fan",
    collar: "classic",
    variant: 69,
    coat: "calf",
  },
  censer: {
    palette: 58,
    chest: "robe",
    head: "hood",
    shoulders: "guard",
    motif: "sun",
    cut: "mantle",
    collar: "high",
    variant: 70,
    coat: "knee",
    cape: true,
  },
  postrider: {
    palette: 59,
    chest: "coat",
    head: "hat",
    shoulders: "guard",
    motif: "knot",
    cut: "chain",
    collar: "ceremonial",
    variant: 71,
    coat: "calf",
  },
  diver: {
    palette: 60,
    chest: "brigandine",
    head: "goggles",
    shoulders: "pauldron",
    motif: "gear",
    cut: "bastion",
    collar: "high",
    variant: 72,
    cape: true,
  },
  briarrose: {
    palette: 61,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "thorn",
    cut: "fan",
    collar: "ceremonial",
    variant: 73,
    coat: "knee",
    cape: true,
  },
  "eclipse-pair": {
    palette: 62,
    chest: "haori",
    head: "circlet",
    shoulders: "layered",
    motif: "moon",
    cut: "silk",
    collar: "high",
    variant: 74,
    coat: "floor",
  },
  "iron-widow": {
    palette: 63,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "moon",
    cut: "spire",
    collar: "ceremonial",
    variant: 75,
    coat: "floor",
    cape: true,
  },
  "red-abbot": {
    palette: 64,
    chest: "haori",
    head: "hood",
    shoulders: "guard",
    motif: "bell",
    cut: "fan",
    collar: "high",
    variant: 76,
    coat: "calf",
  },
  clockmaker: {
    palette: 65,
    chest: "coat",
    head: "goggles",
    shoulders: "asymmetric",
    motif: "clock",
    cut: "chain",
    collar: "high",
    variant: 77,
    coat: "knee",
    cape: true,
  },
  "nameless-duke": {
    palette: 66,
    chest: "robe",
    head: "circlet",
    shoulders: "pauldron",
    motif: "star",
    cut: "mantle",
    collar: "ceremonial",
    variant: 78,
    coat: "floor",
    cape: true,
  },
  "faction-wardens": {
    palette: 48,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "cross",
    variant: 60,
    cut: "bastion",
    cape: true,
    collar: "high",
  },
  "faction-company": {
    palette: 49,
    chest: "brigandine",
    head: "hood",
    shoulders: "asymmetric",
    motif: "knot",
    variant: 61,
    cut: "fur",
    coat: "knee",
    collar: "classic",
  },
  "faction-ledger": {
    palette: 50,
    chest: "coat",
    head: "hat",
    shoulders: "guard",
    motif: "clock",
    variant: 62,
    cut: "wing",
    coat: "calf",
    collar: "ceremonial",
  },
  wanderer: {
    palette: 0,
    chest: "coat",
    head: "hood",
    shoulders: "soft",
    motif: "road",
    variant: 0,
    cut: "mantle",
    coat: "calf",
    collar: "high",
  },
  pilgrim: {
    palette: 1,
    chest: "brigandine",
    head: "helmet",
    shoulders: "guard",
    motif: "cross",
    variant: 1,
    cut: "chain",
  },
  "ash-hunter": {
    palette: 2,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 2,
    cut: "fur",
    coat: "knee",
  },
  argent: {
    palette: 3,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "cross",
    variant: 3,
    cut: "mantle",
    collar: "ceremonial",
  },
  "sun-guard": {
    palette: 4,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "sun",
    variant: 4,
    cut: "fan",
    cape: true,
    collar: "ceremonial",
  },
  moth: {
    palette: 5,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 5,
    cut: "wing",
    cape: true,
  },
  thorn: {
    palette: 6,
    chest: "tunic",
    head: "hood",
    shoulders: "guard",
    motif: "thorn",
    variant: 6,
    cut: "spire",
  },
  comet: {
    palette: 7,
    chest: "robe",
    head: "circlet",
    shoulders: "layered",
    motif: "star",
    variant: 7,
    cut: "silk",
    coat: "calf",
  },
  oracle: {
    palette: 8,
    chest: "robe",
    head: "goggles",
    shoulders: "guard",
    motif: "clock",
    variant: 8,
    cut: "chain",
    coat: "floor",
  },
  "stone-bell": {
    palette: 9,
    chest: "brigandine",
    head: "headband",
    shoulders: "soft",
    motif: "bell",
    variant: 9,
    cut: "bastion",
  },
  lotus: {
    palette: 10,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "lotus",
    variant: 10,
    cut: "silk",
  },
  "brass-storm": {
    palette: 11,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 11,
    cut: "bastion",
    coat: "calf",
    collar: "ceremonial",
  },
  "silent-machine": {
    palette: 12,
    chest: "brigandine",
    head: "mask",
    shoulders: "asymmetric",
    motif: "gear",
    variant: 12,
    cut: "spire",
    coat: "knee",
    collar: "high",
  },
  "moon-scar": {
    palette: 13,
    chest: "coat",
    head: "mask",
    shoulders: "guard",
    motif: "moon",
    variant: 13,
    cut: "chain",
    coat: "calf",
    collar: "ceremonial",
  },
  ronin: {
    palette: 14,
    chest: "haori",
    head: "hat",
    shoulders: "soft",
    motif: "knot",
    variant: 14,
    cut: "mantle",
  },
  bastion: {
    palette: 15,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "cross",
    variant: 15,
    cut: "bastion",
  },
  wind: {
    palette: 16,
    chest: "tunic",
    head: "mask",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 16,
    cut: "wing",
  },
  astral: {
    palette: 17,
    chest: "robe",
    head: "circlet",
    shoulders: "layered",
    motif: "star",
    variant: 17,
    cut: "fan",
    coat: "calf",
  },
  crane: {
    palette: 18,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "wing",
    variant: 18,
    cut: "wing",
  },
  powder: {
    palette: 19,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 19,
    cut: "chain",
    coat: "calf",
  },
  dusk: {
    palette: 20,
    chest: "brigandine",
    head: "mask",
    shoulders: "asymmetric",
    motif: "moon",
    variant: 20,
    cut: "silk",
  },
  verdigris: {
    palette: 21,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "knot",
    variant: 22,
    cut: "fan",
  },
  kingfisher: {
    palette: 22,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 23,
    cut: "wing",
  },
  prism: {
    palette: 23,
    chest: "robe",
    head: "circlet",
    shoulders: "asymmetric",
    motif: "star",
    variant: 27,
    cut: "spire",
    coat: "calf",
  },
  saffron: {
    palette: 24,
    chest: "haori",
    head: "headband",
    shoulders: "soft",
    motif: "sun",
    variant: 30,
    cut: "fan",
  },
  cobalt: {
    palette: 25,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 32,
    cut: "mantle",
    coat: "calf",
    collar: "high",
  },
  "jade-viper": {
    palette: 26,
    chest: "haori",
    head: "mask",
    shoulders: "asymmetric",
    motif: "thorn",
    variant: 34,
    cut: "spire",
  },
  "blood-regent": {
    palette: 27,
    chest: "plate",
    head: "helmet",
    shoulders: "layered",
    motif: "cross",
    variant: 35,
    cut: "chain",
    coat: "calf",
    cape: true,
    collar: "ceremonial",
  },
  "north-ranger": {
    palette: 28,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 36,
    cut: "fur",
    coat: "calf",
    cape: true,
    collar: "high",
  },
  "ink-marshal": {
    palette: 29,
    chest: "coat",
    head: "goggles",
    shoulders: "guard",
    motif: "gear",
    variant: 37,
    cut: "wing",
    coat: "floor",
    collar: "ceremonial",
  },
  "white-squall": {
    palette: 30,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "moon",
    variant: 38,
    cut: "fur",
    coat: "calf",
    collar: "high",
  },
  "free-company": {
    palette: 31,
    chest: "coat",
    head: "hood",
    shoulders: "soft",
    motif: "road",
    variant: 41,
    cut: "silk",
    coat: "knee",
    collar: "classic",
  },
  "storm-courier": {
    palette: 32,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 42,
    cut: "wing",
    cape: true,
  },
  "duelist-oath": {
    palette: 33,
    chest: "brigandine",
    head: "mask",
    shoulders: "layered",
    motif: "cross",
    variant: 43,
    cut: "bastion",
    collar: "ceremonial",
  },
  "quiet-scholar": {
    palette: 34,
    chest: "robe",
    head: "hood",
    shoulders: "soft",
    motif: "knot",
    variant: 44,
    cut: "silk",
    coat: "calf",
    collar: "high",
  },
  "border-watch": {
    palette: 35,
    chest: "brigandine",
    head: "helmet",
    shoulders: "guard",
    motif: "road",
    variant: 45,
    cut: "mantle",
    collar: "classic",
  },
  "ashen-circuit": {
    palette: 36,
    chest: "coat",
    head: "mask",
    shoulders: "asymmetric",
    motif: "gear",
    variant: 46,
    cut: "chain",
    coat: "calf",
    collar: "high",
  },
  "marsh-lanterns": {
    palette: 38,
    chest: "brigandine",
    head: "hood",
    shoulders: "layered",
    motif: "bell",
    variant: 48,
    cut: "chain",
    cape: true,
    collar: "high",
  },
  "ivory-choir": {
    palette: 39,
    chest: "robe",
    head: "mask",
    shoulders: "layered",
    motif: "knot",
    variant: 49,
    cut: "fan",
    coat: "floor",
    cape: true,
    collar: "ceremonial",
  },
  "coal-dragoons": {
    palette: 40,
    chest: "coat",
    head: "helmet",
    shoulders: "pauldron",
    motif: "gear",
    variant: 50,
    cut: "bastion",
    coat: "knee",
    collar: "ceremonial",
  },
  "black-tide": {
    palette: 41,
    chest: "tunic",
    head: "hood",
    shoulders: "asymmetric",
    motif: "moon",
    variant: 51,
    cut: "wing",
    cape: true,
    collar: "high",
  },
  "salt-road": {
    palette: 42,
    chest: "coat",
    head: "hood",
    shoulders: "guard",
    motif: "road",
    variant: 52,
    cut: "fur",
    coat: "calf",
    collar: "high",
  },
  "scarlet-archive": {
    palette: 43,
    chest: "brigandine",
    head: "mask",
    shoulders: "layered",
    motif: "knot",
    variant: 53,
    cut: "silk",
    cape: true,
    collar: "ceremonial",
  },
  "blue-caravan": {
    palette: 44,
    chest: "tunic",
    head: "hat",
    shoulders: "soft",
    motif: "sun",
    variant: 54,
    cut: "mantle",
    collar: "classic",
  },
  "ashen-court": {
    palette: 45,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "cross",
    variant: 55,
    cut: "fan",
    coat: "floor",
    collar: "ceremonial",
  },
  "mist-watch": {
    palette: 46,
    chest: "tunic",
    head: "goggles",
    shoulders: "asymmetric",
    motif: "wing",
    variant: 56,
    cut: "spire",
    cape: true,
    collar: "high",
  },
  "moon-cloister": {
    palette: 47,
    chest: "haori",
    head: "hood",
    shoulders: "layered",
    motif: "moon",
    variant: 57,
    cut: "mantle",
    collar: "high",
  },
  "crown-sovereign": {
    palette: 37,
    chest: "plate",
    head: "helmet",
    shoulders: "pauldron",
    motif: "sun",
    variant: 47,
    cut: "spire",
    coat: "floor",
    cape: true,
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
  if (!state.setId && state.templateId === "boss-widow-mantle")
    return {
      palette: 20,
      chest: "plate",
      head: "hood",
      shoulders: "layered",
      motif: "moon",
      variant: 31,
      cut: "silk",
      cape: true,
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
  const chest = chests[hash % chests.length];
  return {
    palette: hash % 51,
    chest,
    coat: chest === "coat" || chest === "robe" ? "calf" : undefined,
    head: heads[(hash >>> 3) % heads.length],
    shoulders: shoulders[(hash >>> 5) % shoulders.length],
    motif: motifs[(hash >>> 7) % motifs.length],
    variant: hash % 37,
    cut: (
      [
        "mantle",
        "chain",
        "fur",
        "fan",
        "wing",
        "spire",
        "silk",
        "bastion",
      ] as const
    )[hash % 8],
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

export function mirror(shape: string) {
  return `<g transform="translate(36 0) scale(-1 1)">${shape}</g>`;
}
export function pair(shape: string) {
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
export function headFront(p: VisualProfile, tier: number) {
  return headBase(p, tier) + headTrim(p, tier);
}
function headBase(p: VisualProfile, tier: number) {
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

export function carried(
  slot: "weapon" | "offhand",
  id: HeroClass,
  state: DollEquipmentState,
) {
  const part = armament(
    id,
    profileFor(state),
    slot === "offhand",
    rarityTier[state.rarity],
  );
  const [x, y] = slot === "weapon" ? [7, 20] : [24, 21];
  return {
    ...part,
    art: part.art + engraving(slot, state, part.mark[0] - x, part.mark[1] - y),
  };
}

export type Bearing =
  | "front"
  | "back"
  | "rearRight"
  | "rearLeft"
  | "diagonal"
  | "side"
  | "quarterRight"
  | "right";
function strap(art: string, x: number, y: number, angle = 0, sx = 1, sy = sx) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    angle +
    ") scale(" +
    sx +
    " " +
    sy +
    ')">' +
    art +
    "</g>"
  );
}

function scabbard(state: DollEquipmentState, short: boolean, drawn: boolean) {
  const p = profileFor(state),
    tier = rarityTier[state.rarity];
  const length = (short ? 16 : 18) + Math.min(tier, 4) + (p.variant % 3);
  const hilt = drawn
    ? ""
    : tile(-4, -10, [
        "...ggg...",
        "...grg...",
        "...dbd...",
        "...ghd...",
        "...dbd...",
        "...ghd...",
        "...dbd...",
        "...dhd...",
        "ggglllggg",
        ".ddgggdd.",
      ]);
  const caseRows = Array.from({ length }, (_, i) => {
    if (i === 0 || i === length - 2) return "dgggd";
    if (i === length - 1) return ".ddd.";
    if (i === 2 || i === length - 4) return "dhlgd";
    return tier > 2 && i % 5 === 1 ? "dmgmd" : "dlmmd";
  });
  return tile(-2, 0, caseRows, "scabbard") + hilt;
}

function holster(state: DollEquipmentState, drawn: boolean) {
  return (
    (drawn
      ? ""
      : tile(
          -4,
          -7,
          [
            "......dddd.",
            ".....dgglgd",
            "..g.dhhbbgd",
            ".dgghhbddd.",
            ".dlmgmd....",
            ".dmmddg....",
            "..dgdg.....",
          ],
          "sidearm",
        )) +
    tile(
      -4,
      0,
      [
        "ddggggdd",
        "dohhhhbd",
        "dhbggbbd",
        "dhbglbbd",
        "dbbbbbbd",
        ".dhmmmd.",
        ".dhmmmd.",
        ".dhmmmd.",
        ".dhmmmd.",
        ".dhmmmd.",
      ]
        .slice(0, 8 + (profileFor(state).variant % 3))
        .concat([".dmmmd.", ".dgggd.", "..ddd.."]),
      "holster",
    )
  );
}

export function stowed(
  id: HeroClass,
  slots: DollSlots,
  bearing: Bearing,
  drawn = false,
) {
  const side = bearing === "side" || bearing === "right";
  const rearQuarter = bearing === "rearLeft" || bearing === "rearRight";
  const right =
    bearing === "right" ||
    bearing === "quarterRight" ||
    bearing === "rearRight";
  const back = bearing === "back",
    front = bearing === "front";
  const angle = !front && !back;
  const belt = id === "Swordsman" || id === "Gunsmith";
  let behind = "",
    over = "",
    far = "",
    beltLayer = "";
  for (const slot of ["weapon", "offhand"] as const) {
    const state = slots[slot];
    if (!state) continue;
    const second = slot === "offhand";
    const near = right !== second;
    const wrapMount = (art: string) => {
      const mount =
        '<g class="weapon-mount" data-mount="' +
        (belt ? "belt" : "back") +
        '">' +
        art +
        "</g>";
      return drawn
        ? '<g style="' + itemStyle(state) + '">' + mount + "</g>"
        : dressed(slot, state, mount);
    };
    if (belt) {
      if (side && !near) continue;
      const gun = id === "Gunsmith";
      const part = gun ? holster(state, drawn) : scabbard(state, second, drawn);
      let mount: string;
      if (angle) {
        const x = rearQuarter ? (near ? 24 : 41) : side ? 35 : near ? 38 : 22;
        mount = strap(
          part,
          x,
          39,
          gun ? -12 : rearQuarter ? -20 : side ? -36 : near ? -27 : -9,
        );
        if (!near && !drawn) {
          far += wrapMount(mount);
          continue;
        }
      } else {
        mount = strap(part, 21, 39, gun ? 9 : 18);
        if (second !== back)
          mount =
            '<g transform="translate(64 0) scale(-1 1)">' + mount + "</g>";
      }
      if (back || rearQuarter || drawn) beltLayer += wrapMount(mount);
      else over += wrapMount(mount);
      continue;
    }
    if (drawn) continue;
    const load = carried(slot, id, state);
    const [x, y, w, h] = load.frame;
    const shield = second && id === "Knight";
    const compact = second && !shield && id !== "Archer";
    const span = shield ? 29 : compact ? 13 : second ? 30 : 57;
    const size = Math.min(span / h, (shield ? 29 : 18) / w);
    const gear =
      id === "Knight" && !second
        ? strap(scabbard(state, false, false), 0, -12, 0, 1.25, 1.58)
        : strap(load.art, -size * (x + w / 2), -size * (y + h / 2), 0, size);
    const tx = rearQuarter ? 35 : side ? 42 : angle ? 39 : 32;
    const extra = second
      ? side
        ? 2
        : angle
          ? 1
          : compact
            ? 6
            : id === "Archer"
              ? 5
              : 0
      : 0;
    const ty = compact ? 33 : second && !shield ? 24 : 31;
    const rotation = side ? -10 : shield ? 0 : second ? -26 : 37;
    const anchor =
      (back || rearQuarter || side) && compact
        ? tile(-5, -4, [
            ".dhb.....dhb",
            "..dhb...dhb.",
            "...dhb.dhb..",
            "....dgggd...",
            "...dhb.dhb..",
            "..dhb...dhb.",
            ".dhb.....dhb",
          ])
        : "";
    const piece = wrapMount(
      strap(
        gear + anchor,
        tx + extra,
        ty,
        rotation,
        side && shield ? 0.31 : rearQuarter ? 0.82 : 1,
        1,
      ),
    );
    if (back || rearQuarter) over += piece;
    else behind += piece;
  }
  return { behind, over, far, beltLayer };
}
export function engraving(
  slot: EquipmentSlot,
  state: DollEquipmentState,
  dx = 0,
  dy = 0,
  mirrored = true,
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
  return `<g class="relic-engraving" data-relic-tier="${tier}">${mirrored && (slot === "hands" || slot === "feet") ? (dx ? glyph + '<g transform="translate(64 0) scale(-1 1)">' + glyph + "</g>" : pair(glyph)) : glyph}</g>`;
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
export function spriteImage(art: string) {
  const xml = art.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  return "data:image/svg+xml," + encodeURIComponent(xml);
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
