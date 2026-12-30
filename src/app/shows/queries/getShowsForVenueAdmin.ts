import {Ctx} from "blitz"
import db from "db"
import {requireCreatorOrAdmin} from "src/lib/sessionGuards"
import {assertCanEditVenue} from "src/lib/venueAccessDb"

export default async function getShowsForVenueAdmin({venueId}: {venueId: number}, ctx: Ctx) {
  const {userId, role} = requireCreatorOrAdmin(ctx)
  await assertCanEditVenue(userId, role, venueId)

  return db.show.findMany({
    where: {venueId},
    orderBy: {startsAt: "asc"},
    select: {
      id: true,
      title: true,
      startsAt: true,
      ticketPurchaseUrl: true,
      artistLinks: {
        orderBy: [{displayOrder: "asc"}, {id: "asc"}],
        select: {
          participationStatus: true,
          artist: {select: {id: true, slug: true, displayName: true}},
        },
      },
    },
  })
}
