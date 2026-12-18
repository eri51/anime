"use client";

import {
  animate,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { SPRING_SNAP } from "@/lib/motion";

type DeckOptions = {
  count: number;
  initialIndex?: number;
  onChange?: (index: number) => void;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  baseX: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  active: boolean;
  moved: boolean;
};

type AnimationHandle = { stop: () => void };

export type DeckHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onLostPointerCapture: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  onClickCapture: (event: ReactMouseEvent<HTMLDivElement>) => void;
};

export type DeckApi = {
  count: number;
  index: number;
  /** Позиция в единицах слайдов. 2.4 = между третьим и четвёртым слайдом. */
  position: MotionValue<number>;
  /** Пиксельное смещение трека. */
  x: MotionValue<number>;
  isDragging: boolean;
  reducedMotion: boolean;
  viewportRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  canPrev: boolean;
  canNext: boolean;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  handlers: DeckHandlers;
};

const DRAG_THRESHOLD = 6;
const VELOCITY_PROJECTION_MS = 160;

/**
 * Headless-движок общей колоды.
 * Ничего не знает о разметке и внешнем виде: считает позицию, тянет трек
 * указателем, доводит до ближайшего слайда и отдаёт наружу index + position.
 */
export function useDeck({
  count,
  initialIndex = 0,
  onChange,
}: DeckOptions): DeckApi {
  const safeInitial = Math.max(0, Math.min(count - 1, initialIndex));

  const [index, setIndex] = useState(safeInitial);
  const [isDragging, setIsDragging] = useState(false);
  const prefersReduced = useReducedMotion();

  const indexRef = useRef(safeInitial);
  const stepRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const animationRef = useRef<AnimationHandle | null>(null);
  const suppressClickRef = useRef(false);
  const reducedRef = useRef(false);
  const onChangeRef = useRef(onChange);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const x = useMotionValue(0);
  const position = useMotionValue(safeInitial);

  const clampIndex = useCallback(
    (value: number) => Math.max(0, Math.min(count - 1, value)),
    [count],
  );

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    reducedRef.current = Boolean(prefersReduced);
  }, [prefersReduced]);

  // Держим position в тех же единицах, что и index, но непрерывно.
  useEffect(() => {
    const unsubscribe = x.on("change", (value) => {
      const step = stepRef.current;
      if (step > 0) position.set(-value / step);
    });
    return unsubscribe;
  }, [position, x]);

  const goTo = useCallback(
    (target: number) => {
      const next = clampIndex(target);
      const changed = next !== indexRef.current;
      indexRef.current = next;
      setIndex(next);
      if (changed) onChangeRef.current?.(next);

      const step = stepRef.current;
      const targetX = step > 0 ? -next * step : 0;

      animationRef.current?.stop();
      if (reducedRef.current || step <= 0) {
        x.set(targetX);
      } else {
        animationRef.current = animate(x, targetX, SPRING_SNAP);
      }
    },
    [clampIndex, x],
  );

  const next = useCallback(() => {
    goTo(indexRef.current + 1);
  }, [goTo]);

  const prev = useCallback(() => {
    goTo(indexRef.current - 1);
  }, [goTo]);

  // Измеряем шаг слайда (ширина + gap) и пересчитываем при ресайзе.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count <= 0) return;

    const measure = () => {
      const slide = track.querySelector<HTMLElement>("[data-deck-slide]");
      if (!slide) return;

      const styles = window.getComputedStyle(track);
      const gap = Number.parseFloat(styles.columnGap) || 0;
      const step = slide.getBoundingClientRect().width + gap;
      if (step <= 0) return;

      stepRef.current = step;

      if (!dragRef.current) {
        animationRef.current?.stop();
        const current = indexRef.current;
        x.set(-current * step);
        position.set(current);
      }
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    const firstSlide = track.querySelector<HTMLElement>("[data-deck-slide]");
    if (firstSlide) observer.observe(firstSlide);

    return () => observer.disconnect();
  }, [count, position, x]);

  // Если коллекция уменьшилась — не оставляем активный индекс за пределами.
  useEffect(() => {
    if (count <= 0) return;
    const current = indexRef.current;
    const clamped = Math.max(0, Math.min(count - 1, current));
    if (clamped !== current) {
      indexRef.current = clamped;
      setIndex(clamped);
      onChangeRef.current?.(clamped);
    }
  }, [count]);

  const finishDrag = useCallback(
    (velocity: number) => {
      const drag = dragRef.current;
      dragRef.current = null;

      if (drag?.active) {
        try {
          if (viewportRef.current?.hasPointerCapture(drag.pointerId)) {
            viewportRef.current.releasePointerCapture(drag.pointerId);
          }
        } catch {
          // pointer capture could already be released by the browser
        }

        const step = stepRef.current;
        if (step > 0) {
          const currentFloat = -x.get() / step;
          const projected = Math.round(
            currentFloat - (velocity * VELOCITY_PROJECTION_MS) / step,
          );
          goTo(clampIndex(projected));
        }
        setIsDragging(false);
      }
    },
    [clampIndex, goTo, x],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (count <= 1) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (dragRef.current) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          "button, input, textarea, select, [data-deck-no-drag], a:not([data-deck-drag])",
        )
      ) {
        return;
      }

      suppressClickRef.current = false;

      const currentX = x.get();
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: event.clientX,
        baseX: currentX,
        lastX: event.clientX,
        lastTime: performance.now(),
        velocity: 0,
        active: false,
        moved: false,
      };
    },
    [count, x],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      if (!drag.active) {
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

        // На тач-устройствах вертикальный жест отдаём странице.
        if (event.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) {
          dragRef.current = null;
          return;
        }

        const now = performance.now();
        drag.active = true;
        drag.moved = true;
        drag.originX = event.clientX;
        drag.baseX = x.get();
        drag.lastX = event.clientX;
        drag.lastTime = now;
        drag.velocity = 0;

        animationRef.current?.stop();
        suppressClickRef.current = true;
        setIsDragging(true);

        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // ignore
        }
      }

      const now = performance.now();
      const elapsed = Math.max(1, now - drag.lastTime);
      const instantVelocity = (event.clientX - drag.lastX) / elapsed;
      drag.velocity = drag.velocity * 0.72 + instantVelocity * 0.28;
      drag.lastX = event.clientX;
      drag.lastTime = now;

      const step = stepRef.current;
      if (step <= 0) return;

      const min = -(count - 1) * step;
      const raw = drag.baseX + (event.clientX - drag.originX);
      let nextX = raw;

      // Резиновое сопротивление за пределами колоды.
      if (raw > 0) nextX = raw * 0.34;
      if (raw < min) nextX = min + (raw - min) * 0.34;

      x.set(nextX);
    },
    [count, x],
  );

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      const stale = performance.now() - drag.lastTime > 120;
      const velocity = stale ? 0 : drag.velocity;
      finishDrag(velocity);
    },
    [finishDrag],
  );

  const onPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      finishDrag(0);
    },
    [finishDrag],
  );

  const onLostPointerCapture = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      finishDrag(0);
    },
    [finishDrag],
  );

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          goTo(indexRef.current - 1);
          break;
        case "ArrowRight":
          event.preventDefault();
          goTo(indexRef.current + 1);
          break;
        case "Home":
          event.preventDefault();
          goTo(0);
          break;
        case "End":
          event.preventDefault();
          goTo(count - 1);
          break;
        default:
          break;
      }
    },
    [count, goTo],
  );

  const onClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (!suppressClickRef.current) return;
      suppressClickRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    [],
  );

  const handlers = useMemo<DeckHandlers>(
    () => ({
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onKeyDown,
      onClickCapture,
    }),
    [
      onClickCapture,
      onKeyDown,
      onLostPointerCapture,
      onPointerCancel,
      onPointerDown,
      onPointerMove,
      onPointerUp,
    ],
  );

  return {
    count,
    index,
    position,
    x,
    isDragging,
    reducedMotion: Boolean(prefersReduced),
    viewportRef,
    trackRef,
    canPrev: index > 0,
    canNext: index < count - 1,
    next,
    prev,
    goTo,
    handlers,
  };
}
