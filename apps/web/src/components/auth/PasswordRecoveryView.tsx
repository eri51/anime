import Link from "next/link";

import { SiteHeader } from "@/components/site/SiteHeader";
import { PasswordRecoveryForm } from "./PasswordRecoveryForm";
import styles from "./AuthView.module.scss";

type PasswordRecoveryViewProps = {
  mode: "forgot" | "reset";
  token?: string;
};

const COPY = {
  forgot: {
    titleLead: "Восстановить",
    titleAccent: "доступ",
    lead: "Укажите email аккаунта — мы отправим ссылку для смены пароля.",
    panelKicker: "Восстановление доступа",
  },
  reset: {
    titleLead: "Новый",
    titleAccent: "пароль",
    lead: "Придумайте новый пароль для аккаунта EDELWEISS.",
    panelKicker: "Новый пароль",
  },
} as const;

export function PasswordRecoveryView({
  mode,
  token,
}: PasswordRecoveryViewProps) {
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

      <section className={styles.body} aria-labelledby="recovery-title">
        <div className={styles.intro}>
          <p className={styles.kicker}>Доступ / Том I</p>
          <h1 className={styles.title} id="recovery-title">
            {copy.titleLead} <span>{copy.titleAccent}</span>
          </h1>
          <p className={styles.lead}>{copy.lead}</p>
        </div>

        <div className={styles.panel}>
          <p className={styles.panelKicker}>{copy.panelKicker}</p>
          <PasswordRecoveryForm mode={mode} token={token} />
        </div>
      </section>

      <footer className={styles.footer}>
        <span>
          EDELWEISS <span>Доступ</span>
        </span>
        <span>Восстановление аккаунта</span>
      </footer>
    </main>
  );
}
