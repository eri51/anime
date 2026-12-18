import Link from "next/link";

import { AuthMenu } from "@/components/auth/AuthMenu";
import { RatingAxes } from "@/components/kit/RatingAxes";
import { CoverArt } from "@/components/media/CoverArt";
import { TitlePersonalPanel } from "@/components/me/TitlePersonalPanel";
import type { TitleDetail } from "@/lib/api-types";
import {
  CATALOG_AGE_RATING_LABELS,
  CATALOG_AIRING_STATUS_LABELS,
  CATALOG_SEASON_LABELS,
  CATALOG_SOURCE_LABELS,
} from "@/lib/catalog-query";
import {
  formatDate,
  formatScore,
  formatTitleFormat,
  isExhibitReady,
  padNumber,
  pluralizeRu,
} from "@/lib/format";
import { splitParagraphs } from "@/lib/text";
import { TitleAdminEditLink } from "./TitleAdminEditLink";
import styles from "./TitlePageView.module.scss";

type TitlePageViewProps = {
  title: TitleDetail;
};

export function TitlePageView({ title }: TitlePageViewProps) {
  const ready = isExhibitReady(title.exhibitStatus);
  const review = title.editorialReview;
  const seasonLabel = title.season
    ? `${CATALOG_SEASON_LABELS[title.season]} ${title.year}`
    : String(title.year);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="EDELWEISS — на главную">
          <span className={styles.brandMark} aria-hidden="true" />
          <span>EDELWEISS</span>
        </Link>

        <p className={styles.headerCenter}>Титул / Том I</p>

        <div className={styles.headerActions}>
          <AuthMenu />
          <Link href="/catalog" className={styles.headerBack}>
            <span aria-hidden="true">←</span>
            В каталог
          </Link>
        </div>
      </header>

      <article>
        <section className={styles.hero} aria-labelledby="title-page-heading">
          <div className={styles.heroInner}>
            <div className={styles.coverWrap}>
              <div className={styles.cover}>
                <CoverArt title={title} />
              </div>
              <p className={styles.coverMeta}>
                № {padNumber(title.order)} · {formatTitleFormat(title.format)}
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
                  aria-label={`Оценка редакции ${formatScore(review.score)} из 10`}
                >
                  <span className={styles.scoreValue}>
                    {formatScore(review.score)}
                  </span>
                  <span className={styles.scoreDenom}>/ 10</span>
                  <span className={styles.scoreLabel}>оценка редакции</span>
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
                  <dt>Эпизоды</dt>
                  <dd>{title.episodes}</dd>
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
                  <dd>{title.studios.join(", ") || "—"}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Популярность</dt>
                  <dd>{title.popularity}</dd>
                </div>
              </dl>

              <div className={styles.taxonomy}>
                {title.genres.length > 0 ? (
                  <div className={styles.taxGroup}>
                    <p className={styles.taxLabel}>Жанры</p>
                    <ul className={styles.chips} aria-label="Жанры">
                      {title.genres.map((genre) => (
                        <li key={genre}>{genre}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {title.tags.length > 0 ? (
                  <div className={styles.taxGroup}>
                    <p className={styles.taxLabel}>Теги</p>
                    <ul className={styles.chips} aria-label="Теги">
                      {title.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.verdict} aria-labelledby="verdict-heading">
          <div className={styles.sectionInner}>
            <p className={styles.sectionKicker}>Вердикт редакции</p>
            <div className={styles.verdictGrid}>
              <div className={styles.verdictCopy}>
                <h2 className={styles.verdictTitle} id="verdict-heading">
                  {review.headline}
                </h2>
                {splitParagraphs(review.note).map((paragraph) => (
                  <p className={styles.verdictText} key={paragraph}>
                    {paragraph}
                  </p>
                ))}
                <p className={styles.verdictDate}>
                  Завершено {formatDate(review.finishedAt)}
                </p>
              </div>
              <div className={styles.axesWrap}>
                <RatingAxes axes={review.axes} tone="terminal" />
              </div>
            </div>
          </div>
        </section>

        <TitlePersonalPanel title={title} />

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
                      <h3 className={styles.characterName}>{character.name}</h3>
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
