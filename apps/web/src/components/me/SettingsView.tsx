"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";

import { SiteHeader } from "@/components/site/SiteHeader";
import { changePassword, updateProfile } from "@/lib/auth-client";
import { withNextPath } from "@/lib/next-path";
import { notifyViewerUpdated, useViewer } from "@/lib/use-viewer";
import styles from "./SettingsView.module.scss";

export function SettingsView() {
  const viewer = useViewer();
  const id = useId();
  const displayNameInputId = `${id}-display-name`;
  const currentPasswordInputId = `${id}-current-password`;
  const newPasswordInputId = `${id}-new-password`;
  const confirmPasswordInputId = `${id}-confirm-password`;

  const [displayName, setDisplayName] = useState("");
  const [profilePending, setProfilePending] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (viewer) setDisplayName(viewer.displayName);
  }, [viewer]);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!viewer) return;

    const nextDisplayName = displayName.trim();
    setProfileError(null);
    setProfileSuccess(null);

    if (nextDisplayName.length < 2) {
      setProfileError("Имя должно быть не короче 2 символов");
      return;
    }

    if (nextDisplayName === viewer.displayName) {
      setProfileSuccess("Никнейм не изменился.");
      return;
    }

    setProfilePending(true);

    try {
      const result = await updateProfile({ displayName: nextDisplayName });

      if (!result.ok) {
        setProfileError(result.message);
        return;
      }

      notifyViewerUpdated(result.user);
      setDisplayName(result.user.displayName);
      setProfileSuccess("Никнейм обновлён.");
    } catch {
      setProfileError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setProfilePending(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError("Новые пароли не совпадают");
      return;
    }

    setPasswordPending(true);

    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
      });

      if (!result.ok) {
        setPasswordError(result.message);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(
        "Пароль изменён. Остальные сессии аккаунта завершены.",
      );
    } catch {
      setPasswordError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setPasswordPending(false);
    }
  }

  const profileChanged =
    viewer !== null && viewer !== undefined
      ? displayName.trim() !== viewer.displayName
      : false;

  return (
    <main className={styles.page}>
      <SiteHeader center="Настройки / Том I" />

      <section className={styles.hero} aria-labelledby="settings-title">
        <div>
          <p className={styles.kicker}>Личный аккаунт / Том I</p>
          <h1 className={styles.title} id="settings-title">
            Настройки <span>профиля</span>
          </h1>
        </div>

        <p className={styles.lead}>
          Немного личного: имя, которое видно в шапке и меню, и пароль для
          входа. Остальные настройки появятся позже.
        </p>
      </section>

      <div className={styles.content}>
        {viewer === undefined ? (
          <p className={styles.loadingState} role="status">
            Проверяем личный билет…
          </p>
        ) : viewer === null ? (
          <section className={styles.gate} aria-labelledby="settings-gate-title">
            <div>
              <p className={styles.gateKicker}>Личный аккаунт</p>
              <h2 className={styles.gateTitle} id="settings-gate-title">
                Войдите, чтобы открыть настройки
              </h2>
              <p className={styles.gateText}>
                Никнейм и пароль привязаны к аккаунту читателя.
              </p>
            </div>
            <div className={styles.gateActions}>
              <Link
                href={withNextPath("/login", "/me/settings")}
                className={styles.primaryLink}
              >
                Войти
              </Link>
              <Link
                href={withNextPath("/register", "/me/settings")}
                className={styles.textLink}
              >
                Зарегистрироваться
              </Link>
            </div>
          </section>
        ) : (
          <div className={styles.panels}>
            <section
              className={styles.panel}
              aria-labelledby="settings-profile-title"
            >
              <div className={styles.panelHead}>
                <p className={styles.panelKicker}>Профиль</p>
                <h2 className={styles.panelTitle} id="settings-profile-title">
                  Никнейм
                </h2>
              </div>
              <p className={styles.panelLead}>
                Это имя показывается справа в шапке и в меню аккаунта.
              </p>

              {viewer.email ? (
                <p className={styles.accountEmail}>
                  <span>Email</span>
                  {viewer.email}
                </p>
              ) : null}

              <form
                className={styles.form}
                onSubmit={handleProfileSubmit}
                aria-label="Изменить никнейм"
              >
                <div className={styles.field}>
                  <label className={styles.label} htmlFor={displayNameInputId}>
                    Никнейм
                  </label>
                  <input
                    id={displayNameInputId}
                    name="displayName"
                    type="text"
                    className={styles.input}
                    value={displayName}
                    onChange={(event) => {
                      setDisplayName(event.target.value);
                      setProfileError(null);
                      setProfileSuccess(null);
                    }}
                    autoComplete="nickname"
                    minLength={2}
                    maxLength={60}
                    required
                  />
                  <p className={styles.hint}>От 2 до 60 символов.</p>
                </div>

                {profileError ? (
                  <p className={styles.error} role="alert">
                    {profileError}
                  </p>
                ) : null}
                {profileSuccess ? (
                  <p className={styles.success} role="status">
                    {profileSuccess}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={profilePending || !profileChanged}
                >
                  {profilePending ? "Сохраняем…" : "Сохранить никнейм"}
                </button>
              </form>
            </section>

            <section
              className={styles.panel}
              aria-labelledby="settings-password-title"
            >
              <div className={styles.panelHead}>
                <p className={styles.panelKicker}>Доступ</p>
                <h2 className={styles.panelTitle} id="settings-password-title">
                  Пароль
                </h2>
              </div>
              <p className={styles.panelLead}>
                Для изменения нужен текущий пароль. Новый — минимум 8 символов.
              </p>

              <form
                className={styles.form}
                onSubmit={handlePasswordSubmit}
                aria-label="Изменить пароль"
              >
                <div className={styles.field}>
                  <label
                    className={styles.label}
                    htmlFor={currentPasswordInputId}
                  >
                    Текущий пароль
                  </label>
                  <input
                    id={currentPasswordInputId}
                    name="currentPassword"
                    type="password"
                    className={styles.input}
                    value={currentPassword}
                    onChange={(event) => {
                      setCurrentPassword(event.target.value);
                      setPasswordError(null);
                      setPasswordSuccess(null);
                    }}
                    autoComplete="current-password"
                    maxLength={128}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={newPasswordInputId}>
                    Новый пароль
                  </label>
                  <input
                    id={newPasswordInputId}
                    name="newPassword"
                    type="password"
                    className={styles.input}
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setPasswordError(null);
                      setPasswordSuccess(null);
                    }}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label
                    className={styles.label}
                    htmlFor={confirmPasswordInputId}
                  >
                    Повторите новый пароль
                  </label>
                  <input
                    id={confirmPasswordInputId}
                    name="confirmPassword"
                    type="password"
                    className={styles.input}
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setPasswordError(null);
                      setPasswordSuccess(null);
                    }}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                  />
                  <p className={styles.hint}>Минимум 8 символов.</p>
                </div>

                {passwordError ? (
                  <p className={styles.error} role="alert">
                    {passwordError}
                  </p>
                ) : null}
                {passwordSuccess ? (
                  <p className={styles.success} role="status">
                    {passwordSuccess}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={passwordPending}
                >
                  {passwordPending ? "Сохраняем…" : "Изменить пароль"}
                </button>
              </form>
            </section>
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        <span>
          EDELWEISS <span>Настройки</span>
        </span>
        <span>Личный аккаунт читателя</span>
      </footer>
    </main>
  );
}
