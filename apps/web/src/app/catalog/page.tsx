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
    "Указатель всех историй EDELWEISS: поиск, фильтры по жанрам, тегам, студиям, сезону, году, типу, статусу, первоисточнику и возрастному рейтингу, сортировка по оценке читателей, популярности, алфавиту, году и числу серий.",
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
    getTitles({ ...apiQuery, kind: "ANIME" }, { cache: "no-store" }),
    getCatalogFacets({ kind: "ANIME", cache: "no-store" }),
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
