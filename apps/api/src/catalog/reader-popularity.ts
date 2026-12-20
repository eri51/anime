import { LibraryStatus } from "../generated/prisma/client.js";
import type { TitlePopularityRecord } from "./catalog.queries.js";

const RECENT_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const POPULARITY_SCALE = 50;

export function buildReaderPopularity(
  record: TitlePopularityRecord,
  now = new Date(),
): number {
  const statusCounts = new Map<LibraryStatus, number>();
  const recentUsers = new Set<string>();
  const cutoff = now.getTime() - RECENT_WINDOW_MS;

  for (const entry of record.libraryEntries) {
    statusCounts.set(entry.status, (statusCounts.get(entry.status) ?? 0) + 1);
    if (entry.updatedAt.getTime() >= cutoff) {
      recentUsers.add(entry.userId);
    }
  }

  for (const rating of record.ratings) {
    if (rating.updatedAt.getTime() >= cutoff) {
      recentUsers.add(rating.userId);
    }
  }

  const score =
    (statusCounts.get(LibraryStatus.PLANNED) ?? 0) * 1 +
    (statusCounts.get(LibraryStatus.IN_PROGRESS) ?? 0) * 2 +
    (statusCounts.get(LibraryStatus.COMPLETED) ?? 0) * 3 +
    (statusCounts.get(LibraryStatus.ON_HOLD) ?? 0) * 1 +
    (statusCounts.get(LibraryStatus.DROPPED) ?? 0) * 0.5 +
    record.ratings.length * 2 +
    recentUsers.size * 1.5;

  return (
    Math.round(
      100 * (1 - Math.exp(-score / POPULARITY_SCALE)) * 100,
    ) / 100
  );
}
