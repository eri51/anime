"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/format";
import styles from "./DatePicker.module.scss";

const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
] as const;

const MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
] as const;

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

type DateParts = {
  year: number;
  month: number;
  day: number;
};

type CalendarDay = {
  iso: string;
  day: number;
  inMonth: boolean;
};

type DatePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  required?: boolean;
  clearable?: boolean;
  disabled?: boolean;
};

function parseIsoDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function isoToDate(value: string): Date | null {
  const parts = parseIsoDate(value);
  return parts
    ? new Date(Date.UTC(parts.year, parts.month, parts.day))
    : null;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

function shiftMonth(date: Date, months: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
}

function shiftMonthKeepingDay(date: Date, months: number): Date {
  const targetMonth = shiftMonth(date, months);
  const lastDay = new Date(
    Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0),
  ).getUTCDate();

  return new Date(
    Date.UTC(
      targetMonth.getUTCFullYear(),
      targetMonth.getUTCMonth(),
      Math.min(date.getUTCDate(), lastDay),
    ),
  );
}

function localToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function longDateLabel(date: Date): string {
  return `${date.getUTCDate()} ${
    MONTHS_GENITIVE[date.getUTCMonth()]
  } ${date.getUTCFullYear()}`;
}

function buildCalendarDays(monthDate: Date): CalendarDay[] {
  const year = monthDate.getUTCFullYear();
  const month = monthDate.getUTCMonth();
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const start = addDays(first, -offset);
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const count = offset + daysInMonth <= 35 ? 35 : 42;

  return Array.from({ length: count }, (_, index) => {
    const date = addDays(start, index);
    return {
      iso: toIsoDate(date),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month,
    };
  });
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Выберите дату",
  ariaLabel,
  required = false,
  clearable = false,
  disabled = false,
}: DatePickerProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-date`;
  const dialogId = `${triggerId}-dialog`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef(false);

  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date | null>(null);
  const [focusedDate, setFocusedDate] = useState<string | null>(null);

  const selectedDate = isoToDate(value);
  const today = localToday();
  const todayIso = toIsoDate(today);
  const monthLabel = viewMonth
    ? `${MONTHS[viewMonth.getUTCMonth()]} ${viewMonth.getUTCFullYear()}`
    : "";
  const calendarDays = useMemo(
    () => (viewMonth ? buildCalendarDays(viewMonth) : []),
    [viewMonth],
  );

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || !pendingFocusRef.current || !focusedDate) return;

    pendingFocusRef.current = false;
    panelRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${focusedDate}"]`)
      ?.focus();
  }, [focusedDate, open, viewMonth]);

  function openPicker() {
    if (disabled) return;

    const base = selectedDate ?? today;
    pendingFocusRef.current = true;
    setViewMonth(startOfMonth(base));
    setFocusedDate(toIsoDate(base));
    setOpen(true);
  }

  function closePicker(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  function selectDate(nextValue: string) {
    onChange(nextValue);
    setFocusedDate(nextValue);
    closePicker(true);
  }

  function clearDate() {
    onChange("");
    setFocusedDate(todayIso);
    closePicker(true);
  }

  function focusCalendarDate(date: Date) {
    const nextMonth = startOfMonth(date);
    if (
      !viewMonth ||
      nextMonth.getTime() !== viewMonth.getTime()
    ) {
      setViewMonth(nextMonth);
    }

    pendingFocusRef.current = true;
    setFocusedDate(toIsoDate(date));
  }

  function changeMonth(months: number) {
    if (!viewMonth) return;

    const nextMonth = shiftMonth(viewMonth, months);
    const nextFocused = focusedDate
      ? shiftMonthKeepingDay(new Date(focusedDate + "T00:00:00.000Z"), months)
      : nextMonth;

    setViewMonth(nextMonth);
    setFocusedDate(toIsoDate(nextFocused));
  }

  function handleDayKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    date: Date,
  ) {
    let nextDate: Date | null = null;

    switch (event.key) {
      case "ArrowLeft":
        nextDate = addDays(date, -1);
        break;
      case "ArrowRight":
        nextDate = addDays(date, 1);
        break;
      case "ArrowUp":
        nextDate = addDays(date, -7);
        break;
      case "ArrowDown":
        nextDate = addDays(date, 7);
        break;
      case "PageUp":
        nextDate = shiftMonthKeepingDay(date, -1);
        break;
      case "PageDown":
        nextDate = shiftMonthKeepingDay(date, 1);
        break;
      case "Home": {
        const weekday = (date.getUTCDay() + 6) % 7;
        nextDate = addDays(date, -weekday);
        break;
      }
      case "End": {
        const weekday = (date.getUTCDay() + 6) % 7;
        nextDate = addDays(date, 6 - weekday);
        break;
      }
      case "Escape":
        event.preventDefault();
        closePicker(true);
        return;
      default:
        return;
    }

    event.preventDefault();
    focusCalendarDate(nextDate);
  }

  return (
    <div
      className={styles.root}
      ref={rootRef}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={cx(styles.trigger, open && styles.triggerOpen)}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => {
          if (open) {
            closePicker(false);
          } else {
            openPicker();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            closePicker(true);
          }
        }}
      >
        <span className={cx(styles.value, !value && styles.placeholder)}>
          {value ? formatDate(value) : placeholder}
        </span>
        <span className={styles.icon} aria-hidden="true" />
      </button>

      {open && viewMonth ? (
        <div
          ref={panelRef}
          id={dialogId}
          className={styles.panel}
          role="dialog"
          aria-label="Выбор даты"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closePicker(true);
            }
          }}
        >
          <div className={styles.header}>
            <div className={styles.navGroup}>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Предыдущий год"
                onClick={() => changeMonth(-12)}
              >
                «
              </button>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Предыдущий месяц"
                onClick={() => changeMonth(-1)}
              >
                ‹
              </button>
            </div>

            <span className={styles.monthLabel} aria-live="polite">
              {monthLabel}
            </span>

            <div className={styles.navGroup}>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Следующий месяц"
                onClick={() => changeMonth(1)}
              >
                ›
              </button>
              <button
                type="button"
                className={styles.navButton}
                aria-label="Следующий год"
                onClick={() => changeMonth(12)}
              >
                »
              </button>
            </div>
          </div>

          <div className={styles.weekdays} aria-hidden="true">
            {WEEKDAYS.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div
            className={styles.days}
            role="group"
            aria-label={`Дни месяца: ${monthLabel}`}
          >
            {calendarDays.map((day) => {
              const date = new Date(`${day.iso}T00:00:00.000Z`);
              const selected = value === day.iso;
              const isToday = day.iso === todayIso;

              return (
                <button
                  key={day.iso}
                  type="button"
                  data-date={day.iso}
                  tabIndex={focusedDate === day.iso ? 0 : -1}
                  className={cx(
                    styles.day,
                    !day.inMonth && styles.dayOutside,
                    isToday && styles.dayToday,
                    selected && styles.daySelected,
                  )}
                  aria-label={longDateLabel(date)}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => selectDate(day.iso)}
                  onKeyDown={(event) => handleDayKeyDown(event, date)}
                >
                  {day.day}
                </button>
              );
            })}
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.footerButton}
              onClick={() => selectDate(todayIso)}
            >
              Сегодня
            </button>
            {clearable && value ? (
              <button
                type="button"
                className={styles.footerButton}
                onClick={clearDate}
              >
                Очистить
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
