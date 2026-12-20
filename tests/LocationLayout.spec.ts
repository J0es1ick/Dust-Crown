import {
  plan,
  route,
  clear,
} from "../src/web/react/features/map/components/MapShortcuts/visit/floorPlan";
import {
  places,
  type PlaceId,
} from "../src/web/react/features/map/components/MapShortcuts/places";

describe("location layouts", () => {
  it.each([false, true])(
    "keeps every spare tavern chair beside its table (mobile %s)",
    (small) => {
      const { props } = plan("contracts", undefined, small, 1);
      const tables = props.filter((p) =>
        ["feast", "cards", "round"].includes(p.kind),
      );
      const stools = props.filter((p) => p.kind === "stool");
      expect(stools).toHaveLength(tables.length);
      for (const stool of stools)
        expect(
          tables.some(
            (t) =>
              Math.abs(stool.y - t.y) <= 5 &&
              Math.abs(stool.x - t.x) <= t.w / 2 + 1,
          ),
        ).toBe(true);
    },
  );
  test.each(Object.keys(places) as PlaceId[])(
    "%s leaves a path to each stop",
    (place) => {
      for (const small of [true, false]) {
        const { props, seats } = plan(place, undefined, small, 1);
        expect(plan(place, undefined, small, 2).props).toEqual(props);
        expect(props.length).toBeGreaterThan(small ? 5 : 8);
        expect(
          props.filter((p) => p.kind === "stool" && place !== "contracts"),
        ).toHaveLength(0);
        if (place !== "shop") {
          expect(seats.length).toBeGreaterThan(1);
          expect(plan(place, undefined, small, 2).seats).not.toEqual(seats);
        }
        const stops = [
          ...[15, 50, 85].map((x) => ({
            x,
            y: place === "contracts" && x === 50 ? 45 : 38,
          })),
          ...seats.map((s) => s.target),
        ];
        let start = { x: 50, y: 89 };
        for (const target of stops) {
          expect(clear(target.x, target.y, props)).toBe(true);
          const path = route(start, target, props);
          expect(path[path.length - 1]).toMatchObject({
            x: target.x,
            y: target.y,
          });
          start = target;
        }
      }
    },
  );
});
