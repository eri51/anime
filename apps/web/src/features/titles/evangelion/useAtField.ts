import { useRef, type PointerEvent as ReactPointerEvent } from "react";

/**
 * Координаты указателя пишутся в CSS-переменные панели, чтобы не
 * перерисовывать React на каждое движение мыши.
 */
export function useAtField() {
  const panelRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;

    const rect = panel.getBoundingClientRect();
    panel.style.setProperty(
      "--at-x",
      `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`,
    );
    panel.style.setProperty(
      "--at-y",
      `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`,
    );
  };

  const handlePointerLeave = () => {
    const panel = panelRef.current;
    if (!panel) return;

    panel.style.setProperty("--at-x", "50%");
    panel.style.setProperty("--at-y", "50%");
  };

  return { panelRef, handlePointerMove, handlePointerLeave };
}
