import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TitlePageView } from "@/components/title/TitlePageView";
import { getTitleBySlug } from "@/lib/catalog-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const title = await getTitleBySlug(slug, { cache: "no-store" });

  if (!title) {
    return { title: "Тайтл не найден" };
  }

  return {
    title: title.title,
    description: title.logline,
  };
}

export default async function TitlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = await getTitleBySlug(slug, { cache: "no-store" });

  if (!title) notFound();

  return <TitlePageView title={title} />;
}
