import { UserAvatar } from "@/components/auth/UserAvatar";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { PublicProfile } from "@/lib/api-types";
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

      <section className={styles.content} aria-labelledby="profile-materials-title">
        <div className={styles.materials}>
          <div>
            <p className={styles.materialsKicker}>Витрина</p>
            <h2 className={styles.materialsTitle} id="profile-materials-title">
              Публичные материалы
            </h2>
          </div>
          <p className={styles.materialsNote}>
            Пока в профиле только визитная карточка. Подборки и рецензии
            появятся здесь позже.
          </p>
        </div>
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
