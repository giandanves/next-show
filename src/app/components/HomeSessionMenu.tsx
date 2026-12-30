"use client"

import Link from "next/link"
import {Suspense} from "react"
import {LogoutButton} from "src/app/(auth)/components/LogoutButton"
import {useCurrentUser} from "src/app/users/hooks/useCurrentUser"

function HomeSessionLinks() {
  const user = useCurrentUser()

  if (!user) {
    return (
      <>
        <Link
          href="/login"
          className="inline-flex h-12 w-[200px] max-w-xs items-center justify-center rounded-xl border border-primary-light bg-white px-6 text-[15px] text-neutral-800 transition hover:bg-secondary-light/40"
        >
          <strong>Login</strong>
        </Link>
        <Link
          href="/signup"
          className="inline-flex h-12 w-[200px] max-w-xs items-center justify-center rounded-xl border border-primary-light bg-white px-6 text-[15px] text-neutral-800 transition hover:bg-secondary-light/40"
        >
          <strong>Sign up</strong>
        </Link>
      </>
    )
  }

  return (
    <>
      <p className="w-full text-sm text-neutral-700">{user.name ? `${user.name} · ${user.email}` : user.email}</p>
      <LogoutButton />
    </>
  )
}

/** Client-only session menu — avoids Blitz session/invoke in the home RSC. */
export function HomeSessionMenu() {
  return (
    <Suspense fallback={null}>
      <HomeSessionLinks />
    </Suspense>
  )
}
