import { SeededRandom } from "../../../../../../../gameplay/core/RandomSource";
import type { PlaceId } from "../places";
import type { Facing } from "../../../../equipment/components/Artwork/useProjection";
export type Position = { x: number; y: number };
export interface Stop extends Position {
  facing?: Facing;
}
export type Fixture = Position & { kind: string; w: number; h: number };
export type Guest = Stop & {
  seated: boolean;
  target: Stop;
  chat?: {
    partner: number;
    line: string;
    delay: number;
    mood: "talk" | "laugh" | "angry";
  };
  practice?: {
    kind: "spar" | "range" | "strike";
    reach: number;
    partner?: number;
  };
  trip?: { path: Position[]; exit: boolean; delay: number };
};

const topics: Partial<Record<PlaceId, readonly [string, string]>> = {
  forge: ["Сталь?", "Булат."],
  contracts: ["Кто платит?", "Заказчик!"],
  "duels-section": ["Без обид?", "До гонга."],
  "daily-actions-section": ["Ещё круг?", "Два!"],
  "bosses-section": ["Он один?", "Надеюсь…"],
  "endgame-section": ["Письмо?", "С печатью."],
  chronicle: ["Чья земля?", "Пока наша."],
  legacy: ["Сияет!", "Тише…"],
  "dungeons-section": ["Слышишь?", "Шаги…"],
  "tournaments-section": ["В финал?", "Конечно."],
};
const exchanges = [
  ["Слышал?", "Говори…"],
  ["Твой брат?", "В финале!"],
  ["С утра тут?", "С ночи."],
  ["За честь?", "За ужин!"],
  ["Тихо…", "Колокол?"],
  ["Есть след?", "На пристани."],
  ["Ещё бой?", "Давай!"],
  ["Как рука?", "Зажила."],
  ["На что спор?", "На монету!"],
  ["До завтра?", "На рассвете."],
] as const;

export function plan(
  place: PlaceId,
  schoolId: string | undefined,
  small: boolean,
  day: number,
  visit = 0,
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
      ["piano", 10, 81, 15],
      ["urn", 7, 43, 9],
      ["urn", 93, 43, 9],
      ["keg", 91, 53, 9],
      ["keg", 95, 58, 8],
      ["bench", 90, 72, 13],
      ["bottles", 7, 54, 10],
      ["lampstand", 36, 70, 8],
      ["lampstand", 65, 76, 8],
    ],
    "daily-actions-section": [
      ["targets", 12, 51, 14],
      ["quiver", 23, 52, 8],
      ["targets", 14, 77, 14],
      ["quiver", 14, 89, 8],
      ["blades", 77, 51, 13],
      ["armory", 91, 51, 13],
      ["dummy", 75, 78, 14],
      ["dummy", 88, 84, 14],
      ["bench", 30, 90, 14],
      ["keg", 6, 89, 8],
    ],
    "tournaments-section": [
      ["armory", 11, 57, 15],
      ["shield", 23, 61, 9],
      ["cups", 72, 55, 16],
      ["chest", 86, 55, 10],
      ["blades", 91, 73, 14],
      ["bench", 12, 81, 16],
      ["bench", 29, 91, 16],
      ["bench", 78, 90, 16],
      ["keg", 6, 70, 9],
      ["quiver", 92, 85, 9],
    ],
    "duels-section": [
      ["armory", 14, 57],
      ["shield", 25, 59, 8],
      ["quiver", 6, 85, 8],
      ["bench", 69, 84, 11],
      ["bench", 16, 86, 12],
      ["keg", 26, 90, 8],
      ["dummy", 90, 67, 13],
      ["blades", 82, 86, 14],
      ["chest", 94, 88, 8],
      ["lampstand", 31, 82, 8],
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
      ["runes", 24, 51, 14],
      ["shard", 10, 53, 11],
      ["stones", 12, 68, 15],
      ["bones", 21, 70, 8],
      ["shard", 18, 89, 12],
      ["runes", 78, 52, 13],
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
      ["crate", 27, 90, 11],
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
    seats: Guest[] = [];
  function guest(
    x: number,
    y: number,
    facing: Facing,
    seated: boolean,
    target: Stop,
  ) {
    seats.push({ x, y, facing, seated, target });
  }
  const random = new SeededRandom([place, schoolId, day, visit].join("/"));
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
      seat(small ? -7 : -4, small ? -4 : -5, "quarterRight");
      seat(small ? 7 : 4, small ? -4 : -5, "diagonal");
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
    guest(36, 40, "rearRight", true, { x: 36, y: 46, facing: "back" });
    guest(64, 40, "rearLeft", true, { x: 64, y: 46, facing: "back" });
  }
  if (place === "shop") return { props, seats };

  const width = small ? 6 : 3.5;
  const height = small ? 11 : 15;
  const faces: Facing[] = [
    "front",
    "rearLeft",
    "rearRight",
    "diagonal",
    "quarterRight",
  ];
  const spaces: Position[] = [];
  for (let row = 45; row <= 91; row += 3) {
    for (let col = small ? 9 : 6; col <= (small ? 91 : 94); col += 3) {
      const x = col + random.int(-1, 1);
      const y = row + random.int(-1, 1);
      if (Math.abs(x - 50) < (small ? 15 : 9) && y > 71) continue;
      // Reserve headroom under the quest signs, including the second witness.
      if (y < (small ? 55 : 58) && x > 14 && x < 86) continue;
      if (inn && y < 62 && x > 24 && x < 76) continue;
      if (place === "duels-section" && (x < 32 || x > 64) && y < 65) continue;
      // On wide screens a tall rack can hide a visitor well behind its footprint.
      if (
        props.some(
          (p) =>
            Math.abs(x - p.x) < p.w / 2 + width - 1 &&
            y > p.y - (small ? p.h * 0.78 : Math.min(16, p.w)) &&
            y < p.y + height * 0.62,
        )
      )
        continue;
      if (clear(x, y, props)) spaces.push({ x, y });
    }
  }

  function available(p: Position) {
    return seats.every(
      (s) =>
        (Math.abs(p.x - s.x) > width * 2 || Math.abs(p.y - s.y) > height) &&
        (Math.abs(p.x - s.target.x) > width + 2 ||
          Math.abs(p.y - s.target.y) > 6),
    );
  }
  function approach({ x, y }: Position): Stop | undefined {
    const side = small ? 12 : 8;
    return [
      { x, y: y + 8, facing: "back" as const },
      { x: x + side, y, facing: "side" as const },
      { x: x - side, y, facing: "right" as const },
      { x, y: y - 8, facing: "front" as const },
    ].find(
      (p) =>
        [-1, 0, 1].every((dx) => clear(p.x + dx, p.y, props)) &&
        seats.every(
          (s) => Math.abs(p.x - s.x) > width + 1 || Math.abs(p.y - s.y) > 6,
        ),
    );
  }
  // Reserve the practice lane before filling the yard with bystanders.
  function practice(
    x: number,
    y: number,
    facing: Facing,
    drill: NonNullable<Guest["practice"]>,
  ) {
    const target = approach({ x, y });
    if (!target || !clear(x, y, props)) return false;
    seats.push({ x, y, facing, seated: false, target, practice: drill });
    return true;
  }
  if (place === "daily-actions-section") {
    const range = props.find((p) => p.kind === "targets" && p.y > 65)!;
    const dummy = props.find((p) => p.kind === "dummy")!;
    const x = small ? 40 : 33;
    practice(x, range.y, "side", {
      kind: "range",
      reach: x - range.x - range.w / 4,
    });
    const distance = small ? 16 : 11;
    practice(dummy.x - distance, dummy.y, "right", {
      kind: "strike",
      reach: distance,
    });
  }
  if (place === "duels-section" || place === "tournaments-section" || inside) {
    const gap = small ? 20 : 13;
    for (const mid of random.shuffle([44, 54, 49, 60, 39])) {
      const y = random.int(60, 70);
      const left = Math.round(mid - gap / 2);
      if (
        !practice(left, y, "right", {
          kind: "spar",
          reach: gap / 2,
          partner: 1,
        })
      )
        continue;
      if (
        practice(left + gap, y, "side", {
          kind: "spar",
          reach: gap / 2,
          partner: 0,
        })
      )
        break;
      seats.pop();
    }
  }
  const count = inn
    ? random.int(2, small ? 3 : 4)
    : random.int(small ? 4 : 7, small ? 6 : 10);
  const zone = (x: number) => (x < 34 ? 0 : x > 66 ? 2 : 1);
  let candidates = random.shuffle(spaces).filter(
    ({ x, y }) =>
      !seats.some((s) => {
        if (!s.practice || Math.abs(y - s.y) > height) return false;
        const end = s.x + (s.facing === "right" ? 1 : -1) * s.practice.reach;
        return (
          x >= Math.min(s.x, end) - width && x <= Math.max(s.x, end) + width
        );
      }),
  );
  for (let i = 0; i < count; i++) {
    candidates = candidates.filter(available);
    if (!candidates.length) break;
    const density = [0, 0, 0];
    for (const seat of seats) density[zone(seat.x)]++;
    const preferred = random
      .shuffle([0, 1, 2])
      .sort((a, b) => density[a] - density[b]);
    let found = false;
    for (const band of preferred) {
      for (const p of candidates) {
        if (zone(p.x) !== band) continue;
        const target = approach(p);
        if (!target) continue;
        guest(p.x, p.y, random.pick(faces), false, target);
        found = true;
        break;
      }
      if (found) break;
    }
    if (!found) break;
  }

  const pairs: [number, number][] = [];
  seats.forEach((left, i) =>
    seats.forEach((right, j) => {
      const dx = right.x - left.x;
      if (
        left.practice ||
        right.practice ||
        left.seated !== right.seated ||
        dx < (small ? 9 : 7) ||
        dx > (small ? 23 : 15) ||
        Math.abs(left.y - right.y) > (small ? 5 : 7)
      )
        return;
      if (
        !left.seated &&
        props.some(
          (p) =>
            p.x > left.x &&
            p.x < right.x &&
            Math.abs(p.y - (left.y + right.y) / 2) < p.h / 2,
        )
      )
        return;
      pairs.push([i, j]);
    }),
  );
  const topic = inside ? ["Твой ход.", "Смотри!"] : topics[place];
  const lines = random.shuffle(topic ? [...exchanges, topic] : exchanges);
  const amount = random.int(0, Math.min(3, Math.floor((seats.length - 1) / 2)));
  const moods = random.shuffle(["laugh", "angry", "talk"] as const);
  // Share the fourteen-second animation loop between up to three pairs.
  const firstRemark = random.int(1, 4) / 10;
  let chats = 0;
  for (const [i, j] of random.shuffle(pairs)) {
    if (chats >= amount) break;
    const left = seats[i],
      right = seats[j];
    if (left.chat || right.chat) continue;
    if (
      !left.seated &&
      seats.filter((s) => !s.seated && !s.chat && !s.practice).length <= 2
    )
      continue;
    const mood = moods[chats];
    const [ask, reply] =
      mood === "laugh"
        ? random.pick([
            ["Опять за ужин?", "Ха-ха! За два!"],
            ["Я ему — бац!", "Ха-ха-ха!"],
            ["Сдался щиту?", "А он крепче!"],
          ])
        : mood === "angry"
          ? random.pick([
              ["Ты жульничал!", "Докажи!"],
              ["Верни долг!", "Не кричи!"],
              ["Подножка?!", "Сам упал!"],
            ])
          : lines[chats];
    const delay = firstRemark + chats * 4.65;
    left.facing = "quarterRight";
    right.facing = "diagonal";
    left.chat = { partner: j, line: ask, mood, delay };
    right.chat = { partner: i, line: reply, mood, delay: delay + 2.3 };
    chats++;
  }
  // A visitor reads a notice, or slips out through the bottom of the scene.
  const boards: Partial<Record<PlaceId, number[]>> = {
    contracts: [15, 85],
    "daily-actions-section": [85],
    "tournaments-section": [50],
    "endgame-section": [15],
    "bosses-section": [15],
    forge: [85],
    legacy: [85],
    chronicle: [50],
    fighters: inside ? [15] : [29, 71],
    "dungeons-section": [85],
  };
  const free = random.shuffle(
    seats.filter((s) => !s.seated && !s.practice && !s.chat),
  );
  const jobs = [
    { x: random.pick(boards[place] ?? [50]), y: 42, exit: false },
    { x: random.pick([43, 57]), y: 96, exit: true },
  ];
  // Keep onlookers out of the firing line and between the two duelists.
  const lanes = seats.flatMap((s) => {
    if (!s.practice) return [];
    const reach = s.practice.reach;
    const sign = s.facing === "right" ? 1 : -1;
    return [
      {
        x: s.x + (sign * reach) / 2,
        y: s.y,
        w: reach,
        h: 12,
        kind: "practice",
      },
    ];
  });
  for (const job of jobs) {
    if (!job.exit && place === "duels-section") continue;
    if (!free.length) break;
    const { x, y, exit } = job;
    const goal = { x, y };
    if (!clear(x, y, props)) continue;
    for (const actor of free) {
      if (Math.hypot(actor.x - x, actor.y - y) < 12) continue;
      const obstacles = props.concat(
        lanes,
        seats
          .filter((s) => s !== actor && !s.seated)
          .map((s) => ({
            x: s.x,
            y: s.y,
            w: small ? 10 : 6,
            h: 10,
            kind: "visitor",
          })),
      );
      if (!clear(x, y, obstacles)) continue;
      const path = route(actor, goal, obstacles);
      const end = path[path.length - 1];
      if (!end || end.x !== x || end.y !== y) continue;
      actor.trip = {
        path,
        exit,
        delay: random.int(500, 1800) + (exit ? 4700 : 0),
      };
      free.splice(free.indexOf(actor), 1);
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
  if (clear(goal.x, goal.y, props)) {
    if (direct(best, goal)) path.push(goal);
    else {
      const corner = [
        { x: goal.x, y: best.y },
        { x: best.x, y: goal.y },
      ].find(
        (q) => clear(q.x, q.y, props) && direct(best, q) && direct(q, goal),
      );
      if (corner) path.push(corner, goal);
    }
  }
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
