import Link from "next/link";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <p className={styles.kicker}>Кадротека / ошибка 404</p>
      <h1 className={styles.title}>
        Такого <span>экспоната</span> нет на полке
      </h1>
      <p className={styles.note}>
        Возможно, страница ещё в работе или ссылка потерялась по дороге в
        архив.
      </p>
      <Link href="/" className={styles.link}>
        <span aria-hidden="true">←</span> Вернуться на полку
      </Link>
    </main>
  );
}
