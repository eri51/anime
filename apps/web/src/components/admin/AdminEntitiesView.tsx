"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

import type {
  AdminAuthor,
  AdminAuthorInput,
  AdminCharacter,
  AdminCharacterInput,
  AdminFranchise,
  AdminFranchiseInput,
} from "@/lib/api-types";
import {
  createAdminAuthor,
  createAdminCharacter,
  createAdminFranchise,
  deleteAdminAuthor,
  deleteAdminCharacter,
  deleteAdminFranchise,
  fetchAdminAuthors,
  fetchAdminCharacters,
  fetchAdminFranchises,
  updateAdminAuthor,
  updateAdminCharacter,
  updateAdminFranchise,
} from "@/lib/admin-client";
import { cx } from "@/lib/cx";
import { AdminShell } from "./AdminShell";
import styles from "./AdminView.module.scss";

type AdminEntityKind = "authors" | "characters" | "franchises";
type AdminEntity = AdminAuthor | AdminCharacter | AdminFranchise;
type EntityValues = Record<string, string>;

type EntityField = {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  wide?: boolean;
  required?: boolean;
};

type EntityConfig = {
  kicker: string;
  heroTitle: string;
  heroAccent: string;
  lead: string;
  singular: string;
  plural: string;
  newLabel: string;
  fields: EntityField[];
  list: () => Promise<AdminEntity[]>;
  create: (values: EntityValues) => Promise<AdminEntity>;
  update: (id: string, values: EntityValues) => Promise<AdminEntity>;
  remove: (id: string) => Promise<void>;
  name: (item: AdminEntity) => string;
  original: (item: AdminEntity) => string;
  meta: (item: AdminEntity) => string;
  slug: (item: AdminEntity) => string;
  publicPath: string;
};

function textValue(values: EntityValues, key: string): string {
  return values[key]?.trim() ?? "";
}

function nullableText(values: EntityValues, key: string): string | null {
  return textValue(values, key) || null;
}

function authorInput(values: EntityValues): AdminAuthorInput {
  return {
    slug: textValue(values, "slug"),
    name: textValue(values, "name"),
    originalName: textValue(values, "originalName"),
    bio: nullableText(values, "bio"),
    birthDate: nullableText(values, "birthDate"),
    deathDate: nullableText(values, "deathDate"),
    imageUrl: nullableText(values, "imageUrl"),
  };
}

function characterInput(values: EntityValues): AdminCharacterInput {
  return {
    slug: textValue(values, "slug"),
    name: textValue(values, "name"),
    originalName: textValue(values, "originalName"),
    bio: nullableText(values, "bio"),
    imageUrl: nullableText(values, "imageUrl"),
  };
}

function franchiseInput(values: EntityValues): AdminFranchiseInput {
  return {
    slug: textValue(values, "slug"),
    title: textValue(values, "title"),
    original: textValue(values, "original"),
    description: nullableText(values, "description"),
    coverImageUrl: nullableText(values, "coverImageUrl"),
  };
}

const ENTITY_CONFIG: Record<AdminEntityKind, EntityConfig> = {
  authors: {
    kicker: "Авторы / Администрирование",
    heroTitle: "Авторы",
    heroAccent: "каталога",
    lead: "Биографии, годы жизни и ссылки на работы. Связи с тайтлами задаются в редакторе тайтла.",
    singular: "автора",
    plural: "Авторы",
    newLabel: "Новый автор",
    fields: [
      { key: "slug", label: "Slug", required: true, placeholder: "hideaki-anno" },
      { key: "name", label: "Имя", required: true, placeholder: "Хидэаки Анно" },
      { key: "originalName", label: "Оригинальное имя", required: true, placeholder: "Hideaki Anno" },
      { key: "birthDate", label: "Дата рождения", placeholder: "1960-05-22" },
      { key: "deathDate", label: "Дата смерти", placeholder: "2024-03-01" },
      { key: "imageUrl", label: "URL изображения", placeholder: "/api/v1/media/authors/..." },
      { key: "bio", label: "Биография", multiline: true, wide: true },
    ],
    list: async () => (await fetchAdminAuthors()).items,
    create: async (values) => createAdminAuthor(authorInput(values)),
    update: async (id, values) => updateAdminAuthor(id, authorInput(values)),
    remove: deleteAdminAuthor,
    name: (item) => (item as AdminAuthor).name,
    original: (item) => (item as AdminAuthor).originalName,
    meta: (item) => {
      const author = item as AdminAuthor;
      return `Работ: ${author.worksCount} · /${author.slug}`;
    },
    slug: (item) => item.slug,
    publicPath: "/author",
  },
  characters: {
    kicker: "Персонажи / Администрирование",
    heroTitle: "Персонажи",
    heroAccent: "историй",
    lead: "Глобальные персонажи и их описания. Роли и появления задаются в редакторе тайтла.",
    singular: "персонажа",
    plural: "Персонажи",
    newLabel: "Новый персонаж",
    fields: [
      { key: "slug", label: "Slug", required: true, placeholder: "shinji" },
      { key: "name", label: "Имя", required: true, placeholder: "Синдзи Икари" },
      { key: "originalName", label: "Оригинальное имя", required: true, placeholder: "Shinji Ikari" },
      { key: "imageUrl", label: "URL изображения", placeholder: "/api/v1/media/characters/..." },
      { key: "bio", label: "Описание", multiline: true, wide: true },
    ],
    list: async () => (await fetchAdminCharacters()).items,
    create: async (values) => createAdminCharacter(characterInput(values)),
    update: async (id, values) => updateAdminCharacter(id, characterInput(values)),
    remove: deleteAdminCharacter,
    name: (item) => (item as AdminCharacter).name,
    original: (item) => (item as AdminCharacter).originalName,
    meta: (item) => {
      const character = item as AdminCharacter;
      return `Появлений: ${character.appearancesCount} · /${character.slug}`;
    },
    slug: (item) => item.slug,
    publicPath: "/character",
  },
  franchises: {
    kicker: "Франшизы / Администрирование",
    heroTitle: "Франшизы",
    heroAccent: "сезонов",
    lead: "Группы связанных аниме и манги. Порядок частей и подписи задаются в редакторе тайтла.",
    singular: "франшизу",
    plural: "Франшизы",
    newLabel: "Новая франшиза",
    fields: [
      { key: "slug", label: "Slug", required: true, placeholder: "evangelion" },
      { key: "title", label: "Название", required: true, placeholder: "Евангелион" },
      { key: "original", label: "Оригинальное название", required: true, placeholder: "Neon Genesis Evangelion" },
      { key: "coverImageUrl", label: "URL изображения", placeholder: "/api/v1/media/..." },
      { key: "description", label: "Описание", multiline: true, wide: true },
    ],
    list: async () => (await fetchAdminFranchises()).items,
    create: async (values) => createAdminFranchise(franchiseInput(values)),
    update: async (id, values) => updateAdminFranchise(id, franchiseInput(values)),
    remove: deleteAdminFranchise,
    name: (item) => (item as AdminFranchise).title,
    original: (item) => (item as AdminFranchise).original,
    meta: (item) => {
      const franchise = item as AdminFranchise;
      return `Частей: ${franchise.partsCount} · /${franchise.slug}`;
    },
    slug: (item) => item.slug,
    publicPath: "/franchise",
  },
};

function valuesForFields(fields: EntityField[], item?: AdminEntity): EntityValues {
  const values: EntityValues = {};
  const source = item as unknown as Record<string, unknown> | undefined;

  for (const field of fields) {
    const raw = source?.[field.key];
    values[field.key] = typeof raw === "string" ? raw : "";
  }

  return values;
}

export function AdminEntitiesView({ kind }: { kind: AdminEntityKind }) {
  return (
    <AdminShell>
      <AdminEntitiesContent kind={kind} />
    </AdminShell>
  );
}

function AdminEntitiesContent({ kind }: { kind: AdminEntityKind }) {
  const config = ENTITY_CONFIG[kind];
  const [items, setItems] = useState<AdminEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | "new" | null>(null);
  const [values, setValues] = useState<EntityValues>(() =>
    valuesForFields(config.fields),
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setListError(null);

    config
      .list()
      .then((nextItems) => {
        if (active) setItems(nextItems);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setListError(
          loadError instanceof Error
            ? loadError.message
            : `Не удалось загрузить список`,
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [config, reloadKey]);

  const selectedItem =
    selected && selected !== "new"
      ? items.find((item) => item.id === selected) ?? null
      : null;

  function startNew() {
    setSelected("new");
    setValues(valuesForFields(config.fields));
    setFormError(null);
    setNotice(null);
  }

  function startEdit(item: AdminEntity) {
    setSelected(item.id);
    setValues(valuesForFields(config.fields, item));
    setFormError(null);
    setNotice(null);
  }

  function updateField(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setFormError(null);
    setNotice(null);

    try {
      const saved =
        selected === "new"
          ? await config.create(values)
          : await config.update(selected as string, values);

      setSelected(saved.id);
      setValues(valuesForFields(config.fields, saved));
      setNotice("Сохранено");
      setReloadKey((value) => value + 1);
    } catch (saveError: unknown) {
      setFormError(
        saveError instanceof Error
          ? saveError.message
          : "Не удалось сохранить запись",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selected || selected === "new" || saving) return;

    if (!window.confirm(`Удалить ${config.singular}?`)) return;

    setSaving(true);
    setFormError(null);
    setNotice(null);

    try {
      await config.remove(selected);
      setSelected(null);
      setValues(valuesForFields(config.fields));
      setNotice("Удалено");
      setReloadKey((value) => value + 1);
    } catch (deleteError: unknown) {
      setFormError(
        deleteError instanceof Error
          ? deleteError.message
          : "Не удалось удалить запись",
      );
    } finally {
      setSaving(false);
    }
  }

  const formHeading =
    selected === "new"
      ? config.newLabel
      : selectedItem
        ? `Редактировать ${config.singular}`
        : "Выберите запись";

  return (
    <>
      <section className={styles.hero} aria-labelledby="admin-entities-title">
        <div>
          <p className={styles.heroKicker}>{config.kicker}</p>
          <h1 className={styles.heroTitle} id="admin-entities-title">
            {config.heroTitle} <span>{config.heroAccent}</span>
          </h1>
        </div>

        <div className={styles.heroSide}>
          <p className={styles.heroLead}>{config.lead}</p>
          <div className={styles.heroActions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={startNew}
            >
              {config.newLabel}
            </button>
            <span className={styles.heroMeta}>
              {loading
                ? "Загружаем список…"
                : `Всего: ${items.length}`}
            </span>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <div className={styles.entityLayout}>
          <section
            className={styles.listSection}
            aria-labelledby="admin-entity-list-title"
            aria-busy={loading}
          >
            <div className={styles.listHead}>
              <h2 className={styles.listTitle} id="admin-entity-list-title">
                {config.plural} <span>{items.length}</span>
              </h2>
              <p className={styles.listNote}>
                Связи с тайтлами настраиваются на странице тайтла.
              </p>
            </div>

            {listError ? (
              <div className={styles.errorNotice} role="alert">
                <span>{listError}</span>
                <button
                  type="button"
                  className={styles.inlineButton}
                  onClick={() => setReloadKey((value) => value + 1)}
                >
                  Повторить
                </button>
              </div>
            ) : null}

            {loading && items.length === 0 ? (
              <p className={styles.loadingState} role="status">
                Загружаем список…
              </p>
            ) : items.length === 0 ? (
              <p className={styles.emptyNote}>
                Пока нет записей. Создайте первую кнопкой «{config.newLabel}».
              </p>
            ) : (
              <ul className={styles.entityList}>
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={cx(
                      styles.entityRow,
                      selected === item.id && styles.entityRowActive,
                    )}
                  >
                    <div className={styles.entityMain}>
                      <h3 className={styles.entityRowTitle}>
                        {config.name(item)}
                      </h3>
                      <p className={styles.entityRowMeta}>
                        {config.original(item)}
                      </p>
                      <p className={styles.entityRowMeta}>
                        {config.meta(item)}
                      </p>
                    </div>
                    <div className={styles.entityRowActions}>
                      <button
                        type="button"
                        className={styles.textLink}
                        onClick={() => startEdit(item)}
                      >
                        Редактировать
                      </button>
                      <Link
                        href={`${config.publicPath}/${config.slug(item)}`}
                        className={styles.rowOpenLink}
                        target="_blank"
                      >
                        Открыть ↗
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className={styles.entityForm}
            aria-labelledby="admin-entity-form-title"
          >
            <div className={styles.sectionHead}>
              <div className={styles.sectionHeading}>
                <p className={styles.sectionKicker}>
                  {selected === "new" ? "Новая запись" : "Редактор"}
                </p>
                <h2
                  className={styles.sectionTitle}
                  id="admin-entity-form-title"
                >
                  {formHeading}
                </h2>
              </div>
              {selectedItem ? (
                <Link
                  href={`${config.publicPath}/${config.slug(selectedItem)}`}
                  className={styles.textLink}
                  target="_blank"
                >
                  Публичная страница ↗
                </Link>
              ) : null}
            </div>

            {notice ? (
              <p className={styles.successNotice} role="status">
                {notice}
              </p>
            ) : null}
            {formError ? (
              <p className={styles.errorNotice} role="alert">
                {formError}
              </p>
            ) : null}

            {!selected ? (
              <p className={styles.entityFormNote}>
                Выберите запись слева или нажмите «{config.newLabel}», чтобы
                заполнить форму.
              </p>
            ) : (
              <form
                className={styles.editorForm}
                onSubmit={handleSubmit}
                aria-label={`Форма: ${formHeading}`}
                autoComplete="off"
              >
                <div className={styles.formGrid}>
                  {config.fields.map((field) => {
                    const inputId = `admin-entity-${field.key}`;
                    return (
                      <label
                        key={field.key}
                        className={cx(
                          styles.field,
                          field.wide && styles.wide,
                        )}
                        htmlFor={inputId}
                      >
                        <span className={styles.label}>{field.label}</span>
                        {field.multiline ? (
                          <textarea
                            id={inputId}
                            className={styles.textarea}
                            required={field.required}
                            placeholder={field.placeholder}
                            value={values[field.key] ?? ""}
                            spellCheck={false}
                            onChange={(event) =>
                              updateField(field.key, event.target.value)
                            }
                          />
                        ) : (
                          <input
                            id={inputId}
                            className={styles.input}
                            type="text"
                            required={field.required}
                            placeholder={field.placeholder}
                            value={values[field.key] ?? ""}
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            onChange={(event) =>
                              updateField(field.key, event.target.value)
                            }
                          />
                        )}
                      </label>
                    );
                  })}
                </div>

                <div className={styles.entityFormActions}>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                  >
                    {saving
                      ? "Сохраняем…"
                      : selected === "new"
                        ? "Создать"
                        : "Сохранить"}
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    disabled={saving}
                    onClick={() => {
                      setSelected(null);
                      setFormError(null);
                      setNotice(null);
                    }}
                  >
                    Отмена
                  </button>
                  {selected !== "new" ? (
                    <button
                      type="button"
                      className={styles.dangerButton}
                      disabled={saving}
                      onClick={() => void handleDelete()}
                    >
                      Удалить
                    </button>
                  ) : null}
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
