import {Ctx} from "blitz"
import db from "db"
import {isPlatformAdmin} from "src/lib/artistAccess"
import {requireAuthenticated} from "src/lib/sessionGuards"
import {PARTICIPATION_PENDING} from "src/lib/showInvite"

/** Pending invites for artists the logged-in user owns or edits. ADMIN sees all. */
export default async function getPendingShowInvites(_: null, ctx: Ctx) {
  const {userId, role} = requireAuthenticated(ctx)

  const artistFilter = isPlatformAdmin(role)
    ? undefined
    : {
        OR: [{ownerUserId: userId}, {members: {some: {userId, role: "EDITOR"}}}],
      }

  const links = await db.showArtist.findMany({
    where: {
      participationStatus: PARTICIPATION_PENDING,
      artist: artistFilter,
    },
    orderBy: {show: {startsAt: "asc"}},
    select: {
      id: true,
      participationStatus: true,
      artist: {select: {id: true, slug: true, displayName: true}},
      show: {
        select: {
          id: true,
          title: true,
          startsAt: true,
          venue: {select: {name: true}},
        },
      },
      invite: {select: {expiresAt: true, consumedAt: true}},
    },
  })

  const now = new Date()
  return links
    .filter((link) => {
      if (!link.invite) return true
      if (link.invite.consumedAt) return false
      return link.invite.expiresAt >= now
    })
    .map((link) => ({
      showArtistId: link.id,
      participationStatus: link.participationStatus,
      artist: link.artist,
      show: link.show,
      expiresAt: link.invite?.expiresAt ?? null,
    }))
}
