import { createReactEnvironment } from "./helpers/ReactEnvironment";
import { SAVE_KEY } from "../src/web/react/app/state/StorageKeys";

jest.mock("../src/web/react/app/GameBootstrap/GameApplication", () => ({
  __esModule: true,
  default: jest.fn(() => require("react").createElement("p", null, "runtime")),
}));

const environment = createReactEnvironment();
const { cleanup, render, fireEvent } =
  require("@testing-library/react/pure") as typeof import("@testing-library/react/pure");
const { GameBootstrap } =
  require("../src/web/react/app/GameBootstrap/GameBootstrap") as typeof import("../src/web/react/app/GameBootstrap/GameBootstrap");
const runtime = require("../src/web/react/app/GameBootstrap/GameApplication")
  .default as jest.Mock;

describe("lightweight game startup", () => {
  beforeEach(() => {
    environment.reset();
    runtime.mockClear();
  });
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });
  afterAll(() => environment.restore());

  test.each([null, "basic", "world"])(
    "offers the campaign menu with legacy preference %s",
    async (mode) => {
      if (mode) localStorage.setItem("dust-and-crown-mode", mode);
      localStorage.setItem(`${SAVE_KEY}.backup`, "preserved-save");
      const ui = render(<GameBootstrap />);
      expect(runtime).not.toHaveBeenCalled();
      fireEvent.click(ui.getByRole("button", { name: "Продолжить игру" }));
      expect(await ui.findByText("runtime")).toBeTruthy();
      expect(ui.queryByRole("heading", { name: "Выберите режим" })).toBeNull();
      expect(localStorage.getItem(`${SAVE_KEY}.backup`)).toBe("preserved-save");
    },
  );
});
