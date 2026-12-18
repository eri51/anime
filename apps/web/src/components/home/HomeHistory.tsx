"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { SectionLabel } from "@/components/kit/SectionLabel";
import type { LibraryEntry } from "@/lib/api-types";
import { fetchMyLibrary } from "@/lib/me-client";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import { HistoryDeck } from "./HistoryDeck";
import styles from "./HomeView.module.scss";

const HISTORY_LIMIT = 6;

type HistoryNoticeMode = "loading" | "anonymous" | "error" | "empty";

type HistoryNoticeProps = {
  mode: HistoryNoticeMode;
  message?: string;
  onRetry?: () => void;
};

const NOTICE_META: Record<HistoryNoticeMode, string> = {
  loading: "проверяем билет",
  anonymous: "после входа",
  error: "недоступна",
  empty: "пока пусто",
};

const NOTICE_HINTS: Record<HistoryNoticeMode, string> = {
  loading: "Проверяем билет и загружаем историю.",
  anonymous: "Войдите, чтобы увидеть последние тайтлы с отметкой о прогрессе.",
  error: "Не удалось загрузить историю.",
  empty: "История пока пуста — отметьте прогресс на странице тайтла.",
};

function HistoryNotice({ mode, message, onRetry }: HistoryNoticeProps) {
  return (
    <section className={styles.shelf} id="history" aria-labelledby="history-title">
      <SectionLabel
        variant="home"
        number="01"
        label="История"
        meta={NOTICE_META[mode]}
      />

      <div className={styles.shelfHead}>
        <h2 className={styles.shelfTitle} id="history-title">
          История <span>просмотров</span>
        </h2>
        <p className={styles.shelfHint}>{NOTICE_HINTS[mode]}</p>
      </div>

      <div className={styles.shelfGate}>
        {mode === "anonymous" ? (
          <>
            <div className={styles.shelfGateCopy}>
              <p className={styles.shelfGateKicker}>Личная история</p>
              <p className={styles.shelfGateTitle}>
                История доступна после входа
              </p>
              <p className={styles.shelfGateText}>
                Она собирается из ваших отметок о прогрессе в коллекции:
                последние просмотренные тайтлы — сверху.
              </p>
            </div>
            <div className={styles.shelfGateActions}>
              <Link
                href={withNextPath("/login", "/")}
                className={styles.shelfGatePrimary}
              >
                Войти
              </Link>
              <Link
                href={withNextPath("/register", "/")}
                className={styles.shelfGateLink}
              >
                Регистрация
              </Link>
            </div>
          </>
        ) : mode === "error" ? (
          <>
            <div className={styles.shelfGateCopy}>
              <p className={styles.shelfGateKicker}>Личная история</p>
              <p className={styles.shelfGateTitle}>
                {message ?? "Не удалось загрузить историю"}
              </p>
            </div>
            {onRetry ? (
              <div className={styles.shelfGateActions}>
                <button
                  type="button"
                  className={styles.shelfGatePrimary}
                  onClick={onRetry}
                >
                  Повторить
                </button>
              </div>
            ) : null}
          </>
        ) : mode === "empty" ? (
          <>
            <div className={styles.shelfGateCopy}>
              <p className={styles.shelfGateKicker}>Личная история</p>
              <p className={styles.shelfGateTitle}>
                Здесь появятся просмотренные тайтлы
              </p>
              <p className={styles.shelfGateText}>
                Откройте страницу тайтла и отметьте текущий эпизод или главу —
                запись сразу попадёт в историю.
              </p>
            </div>
            <div className={styles.shelfGateActions}>
              <Link href="/catalog" className={styles.shelfGatePrimary}>
                В каталог
              </Link>
            </div>
          </>
        ) : (
          <p className={styles.shelfGateLoading} role="status">
            Проверяем билет…
          </p>
        )}
      </div>
    </section>
  );
}

export function HomeHistory() {
  const viewer = useViewer();
  const [entries, setEntries] = useState<LibraryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (viewer === undefined) return;

    if (viewer === null) {
      setEntries(null);
      setError(null);
      return;
    }

    let active = true;
    setEntries(null);
    setError(null);

    fetchMyLibrary()
      .then((items) => {
        if (active) setEntries(items);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Не удалось загрузить историю",
        );
      });

    return () => {
      active = false;
    };
  }, [viewer, attempt]);

  if (viewer === null) {
    return <HistoryNotice mode="anonymous" />;
  }

  if (viewer === undefined) {
    return <HistoryNotice mode="loading" />;
  }

  if (error) {
    return (
      <HistoryNotice
        mode="error"
        message={error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  if (!entries) {
    return <HistoryNotice mode="loading" />;
  }

  const history = entries
    .filter(
      (entry) =>
        entry.status !== "PLANNED" || (entry.progress ?? 0) > 0,
    )
    .sort(
      (left, right) =>
        Date.parse(right.updatedAt) - Date.parse(left.updatedAt),
    )
    .slice(0, HISTORY_LIMIT);

  if (history.length === 0) {
    return <HistoryNotice mode="empty" />;
  }

  return <HistoryDeck entries={history} />;
}
