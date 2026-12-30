import {generateToken, hash256} from "@blitzjs/auth"
import {Ctx} from "blitz"
import db from "db"
import {verifyEmailMailer} from "mailers/verifyEmailMailer"
import {requireAuthenticated} from "src/lib/sessionGuards"

const VERIFY_EMAIL_TOKEN_EXPIRATION_IN_HOURS = 24
export const VERIFY_EMAIL_TOKEN_TYPE = "VERIFY_EMAIL"

export default async function sendVerificationEmail(_: null, ctx: Ctx) {
  const {userId} = requireAuthenticated(ctx)
  const user = await db.user.findUnique({
    where: {id: userId},
    select: {id: true, email: true, emailVerifiedAt: true},
  })
  if (!user) throw new Error("User not found")
  if (user.emailVerifiedAt) return {ok: true, alreadyVerified: true}

  const token = generateToken()
  const hashedToken = hash256(token)
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + VERIFY_EMAIL_TOKEN_EXPIRATION_IN_HOURS)

  await db.token.deleteMany({where: {type: VERIFY_EMAIL_TOKEN_TYPE, userId: user.id}})
  await db.token.create({
    data: {
      user: {connect: {id: user.id}},
      type: VERIFY_EMAIL_TOKEN_TYPE,
      expiresAt,
      hashedToken,
      sentTo: user.email,
    },
  })

  await verifyEmailMailer({to: user.email, token}).send()
  return {ok: true, alreadyVerified: false}
}
