"use client"

import Link from "next/link"
import {Suspense} from "react"
import {useParams} from "next/navigation"
import {useQuery} from "@blitzjs/rpc"
import getArtistForAdmin from "src/app/artists/queries/getArtistForAdmin"
import {isPublished} from "src/lib/publicationStatus"
import {ArtistForm} from "../../../components/ArtistForm"
import {PendingPublicationBanner} from "../../../components/PendingPublicationBanner"
import {ui} from "../../../ui"

function EditArtist() {
  const params = useParams()
  const artistId = Number(params?.id)
  const [artist] = useQuery(getArtistForAdmin, {id: artistId}, {enabled: Number.isFinite(artistId)})

  if (!Number.isFinite(artistId) || !artist) {
    return <p className={ui.error}>Artista não encontrado.</p>
  }

  const published = isPublished(artist.publicationStatus)

  return (
    <>
      <h1 className={ui.h1}>Editar artista</h1>
      <PendingPublicationBanner
        publicationStatus={artist.publicationStatus}
        entityLabel="artista"
      />
      <div className={ui.actions}>
        <Link href={`/admin/artists/${artistId}/shows`}>Shows</Link>
        <Link href={`/admin/artists/${artistId}/members`}>Membros</Link>
        {published ? (
          <Link href={`/${artist.slug}`}>Ver página pública</Link>
        ) : (
          <span className={ui.mutedLink} title="Disponível depois da aprovação">
            Página pública (aguardando aprovação)
          </span>
        )}
      </div>
      <ArtistForm mode="edit" initial={artist} />
    </>
  )
}

export default function EditArtistPage() {
  return (
    <Suspense fallback={<p className={ui.hint}>Carregando…</p>}>
      <EditArtist />
    </Suspense>
  )
}
