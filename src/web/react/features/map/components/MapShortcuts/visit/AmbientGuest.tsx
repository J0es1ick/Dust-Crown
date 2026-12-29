import {
  memo,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { useUiPreferences } from "../../../../../app/state/GameContext";
import { css } from "../../../../../shared/ui/common";
import { FighterArt } from "../../../../equipment/components/Artwork/Artwork";
import type { Guest, Position, Stop } from "./floorPlan";
import { directionFor, strideMs, strideHeights } from "./useWalk";
import "./ambient.css";

const Visitor = memo(FighterArt);
export function rangedPractice(fighter: Props["fighter"]) {
  return (
    !!fighter.equipped.weapon &&
    ["Archer", "Gunsmith", "Wizard"].includes(fighter.classId)
  );
}
type Props = {
  mercenary?: boolean;
  teaches?: boolean;
  fighter: ComponentProps<typeof FighterArt>["fighter"];
  seat: Guest;
  population: number;
  index: number;
  near: boolean;
  paused: boolean;
  disabled: boolean;
  track: (i: number, p?: Position | null) => void;
  register: (node: HTMLButtonElement | null) => void;
  interact: () => void;
};

// The trip is entirely cosmetic. Only turns update React; E follows the live position.
function useTrip({ seat, index, track, paused }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const [pose, setPose] = useState<{
    facing: Stop["facing"];
    walking: boolean;
    away: boolean;
    reading: boolean;
  }>();
  const { reducedMotion, lightGraphics } = useUiPreferences();
  const resume = useRef<(() => void) | undefined>(undefined);
  const frozen = useRef(paused);
  useLayoutEffect(() => {
    frozen.current = paused;
    if (!paused) resume.current?.();
  }, [paused]);
  useLayoutEffect(() => {
    const node = button.current;
    const floor = node?.parentElement;
    const trip = seat.trip;
    setPose(undefined);
    if (!node || !floor || !trip || reducedMotion || lightGraphics) return;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia?.("(hover:hover)");
    const pos = { x: seat.x, y: seat.y };
    const path = [{ ...pos }, ...trip.path];
    let target = 1,
      increment = 1,
      wait = trip.delay,
      frame = 0,
      timer = 0,
      last = 0;
    let width = 1,
      height = 1,
      speed = 0;
    let facing = seat.facing,
      walking = false,
      away = false,
      reading = false;
    const position = () => {
      node.style.translate =
        Math.round(((pos.x - seat.x) * width) / 100) +
        "px " +
        Math.round(((pos.y - seat.y) * height) / 100) +
        "px";
    };
    const measure = () => {
      width = floor.clientWidth || 1;
      height = floor.clientHeight || 1;
      speed = (100 * node.clientHeight * strideHeights) / strideMs;
      position();
    };
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    observer?.observe(floor);
    observer?.observe(node);
    measure();
    function pose(
      next: Stop["facing"],
      active: boolean,
      hidden = false,
      watch = false,
    ) {
      if (
        next === facing &&
        active === walking &&
        hidden === away &&
        watch === reading
      )
        return;
      facing = next;
      walking = active;
      away = hidden;
      reading = watch;
      setPose({ facing, walking, away, reading });
    }
    const start = () => {
      if (frame || timer || frozen.current || motion?.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const tick = (time: number) => {
      frame = 0;
      if (frozen.current || motion?.matches) return;
      if (
        (hover?.matches && node.matches(":hover")) ||
        node.matches(":focus-visible")
      ) {
        pose(facing, false, away, reading);
        return;
      }
      if (wait > 0) {
        timer = window.setTimeout(() => {
          timer = 0;
          start();
        }, wait);
        wait = 0;
        return;
      }
      // Background walks use at most 24 updates per second. Keep world speed independent of FPS.
      if (time - last < 1000 / 24) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.max(0, Math.min(time - last, 100));
      last = time;
      const dest = path[target];
      const dx = (dest.x - pos.x) * width,
        dy = (dest.y - pos.y) * height;
      const distance = Math.hypot(dx, dy),
        step = speed * dt;
      if (distance > step) {
        pos.x += (step * dx) / distance / width;
        pos.y += (step * dy) / distance / height;
        pose(directionFor(dx, dy), true);
      } else {
        pos.x = dest.x;
        pos.y = dest.y;
        if (target === path.length - 1) {
          increment = -1;
          wait = trip.exit ? 5200 : 7100;
          pose(trip.exit ? "front" : "back", false, trip.exit, !trip.exit);
        } else if (target === 0) {
          increment = 1;
          wait = 8500 + trip.delay;
          pose(seat.facing, false);
        }
        target += increment;
      }
      position();
      node.style.zIndex = String(Math.round(pos.y));
      track(index, away ? null : pos);
      frame = requestAnimationFrame(tick);
    };
    resume.current = start;
    motion?.addEventListener?.("change", start);
    node.addEventListener("pointerleave", start);
    node.addEventListener("blur", start);
    start();
    return () => {
      resume.current = undefined;
      motion?.removeEventListener?.("change", start);
      node.removeEventListener("pointerleave", start);
      node.removeEventListener("blur", start);
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      track(index);
      node.style.translate = "";
      node.style.zIndex = String(seat.y);
    };
  }, [seat, index, track, reducedMotion, lightGraphics]);
  return { button, pose };
}

export function AmbientGuest(props: Props) {
  const { seat, fighter, population, near, disabled, register, interact } =
    props;
  const { lightGraphics } = useUiPreferences();
  const { button, pose } = useTrip(props);
  const chat =
    seat.chat && seat.chat.partner < population ? seat.chat : undefined;
  const practice = seat.practice;
  const activity =
    practice?.partner !== undefined && practice.partner >= population
      ? undefined
      : practice?.kind;
  const facing = pose?.facing ?? seat.facing;
  const shooting = !!activity && rangedPractice(fighter);
  const drilling = activity === "range" && !shooting ? undefined : activity;
  return (
    <button
      type="button"
      className={pose?.walking ? "tap-guest walker is-walking" : "tap-guest"}
      data-seated={seat.seated || undefined}
      data-facing={facing}
      data-activity={drilling}
      data-style={drilling ? fighter.classId : undefined}
      data-ranged={shooting || undefined}
      data-travel={seat.trip ? (seat.trip.exit ? "exit" : "visit") : undefined}
      data-away={pose?.away || undefined}
      data-reading={pose?.reading || undefined}
      data-mood={chat?.mood}
      data-near={near || undefined}
      disabled={disabled || pose?.away}
      aria-label={"Поговорить · " + fighter.name}
      title={props.mercenary ? "Наёмник · " + fighter.name : fighter.name}
      ref={(el) => {
        button.current = el;
        register(el);
      }}
      style={css({
        left: seat.x + "%",
        top: seat.y + "%",
        zIndex: seat.y,
        "--pace": strideMs + "ms",
        "--remark": (chat?.delay ?? 0) + "s",
        "--reach": (practice?.reach ?? 0) + "cqw",
      })}
      onClick={interact}
    >
      {chat && (
        <span
          aria-hidden="true"
          className="guest-banter"
          data-edge={seat.x < 16 ? "left" : seat.x > 84 ? "right" : undefined}
          style={{ animationDelay: chat.delay + "s" }}
        >
          {chat.line}
        </span>
      )}
      {props.mercenary && (
        <span className="teacher-mark recruit-mark" aria-hidden="true">
          ¤
        </span>
      )}
      {props.teaches && (
        <span className="teacher-mark" aria-hidden="true">
          ⚔
        </span>
      )}
      {seat.seated && <span className="tap-chair" />}
      <Visitor
        fighter={fighter}
        facing={facing}
        view="visitor"
        still={lightGraphics && !drilling}
        visitorAction={
          drilling ? "practice" : lightGraphics ? undefined : chat?.mood
        }
      />
      {drilling && (
        <span className="practice-gear" aria-hidden="true">
          {shooting && <span className="yard-shot" />}
          <span className="yard-impact" />
        </span>
      )}
    </button>
  );
}
