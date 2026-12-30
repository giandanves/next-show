"use client"

import Link from "next/link"
import {Suspense} from "react"
import {useParams} from "next/navigation"
import {useQuery} from "@blitzjs/rpc"
import getVenueForAdmin from "src/app/venues/queries/getVenueForAdmin"
import getShowsForVenueAdmin from "src/app/shows/queries/getShowsForVenueAdmin"
import {formatShowDateTime} from "src/lib/showFormatting"
import {ui} from "../../../ui"

function VenueShows() {
  const params = useParams()
  const venueId = Number(params?.id)
  const enabled = Number.isFinite(venueId)
  const [venue] = useQuery(getVenueForAdmin, {id: venueId}, {enabled})
  const [shows] = useQuery(getShowsForVenueAdmin, {venueId}, {enabled})

  if (!enabled || !venue) {
    return <p className={ui.error}>Venue não encontrada.</p>
  }

  return (
    <>
      <h1 className={ui.h1}>Shows — {venue.name}</h1>
      <div className={ui.actions}>
        <Link href={`/admin/venues/${venueId}/shows/new`} className={ui.button}>
          Novo show
        </Link>
        <Link href={`/admin/venues/${venueId}/edit`}>Voltar à venue</Link>
      </div>
      <table className={ui.table}>
        <thead>
          <tr>
            <th className={ui.th}>Título</th>
            <th className={ui.th}>Data</th>
            <th className={ui.th}>Elenco</th>
            <th className={ui.th} />
          </tr>
        </thead>
        <tbody>
          {(shows ?? []).map((s) => (
            <tr key={s.id}>
              <td className={ui.td}>{s.title}</td>
              <td className={ui.td}>{formatShowDateTime(new Date(s.startsAt))}</td>
              <td className={ui.td}>
                {s.artistLinks
                  .map((link) => {
                    const name = link.artist.displayName ?? link.artist.slug
                    return `${name} (${link.participationStatus})`
                  })
                  .join(", ") || "—"}
              </td>
              <td className={ui.td}>
                <Link href={`/shows/${s.id}`}>Público</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default function VenueShowsPage() {
  return (
    <Suspense fallback={<p className={ui.hint}>Carregando shows…</p>}>
      <VenueShows />
    </Suspense>
  )
}
