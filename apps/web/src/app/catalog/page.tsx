import type { Metadata } from "next";

import { CatalogView } from "@/components/catalog/CatalogView";
import {
  parseCatalogQuery,
  toCatalogApiQuery,
} from "@/lib/catalog-query";
import { getTags, getTitles } from "@/lib/catalog-api";

export const metadata: Metadata = {
  title: "Каталог",
  description:
    "Указатель всех историй «Кадротеки»: поиск по названию, фильтры по тегам и статусу экспоната.",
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

  const [titles, tags] = await Promise.all([
    getTitles(apiQuery, { cache: "no-store" }),
    getTags({ cache: "no-store" }),
  ]);

  return (
    <CatalogView
      titles={titles.items}
      meta={titles.meta}
      tags={tags}
      query={query}
    />
  );
}
