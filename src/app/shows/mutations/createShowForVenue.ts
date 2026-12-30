import {Ctx} from "blitz"
import db from "db"
import {CreateVenueShow} from "src/app/artists/validations"
import {loadArtistAccessInput} from "src/lib/artistAccessDb"
import {canEditArtist} from "src/lib/artistAccess"
import {
  createShowInviteToken,
  PARTICIPATION_ACCEPTED,
  PARTICIPATION_PENDING,
  showInviteExpiresAt,
  showInviteUrl,
} from "src/lib/showInvite"
import {requireCreatorOrAdmin} from "src/lib/sessionGuards"
import {assertCanEditVenue} from "src/lib/venueAccessDb"

export default async function createShowForVenue(input: unknown, ctx: Ctx) {
  const {userId, role} = requireCreatorOrAdmin(ctx)
  const data = CreateVenueShow.parse(input)
  await assertCanEditVenue(userId, role, data.venueId)

  const startsAt = new Date(data.startsAt)
  if (Number.isNaN(startsAt.getTime())) throw new Error("Invalid startsAt date")

  const artistIds = Array.from(new Set(data.artistIds))
  const venue = await db.venue.findUnique({
    where: {id: data.venueId},
    select: {
      id: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      region: true,
      postalCode: true,
      country: true,
    },
  })
  if (!venue) throw new Error("Venue not found")

  const artists = await db.artist.findMany({
    where: {id: {in: artistIds}},
    select: {id: true, slug: true, displayName: true},
  })
  if (artists.length !== artistIds.length) throw new Error("One or more artists were not found")

  const now = new Date()
  const show = await db.show.create({
    data: {
      title: data.title,
      startsAt,
      ticketPurchaseUrl: data.ticketPurchaseUrl,
      venueId: venue.id,
      addressLine1: venue.addressLine1,
      addressLine2: venue.addressLine2,
      city: venue.city,
      region: venue.region,
      postalCode: venue.postalCode,
      country: venue.country,
      createdByUserId: userId,
    },
  })

  const invites: {
    artistId: number
    artistName: string
    showArtistId: number
    inviteUrl: string
  }[] = []

  for (let i = 0; i < artistIds.length; i++) {
    const artistId = artistIds[i]
    const artist = artists.find((a) => a.id === artistId)!
    const access = await loadArtistAccessInput(userId, role, artistId)
    const autoAccept = Boolean(access && canEditArtist(access))

    const link = await db.showArtist.create({
      data: {
        showId: show.id,
        artistId,
        displayOrder: i,
        participationStatus: autoAccept ? PARTICIPATION_ACCEPTED : PARTICIPATION_PENDING,
        acceptedAt: autoAccept ? now : null,
      },
    })

    if (!autoAccept) {
      const {token, tokenHash} = createShowInviteToken()
      await db.showArtistInvite.create({
        data: {
          tokenHash,
          expiresAt: showInviteExpiresAt(now),
          showArtistId: link.id,
          artistId,
          invitedByUserId: userId,
        },
      })
      invites.push({
        artistId,
        artistName: artist.displayName ?? artist.slug,
        showArtistId: link.id,
        inviteUrl: showInviteUrl(token),
      })
    }
  }

  return {id: show.id, invites}
}
