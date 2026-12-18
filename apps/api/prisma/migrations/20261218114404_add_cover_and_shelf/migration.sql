-- AlterEnum
ALTER TYPE "CoverMotif" ADD VALUE 'DEFAULT';

-- AlterTable
ALTER TABLE "Title" ADD COLUMN     "coverImageUrl" TEXT,
ADD COLUMN     "onShelf" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Title_publishStatus_onShelf_order_idx" ON "Title"("publishStatus", "onShelf", "order");
