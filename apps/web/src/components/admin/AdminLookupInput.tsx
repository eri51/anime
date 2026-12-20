"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { cx } from "@/lib/cx";
import styles from "./AdminRelationInput.module.scss";

const LOOKUP_LIMIT = 12;

export type AdminLookupOption = {
  value: string;
  label: string;
  description?: string | null;
};

type AdminLookupInputProps = {
  id?: string;
  label: string;
  placeholder?: string;
  hint?: string;
  emptyText?: string;
  options: AdminLookupOption[];
  selectedValues: string[];
  loading?: boolean;
  error?: string | null;
  onSelect: (value: string) => void;
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function AdminLookupInput({
  id,
  label,
  placeholder = "Начните вводить название",
  hint = "Начните вводить имя или slug, затем выберите существующую запись из подсказок.",
  emptyText = "Подходящих записей нет",
  options,
  selectedValues,
  loading = false,
  error = null,
  onSelect,
}: AdminLookupInputProps) {
  const generatedId = useId();
  const inputId = id ?? `${generatedId}-lookup`;
  const listboxId = `${inputId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selected = new Set(selectedValues);
  const trimmedQuery = query.trim();
  const availableOptions = options
    .filter((option) => !selected.has(option.value))
    .filter((option) => {
      if (!trimmedQuery) return true;
      return normalize(
        `${option.label} ${option.description ?? ""} ${option.value}`,
      ).includes(normalize(trimmedQuery));
    })
    .slice(0, LOOKUP_LIMIT);

  useEffect(() => {
    if (!open || activeIndex < 0) return;

    const active = availableOptions[activeIndex];
    if (!active) return;

    listRef.current
      ?.querySelector<HTMLElement>(
        `[data-lookup-option="${CSS.escape(active.value)}"]`,
      )
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, availableOptions, open]);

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

  function choose(option: AdminLookupOption) {
    onSelect(option.value);
    setQuery("");
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();

      if (open && activeIndex >= 0 && availableOptions[activeIndex]) {
        choose(availableOptions[activeIndex]);
      } else if (open && availableOptions.length === 1) {
        choose(availableOptions[0]);
      }

      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        setOpen(true);
        return;
      }

      if (availableOptions.length === 0) return;

      setActiveIndex((current) => {
        if (current < 0) {
          return event.key === "ArrowDown" ? 0 : availableOptions.length - 1;
        }

        const delta = event.key === "ArrowDown" ? 1 : -1;
        return (
          (current + delta + availableOptions.length) %
          availableOptions.length
        );
      });
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  const showPanel = open;
  const activeOptionId =
    open && activeIndex >= 0 && availableOptions[activeIndex]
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
            if (!open) setOpen(true);
          }}
        >
          <input
            ref={inputRef}
            id={inputId}
            className={styles.input}
            value={query}
            placeholder={placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showPanel}
            aria-controls={showPanel ? listboxId : undefined}
            aria-activedescendant={activeOptionId}
            onFocus={() => {
              setOpen(true);
              setActiveIndex(-1);
            }}
            onClick={() => {
              if (!open) setOpen(true);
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
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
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
            {loading ? (
              <li className={styles.panelState}>Загружаем справочник…</li>
            ) : error ? (
              <li className={styles.panelState}>{error}</li>
            ) : availableOptions.length > 0 ? (
              availableOptions.map((option, index) => (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  data-lookup-option={option.value}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={cx(
                    styles.option,
                    index === activeIndex && styles.optionActive,
                  )}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    choose(option);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span>{option.label}</span>
                  {option.description ? (
                    <span className={styles.optionMeta}>
                      {option.description}
                    </span>
                  ) : null}
                </li>
              ))
            ) : (
              <li className={styles.panelState}>
                {trimmedQuery ? emptyText : "Все доступные записи уже добавлены."}
              </li>
            )}
          </ul>
        ) : null}
      </div>

      <p className={styles.hint}>{hint}</p>
    </div>
  );
}
