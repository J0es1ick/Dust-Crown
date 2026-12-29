import { useLayoutEffect, useRef } from "react";
import { drawKingdom } from "./landscape";
import { useGame, useUiPreferences } from "../../../../app/state/GameContext";
import { warStage } from "../../../../../../gameplay/world/banners/Chronicle";
import { sideOf } from "../../../../../../gameplay/world/banners/Campaign";
export default function Terrain({ active }: { active: boolean }) {
  const { game } = useGame();
  const { reducedMotion, lightGraphics } = useUiPreferences();
  const b = game.save.banners;
  const stage = warStage(game.save),
    winner = b?.war.winner,
    side = b && sideOf(b);
  const toggle = useRef<(visible: boolean) => void>(undefined);
  useLayoutEffect(() => {
    toggle.current?.(active);
  }, [active]);
  const scene = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = scene.current;
    if (!canvas || !window.CanvasRenderingContext2D) return;
    let key = "";
    let draw: ((frame: number) => void) | undefined;
    let timer: number | undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = active;
    toggle.current = (on) => {
      visible = on;
      play();
    };
    function play() {
      window.clearInterval(timer);
      if (
        !visible ||
        !draw ||
        document.hidden ||
        reduce.matches ||
        reducedMotion
      )
        return;
      timer = window.setInterval(() => {
        draw?.(++frame);
      }, lightGraphics ? 320 : 120);
    }
    const paint = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const bounds = canvas
        .parentElement!.querySelector(".kingdom-bounds")!
        .getBoundingClientRect();
      if (!width || !height) return;
      const tall =
        getComputedStyle(canvas).getPropertyValue("--portrait-map").trim() ===
        "1";
      const scale = (tall ? 258 : 480) / width;
      const size = [
        Math.round(height * scale),
        Math.round((bounds.top - canvas.getBoundingClientRect().top) * scale),
        Math.round(bounds.height * scale),
      ];
      const next = [tall, ...size].join("-");
      if (next !== key) {
        const animate = drawKingdom(canvas, tall, size[0], size[1], size[2], {
          stage,
          winner,
          side,
        });
        draw = undefined;
        if (animate) {
          // Keep the landscape in a bitmap. Animation never redraws terrain or reads back pixels.
          const base = document.createElement("canvas");
          base.width = canvas.width;
          base.height = canvas.height;
          const ctx = canvas.getContext("2d")!;
          base.getContext("2d")!.drawImage(canvas, 0, 0);
          draw = (tick) => {
            ctx.drawImage(base, 0, 0);
            animate(tick);
          };
          draw(frame);
        }
        play();
        key = next;
      }
    };
    paint();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(paint);
    observer?.observe(canvas);
    observer?.observe(canvas.nextElementSibling!);
    window.addEventListener("resize", paint);
    document.addEventListener("visibilitychange", play);
    reduce.addEventListener("change", play);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", play);
      reduce.removeEventListener("change", play);
      toggle.current = undefined;
      observer?.disconnect();
      window.removeEventListener("resize", paint);
    };
  }, [stage, side, winner, reducedMotion, lightGraphics]);
  return (
    <div aria-hidden="true" className="kingdom-field" data-active={active} data-war={stage}>
      <canvas ref={scene} />
      <div className="kingdom-bounds" />
      <div className="rainfall overland" />
      {stage !== "siege" && stage !== "assault" && (
        <div className="realm-sky">
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  );
}
