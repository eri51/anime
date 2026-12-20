import type { Metadata } from "next";

import { AdminEntitiesView } from "@/components/admin/AdminEntitiesView";

export const metadata: Metadata = {
  title: "Админка — франшизы",
  description: "Управление франшизами EDELWEISS.",
};

export default function AdminFranchisesPage() {
  return <AdminEntitiesView kind="franchises" />;
}
