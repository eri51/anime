-- CreateEnum
CREATE TYPE "AuthorRole" AS ENUM ('AUTHOR', 'ARTIST', 'ORIGINAL_CREATOR', 'DIRECTOR', 'SCREENWRITER');

-- CreateTable
CREATE TABLE "Franchise" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "original" TEXT NOT NULL,
    "description" TEXT,
    "coverImageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Franchise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TitleFranchise" (
    "titleId" TEXT NOT NULL,
    "franchiseId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "partLabel" TEXT,

    CONSTRAINT "TitleFranchise_pkey" PRIMARY KEY ("titleId","franchiseId")
);

-- CreateTable
CREATE TABLE "Author" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "bio" TEXT,
    "birthDate" DATE,
    "deathDate" DATE,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Author_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TitleAuthor" (
    "titleId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "role" "AuthorRole" NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TitleAuthor_pkey" PRIMARY KEY ("titleId","authorId","role")
);

-- CreateTable
CREATE TABLE "Character" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "bio" TEXT,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Character_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Franchise_slug_key" ON "Franchise"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TitleFranchise_franchiseId_position_key" ON "TitleFranchise"("franchiseId", "position");

-- CreateIndex
CREATE INDEX "TitleFranchise_titleId_idx" ON "TitleFranchise"("titleId");

-- CreateIndex
CREATE UNIQUE INDEX "Author_slug_key" ON "Author"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TitleAuthor_titleId_position_key" ON "TitleAuthor"("titleId", "position");

-- CreateIndex
CREATE INDEX "TitleAuthor_authorId_idx" ON "TitleAuthor"("authorId");

-- CreateIndex
CREATE UNIQUE INDEX "Character_slug_key" ON "Character"("slug");

-- Migrate existing per-title characters into global Character rows.
INSERT INTO "Character" ("id", "slug", "name", "originalName", "bio", "imageUrl", "createdAt", "updatedAt")
SELECT
    'legacy-' || md5(tc."slug"),
    tc."slug",
    tc."name",
    tc."originalName",
    tc."note",
    tc."imageUrl",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT ON ("slug") *
    FROM "TitleCharacter"
    ORDER BY "slug", "position"
) tc;

-- Rebuild TitleCharacter as a relation to Character, preserving title-specific data.
CREATE TABLE "TitleCharacter_new" (
    "titleId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "spec" TEXT NOT NULL,
    "accent" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TitleCharacter_new_pkey" PRIMARY KEY ("titleId","characterId")
);

INSERT INTO "TitleCharacter_new" ("titleId", "characterId", "role", "spec", "accent", "quote", "note", "position")
SELECT tc."titleId", c."id", tc."role", tc."spec", tc."accent", tc."quote", tc."note", tc."position"
FROM "TitleCharacter" tc
JOIN "Character" c ON c."slug" = tc."slug";

DROP TABLE "TitleCharacter";

ALTER TABLE "TitleCharacter_new" RENAME TO "TitleCharacter";
ALTER TABLE "TitleCharacter" RENAME CONSTRAINT "TitleCharacter_new_pkey" TO "TitleCharacter_pkey";

CREATE UNIQUE INDEX "TitleCharacter_titleId_position_key" ON "TitleCharacter"("titleId", "position");
CREATE INDEX "TitleCharacter_characterId_idx" ON "TitleCharacter"("characterId");

-- AddForeignKey
ALTER TABLE "TitleFranchise" ADD CONSTRAINT "TitleFranchise_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleFranchise" ADD CONSTRAINT "TitleFranchise_franchiseId_fkey" FOREIGN KEY ("franchiseId") REFERENCES "Franchise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleAuthor" ADD CONSTRAINT "TitleAuthor_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleAuthor" ADD CONSTRAINT "TitleAuthor_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleCharacter" ADD CONSTRAINT "TitleCharacter_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleCharacter" ADD CONSTRAINT "TitleCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;
