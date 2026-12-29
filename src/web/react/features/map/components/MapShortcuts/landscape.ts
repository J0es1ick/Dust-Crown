import { drawBorder } from "./border";
import { laySiege, roadPoint, type MapWar } from "./siege";
import type { PlaceId } from "./places";

export const landmarks: Record<PlaceId, [number, number, number, number]> = {
  "duels-section": [32, 53, 19, 40],
  "tournaments-section": [55, 43, 51, 40],
  "daily-actions-section": [12, 39, 17, 19],
  "dungeons-section": [14, 75, 18, 63],
  shop: [44, 78, 50, 62],
  forge: [65, 73, 81, 62],
  contracts: [87, 55, 82, 40],
  chronicle: [31, 29, 50, 19],
  legacy: [72, 30, 17, 87],
  fighters: [84, 80, 81, 86],
  "bosses-section": [90, 30, 82, 19],
  "endgame-section": [51, 28, 49, 86],
};
export function drawKingdom(
  canvas: HTMLCanvasElement,
  portrait: boolean,
  height: number,
  top: number,
  field: number,
  war: MapWar,
) {
  const w = (canvas.width = portrait ? 258 : 480);
  const h = (canvas.height = height);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rect = (
    x: number,
    y: number,
    width: number,
    height: number,
    tint: string,
  ) => {
    ctx.fillStyle = tint;
    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(width),
      Math.round(height),
    );
  };
  let seed = 38127;
  const rand = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  };
  const oval = (x: number, y: number, a: number, b: number, c: string) => {
    for (let i = -b; i <= b; i++) {
      const r = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)));
      rect(x - r, y + i, r * 2 + 1, 1, c);
    }
  };
  const ink = "#333c48",
    brown = "#67483a",
    amber = "#e2a04b",
    red = "#ae4940",
    cream = "#ffe6aa",
    wall = "#ddbe89",
    shade = "#997052";
  const pos = (key: PlaceId) => {
    const p = landmarks[key];
    return [
      Math.round((w * p[portrait ? 2 : 0]) / 100),
      top + Math.round((field * p[portrait ? 3 : 1]) / 100),
    ];
  };
  const places = Object.keys(landmarks) as PlaceId[];
  const spots = places.map(pos);
  const tree = (x: number, y: number, r: number, pine: boolean) => {
    oval(x, y, r, 2, "#66945c");
    rect(x - 1, y - r - 1, 2, r + 2, brown);
    if (pine) {
      for (let i = 0; i < 3; i++) {
        const a = r - i;
        for (let j = 0; j < a; j++) {
          rect(x - j, y - 3 - i * 4 + 2 * (j - a), j * 2 + 1, 2, "#305d50");
          rect(
            x - j,
            y - 4 - i * 4 + 2 * (j - a),
            j + 1,
            2,
            i === 2 ? "#82aa59" : "#558a50",
          );
        }
      }
    } else {
      oval(x, y - r - 3, r + 1, r, "#356453");
      oval(x - 1, y - r - 5, r, r, "#578f50");
      oval(x - 2, y - r - 7, r - 1, r - 2, "#8cb657");
      rect(x - r, y - 2 * r - 4, r - 1, 2, "#b8cd67");
      rect(x + 1, y - r - 5, 2, 2, "#96b65b");
    }
  };
  rect(0, 0, w, h, "#9fbd68");
  for (let i = 0; i < 180; i++)
    oval(
      rand(w),
      rand(h),
      7 + rand(27),
      3 + rand(9),
      ["#97b865", "#aec771", "#90b46a", "#a6c670"][rand(4)],
    );
  for (let i = 0; i < (w * h) / 58; i++)
    rect(
      rand(w),
      rand(h),
      rand(3) + 1,
      1,
      ["#88aa61", "#d4d980", "#7ca264", "#b6ce72"][rand(4)],
    );
  rect(0, 0, w, top + 14, "#85b9c9");
  for (let i = 0; i < 24; i++) {
    const x = rand(w),
      y = rand(Math.max(1, top));
    rect(x, y, rand(27) + 10, 4, "#ffe7be");
    rect(x + 5, y - 3, rand(13) + 7, 4, "#ffefd2");
  }
  const peak = (x: number, base: number, size: number) => {
    for (let y = 0; y < size; y++) {
      const r = Math.floor(y * 0.84) + rand(2),
        seam = Math.floor(y * 0.2 + Math.sin(y * 0.6) * 2);
      rect(x - r, base - size + y, 2 * r + 1, 1, "#48566a");
      rect(x - r + 1, base - size + y, r + seam, 1, "#73858c");
      rect(x - r + 2, base - size + y, Math.floor(r * 0.42), 1, "#99a5a0");
      if (y < size * 0.36) {
        rect(x - r + 1, base - size + y, r + seam, 1, "#f7edd1");
        rect(x + seam, base - size + y, r - seam, 1, "#b3c9c4");
      }
    }
  };
  for (let i = -12; i < w + 40; i += 13)
    peak(i, top + 9 + rand(9), top + 10 + rand(27));
  for (let x = 0; x < w; x += 5) tree(x, top + 12 + rand(9), 3 + rand(4), true);
  const river = (y: number) =>
    w * (portrait ? 0.685 : 0.74) +
    w * (portrait ? 0.068 : 0.072) * Math.sin((y / h) * 6.28 + 0.5);
  const radius = portrait ? 8 : 11;
  for (let y = top + 5; y < h; y++) {
    const x = river(y),
      r = radius + Math.floor(Math.sin(y * 0.14) * 2) + rand(2);
    for (const [z, color] of [
      [5, "#7da464"],
      [3, "#f0d496"],
      [1, "#a6996a"],
      [0, "#488b94"],
      [-2, "#65b6b3"],
    ] as const)
      rect(x - r - z, y, (r + z) * 2, 1, color);
    if (y % 3 === 0) rect(x - r + rand(r + 3), y, 2 + rand(5), 1, "#a2dacc");
  }
  const track = (from: PlaceId, to: PlaceId) => {
    const [x, y] = pos(from),
      [a, b] = pos(to);
    for (const [width, tint] of [
      [5, "#839854"],
      [4, "#be9159"],
      [3, "#e7c780"],
    ] as const) {
      for (let i = 0; i <= 100; i++) {
        const [dx, dy] = roadPoint(x, y, a, b, i / 100);
        rect(dx - width, dy - width, width * 2, width * 2, tint);
        if (width === 3 && rand(4) === 0)
          rect(dx + rand(4) - 2, dy + rand(4) - 2, 2, 1, "#d4ad6b");
      }
    }
  };
  const edges: [PlaceId, PlaceId][] = portrait
    ? [
        ["daily-actions-section", "chronicle"],
        ["daily-actions-section", "duels-section"],
        ["chronicle", "tournaments-section"],
        ["chronicle", "bosses-section"],
        ["bosses-section", "contracts"],
        ["duels-section", "dungeons-section"],
        ["dungeons-section", "legacy"],
        ["legacy", "endgame-section"],
        ["dungeons-section", "shop"],
        ["forge", "fighters"],
        ["fighters", "endgame-section"],
        ["contracts", "tournaments-section"],
        ["forge", "contracts"],
      ]
    : [
        ["daily-actions-section", "chronicle"],
        ["chronicle", "endgame-section"],
        ["daily-actions-section", "duels-section"],
        ["duels-section", "chronicle"],
        ["duels-section", "dungeons-section"],
        ["dungeons-section", "shop"],
        ["endgame-section", "tournaments-section"],
        ["endgame-section", "legacy"],
        ["legacy", "bosses-section"],
        ["bosses-section", "contracts"],
        ["contracts", "fighters"],
        ["fighters", "forge"],
        ["legacy", "tournaments-section"],
        ["duels-section", "shop"],
        ["tournaments-section", "forge"],
      ];
  edges.push(
    ["duels-section", "tournaments-section"],
    ["tournaments-section", "shop"],
    ["shop", "forge"],
  );
  for (const edge of edges) track(...edge);
  const terrain = ctx.getImageData(0, 0, w, h).data;
  for (let y = top + 14; y < h; y += 4)
    for (let x = 0; x < w; x += 5) {
      const tx = x + rand(6),
        ty = y + rand(5);
      const edge = Math.min(tx, w - tx, ty - top - 8, h - ty);
      if (
        (edge > 12 &&
          Math.sin(tx * 0.092) + Math.cos(ty * 0.19) < 0.87 &&
          rand(30) !== 1) ||
        Math.abs(tx - river(ty)) < radius + 7 ||
        spots.some(
          ([ax, ay]) => Math.abs(tx - ax) < 26 && Math.abs(ty - ay) < 24,
        )
      )
        continue;
      const index = (ty * w + tx) * 4;
      if (terrain[index] < terrain[index + 1])
        tree(tx, ty, 4 + rand(4), rand(3) !== 0);
    }
  for (const frac of portrait ? [0.19, 0.4, 0.62, 0.86] : [0.3, 0.75]) {
    const y = top + Math.round(field * frac),
      x = river(y),
      l = radius + 5;
    rect(x - l, y - 4, l * 2, 11, brown);
    for (let i = 0; i < l * 2; i += 3) rect(x - l + i, y - 4, 2, 10, "#dcac68");
    for (const z of [-5, 5]) {
      rect(x - l, y + z, l * 2, 2, brown);
      for (let i = -l; i <= l; i += l) {
        rect(x + i - 1, y + z - 3, 3, 6, brown);
        rect(x + i - 1, y + z - 3, 3, 2, cream);
      }
    }
  }
  for (let i = 0; i < w; i += 3)
    tree(i, h - rand(9), 6 + rand(7), rand(3) !== 0);
  const hut = (x: number, y: number, r: number, tone: string) => {
    rect(x - r, y - 10, r * 2, 11, brown);
    rect(x - r + 1, y - 9, r * 2 - 3, 9, wall);
    rect(x + r - 4, y - 8, 3, 8, shade);
    rect(x - 2, y - 6, 4, 7, brown);
    rect(x - r + 2, y - 7, 2, 3, "#385564");
    rect(x - r - 2, y - 10, 2 * r + 4, 2, brown);
    for (let i = 0; i < 5; i++) {
      rect(x - r - 1 + i, y - 11 - i * 2, (r + 1 - i) * 2, 2, tone);
      rect(x - r + i, y - 11 - i * 2, 3, 2, "#e29961");
    }
    rect(x - r + 4, y - 20, (r - 4) * 2, 2, cream);
  };
  const houses: number[][] = [];
  for (let i = 0; i < (portrait ? 12 : 26); i++) {
    const x = rand(w - 25) + 12,
      y = rand(field - 16) + top + 16;
    if (
      y > top + field * 0.14 + 15 &&
      Math.abs(x - river(y)) > 25 &&
      terrain[(y * w + x) * 4] < 180 &&
      ![...spots, ...houses].some(
        ([xx, yy]) => Math.abs(xx - x) < 32 && Math.abs(yy - y) < 34,
      )
    ) {
      houses.push([x, y]);
      hut(x, y, 6 + rand(3), rand(2) ? "#78818a" : "#c26e45");
    }
  }
  const flag = (x: number, y: number, c = red) => {
    rect(x, y - 10, 1, 11, ink);
    rect(x, y - 10, 7, 4, c);
    rect(x, y - 10, 5, 1, cream);
    rect(x + 7, y - 9, 2, 2, c);
  };
  const tower = (x: number, y: number, r: number, c: string) => {
    rect(x - r, y - 14, 2 * r, 15, ink);
    rect(x - r + 1, y - 13, r * 2 - 2, 13, "#afafa0");
    rect(x - r + 1, y - 13, r, 13, "#efdbab");
    rect(x - 1, y - 10, 2, 4, ink);
    rect(x - r - 1, y - 15, 2 * r + 2, 3, ink);
    for (let i = 0; i <= r; i++) {
      rect(x - r - 1 + i, y - 16 - i * 2, (r - i + 1) * 2, 2, c);
      rect(x - r + i, y - 16 - i * 2, 2, 2, "#e5af78");
    }
  };
  const ring = (x: number, y: number) => {
    oval(x, y, 20, 7, ink);
    oval(x, y - 4, 20, 8, brown);
    oval(x, y - 6, 20, 7, wall);
    oval(x, y - 7, 17, 6, red);
    oval(x, y - 7, 14, 4, brown);
    oval(x, y - 6, 13, 3, "#d7a262");
    for (let i = -16; i <= 16; i += 4) {
      const f = Math.round(4 - (i * i) / 39);
      rect(x + i, y + f - 5, 2, 6, cream);
      rect(x + i, y + f - 1, 2, 2, shade);
    }
    rect(x - 3, y - 2, 6, 7, ink);
    rect(x - 2, y - 2, 4, 1, amber);
    flag(x - 16, y - 10);
    flag(x + 14, y - 10);
  };
  const cave = (x: number, y: number, c: string) => {
    for (let j = 0; j < 3; j++) {
      const a = x - 12 + j * 12;
      oval(a, y - 4, 10, 8, ink);
      oval(a, y - 7 - (j === 1 ? 4 : 0), 9, 9, "#625f61");
      rect(a - 6, y - 15 - (j === 1 ? 4 : 0), 11, 3, "#928579");
    }
    oval(x, y - 4, 10, 9, "#958379");
    oval(x, y - 3, 8, 9, "#262939");
    rect(x - 8, y - 5, 17, 8, "#262939");
    for (const d of [-13, 12]) {
      rect(x + d, y - 7, 2, 10, brown);
      rect(x + d - 1, y - 8, 4, 3, c);
      rect(x + d, y - 10, 2, 4, cream);
    }
    rect(x - 5, y + 2, 11, 2, shade);
    rect(x - 7, y + 4, 15, 2, wall);
  };

  const ripple = drawBorder(rect, w, top, field, portrait, river, radius);
  for (const id of places) {
    const [x, y] = pos(id);
    oval(x, y + 3, 23, 7, "#7f9957");
    oval(x, y + 1, 22, 6, "#d4b674");
    switch (id) {
      case "tournaments-section":
        ring(x, y);
        break;
      case "endgame-section":
        tower(x, y - 4, 9, "#a83f4d");
        rect(x - 15, y - 11, 30, 13, "#baa488");
        rect(x - 11, y - 11, 22, 12, cream);
        for (const d of [-14, 14]) tower(x + d, y + 1, 6, "#ac414c");
        rect(x - 4, y - 8, 8, 11, ink);
        rect(x - 4, y - 10, 8, 2, amber);
        if (!war.winner) flag(x, y - 36);
        break;
      case "duels-section":
        for (let j = 0; j < 2; j++)
          for (let k = -15; k < 16; k += 5) {
            const f = y + (j ? 5 : -7) - Math.round((k * k) / 40);
            rect(x + k - 1, f - 4, 3, 7, brown);
            rect(x + k, f - 4, 2, 4, wall);
            rect(x + k - 1, f - 2, 5, 1, shade);
          }
        for (const d of [-1, 1]) {
          for (let k = -6; k <= 6; k++) {
            rect(x + d * k - 1, y - 10 + k, 3, 3, ink);
            rect(x + d * k, y - 11 + k, 2, 3, "#fff4d5");
          }
          rect(x + d * 5 - 3, y - 6, 7, 2, amber);
          rect(x + d * 8 - 1, y - 3, 3, 3, brown);
        }
        flag(x - 17, y - 8);
        flag(x + 14, y - 8, "#397289");
        break;
      case "daily-actions-section":
        hut(x - 5, y - 2, 11, "#7c5961");
        for (const k of [-12, 11]) {
          rect(x + k - 1, y - 9, 3, 13, brown);
          for (const r of [6, 4, 2])
            oval(x + k, y - 7, r, r, r === 4 ? cream : red);
        }
        break;
      case "dungeons-section":
        cave(x, y, "#6bddce");
        break;
      case "bosses-section":
        cave(x, y, "#e75245");
        rect(x - 6, y - 22, 12, 9, cream);
        rect(x - 3, y - 14, 6, 3, cream);
        for (const d of [-5, 2]) rect(x + d, y - 18, 3, 3, ink);
        for (const d of [-1, 1])
          for (let i = 0; i < 5; i++)
            rect(x + d * (i + 5) - 1, y - 21 - i, 3, 4, cream);
        break;
      case "forge":
        hut(x - 5, y, 11, "#526076");
        rect(x + 5, y - 25, 8, 27, ink);
        rect(x + 6, y - 23, 5, 19, shade);
        rect(x + 3, y - 26, 12, 3, ink);
        rect(x + 1, y - 10, 17, 12, "#55494a");
        rect(x + 4, y - 8, 11, 9, "#d65834");
        rect(x + 6, y - 5, 6, 6, "#ffd251");
        for (let i = 0; i < 3; i++)
          rect(x + 7 + i * 3, y - 30 - i * 3, 5 + i, 2, "#f8eaca");
        break;
      case "shop":
        hut(x + 1, y - 3, 12, red);
        for (let i = 0; i < 8; i++) {
          const u = x - 16 + i * 4;
          rect(u, y - 12, 4, 7, i % 2 ? cream : "#c65842");
          rect(u, y - 7, 4, 3, i % 2 ? wall : red);
        }
        rect(x - 16, y - 1, 32, 4, brown);
        for (let i = 0; i < 9; i++)
          rect(x - 14 + i * 3, y - 3, 3, 3, [amber, red, "#719347"][i % 3]);
        break;
      case "legacy":
        for (const d of [-12, 12]) {
          rect(x + d - 2, y - 13, 5, 16, ink);
          rect(x + d - 2, y - 12, 3, 14, wall);
          rect(x + d - 3, y - 15, 7, 3, cream);
        }
        for (let i = 0; i < 12; i++) {
          const r = Math.floor(Math.sin((i / 11) * Math.PI) * 6) + 1;
          rect(x - r, y - 20 + i * 2, r * 2, 2, "#554984");
          rect(x - r + 1, y - 20 + i * 2, r, 2, "#a598de");
        }
        rect(x - 9, y, 18, 3, "#78647d");
        rect(x - 7, y - 2, 14, 2, cream);
        break;
      case "chronicle":
        hut(x, y, 16, "#4d6e81");
        tower(x, y - 2, 6, "#406982");
        oval(x, y - 13, 4, 4, brown);
        oval(x, y - 13, 3, 3, cream);
        rect(x, y - 15, 1, 3, ink);
        rect(x, y - 13, 3, 1, ink);
        break;
      case "fighters":
        hut(x, y, 15, "#465e60");
        rect(x - 18, y - 12, 36, 3, ink);
        rect(x - 14, y - 10, 3, 13, red);
        rect(x + 11, y - 10, 3, 13, red);
        rect(x - 12, y - 17, 24, 3, ink);
        rect(x - 10, y - 18, 20, 1, amber);
        rect(x - 4, y - 11, 8, 6, amber);
        rect(x - 2, y - 10, 4, 4, red);
        break;
      case "contracts":
        hut(x, y, 12, "#7a3a47");
        for (const d of [-13, -1, 11]) {
          rect(x + d - 1, y - 13, 2, 16, brown);
          rect(
            x + d - 3,
            y - 14,
            7,
            11,
            d < -1 ? "#357d67" : d === -1 ? "#ae703b" : red,
          );
          rect(x + d - 1, y - 12, 3, 4, cream);
        }
        break;
    }
  }
  const siege = laySiege(
    { rect, oval, pos, w, h, field, top, portrait, houses },
    war,
  );
  return (frame: number) => {
    ripple(frame);
    siege?.(frame);
  };
}
