import {Ctx} from "blitz"
import db from "db"
import {CreateArtist} from "../validations"
import {assertCreatorEmailVerified} from "src/lib/emailVerificationDb"
import {initialPublicationStatus} from "src/lib/publicationStatus"
import {requireCreatorOrAdmin} from "src/lib/sessionGuards"

export default async function createArtist(input: unknown, ctx: Ctx) {
  const {userId, role} = requireCreatorOrAdmin(ctx)
  await assertCreatorEmailVerified(userId, role)
  const data = CreateArtist.parse(input)

  return db.artist.create({
    data: {
      slug: data.slug,
      displayName: data.displayName,
      profilePictureUrl: data.profilePictureUrl || null,
      socialLinks: data.socialLinks?.trim() || null,
      ownerUserId: userId,
      publicationStatus: initialPublicationStatus(role),
    },
    select: {id: true, slug: true, publicationStatus: true},
  })
}
