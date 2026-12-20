import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CharacterPageView } from "@/components/entity/CharacterPageView";
import { getCharacterBySlug } from "@/lib/entity-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const character = await getCharacterBySlug(slug);

  if (!character) {
    return { title: "Персонаж не найден" };
  }

  return {
    title: character.name,
    description:
      character.bio ??
      `Описание персонажа ${character.name} и тайтлы с его участием в EDELWEISS.`,
  };
}

export default async function CharacterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const character = await getCharacterBySlug(slug);

  if (!character) notFound();

  return <CharacterPageView character={character} />;
}
