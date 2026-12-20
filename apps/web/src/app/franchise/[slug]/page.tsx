import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FranchisePageView } from "@/components/entity/FranchisePageView";
import { getFranchiseBySlug } from "@/lib/entity-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const franchise = await getFranchiseBySlug(slug);

  if (!franchise) {
    return { title: "Франшиза не найдена" };
  }

  return {
    title: franchise.title,
    description:
      franchise.description ??
      `Части франшизы ${franchise.title} в каталоге EDELWEISS.`,
  };
}

export default async function FranchisePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const franchise = await getFranchiseBySlug(slug);

  if (!franchise) notFound();

  return <FranchisePageView franchise={franchise} />;
}
