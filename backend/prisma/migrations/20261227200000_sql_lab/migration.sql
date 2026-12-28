-- SQL lab: problems can be code problems (judged on Codebox) or SQL problems
-- (judged in-process on PGlite against hidden datasets).
CREATE TYPE "ProblemKind" AS ENUM ('CODE', 'SQL');

ALTER TABLE "Problem"
  ADD COLUMN "kind" "ProblemKind" NOT NULL DEFAULT 'CODE',
  ADD COLUMN "sqlSpec" JSONB;

CREATE INDEX "Problem_kind_position_idx" ON "Problem"("kind", "position");
