import type { PlaceId } from "./places";
import type { warStage } from "../../../../../../gameplay/world/banners/Chronicle";
import type { FactionId } from "../../../../../../gameplay/world/FactionEconomy";

export interface MapWar {
  stage: ReturnType<typeof warStage>;
  winner?: FactionId;
  side?: FactionId;
}
interface Ground {
  rect(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
  ): void;
  oval(x: number, y: number, a: number, b: number, color: string): void;
  pos(id: PlaceId): number[];
  w: number;
  h: number;
  field: number;
  top: number;
  portrait: boolean;
  houses: number[][];
}
const colors = {
  wardens: "#269986",
  "free-company": "#e98632",
  "red-ledger": "#cb4541",
};
const ink = "#392333",
  linen = "#ffe3a0";

export function roadPoint(
  x: number,
  y: number,
  a: number,
  b: number,
  t: number,
) {
  const bend = Math.sin(t * Math.PI * 2) * 0.08;
  return [x + (a - x) * t + bend * (b - y), y + (b - y) * t + bend * (a - x)];
}

export function laySiege(ground: Ground, { stage, winner, side }: MapWar) {
  const { w, h, top, field, pos, rect, oval, portrait, houses } = ground;
  const [castleX, castleY] = pos("endgame-section");
  function ensign(x: number, y: number, c: string) {
    rect(x - 1, y - 12, 2, 14, ink);
    rect(x - 1, y - 13, 2, 2, linen);
    rect(x, y - 11, 10, 7, ink);
    rect(x, y - 10, 9, 5, c);
    rect(x, y - 10, 7, 1, linen);
    rect(x + 2, y - 9, 3, 3, linen);
    rect(x + 3, y - 8, 1, 1, ink);
  }
  if (stage === "peace") {
    if (winner) {
      ensign(castleX, castleY - 35, colors[winner]);
      const [x, y] = pos("chronicle");
      ensign(x + 12, y - 14, colors[winner]);
    }
    return;
  }
  const assault = stage === "assault";
  const burning = assault || stage === "siege";
  const tint = assault ? "#64203370" : burning ? "#6526414d" : "#7c51201c";
  rect(0, 0, w, h, tint);
  const primary = side ?? "wardens";
  const others = (Object.keys(colors) as FactionId[]).filter(
    (id) => id !== primary,
  );
  function camp(fx: number, fy: number, id: FactionId, large = false) {
    const x = Math.round(w * fx),
      y = top + Math.round(field * fy);
    oval(x, y, large ? 20 : 14, 5, "#5f493e");
    oval(x, y - 1, large ? 19 : 13, 4, "#b48356");
    function tent(a: number, b: number, r: number) {
      rect(a - 1, b - r - 3, 2, 4, ink);
      for (let n = 0; n < r; n++) {
        rect(a - n - 1, b - r + n, n * 2 + 3, 1, ink);
        rect(a - n, b - r + n, n + 1, 1, n % 3 === 0 ? "#ffe8b5" : "#ecca87");
        rect(a + 1, b - r + n, n, 1, colors[id]);
        if (n > r / 2) rect(a - 2, b - r + n, 3, 1, ink);
      }
      rect(a - r, b, r * 2 + 1, 1, ink);
    }
    if (large) tent(x - 11, y - 1, 6);
    tent(x + 6, y - 2, 6);
    tent(x - 2, y + 2, 9);
    ensign(x - 3, y - 8, colors[id]);
    for (const dir of [-1, 1]) {
      const u = x + dir * (large ? 16 : 11);
      rect(u, y - 5, 1, 8, ink);
      rect(u - 1, y - 5, 3, 3, "#df542f");
      rect(u, y - 6, 1, 3, "#ffe684");
    }
  }
  if (portrait) {
    camp(0.5, 0.476, primary, true);
    camp(0.295, 0.276, others[0]);
    camp(0.32, 0.748, others[1]);
  } else {
    camp(0.6, 0.557, primary, true);
    camp(0.385, 0.367, others[0]);
    camp(0.795, 0.395, others[1]);
  }
  const fires: number[][] = [];
  function burn(x: number, y: number, size: number) {
    fires.push([x, y, size]);
    for (let n = 0; n < 6; n++) {
      const r = size - Math.floor((n * size) / 7);
      rect(x - r + (n % 2), y - 1 - n, 2 * r, 2, n < 2 ? "#492735" : "#694036");
    }
    oval(x, y - 5, size + 5, size + 1, "#e9492126");
    oval(x, y - 4, size + 2, size, "#ffa13440");
  }
  if (burning) {
    burn(castleX - 14, castleY - 15, 7);
    if (assault) burn(castleX + 14, castleY - 15, 8);
    const [cityX, cityY] = pos("chronicle");
    burn(cityX + 10, cityY - 11, 6);
    for (const [x, y] of houses.slice(0, assault ? 8 : 4)) burn(x, y - 10, 5);
    const [gateX, gateY] = pos("tournaments-section");
    burn(gateX - 13, gateY - 8, 5);
    if (assault) {
      for (const id of ["shop", "contracts", "fighters"] as const) {
        const [x, y] = pos(id);
        burn(x - 7, y - 11, 7);
      }
    }
  }
  function flames(x: number, y: number, size: number, t: number) {
    // Offset every roof's smoke, sparks and three tongues of flame independently.
    for (let i = 0; i < 5; i++) {
      const n = (t + 6 * i) % 30,
        r = 2 + Math.floor(n / 5);
      const u = x + Math.round(n * 0.61 + Math.sin(n * 0.4) * 1.5);
      const v = y - size - 4 - n;
      rect(
        u - r,
        v,
        r * 2,
        r,
        n < 11 ? "#452e40bc" : n < 21 ? "#563b4d86" : "#57415552",
      );
      rect(u - r + 1, v - 2, r, 3, "#46313c54");
    }
    for (let i = -1; i <= 1; i++) {
      const u = x + Math.round(i * size * 0.62);
      const length =
        size + (i === 0 ? 6 : 1) + Math.round(Math.sin((t + i * 3) * 1.2) * 2);
      for (let j = 0; j < length; j++) {
        const r = Math.floor((1 - j / length) * size * 0.62);
        const a =
          u +
          Math.round((((Math.sin(t * 0.8 + j * 0.83) + 1.2) * j) / length) * 2);
        rect(a - r, y - j, r * 2 + 1, 1, "#bb3827");
        if (j < length - 2)
          rect(a - r + 1, y - j, Math.max(1, r * 2 - 1), 1, "#ff7628");
        if (j < length * 0.53)
          rect(
            a - Math.floor(r * 0.6),
            y - j,
            r + 1,
            1,
            j < 3 ? "#fff1a1" : "#ffbf35",
          );
      }
      const spark = (i * 6 + 18 + t) % 18;
      rect(u + Math.floor(spark * 0.42), y - length - spark, 1, 2, "#ffcf60");
    }
  }
  function march(from: PlaceId, to: PlaceId, id: FactionId, t: number) {
    const [x, y] = pos(from),
      [a, b] = pos(to),
      count = assault ? 4 : 3;
    if (Math.hypot(x - a, y - b) < 50) return;
    const time = t % 112;
    for (let i = 0; i < count; i++) {
      const f = 0.28 + Math.min(time, 112 - time) / 164 + i * 0.042;
      const [px, py] = roadPoint(x, y, a, b, f);
      const u = Math.round(px),
        v = Math.round(py);
      const step = (t + i) % 4 < 2 ? 1 : 0;
      rect(u - 2, v, 5, 1, "#3d263d91");
      rect(u - 1, v - 7, 3, 3, ink);
      rect(u - 1, v - 7, 3, 1, "#dfdfc7");
      rect(u, v - 6, 2, 1, "#8e8992");
      rect(u - 2, v - 4, 5, 4, ink);
      rect(u - 2, v - 4, 4, 3, colors[id]);
      rect(u + step, v - 1, 1, 2, ink);
      if (i === 0) {
        rect(u - 3, v - 12, 1, 12, ink);
        rect(u - 8, v - 11, 5, 4, ink);
        rect(u - 8, v - 11, 5, 3, colors[id]);
        rect(u - 6, v - 10, 1, 1, linen);
      }
    }
  }
  return (tick: number) => {
    march("duels-section", "dungeons-section", others[0], tick);
    march("shop", "tournaments-section", primary, tick + 38);
    march("contracts", portrait ? "forge" : "fighters", others[1], tick + 72);
    if (assault)
      march(
        portrait ? "fighters" : "chronicle",
        "endgame-section",
        primary,
        tick + 18,
      );
    fires.forEach(([x, y, r], i) => flames(x, y, r, tick + i * 8));
  };
}
