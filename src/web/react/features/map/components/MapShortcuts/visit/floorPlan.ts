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
  const decorations: Record<PlaceId, string[]> = {
    contracts: ["feast", "cards", "round", "round"],
    "daily-actions-section": ["targets", "blades", "bench", "targets"],
    "tournaments-section": ["flags", "bench", "blades", "flags"],
    "duels-section": ["blades", "bench", "targets", "blades"],
    "bosses-section": ["stones", "fire", "fire", "stones"],
    "dungeons-section": ["runes", "stones", "stones", "runes"],
    "endgame-section": ["flags", "cups", "cups", "bench"],
    forge: ["anvil", "barrels", "blades", "anvil"],
    legacy: ["runes", "cups", "books", "runes"],
    shop: ["goods", "goods", "barrels", "books"],
    fighters: inside
      ? ["blades", "targets", "books", "cups"]
      : ["flowers", "bench", "books", "flowers"],
    chronicle: ["books", "books", "cups", "flags"],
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
  const furniture = generator("hall");
  const people = generator("visitors-" + day);
  const scatter = generator("decor");
  const extras: Record<PlaceId, string[]> = {
    contracts: ["keg", "urn", "chest", "keg", "urn"],
    "daily-actions-section": ["quiver", "crate", "shield", "stool", "quiver"],
    "duels-section": ["shield", "keg", "quiver", "crate", "stool"],
    "tournaments-section": ["shield", "chest", "urn", "stool", "keg"],
    "endgame-section": ["urn", "chest", "shield", "urn", "crate"],
    "bosses-section": ["bones", "shard", "crate", "bones", "stones"],
    "dungeons-section": ["shard", "chest", "bones", "shard", "crate", "stones"],
    shop: ["chest", "crate", "urn", "stool", "keg", "crate", "chest"],
    forge: ["crate", "quiver", "shield", "keg", "stool"],
    legacy: ["chest", "urn", "shard", "stool", "urn"],
    fighters: ["urn", "stool", "shield", "crate", "urn"],
    chronicle: ["urn", "chest", "stool", "urn", "crate"],
  };
  const highSide = furniture(0, 1);
  decorations[place].forEach((kind, i) => {
    const left = i % 2 === 0;
    const distance = small
      ? furniture(18, 24)
      : inn
        ? furniture(17, 30)
        : furniture(13, 33);
    const x = left ? distance : 100 - distance;
    const upper = i % 2 === highSide;
    const y =
      i < 2
        ? upper
          ? furniture(inn ? 57 : 53, 57)
          : furniture(61, 65)
        : upper
          ? furniture(76, 80)
          : furniture(84, inn ? 87 : 90);
    const w = small ? (inn ? 31 : 24) : inn && i >= 2 ? 13 : furniture(15, 18);
    const upperRow = i > 1 ? props[i - 2] : undefined;
    const px =
      !small && upperRow && Math.abs(upperRow.x - x) < 7
        ? upperRow.x > 50
          ? upperRow.x > 77
            ? 68
            : 86
          : upperRow.x > 23
            ? 14
            : 32
        : x;
    props.push({ x: px, y, kind, w, h: small ? 10 : 14 });
    if (!inn) return;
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
    for (const table of props.slice()) {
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
  const accents = extras[place];
  for (let i = 0; i < (small ? 3 : accents.length); i++) {
    const width = small ? 14 : 7;
    for (let n = 0; n < 100; n++) {
      const side = scatter(0, 1);
      const d = scatter(small ? 10 : 7, small ? 34 : 38);
      const x = side ? 100 - d : d,
        y = scatter(47, 91);
      if (!free(x, y, width / 2 + 1, 10)) continue;
      props.push({ x, y, w: width, h: 9, kind: accents[i] });
      break;
    }
  }
  if (place === "shop") return { props, seats };
  const faces: Facing[] = [
    "front",
    "rearLeft",
    "rearRight",
    "diagonal",
    "quarterRight",
  ];
  const count = inn ? (small ? 2 : 3) : small ? 5 : 9;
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
