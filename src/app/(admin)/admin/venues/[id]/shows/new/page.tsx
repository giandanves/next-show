"use client"

import {Suspense} from "react"
import {useParams} from "next/navigation"
import {useQuery} from "@blitzjs/rpc"
import getVenueForAdmin from "src/app/venues/queries/getVenueForAdmin"
import {VenueShowForm} from "../../../../components/VenueShowForm"
import {ui} from "../../../../ui"

function NewVenueShow() {
  const params = useParams()
  const venueId = Number(params?.id)
  const [venue] = useQuery(getVenueForAdmin, {id: venueId}, {enabled: Number.isFinite(venueId)})

  if (!Number.isFinite(venueId) || !venue) {
    return <p className={ui.error}>Venue não encontrada.</p>
  }

  return (
    <>
      <h1 className={ui.h1}>Novo show — {venue.name}</h1>
      <VenueShowForm venueId={venueId} />
    </>
  )
}

export default function NewVenueShowPage() {
  return (
    <Suspense fallback={<p className={ui.hint}>Carregando…</p>}>
      <NewVenueShow />
    </Suspense>
  )
}
