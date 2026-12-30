import db from "db"
import type {Role} from "types"
import {assertCanAcceptShowParticipation} from "src/lib/artistAccessDb"
import {
  hashShowInviteToken,
  PARTICIPATION_ACCEPTED,
  PARTICIPATION_DECLINED,
  PARTICIPATION_PENDING,
  showInviteUnavailableReason,
} from "src/lib/showInvite"

type ParticipationRef = {
  token?: string
  showArtistId?: number
}

export async function loadShowParticipationForActor(
  ref: ParticipationRef,
  userId: number,
  role: Role,
) {
  const invite = ref.token
    ? await db.showArtistInvite.findUnique({
        where: {tokenHash: hashShowInviteToken(ref.token)},
        include: {
          showArtist: {
            include: {
              artist: {select: {id: true, slug: true, displayName: true}},
              show: {
                select: {
                  id: true,
                  title: true,
                  startsAt: true,
                  venue: {select: {name: true}},
                },
              },
            },
          },
        },
      })
    : ref.showArtistId
      ? await db.showArtistInvite.findUnique({
          where: {showArtistId: ref.showArtistId},
          include: {
            showArtist: {
              include: {
                artist: {select: {id: true, slug: true, displayName: true}},
                show: {
                  select: {
                    id: true,
                    title: true,
                    startsAt: true,
                    venue: {select: {name: true}},
                  },
                },
              },
            },
          },
        })
      : null

  if (ref.token && !invite) throw new Error("Invite not found")

  const showArtist =
    invite?.showArtist ??
    (ref.showArtistId
      ? await db.showArtist.findUnique({
          where: {id: ref.showArtistId},
          include: {
            artist: {select: {id: true, slug: true, displayName: true}},
            show: {
              select: {
                id: true,
                title: true,
                startsAt: true,
                venue: {select: {name: true}},
              },
            },
          },
        })
      : null)

  if (!showArtist) throw new Error("Invite not found")

  if (invite) {
    const unavailable = showInviteUnavailableReason(invite)
    if (unavailable) throw new Error(unavailable)
  }

  if (showArtist.participationStatus !== PARTICIPATION_PENDING) {
    throw new Error("This participation is no longer pending")
  }

  await assertCanAcceptShowParticipation(userId, role, showArtist.artistId)

  return {invite, showArtist}
}

export async function setShowParticipation(
  showArtistId: number,
  inviteId: number | undefined,
  status: typeof PARTICIPATION_ACCEPTED | typeof PARTICIPATION_DECLINED,
) {
  const now = new Date()
  await db.$transaction([
    db.showArtist.update({
      where: {id: showArtistId},
      data: {
        participationStatus: status,
        acceptedAt: status === PARTICIPATION_ACCEPTED ? now : null,
      },
    }),
    ...(inviteId
      ? [
          db.showArtistInvite.update({
            where: {id: inviteId},
            data: {consumedAt: now},
          }),
        ]
      : []),
  ])
}
