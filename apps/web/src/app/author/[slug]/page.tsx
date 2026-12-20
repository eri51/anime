import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AuthorPageView } from "@/components/entity/AuthorPageView";
import { getAuthorBySlug } from "@/lib/entity-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);

  if (!author) {
    return { title: "Автор не найден" };
  }

  return {
    title: author.name,
    description:
      author.bio ??
      `Биография и работы ${author.name} в каталоге EDELWEISS.`,
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);

  if (!author) notFound();

  return <AuthorPageView author={author} />;
}
