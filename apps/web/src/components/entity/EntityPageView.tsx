import Link from "next/link";

import { SiteHeader } from "@/components/site/SiteHeader";
import styles from "./EntityPageView.module.scss";

export type EntityPageItem = {
  id: string;
  href: string;
  title: string;
  original?: string | null;
  badge?: string | null;
  meta?: string | null;
  coverImageUrl?: string | null;
};

export type EntityPageSection = {
  id: string;
  kicker: string;
  title: string;
  items: EntityPageItem[];
  empty?: string;
};

export type EntityPageFact = {
  label: string;
  value: string;
};

type EntityPageViewProps = {
  headerCenter: string;
  kicker: string;
  title: string;
  original: string;
  bio?: string | null;
  imageUrl?: string | null;
  facts?: EntityPageFact[];
  sections: EntityPageSection[];
};

export function EntityPageView({
  headerCenter,
  kicker,
  title,
  original,
  bio,
  imageUrl,
  facts = [],
  sections,
}: EntityPageViewProps) {
  const monogram = title.trim().charAt(0).toUpperCase() || "E";

  return (
    <main className={styles.page}>
      <SiteHeader center={headerCenter} />

      <article>
        <section className={styles.hero} aria-labelledby="entity-page-heading">
          <div className={styles.heroInner}>
            <div className={styles.portrait}>
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <span className={styles.monogram} aria-hidden="true">
                  {monogram}
                </span>
              )}
            </div>

            <div className={styles.heroMain}>
              <p className={styles.kicker}>{kicker}</p>
              <h1 className={styles.title} id="entity-page-heading">
                {title}
              </h1>
              <p className={styles.original}>{original}</p>
              {bio ? <p className={styles.bio}>{bio}</p> : null}

              {facts.length > 0 ? (
                <dl className={styles.facts}>
                  {facts.map((fact) => (
                    <div className={styles.fact} key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        </section>

        {sections.map((section) => (
          <section
            className={styles.section}
            aria-labelledby={`${section.id}-heading`}
            key={section.id}
          >
            <div className={styles.sectionInner}>
              <div className={styles.sectionHead}>
                <p className={styles.sectionKicker}>{section.kicker}</p>
                <h2 className={styles.sectionTitle} id={`${section.id}-heading`}>
                  {section.title}
                </h2>
              </div>

              {section.items.length > 0 ? (
                <ul className={styles.items}>
                  {section.items.map((item) => (
                    <li key={item.id}>
                      <Link href={item.href} className={styles.item}>
                        {item.coverImageUrl ? (
                          <span className={styles.thumb}>
                            <img
                              src={item.coverImageUrl}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                            />
                          </span>
                        ) : null}
                        <span className={styles.itemBody}>
                          <span className={styles.itemTop}>
                            {item.badge ? (
                              <span className={styles.itemBadge}>{item.badge}</span>
                            ) : null}
                            {item.meta ? (
                              <span className={styles.itemMeta}>{item.meta}</span>
                            ) : null}
                          </span>
                          <span className={styles.itemTitle}>{item.title}</span>
                          {item.original ? (
                            <span className={styles.itemOriginal}>
                              {item.original}
                            </span>
                          ) : null}
                        </span>
                        <span className={styles.itemArrow} aria-hidden="true">
                          ↗
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>{section.empty ?? "Пока пусто"}</p>
              )}
            </div>
          </section>
        ))}
      </article>
    </main>
  );
}
