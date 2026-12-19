import { RankingsPage } from "../../features/rankings/pages/RankingsPage/RankingsPage";
import { HeroPage } from "../../features/equipment/pages/HeroPage/HeroPage";
import { lazy, memo, useEffect } from "react";
import { useAppSelector, useGameStore } from "../state/GameContext";
import type { WorldPageId } from "./WorldPageCatalog";

const Visit = lazy(
  () => import("../../features/map/components/MapShortcuts/visit/Visit"),
);
const SettingsPage = lazy(() =>
  import("../../features/settings/SettingsPage").then((module) => ({
    default: module.SettingsPage,
  })),
);

const MapPage = lazy(() =>
  import("../../features/map/pages/MapPage/MapPage").then((module) => ({
    default: module.MapPage,
  })),
);

const InventoryPage = lazy(() =>
  import("../../features/equipment/pages/InventoryPage/InventoryPage").then(
    (module) => ({
      default: module.InventoryPage,
    }),
  ),
);
const SkillsPage = lazy(() =>
  import("../../features/equipment/pages/SkillsPage/SkillsPage").then(
    (module) => ({
      default: module.SkillsPage,
    }),
  ),
);
const CollectionsPage = lazy(() =>
  import("../../features/equipment/pages/CollectionsPage/CollectionsPage").then(
    (module) => ({
      default: module.CollectionsPage,
    }),
  ),
);
const ChroniclePage = lazy(() =>
  import("../../features/world/pages/ChroniclePage/ChroniclePage").then(
    (module) => ({
      default: module.ChroniclePage,
    }),
  ),
);

function NavigationScroll({ page }: { page: WorldPageId }) {
  const store = useGameStore();
  const navigation = useAppSelector((state) => state.navigation);

  useEffect(() => {
    if (!navigation || navigation.page !== page) return;
    const frame = requestAnimationFrame(() => {
      if (
        navigation.anchor &&
        !(page === "map" && navigation.anchor.endsWith("-section"))
      ) {
        const target = document.getElementById(
          navigation.anchor.replace(/^#/, ""),
        );
        const reduced =
          document.documentElement.dataset.motion === "reduced" ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        target?.scrollIntoView({
          behavior: reduced ? "instant" : "smooth",
          block: "start",
        });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
        const panel = document.getElementById("main-content");
        if (panel) {
          const viewport = panel.querySelector(".page.active") ?? panel;
          viewport.scrollTop = 0;
          panel.focus({ preventScroll: true });
        }
      }
      store.completeNavigation(navigation.id);
    });
    return () => cancelAnimationFrame(frame);
  }, [page, navigation, store]);
  return null;
}

export const PageRouter = memo(function PageRouter({
  page,
}: {
  page: WorldPageId;
}) {
  const mapPlace = useAppSelector((s) => s.mapPlace);
  const walking = useAppSelector((s) => s.visiting);
  const place =
    page === "map"
      ? mapPlace
      : page === "forge" ||
          page === "shop" ||
          page === "legacy" ||
          page === "contracts" ||
          page === "fighters" ||
          page === "chronicle"
        ? page
        : undefined;
  if (place)
    return (
      <>
        <Visit
          key={place + (walking ? "-street" : "-direct")}
          id={place}
          direct={!walking}
        />
        <NavigationScroll page={page} />
      </>
    );
  const equipmentPage =
    page === "hero" || page === "career" || page === "class-change" ? (
      <HeroPage section={page === "career" ? "history" : "equipment"} />
    ) : page === "arsenal" ? (
      <InventoryPage />
    ) : page === "skills" ? (
      <SkillsPage />
    ) : page === "collections" ? (
      <CollectionsPage />
    ) : null;

  return (
    <>
      {equipmentPage ?? (
        <section className="page active" id={`page-${page}`} key={page}>
          {page === "map" ? (
            <MapPage />
          ) : page === "settings" ? (
            <SettingsPage />
          ) : page === "relics" || page === "history" ? (
            <ChroniclePage section={page} />
          ) : (
            <RankingsPage elite={page === "elite"} />
          )}
        </section>
      )}
      <NavigationScroll page={page} />
    </>
  );
});
