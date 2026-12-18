import type { TitleSummary as Title } from "@/lib/api-types";
import { AotCover } from "./covers/AotCover";
import { BebopCover } from "./covers/BebopCover";
import { CoverImage } from "./covers/CoverImage";
import { DefaultCover } from "./covers/DefaultCover";
import { EvaCover } from "./covers/EvaCover";
import { FrierenCover } from "./covers/FrierenCover";
import { MonsterCover } from "./covers/MonsterCover";
import { SteinsCover } from "./covers/SteinsCover";

/** Обложка тайтла: изображение, авторский постер или стандартный fallback. */
export function CoverArt({ title }: { title: Title }) {
  if (title.coverImageUrl) {
    return <CoverImage title={title} />;
  }

  switch (title.coverMotif) {
    case "EVA":
      return <EvaCover title={title} />;
    case "FRIEREN":
      return <FrierenCover title={title} />;
    case "STEINS":
      return <SteinsCover title={title} />;
    case "AOT":
      return <AotCover title={title} />;
    case "BEBOP":
      return <BebopCover title={title} />;
    case "MONSTER":
      return <MonsterCover title={title} />;
    case "DEFAULT":
    default:
      return <DefaultCover title={title} />;
  }
}
