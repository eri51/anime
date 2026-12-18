import "dotenv/config";

import { readFileSync } from "node:fs";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client.js";

type SeedTheme = {
  bg: string;
  ink: string;
  accent: string;
  accent2: string;
  surface: string;
  muted: string;
};

type SeedAxis = {
  label: string;
  value: number;
};

type SeedCharacter = {
  slug: string;
  name: string;
  originalName: string;
  role: string;
  spec: string;
  accent: string;
  quote: string;
  note: string;
  imageUrl?: string | null;
};

type SeedEditorialReview = {
  score: number;
  headline: string;
  note: string;
  finishedAt: string;
  axes: SeedAxis[];
};

type SeedTitle = {
  slug: string;
  kind: "ANIME" | "MANGA";
  order: number;
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  exhibitStatus: "READY" | "IN_PROGRESS";
  onShelf: boolean;
  coverImageUrl?: string | null;
  title: string;
  original: string;
  romaji: string;
  year: number;
  season: "WINTER" | "SPRING" | "SUMMER" | "FALL" | null;
  format: "TV_SERIES" | "MOVIE" | "MANGA";
  episodes: string;
  episodesCount: number;
  airingStatus: "RELEASED" | "ONGOING" | "ANNOUNCED";
  ageRating: "G" | "PG" | "PG13" | "R" | "R18";
  source: "ORIGINAL" | "MANGA" | "LIGHT_NOVEL" | "VISUAL_NOVEL" | "NOVEL";
  popularity: number;
  logline: string;
  catalogUpdatedAt: string;
  genres: string[];
  studios: string[];
  tags: string[];
  theme: SeedTheme;
  coverMotif:
    | "EVA"
    | "FRIEREN"
    | "STEINS"
    | "AOT"
    | "BEBOP"
    | "MONSTER"
    | "DEFAULT";
  editorialReview: SeedEditorialReview;
  characters: SeedCharacter[];
};

type SeedData = {
  titles: SeedTitle[];
};

const seedData = JSON.parse(
  readFileSync(new URL("./seed-data.json", import.meta.url), "utf8"),
) as SeedData;

function titleInput(title: SeedTitle) {
  return {
    slug: title.slug,
    kind: title.kind,
    title: title.title,
    original: title.original,
    romaji: title.romaji,
    year: title.year,
    season: title.season,
    format: title.format,
    episodes: title.episodes,
    episodesCount: title.episodesCount,
    airingStatus: title.airingStatus,
    ageRating: title.ageRating,
    source: title.source,
    popularity: title.popularity,
    logline: title.logline,
    order: title.order,
    publishStatus: title.publishStatus,
    exhibitStatus: title.exhibitStatus,
    onShelf: title.onShelf,
    coverImageUrl: title.coverImageUrl ?? null,
    coverMotif: title.coverMotif,
    catalogUpdatedAt: new Date(`${title.catalogUpdatedAt}T00:00:00.000Z`),
    themeBg: title.theme.bg,
    themeInk: title.theme.ink,
    themeAccent: title.theme.accent,
    themeAccent2: title.theme.accent2,
    themeSurface: title.theme.surface,
    themeMuted: title.theme.muted,
  };
}

function createSeedClient(): PrismaClient {
  const databaseUrl = process.env["DATABASE_URL"];

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to seed the database.");
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });
}

async function seed(): Promise<void> {
  const prisma = createSeedClient();

  try {
    for (const title of seedData.titles) {
      await prisma.$transaction(async (tx) => {
        const savedTitle = await tx.title.upsert({
          where: { slug: title.slug },
          create: titleInput(title),
          update: titleInput(title),
        });

        await tx.titleTag.deleteMany({ where: { titleId: savedTitle.id } });
        await tx.titleGenre.deleteMany({ where: { titleId: savedTitle.id } });
        await tx.titleStudio.deleteMany({ where: { titleId: savedTitle.id } });
        await tx.titleCharacter.deleteMany({
          where: { titleId: savedTitle.id },
        });
        await tx.editorialReview.deleteMany({
          where: { titleId: savedTitle.id },
        });

        for (const [position, name] of title.genres.entries()) {
          const genre = await tx.genre.upsert({
            where: { name },
            create: { name },
            update: {},
          });

          await tx.titleGenre.create({
            data: {
              titleId: savedTitle.id,
              genreId: genre.id,
              position,
            },
          });
        }

        for (const [position, name] of title.studios.entries()) {
          const studio = await tx.studio.upsert({
            where: { name },
            create: { name },
            update: {},
          });

          await tx.titleStudio.create({
            data: {
              titleId: savedTitle.id,
              studioId: studio.id,
              position,
            },
          });
        }

        for (const [position, name] of title.tags.entries()) {
          const tag = await tx.tag.upsert({
            where: { name },
            create: { name },
            update: {},
          });

          await tx.titleTag.create({
            data: {
              titleId: savedTitle.id,
              tagId: tag.id,
              position,
            },
          });
        }

        if (title.characters.length > 0) {
          await tx.titleCharacter.createMany({
            data: title.characters.map((character, position) => ({
              titleId: savedTitle.id,
              ...character,
              imageUrl: character.imageUrl ?? null,
              position,
            })),
          });
        }

        const review = title.editorialReview;
        await tx.editorialReview.create({
          data: {
            titleId: savedTitle.id,
            score: review.score,
            headline: review.headline,
            note: review.note,
            finishedAt: new Date(`${review.finishedAt}T00:00:00.000Z`),
            axes: {
              create: review.axes.map((axis, position) => ({
                label: axis.label,
                value: axis.value,
                position,
              })),
            },
          },
        });
      });
    }

    await prisma.tag.deleteMany({ where: { titles: { none: {} } } });
    await prisma.genre.deleteMany({ where: { titles: { none: {} } } });
    await prisma.studio.deleteMany({ where: { titles: { none: {} } } });

    const titleCount = await prisma.title.count();
    const tagCount = await prisma.tag.count();
    const genreCount = await prisma.genre.count();
    const studioCount = await prisma.studio.count();
    console.log(
      `Seeded ${seedData.titles.length} titles (${titleCount} in database, ${tagCount} tags, ${genreCount} genres, ${studioCount} studios).`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

await seed();
