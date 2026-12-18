import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeManifesto } from "@/components/home/HomeManifesto";
import { HomeMarquee } from "@/components/home/HomeMarquee";
import { TitleShelf } from "@/components/home/TitleShelf";
import type { TitleSummary as Title } from "@/lib/api-types";
import { formatScore } from "@/lib/format";
import styles from "./HomeView.module.scss";

type HomeViewProps = {
  titles: Title[];
};

export function HomeView({ titles }: HomeViewProps) {
  if (titles.length === 0) return null;

  const exhibitCount = titles.filter(
    (title) => title.exhibitStatus === "READY",
  ).length;
  const averageScore = formatScore(
    titles.reduce((sum, title) => sum + title.editorialReview.score, 0) / titles.length,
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
      <TitleShelf titles={titles} exhibitCount={exhibitCount} />
      <HomeManifesto />
      <HomeFooter />
    </main>
  );
}
