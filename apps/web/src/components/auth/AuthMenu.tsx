"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { logout } from "@/lib/auth-client";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import styles from "./AuthMenu.module.scss";

type AuthMenuProps = {
  showCollectionLink?: boolean;
  showHistoryLink?: boolean;
};

export function AuthMenu({
  showCollectionLink = true,
  showHistoryLink = false,
}: AuthMenuProps) {
  const user = useViewer();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);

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
      <Link
        href={withNextPath(
          "/login",
          pathname &&
            pathname !== "/login" &&
            pathname !== "/register"
            ? pathname
            : null,
        )}
        className={styles.link}
      >
        Войти
      </Link>
    );
  }

  return (
    <span className={styles.account}>
      {showCollectionLink ? (
        <Link href="/me/collection" className={styles.collection}>
          Коллекция
        </Link>
      ) : null}
      {showHistoryLink ? (
        <Link href="/me/history" className={styles.history}>
          История
        </Link>
      ) : null}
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
