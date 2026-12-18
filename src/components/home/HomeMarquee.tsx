import { HOME_MARQUEE_WORDS } from "@/content/home";
import styles from "./HomeView.module.scss";

export function HomeMarquee() {
  return (
    <div className={styles.marquee} aria-hidden="true">
      <div className={styles.marqueeTrack}>
        {[0, 1].map((group) => (
          <div key={group} className={styles.marqueeGroup}>
            {Array.from({ length: 3 }).flatMap((_, copy) =>
              HOME_MARQUEE_WORDS.map((word) => (
                <span key={`${copy}-${word}`} className={styles.marqueeItem}>
                  {word}
                  <span className={styles.marqueeStar}>✳</span>
                </span>
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
