import Link from "next/link";

import { AuthMenu } from "@/components/auth/AuthMenu";
import type { TitleSummary as Title } from "@/lib/api-types";
import { padNumber } from "@/lib/format";
import styles from "./ExhibitNav.module.scss";

type ExhibitNavProps = {
  index: number;
  total: number;
  next: Title;
  title: string;
};

/** Общий «корешок» альбома для страниц-экспонатов. */
export function ExhibitNav({ index, total, next, title }: ExhibitNavProps) {
  const number = padNumber(index);
  const totalLabel = padNumber(total);

  return (
    <header className={styles.nav}>
      <Link href="/" className={styles.back} aria-label="Вернуться на главную">
        <span aria-hidden="true">←</span>
        <span>Главная</span>
      </Link>

      <p className={styles.center}>
        <span className={styles.number}>
          {number} / {totalLabel}
        </span>
        <span className={styles.title}>{title}</span>
      </p>

      <div className={styles.right}>
        <AuthMenu compact />
        <Link
          href={`/exhibit/${next.slug}`}
          className={styles.next}
          aria-label={`Следующий экспонат: ${next.title}`}
        >
          <span className={styles.nextLabel}>Следующий</span>
          <span>{next.title}</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
