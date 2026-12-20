import Link from "next/link";

import { CoverArt } from "@/components/media/CoverArt";
import { TitlePersonalPanel } from "@/components/me/TitlePersonalPanel";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { TitleDetail } from "@/lib/api-types";
import {
  CATALOG_AGE_RATING_LABELS,
  CATALOG_AIRING_STATUS_LABELS,
  CATALOG_SEASON_LABELS,
  CATALOG_SOURCE_LABELS,
} from "@/lib/catalog-query";
import {
  formatAuthorRole,
  formatMediaKind,
  groupFranchiseParts,
} from "@/lib/entities";
import { formatTitleEpisodes } from "@/lib/episodes";
import {
  formatDate,
  formatScore,
  formatTitleFormat,
  isExhibitReady,
  pluralizeRu,
} from "@/lib/format";
import { formatRatingsCount } from "@/lib/rating-metrics";
import { TitleAdminEditLink } from "./TitleAdminEditLink";
import styles from "./TitlePageView.module.scss";

type TitlePageViewProps = {
  title: TitleDetail;
};

export function TitlePageView({ title }: TitlePageViewProps) {
  const ready = isExhibitReady(title.exhibitStatus);
  const readerRating = title.readerRating;
  const hasReaderRating =
    readerRating.count > 0 && readerRating.average !== null;
  const seasonLabel = title.season
    ? `${CATALOG_SEASON_LABELS[title.season]} ${title.year}`
    : String(title.year);
  const authorGroups = title.authors.reduce<
    Array<{ slug: string; name: string; roles: string[] }>
  >((groups, author) => {
    const group = groups.find((item) => item.slug === author.slug);
    const role = formatAuthorRole(author.role);

    if (group) {
      if (!group.roles.includes(role)) group.roles.push(role);
    } else {
      groups.push({ slug: author.slug, name: author.name, roles: [role] });
    }

    return groups;
  }, []);

  return (
    <main className={styles.page}>
      <SiteHeader center="Титул / Том I" />

      <article>
        <section className={styles.hero} aria-labelledby="title-page-heading">
          <div className={styles.heroInner}>
            <div className={styles.coverWrap}>
              <div className={styles.cover}>
                <CoverArt title={title} />
              </div>
              <p className={styles.coverMeta}>
                {formatTitleFormat(title.format)}
              </p>
            </div>

            <div className={styles.heroMain}>
              <div className={styles.heroTop}>
                <p className={styles.kicker}>Титул / Том I</p>
                <p className={styles.updated}>
                  обновлено {formatDate(title.catalogUpdatedAt)}
                </p>
              </div>

              <h1 className={styles.title} id="title-page-heading">
                {title.title}
              </h1>
              <p className={styles.original}>{title.original}</p>
              {title.romaji && title.romaji !== title.original ? (
                <p className={styles.romaji}>{title.romaji}</p>
              ) : null}

              <p className={styles.logline}>{title.logline}</p>

              <div className={styles.heroRow}>
                <div
                  className={styles.scoreBlock}
                  aria-label={
                    hasReaderRating
                      ? `Оценка читателей ${formatScore(readerRating.average!)} из 10`
                      : "Оценок читателей пока нет"
                  }
                >
                  <span className={styles.scoreValue}>
                    {hasReaderRating
                      ? formatScore(readerRating.average!)
                      : "—"}
                  </span>
                  {hasReaderRating ? (
                    <span className={styles.scoreDenom}>/ 10</span>
                  ) : null}
                  <span className={styles.scoreLabel}>
                    {hasReaderRating
                      ? `оценка читателей · ${formatRatingsCount(readerRating.count)}`
                      : "оценок читателей пока нет"}
                  </span>
                </div>

                <div className={styles.heroActions}>
                  {ready ? (
                    <Link
                      href={`/exhibit/${title.slug}`}
                      className={styles.exhibitLink}
                    >
                      Открыть экспонат
                      <span aria-hidden="true">↗</span>
                    </Link>
                  ) : (
                    <span className={styles.exhibitSoon}>Экспонат в работе</span>
                  )}
                  <TitleAdminEditLink titleId={title.id} />
                </div>
              </div>

              <dl className={styles.facts}>
                <div className={styles.fact}>
                  <dt>Формат</dt>
                  <dd>{formatTitleFormat(title.format)}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Сезон</dt>
                  <dd>{seasonLabel}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>{title.kind === "MANGA" ? "Главы" : "Эпизоды"}</dt>
                  <dd>{formatTitleEpisodes(title)}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Статус</dt>
                  <dd>{CATALOG_AIRING_STATUS_LABELS[title.airingStatus]}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Возраст</dt>
                  <dd>{CATALOG_AGE_RATING_LABELS[title.ageRating]}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Первоисточник</dt>
                  <dd>{CATALOG_SOURCE_LABELS[title.source]}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Студии</dt>
                  <dd>
                    {title.studios.length > 0
                      ? title.studios.map((studio, index) => (
                          <span key={studio}>
                            {index > 0 ? ", " : null}
                            <Link
                              href={`/catalog?studio=${encodeURIComponent(studio)}`}
                            >
                              {studio}
                            </Link>
                          </span>
                        ))
                      : "—"}
                  </dd>
                </div>
                {title.authors.length > 0 ? (
                  <div className={styles.fact}>
                    <dt>Авторы</dt>
                    <dd>
                      {authorGroups.map((author, index) => (
                        <span key={author.slug}>
                          {index > 0 ? ", " : null}
                          <Link href={`/author/${author.slug}`}>
                            {author.name}
                          </Link>
                          {" — "}
                          {author.roles.join(", ")}
                        </span>
                      ))}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className={styles.taxonomy}>
                {title.genres.length > 0 ? (
                  <div className={styles.taxGroup}>
                    <p className={styles.taxLabel}>Жанры</p>
                    <ul className={styles.chips} aria-label="Жанры">
                      {title.genres.map((genre) => (
                        <li key={genre}>
                          <Link
                            href={`/catalog?genre=${encodeURIComponent(genre)}`}
                          >
                            {genre}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {title.tags.length > 0 ? (
                  <div className={styles.taxGroup}>
                    <p className={styles.taxLabel}>Теги</p>
                    <ul className={styles.chips} aria-label="Теги">
                      {title.tags.map((tag) => (
                        <li key={tag}>
                          <Link
                            href={`/catalog?tag=${encodeURIComponent(tag)}`}
                          >
                            {tag}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <TitlePersonalPanel title={title} />

        {title.franchises.length > 0 ? (
          <section
            className={styles.franchises}
            aria-labelledby="franchises-heading"
          >
            <div className={styles.sectionInner}>
              <div className={styles.charactersHead}>
                <div>
                  <p className={styles.sectionKicker}>Франшиза</p>
                  <h2 className={styles.charactersTitle} id="franchises-heading">
                    Сезоны и <span>части</span>
                  </h2>
                </div>
              </div>

              <div className={styles.franchiseList}>
                {title.franchises.map((franchise) => (
                  <div className={styles.franchiseCard} key={franchise.id}>
                    <div className={styles.franchiseHead}>
                      <p className={styles.franchiseKicker}>
                        {franchise.partLabel ?? "Франшиза"}
                      </p>
                      <Link
                        href={`/franchise/${franchise.slug}`}
                        className={styles.franchiseTitle}
                      >
                        {franchise.title}
                        <span aria-hidden="true"> ↗</span>
                      </Link>
                      <p className={styles.franchiseOriginal}>
                        {franchise.original}
                      </p>
                    </div>

                    <div className={styles.franchiseGroups}>
                      {groupFranchiseParts(franchise.parts).map((group) => (
                        <div
                          className={styles.franchiseGroup}
                          key={group.kind}
                        >
                          <p className={styles.franchiseGroupLabel}>
                            {group.label}
                          </p>
                          <ol className={styles.franchiseParts}>
                            {group.items.map((part) => {
                              const current = part.id === title.id;
                              return (
                                <li key={part.id}>
                                  <Link
                                    href={`/title/${part.slug}`}
                                    className={styles.franchisePart}
                                    aria-current={current ? "page" : undefined}
                                  >
                                    <span className={styles.franchisePartLabel}>
                                      {part.partLabel ??
                                        formatMediaKind(part.kind)}
                                    </span>
                                    <span className={styles.franchisePartName}>
                                      {part.title}
                                    </span>
                                    <span className={styles.franchisePartMeta}>
                                      {formatMediaKind(part.kind)} · {part.year}
                                    </span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {title.characters.length > 0 ? (
          <section
            className={styles.characters}
            aria-labelledby="characters-heading"
          >
            <div className={styles.sectionInner}>
              <div className={styles.charactersHead}>
                <div>
                  <p className={styles.sectionKicker}>Персонажи</p>
                  <h2 className={styles.charactersTitle} id="characters-heading">
                    Кто здесь <span>важен</span>
                  </h2>
                </div>
                <p className={styles.charactersMeta}>
                  {title.characters.length}{" "}
                  {pluralizeRu(title.characters.length, "герой", "героя", "героев")}
                </p>
              </div>

              <ul className={styles.characterGrid}>
                {title.characters.map((character) => (
                  <li className={styles.characterCard} key={character.id}>
                    <span
                      className={styles.characterAccent}
                      style={{ backgroundColor: character.accent }}
                      aria-hidden="true"
                    />
                    {character.imageUrl ? (
                      <div className={styles.characterImage}>
                        <img
                          src={character.imageUrl}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    ) : null}
                    <div className={styles.characterBody}>
                      <p className={styles.characterRole}>{character.role}</p>
                      <h3 className={styles.characterName}>
                        <Link href={`/character/${character.id}`}>
                          {character.name}
                        </Link>
                      </h3>
                      <p className={styles.characterOriginal}>
                        {character.originalName}
                      </p>
                      <p className={styles.characterSpec}>{character.spec}</p>
                      <p className={styles.characterQuote}>{character.quote}</p>
                      <p className={styles.characterNote}>{character.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <Link href="/catalog" className={styles.footerLink}>
              <span aria-hidden="true">←</span> В каталог
            </Link>
            <p className={styles.footerBrand}>
              EDELWEISS <span>Том I</span>
            </p>
            <Link href="/" className={styles.footerLink}>
              На главную <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}
