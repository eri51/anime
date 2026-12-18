import type { Metadata } from "next";

import { CatalogView } from "@/components/catalog/CatalogView";
import {
  parseCatalogQuery,
  toCatalogApiQuery,
} from "@/lib/catalog-query";
import { getCatalogFacets, getTitles } from "@/lib/catalog-api";

export const metadata: Metadata = {
  title: "Каталог",
  description:
    "Указатель всех историй «Кадротеки»: поиск, фильтры по жанрам, тегам, сезону, году и типу, сортировка по рейтингу, алфавиту и году.",
};

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = parseCatalogQuery(params);
  const apiQuery = toCatalogApiQuery(query);

  const [titles, facets] = await Promise.all([
    getTitles(apiQuery, { cache: "no-store" }),
    getCatalogFacets({ cache: "no-store" }),
  ]);

  return (
    <CatalogView
      titles={titles.items}
      meta={titles.meta}
      facets={facets}
      query={query}
    />
  );
}
