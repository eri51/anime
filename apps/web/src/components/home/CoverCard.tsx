import Link from "next/link";

import { CoverArt } from "@/components/media/CoverArt";
import type { TitleSummary as Title } from "@/lib/api-types";
import styles from "./CoverCard.module.scss";

type CoverCardProps = {
  title: Title;
  active: boolean;
};

export function CoverCard({ title, active }: CoverCardProps) {
  return (
    <Link
      href={`/title/${title.slug}`}
      className={styles.card}
      data-active={active || undefined}
      data-deck-drag
      draggable={false}
      aria-label={`Открыть страницу «${title.title}»`}
    >
      <div className={styles.art}>
        <CoverArt title={title} />
      </div>
    </Link>
  );
}
