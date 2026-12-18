import Link from "next/link";

import { SectionLabel } from "@/components/kit/SectionLabel";
import { CoverArt } from "@/components/media/CoverArt";
import type { TitleSummary } from "@/lib/api-types";
import {
  formatDate,
  formatScore,
  formatTitleFormat,
  padNumber,
} from "@/lib/format";
import styles from "./HomeView.module.scss";

type HomeCatalogVariant = "popular" | "updated";

type HomeCatalogSectionProps = {
  variant: HomeCatalogVariant;
  number: string;
  titles: TitleSummary[];
};

const COPY: Record<
  HomeCatalogVariant,
  {
    label: string;
    meta: string;
    lead: string;
    accent: string;
    moreHref: string;
  }
> = {
  popular: {
    label: "Популярное",
    meta: "по популярности",
    lead: "Популярные",
    accent: "аниме",
    moreHref: "/catalog?sort=popularity",
  },
  updated: {
    label: "Обновления",
    meta: "по дате обновления",
    lead: "Недавно",
    accent: "обновлённые",
    moreHref: "/catalog?sort=updated",
  },
};

export function HomeCatalogSection({
  variant,
  number,
  titles,
}: HomeCatalogSectionProps) {
  if (titles.length === 0) return null;

  const copy = COPY[variant];
  const titleId = `home-${variant}-title`;

  return (
    <section
      className={styles.catalogSection}
      aria-labelledby={titleId}
    >
      <SectionLabel
        variant="home"
        number={number}
        label={copy.label}
        meta={copy.meta}
      />

      <div className={styles.catalogHead}>
        <h2 className={styles.catalogTitle} id={titleId}>
          {copy.lead} <span>{copy.accent}</span>
        </h2>
        <Link href={copy.moreHref} className={styles.catalogMore}>
          Весь каталог <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <ul
        className={styles.catalogGrid}
        aria-label={variant === "popular" ? "Популярные аниме" : "Недавно обновлённые"}
      >
        {titles.map((title, index) => (
          <li key={title.slug}>
            <Link
              href={`/title/${title.slug}`}
              className={styles.catalogCard}
              aria-label={`Открыть страницу «${title.title}»`}
            >
              <div className={styles.catalogCover}>
                <CoverArt title={title} />
              </div>

              <div className={styles.catalogCardMeta}>
                <span>
                  {variant === "popular"
                    ? `#${padNumber(index + 1)}`
                    : formatDate(title.catalogUpdatedAt)}
                </span>
                <span>
                  {title.readerRating.average !== null
                    ? `${formatScore(title.readerRating.average)} / 10`
                    : "нет оценок"}
                </span>
              </div>

              <h3 className={styles.catalogCardTitle}>{title.title}</h3>
              <p className={styles.catalogCardOriginal}>{title.original}</p>
              <p className={styles.catalogCardFoot}>
                {variant === "popular"
                  ? `популярность ${title.popularity}`
                  : `${formatTitleFormat(title.format)} · ${title.year}`}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
