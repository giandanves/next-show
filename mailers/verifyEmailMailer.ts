type VerifyEmailMailer = {
  to: string
  token: string
}

export function verifyEmailMailer({to, token}: VerifyEmailMailer) {
  const origin = process.env.APP_ORIGIN || process.env.BLITZ_DEV_SERVER_ORIGIN
  const verifyUrl = `${origin}/verify-email?token=${token}`

  const msg = {
    from: "TODO@example.com",
    to,
    subject: "Verify your email",
    html: `
      <h1>Verify your email</h1>
      <h3>NOTE: You must set up a production email integration in mailers/verifyEmailMailer.ts</h3>

      <a href="${verifyUrl}">
        Click here to verify your email
      </a>
    `,
  }

  return {
    async send() {
      if (process.env.NODE_ENV === "production") {
        throw new Error("No production email implementation in mailers/verifyEmailMailer")
      } else {
        // preview-email can crash the Next dev server; log the link for local use.
        console.log(`Verify email for ${to}: ${verifyUrl}`)
      }
    },
  }
}
