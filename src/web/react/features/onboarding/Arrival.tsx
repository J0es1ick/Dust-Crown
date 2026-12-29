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
          <div className="rainfall" aria-hidden="true"/>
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
