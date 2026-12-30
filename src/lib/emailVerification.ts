import type {Role} from "types"

/** CREATOR must confirm email before creating artists or venues. ADMIN is trusted. */
export function creatorNeedsEmailVerification(
  role: Role | string,
  emailVerifiedAt: Date | string | null | undefined,
): boolean {
  return role === "CREATOR" && !emailVerifiedAt
}
