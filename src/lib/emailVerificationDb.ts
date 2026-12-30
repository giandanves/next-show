import db from "db"
import type {Role} from "types"
import {creatorNeedsEmailVerification} from "./emailVerification"

export async function assertCreatorEmailVerified(userId: number, role: Role) {
  if (role !== "CREATOR") return
  const user = await db.user.findUnique({
    where: {id: userId},
    select: {emailVerifiedAt: true},
  })
  if (creatorNeedsEmailVerification(role, user?.emailVerifiedAt)) {
    throw new Error("Verify your email before creating artists or venues")
  }
}
