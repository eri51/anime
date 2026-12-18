"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { SectionLabel } from "@/components/kit/SectionLabel";
import type { TitleSummary } from "@/lib/api-types";
import { fetchShelfTitles } from "@/lib/catalog-browser";
import { isExhibitReady } from "@/lib/format";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import { TitleShelf } from "./TitleShelf";
import styles from "./HomeView.module.scss";

type ShelfNoticeMode = "loading" | "anonymous" | "error" | "empty";

type ShelfNoticeProps = {
  mode: ShelfNoticeMode;
  message?: string;
  onRetry?: () => void;
};

const NOTICE_META: Record<ShelfNoticeMode, string> = {
  loading: "проверяем билет",
  anonymous: "после входа",
  error: "недоступна",
  empty: "пока пусто",
};

function ShelfNotice({ mode, message, onRetry }: ShelfNoticeProps) {
  const hint =
    mode === "anonymous"
      ? "Колода открывается после входа. Популярные аниме и свежие обновления — ниже, для всех."
      : mode === "loading"
        ? "Проверяем билет и собираем полку."
        : mode === "error"
          ? "Не удалось загрузить личную витрину."
          : "На полке пока нет тайтлов.";

  return (
    <section className={styles.shelf} id="shelf" aria-labelledby="shelf-title">
      <SectionLabel
        variant="home"
        number="01"
        label="Полка"
        meta={NOTICE_META[mode]}
      />

      <div className={styles.shelfHead}>
        <h2 className={styles.shelfTitle} id="shelf-title">
          Витрина <span>впечатлений</span>
        </h2>
        <p className={styles.shelfHint}>{hint}</p>
      </div>

      <div className={styles.shelfGate}>
        {mode === "anonymous" ? (
          <>
            <div className={styles.shelfGateCopy}>
              <p className={styles.shelfGateKicker}>Личная колода</p>
              <p className={styles.shelfGateTitle}>
                Колода доступна после входа
              </p>
              <p className={styles.shelfGateText}>
                Войдите, чтобы открыть витрину в том же порядке. Для гостей
                остаются популярные аниме и недавние обновления ниже.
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
              <p className={styles.shelfGateKicker}>Личная колода</p>
              <p className={styles.shelfGateTitle}>
                {message ?? "Не удалось загрузить витрину"}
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
              <p className={styles.shelfGateKicker}>Личная колода</p>
              <p className={styles.shelfGateTitle}>Полка пока пуста</p>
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

export function HomeShelf() {
  const viewer = useViewer();
  const [titles, setTitles] = useState<TitleSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (viewer === undefined) return;

    if (viewer === null) {
      setTitles(null);
      setError(null);
      return;
    }

    let active = true;
    setTitles(null);
    setError(null);

    fetchShelfTitles()
      .then((items) => {
        if (active) setTitles(items);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Не удалось загрузить личную витрину",
        );
      });

    return () => {
      active = false;
    };
  }, [viewer, attempt]);

  if (viewer === null) {
    return <ShelfNotice mode="anonymous" />;
  }

  if (viewer === undefined) {
    return <ShelfNotice mode="loading" />;
  }

  if (error) {
    return (
      <ShelfNotice
        mode="error"
        message={error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  if (!titles) {
    return <ShelfNotice mode="loading" />;
  }

  if (titles.length === 0) {
    return <ShelfNotice mode="empty" />;
  }

  const exhibitCount = titles.filter((title) =>
    isExhibitReady(title.exhibitStatus),
  ).length;

  return <TitleShelf titles={titles} exhibitCount={exhibitCount} />;
}
