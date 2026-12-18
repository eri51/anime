-- CreateEnum
CREATE TYPE "AiringStatus" AS ENUM ('RELEASED', 'ONGOING', 'ANNOUNCED');

-- CreateEnum
CREATE TYPE "AgeRating" AS ENUM ('G', 'PG', 'PG13', 'R', 'R18');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('ORIGINAL', 'MANGA', 'LIGHT_NOVEL', 'VISUAL_NOVEL', 'NOVEL');

-- AlterTable
ALTER TABLE "Title" ADD COLUMN     "ageRating" "AgeRating" NOT NULL DEFAULT 'PG13',
ADD COLUMN     "airingStatus" "AiringStatus" NOT NULL DEFAULT 'RELEASED',
ADD COLUMN     "episodesCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "popularity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "source" "SourceType" NOT NULL DEFAULT 'ORIGINAL';

-- CreateTable
CREATE TABLE "Studio" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Studio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TitleStudio" (
    "titleId" TEXT NOT NULL,
    "studioId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TitleStudio_pkey" PRIMARY KEY ("titleId","studioId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Studio_name_key" ON "Studio"("name");

-- CreateIndex
CREATE INDEX "TitleStudio_studioId_idx" ON "TitleStudio"("studioId");

-- CreateIndex
CREATE UNIQUE INDEX "TitleStudio_titleId_position_key" ON "TitleStudio"("titleId", "position");

-- AddForeignKey
ALTER TABLE "TitleStudio" ADD CONSTRAINT "TitleStudio_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleStudio" ADD CONSTRAINT "TitleStudio_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
