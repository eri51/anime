import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicCollectionView } from "@/components/profile/PublicCollectionView";
import { parseDisplayMode } from "@/lib/display-mode";
import { getPublicCollection } from "@/lib/profile-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const collection = await getPublicCollection(username);

  if (!collection) {
    return { title: "Коллекция не найдена" };
  }

  return {
    title: `Коллекция ${collection.profile.displayName}`,
    description: `Публичная коллекция ${collection.profile.displayName}: ${collection.profile.stats.total} тайтлов.`,
  };
}

export default async function ProfileCollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const rawView = query.view;
  const view = parseDisplayMode(Array.isArray(rawView) ? rawView[0] : rawView);
  const collection = await getPublicCollection(username);

  if (!collection) notFound();

  return <PublicCollectionView collection={collection} view={view} />;
}
