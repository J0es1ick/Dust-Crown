import type { PlaceId } from "../places";
import type { Facing } from "../../../../equipment/components/Artwork/useProjection";
export type Position = { x: number; y: number };
export interface Stop extends Position {
  facing?: Facing;
}
export type Fixture = Position & { kind: string; w: number; h: number };
export function plan(
  place: PlaceId,
  schoolId: string | undefined,
  small: boolean,
  day: number,
) {
  const inn = place === "contracts";
  const inside = !!schoolId;
  type Placement = [kind: string, x: number, y: number, width?: number];
  const layouts: Record<PlaceId, Placement[]> = {
    contracts: [
      ["feast", 21, 59],
      ["cards", 77, 63],
      ["round", 28, 84, 13],
      ["round", 81, 86, 13],
      ["piano", 12, 83, 17],
      ["urn", 28, 42, 10],
      ["urn", 72, 42, 10],
      ["keg", 91, 51, 9],
      ["keg", 95, 56, 8],
      ["bench", 90, 72, 13],
      ["bottles", 8, 49, 10],
      ["lampstand", 36, 70, 8],
      ["lampstand", 65, 76, 8],
    ],
    "daily-actions-section": [
      ["targets", 15, 54],
      ["quiver", 26, 55, 9],
      ["targets", 14, 76],
      ["quiver", 25, 78, 8],
      ["blades", 74, 55, 15],
      ["armory", 90, 55, 14],
      ["dummy", 75, 78, 14],
      ["dummy", 88, 84, 14],
      ["bench", 30, 90, 14],
      ["keg", 6, 89, 8],
    ],
    "tournaments-section": [
      ["armory", 11, 59, 15],
      ["shield", 20, 62, 9],
      ["cups", 73, 51, 16],
      ["chest", 85, 52, 10],
      ["blades", 91, 73, 14],
      ["bench", 12, 81, 16],
      ["bench", 29, 91, 16],
      ["bench", 78, 90, 16],
      ["keg", 6, 70, 9],
      ["quiver", 92, 85, 9],
    ],
    "duels-section": [
      ["armory", 14, 57],
      ["shield", 23, 60, 8],
      ["quiver", 7, 61, 9],
      ["bench", 84, 50, 16],
      ["bench", 15, 85, 18],
      ["keg", 26, 85, 9],
      ["dummy", 90, 67, 13],
      ["blades", 80, 86],
      ["chest", 92, 88, 10],
      ["lampstand", 7, 76, 9],
    ],
    "bosses-section": [
      ["stones", 10, 56],
      ["fire", 25, 53, 13],
      ["bones", 13, 68, 9],
      ["shard", 7, 83, 10],
      ["stones", 24, 89],
      ["fire", 75, 54, 13],
      ["stones", 90, 62],
      ["bones", 79, 67, 8],
      ["bones", 65, 87, 9],
      ["fire", 87, 87, 15],
    ],
    "dungeons-section": [
      ["runes", 24, 47, 14],
      ["shard", 10, 53, 11],
      ["stones", 12, 68, 15],
      ["bones", 21, 70, 8],
      ["shard", 18, 89, 12],
      ["runes", 78, 48, 13],
      ["shard", 88, 52, 9],
      ["cargo", 76, 83, 16],
      ["crate", 88, 85, 10],
      ["bones", 94, 71, 7],
      ["keg", 67, 88, 8],
    ],
    "endgame-section": [
      ["armory", 13, 55],
      ["armory", 87, 55],
      ["lampstand", 25, 52, 9],
      ["lampstand", 75, 52, 9],
      ["bench", 7, 73, 10],
      ["bench", 93, 73, 10],
      ["cups", 18, 88],
      ["cups", 82, 88],
      ["chest", 29, 90, 10],
      ["chest", 71, 90, 10],
    ],
    forge: [
      ["anvil", 23, 55, 18],
      ["keg", 11, 58, 11],
      ["armory", 84, 52],
      ["quiver", 94, 57, 9],
      ["cargo", 14, 86],
      ["crate", 23, 89, 11],
      ["crate", 9, 74, 10],
      ["blades", 81, 83],
      ["fire", 89, 69, 12],
      ["workbench", 30, 79, 14],
      ["shield", 69, 86, 10],
    ],
    legacy: [
      ["archive", 14, 55],
      ["archive", 86, 55],
      ["lampstand", 26, 56, 10],
      ["lampstand", 74, 56, 10],
      ["shard", 7, 70, 9],
      ["shard", 93, 70, 9],
      ["books", 20, 85],
      ["runes", 80, 85, 17],
      ["chest", 31, 89, 10],
      ["urn", 10, 86, 10],
      ["shard", 70, 88, 8],
      ["shard", 90, 90, 8],
    ],
    shop: [
      ["goods", 20, 53],
      ["bottles", 7, 55, 10],
      ["armory", 81, 52],
      ["shield", 91, 59, 10],
      ["chest", 68, 52, 10],
      ["cargo", 14, 87],
      ["crate", 7, 73, 10],
      ["crate", 21, 73, 11],
      ["keg", 26, 87, 10],
      ["books", 85, 86],
      ["lampstand", 95, 85, 9],
      ["workbench", 73, 71, 16],
      ["quiver", 91, 74, 10],
      ["lampstand", 33, 56, 9],
      ["keg", 31, 73, 8],
      ["chest", 71, 89, 12],
    ],
    fighters: inside
      ? [
          ["blades", 13, 55],
          ["quiver", 24, 55, 10],
          ["dummy", 76, 56, 14],
          ["dummy", 89, 60, 14],
          ["bench", 11, 80, 15],
          ["books", 28, 88, 16],
          ["cups", 82, 86, 15],
          ["lampstand", 93, 85, 9],
          ["shield", 9, 91, 9],
        ]
      : [
          ["archive", 12, 57],
          ["books", 27, 59, 14],
          ["lampstand", 6, 73, 9],
          ["bench", 17, 86],
          ["urn", 29, 88, 11],
          ["bench", 81, 54],
          ["urn", 93, 56, 10],
          ["armory", 87, 84],
          ["shield", 74, 86, 10],
          ["lampstand", 93, 72, 9],
        ],
    chronicle: [
      ["archive", 13, 54],
      ["archive", 30, 54],
      ["books", 26, 78],
      ["lampstand", 10, 77, 9],
      ["chest", 17, 90, 12],
      ["cups", 83, 87],
      ["lampstand", 72, 89, 9],
      ["archive", 88, 55],
      ["books", 71, 59],
      ["urn", 92, 71, 11],
    ],
  };
  const props: Fixture[] = [],
    seats: Array<Stop & { seated: boolean; target: Stop }> = [];
  function guest(
    x: number,
    y: number,
    facing: Facing,
    seated: boolean,
    target: Stop,
  ) {
    seats.push({ x, y, facing, seated, target });
  }
  function generator(tag: string) {
    let seed = 23;
    for (const ch of place + "/" + schoolId + "/" + tag)
      seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    return (lo: number, hi: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return lo + Math.floor((seed / 4294967296) * (hi - lo + 1));
    };
  }
  const people = generator("visitors-" + day);
  const tables: Fixture[] = [];
  layouts[place].forEach(([kind, x, y, width = 17], i) => {
    const table = inn && ["feast", "cards", "round"].includes(kind);
    const left = x < 50;
    const w = small ? (table ? 31 : Math.min(26, width * 1.55)) : width;
    const px = small
      ? table
        ? left
          ? 20
          : 80
        : Math.round(Math.max(w / 2 + 2, Math.min(98 - w / 2, x)))
      : x;
    if (small && !table) {
      if (inn && kind === "piano") y = 73;
      if (inn && kind === "bench") return;
      if (
        props.some(
          (p) => Math.abs(p.y - y) < 9 && Math.abs(p.x - px) < (p.w + w) * 0.42,
        )
      )
        return;
    }
    const prop = { x: px, y, kind, w, h: small ? 8 : width < 12 ? 9 : 14 };
    props.push(prop);
    if (!table) return;
    tables.push(prop);
    const seat = (dx: number, dy: number, facing: Facing, walkOffset = dx) => {
      guest(px + dx, y + dy, facing, true, {
        x: px + walkOffset,
        y: y + 8,
        facing: "back",
      });
    };
    if (i < 2) {
      seat(-5, -3, "quarterRight");
      seat(5, -3, "diagonal");
    } else {
      seat(left ? 1 : -1, -3, left ? "quarterRight" : "diagonal");
      if (!small && i === 2) seat(-7, 0, "right", -10);
    }
  });
  if (inn) {
    for (const table of tables) {
      const round = table.kind === "round";
      const dx = round ? (small ? 12 : 7) * (table.x > 50 ? -1 : 1) : 0;
      props.push({
        kind: "stool",
        w: small ? 15 : 7,
        h: 4,
        x: table.x + dx,
        y: table.y + (round ? 0 : small ? 3 : 5),
      });
    }
  }
  if (inn && !small) {
    guest(40, 40, "rearRight", true, { x: 40, y: 46, facing: "back" });
    guest(60, 40, "rearLeft", true, { x: 60, y: 46, facing: "back" });
  }
  function free(x: number, y: number, width: number, height: number) {
    return (
      props.every(
        (p) =>
          Math.abs(x - p.x) > width + p.w / 2 ||
          y - p.y > height ||
          p.y - y > p.h,
      ) &&
      seats.every(
        (p) =>
          Math.abs(x - p.x) > (small ? 5 : 3) + width ||
          Math.abs(y - p.y) > height,
      ) &&
      seats.every(
        (p) =>
          Math.abs(x - p.target.x) > width + 2 || Math.abs(y - p.target.y) > 8,
      )
    );
  }
  if (place === "shop") return { props, seats };
  if (!inn) {
    const y = people(55, 64);
    const middle = small ? 50 : people(47, 52);
    for (const dir of [-1, 1]) {
      const x = middle + dir * (small ? 8 : 5);
      guest(x, y, dir < 0 ? "quarterRight" : "diagonal", false, {
        x,
        y: y + 8,
        facing: "back",
      });
    }
  }
  const faces: Facing[] = [
    "front",
    "rearLeft",
    "rearRight",
    "diagonal",
    "quarterRight",
  ];
  const count = inn ? (small ? 2 : 3) : small ? 3 : 7;
  for (let i = 0; i < count; i++) {
    const preferLeft =
      seats.filter((s) => s.x < 50).length <=
      seats.filter((s) => s.x > 50).length;
    for (let n = 0; n < 320; n++) {
      const left = n < 100 ? preferLeft : !preferLeft;
      const previous = seats[seats.length - 1];
      const pair = !small && !inn && i % 3 === 1 && previous && n < 7;
      const d = people(small ? 9 : 6, small ? 41 : 44);
      const x = pair
        ? previous.x + (previous.x > 50 ? -8 : 8)
        : left
          ? d
          : 100 - d;
      const y = pair ? previous.y + people(-4, 4) : people(45, 88);
      if (
        x < 5 ||
        x > 95 ||
        y < 43 ||
        y > 88 ||
        Math.abs(x - 50) < (small ? 9 : 5)
      )
        continue;
      if (
        !free(x, y, small ? 5 : 3, small ? 10 : 14) ||
        (Math.abs(y - 45) < 5 && [15, 50, 85].some((a) => Math.abs(x - a) < 6))
      )
        continue;
      const target = { x, y: y + 8, facing: "back" as const };
      if (!clear(x, target.y, props)) continue;
      const facing = pair
        ? x > previous.x
          ? "diagonal"
          : "quarterRight"
        : faces[people(0, faces.length - 1)];
      if (pair) previous.facing = x > previous.x ? "quarterRight" : "diagonal";
      guest(x, y, facing, false, target);
      break;
    }
  }
  return { props, seats };
}
export function clear(x: number, y: number, props: Fixture[]) {
  return (
    x >= 5 &&
    x <= 95 &&
    y >= 36 &&
    y <= 96 &&
    !props.some(
      (t) =>
        Math.abs(t.x - x) < t.w * 0.5 + 1 &&
        y > t.y - Math.min(6, t.h / 2) &&
        y < t.y + Math.min(4, t.h / 2),
    )
  );
}
export function route(p: Position, goal: Position, props: Fixture[]) {
  const start = { x: Math.round(p.x), y: Math.round(p.y) };
  if (clear(goal.x, goal.y, props) && direct(p, goal)) return [goal];
  const queue = [start],
    seen = new Map<number, Position>();
  const code = (q: Position) => q.x * 100 + q.y;
  const dist = (q: Position) => (q.x - goal.x) ** 2 + (q.y - goal.y) ** 2;
  seen.set(code(start), start);
  let best = start;
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    if (dist(current) < dist(best)) best = current;
    if (dist(current) <= 4 && direct(current, goal)) {
      best = current;
      break;
    }
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const q = { x: current.x + 2 * x, y: current.y + 2 * y };
      if (seen.has(code(q)) || !clear(q.x, q.y, props)) continue;
      seen.set(code(q), current);
      queue.push(q);
    }
  }
  const path = [best];
  while (path[0] !== start) path.unshift(seen.get(code(path[0]))!);
  if (dist(best) <= 4 && clear(goal.x, goal.y, props) && direct(best, goal))
    path.push(goal);
  function direct(a: Position, b: Position) {
    const steps = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y));
    for (let k = 1; k < steps; k++)
      if (
        !clear(
          a.x + ((b.x - a.x) * k) / steps,
          a.y + ((b.y - a.y) * k) / steps,
          props,
        )
      )
        return false;
    return true;
  }
  const result: Position[] = [];
  for (let i = 0; i < path.length - 1;) {
    let j = path.length - 1;
    while (j > i + 1 && !direct(path[i], path[j])) j--;
    result.push(path[j]);
    i = j;
  }
  return result;
}
