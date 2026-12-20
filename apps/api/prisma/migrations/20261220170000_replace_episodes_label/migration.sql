-- Replace the free-form episode label with the number of released episodes.
ALTER TABLE "Title" ADD COLUMN "releasedEpisodesCount" INTEGER;

UPDATE "Title"
SET "releasedEpisodesCount" = "episodesCount"
WHERE "airingStatus" = 'ONGOING';

ALTER TABLE "Title" DROP COLUMN "episodes";
