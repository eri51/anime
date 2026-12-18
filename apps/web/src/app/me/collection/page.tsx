import type { Metadata } from "next";

import { CollectionView } from "@/components/me/CollectionView";

export const metadata: Metadata = {
  title: "Моя коллекция",
  description:
    "Личная коллекция «Кадротеки»: статусы, прогресс и оценки историй по пяти метрикам.",
};

export default function CollectionPage() {
  return <CollectionView />;
}
