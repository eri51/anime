import type { Prisma } from "../generated/prisma/client.js";
import { titleSummaryInclude } from "../catalog/catalog.queries.js";
import { toTitleSummary } from "../catalog/catalog.mapper.js";
import type { RatingDto } from "../ratings/dto/rating.dto.js";
import type { LibraryEntryDto } from "./dto/library-entry.dto.js";

export const libraryEntryInclude = {
  title: { include: titleSummaryInclude },
} satisfies Prisma.LibraryEntryInclude;

export type LibraryEntryRecord = Prisma.LibraryEntryGetPayload<{
  include: typeof libraryEntryInclude;
}>;

function formatDateOnly(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}

export function toLibraryEntryDto(
  record: LibraryEntryRecord,
  rating: RatingDto | null,
): LibraryEntryDto {
  return {
    id: record.id,
    status: record.status,
    progress: record.progress,
    startedAt: formatDateOnly(record.startedAt),
    finishedAt: formatDateOnly(record.finishedAt),
    title: toTitleSummary(record.title),
    rating,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
