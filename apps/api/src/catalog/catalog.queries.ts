import type { Prisma } from "../generated/prisma/client.js";

export const titleSummaryInclude = {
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

export const titlePopularityInclude = {
  ...titleSummaryInclude,
  ratings: {
    select: {
      overall: true,
      userId: true,
      updatedAt: true,
    },
  },
  libraryEntries: {
    select: {
      userId: true,
      status: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.TitleInclude;

export const titleDetailInclude = {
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
    include: { character: true },
  },
  authors: {
    orderBy: { position: "asc" },
    include: { author: true },
  },
  franchises: {
    orderBy: { position: "asc" },
    include: {
      franchise: {
        include: {
          titles: {
            orderBy: { position: "asc" },
            include: {
              title: {
                select: {
                  id: true,
                  slug: true,
                  title: true,
                  original: true,
                  kind: true,
                  year: true,
                  coverImageUrl: true,
                  publishStatus: true,
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.TitleInclude;

export type TitleSummaryRecord = Prisma.TitleGetPayload<{
  include: typeof titleSummaryInclude;
}>;

export type TitlePopularityRecord = Prisma.TitleGetPayload<{
  include: typeof titlePopularityInclude;
}>;

export type TitleDetailRecord = Prisma.TitleGetPayload<{
  include: typeof titleDetailInclude;
}>;
