"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { AuthUser } from "@/lib/api-types";
import {
  clearSessionHint,
  fetchCurrentUser,
  hasSessionHint,
  logout,
} from "@/lib/auth-client";
import styles from "./AuthMenu.module.scss";

export function AuthMenu() {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [pending, setPending] = useState(false);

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

  async function handleLogout() {
    setPending(true);

    try {
      await logout();
      window.location.assign("/");
    } catch {
      setPending(false);
    }
  }

  if (user === undefined) {
    return (
      <span className={styles.placeholder} aria-hidden="true">
        Войти
      </span>
    );
  }

  if (!user) {
    return (
      <Link href="/login" className={styles.link}>
        Войти
      </Link>
    );
  }

  return (
    <span className={styles.account}>
      <span className={styles.name} title={user.displayName}>
        {user.displayName}
      </span>
      <button
        type="button"
        className={styles.logout}
        onClick={handleLogout}
        disabled={pending}
        aria-label={`Выйти из аккаунта ${user.displayName}`}
      >
        {pending ? "Выходим…" : "Выйти"}
      </button>
    </span>
  );
}
