// This stretch of the northern frontier meets the tributary that runs through town.
export function drawBorder(
  rect: (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
  ) => void,
  w: number,
  top: number,
  field: number,
  portrait: boolean,
  river: (y: number) => number,
  radius: number,
) {
  const cross = Math.round(w * (portrait ? 0.33 : 0.17));
  const half = Math.max(5, Math.min(11, Math.round(field * 0.038)));
  const middle = (x: number) =>
    top +
    Math.round(
      field * 0.058 +
        Math.sin((x - cross) * 0.048) * 2 +
        Math.sin((x - cross) * 0.1),
    );
  const slate = "#343751";
  for (let x = 0; x < w; x++) {
    const y = middle(x),
      edge = y - half,
      shore = y + half;
    rect(x, edge - 5, 1, 6, "#536f70");
    rect(x, edge - 1, 1, 2, "#bdb885");
    rect(x, edge, 1, half * 2, "#3488a0");
    rect(x, edge, 1, 3 + (x % 13 === 1 ? 2 : 0), "#315e80");
    rect(x, shore - 3, 1, 3, "#59b8bb");
    if (Math.abs(x - river(shore)) < radius) {
      rect(x, y, 1, half + 1, "#3488a0");
    } else {
      rect(x, shore, 1, 2, "#b0e1c0");
      rect(x, shore + 1, 1, 2, "#887050");
      rect(x, shore + 3, 1, 2 + (x % 3), "#99b461");
    }
  }
  for (let x = 1; x < w; x += 5) {
    const y = middle(x) - half;
    if (x % 4) rect(x, y - 4 - (x % 5), 3, 7, "#355962");
    if (x % 3 === 0) rect(x, y + 3, (x % 6) + 2, 1, "#6dc5c6");
  }
  const castle = portrait ? cross + 17 : Math.round(w * 0.395);
  for (let d = -24; d < 25; d++) {
    const y = middle(castle + d) - half;
    rect(castle + d, y - 8, 1, 7, "#777c96");
    rect(castle + d, y - 8, 1, 1, "#bdbbb0");
    if (d % 4 === 0) rect(castle + d, y - 10, 2, 2, slate);
  }
  for (const d of [-22, 0, 22]) {
    const x = castle + d,
      y = middle(x) - half - 1,
      h = d ? 13 : 19;
    rect(x - 5, y - h, 11, h, slate);
    rect(x - 4, y - h, 8, h - 1, "#9898a5");
    rect(x - 4, y - h, 3, h - 1, "#d4c7b6");
    rect(x - 1, y - h + 3, 2, 4, "#ffe7a7");
    for (let i = 0; i < 6; i++)
      rect(
        x - 6 + i,
        y - h - 2 * i,
        13 - i * 2,
        2,
        i % 2 ? "#444172" : "#555188",
      );
    rect(x, y - h - 17, 1, 8, slate);
    rect(x + 1, y - h - 17, 6, 3, "#d39252");
    rect(x - 3, y + 3, 7, 2, "#385777");
  }
  const y = middle(cross);
  for (const d of [-1, 1]) {
    const base = y + d * half;
    rect(cross - 7, base - 3, 15, 7, slate);
    rect(cross - 6, base - 3, 13, 5, "#b68c64");
    rect(cross - 6, base - 3, 13, 1, "#ffd993");
    for (const z of [-6, 6]) {
      rect(cross + z - 1, base - 6, 3, 8, slate);
      rect(cross + z - 1, base - 6, 3, 2, "#eab66e");
    }
  }
  return (frame: number) => {
    for (let i = 0; i < w / 7; i++) {
      const x = (i * 41 + Math.floor((frame * ((i % 2) + 1)) / 2)) % (w - 5);
      if (Math.abs(x - cross) < 12) continue;
      rect(
        x,
        middle(x) + (i % 5) - 2,
        2 + (i % 4),
        1,
        i % 3 ? "#56adbb" : "#a1dfd5",
      );
    }
  };
}
