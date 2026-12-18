import type { Metadata } from "next";

import { AdminTitleEditor } from "@/components/admin/AdminTitleEditor";

export const metadata: Metadata = {
  title: "Админка — тайтл",
  description: "Редактирование карточки тайтла в каталоге EDELWEISS.",
};

export default async function AdminTitlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <AdminTitleEditor titleId={id === "new" ? null : id} />;
}
