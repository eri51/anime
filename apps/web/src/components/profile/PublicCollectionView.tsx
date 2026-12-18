import Link from "next/link";

import { UserAvatar } from "@/components/auth/UserAvatar";
import { CollectionCard } from "@/components/me/CollectionCard";
import collectionStyles from "@/components/me/CollectionView.module.scss";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { PublicProfileCollection } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import {
  DISPLAY_MODES,
  DISPLAY_MODE_LABELS,
  type DisplayMode,
} from "@/lib/display-mode";
import { formatScore, pluralizeRu } from "@/lib/format";
import { LIBRARY_STATUSES, libraryStatusGroupLabel } from "@/lib/library";
import styles from "./PublicCollectionView.module.scss";

type PublicCollectionViewProps = {
  collection: PublicProfileCollection;
  view: DisplayMode;
};

function viewHref(username: string, view: DisplayMode): string {
  const params = new URLSearchParams();
  if (view !== "cards") params.set("view", view);
  const query = params.toString();
  return `/profile/${encodeURIComponent(username)}/collection${query ? `?${query}` : ""}`;
}

export function PublicCollectionView({
  collection,
  view,
}: PublicCollectionViewProps) {
  const { profile, items } = collection;
  const ratedLabel = `${profile.stats.rated} ${pluralizeRu(
    profile.stats.rated,
    "оценка",
    "оценки",
    "оценок",
  )}`;

  return (
    <main className={styles.page}>
      <SiteHeader center="Коллекция / Том I" />

      <section className={styles.hero} aria-labelledby="public-collection-title">
        <div className={styles.heroInner}>
          <UserAvatar
            displayName={profile.displayName}
            avatarUrl={profile.avatarUrl}
            size="lg"
            alt={`Аватар ${profile.displayName}`}
          />

          <div className={styles.identity}>
            <Link
              href={`/profile/${profile.username}`}
              className={styles.back}
            >
              <span aria-hidden="true">←</span> Профиль
            </Link>
            <p className={styles.kicker}>Публичная коллекция</p>
            <h1 className={styles.name} id="public-collection-title">
              {profile.displayName}
            </h1>
            <p className={styles.username}>@{profile.username}</p>
            <p className={styles.summary}>
              {profile.stats.total}{" "}
              {pluralizeRu(
                profile.stats.total,
                "тайтл",
                "тайтла",
                "тайтлов",
              )}{" "}
              · {ratedLabel}
              {profile.stats.averageRating !== null
                ? ` · средняя ${formatScore(profile.stats.averageRating)}`
                : ""}
            </p>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        {items.length === 0 ? (
          <section className={styles.empty} aria-label="Пустая коллекция">
            <p className={styles.emptyKicker}>Пока пусто</p>
            <h2 className={styles.emptyTitle}>В коллекции нет тайтлов</h2>
            <p className={styles.emptyText}>
              Когда читатель добавит аниме в список, они появятся здесь.
            </p>
            <Link
              href={`/profile/${profile.username}`}
              className={styles.emptyLink}
            >
              Вернуться в профиль <span aria-hidden="true">↗</span>
            </Link>
          </section>
        ) : (
          <>
            <div className={collectionStyles.controls}>
              <div className={collectionStyles.controlGroup}>
                <span className={collectionStyles.controlLabel}>Вид</span>
                <nav
                  className={collectionStyles.segmented}
                  aria-label="Вид публичной коллекции"
                >
                  {DISPLAY_MODES.map((mode) => (
                    <Link
                      key={mode}
                      href={viewHref(profile.username, mode)}
                      className={cx(
                        collectionStyles.segment,
                        view === mode && collectionStyles.segmentActive,
                      )}
                      aria-current={view === mode ? "true" : undefined}
                    >
                      {DISPLAY_MODE_LABELS[mode]}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>

            {LIBRARY_STATUSES.map((status) => {
              const groupItems = items.filter(
                (entry) => entry.status === status,
              );
              if (groupItems.length === 0) return null;

              const headingId = `public-collection-${status.toLowerCase()}`;

              return (
                <section
                  key={status}
                  className={collectionStyles.group}
                  aria-labelledby={headingId}
                >
                  <div className={collectionStyles.groupHead}>
                    <h2
                      className={collectionStyles.groupTitle}
                      id={headingId}
                    >
                      {libraryStatusGroupLabel(status)}
                    </h2>
                    <span className={collectionStyles.groupCount}>
                      {groupItems.length}
                    </span>
                    <span
                      className={collectionStyles.groupRule}
                      aria-hidden="true"
                    />
                  </div>

                  <ul
                    className={cx(
                      collectionStyles.grid,
                      view === "compact" && collectionStyles.gridCompact,
                      view === "list" && collectionStyles.gridList,
                      view === "compact-list" &&
                        collectionStyles.gridCompactList,
                    )}
                  >
                    {groupItems.map((entry) => (
                      <li key={entry.id}>
                        <CollectionCard
                          entry={entry}
                          ratingLabel="Оценка"
                          variant={view}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </div>

      <footer className={styles.footer}>
        <span>
          EDELWEISS <span>Коллекция</span>
        </span>
        <span>Публичная подборка читателя</span>
      </footer>
    </main>
  );
}
