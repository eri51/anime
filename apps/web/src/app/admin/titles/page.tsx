import type { Metadata } from "next";

import { AdminTitlesView } from "@/components/admin/AdminTitlesView";

export const metadata: Metadata = {
  title: "Админка — тайтлы",
  description:
    "Управление каталогом EDELWEISS: черновики, публикация и метаданные тайтлов.",
};

export default function AdminTitlesPage() {
  return <AdminTitlesView />;
}
