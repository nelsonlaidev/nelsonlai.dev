import { ENV } from '../env'

export async function sendGuestbookNotification() {
  if (process.env.NODE_ENV !== 'production' || !ENV.DISCORD_WEBHOOK_URL) return

  try {
    const response = await fetch(ENV.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(3000),
      body: JSON.stringify({
        username: 'Guestbook Bot',
        allowed_mentions: { parse: [] },
        embeds: [{ title: 'New guestbook message', url: `${ENV.SITE_URL}/guestbook` }],
      }),
    })

    if (!response.ok) {
      console.warn('[Guestbook] Notification failed:', response.status)
    }
  } catch {
    console.warn('[Guestbook] Notification could not be delivered')
  }
}
