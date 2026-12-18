"use client";

import Link from "next/link";

import { useViewer } from "@/lib/use-viewer";
import styles from "./TitlePageView.module.scss";

type TitleAdminEditLinkProps = {
  titleId: string;
};

export function TitleAdminEditLink({ titleId }: TitleAdminEditLinkProps) {
  const viewer = useViewer();

  if (viewer?.role !== "ADMIN") return null;

  return (
    <Link
      href={`/admin/titles/${titleId}`}
      className={styles.adminEditLink}
    >
      Редактировать тайтл
      <span aria-hidden="true">↗</span>
    </Link>
  );
}
