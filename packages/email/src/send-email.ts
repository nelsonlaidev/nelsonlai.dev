import type { ReactElement } from 'react'

import { render, toPlainText } from 'react-email'
import { Resend } from 'resend'

import { ENV } from './env'

type SendEmailOptions = {
  to: string
  subject: string
  react: ReactElement
}

let client: { key: string; resend: Resend } | undefined

function getResend(key: string) {
  if (client?.key !== key) client = { key, resend: new Resend(key) }

  return client.resend
}

export async function sendEmail(options: SendEmailOptions) {
  if (!ENV.RESEND_API_KEY || !ENV.RESEND_FROM_EMAIL) return

  const { to, subject, react } = options
  const html = await render(react)
  const resend = getResend(ENV.RESEND_API_KEY)

  const { error } = await resend.emails.send(
    { from: ENV.RESEND_FROM_EMAIL, to, subject, html, text: toPlainText(html) },
    { signal: AbortSignal.timeout(3000) },
  )

  if (error) {
    throw new Error(`Email delivery failed: ${error.message}`)
  }
}
