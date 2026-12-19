import Link from "next/link";

import { SiteHeader } from "@/components/site/SiteHeader";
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
    lead: "Войдите в личный аккаунт EDELWEISS, чтобы вернуться на главную.",
  },
  register: {
    titleLead: "Новый",
    titleAccent: "читатель",
    lead: "Создайте аккаунт — после регистрации вы сразу войдёте и вернётесь на главную.",
  },
};

export function AuthView({ mode }: AuthViewProps) {
  const copy = COPY[mode];

  return (
    <main className={styles.page}>
      <SiteHeader
        center="Доступ / Том I"
        account={false}
        right={
          <Link href="/" className={styles.headerBack}>
            <span aria-hidden="true">←</span>
            На главную
          </Link>
        }
      />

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
          EDELWEISS <span>Доступ</span>
        </span>
        <span>Личный аккаунт читателя</span>
      </footer>
    </main>
  );
}
