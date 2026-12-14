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
export const sigils = {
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
