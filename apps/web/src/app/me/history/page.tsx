import type { Metadata } from "next";

import { HistoryView } from "@/components/me/HistoryView";

export const metadata: Metadata = {
  title: "История действий",
  description:
    "История действий «Кадротеки»: коллекция, оценки, прогресс и входы в аккаунт.",
};

export default function HistoryPage() {
  return <HistoryView />;
}
