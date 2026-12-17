"use client";

import { motion, useTransform } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { DeckApi } from "./useDeck";
import styles from "./Deck.module.scss";

export type DeckEffect = "coverflow" | "soft" | "none";

type Range = [number, number, number, number, number];

type EffectPreset = {
  rotateY: Range;
  scale: Range;
  opacity: Range;
  y: Range;
};

const EFFECTS: Record<DeckEffect, EffectPreset> = {
  coverflow: {
    rotateY: [24, 15, 0, -15, -24],
    scale: [0.72, 0.86, 1, 0.86, 0.72],
    opacity: [0.26, 0.58, 1, 0.58, 0.26],
    y: [26, 7, 0, 7, 26],
  },
  soft: {
    rotateY: [0, 0, 0, 0, 0],
    scale: [0.86, 0.94, 1, 0.94, 0.86],
    opacity: [0.36, 0.72, 1, 0.72, 0.36],
    y: [14, 4, 0, 4, 14],
  },
  none: {
    rotateY: [0, 0, 0, 0, 0],
    scale: [1, 1, 1, 1, 1],
    opacity: [1, 1, 1, 1, 1],
    y: [0, 0, 0, 0, 0],
  },
};

type DeckProps<T> = {
  deck: DeckApi;
  items: readonly T[];
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number, active: boolean) => ReactNode;
  label: string;
  slideWidth?: string;
  gap?: string;
  effect?: DeckEffect;
  className?: string;
  slideClassName?: string;
  getAnnouncement?: (index: number, item: T) => string;
};

type DeckSlideProps = {
  deck: DeckApi;
  index: number;
  active: boolean;
  effect: DeckEffect;
  className?: string;
  children: ReactNode;
};

function DeckSlide({
  deck,
  index,
  active,
  effect,
  className,
  children,
}: DeckSlideProps) {
  const preset = EFFECTS[effect];

  // Смещение слайда относительно центра: 0 — активный, -1 — слева, 1 — справа.
  const offset = useTransform(deck.position, (value) => {
    const raw = index - value;
    return Math.max(-2, Math.min(2, raw));
  });

  const rotateY = useTransform(offset, [-2, -1, 0, 1, 2], preset.rotateY);
  const scale = useTransform(offset, [-2, -1, 0, 1, 2], preset.scale);
  const opacity = useTransform(offset, [-2, -1, 0, 1, 2], preset.opacity);
  const y = useTransform(offset, [-2, -1, 0, 1, 2], preset.y);

  const animatedStyle = {
    rotateY,
    scale,
    opacity,
    y,
    transformPerspective: 1400,
  };

  const reducedStyle = {
    scale: active ? 1 : 0.93,
    opacity: active ? 1 : 0.55,
  };

  return (
    <div
      className={cx(styles.slide, className)}
      data-deck-slide
      data-active={active || undefined}
      data-deck-index={index}
      role="group"
      aria-roledescription="слайд"
      aria-label={`${index + 1} из ${deck.count}`}
      onClick={(event) => {
        if (active) return;
        const target = event.target;
        if (
          target instanceof Element &&
          target.closest("a, button, input, textarea, select")
        ) {
          return;
        }
        deck.goTo(index);
      }}
    >
      <motion.div
        className={styles.slideInner}
        style={deck.reducedMotion ? reducedStyle : animatedStyle}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Разметка колоды: вьюпорт, трек и слайды.
 * Поведение приходит из useDeck, внешний вид слайдов — из renderItem и CSS-модулей.
 */
export function Deck<T>({
  deck,
  items,
  getKey,
  renderItem,
  label,
  slideWidth = "320px",
  gap = "24px",
  effect = "coverflow",
  className,
  slideClassName,
  getAnnouncement,
}: DeckProps<T>) {
  const style = {
    "--deck-slide": slideWidth,
    "--deck-gap": gap,
  } as CSSProperties;

  const activeItem = items[deck.index];
  const announcement =
    getAnnouncement && activeItem !== undefined
      ? getAnnouncement(deck.index, activeItem)
      : `Слайд ${deck.index + 1} из ${deck.count}`;

  return (
    <div
      ref={deck.viewportRef}
      className={cx(styles.viewport, className)}
      style={style}
      role="region"
      aria-roledescription="карусель"
      aria-label={label}
      tabIndex={0}
      data-dragging={deck.isDragging || undefined}
      onPointerDown={deck.handlers.onPointerDown}
      onPointerMove={deck.handlers.onPointerMove}
      onPointerUp={deck.handlers.onPointerUp}
      onPointerCancel={deck.handlers.onPointerCancel}
      onLostPointerCapture={deck.handlers.onLostPointerCapture}
      onKeyDown={deck.handlers.onKeyDown}
      onClickCapture={deck.handlers.onClickCapture}
    >
      <motion.div
        ref={deck.trackRef}
        className={styles.track}
        style={{ x: deck.x }}
      >
        {items.map((item, itemIndex) => {
          const active = itemIndex === deck.index;
          return (
            <DeckSlide
              key={getKey(item, itemIndex)}
              deck={deck}
              index={itemIndex}
              active={active}
              effect={effect}
              className={slideClassName}
            >
              {renderItem(item, itemIndex, active)}
            </DeckSlide>
          );
        })}
      </motion.div>

      <div className="srOnly" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}

