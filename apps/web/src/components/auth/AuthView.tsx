import Link from "next/link";

import { AuthForm } from "./AuthForm";
import styles from "./AuthView.module.scss";

type AuthMode = "login" | "register";

type AuthViewProps = {
  mode: AuthMode;
};

const COPY: Record<AuthMode, { titleLead: string; titleAccent: string; lead: string }> = {
  login: {
    titleLead: "Вход",
    titleAccent: "читателя",
    lead: "Войдите в личный аккаунт «Кадротеки», чтобы вернуться на полку.",
  },
  register: {
    titleLead: "Новый",
    titleAccent: "читатель",
    lead: "Создайте аккаунт — после регистрации вы сразу войдёте и вернётесь на полку.",
  },
};

export function AuthView({ mode }: AuthViewProps) {
  const copy = COPY[mode];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Кадротека — на главную">
          <span className={styles.brandMark} aria-hidden="true" />
          <span>Кадротека</span>
        </Link>

        <p className={styles.headerCenter}>Доступ / Том I</p>

        <Link href="/" className={styles.headerBack}>
          <span aria-hidden="true">←</span>
          На полку
        </Link>
      </header>

      <section className={styles.body} aria-labelledby="auth-title">
        <div className={styles.intro}>
          <p className={styles.kicker}>Доступ / Том I</p>
          <h1 className={styles.title} id="auth-title">
            {copy.titleLead} <span>{copy.titleAccent}</span>
          </h1>
          <p className={styles.lead}>{copy.lead}</p>
        </div>

        <div className={styles.panel}>
          <p className={styles.panelKicker}>Личный аккаунт</p>
          <AuthForm mode={mode} />
        </div>
      </section>

      <footer className={styles.footer}>
        <span>
          Кадротека <span>Доступ</span>
        </span>
        <span>Личный аккаунт читателя</span>
      </footer>
    </main>
  );
}
