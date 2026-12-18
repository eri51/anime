"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { AuthMenu } from "@/components/auth/AuthMenu";
import { cx } from "@/lib/cx";
import styles from "./SiteHeader.module.scss";

type SiteHeaderProps = {
  center: string;
  account?: boolean;
  compactAccount?: boolean;
  right?: ReactNode;
};

export function SiteHeader({
  center,
  account = true,
  compactAccount = false,
  right,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const onCatalog = pathname === "/catalog";

  return (
    <header className={styles.header}>
      <nav className={styles.left} aria-label="Основная навигация">
        <Link
          href="/"
          className={styles.brand}
          aria-label="EDELWEISS — на главную"
        >
          <span className={styles.brandMark} aria-hidden="true" />
          <span>EDELWEISS</span>
        </Link>
        <Link
          href="/catalog"
          className={cx(styles.catalog, onCatalog && styles.current)}
          aria-current={onCatalog ? "page" : undefined}
        >
          Каталог
        </Link>
      </nav>

      <p className={styles.center}>{center}</p>

      <div className={styles.right}>
        {account ? <AuthMenu compact={compactAccount} /> : right}
      </div>
    </header>
  );
}
