"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { SiteHeader } from "@/components/site/SiteHeader";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import styles from "./AdminView.module.scss";

export function AdminShell({ children }: { children: ReactNode }) {
  const viewer = useViewer();

  return (
    <main className={styles.page}>
      <SiteHeader center="Админка / Том I" />

      {viewer === undefined ? (
        <div className={styles.content}>
          <p className={styles.loadingState} role="status">
            Проверяем доступ…
          </p>
        </div>
      ) : viewer === null ? (
        <div className={styles.content}>
          <section className={styles.gate} aria-labelledby="admin-gate-title">
            <div className={styles.gateCopy}>
              <p className={styles.gateKicker}>Администрирование</p>
              <h1 className={styles.gateTitle} id="admin-gate-title">
                Войдите как администратор
              </h1>
              <p className={styles.gateText}>
                Каталог можно править только из аккаунта с ролью ADMIN. Вход
                вернёт вас к списку тайтлов.
              </p>
            </div>
            <div className={styles.gateActions}>
              <Link
                href={withNextPath("/login", "/admin/titles")}
                className={styles.primaryLink}
              >
                Войти
              </Link>
              <Link href="/" className={styles.textLink}>
                На главную
              </Link>
            </div>
          </section>
        </div>
      ) : viewer.role !== "ADMIN" ? (
        <div className={styles.content}>
          <section
            className={styles.gate}
            aria-labelledby="admin-forbidden-title"
          >
            <div className={styles.gateCopy}>
              <p className={styles.gateKicker}>Доступ ограничен</p>
              <h1 className={styles.gateTitle} id="admin-forbidden-title">
                Нужны права администратора
              </h1>
              <p className={styles.gateText}>
                У текущего аккаунта нет роли ADMIN. Смените аккаунт в меню
                справа или вернитесь на главную.
              </p>
            </div>
            <div className={styles.gateActions}>
              <Link href="/" className={styles.primaryLink}>
                На главную
              </Link>
            </div>
          </section>
        </div>
      ) : (
        children
      )}
    </main>
  );
}
