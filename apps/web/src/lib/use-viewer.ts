"use client";

import { useEffect } from "react";

import type { AuthUser } from "@/lib/api-types";
import { useViewerStore, type ViewerState } from "@/lib/viewer-store";

export type { ViewerState } from "@/lib/viewer-store";

/**
 * undefined — сессия ещё проверяется, null — пользователь не вошёл.
 * Состояние общее для всех компонентов и кэшируется в Zustand.
 */
export function useViewer(): ViewerState {
  const viewer = useViewerStore((state) => state.viewer);

  useEffect(() => {
    void useViewerStore.getState().ensureLoaded();
  }, []);

  return viewer;
}

export function notifyViewerUpdated(user: AuthUser): void {
  useViewerStore.getState().setViewer(user);
}

export function clearViewer(): void {
  useViewerStore.getState().clearViewer();
}
