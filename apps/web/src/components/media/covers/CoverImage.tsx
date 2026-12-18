import styles from "../CoverArt.module.scss";
import type { CoverProps } from "./types";

/** Обложка-изображение, если для тайтла задан URL. */
export function CoverImage({ title }: CoverProps) {
  if (!title.coverImageUrl) return null;

  return (
    <div className={styles.imageCover} data-cover="image">
      <img
        src={title.coverImageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
