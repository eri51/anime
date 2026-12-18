"use client";

import { useEffect, useState } from "react";

import type { AuthUser } from "@/lib/api-types";
import {
  clearSessionHint,
  fetchCurrentUser,
  hasSessionHint,
} from "@/lib/auth-client";

export type ViewerState = AuthUser | null | undefined;

/**
 * undefined — сессия ещё проверяется, null — пользователь не вошёл.
 * Без hint-cookie сеть не дёргается: анонимные страницы остаются чистыми.
 */
export function useViewer(): ViewerState {
  const [user, setUser] = useState<ViewerState>(undefined);

  useEffect(() => {
    let active = true;

    if (!hasSessionHint()) {
      setUser(null);
      return () => {
        active = false;
      };
    }

    fetchCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (!currentUser) clearSessionHint();
        setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      });

    return () => {
      active = false;
    };
  }, []);

  return user;
}
