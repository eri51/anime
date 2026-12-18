import type { Prisma } from "../generated/prisma/client.js";
import type { UserActionDto } from "./dto/user-action.dto.js";

export const userActionInclude = {
  title: {
    select: {
      id: true,
      slug: true,
      title: true,
      kind: true,
      episodesCount: true,
    },
  },
} satisfies Prisma.UserActionInclude;

export type UserActionRecord = Prisma.UserActionGetPayload<{
  include: typeof userActionInclude;
}>;

function formatDateOnly(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}

export function toUserActionDto(record: UserActionRecord): UserActionDto {
  return {
    id: record.id,
    type: record.type,
    title: record.title
      ? {
          id: record.title.id,
          slug: record.title.slug,
          title: record.title.title,
          kind: record.title.kind,
          episodesCount: record.title.episodesCount,
        }
      : null,
    fromStatus: record.fromStatus,
    toStatus: record.toStatus,
    progress: record.progress,
    startedAt: formatDateOnly(record.startedAt),
    finishedAt: formatDateOnly(record.finishedAt),
    ratingBefore: record.ratingBefore,
    ratingAfter: record.ratingAfter,
    createdAt: record.createdAt.toISOString(),
  };
}
