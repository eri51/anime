import Link from "next/link";
import styles from "./HomeView.module.scss";

export function HomeHeader() {
  return (
    <header className={styles.topbar}>
      <Link href="/" className={styles.brand} aria-label="Кадротека — на главную">
        <span className={styles.brandMark} aria-hidden="true" />
        <span>Кадротека</span>
      </Link>
      <p className={styles.topbarCenter}>Личный альбом аниме и манги</p>
      <p className={styles.topbarMeta}>Том I</p>
    </header>
  );
}
