"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { logout } from "@/lib/auth-client";
import { cx } from "@/lib/cx";
import { withNextPath } from "@/lib/next-path";
import { clearViewer, useViewer } from "@/lib/use-viewer";
import { UserAvatar } from "./UserAvatar";
import styles from "./AuthMenu.module.scss";

type AuthMenuProps = {
  compact?: boolean;
};

export function AuthMenu({ compact = false }: AuthMenuProps) {
  const user = useViewer();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const focusMenuOnOpen = useRef(false);
  const menuId = useId();
  const onCollection = pathname === "/me/collection";
  const onHistory = pathname === "/me/history";
  const onSettings = pathname === "/me/settings";
  const onAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const onProfile =
    user?.profilePublic && user.username
      ? pathname === `/profile/${user.username}`
      : false;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || !focusMenuOnOpen.current) return;

    focusMenuOnOpen.current = false;
    menuRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
      ?.focus();
  }, [open]);

  async function handleLogout() {
    setPending(true);

    try {
      await logout();
      clearViewer();
      window.location.assign("/");
    } catch {
      setPending(false);
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      focusMenuOnOpen.current = true;
      if (open) {
        menuRef.current
          ?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
          ?.focus();
      } else {
        setOpen(true);
      }
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])',
      ) ?? [],
    );

    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIndex + 1 + items.length) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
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
        className={styles.login}
      >
        Войти
      </Link>
    );
  }

  return (
    <div ref={rootRef} className={styles.account}>
      <button
        ref={triggerRef}
        type="button"
        className={cx(styles.trigger, compact && styles.compact)}
        aria-label={`Меню пользователя ${user.displayName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
      >
        <UserAvatar
          displayName={user.displayName}
          avatarUrl={user.avatarUrl}
        />
        {!compact ? (
          <span className={styles.name}>{user.displayName}</span>
        ) : null}
        <span className={styles.chevron} aria-hidden="true" />
      </button>

      {open ? (
        <ul
          ref={menuRef}
          id={menuId}
          className={styles.menu}
          role="menu"
          aria-label="Меню пользователя"
          onKeyDown={handleMenuKeyDown}
        >
          <li role="none">
            <Link
              href="/me/collection"
              role="menuitem"
              className={cx(styles.menuItem, onCollection && styles.current)}
              aria-current={onCollection ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              Коллекция
            </Link>
          </li>
          <li role="none">
            <Link
              href="/me/history"
              role="menuitem"
              className={cx(styles.menuItem, onHistory && styles.current)}
              aria-current={onHistory ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              История
            </Link>
          </li>
          {user.profilePublic && user.username ? (
            <li role="none">
              <Link
                href={`/profile/${user.username}`}
                role="menuitem"
                className={cx(styles.menuItem, onProfile && styles.current)}
                aria-current={onProfile ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                Профиль
              </Link>
            </li>
          ) : null}
          <li role="none">
            <Link
              href="/me/settings"
              role="menuitem"
              className={cx(styles.menuItem, onSettings && styles.current)}
              aria-current={onSettings ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              Настройки
            </Link>
          </li>
          {user.role === "ADMIN" ? (
            <li role="none">
              <Link
                href="/admin/titles"
                role="menuitem"
                className={cx(styles.menuItem, onAdmin && styles.current)}
                aria-current={onAdmin ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                Админка
              </Link>
            </li>
          ) : null}
          <li role="separator" className={styles.separator} />
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className={cx(styles.menuItem, styles.logout)}
              onClick={handleLogout}
              disabled={pending}
            >
              {pending ? "Выходим…" : "Выйти"}
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
