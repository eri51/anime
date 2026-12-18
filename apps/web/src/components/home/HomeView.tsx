import { HomeCatalogSection } from "@/components/home/HomeCatalogSection";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeHistory } from "@/components/home/HomeHistory";
import { HomeMarquee } from "@/components/home/HomeMarquee";
import type { TitleSummary as Title } from "@/lib/api-types";
import { formatScore } from "@/lib/format";
import styles from "./HomeView.module.scss";

type HomeViewProps = {
  titles: Title[];
  popularTitles: Title[];
  recentTitles: Title[];
};

export function HomeView({
  titles,
  popularTitles,
  recentTitles,
}: HomeViewProps) {
  if (titles.length === 0) return null;

  const exhibitCount = titles.filter(
    (title) => title.exhibitStatus === "READY",
  ).length;
  const ratedTitles = titles.filter(
    (title) =>
      title.readerRating.count > 0 && title.readerRating.average !== null,
  );
  const readerRatingCount = ratedTitles.reduce(
    (sum, title) => sum + title.readerRating.count,
    0,
  );
  const averageScore =
    readerRatingCount > 0
      ? formatScore(
          ratedTitles.reduce(
            (sum, title) =>
              sum + (title.readerRating.average ?? 0) * title.readerRating.count,
            0,
          ) / readerRatingCount,
        )
      : "—";

  return (
    <main className={styles.page}>
      <HomeHeader />
      <HomeHero
        titleCount={titles.length}
        exhibitCount={exhibitCount}
        averageScore={averageScore}
      />
      <HomeMarquee />
      <HomeHistory />
      <HomeCatalogSection number="02" variant="popular" titles={popularTitles} />
      <HomeCatalogSection number="03" variant="updated" titles={recentTitles} />
      <HomeFooter />
    </main>
  );
}
