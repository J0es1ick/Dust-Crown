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
  it.each([true, false])(
    "keeps sparring pairs together, directs practice and routes visitors around furniture (mobile %s)",
    (small) => {
      for (const place of [
        "daily-actions-section",
        "duels-section",
        "tournaments-section",
        "contracts",
        "fighters",
      ] as const) {
        const { props, seats } = plan(
          place,
          place === "fighters" ? "school" : undefined,
          small,
          5,
        );
        if (place === "daily-actions-section") {
          expect(seats[0].practice?.kind).toBe("range");
          expect(seats[1].practice?.kind).toBe("strike");
          for (const [i, kind] of ["targets", "dummy"].entries()) {
            expect(
              props.some((p) => p.kind === kind && p.y === seats[i].y),
            ).toBe(true);
          }
        } else if (place !== "contracts") {
          expect(seats[0].practice).toMatchObject({ kind: "spar", partner: 1 });
          expect(seats[1].practice).toMatchObject({ kind: "spar", partner: 0 });
          expect(seats[1].y).toBe(seats[0].y);
        }
        for (const guest of seats) {
          if (!guest.trip) continue;
          expect(guest.chat || guest.seated || guest.practice).toBeFalsy();
          let start = { x: guest.x, y: guest.y };
          for (const end of guest.trip.path) {
            expect(route(start, end, props)).toEqual([end]);
            start = end;
          }
          expect(start.y).toBe(guest.trip.exit ? 96 : 42);
        }
      }
    },
  );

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
  it.each([false, true])(
    "spreads guests and varies conversations per visit (mobile %s)",
    (small) => {
      const groups = new Set<number>();
      for (const place of Object.keys(places) as PlaceId[]) {
        if (place === "shop") continue;
        const bands = [0, 0, 0];
        for (let visit = 0; visit < 14; visit++) {
          const { props, seats } = plan(place, undefined, small, 1, visit);
          groups.add(seats.filter((s) => s.chat).length / 2);
          const remarks = seats
            .flatMap((s) => (s.chat ? [s.chat.delay] : []))
            .sort((a, b) => a - b);
          // Each bubble occupies 16% of a 14s loop, including its fade.
          for (const [i, delay] of remarks.entries()) {
            const next = remarks[i + 1] ?? remarks[0] + 14;
            expect(next - delay).toBeGreaterThan(14 * 0.16);
          }
          for (const [index, s] of seats.entries()) {
            bands[s.x < 34 ? 0 : s.x > 66 ? 2 : 1]++;
            expect(clear(s.target.x, s.target.y, props)).toBe(true);
            if (!s.chat) continue;
            const other = seats[s.chat.partner];
            expect(other.chat?.partner).toBe(index);
            expect(s.facing).toBe(s.x < other.x ? "quarterRight" : "diagonal");
            expect(Math.abs(s.y - other.y)).toBeLessThanOrEqual(7);
          }
        }
        expect(Math.min(...bands)).toBeGreaterThan(Math.max(...bands) * 0.45);
      }
      expect(groups.has(0)).toBe(true);
      expect(groups.has(1)).toBe(true);
      expect(groups.has(2)).toBe(true);
    },
  );
  it("reaches the conversation beside the narrow gap between the fire and bones", () => {
    const { props } = plan("bosses-section", undefined, true, 2);
    const target = { x: 73, y: 86 };
    const path = route({ x: 50, y: 89 }, target, props);
    expect(path[path.length - 1]).toEqual(target);
  });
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
