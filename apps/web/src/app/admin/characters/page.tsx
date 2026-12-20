import type { Metadata } from "next";

import { AdminEntitiesView } from "@/components/admin/AdminEntitiesView";

export const metadata: Metadata = {
  title: "Админка — персонажи",
  description: "Управление персонажами EDELWEISS.",
};

export default function AdminCharactersPage() {
  return <AdminEntitiesView kind="characters" />;
}
