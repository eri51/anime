import Link from "next/link";

import styles from "./CatalogView.module.scss";

export function CatalogHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label="Кадротека — на главную">
        <span className={styles.brandMark} aria-hidden="true" />
        <span>Кадротека</span>
      </Link>

      <p className={styles.headerCenter}>Указатель / Том I</p>

      <Link href="/" className={styles.headerBack}>
        <span aria-hidden="true">←</span>
        На полку
      </Link>
    </header>
  );
}
