"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import type {
  AdminTitle,
  AdminTitleCharacterInput,
  AdminTitleThemeInput,
  CreateAdminTitleInput,
} from "@/lib/api-types";
import {
  AGE_RATINGS,
  AGE_RATING_LABELS,
  AIRING_STATUSES,
  AIRING_STATUS_LABELS,
  COVER_MOTIFS,
  COVER_MOTIF_LABELS,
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
  splitNameList,
} from "@/lib/admin";
import {
  createAdminTitle,
  deleteAdminTitle,
  fetchAdminTitle,
  updateAdminTitle,
} from "@/lib/admin-client";
import { cx } from "@/lib/cx";
import { AdminImageField } from "./AdminImageField";
import { AdminShell } from "./AdminShell";
import styles from "./AdminView.module.scss";

type AxisFormRow = {
  label: string;
  value: string;
};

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
  episodes: string;
  episodesCount: string;
  airingStatus: "RELEASED" | "ONGOING" | "ANNOUNCED";
  ageRating: "G" | "PG" | "PG13" | "R" | "R18";
  source: "ORIGINAL" | "MANGA" | "LIGHT_NOVEL" | "VISUAL_NOVEL" | "NOVEL";
  popularity: string;
  order: string;
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  exhibitStatus: "READY" | "IN_PROGRESS";
  onShelf: boolean;
  coverImageUrl: string;
  coverMotif:
    | "DEFAULT"
    | "EVA"
    | "FRIEREN"
    | "STEINS"
    | "AOT"
    | "BEBOP"
    | "MONSTER";
  logline: string;
  theme: AdminTitleThemeInput;
  genres: string;
  tags: string;
  studios: string;
  review: {
    score: string;
    headline: string;
    note: string;
    finishedAt: string;
    axes: AxisFormRow[];
  };
  characters: CharacterFormRow[];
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

function todayDateOnly(): string {
  return new Date().toISOString().slice(0, 10);
}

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
    episodes: "",
    episodesCount: "0",
    airingStatus: "RELEASED",
    ageRating: "PG13",
    source: "ORIGINAL",
    popularity: "0",
    order: "",
    publishStatus: "DRAFT",
    exhibitStatus: "IN_PROGRESS",
    onShelf: false,
    coverImageUrl: "",
    coverMotif: "DEFAULT",
    logline: "",
    theme: { ...DEFAULT_THEME },
    genres: "",
    tags: "",
    studios: "",
    review: {
      score: "8",
      headline: "Новая запись каталога",
      note: "Экспонат и личная заметка ещё не заполнены. Оценка и текст появятся позже.",
      finishedAt: todayDateOnly(),
      axes: [],
    },
    characters: [],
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
    episodes: title.episodes,
    episodesCount: String(title.episodesCount),
    airingStatus: title.airingStatus,
    ageRating: title.ageRating,
    source: title.source,
    popularity: String(title.popularity),
    order: String(title.order),
    publishStatus: title.publishStatus,
    exhibitStatus: title.exhibitStatus,
    onShelf: title.onShelf,
    coverImageUrl: title.coverImageUrl ?? "",
    coverMotif: title.coverMotif,
    logline: title.logline,
    theme: { ...title.theme },
    genres: title.genres.join(", "),
    tags: title.tags.join(", "),
    studios: title.studios.join(", "),
    review: {
      score: String(title.editorialReview.score),
      headline: title.editorialReview.headline,
      note: title.editorialReview.note,
      finishedAt: title.editorialReview.finishedAt,
      axes: title.editorialReview.axes.map((axis) => ({
        label: axis.label,
        value: String(axis.value),
      })),
    },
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
    episodes: form.episodes.trim(),
    episodesCount: Number(form.episodesCount),
    airingStatus: form.airingStatus,
    ageRating: form.ageRating,
    source: form.source,
    popularity: Number(form.popularity),
    publishStatus: form.publishStatus,
    exhibitStatus: form.exhibitStatus,
    onShelf: form.onShelf,
    coverImageUrl: form.coverImageUrl.trim() || null,
    coverMotif: form.coverMotif,
    logline: form.logline.trim(),
    theme: { ...form.theme },
    genres: splitNameList(form.genres),
    tags: splitNameList(form.tags),
    studios: splitNameList(form.studios),
    editorialReview: {
      score: Number(form.review.score),
      headline: form.review.headline.trim(),
      note: form.review.note.trim(),
      finishedAt: form.review.finishedAt,
      axes: form.review.axes.map((axis) => ({
        label: axis.label.trim(),
        value: Number(axis.value),
      })),
    },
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
  };

  if (form.order.trim() !== "") {
    payload.order = Number(form.order);
  }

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

  function setReviewField(
    key: "score" | "headline" | "note" | "finishedAt",
    value: string,
  ) {
    mutateForm((current) => ({
      ...current,
      review: { ...current.review, [key]: value },
    }));
  }

  function updateAxis(index: number, patch: Partial<AxisFormRow>) {
    mutateForm((current) => ({
      ...current,
      review: {
        ...current.review,
        axes: current.review.axes.map((axis, axisIndex) =>
          axisIndex === index ? { ...axis, ...patch } : axis,
        ),
      },
    }));
  }

  function addAxis() {
    mutateForm((current) => ({
      ...current,
      review: {
        ...current.review,
        axes: [...current.review.axes, { label: "", value: "" }],
      },
    }));
  }

  function removeAxis(index: number) {
    mutateForm((current) => ({
      ...current,
      review: {
        ...current.review,
        axes: current.review.axes.filter((_, axisIndex) => axisIndex !== index),
      },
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

                <label className={styles.field}>
                  <span className={styles.label}>Тип записи</span>
                  <select
                    className={styles.select}
                    value={form.kind}
                    onChange={(event) =>
                      setField(
                        "kind",
                        event.target.value as TitleFormState["kind"],
                      )
                    }
                  >
                    {MEDIA_KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {MEDIA_KIND_LABELS[kind]}
                      </option>
                    ))}
                  </select>
                </label>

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

                <label className={styles.field}>
                  <span className={styles.label}>Сезон</span>
                  <select
                    className={styles.select}
                    value={form.season}
                    onChange={(event) =>
                      setField(
                        "season",
                        event.target.value as TitleFormState["season"],
                      )
                    }
                  >
                    <option value="">Не указан</option>
                    {SEASONS.map((season) => (
                      <option key={season} value={season}>
                        {SEASON_LABELS[season]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Формат</span>
                  <select
                    className={styles.select}
                    value={form.format}
                    onChange={(event) =>
                      setField(
                        "format",
                        event.target.value as TitleFormState["format"],
                      )
                    }
                  >
                    {TITLE_FORMATS.map((format) => (
                      <option key={format} value={format}>
                        {TITLE_FORMAT_LABELS[format]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Эпизоды (подпись)</span>
                  <input
                    className={styles.input}
                    required
                    value={form.episodes}
                    placeholder="12 эпизодов"
                    onChange={(event) =>
                      setField("episodes", event.target.value)
                    }
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Эпизодов / глав</span>
                  <input
                    className={styles.input}
                    type="number"
                    required
                    min={0}
                    value={form.episodesCount}
                    onChange={(event) =>
                      setField("episodesCount", event.target.value)
                    }
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Статус выхода</span>
                  <select
                    className={styles.select}
                    value={form.airingStatus}
                    onChange={(event) =>
                      setField(
                        "airingStatus",
                        event.target.value as TitleFormState["airingStatus"],
                      )
                    }
                  >
                    {AIRING_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {AIRING_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Возрастной рейтинг</span>
                  <select
                    className={styles.select}
                    value={form.ageRating}
                    onChange={(event) =>
                      setField(
                        "ageRating",
                        event.target.value as TitleFormState["ageRating"],
                      )
                    }
                  >
                    {AGE_RATINGS.map((rating) => (
                      <option key={rating} value={rating}>
                        {AGE_RATING_LABELS[rating]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Первоисточник</span>
                  <select
                    className={styles.select}
                    value={form.source}
                    onChange={(event) =>
                      setField(
                        "source",
                        event.target.value as TitleFormState["source"],
                      )
                    }
                  >
                    {SOURCE_TYPES.map((source) => (
                      <option key={source} value={source}>
                        {SOURCE_TYPE_LABELS[source]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Популярность</span>
                  <input
                    className={styles.input}
                    type="number"
                    min={0}
                    value={form.popularity}
                    onChange={(event) =>
                      setField("popularity", event.target.value)
                    }
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Порядок на полке</span>
                  <input
                    className={styles.input}
                    type="number"
                    min={1}
                    value={form.order}
                    placeholder="Автоматически"
                    onChange={(event) => setField("order", event.target.value)}
                  />
                </label>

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
                <label className={styles.field}>
                  <span className={styles.label}>Публикация</span>
                  <select
                    className={styles.select}
                    value={form.publishStatus}
                    onChange={(event) =>
                      setField(
                        "publishStatus",
                        event.target.value as TitleFormState["publishStatus"],
                      )
                    }
                  >
                    {PUBLISH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {PUBLISH_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Экспонат</span>
                  <select
                    className={styles.select}
                    value={form.exhibitStatus}
                    onChange={(event) =>
                      setField(
                        "exhibitStatus",
                        event.target.value as TitleFormState["exhibitStatus"],
                      )
                    }
                  >
                    {EXHIBIT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {EXHIBIT_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Мотив обложки</span>
                  <select
                    className={styles.select}
                    value={form.coverMotif}
                    onChange={(event) =>
                      setField(
                        "coverMotif",
                        event.target.value as TitleFormState["coverMotif"],
                      )
                    }
                  >
                    {COVER_MOTIFS.map((motif) => (
                      <option key={motif} value={motif}>
                        {COVER_MOTIF_LABELS[motif]}
                      </option>
                    ))}
                  </select>
                </label>

                <AdminImageField
                  id="title-cover"
                  label="Постер тайтла"
                  value={form.coverImageUrl}
                  onChange={(value) => setField("coverImageUrl", value)}
                  folder="covers"
                  preview="cover"
                />

                <label className={cx(styles.field, styles.checkboxField)}>
                  <span className={styles.label}>Кураторская полка</span>
                  <span className={styles.checkboxLine}>
                    <input
                      type="checkbox"
                      checked={form.onShelf}
                      onChange={(event) =>
                        setField("onShelf", event.target.checked)
                      }
                    />
                    Показывать в выборке onShelf
                  </span>
                </label>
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
                  Названия через запятую; порядок сохраняется в карточке.
                </p>
              </div>

              <div className={styles.formGrid}>
                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Жанры</span>
                  <input
                    className={styles.input}
                    value={form.genres}
                    placeholder="драма, фэнтези"
                    onChange={(event) => setField("genres", event.target.value)}
                  />
                </label>

                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Теги</span>
                  <input
                    className={styles.input}
                    value={form.tags}
                    placeholder="путешествие, меланхолия"
                    onChange={(event) => setField("tags", event.target.value)}
                  />
                </label>

                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Студии</span>
                  <input
                    className={styles.input}
                    value={form.studios}
                    placeholder="Studio Name"
                    onChange={(event) =>
                      setField("studios", event.target.value)
                    }
                  />
                </label>
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-review"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>05</p>
                  <h2 className={styles.sectionTitle} id="editor-review">
                    Редакционный вердикт
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Оценка, текст и оси; для черновика можно оставить placeholder.
                </p>
              </div>

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>Оценка</span>
                  <input
                    className={styles.input}
                    type="number"
                    required
                    min={0}
                    max={10}
                    step="0.1"
                    value={form.review.score}
                    onChange={(event) =>
                      setReviewField("score", event.target.value)
                    }
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Завершён</span>
                  <input
                    className={styles.input}
                    type="date"
                    required
                    value={form.review.finishedAt}
                    onChange={(event) =>
                      setReviewField("finishedAt", event.target.value)
                    }
                  />
                </label>

                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Заголовок</span>
                  <input
                    className={styles.input}
                    required
                    value={form.review.headline}
                    onChange={(event) =>
                      setReviewField("headline", event.target.value)
                    }
                  />
                </label>

                <label className={cx(styles.field, styles.wide)}>
                  <span className={styles.label}>Текст вердикта</span>
                  <textarea
                    className={styles.textarea}
                    required
                    rows={5}
                    value={form.review.note}
                    onChange={(event) =>
                      setReviewField("note", event.target.value)
                    }
                  />
                </label>
              </div>

              <div className={styles.repeater}>
                <div className={styles.repeaterHead}>
                  <h3 className={styles.repeaterTitle}>Оси вердикта</h3>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={addAxis}
                  >
                    Добавить ось
                  </button>
                </div>

                {form.review.axes.length === 0 ? (
                  <p className={styles.emptyNote}>
                    Оси не заданы. Можно добавить названия и значения.
                  </p>
                ) : (
                  <ul className={styles.axisList}>
                    {form.review.axes.map((axis, index) => (
                      <li className={styles.axisRow} key={index}>
                        <input
                          className={styles.input}
                          required
                          value={axis.label}
                          placeholder="Название оси"
                          aria-label={`Ось ${index + 1}: название`}
                          onChange={(event) =>
                            updateAxis(index, { label: event.target.value })
                          }
                        />
                        <input
                          className={styles.input}
                          type="number"
                          required
                          min={0}
                          max={10}
                          step="0.1"
                          value={axis.value}
                          placeholder="0–10"
                          aria-label={`Ось ${index + 1}: значение`}
                          onChange={(event) =>
                            updateAxis(index, { value: event.target.value })
                          }
                        />
                        <button
                          type="button"
                          className={styles.removeButton}
                          onClick={() => removeAxis(index)}
                          aria-label={`Удалить ось ${index + 1}`}
                        >
                          Удалить
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section
              className={styles.formSection}
              aria-labelledby="editor-characters"
            >
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeading}>
                  <p className={styles.sectionKicker}>06</p>
                  <h2 className={styles.sectionTitle} id="editor-characters">
                    Персонажи
                  </h2>
                </div>
                <p className={styles.sectionNote}>
                  Необязательный блок карточек персонажей на странице тайтла.
                </p>
              </div>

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
                    Добавить персонажа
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
                            <span className={styles.label}>Slug</span>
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
