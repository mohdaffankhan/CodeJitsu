-- Catalog problems: slug, display order, typed signature, hints as a list.
ALTER TABLE "Problem" ADD COLUMN "slug" TEXT,
ADD COLUMN "position" INTEGER,
ADD COLUMN "signature" JSONB;

-- Existing single-string hints become a one-element list.
ALTER TABLE "Problem" ALTER COLUMN "hints" TYPE TEXT[]
  USING CASE WHEN "hints" IS NULL OR "hints" = '' THEN ARRAY[]::TEXT[] ELSE ARRAY["hints"] END;
ALTER TABLE "Problem" ALTER COLUMN "hints" SET DEFAULT ARRAY[]::TEXT[];

CREATE UNIQUE INDEX "Problem_slug_key" ON "Problem"("slug");
CREATE INDEX "Problem_position_idx" ON "Problem"("position");

-- Featured playlists are public; problems inside a playlist keep an order.
ALTER TABLE "Playlist" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "Playlist_isPublic_idx" ON "Playlist"("isPublic");
ALTER TABLE "ProblemInPlaylist" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;
