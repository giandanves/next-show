"use client"

import Link from "next/link"
import {usePathname, useRouter} from "next/navigation"
import {ReactNode, Suspense, useEffect} from "react"
import {LogoutButton} from "src/app/(auth)/components/LogoutButton"
import {useCurrentUser} from "src/app/users/hooks/useCurrentUser"
import {isPlatformAdmin, isPlatformCreatorOrAdmin} from "src/lib/artistAccess"
import type {Role} from "types"
import {EmailVerificationBanner} from "./EmailVerificationBanner"
import {ui} from "../ui"

function isInvitePath(pathname: string | null) {
  return Boolean(pathname?.startsWith("/admin/invites"))
}

function AdminGate({children}: {children: ReactNode}) {
  // useSuspenseQuery: this component only mounts after getCurrentUser resolves.
  // null === logged out; never treat "loading" as logged out (that canceled the RPC).
  const user = useCurrentUser()
  const router = useRouter()
  const pathname = usePathname()
  const role = user?.role as Role | undefined
  const invitePath = isInvitePath(pathname)
  const canUseAdmin = Boolean(user && isPlatformCreatorOrAdmin(user.role as Role))

  useEffect(() => {
    if (user === null) {
      const next = pathname && pathname.startsWith("/") ? pathname : "/admin"
      router.replace(`/login?next=${encodeURIComponent(next)}`)
      return
    }
    if (!invitePath && !isPlatformCreatorOrAdmin(user.role as Role)) {
      router.replace("/")
    }
  }, [user, router, pathname, invitePath])

  if (user === null) {
    return <p className={ui.hint}>Redirecionando para login…</p>
  }

  if (!invitePath && !isPlatformCreatorOrAdmin(user.role as Role)) {
    return <p className={ui.hint}>Sem permissão…</p>
  }

  return (
    <div className={ui.shell}>
      <nav className={ui.nav} aria-label="Admin">
        {canUseAdmin && (
          <>
            <Link href="/admin" className={ui.navLink}>
              Dashboard
            </Link>
            <Link href="/admin/artists" className={ui.navLink}>
              Artistas
            </Link>
            <Link href="/admin/venues" className={ui.navLink}>
              Venues
            </Link>
            {role && isPlatformAdmin(role) && (
              <Link href="/admin/approvals" className={ui.navLink}>
                Aprovações
              </Link>
            )}
          </>
        )}
        <Link href="/admin/invites" className={ui.navLink}>
          Convites
        </Link>
        <Link href="/" className={ui.navLink}>
          Site público
        </Link>
        <span className={ui.hint}>{user.name ? `${user.name} · ${user.email}` : user.email}</span>
        <LogoutButton className={ui.buttonSecondary} />
      </nav>
      {canUseAdmin && (
        <Suspense fallback={null}>
          <EmailVerificationBanner />
        </Suspense>
      )}
      {children}
    </div>
  )
}

/** Auth + shell via Blitz RPC. Avoids server `invoke` and loading/auth race. */
export function AdminShell({children}: {children: ReactNode}) {
  return (
    <Suspense fallback={<p className={ui.hint}>Carregando sessão…</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  )
}
