"use client"

import Link from "next/link"
import {Suspense, useEffect, useRef, useState} from "react"
import {useSearchParams} from "next/navigation"
import {useMutation} from "@blitzjs/rpc"
import verifyEmail from "../mutations/verifyEmail"

function VerifyEmailStatus() {
  const token = useSearchParams()?.get("token") ?? ""
  const [verifyMutation] = useMutation(verifyEmail)
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading")
  const [message, setMessage] = useState("Verificando email…")
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    if (!token) {
      setStatus("error")
      setMessage("Link de verificação inválido.")
      return
    }
    verifyMutation({token})
      .then(() => {
        setStatus("ok")
        setMessage("Email verificado. Você já pode criar artistas e venues.")
      })
      .catch((err) => {
        setStatus("error")
        setMessage(err instanceof Error ? err.message : "Não foi possível verificar o email.")
      })
  }, [token, verifyMutation])

  return (
    <div>
      <h1>Verificar email</h1>
      <p>{message}</p>
      {status !== "loading" && (
        <p>
          <Link href="/admin">Ir para o admin</Link>
          {" · "}
          <Link href="/">Início</Link>
        </p>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <VerifyEmailStatus />
    </Suspense>
  )
}
