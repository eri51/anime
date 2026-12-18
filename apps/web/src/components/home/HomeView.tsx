import { HomeCatalogSection } from "@/components/home/HomeCatalogSection";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeHistory } from "@/components/home/HomeHistory";
import { HomeManifesto } from "@/components/home/HomeManifesto";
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
  const averageScore = formatScore(
    titles.reduce((sum, title) => sum + title.editorialReview.score, 0) /
      titles.length,
  );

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
      <HomeManifesto />
      <HomeFooter />
    </main>
  );
}
