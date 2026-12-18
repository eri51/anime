"use client";

import { ChangeEvent, useState } from "react";

import type { AdminImageFolder } from "@/lib/admin-client";
import { uploadAdminImage } from "@/lib/admin-client";
import { cx } from "@/lib/cx";
import styles from "./AdminView.module.scss";

type AdminImageFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  folder: AdminImageFolder;
  preview: "cover" | "character";
  hint?: string;
};

export function AdminImageField({
  id,
  label,
  value,
  onChange,
  folder,
  preview,
  hint = "JPEG, PNG, WebP, GIF или AVIF до 8 МБ",
}: AdminImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const uploaded = await uploadAdminImage(file, folder);
      onChange(uploaded.url);
    } catch (uploadError: unknown) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Не удалось загрузить изображение",
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className={cx(styles.imageField, styles.wide)}>
      <div className={styles.imageFieldHead}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <span className={styles.imageFieldHint}>{hint}</span>
      </div>

      <div className={styles.imageFieldBody}>
        <div
          className={cx(
            styles.imagePreview,
            preview === "cover"
              ? styles.coverPreview
              : styles.characterPreview,
          )}
        >
          {value ? (
            <img src={value} alt="" loading="lazy" decoding="async" />
          ) : (
            <span>Изображение не задано</span>
          )}
        </div>

        <div className={styles.imageFieldControls}>
          <input
            id={id}
            className={styles.input}
            value={value}
            placeholder={`/api/v1/media/${folder}/...`}
            onChange={(event) => onChange(event.target.value)}
          />

          <div className={styles.imageFieldActions}>
            <label
              className={cx(
                styles.secondaryButton,
                styles.uploadButton,
                uploading && styles.uploadButtonDisabled,
              )}
            >
              {uploading ? "Загружаем…" : "Загрузить файл"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className={styles.fileInput}
                onChange={handleFileChange}
                disabled={uploading}
              />
            </label>

            {value ? (
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => onChange("")}
                disabled={uploading}
              >
                Убрать
              </button>
            ) : null}
          </div>

          {error ? (
            <p className={styles.fieldError} role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
