"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import type {
  TitleDetail,
  TitleRatingsSummary,
  UpsertLibraryInput,
  UpsertRatingInput,
} from "@/lib/api-types";
import {
  fetchPersonalTitleState,
  fetchTitleRatings,
  removeLibraryEntry,
  removeTitleRating,
  saveLibraryEntry,
  saveTitleRating,
  type TitlePersonalState,
} from "@/lib/me-client";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import { RatingEditor } from "./RatingEditor";
import { CollectionEditor } from "./CollectionEditor";
import { CommunityRating } from "./CommunityRating";
import styles from "./TitlePersonalPanel.module.scss";

type TitlePersonalPanelProps = {
  title: TitleDetail;
};

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function TitlePersonalPanel({ title }: TitlePersonalPanelProps) {
  const viewer = useViewer();
  const pathname = usePathname();
  const [community, setCommunity] = useState<TitleRatingsSummary | null>(null);
  const [communityLoading, setCommunityLoading] = useState(true);
  const [communityError, setCommunityError] = useState<string | null>(null);
  const [communityVersion, setCommunityVersion] = useState(0);

  const [personal, setPersonal] = useState<TitlePersonalState | null>(null);
  const [personalLoading, setPersonalLoading] = useState(false);
  const [personalError, setPersonalError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setCommunityLoading(true);
    setCommunityError(null);

    fetchTitleRatings(title.slug)
      .then((summary) => {
        if (active) setCommunity(summary);
      })
      .catch((error: unknown) => {
        if (active) {
          setCommunityError(
            errorMessage(error, "Не удалось загрузить оценки сообщества"),
          );
        }
      })
      .finally(() => {
        if (active) setCommunityLoading(false);
      });

    return () => {
      active = false;
    };
  }, [title.slug, communityVersion]);

  useEffect(() => {
    let active = true;

    if (viewer === undefined) {
      setPersonalLoading(true);
      setPersonalError(null);
      return () => {
        active = false;
      };
    }

    if (viewer === null) {
      setPersonal(null);
      setPersonalLoading(false);
      setPersonalError(null);
      return () => {
        active = false;
      };
    }

    setPersonalLoading(true);
    setPersonalError(null);

    fetchPersonalTitleState(title.id)
      .then((state) => {
        if (active) setPersonal(state);
      })
      .catch((error: unknown) => {
        if (active) {
          setPersonalError(
            errorMessage(error, "Не удалось загрузить личные данные"),
          );
        }
      })
      .finally(() => {
        if (active) setPersonalLoading(false);
      });

    return () => {
      active = false;
    };
  }, [title.id, viewer]);

  async function handleSaveEntry(input: UpsertLibraryInput): Promise<void> {
    const entry = await saveLibraryEntry(title.id, input);
    setPersonal((current) => ({
      entry,
      rating: current?.rating ?? null,
    }));
  }

  async function handleRemoveEntry(): Promise<void> {
    await removeLibraryEntry(title.id);
    setPersonal((current) => ({
      entry: null,
      rating: current?.rating ?? null,
    }));
  }

  async function handleSaveRating(input: UpsertRatingInput): Promise<void> {
    const rating = await saveTitleRating(title.id, input);
    setPersonal((current) => ({
      entry: current?.entry ?? null,
      rating,
    }));
    setCommunityVersion((version) => version + 1);
  }

  async function handleRemoveRating(): Promise<void> {
    await removeTitleRating(title.id);
    setPersonal((current) => ({
      entry: current?.entry ?? null,
      rating: null,
    }));
    setCommunityVersion((version) => version + 1);
  }

  const waitingForPersonal =
    viewer === undefined || (personalLoading && personal === null);
  const returnPath = pathname || `/title/${title.slug}`;

  return (
    <section
      className={styles.panel}
      id="personal-panel"
      aria-labelledby="personal-panel-title"
    >
      <div className={styles.inner}>
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>Личный билет</p>
          <span className={styles.rule} aria-hidden="true" />
          <p className={styles.meta}>коллекция и оценка</p>
        </div>

        <div className={styles.intro}>
          <h2 className={styles.title} id="personal-panel-title">
            Коллекция <span>и оценка</span>
          </h2>
          <div className={styles.introSide}>
            <p className={styles.lead}>
              Отметьте, где вы в истории, и оцените её по пяти метрикам —
              атмосфере, персонажам, сюжету, миру и финалу.
            </p>
            {viewer ? (
              <Link href="/me/collection" className={styles.collectionLink}>
                Открыть мою коллекцию <span aria-hidden="true">↗</span>
              </Link>
            ) : null}
          </div>
        </div>

        {viewer === null ? (
          <div className={styles.gate}>
            <div className={styles.gateCopy}>
              <p className={styles.blockKicker}>Личный аккаунт</p>
              <p className={styles.gateTitle}>
                Войдите, чтобы добавить тайтл в коллекцию и сохранить свою
                оценку.
              </p>
            </div>
            <div className={styles.gateActions}>
              <Link
                href={withNextPath("/login", returnPath)}
                className={styles.primaryLink}
              >
                Войти
              </Link>
              <Link
                href={withNextPath("/register", returnPath)}
                className={styles.textLink}
              >
                Регистрация
              </Link>
            </div>
          </div>
        ) : waitingForPersonal ? (
          <p className={styles.loading} role="status">
            Проверяем личный билет…
          </p>
        ) : personalError ? (
          <p className={styles.error} role="alert">
            {personalError}
          </p>
        ) : (
          <div className={styles.editors}>
            <section
              className={styles.editorBlock}
              aria-labelledby="personal-collection-title"
            >
              <div className={styles.blockHead}>
                <p className={styles.blockKicker}>Коллекция</p>
                <h3
                  className={styles.blockTitle}
                  id="personal-collection-title"
                >
                  Где вы в истории
                </h3>
              </div>
              <CollectionEditor
                title={title}
                entry={personal?.entry ?? null}
                onSave={handleSaveEntry}
                onRemove={handleRemoveEntry}
              />
            </section>

            <section
              className={styles.editorBlock}
              aria-labelledby="personal-rating-title"
            >
              <div className={styles.blockHead}>
                <p className={styles.blockKicker}>Моя оценка</p>
                <h3 className={styles.blockTitle} id="personal-rating-title">
                  Пять метрик
                </h3>
              </div>
              <RatingEditor
                rating={personal?.rating ?? null}
                onSubmit={handleSaveRating}
                onRemove={handleRemoveRating}
              />
            </section>
          </div>
        )}

        <CommunityRating
          summary={community}
          loading={communityLoading}
          error={communityError}
        />
      </div>
    </section>
  );
}
