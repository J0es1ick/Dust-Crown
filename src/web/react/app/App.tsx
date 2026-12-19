import { ApplicationRouter } from "./ApplicationRouter/ApplicationRouter";

export { AppErrorBoundary } from "./AppErrorBoundary/AppErrorBoundary";

export function App({ newGame = false }: { newGame?: boolean }) {
  return <ApplicationRouter newGame={newGame} />;
}
