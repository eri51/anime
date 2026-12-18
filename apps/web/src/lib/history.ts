import type {
  HistoryTitle,
  LibraryStatus,
  UserAction,
  UserActionType,
} from "@/lib/api-types";
import { formatDate, formatScore, padNumber } from "@/lib/format";
import {
  libraryProgressUnit,
  libraryStatusLabel,
} from "@/lib/library";

export type HistoryActionDescription = {
  label: string;
  detail: string | null;
};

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
];

function titleMediaKind(title: HistoryTitle | null): HistoryTitle["kind"] {
  return title?.kind ?? "ANIME";
}

function statusLabel(
  status: LibraryStatus | null,
  title: HistoryTitle | null,
): string | null {
  return status ? libraryStatusLabel(status, titleMediaKind(title)) : null;
}

function statusTransition(
  action: UserAction,
  title: HistoryTitle | null,
): string | null {
  if (!action.toStatus && !action.fromStatus) return null;
  if (action.fromStatus === action.toStatus) {
    return statusLabel(action.toStatus, title);
  }

  const from = statusLabel(action.fromStatus, title) ?? "—";
  const to = statusLabel(action.toStatus, title) ?? "—";
  return `${from} → ${to}`;
}

function progressDetail(
  progress: number | null,
  title: HistoryTitle | null,
): string | null {
  if (progress === null) return null;

  const unit = libraryProgressUnit(titleMediaKind(title));
  return title && title.episodesCount > 0
    ? `${progress} из ${title.episodesCount} ${unit}`
    : `${progress} ${unit}`;
}

function joinDetails(...parts: Array<string | null>): string | null {
  const visible = parts.filter((part): part is string => Boolean(part));
  return visible.length > 0 ? visible.join(" · ") : null;
}

function datesDetail(action: UserAction): string | null {
  if (!action.startedAt && !action.finishedAt) {
    return "Даты очищены";
  }

  return joinDetails(
    action.startedAt ? `начато ${formatDate(action.startedAt)}` : null,
    action.finishedAt ? `завершено ${formatDate(action.finishedAt)}` : null,
  );
}

function ratingTransition(action: UserAction): string | null {
  if (action.ratingBefore === null && action.ratingAfter === null) return null;

  if (
    action.ratingBefore !== null &&
    action.ratingAfter !== null &&
    action.ratingBefore !== action.ratingAfter
  ) {
    return `${formatScore(action.ratingBefore)} → ${formatScore(action.ratingAfter)}`;
  }

  if (action.ratingAfter !== null) return formatScore(action.ratingAfter);
  if (action.ratingBefore !== null) return formatScore(action.ratingBefore);
  return null;
}

function actionLabel(action: UserAction): string {
  const labels: Record<UserActionType, string> = {
    ACCOUNT_REGISTERED: "Аккаунт создан",
    SIGNED_IN: "Вход в аккаунт",
    SIGNED_OUT: "Выход из аккаунта",
    LIBRARY_ADDED: "Добавлено в коллекцию",
    LIBRARY_STATUS_CHANGED: "Статус изменён",
    LIBRARY_PROGRESS_UPDATED: "Прогресс обновлён",
    LIBRARY_DATES_UPDATED: "Даты обновлены",
    LIBRARY_REMOVED: "Убрано из коллекции",
    RATING_SAVED:
      action.ratingBefore === null ? "Оценка выставлена" : "Оценка сохранена",
    RATING_REMOVED: "Оценка удалена",
  };

  return labels[action.type];
}

export function describeUserAction(
  action: UserAction,
): HistoryActionDescription {
  const title = action.title;

  switch (action.type) {
    case "ACCOUNT_REGISTERED":
    case "SIGNED_IN":
    case "SIGNED_OUT":
      return { label: actionLabel(action), detail: null };

    case "LIBRARY_ADDED": {
      const addedStatus = statusLabel(action.toStatus, title);

      return {
        label: actionLabel(action),
        detail: joinDetails(
          addedStatus ? `статус: ${addedStatus}` : null,
          progressDetail(action.progress, title),
        ),
      };
    }

    case "LIBRARY_STATUS_CHANGED":
      return {
        label: actionLabel(action),
        detail: statusTransition(action, title),
      };

    case "LIBRARY_PROGRESS_UPDATED": {
      const transition = statusTransition(action, title);
      const statusChanged = action.fromStatus !== action.toStatus;

      return {
        label: actionLabel(action),
        detail: joinDetails(
          progressDetail(action.progress, title),
          statusChanged && transition ? `статус: ${transition}` : null,
        ),
      };
    }

    case "LIBRARY_DATES_UPDATED":
      return { label: actionLabel(action), detail: datesDetail(action) };

    case "LIBRARY_REMOVED": {
      const removedStatus = statusLabel(action.fromStatus, title);

      return {
        label: actionLabel(action),
        detail: joinDetails(
          removedStatus ? `было: ${removedStatus}` : null,
          progressDetail(action.progress, title),
        ),
      };
    }

    case "RATING_SAVED":
      return { label: actionLabel(action), detail: ratingTransition(action) };

    case "RATING_REMOVED":
      return {
        label: actionLabel(action),
        detail: action.ratingBefore === null ? null : formatScore(action.ratingBefore),
      };
  }
}

function parseHistoryDate(iso: string): Date | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function historyDayKey(iso: string): string {
  const date = parseHistoryDate(iso);
  if (!date) return iso;

  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(
    date.getDate(),
  )}`;
}

export function formatHistoryDay(iso: string): string {
  const date = parseHistoryDate(iso);
  if (!date) return iso;

  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatHistoryTime(iso: string): string {
  const date = parseHistoryDate(iso);
  if (!date) return "";

  return `${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`;
}
