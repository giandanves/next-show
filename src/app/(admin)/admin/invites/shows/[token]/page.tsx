"use client"

import Link from "next/link"
import {Suspense, useState} from "react"
import {useParams, useRouter} from "next/navigation"
import {useQuery} from "@blitzjs/rpc"
import getShowInviteByToken from "src/app/shows/queries/getShowInviteByToken"
import {formatShowDateTime} from "src/lib/showFormatting"
import {PendingInviteActions} from "../../../components/PendingInviteActions"
import {ui} from "../../../ui"

function ShowInvite() {
  const params = useParams()
  const router = useRouter()
  const token = String(params?.token ?? "")
  const [done, setDone] = useState<string | null>(null)
  const [invite, {error}] = useQuery(
    getShowInviteByToken,
    {token},
    {enabled: token.length > 0, retry: false},
  )

  if (!token) {
    return <p className={ui.error}>Convite inválido.</p>
  }

  if (done) {
    return (
      <>
        <h1 className={ui.h1}>Convite atualizado</h1>
        <p>{done}</p>
        <div className={ui.actions}>
          <Link href="/admin/invites">Ver convites</Link>
          <Link href="/">Início</Link>
        </div>
      </>
    )
  }

  if (error) {
    return <p className={ui.error}>{error instanceof Error ? error.message : "Convite indisponível."}</p>
  }

  if (!invite) {
    return <p className={ui.hint}>Carregando convite…</p>
  }

  return (
    <>
      <h1 className={ui.h1}>Convite para show</h1>
      <p>
        <strong>{invite.show.title ?? "Show"}</strong>
        {invite.show.venue?.name ? ` · ${invite.show.venue.name}` : ""}
      </p>
      <p className={ui.hint}>{formatShowDateTime(new Date(invite.show.startsAt))}</p>
      <p>
        Artista: <strong>{invite.artist.displayName ?? invite.artist.slug}</strong>
      </p>
      <p className={ui.hint}>Somente o owner ou EDITOR logado deste artista pode responder.</p>
      <PendingInviteActions
        token={token}
        onDone={() => {
          setDone("Participação atualizada.")
          router.refresh()
        }}
      />
    </>
  )
}

export default function ShowInvitePage() {
  return (
    <Suspense fallback={<p className={ui.hint}>Carregando convite…</p>}>
      <ShowInvite />
    </Suspense>
  )
}
