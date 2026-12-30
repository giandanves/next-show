"use client"

import {useState} from "react"
import {useMutation} from "@blitzjs/rpc"
import {useCurrentUser} from "src/app/users/hooks/useCurrentUser"
import sendVerificationEmail from "src/app/(auth)/mutations/sendVerificationEmail"
import {creatorNeedsEmailVerification} from "src/lib/emailVerification"
import type {Role} from "types"
import {ui} from "../ui"

export function EmailVerificationBanner() {
  const user = useCurrentUser()
  const [sendMutation] = useMutation(sendVerificationEmail)
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!user || !creatorNeedsEmailVerification(user.role as Role, user.emailVerifiedAt)) {
    return null
  }

  return (
    <p
      className="mb-4 rounded border border-secondary/40 bg-secondary-light px-3 py-2 text-sm text-neutral-900"
      role="status"
    >
      Verifique seu email antes de criar artistas ou venues.{" "}
      <button
        type="button"
        className={ui.buttonSecondary}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setMessage(null)
          try {
            await sendMutation(null)
            setMessage("Enviamos um novo link de verificação.")
          } catch (err) {
            setMessage(err instanceof Error ? err.message : "Não foi possível reenviar o email.")
          } finally {
            setBusy(false)
          }
        }}
      >
        Reenviar email
      </button>
      {message ? <span className="ml-2">{message}</span> : null}
    </p>
  )
}
