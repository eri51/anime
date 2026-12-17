import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentProps, ComponentType } from "react";

import { exhibits, getExhibitBySlug, getExhibitSiblings } from "@/content/titles";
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

export function generateStaticParams() {
  return exhibits.map((title) => ({ slug: title.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const title = getExhibitBySlug(slug);

  if (!title) {
    return { title: "Экспонат не найден" };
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
  const title = getExhibitBySlug(slug);
  const siblings = getExhibitSiblings(slug);

  if (!title || !siblings) notFound();

  const Scene = SCENES[title.slug];
  if (!Scene) notFound();

  return (
    <Scene
      title={title}
      exhibitIndex={siblings.index}
      exhibitTotal={siblings.total}
      nextTitle={siblings.next}
    />
  );
}
