"use client"

import Link from "next/link"
import {Suspense} from "react"
import {useQuery} from "@blitzjs/rpc"
import getPendingShowInvites from "src/app/shows/queries/getPendingShowInvites"
import {formatShowDateTime} from "src/lib/showFormatting"
import {PendingInviteActions} from "../components/PendingInviteActions"
import {ui} from "../ui"

function PendingInvites() {
  const [invites, {refetch}] = useQuery(getPendingShowInvites, null)

  return (
    <>
      <h1 className={ui.h1}>Convites de shows</h1>
      <p className={ui.hint}>
        Aceite ou recuse enquanto estiver logado como owner ou EDITOR do artista.
      </p>
      {(invites ?? []).length === 0 ? (
        <p className={ui.hint}>Nenhum convite pendente.</p>
      ) : (
        <table className={ui.table}>
          <thead>
            <tr>
              <th className={ui.th}>Show</th>
              <th className={ui.th}>Artista</th>
              <th className={ui.th}>Data</th>
              <th className={ui.th} />
            </tr>
          </thead>
          <tbody>
            {(invites ?? []).map((invite) => (
              <tr key={invite.showArtistId}>
                <td className={ui.td}>
                  <Link href={`/shows/${invite.show.id}`}>{invite.show.title ?? "Show"}</Link>
                  {invite.show.venue?.name ? ` · ${invite.show.venue.name}` : ""}
                </td>
                <td className={ui.td}>{invite.artist.displayName ?? invite.artist.slug}</td>
                <td className={ui.td}>{formatShowDateTime(new Date(invite.show.startsAt))}</td>
                <td className={ui.td}>
                  <PendingInviteActions
                    showArtistId={invite.showArtistId}
                    onDone={() => refetch()}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

export default function AdminInvitesPage() {
  return (
    <Suspense fallback={<p className={ui.hint}>Carregando convites…</p>}>
      <PendingInvites />
    </Suspense>
  )
}
