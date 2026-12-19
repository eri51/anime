import Link from "next/link";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <p className={styles.kicker}>EDELWEISS / ошибка 404</p>
      <h1 className={styles.title}>
        Такой <span>страницы</span> нет в альбоме
      </h1>
      <p className={styles.note}>
        Возможно, тайтл ещё не добавлен в каталог или ссылка потерялась по
        дороге в архив.
      </p>
      <Link href="/" className={styles.link}>
        <span aria-hidden="true">←</span> Вернуться на главную
      </Link>
    </main>
  );
}
