import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentProps, ComponentType } from "react";

import { getReadyExhibits, getTitleBySlug } from "@/lib/catalog-api";
import { getExhibitSiblings } from "@/lib/exhibits";
import { EvaScene } from "@/features/titles/evangelion/EvaScene";
import { FrierenScene } from "@/features/titles/frieren/FrierenScene";

type SceneProps = ComponentProps<typeof EvaScene>;

/**
 * Реестр экспонатов. Каждая страница — отдельная рукописная сцена,
 * поэтому в реестре лежат компоненты, а не конфиги секций.
 */
const SCENES: Record<string, ComponentType<SceneProps>> = {
  evangelion: EvaScene,
  frieren: FrierenScene,
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const exhibits = await getReadyExhibits();

  return exhibits
    .filter((title) => title.slug in SCENES)
    .map((title) => ({ slug: title.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const title = await getTitleBySlug(slug);

  if (!title) {
    return { title: "Экспонат не найден" };
  }

  return {
    title: `${title.title} — экспонат`,
    description: title.logline,
  };
}

export default async function ExhibitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [title, readyExhibits] = await Promise.all([
    getTitleBySlug(slug),
    getReadyExhibits(),
  ]);

  if (!title) notFound();

  const Scene = SCENES[title.slug];
  if (!Scene) notFound();

  const exhibits = readyExhibits.filter((item) => item.slug in SCENES);
  const siblings = getExhibitSiblings(exhibits, slug);

  if (!siblings) notFound();

  return (
    <Scene
      title={title}
      exhibitIndex={siblings.index}
      exhibitTotal={siblings.total}
      nextTitle={siblings.next}
    />
  );
}
