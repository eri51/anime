"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { UserAvatar } from "@/components/auth/UserAvatar";
import { Checkbox } from "@/components/kit/Checkbox";
import { SiteHeader } from "@/components/site/SiteHeader";
import {
  changePassword,
  removeAvatar,
  updateProfile,
  uploadAvatar,
} from "@/lib/auth-client";
import { withNextPath } from "@/lib/next-path";
import { notifyViewerUpdated, useViewer } from "@/lib/use-viewer";
import styles from "./SettingsView.module.scss";

export function SettingsView() {
  const viewer = useViewer();
  const id = useId();
  const displayNameInputId = `${id}-display-name`;
  const usernameInputId = `${id}-username`;
  const bioInputId = `${id}-bio`;
  const currentPasswordInputId = `${id}-current-password`;
  const newPasswordInputId = `${id}-new-password`;
  const confirmPasswordInputId = `${id}-confirm-password`;

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [avatarPending, setAvatarPending] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profilePublic, setProfilePublic] = useState(false);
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
    if (!viewer) return;

    setDisplayName(viewer.displayName);
    setUsername(viewer.username ?? "");
    setBio(viewer.bio ?? "");
    setProfilePublic(viewer.profilePublic);
  }, [viewer]);

  async function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarError(null);
    setAvatarSuccess(null);

    if (file.size > 8 * 1024 * 1024) {
      setAvatarError("Изображение больше 8 МБ");
      event.target.value = "";
      return;
    }

    setAvatarPending(true);

    try {
      const result = await uploadAvatar(file);

      if (!result.ok) {
        setAvatarError(result.message);
        return;
      }

      notifyViewerUpdated(result.user);
      setAvatarSuccess("Аватар обновлён.");
    } catch {
      setAvatarError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setAvatarPending(false);
      event.target.value = "";
    }
  }

  async function handleAvatarRemove() {
    setAvatarError(null);
    setAvatarSuccess(null);
    setAvatarPending(true);

    try {
      const result = await removeAvatar();

      if (!result.ok) {
        setAvatarError(result.message);
        return;
      }

      notifyViewerUpdated(result.user);
      setAvatarSuccess("Аватар удалён.");
    } catch {
      setAvatarError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setAvatarPending(false);
    }
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!viewer) return;

    const nextDisplayName = displayName.trim();
    const nextUsername = username.trim().toLowerCase();
    const nextBio = bio.trim();
    setProfileError(null);
    setProfileSuccess(null);

    if (nextDisplayName.length < 2) {
      setProfileError("Имя должно быть не короче 2 символов");
      return;
    }

    if (
      nextUsername.length > 0 &&
      (nextUsername.length < 3 ||
        nextUsername.length > 30 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(nextUsername))
    ) {
      setProfileError(
        "Логин: латиница, цифры и дефис, от 3 до 30 символов",
      );
      return;
    }

    if (profilePublic && !nextUsername) {
      setProfileError("Укажите логин профиля");
      return;
    }

    const changed =
      nextDisplayName !== viewer.displayName ||
      nextUsername !== (viewer.username ?? "") ||
      nextBio !== (viewer.bio ?? "") ||
      profilePublic !== viewer.profilePublic;

    if (!changed) {
      setProfileSuccess("Профиль не изменился.");
      return;
    }

    setProfilePending(true);

    try {
      const result = await updateProfile({
        displayName: nextDisplayName,
        username: nextUsername || null,
        bio: nextBio || null,
        profilePublic,
      });

      if (!result.ok) {
        setProfileError(result.message);
        return;
      }

      notifyViewerUpdated(result.user);
      setDisplayName(result.user.displayName);
      setUsername(result.user.username ?? "");
      setBio(result.user.bio ?? "");
      setProfilePublic(result.user.profilePublic);
      setProfileSuccess("Профиль обновлён.");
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
      ? displayName.trim() !== viewer.displayName ||
        username.trim().toLowerCase() !== (viewer.username ?? "") ||
        bio.trim() !== (viewer.bio ?? "") ||
        profilePublic !== viewer.profilePublic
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
          Аватар, имя, публичная страница профиля и пароль для входа.
          Остальные настройки появятся позже.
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
                Профиль, аватар и пароль привязаны к аккаунту читателя.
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
                  Профиль
                </h2>
              </div>
              <p className={styles.panelLead}>
                Аватар, имя и публичная страница профиля.
              </p>

              <div className={styles.avatarEditor}>
                <UserAvatar
                  displayName={viewer.displayName}
                  avatarUrl={viewer.avatarUrl}
                  size="lg"
                  alt={`Аватар ${viewer.displayName}`}
                />
                <div className={styles.avatarInfo}>
                  <p className={styles.avatarTitle}>Аватар</p>
                  <p className={styles.hint}>
                    JPEG, PNG, WebP, GIF или AVIF до 8 МБ. Квадратное
                    изображение выглядит аккуратнее.
                  </p>
                  <div className={styles.avatarActions}>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={avatarPending}
                    >
                      {avatarPending
                        ? "Загружаем…"
                        : viewer.avatarUrl
                          ? "Заменить аватар"
                          : "Загрузить аватар"}
                    </button>
                    {viewer.avatarUrl ? (
                      <button
                        type="button"
                        className={styles.textButton}
                        onClick={handleAvatarRemove}
                        disabled={avatarPending}
                      >
                        Убрать
                      </button>
                    ) : null}
                  </div>
                  {avatarError ? (
                    <p className={styles.error} role="alert">
                      {avatarError}
                    </p>
                  ) : null}
                  {avatarSuccess ? (
                    <p className={styles.success} role="status">
                      {avatarSuccess}
                    </p>
                  ) : null}
                  <input
                    ref={avatarInputRef}
                    type="file"
                    className={styles.fileInput}
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    aria-label="Выбрать файл аватара"
                    onChange={handleAvatarFileChange}
                    tabIndex={-1}
                  />
                </div>
              </div>

              {viewer.email ? (
                <p className={styles.accountEmail}>
                  <span>Email</span>
                  {viewer.email}
                </p>
              ) : null}

              {viewer.profilePublic && viewer.username ? (
                <p className={styles.profileLinkRow}>
                  <span>Публичная страница</span>
                  <Link
                    href={`/profile/${viewer.username}`}
                    className={styles.profileLink}
                  >
                    /profile/{viewer.username} <span aria-hidden="true">↗</span>
                  </Link>
                </p>
              ) : null}

              <form
                className={styles.form}
                onSubmit={handleProfileSubmit}
                aria-label="Изменить профиль"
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

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={usernameInputId}>
                    Логин профиля
                  </label>
                  <input
                    id={usernameInputId}
                    name="username"
                    type="text"
                    className={styles.input}
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value.toLowerCase());
                      setProfileError(null);
                      setProfileSuccess(null);
                    }}
                    autoComplete="username"
                    minLength={3}
                    maxLength={30}
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                    spellCheck={false}
                  />
                  <p className={styles.hint}>
                    Латиница, цифры и дефис, от 3 до 30 символов. Адрес
                    профиля: /profile/логин.
                  </p>
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={bioInputId}>
                    О себе
                  </label>
                  <textarea
                    id={bioInputId}
                    name="bio"
                    className={styles.textarea}
                    value={bio}
                    onChange={(event) => {
                      setBio(event.target.value);
                      setProfileError(null);
                      setProfileSuccess(null);
                    }}
                    rows={4}
                    maxLength={300}
                    placeholder="Пара слов о себе и вкусах"
                  />
                  <p className={styles.hint}>Необязательно, до 300 символов.</p>
                </div>

                <label className={styles.toggleField}>
                  <Checkbox
                    className={styles.checkbox}
                    checked={profilePublic}
                    onChange={(event) => {
                      setProfilePublic(event.target.checked);
                      setProfileError(null);
                      setProfileSuccess(null);
                    }}
                  />
                  <span className={styles.toggleCopy}>
                    <span className={styles.toggleTitle}>
                      Публичный профиль
                    </span>
                    <span className={styles.hint}>
                      Если включено, страница профиля доступна по ссылке. Без
                      логина профиль опубликовать нельзя.
                    </span>
                  </span>
                </label>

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
                  {profilePending ? "Сохраняем…" : "Сохранить профиль"}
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
