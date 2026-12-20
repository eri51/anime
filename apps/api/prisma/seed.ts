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

type SeedAuthor = {
  slug: string;
  name: string;
  originalName: string;
  bio?: string | null;
  birthDate?: string | null;
  deathDate?: string | null;
  imageUrl?: string | null;
};

type SeedAuthorLink = {
  slug: string;
  role: "AUTHOR" | "ARTIST" | "ORIGINAL_CREATOR" | "DIRECTOR" | "SCREENWRITER";
};

type SeedFranchise = {
  slug: string;
  title: string;
  original: string;
  description?: string | null;
  coverImageUrl?: string | null;
  parts: Array<{
    titleSlug: string;
    partLabel?: string | null;
    position: number;
  }>;
};

type SeedTitle = {
  slug: string;
  kind: "ANIME" | "MANGA";
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  exhibitStatus: "READY" | "IN_PROGRESS";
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
  characters: SeedCharacter[];
  authors?: SeedAuthorLink[];
};

type SeedData = {
  titles: SeedTitle[];
  authors?: SeedAuthor[];
  franchises?: SeedFranchise[];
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
    publishStatus: title.publishStatus,
    exhibitStatus: title.exhibitStatus,
    coverImageUrl: title.coverImageUrl ?? null,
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
    for (const author of seedData.authors ?? []) {
      const data = {
        slug: author.slug,
        name: author.name,
        originalName: author.originalName,
        bio: author.bio ?? null,
        birthDate: author.birthDate
          ? new Date(`${author.birthDate}T00:00:00.000Z`)
          : null,
        deathDate: author.deathDate
          ? new Date(`${author.deathDate}T00:00:00.000Z`)
          : null,
        imageUrl: author.imageUrl ?? null,
      };

      await prisma.author.upsert({
        where: { slug: author.slug },
        create: data,
        update: data,
      });
    }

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
        await tx.titleAuthor.deleteMany({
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

        for (const [position, character] of title.characters.entries()) {
          const globalCharacter = await tx.character.upsert({
            where: { slug: character.slug },
            create: {
              slug: character.slug,
              name: character.name,
              originalName: character.originalName,
              bio: character.note,
              imageUrl: character.imageUrl ?? null,
            },
            update: {
              name: character.name,
              originalName: character.originalName,
              imageUrl: character.imageUrl ?? null,
            },
          });

          await tx.titleCharacter.create({
            data: {
              titleId: savedTitle.id,
              characterId: globalCharacter.id,
              role: character.role,
              spec: character.spec,
              accent: character.accent,
              quote: character.quote,
              note: character.note,
              position,
            },
          });
        }

        for (const [position, link] of (title.authors ?? []).entries()) {
          const author = await tx.author.findUnique({
            where: { slug: link.slug },
          });

          if (!author) {
            throw new Error(`Unknown seed author ${link.slug}`);
          }

          await tx.titleAuthor.create({
            data: {
              titleId: savedTitle.id,
              authorId: author.id,
              role: link.role,
              position,
            },
          });
        }
      });
    }

    for (const franchise of seedData.franchises ?? []) {
      const savedFranchise = await prisma.franchise.upsert({
        where: { slug: franchise.slug },
        create: {
          slug: franchise.slug,
          title: franchise.title,
          original: franchise.original,
          description: franchise.description ?? null,
          coverImageUrl: franchise.coverImageUrl ?? null,
        },
        update: {
          title: franchise.title,
          original: franchise.original,
          description: franchise.description ?? null,
          coverImageUrl: franchise.coverImageUrl ?? null,
        },
      });

      await prisma.titleFranchise.deleteMany({
        where: { franchiseId: savedFranchise.id },
      });

      for (const part of franchise.parts) {
        const title = await prisma.title.findUnique({
          where: { slug: part.titleSlug },
        });

        if (!title) {
          throw new Error(`Unknown seed franchise title ${part.titleSlug}`);
        }

        await prisma.titleFranchise.create({
          data: {
            titleId: title.id,
            franchiseId: savedFranchise.id,
            position: part.position,
            partLabel: part.partLabel ?? null,
          },
        });
      }
    }

    await prisma.tag.deleteMany({ where: { titles: { none: {} } } });
    await prisma.genre.deleteMany({ where: { titles: { none: {} } } });
    await prisma.studio.deleteMany({ where: { titles: { none: {} } } });

    const titleCount = await prisma.title.count();
    const tagCount = await prisma.tag.count();
    const genreCount = await prisma.genre.count();
    const studioCount = await prisma.studio.count();
    const authorCount = await prisma.author.count();
    const characterCount = await prisma.character.count();
    const franchiseCount = await prisma.franchise.count();
    console.log(
      `Seeded ${seedData.titles.length} titles (${titleCount} in database, ${tagCount} tags, ${genreCount} genres, ${studioCount} studios, ${authorCount} authors, ${characterCount} characters, ${franchiseCount} franchises).`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

await seed();
