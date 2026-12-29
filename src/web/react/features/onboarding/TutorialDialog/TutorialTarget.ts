import { useEffect, useState, type RefObject } from "react";
import type { TutorialStep } from "./TutorialCatalog";

interface Spotlight {
  left: number;
  top: number;
  width: number;
  height: number;
}

function visible(
  element: HTMLElement | null,
  behindModal = false,
): element is HTMLElement {
  if (
    !element ||
    element.closest(behindModal ? "[hidden], [inert]" : '[hidden], [aria-hidden="true"]')
  )
    return false;
  const style = window.getComputedStyle(element);
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    element.getBoundingClientRect().width > 0
  );
}

function findTarget(
  step: Pick<TutorialStep, "page" | "target">,
  guided: boolean,
): HTMLElement | null {
  const preferred = document.querySelector<HTMLElement>(step.target);
  if (visible(preferred, guided)) return preferred;
  if (guided) return null;
  const navigation = document.querySelector<HTMLElement>(
    `.main-nav button[data-page="${step.page}"]`,
  );
  if (visible(navigation)) return navigation;
  const header = document.querySelector<HTMLElement>(".game-header");
  return visible(header) ? header : null;
}

export function useTutorialTarget(
  step: Pick<TutorialStep, "page" | "target"> | undefined,
  page: string,
  active: boolean,
  panel: RefObject<HTMLElement | null>,
  onAction?: () => void,
) {
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  useEffect(() => {
    if (!active || !step) {
      setSpotlight(null);
      return;
    }
    if (!onAction) setSpotlight(null);
    let frame: number | null = null;
    let target: HTMLElement | null = null;
    let scrolled = false;
    let disposed = false;
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => schedule());
    const measure = () => {
      frame = null;
      if (disposed) return;
      const next = findTarget(step, !onAction);
      if (next !== target) {
        if (target) resizeObserver?.unobserve(target);
        target = next;
        if (target) resizeObserver?.observe(target);
        scrolled = false;
      }
      if (!target) {
        if (!onAction && panel.current) delete panel.current.dataset.dock;
        setSpotlight(null);
        return;
      }
      if (!scrolled && page === step.page) {
        scrolled = true;
        if (!onAction) {
          target.scrollIntoView({
            behavior: "instant",
            block: "center",
            inline: "nearest",
          });
        } else if (target.closest(".main-nav"))
          target.scrollIntoView({
            behavior: "auto",
            block: "nearest",
            inline: "center",
          });
        else if (
          target.closest(".game-shell") &&
          !target.closest(".campaign-map:has(.realm-map)")
        ) {
          target.scrollIntoView({ block: "center", behavior: "instant" });
        } else if (
          !target.closest(".game-header,.campaign-map:has(.realm-map)")
        ) {
          const bounds = target.getBoundingClientRect();
          const navigation = document
            .querySelector<HTMLElement>(".main-nav")
            ?.getBoundingClientRect();
          const top = Math.max(
            16,
            Math.min(window.innerHeight * 0.32, navigation?.bottom ?? 16) + 16,
          );
          const cardTop =
            panel.current?.getBoundingClientRect().top ?? window.innerHeight;
          const usableBottom = Math.max(top + 72, cardTop - 20);
          const offset =
            top +
            Math.max(
              0,
              (usableBottom -
                top -
                Math.min(bounds.height, usableBottom - top)) /
                2,
            );
          window.scrollTo({
            top: Math.max(0, window.scrollY + bounds.top - offset),
            behavior: "auto",
          });
        }
      }
      const bounds = target.getBoundingClientRect();
      const edge = onAction ? 6 : 2;
      const left = Math.max(edge, bounds.left - 8);
      const top = Math.max(edge, bounds.top - 8);
      const right = Math.min(window.innerWidth - edge, bounds.right + 8);
      const bottom = Math.min(window.innerHeight - edge, bounds.bottom + 8);
      if (!onAction && panel.current) {
        const panelHeight = panel.current.offsetHeight;
        const spaceBelow = window.innerHeight - bottom;
        // Move only the floating guide. Never move the map or shrink its contents.
        panel.current.dataset.dock =
          spaceBelow < panelHeight + 24 && top > spaceBelow ? "top" : "bottom";
      }
      const nextSpotlight =
        right <= left || bottom <= top
          ? null
          : { left, top, width: right - left, height: bottom - top };
      setSpotlight((previous) =>
        previous?.left === nextSpotlight?.left &&
        previous?.top === nextSpotlight?.top &&
        previous?.width === nextSpotlight?.width &&
        previous?.height === nextSpotlight?.height
          ? previous
          : nextSpotlight,
      );
    };
    function schedule() {
      if (!disposed && frame === null)
        frame = window.requestAnimationFrame(measure);
    }
    const interaction = (event: Event) => {
      const element = event.target instanceof Element ? event.target : null;
      const control = element?.closest<HTMLElement>(
        'button, a, input, select, textarea, summary, [role="button"]',
      );
      if (
        !control ||
        control.closest("#tutorial-layer") ||
        control.hasAttribute("disabled")
      )
        return;
      if (target?.contains(control) || control === target) onAction?.();
    };
    const changes = new MutationObserver((records) => {
      if (
        records.some(
          (record) =>
            !(record.target instanceof Element) ||
            !record.target.closest("#tutorial-layer"),
        )
      )
        schedule();
    });
    changes.observe(
      document.getElementById("root") ??
        document.getElementById("app") ??
        document.body,
      {
        childList: true,
        subtree: true,
      },
    );
    const resize = () => {
      if (!onAction) scrolled = false;
      schedule();
    };
    if (panel.current) resizeObserver?.observe(panel.current);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", schedule, {
      passive: true,
      capture: true,
    });
    if (onAction) {
      document.addEventListener("click", interaction, true);
      document.addEventListener("change", interaction, true);
    }
    schedule();
    return () => {
      disposed = true;
      if (frame !== null) window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      changes.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", schedule, true);
      document.removeEventListener("click", interaction, true);
      document.removeEventListener("change", interaction, true);
    };
  }, [step, page, active, panel, onAction]);
  return spotlight;
}
