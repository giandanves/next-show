import {generateToken, hash256} from "@blitzjs/auth"

export const SHOW_INVITE_EXPIRATION_DAYS = 14
export const PARTICIPATION_PENDING = "PENDING"
export const PARTICIPATION_ACCEPTED = "ACCEPTED"
export const PARTICIPATION_DECLINED = "DECLINED"

export function createShowInviteToken() {
  const token = generateToken()
  return {token, tokenHash: hash256(token)}
}

export function hashShowInviteToken(token: string) {
  return hash256(token)
}

export function showInviteExpiresAt(from = new Date()) {
  const expiresAt = new Date(from)
  expiresAt.setDate(expiresAt.getDate() + SHOW_INVITE_EXPIRATION_DAYS)
  return expiresAt
}

export function showInvitePath(token: string) {
  return `/admin/invites/shows/${encodeURIComponent(token)}`
}

export function showInviteUrl(token: string) {
  const origin = process.env.APP_ORIGIN?.replace(/\/$/, "")
  const path = showInvitePath(token)
  return origin ? `${origin}${path}` : path
}

export type ShowInviteRecord = {
  expiresAt: Date
  consumedAt: Date | null
}

/** Returns a user-facing reason when the invite cannot be used. */
export function showInviteUnavailableReason(
  invite: ShowInviteRecord | null,
  now = new Date(),
): string | null {
  if (!invite) return "Invite not found"
  if (invite.consumedAt) return "This invite has already been used"
  if (invite.expiresAt < now) return "This invite has expired"
  return null
}
