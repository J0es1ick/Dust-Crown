import { Icon } from "../../../../shared/ui/Emblem";
import { mapIcons, type MapSectionId } from "../MapShortcuts/MapShortcuts";
import type { ReactNode } from "react";

interface RouteSectionProps {
  id: MapSectionId;
  title: string;
  copy: string;
  className?: string;
  children: ReactNode;
}

export function RouteSection({
  id,
  title,
  copy,
  children,
  className = "",
}: RouteSectionProps) {
  return (
    <section
      className={`route-section ${className}`}
      id={id}
      aria-labelledby={`${id}-title`}
    >
      <header>
        <span>
          <Icon name={mapIcons[id]} size={23} />
        </span>
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{copy}</p>
        </div>
      </header>
      {children}
    </section>
  );
}
