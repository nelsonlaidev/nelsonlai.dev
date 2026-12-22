import { ENV } from '../env'

export async function sendGuestbookNotification(body: string, name: string, image: string | null) {
  if (process.env.NODE_ENV !== 'production' || !ENV.DISCORD_WEBHOOK_URL) return

  try {
    const icon = image && URL.canParse(image) ? new URL(image) : null
    const response = await fetch(ENV.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(3000),
      body: JSON.stringify({
        username: 'Guestbook Bot',
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: 'New message on the guestbook!',
            description: body,
            url: `${ENV.SITE_URL}/guestbook`,
            author: { name, ...(icon && ['https:', 'http:'].includes(icon.protocol) ? { icon_url: icon.href } : {}) },
          },
        ],
      }),
    })

    if (!response.ok) {
      console.warn('[Guestbook] Notification failed:', response.status)
    }
  } catch {
    console.warn('[Guestbook] Notification could not be delivered')
  }
}
