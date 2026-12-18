import Link from "next/link";

import { UserAvatar } from "@/components/auth/UserAvatar";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { PublicProfile } from "@/lib/api-types";
import { ProfileStats } from "./ProfileStats";
import styles from "./PublicProfileView.module.scss";

type PublicProfileViewProps = {
  profile: PublicProfile;
};

function formatJoinedAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function PublicProfileView({ profile }: PublicProfileViewProps) {
  return (
    <main className={styles.page}>
      <SiteHeader center="Профиль / Том I" />

      <section className={styles.hero} aria-labelledby="profile-title">
        <div className={styles.heroInner}>
          <UserAvatar
            displayName={profile.displayName}
            avatarUrl={profile.avatarUrl}
            size="xl"
            alt={`Аватар ${profile.displayName}`}
          />

          <div className={styles.identity}>
            <p className={styles.kicker}>Публичный профиль</p>
            <h1 className={styles.name} id="profile-title">
              {profile.displayName}
            </h1>
            <p className={styles.username}>@{profile.username}</p>

            {profile.bio ? (
              <p className={styles.bio}>{profile.bio}</p>
            ) : (
              <p className={styles.bioMuted}>
                Пользователь пока ничего о себе не рассказал.
              </p>
            )}

            <p className={styles.meta}>
              В EDELWEISS с {formatJoinedAt(profile.createdAt)}
            </p>
          </div>
        </div>
      </section>

      <section
        className={styles.content}
        aria-labelledby="profile-collection-title"
      >
        <div className={styles.collectionHead}>
          <div>
            <p className={styles.collectionKicker}>Коллекция</p>
            <h2
              className={styles.collectionTitle}
              id="profile-collection-title"
            >
              Список аниме
            </h2>
          </div>
          <Link
            href={`/profile/${profile.username}/collection`}
            className={styles.collectionLink}
          >
            Открыть коллекцию <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <ProfileStats stats={profile.stats} />

        <p className={styles.collectionNote}>
          Коллекция видна другим читателям, пока профиль публичный. Подборки и
          рецензии появятся позже.
        </p>
      </section>

      <footer className={styles.footer}>
        <span>
          EDELWEISS <span>Профиль</span>
        </span>
        <span>Публичная карточка читателя</span>
      </footer>
    </main>
  );
}
