import { HomeView } from "@/components/home/HomeView";
import { getTitles } from "@/lib/catalog-api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getTitles(
    { kind: "ANIME", pageSize: 100 },
    { cache: "no-store" },
  );

  return <HomeView titles={catalog.items} />;
}
