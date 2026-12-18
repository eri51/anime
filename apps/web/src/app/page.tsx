import { HomeView } from "@/components/home/HomeView";
import { getTitles } from "@/lib/catalog-api";

export default async function HomePage() {
  const { items } = await getTitles({ onShelf: true, pageSize: 100 });

  return <HomeView titles={items} />;
}
