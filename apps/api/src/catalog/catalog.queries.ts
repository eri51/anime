import type { Prisma } from "../generated/prisma/client.js";

export const titleSummaryInclude = {
  editorialReview: true,
  ratings: { select: { overall: true } },
  tags: {
    include: { tag: true },
    orderBy: { position: "asc" },
  },
  genres: {
    include: { genre: true },
    orderBy: { position: "asc" },
  },
  studios: {
    include: { studio: true },
    orderBy: { position: "asc" },
  },
} satisfies Prisma.TitleInclude;

export const titleDetailInclude = {
  editorialReview: true,
  ratings: { select: { overall: true } },
  tags: {
    include: { tag: true },
    orderBy: { position: "asc" },
  },
  genres: {
    include: { genre: true },
    orderBy: { position: "asc" },
  },
  studios: {
    include: { studio: true },
    orderBy: { position: "asc" },
  },
  characters: {
    orderBy: { position: "asc" },
  },
} satisfies Prisma.TitleInclude;

export type TitleSummaryRecord = Prisma.TitleGetPayload<{
  include: typeof titleSummaryInclude;
}>;

export type TitleDetailRecord = Prisma.TitleGetPayload<{
  include: typeof titleDetailInclude;
}>;
