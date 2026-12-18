"use client";

import { create } from "zustand";

import type { AuthUser } from "@/lib/api-types";
import {
  clearSessionHint,
  fetchCurrentUser,
  hasSessionHint,
} from "@/lib/auth-client";

export type ViewerState = AuthUser | null | undefined;

type ViewerStatus = "idle" | "loading" | "ready";

type ViewerStore = {
  viewer: ViewerState;
  status: ViewerStatus;
  setViewer: (viewer: ViewerState) => void;
  clearViewer: () => void;
  ensureLoaded: () => Promise<void>;
};

let viewerRequest: Promise<void> | null = null;

/**
 * Общий клиентский стейт зрителя. Один запрос /auth/me на страницу:
 * хук может вызываться из шапки, истории, настроек и личного блока одновременно.
 */
export const useViewerStore = create<ViewerStore>((set, get) => ({
  viewer: undefined,
  status: "idle",

  setViewer: (viewer) => {
    set({ viewer, status: "ready" });
  },

  clearViewer: () => {
    set({ viewer: null, status: "ready" });
  },

  ensureLoaded: async () => {
    if (get().status !== "idle") {
      await viewerRequest;
      return;
    }

    if (!hasSessionHint()) {
      set({ viewer: null, status: "ready" });
      return;
    }

    set({ status: "loading" });

    if (!viewerRequest) {
      viewerRequest = fetchCurrentUser()
        .then((user) => {
          if (!user) clearSessionHint();
          set({ viewer: user, status: "ready" });
        })
        .catch(() => {
          set({ viewer: null, status: "ready" });
        })
        .finally(() => {
          viewerRequest = null;
        });
    }

    await viewerRequest;
  },
}));
