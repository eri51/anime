import Link from "next/link";

import { AuthMenu } from "@/components/auth/AuthMenu";
import styles from "./HomeView.module.scss";

export function HomeHeader() {
  return (
    <header className={styles.topbar}>
      <Link href="/" className={styles.brand} aria-label="EDELWEISS — на главную">
        <span className={styles.brandMark} aria-hidden="true" />
        <span>EDELWEISS</span>
      </Link>
      <p className={styles.topbarCenter}>Личный альбом аниме и манги</p>
      <nav className={styles.topbarMeta} aria-label="Разделы">
        <Link href="/catalog" className={styles.topbarLink}>
          Каталог
        </Link>
        <span className={styles.topbarVolume}>Том I</span>
        <AuthMenu />
      </nav>
    </header>
  );
}
