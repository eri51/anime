import styles from "./HomeView.module.scss";

export function HomeFooter() {
  return (
    <footer className={styles.footer}>
      <p className={styles.footerBrand}>
        EDELWEISS <span>Том I</span>
      </p>
      <p className={styles.footerNote}>
        Демо-альбом: данные и оценки вымышленные. Собрано на Next.js, Motion и
        Sass — без UI-китов.
      </p>
    </footer>
  );
}
