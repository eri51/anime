import Link from "next/link";

import { UserAvatar } from "@/components/auth/UserAvatar";
import { CollectionCard } from "@/components/me/CollectionCard";
import collectionStyles from "@/components/me/CollectionView.module.scss";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { PublicProfileCollection } from "@/lib/api-types";
import { formatScore, pluralizeRu } from "@/lib/format";
import { LIBRARY_STATUSES, libraryStatusGroupLabel } from "@/lib/library";
import styles from "./PublicCollectionView.module.scss";

type PublicCollectionViewProps = {
  collection: PublicProfileCollection;
};

export function PublicCollectionView({
  collection,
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
          LIBRARY_STATUSES.map((status) => {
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

                <ul className={collectionStyles.grid}>
                  {groupItems.map((entry) => (
                    <li key={entry.id}>
                      <CollectionCard entry={entry} ratingLabel="Оценка" />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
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
