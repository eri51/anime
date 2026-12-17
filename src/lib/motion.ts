export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const SPRING_SOFT = {
  type: "spring",
  stiffness: 170,
  damping: 26,
  mass: 0.9,
} as const;

export const SPRING_SNAP = {
  type: "spring",
  stiffness: 340,
  damping: 34,
  mass: 0.85,
} as const;

export const DURATION = {
  fast: 0.25,
  base: 0.45,
  slow: 0.75,
  slower: 1.1,
} as const;
