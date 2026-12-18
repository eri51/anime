import type { TitleSummary as Title } from "@/lib/api-types";
import { AotCover } from "./covers/AotCover";
import { BebopCover } from "./covers/BebopCover";
import { EvaCover } from "./covers/EvaCover";
import { FrierenCover } from "./covers/FrierenCover";
import { MonsterCover } from "./covers/MonsterCover";
import { SteinsCover } from "./covers/SteinsCover";

/** Обложка конкретного тайтла: выбор авторского постера по мотиву. */
export function CoverArt({ title }: { title: Title }) {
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
    default:
      return null;
  }
}
