-- CreateEnum
CREATE TYPE "UserActionType" AS ENUM ('ACCOUNT_REGISTERED', 'SIGNED_IN', 'SIGNED_OUT', 'LIBRARY_ADDED', 'LIBRARY_STATUS_CHANGED', 'LIBRARY_PROGRESS_UPDATED', 'LIBRARY_DATES_UPDATED', 'LIBRARY_REMOVED', 'RATING_SAVED', 'RATING_REMOVED');

-- CreateTable
CREATE TABLE "UserAction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "UserActionType" NOT NULL,
    "titleId" TEXT,
    "fromStatus" "LibraryStatus",
    "toStatus" "LibraryStatus",
    "progress" INTEGER,
    "startedAt" DATE,
    "finishedAt" DATE,
    "ratingBefore" DOUBLE PRECISION,
    "ratingAfter" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserAction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserAction_userId_createdAt_idx" ON "UserAction"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "UserAction_titleId_idx" ON "UserAction"("titleId");

-- AddForeignKey
ALTER TABLE "UserAction" ADD CONSTRAINT "UserAction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAction" ADD CONSTRAINT "UserAction_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE SET NULL ON UPDATE CASCADE;
