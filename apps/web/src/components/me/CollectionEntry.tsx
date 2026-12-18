"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

import type { LibraryEntry } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import type { DisplayMode } from "@/lib/display-mode";
import { CollectionCard } from "./CollectionCard";
import { CollectionProgressEditor } from "./CollectionProgressEditor";
import styles from "./CollectionView.module.scss";

type CollectionEntryProps = {
  entry: LibraryEntry;
  variant: DisplayMode;
  onSaved: (entry: LibraryEntry) => void;
};

export function CollectionEntry({
  entry,
  variant,
  onSaved,
}: CollectionEntryProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: entry.id,
      data: {
        title: entry.title.title,
        status: entry.status,
      },
    });

  return (
    <li
      ref={setNodeRef}
      style={
        transform
          ? { transform: CSS.Translate.toString(transform) }
          : undefined
      }
      className={cx(styles.entry, isDragging && styles.entryDragging)}
    >
      <CollectionCard
        entry={entry}
        variant={variant}
        dragHandle={
          <button
            type="button"
            className={styles.dragHandle}
            {...attributes}
            {...listeners}
            aria-label={`Перетащить «${entry.title.title}»`}
            aria-roledescription="перетаскиваемый тайтл"
            title="Перетащить в другую категорию"
          >
            <span aria-hidden="true">⋮⋮</span>
          </button>
        }
        progressEditor={
          <CollectionProgressEditor entry={entry} onSaved={onSaved} />
        }
      />
    </li>
  );
}
