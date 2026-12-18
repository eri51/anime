-- CreateEnum
CREATE TYPE "MediaKind" AS ENUM ('ANIME', 'MANGA');

-- AlterTable
ALTER TABLE "Title" ADD COLUMN     "kind" "MediaKind" NOT NULL DEFAULT 'ANIME';

-- CreateIndex
CREATE INDEX "Title_publishStatus_kind_order_idx" ON "Title"("publishStatus", "kind", "order");

-- CreateIndex
CREATE INDEX "Title_publishStatus_kind_onShelf_order_idx" ON "Title"("publishStatus", "kind", "onShelf", "order");
