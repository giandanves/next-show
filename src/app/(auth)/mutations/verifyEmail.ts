import {hash256} from "@blitzjs/auth"
import db from "db"
import {z} from "zod"
import {VERIFY_EMAIL_TOKEN_TYPE} from "./sendVerificationEmail"

const Input = z.object({
  token: z.string().min(1),
})

export class VerifyEmailError extends Error {
  name = "VerifyEmailError"
  message = "Verification link is invalid or it has expired."
}

export default async function verifyEmail(input: unknown) {
  const {token} = Input.parse(input)
  const hashedToken = hash256(token)
  const savedToken = await db.token.findFirst({
    where: {hashedToken, type: VERIFY_EMAIL_TOKEN_TYPE},
  })

  if (!savedToken) throw new VerifyEmailError()

  await db.token.delete({where: {id: savedToken.id}})

  if (savedToken.expiresAt < new Date()) {
    throw new VerifyEmailError()
  }

  await db.user.update({
    where: {id: savedToken.userId},
    data: {emailVerifiedAt: new Date()},
  })

  return {ok: true}
}
