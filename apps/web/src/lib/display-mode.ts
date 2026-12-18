export const DISPLAY_MODES = ["cards", "compact", "list"] as const;

export type DisplayMode = (typeof DISPLAY_MODES)[number];

export const CATALOG_DISPLAY_MODES = ["cards", "compact"] as const;

export type CatalogDisplayMode = (typeof CATALOG_DISPLAY_MODES)[number];

export const DISPLAY_MODE_LABELS: Record<DisplayMode, string> = {
  cards: "Карточки",
  compact: "Компактные",
  list: "Список",
};

export function parseDisplayMode(value: string | undefined): DisplayMode {
  const normalized = value?.toLowerCase();
  return DISPLAY_MODES.find((mode) => mode === normalized) ?? "cards";
}

export function parseCatalogDisplayMode(
  value: string | undefined,
): CatalogDisplayMode {
  const normalized = value?.toLowerCase();
  return (
    CATALOG_DISPLAY_MODES.find((mode) => mode === normalized) ?? "cards"
  );
}
