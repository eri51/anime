import type { Metadata } from "next";

import { AdminEntitiesView } from "@/components/admin/AdminEntitiesView";

export const metadata: Metadata = {
  title: "Админка — авторы",
  description: "Управление авторами EDELWEISS.",
};

export default function AdminAuthorsPage() {
  return <AdminEntitiesView kind="authors" />;
}
