import { useLayoutEffect, useState, type ReactNode } from "react";
import { Modal } from "../../shared/ui/common";
import "./scene.css";

export function Scene({
  id,
  title,
  children,
  exit,
  dismissible = true,
}: {
  id: string;
  title: string;
  children: ReactNode;
  exit: () => void;
  dismissible?: boolean;
}) {
  // A scene often unmounts its focused button when returning from a conversation.
  useLayoutEffect(() => {
    const panel = document.querySelector<HTMLElement>(
      "#" + id + " .react-modal-paper",
    );
    if (panel && !panel.contains(document.activeElement))
      panel.focus({ preventScroll: true });
  });
  return (
    <Modal
      id={id}
      title={title}
      className="chronicle-screen"
      onClose={exit}
      dismissible={dismissible}
    >
      {children}
    </Modal>
  );
}
export type Line = [speaker: string, speech: string];
export function Dialogue({
  lines,
  finish,
  back,
  label = "Вернуться",
  choice,
  backLabel = "Отложить",
  step,
  keepsake,
}: {
  lines: Line[];
  finish: () => void;
  back?: () => void;
  label?: string;
  choice?: ReactNode;
  backLabel?: string;
  step?: (index: number) => void;
  keepsake?: string;
}) {
  const [at, set] = useState(0);
  const last = at >= lines.length - 1;
  const [speaker, words] = lines[Math.min(at, lines.length - 1)];
  function advance(index: number) {
    set(index);
    step?.(index);
  }
  return (
    <div className="chronicle-talk">
      <div key={at} aria-live="polite" aria-atomic="true">
        <header className="line-caption">
          <strong>{speaker}</strong>
          {lines.length > 1 && (
            <small>
              {at + 1} / {lines.length}
            </small>
          )}
        </header>
        <p>{words}</p>
      </div>
      {last && keepsake && (
        <div className="line-find">В рюкзак · {keepsake}</div>
      )}
      <nav>
        {at > 0 && (
          <button
            onClick={() => advance(at - 1)}
            aria-label="Предыдущая реплика"
          >
            ←
          </button>
        )}
        {back && <button onClick={back}>{backLabel}</button>}
        {last && choice ? (
          choice
        ) : (
          <button
            className="next"
            onClick={() => (last ? finish() : advance(at + 1))}
          >
            {last ? label : "Дальше ▸"}
          </button>
        )}
      </nav>
    </div>
  );
}
