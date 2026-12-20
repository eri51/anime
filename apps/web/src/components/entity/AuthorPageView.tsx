import type { AuthorDetail } from "@/lib/api-types";
import { formatAuthorLife, formatAuthorRole, formatMediaKind } from "@/lib/entities";

import { EntityPageView, type EntityPageSection } from "./EntityPageView";

export function AuthorPageView({ author }: { author: AuthorDetail }) {
  const toSection = (
    kind: "ANIME" | "MANGA",
    id: string,
    kicker: string,
    title: string,
  ): EntityPageSection => ({
    id,
    kicker,
    title,
    items: author.works
      .filter((work) => work.kind === kind)
      .map((work) => ({
        id: work.titleId,
        href: `/title/${work.titleSlug}`,
        title: work.title,
        original: work.original,
        badge: formatAuthorRole(work.role),
        meta: `${formatMediaKind(work.kind)} · ${work.year}`,
        coverImageUrl: work.coverImageUrl,
      })),
    empty: "Работ этого типа пока нет",
  });

  const sections = [
    toSection("ANIME", "author-anime", "Фильмография", "Аниме"),
    toSection("MANGA", "author-manga", "Библиотека", "Манга"),
  ].filter((section) => section.items.length > 0);

  const life = formatAuthorLife(author.birthDate, author.deathDate);
  const facts = life
    ? [{ label: "Годы", value: life }, { label: "Работ", value: String(author.worksCount) }]
    : [{ label: "Работ", value: String(author.worksCount) }];

  return (
    <EntityPageView
      headerCenter="Автор / Том I"
      kicker="Автор"
      title={author.name}
      original={author.originalName}
      bio={author.bio}
      imageUrl={author.imageUrl}
      facts={facts}
      sections={
        sections.length > 0
          ? sections
          : [
              {
                id: "author-empty",
                kicker: "Работы",
                title: "Пока нет",
                items: [],
                empty: "У автора пока нет опубликованных работ",
              },
            ]
      }
    />
  );
}
