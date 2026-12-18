import type { TitleSummary as Title } from "@/lib/api-types";
import { CoverImage } from "./covers/CoverImage";
import { DefaultCover } from "./covers/DefaultCover";

/** Обложка тайтла: изображение или стандартный fallback. */
export function CoverArt({ title }: { title: Title }) {
  if (title.coverImageUrl) {
    return <CoverImage title={title} />;
  }

  return <DefaultCover title={title} />;
}
