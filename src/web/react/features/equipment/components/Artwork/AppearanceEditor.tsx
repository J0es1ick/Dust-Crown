import type {
  HeroAppearance,
  HeroClass,
} from "../../../../../../gameplay/core/WorldTypes";
import { heroFigure } from "../../artwork/HeroFigure";
import {
  hairColors,
  eyeColors,
  looks,
} from "../../artwork/CharacterIllustration";

const options = {
  hairStyle: [
    "Причёска",
    "Короткая",
    "Зачёс назад",
    "Длинная",
    "Пучок",
    "Кудри",
    "Без волос",
  ],
  beardStyle: [
    "Борода",
    "Без бороды",
    "Усы",
    "Короткая",
    "Эспаньолка",
    "Окладистая",
  ],
  hairColor: [
    "Цвет волос",
    "Чёрный",
    "Каштановый",
    "Медный",
    "Пшеничный",
    "Седой",
    "Вишнёвый",
    "Индиго",
    "Хвойный",
  ],
  eyeColor: [
    "Цвет глаз",
    "Тёмный",
    "Карий",
    "Голубой",
    "Зелёный",
    "Лиловый",
    "Янтарный",
  ],
} as const;

export function AppearanceEditor({
  appearance,
  classId,
  onChange,
  marks,
}: {
  appearance: HeroAppearance;
  classId: HeroClass;
  marks?: readonly string[];
  onChange: (next: HeroAppearance) => void;
}) {
  const portrait = heroFigure(
    classId,
    {},
    appearance,
    "portrait",
    undefined,
    marks,
  );
  const [, , , , hair] = looks[classId];
  return (
    <div className="look-editor">
      <div
        aria-hidden="true"
        className="look-portrait"
        dangerouslySetInnerHTML={{ __html: portrait }}
      />
      <div className="look-options">
        {(Object.keys(options) as (keyof typeof options)[]).map((key) => {
          const [label, ...choices] = options[key];
          const index: number =
            appearance[key] ??
            (key === "beardStyle" && classId === "Gunsmith"
              ? 2
              : key === "hairColor"
                ? -1
                : 0);
          const color =
            key === "eyeColor"
              ? eyeColors[index]
              : key === "hairColor"
                ? (hairColors[index]?.[0] ?? hair)
                : undefined;
          return (
            <label key={key}>
              <span>
                {color && (
                  <i aria-hidden="true" style={{ backgroundColor: color }} />
                )}
                {label}
              </span>
              <select
                value={index}
                onChange={(event) => {
                  const value = Number(event.currentTarget.value);
                  const next = { ...appearance, [key]: value };
                  if (key === "hairColor" && value === -1)
                    delete next.hairColor;
                  onChange(next);
                }}
              >
                {key === "hairColor" && <option value={-1}>По классу</option>}
                {choices.map((name, i) => (
                  <option value={i} key={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>
    </div>
  );
}
