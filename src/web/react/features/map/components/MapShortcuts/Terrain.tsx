import { useLayoutEffect, useRef } from "react";
import { drawKingdom } from "./landscape";
export default function Terrain() {
  const scene = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = scene.current;
    if (!canvas || !window.CanvasRenderingContext2D) return;
    let key = "";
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
        drawKingdom(canvas, tall, size[0], size[1], size[2]);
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
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", paint);
    };
  }, []);
  return (
    <div aria-hidden="true" className="kingdom-field">
      <canvas ref={scene} />
      <div className="kingdom-bounds" />
      <div className="realm-sky">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
