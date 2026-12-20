import type { CharacterDetail } from "@/lib/api-types";
import { formatMediaKind } from "@/lib/entities";
import { pluralizeRu } from "@/lib/format";

import { EntityPageView, type EntityPageSection } from "./EntityPageView";

export function CharacterPageView({
  character,
}: {
  character: CharacterDetail;
}) {
  const toSection = (
    kind: "ANIME" | "MANGA",
    id: string,
    kicker: string,
    title: string,
  ): EntityPageSection => ({
    id,
    kicker,
    title,
    items: character.appearances
      .filter((appearance) => appearance.kind === kind)
      .map((appearance) => ({
        id: appearance.titleId,
        href: `/title/${appearance.titleSlug}`,
        title: appearance.title,
        original: appearance.original,
        badge: appearance.role,
        meta: `${formatMediaKind(appearance.kind)} · ${appearance.year}`,
        coverImageUrl: appearance.coverImageUrl,
      })),
    empty: "Появлений этого типа пока нет",
  });

  const sections = [
    toSection("ANIME", "character-anime", "Фильмография", "Аниме"),
    toSection("MANGA", "character-manga", "Появления", "Манга"),
  ].filter((section) => section.items.length > 0);

  return (
    <EntityPageView
      headerCenter="Персонаж / Том I"
      kicker="Персонаж"
      title={character.name}
      original={character.originalName}
      bio={character.bio}
      imageUrl={character.imageUrl}
      facts={[
        {
          label: "Появлений",
          value: `${character.appearancesCount} ${pluralizeRu(
            character.appearancesCount,
            "появление",
            "появления",
            "появлений",
          )}`,
        },
      ]}
      sections={
        sections.length > 0
          ? sections
          : [
              {
                id: "character-empty",
                kicker: "Появления",
                title: "Пока нет",
                items: [],
                empty: "Персонаж пока не добавлен ни в один опубликованный тайтл",
              },
            ]
      }
    />
  );
}
