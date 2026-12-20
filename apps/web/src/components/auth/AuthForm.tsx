"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";

import { PasswordInput } from "@/components/kit/PasswordInput";
import { login, register } from "@/lib/auth-client";
import {
  readNextPathFromLocation,
  withNextPath,
} from "@/lib/next-path";
import styles from "./AuthView.module.scss";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const id = useId();
  const displayNameId = `${id}-display-name`;
  const usernameId = `${id}-username`;
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [nextPath, setNextPath] = useState<string | null>(null);

  useEffect(() => {
    setNextPath(readNextPathFromLocation());
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const result = isRegister
        ? await register({ displayName, username, email, password })
        : await login({ email, password });

      if (!result.ok) {
        setError(result.message);
        setPending(false);
        return;
      }

      window.location.assign(readNextPathFromLocation() ?? "/");
    } catch {
      setError("Не удалось связаться с сервером. Попробуйте ещё раз.");
      setPending(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-label={isRegister ? "Регистрация" : "Вход"}
    >
      {isRegister ? (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={displayNameId}>
            Имя
          </label>
          <input
            id={displayNameId}
            name="displayName"
            type="text"
            className={styles.input}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            autoComplete="nickname"
            minLength={2}
            maxLength={60}
            required
          />
        </div>
      ) : null}

      {isRegister ? (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={usernameId}>
            Логин профиля
          </label>
          <input
            id={usernameId}
            name="username"
            type="text"
            className={styles.input}
            value={username}
            onChange={(event) =>
              setUsername(event.target.value.toLowerCase())
            }
            autoComplete="username"
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            spellCheck={false}
            required
          />
          <p className={styles.hint}>
            Латиница, цифры и дефис, от 3 до 30 символов. Профиль будет
            публичным по умолчанию — приватность можно поменять в настройках.
          </p>
        </div>
      ) : null}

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
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={passwordId}>
          Пароль
        </label>
        <PasswordInput
          id={passwordId}
          name="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={styles.input}
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? 8 : undefined}
          maxLength={128}
          required
        />
        {isRegister ? (
          <p className={styles.hint}>Минимум 8 символов.</p>
        ) : null}
      </div>

      {!isRegister ? (
        <Link href="/forgot-password" className={styles.forgot}>
          Забыли пароль?
        </Link>
      ) : null}

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending
          ? isRegister
            ? "Создаём аккаунт…"
            : "Входим…"
          : isRegister
            ? "Создать аккаунт"
            : "Войти"}
      </button>

      <p className={styles.alt}>
        {isRegister ? "Уже есть аккаунт?" : "Нет аккаунта?"}{" "}
        <Link
          href={withNextPath(
            isRegister ? "/login" : "/register",
            nextPath,
          )}
        >
          {isRegister ? "Войти" : "Зарегистрироваться"}
        </Link>
      </p>
    </form>
  );
}
