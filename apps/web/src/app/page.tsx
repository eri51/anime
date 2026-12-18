import { HomeView } from "@/components/home/HomeView";
import { getTitles } from "@/lib/catalog-api";

export const dynamic = "force-dynamic";

const HOME_SECTION_SIZE = 6;

export default async function HomePage() {
  const [catalog, popular, recent] = await Promise.all([
    getTitles(
      { kind: "ANIME", pageSize: 100 },
      { cache: "no-store" },
    ),
    getTitles(
      { kind: "ANIME", sort: "popularity", pageSize: HOME_SECTION_SIZE },
      { cache: "no-store" },
    ),
    getTitles(
      { kind: "ANIME", sort: "updated", pageSize: HOME_SECTION_SIZE },
      { cache: "no-store" },
    ),
  ]);

  return (
    <HomeView
      titles={catalog.items}
      popularTitles={popular.items}
      recentTitles={recent.items}
    />
  );
}
