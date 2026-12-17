import type { HeroClass } from "../../../../gameplay/core/WorldTypes";
import type { SceneAction } from "./ArenaScene";

type Side = "left" | "right";

export function playExchange(
  root: HTMLDivElement,
  action: SceneAction,
  classes: Record<Side, HeroClass>,
  speed: number,
) {
  if (
    !root.animate ||
    document.documentElement.dataset.motion === "reduced" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const motions: Animation[] = [];
  const attacker = action.from;
  const defender = attacker === "left" ? "right" : "left";
  const id = classes[attacker];
  const duration = Math.min(speed, 880);
  function move(
    side: Side,
    selector: string,
    poses: [number, string][],
    origin?: string,
  ) {
    const nodes = root.querySelectorAll<HTMLElement>(
      `.arena-side.${side} ${selector}`,
    );
    if (!nodes.length) return;
    const frames = poses.map(([offset, transform]) => ({
      offset,
      transform,
      ...(origin ? { transformOrigin: origin } : {}),
    }));
    for (const node of nodes)
      motions.push(node.animate(frames, { duration, easing: "linear" }));
  }
  const rotate = (
    side: Side,
    selector: string,
    origin: string,
    angles: [number, number][],
  ) =>
    move(
      side,
      selector,
      angles.map(([t, a]) => [t, `rotate(${a}deg)`]),
      origin,
    );
  const bendKnee = (leg: "lead" | "rear", angles: [number, number][]) => {
    const prefix = "." + leg + "-leg ";
    rotate(attacker, prefix + ".shin", "23px 51px", angles);
    move(
      attacker,
      prefix + ".coat-hem",
      angles.map(([t, angle]) => [
        t,
        `rotate(${angle * 0.72}deg) scaleY(${1 - Math.abs(angle) * 0.003})`,
      ]),
      "22px 51px",
    );
  };
  const reach = (
    side: Side,
    arm: "lead" | "rear",
    poses: [number, number, number, number][],
  ) => {
    const prefix = "." + arm + "-arm ";
    rotate(
      side,
      prefix + ".arm",
      "22px 23px",
      poses.map(([t, a]) => [t, a]),
    );
    rotate(
      side,
      prefix + ".forearm",
      "18px 30px",
      poses.map(([t, , b]) => [t, b]),
    );
    rotate(
      side,
      prefix + ".grip",
      "17px 38px",
      poses.map(([t, , , c]) => [t, c]),
    );
  };
  const lean = (side: Side, poses: [number, number][]) => {
    rotate(side, ".fighter-frame", "32px 57px", poses);
    for (const [layer, amount, pivot] of [
      [".cape-back", 1.15, "32px 21px"],
      [".coat-tail", 0.64, "32px 38px"],
      [".tabard", 0.9, "32px 39px"],
    ] as const) {
      move(
        side,
        layer,
        poses.map(([t, angle]) => [
          t,
          `skewX(${angle * amount}deg) scaleY(${1 - Math.abs(angle) * 0.006})`,
        ]),
        pivot,
      );
    }
  };
  const travel = (fraction: number) => `translateX(${fraction * 100}%)`;
  const ranged = id === "Archer" || id === "Wizard" || id === "Gunsmith";
  function pivot(side: Side, beats: [number, number][]) {
    const actor = root.querySelector<SVGGElement>(
      ".arena-side." + side + " .fighter-frame[data-turn]",
    );
    if (!actor) return;
    const poses = actor.dataset
      .turn!.split(";")
      .map((line) => line.split(" ").map(Number));
    const sequence = beats.map(([offset, index]) => ({
      offset,
      index,
      pose: poses[index],
    }));
    const frames = (
      selector: string,
      draw: (index: number, pose: number[]) => Keyframe,
    ) => {
      for (const part of actor.querySelectorAll(selector))
        motions.push(
          part.animate(
            sequence.map(({ offset, index, pose }) => ({
              offset,
              easing: "steps(1,end)",
              ...draw(index, pose),
            })),
            { duration },
          ),
        );
    };
    ["front", "quarter", "profile"].forEach((view, j) =>
      frames(".facing-" + view, (i) => ({
        visibility: i === j ? "visible" : "hidden",
      })),
    );
    for (const [j, key] of ["far", "near"].entries()) {
      frames("." + key + "-joint", (i, pose) => ({
        transform:
          "translateX(" +
          pose[j] +
          "px) scaleX(" +
          (j === 0 && i !== 0 ? 0.86 : 1) +
          ")",
        transformOrigin: (j === 0 ? 20 : 44) + "px 23px",
      }));
    }
    frames(".lead-leg", (_, pose) => ({
      transform: "translateX(" + pose[2] + "px)",
    }));
    frames(".rear-leg", (_, pose) => ({
      transform: "translateX(" + -pose[2] + "px)",
    }));
    frames(".mantle-depth", (i, pose) => ({
      transform:
        "translateX(" + pose[3] + "px) scaleX(" + [1, 0.86, 0.61][i] + ")",
      transformOrigin: "32px 21px",
    }));
    frames(".rear-leg .greave", (i) => ({
      transform: i === 0 ? "none" : "scaleX(-1)",
      transformOrigin: "23px 51px",
    }));
    frames(".hip-depth :is(.coat-front,.coat-skirt)", (i) => ({
      visibility: i === 2 ? "hidden" : "visible",
    }));
    const drive = side === attacker && !ranged && action.damage > 0;
    for (const [part, pivot, angle] of [
      [".side-coat", "32px 39px", drive ? -13 : 3],
      [".profile-hem", "32px 51px", drive ? -11 : 2],
    ] as const) {
      rotate(side, part, pivot, [
        [0, 0],
        [0.22, angle * 0.5],
        [0.4, angle],
        [0.55, angle * 0.65],
        [0.72, -angle * 0.3],
        [1, 0],
      ]);
    }
  }
  pivot(
    attacker,
    action.damage <= 0
      ? [
          [0, 0],
          [0.25, 1],
          [0.68, 1],
          [0.85, 0],
          [1, 0],
        ]
      : ranged
        ? [
            [0, 0],
            [0.12, 1],
            [0.23, 2],
            [0.59, 1],
            [0.81, 0],
            [1, 0],
          ]
        : [
            [0, 0],
            [0.1, 1],
            [0.24, 2],
            [0.34, 1],
            [0.46, 2],
            [0.62, 1],
            [0.83, 0],
            [1, 0],
          ],
  );
  if (action.damage > 0)
    pivot(defender, [
      [0, 0],
      [0.32, 1],
      [0.45, 2],
      [0.57, 1],
      [0.73, 0],
      [1, 0],
    ]);
  function blades(side: Side, attack: boolean) {
    const who = classes[side];
    if (who !== "Knight" && who !== "Swordsman") return;
    rotate(
      side,
      ".lead-arm .hand-prop",
      "0 0",
      attack
        ? [
            [0, -132],
            [0.16, -70],
            [0.3, -10],
            [0.45, -8],
            [0.57, -20],
            [0.72, -81],
            [1, -132],
          ]
        : [
            [0, -132],
            [0.32, -38],
            [0.49, -18],
            [0.6, -40],
            [1, -132],
          ],
    );
    if (who === "Swordsman")
      rotate(
        side,
        ".rear-arm .hand-prop",
        "0 0",
        attack
          ? [
              [0, -132],
              [0.24, -85],
              [0.42, -20],
              [0.56, -8],
              [0.77, -78],
              [1, -132],
            ]
          : [
              [0, -132],
              [0.39, -76],
              [0.54, -42],
              [1, -132],
            ],
      );
  }
  blades(attacker, action.damage > 0);
  if (action.damage > 0) blades(defender, false);
  const bash =
    action.skillId === "shield-bash" || action.skillId === "relic-aegis";
  const advance = (progress: number) =>
    `translateX(calc(max(0px, var(--spread) * 2 - var(--unit) * ${bash ? 0.53 : id === "Monk" ? 0.63 : 0.79}) * ${progress}))`;
  const lead: [number, number, number, number] = [0, 14, 18, -32];
  const rest: [number, number, number, number] = [1, 14, 18, -32];
  if (action.damage <= 0) {
    reach(attacker, "lead", [
      lead,
      [0.29, 26, 47, -46],
      [0.55, 33, 68, -67],
      rest,
    ]);
    reach(attacker, "rear", [
      [0, -10, 5, 5],
      [0.45, -26, -55, 62],
      [1, -10, 5, 5],
    ]);
    lean(attacker, [
      [0, 0],
      [0.4, 6],
      [0.6, -4],
      [1, 0],
    ]);
  } else if (!ranged) {
    const quick =
      action.skillId === "riposte" ||
      (action.turn % 3 === 0 && !action.critical);
    move(attacker, ".arena-motion", [
      [0, "none"],
      [0.11, travel(-0.035)],
      [0.24, advance(0.38)],
      [0.37, advance(0.73)],
      [0.48, advance(1)],
      [0.58, advance(1)],
      [0.75, advance(0.48)],
      [0.91, advance(0.13)],
      [1, "none"],
    ]);
    lean(attacker, [
      [0, 0],
      [0.12, 6],
      [0.33, -5],
      [0.48, -12],
      [0.65, -7],
      [0.87, 3],
      [1, 0],
    ]);
    rotate(attacker, ".lead-leg .thigh", "27px 39px", [
      [0, 5],
      [0.13, 32],
      [0.27, -9],
      [0.42, 37],
      [0.54, 23],
      [0.68, -9],
      [0.82, 23],
      [1, 5],
    ]);
    bendKnee("lead", [
      [0, 0],
      [0.14, -50],
      [0.23, 1],
      [0.36, -32],
      [0.49, -21],
      [0.61, -12],
      [0.82, -34],
      [1, 0],
    ]);
    rotate(attacker, ".rear-leg .thigh", "27px 39px", [
      [0, 4],
      [0.14, 18],
      [0.27, -21],
      [0.43, 19],
      [0.62, 21],
      [0.74, -11],
      [0.88, 27],
      [1, 4],
    ]);
    bendKnee("rear", [
      [0, 0],
      [0.18, 7],
      [0.27, 45],
      [0.4, 0],
      [0.61, 8],
      [0.74, 33],
      [0.92, 1],
      [1, 0],
    ]);
    if (bash) {
      reach(attacker, "lead", [
        lead,
        [0.31, 4, 36, -21],
        [0.53, -14, 45, -8],
        rest,
      ]);
      reach(attacker, "rear", [
        [0, -10, 5, 5],
        [0.23, -48, -37, 72],
        [0.48, -74, -22, 78],
        [0.61, -65, -29, 99],
        [1, -10, 5, 5],
      ]);
    } else {
      reach(attacker, "lead", [
        lead,
        [0.15, 30, 54, -58],
        quick ? [0.32, 2, 47, -107] : [0.32, 75, 60, -99],
        [0.48, 65, 13, id === "Monk" ? -140 : -155],
        [0.61, 48, 18, -156],
        [0.79, 19, 28, -79],
        rest,
      ]);
      reach(attacker, "rear", [
        [0, -10, 5, 5],
        [0.25, 28, 8, -17],
        id === "Swordsman" ? [0.56, -46, -62, 182] : [0.56, -28, -41, 59],
        [0.8, 12, -6, -2],
        [1, -10, 5, 5],
      ]);
    }
    rotate(attacker, ".fighter-head", "32px 17px", [
      [0, 0],
      [0.29, 5],
      [0.52, 10],
      [1, 0],
    ]);
  } else {
    const gun = id === "Gunsmith";
    const draw = id === "Archer";
    const angle = gun ? -42 : draw ? -89 : -113;
    lean(attacker, [
      [0, 0],
      [0.26, -5],
      [0.38, gun ? 6 : 1],
      [0.55, -2],
      [1, 0],
    ]);
    reach(attacker, "lead", [
      lead,
      [0.17, 42, 37, angle],
      [0.3, 65, 17, angle],
      [0.37, gun ? 54 : 64, gun ? 40 : 19, angle + 8],
      [0.61, 47, 19, angle + 14],
      rest,
    ]);
    reach(attacker, "rear", [
      [0, -10, 5, 5],
      draw ? [0.2, -98, -29, 113] : [0.2, -52, -44, 93],
      [0.32, draw ? -89 : -41, draw ? -37 : -47, 98],
      [0.52, draw ? 12 : -16, -48, 55],
      [1, -10, 5, 5],
    ]);
    if (draw) {
      for (const upper of [true, false]) {
        move(attacker, upper ? ".bow-top" : ".bow-bottom", [
          [0, "none"],
          [0.27, `skewX(${upper ? -23 : 23}deg)`],
          [0.34, `skewX(${upper ? 4 : -4}deg)`],
          [0.42, "none"],
        ]);
      }
    }
    if (gun)
      move(attacker, ".arena-motion", [
        [0, "none"],
        [0.31, "none"],
        [0.38, travel(-0.04)],
        [0.69, "none"],
      ]);
    const distance = draw ? 0.51 : gun ? 0.59 : 0.75;
    const drop = draw ? 0.04 : gun ? 0.14 : 0.33;
    move(attacker, ".arena-bolt", [
      [0, "none"],
      [0.29, "none"],
      [
        0.5,
        `translate(calc(var(--spread) * 2 - var(--unit) * ${distance}), calc(var(--unit) * ${drop}))`,
      ],
    ]);
  }
  if (action.damage > 0) {
    const kick = action.critical ? 1.55 : 1;
    move(defender, ".arena-motion", [
      [0, "none"],
      [0.46, "none"],
      [0.55, travel(-0.075 * kick)],
      [0.7, travel(-0.055 * kick)],
      [1, "none"],
    ]);
    lean(defender, [
      [0, 0],
      [0.45, 0],
      [0.56, 9 * kick],
      [0.72, 5],
      [1, 0],
    ]);
    reach(defender, "lead", [
      lead,
      [0.35, 22, 44, -75],
      [0.56, -4, 45, -29],
      rest,
    ]);
    rotate(defender, ".fighter-head", "32px 18px", [
      [0, 0],
      [0.45, 0],
      [0.55, 12],
      [0.8, 0],
      [1, 0],
    ]);
    rotate(defender, ".rear-leg .thigh", "27px 39px", [
      [0, 4],
      [0.46, 4],
      [0.63, 24],
      [0.76, 16],
      [1, 4],
    ]);
  }
  return () => motions.forEach((animation) => animation.cancel());
}
