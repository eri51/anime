"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import type { AdminRelationType } from "@/lib/api-types";
import { fetchAdminRelationSuggestions } from "@/lib/admin-client";
import { cx } from "@/lib/cx";
import styles from "./AdminRelationInput.module.scss";

const SUGGESTION_DEBOUNCE_MS = 300;
const SUGGESTION_LIMIT = 12;

type AdminRelationInputProps = {
  id?: string;
  label: string;
  type: AdminRelationType;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  hint?: string;
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function AdminRelationInput({
  id,
  label,
  type,
  values,
  onChange,
  placeholder,
  hint = "Начните вводить название. Enter добавляет новое значение, подсказки берутся из справочника.",
}: AdminRelationInputProps) {
  const generatedId = useId();
  const inputId = id ?? `${generatedId}-relation`;
  const listboxId = `${inputId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmedQuery = query.trim();
  const selected = new Set(values.map(normalize));
  const visibleSuggestions = suggestions
    .filter((name) => !selected.has(normalize(name)))
    .filter((name) =>
      trimmedQuery.length === 0
        ? true
        : normalize(name).includes(normalize(trimmedQuery)),
    )
    .slice(0, SUGGESTION_LIMIT);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const items = await fetchAdminRelationSuggestions(
          type,
          trimmedQuery,
          SUGGESTION_LIMIT,
        );

        if (!cancelled) {
          setSuggestions(items);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setError("Не удалось загрузить подсказки");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, SUGGESTION_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, trimmedQuery, type]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
      setActiveIndex(-1);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (open) return;
    setLoading(false);
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;

    const active = visibleSuggestions[activeIndex];
    if (!active) return;

    listRef.current
      ?.querySelector<HTMLElement>(
        `[data-relation-option="${CSS.escape(active)}"]`,
      )
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, visibleSuggestions]);

  function addValue(raw: string) {
    const value = raw.trim();
    if (!value) return;

    const existing = [...values, ...suggestions].find(
      (item) => normalize(item) === normalize(value),
    );
    const nextValue = existing ?? value;

    if (!values.some((item) => normalize(item) === normalize(nextValue))) {
      onChange([...values, nextValue]);
    }

    setQuery("");
    setSuggestions([]);
    setError(null);
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  function removeValue(index: number) {
    onChange(values.filter((_, currentIndex) => currentIndex !== index));
    setError(null);
    inputRef.current?.focus();
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();

      if (open && activeIndex >= 0 && visibleSuggestions[activeIndex]) {
        addValue(visibleSuggestions[activeIndex]);
      } else if (trimmedQuery) {
        addValue(trimmedQuery);
      }

      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        setOpen(true);
        return;
      }

      if (visibleSuggestions.length === 0) return;

      setActiveIndex((current) => {
        if (current < 0) {
          return event.key === "ArrowDown" ? 0 : visibleSuggestions.length - 1;
        }

        const delta = event.key === "ArrowDown" ? 1 : -1;
        return (
          (current + delta + visibleSuggestions.length) %
          visibleSuggestions.length
        );
      });
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (
      event.key === "Backspace" &&
      query.length === 0 &&
      values.length > 0
    ) {
      event.preventDefault();
      onChange(values.slice(0, -1));
    }
  }

  const showPanel = open;
  const activeOptionId =
    open && activeIndex >= 0 && visibleSuggestions[activeIndex]
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  return (
    <div className={styles.field} ref={rootRef}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>

      <div className={styles.control}>
        <div
          className={cx(styles.box, open && styles.boxOpen)}
          onClick={() => {
            inputRef.current?.focus();
            if (!open) {
              setOpen(true);
              setLoading(true);
            }
          }}
        >
          {values.map((value, index) => (
            <span className={styles.chip} key={`${value}-${index}`}>
              <span>{value}</span>
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Убрать «${value}»`}
                onClick={(event) => {
                  event.stopPropagation();
                  removeValue(index);
                }}
              >
                ×
              </button>
            </span>
          ))}

          <input
            ref={inputRef}
            id={inputId}
            className={styles.input}
            value={query}
            placeholder={values.length === 0 ? placeholder : "Добавить…"}
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showPanel}
            aria-controls={showPanel ? listboxId : undefined}
            aria-activedescendant={activeOptionId}
            onFocus={() => {
              setOpen(true);
              setLoading(true);
            }}
            onClick={() => {
              if (!open) {
                setOpen(true);
                setLoading(true);
              }
            }}
            onBlur={(event) => {
              if (
                !rootRef.current?.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setOpen(false);
                setActiveIndex(-1);
              }
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setLoading(true);
              setError(null);
            }}
            onKeyDown={handleInputKeyDown}
          />
        </div>

        {showPanel ? (
          <ul
            ref={listRef}
            id={listboxId}
            className={styles.panel}
            role="listbox"
            aria-label={`Подсказки: ${label}`}
          >
            {visibleSuggestions.length > 0 ? (
              visibleSuggestions.map((name, index) => (
                <li
                  key={name}
                  id={`${listboxId}-option-${index}`}
                  data-relation-option={name}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={cx(
                    styles.option,
                    index === activeIndex && styles.optionActive,
                  )}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    addValue(name);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span>{name}</span>
                  <span className={styles.optionAdd} aria-hidden="true">
                    +
                  </span>
                </li>
              ))
            ) : loading ? (
              <li className={styles.panelState}>Ищем в справочнике…</li>
            ) : error ? (
              <li className={styles.panelState}>
                {error}. Enter добавит введённое значение.
              </li>
            ) : (
              <li className={styles.panelState}>
                {trimmedQuery
                  ? `Ничего не найдено. Enter добавит «${trimmedQuery}».`
                  : "Начните вводить название."}
              </li>
            )}
          </ul>
        ) : null}
      </div>

      <p className={styles.hint}>{hint}</p>
    </div>
  );
}
