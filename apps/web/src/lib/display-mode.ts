export const DISPLAY_MODES = [
  "cards",
  "compact",
  "list",
  "compact-list",
] as const;

export type DisplayMode = (typeof DISPLAY_MODES)[number];

export const DISPLAY_MODE_LABELS: Record<DisplayMode, string> = {
  cards: "Карточки",
  compact: "Компактные",
  list: "Список",
  "compact-list": "Компактный список",
};

export function parseDisplayMode(value: string | undefined): DisplayMode {
  const normalized = value?.toLowerCase();
  return DISPLAY_MODES.find((mode) => mode === normalized) ?? "cards";
}
