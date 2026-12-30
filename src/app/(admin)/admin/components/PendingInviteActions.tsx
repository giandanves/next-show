"use client"

import {useState} from "react"
import {useMutation} from "@blitzjs/rpc"
import acceptShowParticipation from "src/app/shows/mutations/acceptShowParticipation"
import declineShowParticipation from "src/app/shows/mutations/declineShowParticipation"
import {ui} from "../ui"

export function PendingInviteActions({
  showArtistId,
  token,
  onDone,
}: {
  showArtistId?: number
  token?: string
  onDone?: () => void
}) {
  const [acceptMutation] = useMutation(acceptShowParticipation)
  const [declineMutation] = useMutation(declineShowParticipation)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const payload = token ? {token} : {showArtistId}

  return (
    <div className={ui.actions}>
      <button
        type="button"
        className={ui.button}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setError(null)
          try {
            await acceptMutation(payload)
            onDone?.()
          } catch (err) {
            setError(err instanceof Error ? err.message : "Não foi possível aceitar")
          } finally {
            setBusy(false)
          }
        }}
      >
        Aceitar
      </button>
      <button
        type="button"
        className={ui.buttonSecondary}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setError(null)
          try {
            await declineMutation(payload)
            onDone?.()
          } catch (err) {
            setError(err instanceof Error ? err.message : "Não foi possível recusar")
          } finally {
            setBusy(false)
          }
        }}
      >
        Recusar
      </button>
      {error && (
        <p className={ui.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
