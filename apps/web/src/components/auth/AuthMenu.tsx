"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { logout } from "@/lib/auth-client";
import { cx } from "@/lib/cx";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import styles from "./AuthMenu.module.scss";

type AuthMenuProps = {
  linksOnly?: boolean;
};

export function AuthMenu({ linksOnly = false }: AuthMenuProps) {
  const user = useViewer();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const onCollection = pathname === "/me/collection";
  const onHistory = pathname === "/me/history";
  const onAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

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
      <Link
        href="/me/collection"
        className={cx(styles.collection, onCollection && styles.current)}
        aria-current={onCollection ? "page" : undefined}
      >
        Коллекция
      </Link>
      <Link
        href="/me/history"
        className={cx(styles.history, onHistory && styles.current)}
        aria-current={onHistory ? "page" : undefined}
      >
        История
      </Link>
      {!linksOnly && user.role === "ADMIN" ? (
        <Link
          href="/admin/titles"
          className={cx(styles.admin, onAdmin && styles.current)}
          aria-current={onAdmin ? "page" : undefined}
        >
          Админка
        </Link>
      ) : null}
      {linksOnly ? null : (
        <>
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
        </>
      )}
    </span>
  );
}
