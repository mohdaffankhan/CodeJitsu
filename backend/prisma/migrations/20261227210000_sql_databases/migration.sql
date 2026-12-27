-- Sample databases offered in the SQL playground.
CREATE TABLE "SqlDatabase" (
    "name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "setup" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SqlDatabase_pkey" PRIMARY KEY ("name")
);
