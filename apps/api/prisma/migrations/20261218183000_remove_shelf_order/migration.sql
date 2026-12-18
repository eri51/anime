-- Drop old shelf/order indexes
DROP INDEX "Title_publishStatus_exhibitStatus_order_idx";
DROP INDEX "Title_publishStatus_onShelf_order_idx";
DROP INDEX "Title_publishStatus_kind_order_idx";
DROP INDEX "Title_publishStatus_kind_onShelf_order_idx";

-- AlterTable
ALTER TABLE "Title"
DROP COLUMN "order",
DROP COLUMN "onShelf";

-- CreateIndex
CREATE INDEX "Title_publishStatus_exhibitStatus_idx" ON "Title"("publishStatus", "exhibitStatus");

-- CreateIndex
CREATE INDEX "Title_publishStatus_kind_idx" ON "Title"("publishStatus", "kind");
