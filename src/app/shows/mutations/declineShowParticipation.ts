import {Ctx} from "blitz"
import {DeclineShowParticipation} from "src/app/artists/validations"
import {requireAuthenticated} from "src/lib/sessionGuards"
import {PARTICIPATION_DECLINED} from "src/lib/showInvite"
import {loadShowParticipationForActor, setShowParticipation} from "../showParticipation"

export default async function declineShowParticipation(input: unknown, ctx: Ctx) {
  const {userId, role} = requireAuthenticated(ctx)
  const data = DeclineShowParticipation.parse(input)
  const {invite, showArtist} = await loadShowParticipationForActor(data, userId, role)
  await setShowParticipation(showArtist.id, invite?.id, PARTICIPATION_DECLINED)
  return {ok: true, showId: showArtist.showId, artistId: showArtist.artistId}
}
