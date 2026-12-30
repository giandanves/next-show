import {Ctx} from "blitz"
import {AcceptShowParticipation} from "src/app/artists/validations"
import {requireAuthenticated} from "src/lib/sessionGuards"
import {PARTICIPATION_ACCEPTED} from "src/lib/showInvite"
import {loadShowParticipationForActor, setShowParticipation} from "../showParticipation"

export default async function acceptShowParticipation(input: unknown, ctx: Ctx) {
  const {userId, role} = requireAuthenticated(ctx)
  const data = AcceptShowParticipation.parse(input)
  const {invite, showArtist} = await loadShowParticipationForActor(data, userId, role)
  await setShowParticipation(showArtist.id, invite?.id, PARTICIPATION_ACCEPTED)
  return {ok: true, showId: showArtist.showId, artistId: showArtist.artistId}
}
