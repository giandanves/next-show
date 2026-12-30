-- AlterTable
ALTER TABLE "User" ADD COLUMN "emailVerifiedAt" TIMESTAMP(3);

-- Existing accounts keep working; new signups start unverified.
UPDATE "User" SET "emailVerifiedAt" = CURRENT_TIMESTAMP WHERE "emailVerifiedAt" IS NULL;

-- AlterTable
ALTER TABLE "ShowArtistInvite" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "ShowArtistInvite" ADD COLUMN "artistId" INTEGER;
ALTER TABLE "ShowArtistInvite" ALTER COLUMN "tokenHash" DROP NOT NULL;

-- Bind existing invites to the artist on the participation row.
UPDATE "ShowArtistInvite" AS invite
SET "artistId" = link."artistId"
FROM "ShowArtist" AS link
WHERE link."id" = invite."showArtistId";

ALTER TABLE "ShowArtistInvite" ALTER COLUMN "artistId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "ShowArtistInvite_artistId_idx" ON "ShowArtistInvite"("artistId");

-- AddForeignKey
ALTER TABLE "ShowArtistInvite" ADD CONSTRAINT "ShowArtistInvite_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "Artist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
