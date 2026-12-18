import type { CSSProperties } from "react";

import type { TitleTheme } from "@/lib/api-types";

export function themeVars(theme: TitleTheme): CSSProperties {
  return {
    "--t-bg": theme.bg,
    "--t-ink": theme.ink,
    "--t-accent": theme.accent,
    "--t-accent-2": theme.accent2,
    "--t-surface": theme.surface,
    "--t-muted": theme.muted,
  } as CSSProperties;
}
