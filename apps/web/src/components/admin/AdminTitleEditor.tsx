"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { Select, type SelectOption } from "@/components/kit/Select";
import type {
  AdminAuthor,
  AdminCharacter,
  AdminFranchise,
  AdminTitle,
  AdminTitleAuthorInput,
  AdminTitleCharacterInput,
  AdminTitleFranchiseInput,
  AdminTitleThemeInput,
  CreateAdminTitleInput,
} from "@/lib/api-types";
import { AUTHOR_ROLES, formatAuthorRole } from "@/lib/entities";
import {
  AGE_RATINGS,
  AGE_RATING_LABELS,
  AIRING_STATUSES,
  AIRING_STATUS_LABELS,
  EXHIBIT_STATUS_LABELS,
  EXHIBIT_STATUSES,
  MEDIA_KIND_LABELS,
  MEDIA_KINDS,
  PUBLISH_STATUSES,
  PUBLISH_STATUS_LABELS,
  SEASONS,
  SEASON_LABELS,
  SOURCE_TYPES,
  SOURCE_TYPE_LABELS,
  TITLE_FORMAT_LABELS,
  TITLE_FORMATS,
} from "@/lib/admin";
import {
  createAdminTitle,
  deleteAdminTitle,
  fetchAdminAuthors,
  fetchAdminCharacters,
  fetchAdminFranchises,
  fetchAdminTitle,
  updateAdminTitle,
} from "@/lib/admin-client";
import { cx } from "@/lib/cx";
import { AdminImageField } from "./AdminImageField";
import { AdminLookupInput } from "./AdminLookupInput";
import { AdminRelationInput } from "./AdminRelationInput";
import { AdminShell } from "./AdminShell";
import styles from "./AdminView.module.scss";

type CharacterFormRow = Omit<AdminTitleCharacterInput, "imageUrl"> & {
  imageUrl: string;
};

type TitleFormState = {
  slug: string;
  kind: "ANIME" | "MANGA";
  title: string;
  original: string;
  romaji: string;
  year: string;
  season: "" | "WINTER" | "SPRING" | "SUMMER" | "FALL";
  format: "TV_SERIES" | "MOVIE" | "MANGA";
  episodesCount: string;
  releasedEpisodesCount: string;
  airingStatus: "RELEASED" | "ONGOING" | "ANNOUNCED";
  ageRating: "G" | "PG" | "PG13" | "R" | "R18";
  source: "ORIGINAL" | "MANGA" | "LIGHT_NOVEL" | "VISUAL_NOVEL" | "NOVEL";
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  exhibitStatus: "READY" | "IN_PROGRESS";
  coverImageUrl: string;
  logline: string;
  theme: AdminTitleThemeInput;
  genres: string[];
  tags: string[];
  studios: string[];
  characters: CharacterFormRow[];
  authors: AdminTitleAuthorInput[];
  franchises: AdminTitleFranchiseInput[];
};

const THEME_FIELDS: Array<{
  key: keyof AdminTitleThemeInput;
  label: string;
}> = [
  { key: "bg", label: "Фон" },
  { key: "ink", label: "Текст" },
  { key: "accent", label: "Акцент" },
  { key: "accent2", label: "Второй акцент" },
  { key: "surface", label: "Поверхность" },
  { key: "muted", label: "Тихий текст" },
];

const DEFAULT_THEME: AdminTitleThemeInput = {
  bg: "#121018",
  ink: "#f1ece1",
  accent: "#b6a0ff",
  accent2: "#7dd3c8",
  surface: "#1b1824",
  muted: "#9893a2",
};

const KIND_OPTIONS: SelectOption[] = MEDIA_KINDS.map((value) => ({
  value,
  label: MEDIA_KIND_LABELS[value],
}));

const SEASON_OPTIONS: SelectOption[] = [
  { value: "", label: "Не указан" },
  ...SEASONS.map((value) => ({ value, label: SEASON_LABELS[value] })),
];

const FORMAT_OPTIONS: SelectOption[] = TITLE_FORMATS.map((value) => ({
  value,
  label: TITLE_FORMAT_LABELS[value],
}));

const AIRING_OPTIONS: SelectOption[] = AIRING_STATUSES.map((value) => ({
  value,
  label: AIRING_STATUS_LABELS[value],
}));

const AGE_OPTIONS: SelectOption[] = AGE_RATINGS.map((value) => ({
  value,
  label: AGE_RATING_LABELS[value],
}));

const SOURCE_OPTIONS: SelectOption[] = SOURCE_TYPES.map((value) => ({
  value,
  label: SOURCE_TYPE_LABELS[value],
}));

const PUBLISH_OPTIONS: SelectOption[] = PUBLISH_STATUSES.map((value) => ({
  value,
  label: PUBLISH_STATUS_LABELS[value],
}));

const EXHIBIT_OPTIONS: SelectOption[] = EXHIBIT_STATUSES.map((value) => ({
  value,
  label: EXHIBIT_STATUS_LABELS[value],
}));

const AUTHOR_ROLE_OPTIONS: SelectOption[] = AUTHOR_ROLES.map((value) => ({
  value,
  label: formatAuthorRole(value),
}));

function createEmptyForm(): TitleFormState {
  return {
    slug: "",
    kind: "ANIME",
    title: "",
    original: "",
    romaji: "",
    year: String(new Date().getFullYear()),
    season: "",
    format: "TV_SERIES",
    episodesCount: "0",
    releasedEpisodesCount: "",
    airingStatus: "RELEASED",
    ageRating: "PG13",
    source: "ORIGINAL",
    publishStatus: "DRAFT",
    exhibitStatus: "IN_PROGRESS",
    coverImageUrl: "",
    logline: "",
    theme: { ...DEFAULT_THEME },
    genres: [],
    tags: [],
    studios: [],
    characters: [],
    authors: [],
    franchises: [],
  };
}

function formFromTitle(title: AdminTitle): TitleFormState {
  return {
    slug: title.slug,
    kind: title.kind,
    title: title.title,
    original: title.original,
    romaji: title.romaji,
    year: String(title.year),
    season: title.season ?? "",
    format: title.format,
    episodesCount: String(title.episodesCount),
    releasedEpisodesCount:
      title.releasedEpisodesCount === null
        ? ""
        : String(title.releasedEpisodesCount),
    airingStatus: title.airingStatus,
    ageRating: title.ageRating,
    source: title.source,
    publishStatus: title.publishStatus,
    exhibitStatus: title.exhibitStatus,
    coverImageUrl: title.coverImageUrl ?? "",
    logline: title.logline,
    theme: { ...title.theme },
    genres: title.genres,
    tags: title.tags,
    studios: title.studios,
    characters: title.characters.map((character) => ({
      slug: character.id,
      name: character.name,
      originalName: character.originalName,
      role: character.role,
      spec: character.spec,
      accent: character.accent,
      quote: character.quote,
      note: character.note,
      imageUrl: character.imageUrl ?? "",
    })),
    authors: title.authors.map((author) => ({
      slug: author.slug,
      role: author.role,
    })),
    franchises: title.franchises.map((franchise) => ({
      slug: franchise.slug,
      partLabel: franchise.partLabel,
      position: franchise.position,
    })),
  };
}

function buildPayload(form: TitleFormState): CreateAdminTitleInput {
  const payload: CreateAdminTitleInput = {
    slug: form.slug.trim(),
    kind: form.kind,
    title: form.title.trim(),
    original: form.original.trim(),
    romaji: form.romaji.trim(),
    year: Number(form.year),
    season: form.season === "" ? null : form.season,
    format: form.format,
    episodesCount: Number(form.episodesCount),
    releasedEpisodesCount:
      form.releasedEpisodesCount.trim() === ""
        ? null
        : Number(form.releasedEpisodesCount),
    airingStatus: form.airingStatus,
    ageRating: form.ageRating,
    source: form.source,
    publishStatus: form.publishStatus,
    exhibitStatus: form.exhibitStatus,
    coverImageUrl: form.coverImageUrl.trim() || null,
    logline: form.logline.trim(),
    theme: { ...form.theme },
    genres: form.genres,
    tags: form.tags,
    studios: form.studios,
    characters: form.characters.map((character) => ({
      slug: character.slug.trim(),
      name: character.name.trim(),
      originalName: character.originalName.trim(),
      role: character.role.trim(),
      spec: character.spec.trim(),
      accent: character.accent.trim(),
      quote: character.quote.trim(),
      note: character.note.trim(),
      imageUrl: character.imageUrl.trim() || null,
    })),
    authors: form.authors.map((author) => ({
      slug: author.slug.trim(),
      role: author.role,
    })),
    franchises: form.franchises.map((franchise) => ({
      slug: franchise.slug.trim(),
      partLabel: franchise.partLabel?.trim() || null,
      position: franchise.position,
    })),
  };

  return payload;
}

export function AdminTitleEditor({ titleId }: { titleId: string | null }) {
  return (
    <AdminShell>
      <AdminTitleEditorContent titleId={titleId} />
    </AdminShell>
  );
}

function AdminTitleEditorContent({ titleId }: { titleId: string | null }) {
  const router = useRouter();
  const [form, setForm] = useState<TitleFormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [authorOptions, setAuthorOptions] = useState<AdminAuthor[]>([]);
  const [characterOptions, setCharacterOptions] = useState<AdminCharacter[]>(
    [],
  );
  const [franchiseOptions, setFranchiseOptions] = useState<AdminFranchise[]>(
    [],
  );
  const [lookupLoading, setLookupLoading] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setNotice(null);

    if (!titleId) {
      setForm(createEmptyForm());
      setLoading(false);
      return () => {
        active = false;
      };
    }

    fetchAdminTitle(titleId)
      .then((title) => {
        if (active) setForm(formFromTitle(title));
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setForm(null);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Не удалось загрузить тайтл",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [titleId, reloadKey]);

  useEffect(() => {
    let active = true;
    setLookupLoading(true);
    setLookupError(null);

    Promise.all([
      fetchAdminAuthors(),
      fetchAdminCharacters(),
      fetchAdminFranchises(),
    ])
      .then(([authors, characters, franchises]) => {
        if (!active) return;
        setAuthorOptions(authors.items);
        setCharacterOptions(characters.items);
        setFranchiseOptions(franchises.items);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setLookupError(
          loadError instanceof Error
            ? loadError.message
            : "Не удалось загрузить авторов, персонажей и франшизы",
        );
      })
      .finally(() => {
        if (active) setLookupLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function mutateForm(updater: (current: TitleFormState) => TitleFormState) {
    setNotice(null);
    setForm((current) => (current ? updater(current) : current));
  }

  function setField<K extends keyof TitleFormState>(
    key: K,
    value: TitleFormState[K],
  ) {
    mutateForm((current) => ({ ...current, [key]: value }));
  }

  function setThemeField(key: keyof AdminTitleThemeInput, value: string) {
    mutateForm((current) => ({
      ...current,
      theme: { ...current.theme, [key]: value },
    }));
  }

  function updateCharacter(index: number, patch: Partial<CharacterFormRow>) {
    mutateForm((current) => ({
      ...current,
      characters: current.characters.map((character, characterIndex) =>
        characterIndex === index
          ? { ...character, ...patch }
          : character,
      ),
    }));
  }

  function addCharacter() {
    mutateForm((current) => ({
      ...current,
      characters: [
        ...current.characters,
        {
          slug: "",
          name: "",
          originalName: "",
          role: "",
          spec: "",
          accent: "#b6a0ff",
          quote: "",
          note: "",
          imageUrl: "",
        },
      ],
    }));
  }

  function removeCharacter(index: number) {
    mutateForm((current) => ({
      ...current,
      characters: current.characters.filter(
        (_, characterIndex) => characterIndex !== index,
      ),
    }));
  }

  function addCharacterBySlug(slug: string) {
    const character = characterOptions.find((item) => item.slug === slug);
    if (!character) return;

    mutateForm((current) =>
      current.characters.some((item) => item.slug === slug)
        ? current
        : {
            ...current,
            characters: [
              ...current.characters,
              {
                slug: character.slug,
                name: character.name,
                originalName: character.originalName,
                role: "",
                spec: "",
                accent: "#b6a0ff",
                quote: "",
                note: "",
                imageUrl: character.imageUrl ?? "",
              },
            ],
          },
    );
  }

  function updateAuthor(index: number, patch: Partial<AdminTitleAuthorInput>) {
    mutateForm((current) => ({
      ...current,
      authors: current.authors.map((author, authorIndex) =>
        authorIndex === index ? { ...author, ...patch } : author,
      ),
    }));
  }

  function addAuthor() {
    mutateForm((current) => ({
      ...current,
      authors: [
        ...current.authors,
        { slug: "", role: "AUTHOR" },
      ],
    }));
  }

  function addAuthorBySlug(slug: string) {
    mutateForm((current) =>
      current.authors.some((author) => author.slug === slug)
        ? current
        : {
            ...current,
            authors: [
              ...current.authors,
              { slug, role: "AUTHOR" },
            ],
          },
    );
  }

  function removeAuthor(index: number) {
    mutateForm((current) => ({
      ...current,
      authors: current.authors.filter(
        (_, authorIndex) => authorIndex !== index,
      ),
    }));
  }

  function updateFranchise(
    index: number,
    patch: Partial<AdminTitleFranchiseInput>,
  ) {
    mutateForm((current) => ({
      ...current,
      franchises: current.franchises.map((franchise, franchiseIndex) =>
        franchiseIndex === index
          ? { ...franchise, ...patch }
          : franchise,
      ),
    }));
  }

  function addFranchise() {
    mutateForm((current) => ({
      ...current,
      franchises: [
        ...current.franchises,
        { slug: "", partLabel: "" },
      ],
    }));
  }

  function addFranchiseBySlug(slug: string) {
    mutateForm((current) =>
      current.franchises.some((franchise) => franchise.slug === slug)
        ? current
        : {
            ...current,
            franchises: [
              ...current.franchises,
              { slug, partLabel: "" },
            ],
          },
    );
  }

  function removeFranchise(index: number) {
    mutateForm((current) => ({
      ...current,
      franchises: current.franchises.filter(
        (_, franchiseIndex) => franchiseIndex !== index,
      ),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = buildPayload(form);

      if (titleId) {
        const saved = await updateAdminTitle(titleId, payload);
        setForm(formFromTitle(saved));
        setNotice("Тайтл сохранён.");
      } else {
        const created = await createAdminTitle(payload);
        router.push(`/admin/titles/${created.id}`);
      }
    } catch (saveError: unknown) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не удалось сохранить тайтл",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!titleId || !form) return;

    if (!window.confirm(`Удалить тайтл «${form.title}»?`)) {
      return;
    }

    setDeleting(true);
    setError(null);
    setNotice(null);

    try {
      await deleteAdminTitle(titleId);
      router.push("/admin/titles");
    } catch (deleteError: unknown) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Не удалось удалить тайтл",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <section className={styles.hero} aria-labelledby="admin-editor-title">
        <div>
          <p className={styles.heroKicker}>
            {titleId ? "Каталог / Редактирование" : "Каталог / Новый тайтл"}
          </p>
          <h1 className={styles.heroTitle} id="admin-editor-title">
            {titleId ? "Редактор" : "Новый"}{" "}
            <span>{titleId ? "тайтла" : "тайтл"}</span>
          </h1>
        </div>

        <div className={styles.heroSide}>
          <p className={styles.heroLead}>
            {titleId
              ? "Меняйте метаданные, публикацию, тему и связи. Изменения попадут в публичный каталог после сохранения."
              : "Новый тайтл создаётся черновиком с экспонатом «в работе». Его можно опубликовать сразу или позже."}
          </p>
          <div className={styles.heroActions}>
            <Link href="/admin/titles" className={styles.textLink}>
              ← К списку
            </Link>
            {titleId && form?.publishStatus === "PUBLISHED" ? (
              <Link
                href={`/title/${form.slug}`}
                className={styles.textLink}
              >
                Открыть страницу ↗
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <div className={styles.content}>
        {loading ? (
          <p className={styles.loadingState} role="status">
            Загружаем тайтл…
          </p>
        ) : error && !form ? (
          <div className={styles.errorNotice} role="alert">
            <span>{error}</span>
            <button
              type="button"
              className={styles.inlineButton}
              onClick={() => setReloadKey((value) => value + 1)}
            >
              Повторить
            </button>
          </div>
        ) : form ? (
          <form
            className={styles.editorForm}
            onSubmit={handleSubmit}
            aria-busy={saving || deleting}
          >
            {error ? (
              <div className={styles.errorNotice} role="alert">
                {error}
              </div>
            ) : null}
            {notice ? (
              <p className={styles.successNotice} role="status">
                {notice}
              </p>
            ) : null}

            <section
              className={styles.formSection}
              aria-labelledby="editor-main"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>01</p>
                  <h2 className={styles.sectionTitle} id="editor-main">
                    Основное
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Метаданные, которые видны на странице тайтла и в каталоге.
                </p>
              </div>

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>Slug</span>
                  <input
                    className={styles.input}
                    required
                    value={form.slug}
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                    placeholder="new-title"
                    onChange={(event) => setField("slug", event.target.value)}
                  />
                </label>

                <Select
                  id="editor-kind"
                  label="Тип записи"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={KIND_OPTIONS}
                  value={form.kind}
                  onChange={(nextValue) =>
                    setField("kind", nextValue as TitleFormState["kind"])
                  }
                />

                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Название</span>
                  <input
                    className={styles.input}
                    required
                    value={form.title}
                    onChange={(event) => setField("title", event.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Оригинальное название</span>
                  <input
                    className={styles.input}
                    required
                    value={form.original}
                    onChange={(event) =>
                      setField("original", event.target.value)
                    }
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Романизация</span>
                  <input
                    className={styles.input}
                    required
                    value={form.romaji}
                    onChange={(event) => setField("romaji", event.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Год</span>
                  <input
                    className={styles.input}
                    type="number"
                    required
                    min={1900}
                    max={2100}
                    value={form.year}
                    onChange={(event) => setField("year", event.target.value)}
                  />
                </label>

                <Select
                  id="editor-season"
                  label="Сезон"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={SEASON_OPTIONS}
                  value={form.season}
                  onChange={(nextValue) =>
                    setField("season", nextValue as TitleFormState["season"])
                  }
                />

                <Select
                  id="editor-format"
                  label="Формат"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={FORMAT_OPTIONS}
                  value={form.format}
                  onChange={(nextValue) =>
                    setField("format", nextValue as TitleFormState["format"])
                  }
                />

                <label className={styles.field}>
                  <span className={styles.label}>Всего эпизодов / глав</span>
                  <input
                    className={styles.input}
                    type="number"
                    required
                    min={0}
                    value={form.episodesCount}
                    placeholder="0 — неизвестно"
                    onChange={(event) =>
                      setField("episodesCount", event.target.value)
                    }
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Вышло эпизодов / глав</span>
                  <input
                    className={styles.input}
                    type="number"
                    min={0}
                    value={form.releasedEpisodesCount}
                    placeholder="Для онгоингов"
                    onChange={(event) =>
                      setField("releasedEpisodesCount", event.target.value)
                    }
                  />
                </label>

                <Select
                  id="editor-airing-status"
                  label="Статус выхода"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={AIRING_OPTIONS}
                  value={form.airingStatus}
                  onChange={(nextValue) =>
                    setField(
                      "airingStatus",
                      nextValue as TitleFormState["airingStatus"],
                    )
                  }
                />

                <Select
                  id="editor-age-rating"
                  label="Возрастной рейтинг"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={AGE_OPTIONS}
                  value={form.ageRating}
                  onChange={(nextValue) =>
                    setField(
                      "ageRating",
                      nextValue as TitleFormState["ageRating"],
                    )
                  }
                />

                <Select
                  id="editor-source"
                  label="Первоисточник"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={SOURCE_OPTIONS}
                  value={form.source}
                  onChange={(nextValue) =>
                    setField("source", nextValue as TitleFormState["source"])
                  }
                />

                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Логлайн</span>
                  <textarea
                    className={styles.textarea}
                    required
                    rows={3}
                    value={form.logline}
                    onChange={(event) => setField("logline", event.target.value)}
                  />
                </label>
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-publication"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>02</p>
                  <h2 className={styles.sectionTitle} id="editor-publication">
                    Публикация и обложка
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Черновики и архив не показываются в публичном каталоге.
                </p>
              </div>

              <div className={styles.formGrid}>
                <Select
                  id="editor-publish-status"
                  label="Публикация"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={PUBLISH_OPTIONS}
                  value={form.publishStatus}
                  onChange={(nextValue) =>
                    setField(
                      "publishStatus",
                      nextValue as TitleFormState["publishStatus"],
                    )
                  }
                />

                <Select
                  id="editor-exhibit-status"
                  label="Экспонат"
                  labelClassName={styles.label}
                  className={styles.field}
                  options={EXHIBIT_OPTIONS}
                  value={form.exhibitStatus}
                  onChange={(nextValue) =>
                    setField(
                      "exhibitStatus",
                      nextValue as TitleFormState["exhibitStatus"],
                    )
                  }
                />

                <AdminImageField
                  id="title-cover"
                  label="Постер тайтла"
                  value={form.coverImageUrl}
                  onChange={(value) => setField("coverImageUrl", value)}
                  folder="covers"
                  preview="cover"
                />

              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-theme"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>03</p>
                  <h2 className={styles.sectionTitle} id="editor-theme">
                    Тема
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Единая палитра страницы тайтла и экспоната.
                </p>
              </div>

              <div className={styles.colorGrid}>
                {THEME_FIELDS.map(({ key, label }) => (
                  <div className={styles.field} key={key}>
                    <label className={styles.label} htmlFor={`theme-${key}`}>
                      {label}
                    </label>
                    <div className={styles.colorControl}>
                      <input
                        type="color"
                        className={styles.colorPicker}
                        value={form.theme[key]}
                        aria-label={`${label}: выбрать цвет`}
                        onChange={(event) =>
                          setThemeField(key, event.target.value)
                        }
                      />
                      <input
                        id={`theme-${key}`}
                        className={styles.input}
                        value={form.theme[key]}
                        required
                        pattern="^#[0-9a-fA-F]{6}$"
                        onChange={(event) =>
                          setThemeField(key, event.target.value)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-relations"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>04</p>
                  <h2 className={styles.sectionTitle} id="editor-relations">
                    Связи
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Вводите названия: Enter добавляет новое, подсказки
                  появляются из справочника по мере ввода.
                </p>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.wide}>
                  <AdminRelationInput
                    id="title-genres"
                    label="Жанры"
                    type="genres"
                    values={form.genres}
                    onChange={(values) => setField("genres", values)}
                    placeholder="драма, фэнтези"
                  />
                </div>

                <div className={styles.wide}>
                  <AdminRelationInput
                    id="title-tags"
                    label="Теги"
                    type="tags"
                    values={form.tags}
                    onChange={(values) => setField("tags", values)}
                    placeholder="путешествие, меланхолия"
                  />
                </div>

                <div className={styles.wide}>
                  <AdminRelationInput
                    id="title-studios"
                    label="Студии"
                    type="studios"
                    values={form.studios}
                    onChange={(values) => setField("studios", values)}
                    placeholder="Studio Name"
                  />
                </div>
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-characters"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>05</p>
                  <h2 className={styles.sectionTitle} id="editor-characters">
                    Персонажи
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Глобальные персонажи: одна и та же карточка может быть в аниме,
                  манге и разных сезонах. Имя, описание и изображение общие для
                  всех тайтлов.
                </p>
              </div>

              <AdminLookupInput
                id="title-character-lookup"
                label="Найти персонажа"
                placeholder="Имя, оригинал или slug"
                options={characterOptions.map((character) => ({
                  value: character.slug,
                  label: character.name,
                  description: character.originalName,
                }))}
                selectedValues={form.characters.map((character) => character.slug)}
                loading={lookupLoading}
                error={lookupError}
                onSelect={addCharacterBySlug}
                hint="Выберите существующего персонажа — строка добавится ниже; роль и остальные поля уточняются для этого тайтла."
              />

              <div className={styles.repeater}>
                <div className={styles.repeaterHead}>
                  <p className={styles.repeaterNote}>
                    {form.characters.length === 0
                      ? "Персонажей пока нет."
                      : `Добавлено: ${form.characters.length}`}
                  </p>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={addCharacter}
                  >
                    Добавить вручную
                  </button>
                </div>

                {form.characters.length === 0 ? null : (
                  <ul className={styles.characterList}>
                    {form.characters.map((character, index) => (
                      <li className={styles.characterCard} key={index}>
                        <div className={styles.characterHead}>
                          <span className={styles.characterIndex}>
                            Персонаж {index + 1}
                          </span>
                          <button
                            type="button"
                            className={styles.removeButton}
                            onClick={() => removeCharacter(index)}
                            aria-label={`Удалить персонажа ${index + 1}`}
                          >
                            Удалить
                          </button>
                        </div>

                        <AdminImageField
                          id={`character-${index}-image`}
                          label="Изображение персонажа"
                          value={character.imageUrl}
                          onChange={(value) =>
                            updateCharacter(index, { imageUrl: value })
                          }
                          folder="characters"
                          preview="character"
                        />

                        <div className={styles.characterGrid}>
                          <label className={styles.field}>
                            <span className={styles.label}>Slug персонажа</span>
                            <input
                              className={styles.input}
                              required
                              value={character.slug}
                              placeholder="hero"
                              onChange={(event) =>
                                updateCharacter(index, {
                                  slug: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>Имя</span>
                            <input
                              className={styles.input}
                              required
                              value={character.name}
                              onChange={(event) =>
                                updateCharacter(index, {
                                  name: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>
                              Оригинальное имя
                            </span>
                            <input
                              className={styles.input}
                              required
                              value={character.originalName}
                              onChange={(event) =>
                                updateCharacter(index, {
                                  originalName: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>Роль</span>
                            <input
                              className={styles.input}
                              required
                              value={character.role}
                              onChange={(event) =>
                                updateCharacter(index, {
                                  role: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>Спецификация</span>
                            <input
                              className={styles.input}
                              required
                              value={character.spec}
                              onChange={(event) =>
                                updateCharacter(index, {
                                  spec: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>Акцент</span>
                            <input
                              className={styles.input}
                              required
                              pattern="^#[0-9a-fA-F]{6}$"
                              value={character.accent}
                              placeholder="#b6a0ff"
                              onChange={(event) =>
                                updateCharacter(index, {
                                  accent: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={cx(styles.field, styles.wide)}>
                            <span className={styles.label}>Цитата</span>
                            <input
                              className={styles.input}
                              required
                              value={character.quote}
                              onChange={(event) =>
                                updateCharacter(index, {
                                  quote: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={cx(styles.field, styles.wide)}>
                            <span className={styles.label}>Заметка</span>
                            <textarea
                              className={styles.textarea}
                              required
                              rows={2}
                              value={character.note}
                              onChange={(event) =>
                                updateCharacter(index, {
                                  note: event.target.value,
                                })
                              }
                            />
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-authors"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>06</p>
                  <h2 className={styles.sectionTitle} id="editor-authors">
                    Авторы
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Связи с авторами из раздела «Авторы». Новых авторов создавайте
                  там, затем находите их здесь по имени или slug.
                </p>
              </div>

              <AdminLookupInput
                id="title-author-lookup"
                label="Найти автора"
                placeholder="Имя, оригинал или slug"
                options={authorOptions.map((author) => ({
                  value: author.slug,
                  label: author.name,
                  description: author.originalName,
                }))}
                selectedValues={form.authors.map((author) => author.slug)}
                loading={lookupLoading}
                error={lookupError}
                onSelect={addAuthorBySlug}
                hint="Начните вводить имя или slug. Выбранный автор добавится строкой ниже; роль можно изменить."
              />

              <div className={styles.repeater}>
                <div className={styles.repeaterHead}>
                  <p className={styles.repeaterNote}>
                    {form.authors.length === 0
                      ? "Авторов пока нет."
                      : `Добавлено: ${form.authors.length}`}
                  </p>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={addAuthor}
                  >
                    Добавить вручную
                  </button>
                </div>

                {form.authors.length === 0 ? null : (
                  <ul className={styles.characterList}>
                    {form.authors.map((author, index) => (
                      <li className={styles.characterCard} key={index}>
                        <div className={styles.characterHead}>
                          <span className={styles.characterIndex}>
                            Автор {index + 1}
                          </span>
                          <button
                            type="button"
                            className={styles.removeButton}
                            onClick={() => removeAuthor(index)}
                            aria-label={`Удалить автора ${index + 1}`}
                          >
                            Удалить
                          </button>
                        </div>

                        <div className={styles.characterGrid}>
                          <label className={styles.field}>
                            <span className={styles.label}>Slug автора</span>
                            <input
                              className={styles.input}
                              required
                              value={author.slug}
                              placeholder="hideaki-anno"
                              onChange={(event) =>
                                updateAuthor(index, {
                                  slug: event.target.value,
                                })
                              }
                            />
                          </label>

                          <Select
                            id={`author-role-${index}`}
                            label="Роль"
                            labelClassName={styles.label}
                            className={styles.field}
                            options={AUTHOR_ROLE_OPTIONS}
                            value={author.role}
                            onChange={(nextValue) =>
                              updateAuthor(index, {
                                role: nextValue as AdminTitleAuthorInput["role"],
                              })
                            }
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-franchises"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>07</p>
                  <h2 className={styles.sectionTitle} id="editor-franchises">
                    Франшиза
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Связи с франшизами из раздела «Франшизы». Части показываются
                  по году выпуска; позиция используется только при одинаковом
                  годе.
                </p>
              </div>

              <AdminLookupInput
                id="title-franchise-lookup"
                label="Найти франшизу"
                placeholder="Название, оригинал или slug"
                options={franchiseOptions.map((franchise) => ({
                  value: franchise.slug,
                  label: franchise.title,
                  description: franchise.original,
                }))}
                selectedValues={form.franchises.map(
                  (franchise) => franchise.slug,
                )}
                loading={lookupLoading}
                error={lookupError}
                onSelect={addFranchiseBySlug}
                hint="Выберите франшизу из справочника — строка добавится ниже; подпись и позицию можно уточнить."
              />

              <div className={styles.repeater}>
                <div className={styles.repeaterHead}>
                  <p className={styles.repeaterNote}>
                    {form.franchises.length === 0
                      ? "Франшиз пока нет."
                      : `Добавлено: ${form.franchises.length}`}
                  </p>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={addFranchise}
                  >
                    Добавить вручную
                  </button>
                </div>

                {form.franchises.length === 0 ? null : (
                  <ul className={styles.characterList}>
                    {form.franchises.map((franchise, index) => (
                      <li className={styles.characterCard} key={index}>
                        <div className={styles.characterHead}>
                          <span className={styles.characterIndex}>
                            Франшиза {index + 1}
                          </span>
                          <button
                            type="button"
                            className={styles.removeButton}
                            onClick={() => removeFranchise(index)}
                            aria-label={`Удалить франшизу ${index + 1}`}
                          >
                            Удалить
                          </button>
                        </div>

                        <div className={styles.characterGrid}>
                          <label className={styles.field}>
                            <span className={styles.label}>Slug франшизы</span>
                            <input
                              className={styles.input}
                              required
                              value={franchise.slug}
                              placeholder="evangelion"
                              onChange={(event) =>
                                updateFranchise(index, {
                                  slug: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>Подпись части</span>
                            <input
                              className={styles.input}
                              value={franchise.partLabel ?? ""}
                              placeholder="ТВ-сериал"
                              onChange={(event) =>
                                updateFranchise(index, {
                                  partLabel: event.target.value,
                                })
                              }
                            />
                          </label>

                          <label className={styles.field}>
                            <span className={styles.label}>
                              Позиция при равном годе
                            </span>
                            <input
                              className={styles.input}
                              type="number"
                              min={0}
                              value={franchise.position ?? ""}
                              placeholder="0"
                              onChange={(event) =>
                                updateFranchise(index, {
                                  position:
                                    event.target.value === ""
                                      ? undefined
                                      : Number(event.target.value),
                                })
                              }
                            />
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.primaryButton}
                disabled={saving || deleting}
              >
                {saving
                  ? "Сохраняем…"
                  : titleId
                    ? "Сохранить тайтл"
                    : "Создать тайтл"}
              </button>
              <Link href="/admin/titles" className={styles.textLink}>
                К списку
              </Link>
              {titleId ? (
                <button
                  type="button"
                  className={styles.dangerButton}
                  onClick={handleDelete}
                  disabled={saving || deleting}
                >
                  {deleting ? "Удаляем…" : "Удалить тайтл"}
                </button>
              ) : null}
            </div>
          </form>
        ) : null}
      </div>
    </>
  );
}
