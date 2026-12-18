import Link from "next/link";

import { AuthMenu } from "@/components/auth/AuthMenu";
import styles from "./CatalogView.module.scss";

export function CatalogHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label="EDELWEISS — на главную">
        <span className={styles.brandMark} aria-hidden="true" />
        <span>EDELWEISS</span>
      </Link>

      <p className={styles.headerCenter}>Указатель / Том I</p>

      <div className={styles.headerActions}>
        <AuthMenu />
        <Link href="/" className={styles.headerBack}>
          <span aria-hidden="true">←</span>
          На полку
        </Link>
      </div>
    </header>
  );
}
