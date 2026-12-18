-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ExhibitStatus" AS ENUM ('READY', 'IN_PROGRESS');

-- CreateEnum
CREATE TYPE "TitleFormat" AS ENUM ('TV_SERIES', 'MOVIE', 'MANGA');

-- CreateEnum
CREATE TYPE "CoverMotif" AS ENUM ('EVA', 'FRIEREN', 'STEINS', 'AOT', 'BEBOP', 'MONSTER');

-- CreateTable
CREATE TABLE "Title" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "original" TEXT NOT NULL,
    "romaji" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "format" "TitleFormat" NOT NULL,
    "episodes" TEXT NOT NULL,
    "logline" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "publishStatus" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "exhibitStatus" "ExhibitStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "coverMotif" "CoverMotif" NOT NULL,
    "themeBg" TEXT NOT NULL,
    "themeInk" TEXT NOT NULL,
    "themeAccent" TEXT NOT NULL,
    "themeAccent2" TEXT NOT NULL,
    "themeSurface" TEXT NOT NULL,
    "themeMuted" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Title_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TitleTag" (
    "titleId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TitleTag_pkey" PRIMARY KEY ("titleId","tagId")
);

-- CreateTable
CREATE TABLE "TitleCharacter" (
    "titleId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "spec" TEXT NOT NULL,
    "accent" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TitleCharacter_pkey" PRIMARY KEY ("titleId","slug")
);

-- CreateTable
CREATE TABLE "EditorialReview" (
    "id" TEXT NOT NULL,
    "titleId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "headline" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "finishedAt" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EditorialReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EditorialReviewAxis" (
    "id" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "EditorialReviewAxis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Title_slug_key" ON "Title"("slug");

-- CreateIndex
CREATE INDEX "Title_publishStatus_exhibitStatus_order_idx" ON "Title"("publishStatus", "exhibitStatus", "order");

-- CreateIndex
CREATE INDEX "Title_slug_idx" ON "Title"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_name_key" ON "Tag"("name");

-- CreateIndex
CREATE INDEX "TitleTag_tagId_idx" ON "TitleTag"("tagId");

-- CreateIndex
CREATE UNIQUE INDEX "TitleTag_titleId_position_key" ON "TitleTag"("titleId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "TitleCharacter_titleId_position_key" ON "TitleCharacter"("titleId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "EditorialReview_titleId_key" ON "EditorialReview"("titleId");

-- CreateIndex
CREATE UNIQUE INDEX "EditorialReviewAxis_reviewId_position_key" ON "EditorialReviewAxis"("reviewId", "position");

-- AddForeignKey
ALTER TABLE "TitleTag" ADD CONSTRAINT "TitleTag_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleTag" ADD CONSTRAINT "TitleTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleCharacter" ADD CONSTRAINT "TitleCharacter_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorialReview" ADD CONSTRAINT "EditorialReview_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorialReviewAxis" ADD CONSTRAINT "EditorialReviewAxis_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "EditorialReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;
