"use client"

import Link from "next/link"
import {useState} from "react"
import {useMutation} from "@blitzjs/rpc"
import createShowForVenue from "src/app/shows/mutations/createShowForVenue"
import {ArtistMultiSelect} from "./ArtistMultiSelect"
import {ui} from "../ui"

export function VenueShowForm({venueId}: {venueId: number}) {
  const [createMutation] = useMutation(createShowForVenue)
  const [artistIds, setArtistIds] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<{
    id: number
    invites: {artistId: number; artistName: string; inviteUrl: string}[]
  } | null>(null)

  if (created) {
    return (
      <div className={ui.form}>
        <p>Show criado.</p>
        <div className={ui.actions}>
          <Link href={`/shows/${created.id}`}>Ver página pública</Link>
          <Link href={`/admin/venues/${venueId}/shows`}>Voltar aos shows</Link>
        </div>
        {created.invites.length > 0 ? (
          <>
            <h2 className={ui.h2}>Convites pendentes</h2>
            <p className={ui.hint}>
              O owner ou EDITOR do artista precisa estar logado para aceitar. O link só localiza o
              convite.
            </p>
            <ul className={ui.checkboxList}>
              {created.invites.map((invite) => (
                <li key={invite.artistId} className={ui.checkboxItem}>
                  <p className="m-0 text-sm font-medium">{invite.artistName}</p>
                  <input className={ui.input} readOnly value={invite.inviteUrl} />
                  <button
                    type="button"
                    className={ui.buttonSecondary}
                    onClick={() => navigator.clipboard.writeText(invite.inviteUrl)}
                  >
                    Copiar link
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className={ui.hint}>Todos os artistas selecionados já podem editar e foram confirmados.</p>
        )}
      </div>
    )
  }

  return (
    <form
      className={ui.form}
      onSubmit={async (e) => {
        e.preventDefault()
        setError(null)
        if (artistIds.length === 0) {
          setError("Selecione pelo menos um artista")
          return
        }
        const fd = new FormData(e.currentTarget)
        try {
          const result = await createMutation({
            venueId,
            title: String(fd.get("title") ?? ""),
            startsAt: String(fd.get("startsAt") ?? ""),
            ticketPurchaseUrl: String(fd.get("ticketPurchaseUrl") ?? ""),
            artistIds,
          })
          setCreated(result)
        } catch (err) {
          setError(err instanceof Error ? err.message : "Erro ao criar show")
        }
      }}
    >
      <label className={ui.label}>
        Título
        <input className={ui.input} name="title" required />
      </label>
      <label className={ui.label}>
        Data e hora
        <input className={ui.input} name="startsAt" type="datetime-local" required />
      </label>
      <label className={ui.label}>
        Link de ingressos
        <input className={ui.input} name="ticketPurchaseUrl" type="url" required />
      </label>
      <ArtistMultiSelect selectedIds={artistIds} onChange={setArtistIds} />
      {error && (
        <p className={ui.error} role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={ui.button} disabled={artistIds.length === 0}>
        Criar show
      </button>
    </form>
  )
}
