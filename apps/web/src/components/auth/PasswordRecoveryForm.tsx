"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";

import { PasswordInput } from "@/components/kit/PasswordInput";
import { forgotPassword, resetPassword } from "@/lib/auth-client";
import styles from "./AuthView.module.scss";

type PasswordRecoveryFormProps = {
  mode: "forgot" | "reset";
  token?: string;
};

export function PasswordRecoveryForm({
  mode,
  token = "",
}: PasswordRecoveryFormProps) {
  const id = useId();
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const confirmId = `${id}-confirm`;
  const isReset = mode === "reset";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isReset) {
      if (!token) {
        setError("Ссылка восстановления неполная или устарела.");
        return;
      }
      if (password !== confirm) {
        setError("Пароли не совпадают.");
        return;
      }
    }

    setPending(true);

    try {
      if (isReset) {
        const result = await resetPassword({ token, newPassword: password });

        if (!result.ok) {
          setError(result.message);
          return;
        }

        setPassword("");
        setConfirm("");
        setSuccess("Пароль изменён. Теперь можно войти.");
      } else {
        const result = await forgotPassword({ email });

        if (!result.ok) {
          setError(result.message);
          return;
        }

        setSuccess(result.message);
      }
    } catch {
      setError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className={styles.form} aria-live="polite">
        <p className={styles.success} role="status">
          {success}
        </p>
        <p className={styles.alt}>
          <Link href="/login">Ко входу</Link>
        </p>
      </div>
    );
  }

  if (isReset && !token) {
    return (
      <div className={styles.form}>
        <p className={styles.error} role="alert">
          Ссылка восстановления неполная или устарела.
        </p>
        <p className={styles.alt}>
          <Link href="/forgot-password">Запросить новую ссылку</Link>
        </p>
      </div>
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-label={isReset ? "Смена пароля" : "Восстановление доступа"}
    >
      {isReset ? (
        <>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={passwordId}>
              Новый пароль
            </label>
            <PasswordInput
              id={passwordId}
              name="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={styles.input}
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
            <p className={styles.hint}>Минимум 8 символов.</p>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor={confirmId}>
              Повторите пароль
            </label>
            <PasswordInput
              id={confirmId}
              name="confirm-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className={styles.input}
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>
        </>
      ) : (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={emailId}>
            Email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            className={styles.input}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            required
          />
          <p className={styles.hint}>
            Если аккаунт с таким email существует, мы отправим ссылку для
            восстановления.
          </p>
        </div>
      )}

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending
          ? isReset
            ? "Сохраняем пароль…"
            : "Отправляем письмо…"
          : isReset
            ? "Сохранить новый пароль"
            : "Отправить ссылку"}
      </button>

      <p className={styles.alt}>
        {isReset ? (
          <>
            Не получилось?{" "}
            <Link href="/forgot-password">Запросить новую ссылку</Link>
          </>
        ) : (
          <>
            Вспомнили пароль? <Link href="/login">Войти</Link>
          </>
        )}
      </p>
    </form>
  );
}
