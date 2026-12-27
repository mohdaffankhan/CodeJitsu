-- CreateEnum
CREATE TYPE "TutorRole" AS ENUM ('USER', 'ASSISTANT');

-- CreateEnum
CREATE TYPE "TutorAction" AS ENUM ('HINT', 'DEBUG', 'EXPLAIN_PROBLEM', 'CONCEPT', 'REVIEW', 'SOLUTION', 'CHAT');

-- AlterTable
ALTER TABLE "TestCase" ADD COLUMN     "isSample" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "TutorMessage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,
    "role" "TutorRole" NOT NULL,
    "action" "TutorAction" NOT NULL,
    "content" TEXT NOT NULL,
    "hintLevel" INTEGER,
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "flagReason" TEXT,
    "blocked" BOOLEAN NOT NULL DEFAULT false,
    "cached" BOOLEAN NOT NULL DEFAULT false,
    "model" TEXT,
    "inputTokens" INTEGER,
    "cachedTokens" INTEGER,
    "outputTokens" INTEGER,
    "costUsd" DOUBLE PRECISION,
    "latencyMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TutorMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TutorMessage_userId_problemId_createdAt_idx" ON "TutorMessage"("userId", "problemId", "createdAt");

-- CreateIndex
CREATE INDEX "TutorMessage_createdAt_idx" ON "TutorMessage"("createdAt");

-- CreateIndex
CREATE INDEX "TutorMessage_flagged_idx" ON "TutorMessage"("flagged");

-- CreateIndex
CREATE INDEX "TestCase_problemId_idx" ON "TestCase"("problemId");

-- AddForeignKey
ALTER TABLE "TutorMessage" ADD CONSTRAINT "TutorMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TutorMessage" ADD CONSTRAINT "TutorMessage_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Backfill: existing problems had no notion of sample tests. Expose the first two
-- test cases of every problem as samples; the rest stay hidden.
UPDATE "TestCase" AS t
SET "isSample" = true
FROM (
  SELECT "id", ROW_NUMBER() OVER (PARTITION BY "problemId" ORDER BY "createdAt", "id") AS rn
  FROM "TestCase"
) AS ranked
WHERE t."id" = ranked."id" AND ranked.rn <= 2;
