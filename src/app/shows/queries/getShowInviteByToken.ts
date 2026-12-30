import {Ctx} from "blitz"
import {requireAuthenticated} from "src/lib/sessionGuards"
import {loadShowParticipationForActor} from "../showParticipation"

export default async function getShowInviteByToken({token}: {token: string}, ctx: Ctx) {
  const {userId, role} = requireAuthenticated(ctx)
  const {showArtist} = await loadShowParticipationForActor({token}, userId, role)
  return {
    showArtistId: showArtist.id,
    participationStatus: showArtist.participationStatus,
    artist: showArtist.artist,
    show: showArtist.show,
  }
}
