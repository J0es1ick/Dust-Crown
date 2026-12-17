import { useEffect, useRef, useState } from "react";
import type {
  HeroClass,
  HeroProfile,
} from "../../../../gameplay/core/WorldTypes";
import { Scenery } from "../../shared/ui/Courtyard";
import { Portrait } from "../../shared/ui/Emblem";
import { CharacterModel } from "../equipment/components/Artwork/Artwork";
import { equipmentIndex } from "../equipment/utils/model";
import "./styles/threshold.css";

export function ArrivalScene({
  hero,
  heir,
  title,
  subtitle,
}: {
  hero: HeroProfile;
  heir?: HeroClass;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="threshold courtyard">
      <Scenery place={heir ? "palace" : "yard"} />
      <div className="traveller">
        <CharacterModel
          className="place-sprite"
          classId={hero.classId}
          appearance={hero.appearance}
          items={equipmentIndex(hero).equipped}
          marks={hero.scarIds}
        />
      </div>
      {heir && (
        <div className="traveller heir">
          <Portrait id={heir} full />
        </div>
      )}
      <div className="gate-inscription">
        <span>{subtitle}</span>
        <strong>{title}</strong>
      </div>
    </div>
  );
}

export function Arrival({ hero }: { hero: HeroProfile }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [visible, show] = useState(
    () =>
      document.documentElement.dataset.motion !== "reduced" &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!visible) return;
    const node = dialog.current;
    node?.showModal?.();
    const timer = window.setTimeout(() => show(false), 2700);
    return () => {
      window.clearTimeout(timer);
      node?.close?.();
    };
  }, [visible]);
  return visible ? (
    <dialog
      ref={dialog}
      aria-label="Прибытие в Нижний город"
      className="first-arrival"
      onCancel={() => show(false)}
      onClick={() => show(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") e.stopPropagation();
      }}
    >
      <ArrivalScene
        hero={hero}
        subtitle="Нижний город · День 1"
        title={"Добро пожаловать, " + hero.name + "!"}
      />
      <button type="button">К обучению →</button>
    </dialog>
  ) : null;
}
