import type { Title } from "@/content/types";
import { AotCover } from "./covers/AotCover";
import { BebopCover } from "./covers/BebopCover";
import { EvaCover } from "./covers/EvaCover";
import { FrierenCover } from "./covers/FrierenCover";
import { MonsterCover } from "./covers/MonsterCover";
import { SteinsCover } from "./covers/SteinsCover";

/** Обложка конкретного тайтла: выбор авторского постера по мотиву. */
export function CoverArt({ title }: { title: Title }) {
  switch (title.motif) {
    case "eva":
      return <EvaCover title={title} />;
    case "frieren":
      return <FrierenCover title={title} />;
    case "steins":
      return <SteinsCover title={title} />;
    case "aot":
      return <AotCover title={title} />;
    case "bebop":
      return <BebopCover title={title} />;
    case "monster":
      return <MonsterCover title={title} />;
    default:
      return null;
  }
}
