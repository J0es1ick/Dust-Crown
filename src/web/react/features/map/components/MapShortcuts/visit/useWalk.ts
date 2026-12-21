import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import type { Facing } from "../../../../equipment/components/Artwork/useProjection";
import { useUiPreferences } from "../../../../../app/state/GameContext";

import {
  route,
  clear,
  type Fixture,
  type Position,
  type Stop,
} from "./floorPlan";
export const strideMs = 720;
export const strideHeights = 0.76;
const directions: Facing[] = [
  "right",
  "quarterRight",
  "front",
  "diagonal",
  "side",
  "rearLeft",
  "back",
  "rearRight",
];
export function directionFor(dx: number, dy: number) {
  return directions[(8 + Math.round((Math.atan2(dy, dx) * 4) / Math.PI)) % 8];
}
const keys: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
};
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
export function useWalk(
  spots: Stop[],
  props: Fixture[],
  paused: boolean,
  onReach: (i: number) => void,
  roomKey: string,
) {
  const field = useRef<HTMLDivElement>(null);
  const avatar = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 50, y: 89 });
  const move = useRef<(p: Position) => void>(() => {});
  const [facing, turn] = useState<Facing>("back");
  const [walking, walk] = useState(false);
  const [near, approach] = useState(-1);
  const latest = useRef({ spots, props, onReach });
  latest.current = { spots, props, onReach };
  const { reducedMotion } = useUiPreferences();
  const moving = useRef(new Map<number, Position | null>());
  const updateNear = useRef(() => {});
  const track = useCallback((index: number, p?: Position | null) => {
    if (p !== undefined) moving.current.set(index, p);
    else moving.current.delete(index);
    updateNear.current();
  }, []);
  const previousRoom = useRef(roomKey);
  useEffect(() => {
    if (
      previousRoom.current !== roomKey ||
      !clear(pos.current.x, pos.current.y, props)
    ) {
      previousRoom.current = roomKey;
      pos.current = { x: 50, y: 89 };
      if (avatar.current)
        Object.assign(avatar.current.style, {
          left: "50%",
          top: "89%",
          zIndex: "89",
        });
      turn("back");
      approach(-1);
    }
  }, [roomKey, props]);
  useEffect(() => {
    if (paused) return;
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    );
    const held = new Set<string>();
    let goal: Position | undefined;
    let path: Position[] = [];
    let frame = 0,
      previous = 0;
    let direction: Facing | undefined;
    const floor = field.current;
    const figure = avatar.current;
    if (!floor || !figure) return;
    let width = 1,
      height = 1,
      speed = 0;
    const measure = () => {
      width = floor.clientWidth || 1;
      height = floor.clientHeight || 1;
      speed = (100 * figure.clientHeight * strideHeights) / strideMs;
    };
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : undefined;
    observer?.observe(floor);
    observer?.observe(figure);
    measure();
    const p = pos.current;
    function closest() {
      let index = -1,
        dist = 10;
      latest.current.spots.forEach((stop, i) => {
        const live = moving.current.get(i);
        if (live === null) return;
        const s = live ?? stop;
        const d = Math.hypot(s.x - p.x, s.y - p.y);
        if (d < dist) {
          dist = d;
          index = i;
        }
      });
      return index;
    }
    let nearest = closest();
    approach(nearest);
    updateNear.current = () => {
      const current = closest();
      if (nearest !== current) {
        nearest = current;
        approach(current);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      goal = undefined;
      held.clear();
      walk(false);
    };
    function tick(now: number) {
      const dt = previous ? Math.min(50, now - previous) : 16;
      previous = now;
      let dx = 0,
        dy = 0;
      if (goal) {
        dx = (goal.x - p.x) * width;
        dy = (goal.y - p.y) * height;
      } else
        for (const k of held) {
          dx += keys[k][0];
          dy += keys[k][1];
        }
      const size = Math.hypot(dx, dy);
      const step = dt * speed;
      const done =
        goal && (size <= step || reducedMotion || prefersReduced?.matches);
      let moved = false;
      if (size > 0) {
        const next = directionFor(dx, dy);
        if (direction !== next) {
          direction = next;
          turn(next);
        }
        const nx = clamp(
          done && goal ? goal.x : p.x + (step * dx) / size / width,
          5,
          95,
        );
        const ny = clamp(
          done && goal ? goal.y : p.y + (step * dy) / size / height,
          36,
          96,
        );
        const x = goal || clear(nx, p.y, latest.current.props) ? nx : p.x;
        const y = goal || clear(x, ny, latest.current.props) ? ny : p.y;
        moved = x !== p.x || y !== p.y;
        p.x = x;
        p.y = y;
        if (avatar.current) {
          avatar.current.style.left = p.x + "%";
          avatar.current.style.top = p.y + "%";
          avatar.current.style.zIndex = String(Math.round(p.y));
        }
        updateNear.current();
      }
      if (done || (!goal && !held.size)) {
        if (goal && path.length) {
          goal = path.shift();
          frame = requestAnimationFrame(tick);
          return;
        }
        stop();
      } else {
        walk(moved);
        frame = requestAnimationFrame(tick);
      }
    }
    function start() {
      if (!frame) {
        frame = requestAnimationFrame(tick);
      }
    }
    move.current = (dest) => {
      held.clear();
      path = route(p, dest, latest.current.props);
      if (!path.length) {
        stop();
        return;
      }
      goal = path.shift();
      start();
    };
    function down(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented ||
        (e.target instanceof Element &&
          e.target.closest("input,textarea,select,[contenteditable=true]"))
      )
        return;
      if (
        e.code === "KeyE" ||
        (e.code === "Space" &&
          !(e.target instanceof Element && e.target.closest("button")))
      ) {
        e.preventDefault();
        const i = closest();
        if (!e.repeat && i >= 0) {
          stop();
          const visitor = moving.current.get(i);
          turn(
            visitor
              ? directionFor(
                  (visitor.x - p.x) * width,
                  (visitor.y - p.y) * height,
                )
              : (latest.current.spots[i].facing ?? "back"),
          );
          latest.current.onReach(i);
        }
      } else if (keys[e.code]) {
        e.preventDefault();
        held.add(e.code);
        goal = undefined;
        start();
      }
    }
    function up(e: KeyboardEvent) {
      held.delete(e.code);
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      updateNear.current = () => {};
      observer?.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
    };
  }, [paused, reducedMotion, props, roomKey]);
  function floor(e: MouseEvent<HTMLDivElement>) {
    if (paused || (e.target as Element).closest("button")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    move.current({
      x: clamp(((e.clientX - rect.left) * 100) / rect.width, 5, 95),
      y: clamp(((e.clientY - rect.top) * 100) / rect.height, 36, 96),
    });
  }
  return {
    field,
    track,
    avatar,
    near,
    walking,
    facing,
    floor,
  };
}
