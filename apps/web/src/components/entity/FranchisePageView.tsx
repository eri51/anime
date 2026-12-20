import type { FranchiseDetail } from "@/lib/api-types";
import { formatMediaKind } from "@/lib/entities";
import { pluralizeRu } from "@/lib/format";

import { EntityPageView } from "./EntityPageView";

export function FranchisePageView({
  franchise,
}: {
  franchise: FranchiseDetail;
}) {
  const orderedParts = [...franchise.parts].sort(
    (a, b) => a.position - b.position,
  );

  return (
    <EntityPageView
      headerCenter="Франшиза / Том I"
      kicker="Франшиза"
      title={franchise.title}
      original={franchise.original}
      bio={franchise.description}
      imageUrl={franchise.coverImageUrl}
      facts={[
        {
          label: "Частей",
          value: `${franchise.partsCount} ${pluralizeRu(
            franchise.partsCount,
            "часть",
            "части",
            "частей",
          )}`,
        },
      ]}
      sections={[
        {
          id: "franchise-parts",
          kicker: "Состав",
          title: "Части франшизы",
          items: orderedParts.map((part) => ({
            id: part.titleId,
            href: `/title/${part.titleSlug}`,
            title: part.title,
            original: part.original,
            badge: part.partLabel,
            meta: `${formatMediaKind(part.kind)} · ${part.year}`,
            coverImageUrl: part.coverImageUrl,
          })),
          empty: "В франшизе пока нет опубликованных частей",
        },
      ]}
    />
  );
}
