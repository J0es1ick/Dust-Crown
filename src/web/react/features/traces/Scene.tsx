import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { gameAudio } from "../../app/audio/GameAudio";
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
    if (
      panel &&
      !panel.closest("[inert],[hidden]") &&
      !panel.contains(document.activeElement)
    )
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
export type Inquiry = [prompt: string, reply: string];

// Keep the full line in the accessibility tree and reserve its final height.
// Only the foreground text node changes, never the character SVGs.
export function Ink({ words }: { words: string }) {
  const ink = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = ink.current!;
    if (
      document.documentElement.dataset.graphics === "light" ||
      document.documentElement.dataset.motion === "reduced" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let frame = 0,
      count = 0;
    const start = performance.now();
    const letters = Array.from(words);
    const region = node.parentElement!;
    const target = region.closest("p") ?? region;
    region.setAttribute("data-writing", "");
    const display = (time: number) => {
      const n = Math.min(letters.length, 2 + Math.floor((time - start) / 18));
      // Append to the existing text node. The line already reserves its final size.
      if (n > count && (n === letters.length || n - count >= 2)) {
        const chunk = letters.slice(count, n).join("");
        if (count === 0) node.textContent = chunk;
        else (node.firstChild as Text).appendData(chunk);
        count = n;
      }
      if (count < letters.length) frame = requestAnimationFrame(display);
      else region.removeAttribute("data-writing");
    };
    const reveal = () => {
      cancelAnimationFrame(frame);
      region.removeAttribute("data-writing");
      count = letters.length;
      node.textContent = words;
    };
    const key = (event: KeyboardEvent) => {
      if (
        event.code !== "Space" ||
        count >= letters.length ||
        event.repeat ||
        !node.closest('[role="dialog"]') ||
        node.closest("[inert],[hidden]") ||
        (event.target instanceof Element && event.target.closest("button"))
      )
        return;
      event.preventDefault();
      reveal();
    };
    display(start);
    target.addEventListener("click", reveal);
    window.addEventListener("keydown", key);
    return () => {
      reveal();
      target.removeEventListener("click", reveal);
      window.removeEventListener("keydown", key);
    };
  }, [words]);
  return (
    <span
      className="chronicle-ink"
      title="Нажмите на текст, чтобы показать всю реплику"
    >
      <span>{words}</span>
      <span aria-hidden="true" ref={ink}>
        {words}
      </span>
    </span>
  );
}

export function Dialogue({
  lines,
  finish,
  back,
  label = "Вернуться",
  choice,
  backLabel = "Отложить",
  position,
  step,
  keepsake,
  questions = [],
  respondent,
  onInquiry,
}: {
  lines: Line[];
  finish: () => void;
  back?: () => void;
  label?: string;
  choice?: ReactNode;
  backLabel?: string;
  position?: number;
  step?: (index: number) => void;
  keepsake?: string;
  questions?: Inquiry[];
  respondent?: string;
  onInquiry?: (active: boolean) => void;
}) {
  const [localLine, set] = useState(0);
  const at = position ?? localLine;
  const [asking, ask] = useState<"list" | Inquiry>();
  const [heard, mark] = useState<string[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const inquiry = useRef<HTMLButtonElement>(null);
  const answer = Array.isArray(asking) ? asking : undefined;
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
    if (asking)
      panel.current
        ?.querySelector<HTMLButtonElement>(".question-menu button")
        ?.focus({ preventScroll: true });
  }, [at, asking]);
  function consult(next?: "list" | Inquiry) {
    ask(next);
    onInquiry?.(Array.isArray(next));
    if (Array.isArray(next)) {
      if (!heard.includes(next[0])) mark([...heard, next[0]]);
      gameAudio.event("choice");
    }
    if (!next)
      requestAnimationFrame(() =>
        inquiry.current?.focus({ preventScroll: true }),
      );
  }
  const last = at >= lines.length - 1;
  const [speaker, words] = lines[Math.min(at, lines.length - 1)];
  function advance(index: number) {
    if (position === undefined) set(index);
    step?.(index);
  }
  return (
    <div
      className="chronicle-talk"
      ref={panel}
      data-inquiry={!!asking || undefined}
    >
      {asking ? (
        <>
          <div aria-live="polite" aria-atomic="true">
            <header className="line-caption">
              <strong>{answer ? respondent : "О чём спросить?"}</strong>
            </header>
            {answer && (
              <>
                <small className="question-prompt">{answer[0]}</small>
                <p>
                  <Ink words={answer[1]} />
                </p>
              </>
            )}
          </div>
          <section className="question-menu">
            {!answer &&
              questions.map((q) => (
                <button key={q[0]} onClick={() => consult(q)}>
                  <span aria-hidden="true">
                    {heard.includes(q[0]) ? "✓" : "◆"}
                  </span>{" "}
                  {q[0]}
                </button>
              ))}
            {answer && (
              <button onClick={() => consult("list")}>Другие вопросы</button>
            )}
            <button onClick={() => consult()}>← К разговору</button>
          </section>
        </>
      ) : (
        <>
          <div key={at} aria-live="polite" aria-atomic="true">
            <header className="line-caption">
              <strong>{speaker}</strong>
              {lines.length > 1 && (
                <small>
                  {at + 1} / {lines.length}
                </small>
              )}
            </header>
            <p>
              <Ink words={words} />
            </p>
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
            {!last && at < lines.length - 2 && (
              <button
                className="line-skip"
                onClick={() => advance(lines.length - 1)}
              >
                {choice ? "К выбору" : "К концу"}
              </button>
            )}
            {last && questions.length > 0 && (
              <button
                ref={inquiry}
                className="inquiry"
                onClick={() => consult("list")}
              >
                Расспросить · {heard.length}/{questions.length}
              </button>
            )}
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
        </>
      )}
    </div>
  );
}
