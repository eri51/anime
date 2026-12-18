-- AlterTable
ALTER TABLE "Title" ADD COLUMN     "catalogUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "Title_publishStatus_kind_catalogUpdatedAt_idx" ON "Title"("publishStatus", "kind", "catalogUpdatedAt");
